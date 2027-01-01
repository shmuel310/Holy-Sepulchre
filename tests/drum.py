"""Check the virtual Rotunda circuit, motion, comparison and degraded modes."""
import os,sys,math
from pathlib import Path
from entry4 import production
from playwright.sync_api import sync_playwright

engine=sys.argv[1]if len(sys.argv)>1 else 'chromium'
out=Path(os.environ.get('OUT','tests/ui/drum'))
out.mkdir(exist_ok=True,parents=True)
quality='hq&dual'if os.getenv('WEBGL')else 'portable&eco'
mode=os.getenv('CASE','working')

with production()as base,sync_playwright()as pw:
    options={}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
            args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage']if os.getenv('WEBGL')else
                 ['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    if exe:=os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=exe
    b=getattr(pw,engine).launch(**options)
    p=b.new_page(viewport=dict(width=1130,height=780))
    p.set_default_timeout(120000)
    failures=[];hits=[]
    def serve(route):
        url=route.request.url
        if url.endswith('/inner-drum.bin'):
            hits.append(url)
            if mode=='gone':return route.fulfill(status=404,body='missing')
            if mode=='damaged':return route.fulfill(body=b'\x1f\x8b\x08' + bytes(75))
        if url.startswith((base,'blob:','data:')):return route.continue_()
        failures.append('external '+url[:110]);route.abort()
    p.route('**/*',serve)
    p.on('pageerror',lambda error:failures.append(str(error)))
    p.on('response',lambda r:failures.append(r.url[:110])if r.status>=400 and not r.url.endswith('inner-drum.bin')else None)
    p.on('console',lambda m:print(m.text[:115],flush=True)if m.type=='warning'and 'Rotunda'in m.text else None)
    E=p.evaluate
    def wait(s):
        p.wait_for_function('()=>('+s+')')
    def click(name):
        p.locator('button[data-go="'+name+'"]:visible').first.click(timeout=18000)
    def shot(title):
        p.screenshot(path=out/(engine+'-'+mode+'-'+title+'.jpg'),quality=93)
    def pose(bay,on):
        wait('atlas.ctrl.state.bay==='+str(bay)+'&&!atlas.ctrl.locked')
        result=E("""() => {
          const original=w.objects.filter(m=>m.originalDrum&&m.visible)
          const next=w.objects.filter(m=>m.entry.drum&&m.visible)
          return [w.drum,!!original.length,!!next.length,document.querySelector('#still').hidden,
                  document.querySelector('#stick').hidden,location.hash,w.camera.position.toArray(),
                  w.camera.getWorldDirection(w.camera.position.clone()).toArray(),w.camera.fov]
        }""")
        assert result[0:5]==[on,not on,on,True,True],result
        assert result[5]=='#drum-'+str(bay)+(''if on else '?profile=original'),result
        expected=math.pi*(bay-1)/10
        x,y,z=result[6]
        assert max(abs(x-3.74*math.sin(expected)),abs(y-18.39),abs(z-3.74*math.cos(expected)))<1.e-6
        assert p.locator('.bay-options button[aria-pressed=true]').count()==1
        link=p.locator('.bay-title a')
        assert link.is_visible()and link.get_attribute('target')=='_blank'
        assert link.get_attribute('href')==f'drum.html#bay={bay}'+(''if on else '&profile=original')+'&split=0.5'
        return result[6:]
    try:
        p.goto(base+'?'+quality+'&reduced#drum-18',wait_until='domcontentloaded')
        wait('document.body.classList.contains("ready")')
        assert E('!!window.w')
        ok=mode=='working'
        assert E('w.hasDrum')==ok
        camera=pose(18,ok)
        print(engine,mode,'loaded',camera,flush=True)
        if not ok:
            assert p.locator('[data-go=arch-estimate]').is_disabled()
            click('arch-next')
            pose(19,False)
            click('arch-return')
            wait('location.hash==="#rotunda"&&document.querySelector("#now .solo-actions")')
            assert not E('atlas.settings.drum||w.drum')
        else:
            E('()=>w.stream.whenReady()')
            shot('door')
            for j in range(1,21):
                bay=(17+j)%20+1
                click('arch-next')
                pose(bay,True)
            p.keyboard.press('[');pose(17,True)
            p.keyboard.press(']');pose(18,True)
            click('arch-original')
            assert pose(18,False)==camera
            shot('original')
            print('twenty bays, keyboard and wraparound pass',flush=True)
            p.mouse.move(525,375)
            p.mouse.down()
            p.mouse.move(636,341,steps=4)
            p.mouse.up()
            wait('!atlas.ctrl.state.exact')
            turned=pose(18,False)
            assert turned[0]==camera[0] and turned[1]!=camera[1]
            click('arch-estimate')
            assert pose(18,True)==turned
            p.keyboard.press('r')
            assert pose(18,True)==camera
            p.keyboard.press('t')
            wait('atlas.ctrl.ruler.active')
            assert not p.locator('#now').is_visible()
            p.keyboard.press('Escape')
            wait('!atlas.ctrl.ruler.active')
            for width,height in [(390,844),(568,320),(320,560),(844,390),(1280,800)]:
                p.set_viewport_size(dict(width=width,height=height))
                wait('Math.abs(w.camera.aspect-innerWidth/innerHeight)<.004')
                p.wait_for_timeout(230)
                pose(18,True)
                assert E("""[...document.querySelectorAll('#now button,#now a')].every(b=>{
                  const {left,right,bottom,top,width,height}=b.getBoundingClientRect()
                  return left>=0&&right<=innerWidth&&top>=0&&bottom<=innerHeight&&
                    b.contains(document.elementFromPoint(left+width/2,top+height/2))
                })"""),width
                if width in [320,568]:shot(str(width))
            p.keyboard.press('Escape')
            wait('!atlas.ctrl.state.bay&&location.hash==="#rotunda"')
            assert E('!w.drum&&!atlas.settings.drum&&!document.getElementById("stick").hidden')
            E('atlas.handle("settings")')
            p.locator('[data-toggle=drum]').click()
            assert E('w.drum&&atlas.settings.drum&&location.search.includes("drum=1")')
            click('arch-study')
            pose(18,True)
            click('arch-original')
            assert E('!w.drum&&atlas.settings.drum')
            click('arch-return')
            wait('!atlas.ctrl.state.bay&&w.drum&&atlas.settings.drum')
            assert E('document.getElementById("still").hidden')
            E('atlas.handle("settings")')
            p.locator('[data-toggle=drum]').click()
            assert E('!w.drum&&!atlas.settings.drum&&!location.search.includes("drum=1")')
            p.keyboard.press('Escape')
            E('location.hash="drum-4?profile=original"')
            pose(4,False)
            E('location.hash="drum-18?light=lamps"')
            wait('atlas.settings.mood===2&&w.readyLight')
            assert E('w.drum&&atlas.ctrl.state.bay===18')
            shot('lamps')
        assert len(hits)==1,hits
        assert not failures,failures
        print('OK',engine,mode,flush=True)
    except Exception:
        shot('issue')
        print('Failure',p.url,failures,E('window.atlas?.ctrl?.state'),flush=True)
        raise
    finally:b.close()
