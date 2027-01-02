"""Inspect the Edicule lamps in motion, lighting, comparison and recovery.

python tests/mounted.py chromium
PHONE=1 python tests/mounted.py webkit
GL=1 python tests/mounted.py chromium
RENDER=1 python tests/mounted.py chromium
"""
from pathlib import Path
from entry4 import production
from playwright.sync_api import sync_playwright
from PIL import Image, ImageStat
import os, sys, json

engine = sys.argv[1] if len(sys.argv)>1 else 'chromium'
out = Path(os.getenv('OUT','tests/ui/lamps-'+engine))
out.mkdir(exist_ok=True, parents=True)
phone = os.getenv('PHONE')=='1'
gl = os.getenv('GL')=='1'
fine = os.getenv('FINE')=='1' or gl
trace = os.getenv('RENDER')=='1'
base_size = (375,812) if phone else (560,380) if gl else (1140,764)
flags = 'dual' if gl else 'portable&hq' if fine else 'portable&eco'
mode = os.getenv('LAMP_TEST','all')
with production() as site, sync_playwright() as pw:
    options = {}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
            args=['--disable-dev-shm-usage','--disable-background-timer-throttling']+
                 (['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-watchdog'] if gl else ['--disable-gpu']))
    elif exe:=os.getenv('PLAYWRIGHT_'+engine.upper()):
        options.update(executable_path=exe)
    browser = getattr(pw,engine).launch(**options)
    page = browser.new_page(viewport=dict(zip(['width','height'],base_size)), has_touch=phone,
                            accept_downloads=True)
    page.set_default_timeout(480000 if gl else 310000 if fine or trace else 185000)
    ev = page.evaluate
    q = page.locator
    issues = []
    access = []
    pending = []
    def serve(route):
        url = route.request.url
        if not url.startswith((site,'blob:','data:')):
            issues.append('external '+url[:110])
            return route.abort()
        path = url.removeprefix(site)
        if path in ('data/elevation/mounted.bin','data/elevation/metalwork.webp','data/elevation/relief.webp','data/rt/lamplight.bin'):
            access.append(path)
        if path=='data/elevation/mounted.bin' and mode=='retry':
            n=access.count(path)
            if n==1:
                pending.append(route)
                return
            if n==2:
                return route.fulfill(body=b'\x1f\x8b\x08'+bytes(75))
        return route.continue_()
    page.route('**/*',serve)
    page.on('pageerror',lambda e:(issues.append(str(e)),print(e,e.stack,flush=True)))
    page.on('response',lambda r:issues.append(r.url[:140]) if r.status>=400 else None)
    page.on('console',lambda m:print(m.type,m.text[:145],flush=True) if m.type=='warning' else None)
    def wait(condition):
        page.wait_for_function('()=>('+condition+')')
    def click(action):
        q('[data-go="'+action+'"]:visible').first.click()
    def shot(name):
        page.screenshot(path=out/(name+'.jpg'),quality=96)
        with Image.open(out/(name+'.jpg')) as im:
            assert min(ImageStat.Stat(im).stddev)>9
        print(name,ev('[location.hash,atlas.ctrl.state.lamp,w.fittings,w.drum,w.stream.stats().quality]'),flush=True)
    def camera():
        return ev('[w.camera.projectionMatrix.elements.slice(),w.camera.position.toArray(),w.camera.quaternion.toArray()]')
    def inspect(index,enabled):
        wait('!atlas.ctrl.locked&&!atlas.ctrl.pendingFittings&&atlas.ctrl.state.lamp==='+str(index))
        value = ev("""()=>{
          const parts=w.objects.filter(m=>m.entry.fittings)
          const n=parts.filter(m=>m.visible)
          const faces=n.reduce((s,m)=>s+m.geometry.index.count/3,0)
          return [w.fittings,n.length,faces,w.drum,location.hash,
             document.querySelector('#stick').hidden,document.querySelector('#still').hidden,
             document.querySelector('[data-go=lamp-estimate]').getAttribute('aria-pressed'),
             parts.length, parts.filter(m=>m.geometry===m.fine&&m.visible).length]
        }""")
        expected='#lamp-'+str(index)+('' if enabled else '?profile=original')
        assert value[:8]==[enabled,16 if enabled else 0,(FINE if fine else SIMPLE) if enabled else 0,
                            True, expected,True,True,str(enabled).lower()],value
        if enabled:assert value[8:]==[16,16 if fine else 0],value
        assert ev("""fitted=>{
          const silver=w.objects.find(m=>m.entry.m==='medallions')
          const texture=silver.shaders[0].uniforms.img
          if(!silver.shaders.every(s=>s.uniforms.img===texture))return false
          if(texture.key!==(fitted?'elevation/relief':'surface/medallions'))return false
          if(fitted&&w.renderer&&texture.value.image.width!==1738)return false
          if(!fitted){
            if(window.silver&&window.silver!==texture)return false
            window.silver=texture
          }
          const bloom=w.scene.children.find(b=>b.geometry?.attributes?.lampColor)
          const p=bloom.geometry.attributes.position
          const ref=fitted?[3.519,2.3083914,.0810383]:[3.598,2.238,.043]
          for(let i=0;i<4;i++){
            const actual=[p.getX(i+1252),p.getY(i+1252),p.getZ(i+1252)]
            if(!actual.every((x,k)=>Math.abs(x-ref[k])<.000001))return false
          }
          return w.glows[313][1]===3.598
        }""",enabled)
        assert not issues,issues
    def visible():
        return ev("""[...document.querySelectorAll('#now button')].filter(b=>{
           const {left,right,bottom,top,width,height}=b.getBoundingClientRect()
           return left<-.1||right>innerWidth+.1||top<0||bottom>innerHeight||
              !b.contains(document.elementFromPoint(left+width/2,top+height/2))
        }).map(b=>[b.dataset.go,b.getBoundingClientRect().toJSON()])""")
    def png(name):
        with page.expect_download() as d:
            q('.light-save').click()
        path=out/(name+'.png')
        d.value.save_as(path)
        with Image.open(path) as im:
            data=json.loads(im.info['Description'].split('reconstruction. ')[1])
            assert min(ImageStat.Stat(im.convert('RGB')).stddev)>7
            assert 'OpenStreetMap' in im.info['Source']
            assert data['id']=='lamp-2' and '2018' in data['fittings'] and '2018' in data['name'],data
            print(name,im.size,data['name'],data.get('renderer'),flush=True)
            return data
    FINE,SIMPLE=605902,230412
    try:
        page.goto(site+'?reduced&drum=1&'+flags+'#lamp-1?profile=original',wait_until='domcontentloaded')
        wait('window.atlas&&document.body.classList.contains("ready")')
        print('ready',engine,flush=True)
        assert ev('!!atlas.ctrl.world&&!document.body.classList.contains("static")')
        inspect(1,False)
        assert access==[],access
        if gl:assert ev('!!w.renderer')
        if gl:
            page.on('console',lambda m:issues.append(m.text[:256]) if m.type=='error' else None)
        if fine:
            print('startup',ev('w.stream.stats()'),flush=True)
            wait('w.stream.stats().loaded.includes("shrine")')
            assert ev("w.stream.stats().requested.join()")=='shrine'
            ev('atlas.ctrl.draw(false,true,true)')
        shot('original')
        initial=camera()
        click('lamp-estimate')
        if mode=='retry':
            wait('atlas.ctrl.pendingFittings')
            while not pending:page.wait_for_timeout(70)
            click('lamp-original')
            inspect(1,False)
            pending.pop().abort()
            wait('!document.querySelector("[data-go=lamp-estimate]").matches("[aria-busy=true]")')
            page.wait_for_timeout(350)
            click('lamp-estimate')
            wait('!atlas.ctrl.state.estimate&&!atlas.ctrl.pendingFittings')
            inspect(1,False)
            assert not ev('w.hasFittings||w.objects.some(x=>x.entry.fittings)')
            assert access.count('data/elevation/mounted.bin')==2,access
            click('lamp-estimate')
        inspect(1,True)
        assert initial==camera()
        assert access.count('data/elevation/mounted.bin')==(3 if mode=='retry' else 1),access
        assert 'data/elevation/relief.webp' in access,access
        shot('front')
        click('lamp-original')
        inspect(1,False)
        assert camera()==initial
        click('lamp-estimate')
        inspect(1,True)
        click('lamp-next')
        inspect(2,True)
        shot('painting')
        assert ev("""()=>{
          atlas.ctrl.draw(true)
          const moving=w.objects.filter(m=>m.entry.fittings&&m.visible)
          const n=moving.reduce((s,m)=>s+m.geometry.index.count/3,0)
          atlas.ctrl.draw(false,true)
          return n
        }""")==SIMPLE
        if gl:
            # Keep emulated WebGL out of the incremental loading loop. For
            # this check WebGL draws a fully loaded, stationary camera.
            print('Rendering the WebGL frame',ev('w.stream.stats()'),flush=True)
            info=ev("""async ()=>{
              await w.stream.whenReady()
              const spec=atlas.ctrl.lightSpec?.()||{}
              const frame=w.render({walk:1,exposure:spec.ev||1.13,enhanced:true})
              const gl=w.renderer.getContext()
              gl.finish()
              return [frame.triangles,gl.getError(),gl.isContextLost(),w.scene.children.filter(m=>m.visible&&m.entry?.fittings).length]
            }""")
            print('WebGL',info,flush=True)
            assert info[0]>=FINE and info[1:]==[0,False,16],info
            shot('webgl')
        if mode=='all':
            page.keyboard.press('t')
            wait('atlas.ctrl.ruler.active')
            assert q('#now').is_hidden()
            ev('atlas.ctrl.ruler.place(innerWidth/2,innerHeight/2)')
            assert '2018' in q('.ru-steps').inner_text(),q('.ru-steps').inner_text()
            page.keyboard.press('Escape')
            wait('!atlas.ctrl.ruler.active')
            page.keyboard.press('g')
            wait("document.querySelector('.light-save')&&!document.querySelector('.light-save').disabled")
            q('[data-hour="2"]').click()
            wait("w.readyLight&&atlas.settings.mood===2&&!document.querySelector('.light-save').disabled")
            png('lamplight')
            if trace:
                page.select_option('#light-quality','local')
                q('.trace-go').click()
                wait('!document.querySelector(".light-progress").hidden')
                wait('document.querySelector(".light-progress").hidden')
                data=png('trace')
                assert data['samples']==4 and 'ThreeRT' in data['renderer']
            q('.light-reset').click()
            wait("atlas.settings.mood===0&&!document.querySelector('.light-save').disabled")
            page.keyboard.press('Escape')
            wait('!atlas.panels.isOpen')
            inspect(2,True)
            for i in [3,4,5]:
                page.keyboard.press(']')
                inspect(i,True)
                shot('detail'+str(i))
            page.keyboard.press(']')
            inspect(1,True)
            for width,height in [(568,320),(320,560),(390,844),(844,390),(1170,802)]:
                page.set_viewport_size(dict(width=width,height=height))
                wait('Math.abs(w.camera.aspect-innerWidth/innerHeight)<.005')
                inspect(1,True)
                shot(str(width))
                assert not visible(),(width,visible())
            page.keyboard.press('Escape')
            wait('atlas.ctrl.state.id==="edicule"&&!atlas.ctrl.state.lamp')
            assert not ev('w.fittings||atlas.settings.fittings')
            ev('atlas.handle("settings")')
            q('[data-toggle=lamps]').click()
            assert ev('w.fittings&&atlas.settings.fittings&&location.search.includes("fittings=1")')
            click('lamp-study')
            inspect(1,True)
            click('lamp-original')
            inspect(1,False)
            click('lamp-return')
            wait('!atlas.ctrl.state.lamp&&w.fittings')
            assert ev('!document.querySelector("#stick").hidden&&document.querySelector("#still").hidden')
            ev('atlas.handle("settings")')
            q('[data-toggle=lamps]').click()
            assert ev('!w.fittings&&!atlas.settings.fittings&&!location.search.includes("fittings=1")')
        assert not issues,issues
        print('PASS',engine,mode,access,flush=True)
    except Exception:
        print('At failure',ev('[location.href,document.body.className,window.atlas?.ctrl.state,window.w?.stream?.stats?.()]'),
              issues,access,flush=True)
        page.screenshot(path=out/'failed.jpg',timeout=60000)
        raise
    finally:
        browser.close()
