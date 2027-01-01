"""Registered photos, projection overlays, offline addresses and live 3D references.

Run from the repository root with Chromium or WebKit. This uses the actual
HTTP server, including a deliberately damaged photo pack for the retry case.
"""
from pathlib import Path
import json,math,os,sys
from playwright.sync_api import sync_playwright
from entry4 import production

engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
out=Path(os.getenv('OUT','tests/ui'))
out.mkdir(parents=True,exist_ok=True)
catalogue=json.loads((Path(__file__).resolve().parents[1]/'tour/src/landmarks.json').read_text())
errors=[]
with sync_playwright() as pw,production() as host:
    opt={}
    if engine=='chromium':
        opt.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                   args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    if exe:=os.getenv('PLAYWRIGHT_'+engine.upper()):
        opt['executable_path']=exe
    b=getattr(pw,engine).launch(**opt)
    p=b.new_page(viewport={'width':1350,'height':848})
    p.set_default_timeout(80000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda e:errors.append((e.status,e.url)) if e.status>=400 else None)
    ev=p.evaluate
    def wait(s):p.wait_for_function('()=>('+s+')')
    def click(s):p.locator(s).first.click()
    def press(key):p.keyboard.press(key)
    def val(key):return int(p.locator('[data-lm-choice='+key+']').input_value())
    def select(key,i):p.locator('[data-lm-choice='+key+']').select_option(str(i))
    def image():wait('document.querySelector(".lm-status")?.hidden')
    def ruler():wait('window.atlas?.ctrl.ruler.active&&document.querySelector("#ruler").dataset.points==="2"')
    def saved(button):
        with p.expect_download() as record:click(button)
        return json.loads(record.value.path().read_text())
    def screen(t):
        ev('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        p.screenshot(path=out/('measurements-'+engine+'-'+t+'.jpg'),quality=87)
    def fit():
        assert ev("""()=>{
            const panel=document.querySelector('.lm-body')
            const r=panel.getBoundingClientRect()
            if(panel.scrollWidth>panel.clientWidth+1||r.right>innerWidth+1||r.x< -1)return false
            return [...panel.querySelectorAll('button,select')].every(n=>{
              if(!n.offsetWidth)return true
              const b=n.getBoundingClientRect()
              return b.left>=r.left-1&&b.right<=r.right+1
            })
        }""")
    def measure():
        r=ev("""()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect()
          const points=['.ru-a','.ru-b'].map(s=>[rect(s).x,rect(s).y])
          const top=rect('.ru-bar').bottom,bottom=rect('.ru-card').top
          const errors=[...document.querySelectorAll('#ruler button,.ru-steps,.ru-bar,.ru-card')].filter(n=>n.offsetWidth).filter(n=>{
             let r=n.getBoundingClientRect()
             return r.x<0||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5||n.scrollWidth>n.clientWidth+2
          }).map(n=>n.className)
          const visible=points.every(([x,y])=>x>12&&x<innerWidth-12&&y>top+10&&y<bottom-10)
          const {eye,focus,fov,yaw,pitch,lift}=atlas.ctrl.view
          return {points,errors,visible,camera:[eye.toArray(),focus.toArray(),fov,yaw,pitch,lift],
                  distance:+document.querySelector('#ruler').dataset.metres}
        }""")
        assert not r['errors'] and r['visible'],r
        return r
    try:
        # A bad response must leave all numerical data, credits and controls available.
        p.route('**/data/landmarks.bin',lambda r:r.fulfill(body=b'bad!'),times=1)
        p.goto(host+'?stills&reduced#measurements?site=adam&a=12&b=13',wait_until='domcontentloaded')
        wait('document.querySelector("[data-lm=retry]")')
        assert 'Use with care' in p.locator('.lm-warn').inner_text()
        click('[data-lm=retry]')
        image()
        assert val('b')==13
        span=saved('[data-lm=save]')
        assert span['landmarks'][1]['stability']['maxShift']>1
        assert span['tour'].endswith('site=adam&a=12&b=13&view=0')
        # Every example has both marks in the first camera. Check all nine
        # camera pairs, raw and model sides, and the individual site anchors.
        total=0
        for k,count in [('unction',6),('adam',10),('women',7)]:
            click('[data-lm-site='+k+']')
            image()
            fit()
            d=catalogue[k]
            for i in range(count):
                select('example',i)
                a,c=val('a'),val('b')
                dist=math.dist(d['marks'][a]['p'],d['marks'][c]['p'])
                label=p.locator('.lm-stats dd').first.inner_text()
                assert abs(float(label.split()[0])-dist)<.000501
                assert p.locator('.lm-dot').count()==2,(k,i)
                assert p.locator('.lm-ink').count()==1
                assert p.locator('.lm-model').count()==int(all(d['marks'][e]['model'] for e in [a,c]))
                total+=1
            click('[data-lm=next]')
            assert val('example')==0
            a,c=val('a'),val('b')
            click('[data-lm=swap]')
            assert [val('a'),val('b')]==[c,a]
            click('[data-lm=swap]')
            for j,cam in enumerate(d['views']):
                click('[data-lm-view="'+str(j)+'"]')
                image()
                click('[data-lm=photo]')
                assert p.locator('.lm-observed').count()==sum(str(i) in cam['obs'] for i in (a,c))
                assert p.locator('.lm-photo').evaluate('e=>[e.naturalWidth,e.naturalHeight]')==cam['size']
                assert 'Study JPEG' in p.locator('.lm-credit').text_content()
                click('[data-lm=plate]')
                assert p.locator('.lm-observed').count()==0
                assert p.locator('.lm-plate').evaluate('e=>[e.naturalWidth,e.naturalHeight]')==cam['size']
                click('[data-lm=reset]')
            click('[data-lm-view="0"]')
            image()
        print(engine,total,'examples and all nine matched image pairs',flush=True)
        click('[data-lm-site=adam]')
        image()
        click('[data-lm-view="1"]')
        image()
        assert p.locator('.lm-off').is_visible()
        assert 'outside view' in p.locator('.lm-off').inner_text()
        screen('outside')
        click('.lm-off')
        image()
        assert p.locator('.lm-dot').count()==2
        click('[data-lm=plus]')
        click('[data-lm=plus]')
        assert p.locator('.lm-off').is_visible()
        click('[data-lm=fit]')
        click('[data-lm=marks]')
        assert p.locator('.lm-dot').count()==0
        click('[data-lm=reset]')
        p.locator('.lm-control input').focus()
        press('Home')
        assert p.locator('.lm-field').get_attribute('data-edge')=='render'
        press('End')
        assert p.locator('.lm-field').get_attribute('data-edge')=='photo'
        click('[data-lm=reset]')
        click('[data-lm=launch]')
        wait('atlas.context.active==="chapel-of-adam"&&!atlas.panels.isOpen')
        assert not ev('atlas.ctrl.ruler.active')
        print('Fixed view, keyboard, zoom and retry passed',flush=True)
        # Direct entry from the independent companion while the model is booting.
        p.goto(host+'?portable&eco&reduced#measurements?site=unction&a=0&b=1&view=2&ruler=1',wait_until='domcontentloaded')
        ruler()
        stone=measure()
        assert abs(stone['distance']-2.477)<.001
        click('.ru-compare')
        model=measure()
        assert stone['camera']==model['camera'] and model['points']!=stone['points']
        assert abs(model['distance']-2.48)<.000001
        record=saved('.ru-export')
        assert record['source']=='model reference'
        assert record['evidence']['measurements']['model']==record['metres']['distance']
        # Both XYZ triples were independently rounded to micrometres.
        assert abs(record['metres']['distance']-2.48)<.000002
        click('.ru-source')
        image()
        assert p.locator('[data-lm-view="2"]').get_attribute('aria-pressed')=='true'
        for k in ('adam','women'):
            click('[data-lm-site='+k+']')
            image()
            click('[data-lm=launch]')
            ruler()
            first=measure()
            click('.ru-compare')
            assert measure()['camera']==first['camera']
            click('.ru-source')
            image()
        for w,h in [(390,844),(320,568),(844,390),(568,320),(1024,768)]:
            p.set_viewport_size({'width':w,'height':h})
            p.wait_for_timeout(300)
            fit()
            screen('panel-'+str(w))
            click('[data-lm=launch]')
            ruler()
            measure()
            screen('world-'+str(w))
            click('.ru-source')
            image()
        select('example',5)
        click('[data-lm=launch]')
        ruler()
        measure()
        assert p.locator('.ru-compare').is_hidden()
        click('.ru-clear')
        assert ev('atlas.ctrl.ruler.active&&!atlas.ctrl.ruler.pair')
        assert p.locator('#ruler').get_attribute('data-points')=='0'
        press('Escape')
        assert ev('!atlas.ctrl.ruler.active&&atlas.ctrl.state.exact')
        assert not errors,errors
        print('Direct entry, 3D references, export, five viewport changes, free ruler and exit passed')
    except Exception:
        print('State',ev('[document.body.className,window.atlas?.panels?.active,location.hash,!!window.w,document.querySelector(".lm-status")?.textContent]'),errors)
        screen('failure')
        raise
    finally:b.close()
