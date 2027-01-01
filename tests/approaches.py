"""Use the served, bundled 3D viewer to test tour movement and interruptions."""
from pathlib import Path
import os, sys
from entry4 import production
from playwright.sync_api import sync_playwright

engine = sys.argv[1] if len(sys.argv)>1 else 'chromium'
out = Path(os.environ.get('OUT', 'tests/ui/approaches'))
out.mkdir(parents=True, exist_ok=True)
with production() as base, sync_playwright() as pw:
    opts = {}
    if engine == 'chromium':
        opts.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                    args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    if exe := os.getenv('PLAYWRIGHT_'+engine.upper()):
        opts['executable_path'] = exe
    browser = getattr(pw,engine).launch(**opts)
    p = browser.new_page(viewport={'width':1280,'height':800})
    p.set_default_timeout(75000)
    p.on('crash',lambda _:print('Page process exited',flush=True))
    errs = []
    p.on('pageerror',lambda e:errs.append(str(e)))
    E = p.evaluate
    def wait(expr):
        p.wait_for_function('()=>('+expr+')')
    def shot(label):
        p.screenshot(path=out/('connections-'+engine+'-'+label+'.jpg'),quality=94)
    def to(place,tour):
        E('([id,tour])=>atlas.visit(id,tour,{initial:true})',[place,tour])
        wait('!atlas.ctrl.locked')
    def move(action,target,skip=True):
        # Observe the first drawn frame in-page. A slow host can return
        # from Playwright's click after a short journey has already ended.
        status=E("""action=>new Promise(resolve=>{
           const $=s=>document.querySelector('#now '+s)
           $('[data-go='+action+']').click()
           const started=atlas.ctrl.locked&&document.body.classList.contains('in-transit')
           requestAnimationFrame(()=>{
             const r=$('.card-nav').getBoundingClientRect()
             const [l,m,n]=Array.from($('.card-nav').children,x=>x.getBoundingClientRect())
             const fits=r.y>=0&&r.bottom<=innerHeight+1&&l.right<=m.left+1&&m.right<=n.left+1&&m.width>=44&&m.height>=24
             resolve([started,atlas.context.active,fits])
           })
        })""",action)
        assert status==[True,target,True],status
        b=p.locator('#now .arrive')
        if skip:shot(target+'-'+action)
        if skip:
            assert b.is_visible()
            b.focus()
            b.press('Enter')
        wait('!atlas.ctrl.locked&&!document.body.classList.contains("in-transit")')
        assert not b.is_visible()
        assert E('atlas.ctrl.state.id')==target
        if skip:assert E('document.activeElement.dataset.go')=='next'
        wait('atlas.guide.playing')
        E('atlas.guide.pause()')
        print(target,action,'skipped' if skip else 'complete',flush=True)
    try:
        p.goto(base+'?portable&eco&journeys=0#iconostasis?tour=choir',wait_until='domcontentloaded')
        wait('document.body.classList.contains("ready")')
        assert E('!!window.w&&!atlas.settings.journeys&&!atlas.settings.reduced')
        p.locator('#now [data-go=next]').click()
        wait('atlas.ctrl.state.id==="derision"&&!atlas.ctrl.locked')
        assert not p.locator('#now .arrive').is_visible()
        E('atlas.panels.viewList("choir")')
        opt=p.locator('.travel-summary [data-toggle=journeys]')
        assert opt.get_attribute('aria-checked')=='false'
        assert '0:13 travel' in opt.inner_text(),opt.inner_text()
        opt.click()
        assert opt.get_attribute('aria-checked')=='true'
        assert '0:52 travel' in opt.inner_text(),opt.inner_text()
        shot('itinerary')
        E('atlas.panels.close()')
        move('back','iconostasis')
        move('next','derision')
        to('calvary-vault','golgotha')
        move('next','prothesis',False)
        for width,height,a,t,b in [
            (320,568,'nailing','golgotha','chapel-of-adam'),
            (844,390,'north-roofs','terraces','lead-roofs'),
            (390,844,'cupola','terraces','deir-es-sultan'),
            (1024,768,'catholicon-dome','architecture','saint-helena')]:
            p.set_viewport_size({'width':width,'height':height})
            to(a,t)
            move('next',b)
            move('back',a)
        print('checking interruption',flush=True)
        to('calvary','guide')
        pair=E("""()=>new Promise(resolve=>{
            atlas.handle('next')
            requestAnimationFrame(()=>{
              const started=atlas.ctrl.locked&&document.body.classList.contains('in-transit')
              const from=atlas.context.active
              atlas.handle('next')
              resolve([from,started,atlas.context.active])
            })
        })""")
        assert pair==['chapel-of-adam',True,'rotunda'],pair
        wait('!atlas.ctrl.locked')
        assert E('atlas.ctrl.state.id==="rotunda"&&!document.body.classList.contains("in-transit")')
        print('checking reduced motion',flush=True)
        E('atlas.settings.reduced=true')
        to('cupola','terraces')
        E('atlas.handle("next")')
        assert E('atlas.ctrl.state.id==="deir-es-sultan"&&!atlas.ctrl.locked')
        assert not errs,errs
        print(engine,'timing, navigation, skip, resize, reduced motion and interruption OK')
    except Exception:
        print('errors',errs,'state',E('[location.hash,document.body.className,document.activeElement.outerHTML.slice(0,110)]'))
        shot('failed')
        raise
    finally:
        browser.close()
