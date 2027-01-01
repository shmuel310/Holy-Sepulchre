"""Manual fine surface selection, paired images and recovery on the real CPU worker."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from entry4 import production
import json,os,sys

engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
out=Path(os.getenv('OUT','tests/ui/surfaces'))
out.mkdir(exist_ok=True,parents=True)
with production() as base,sync_playwright() as pw:
    options={}
    if engine=='chromium':
        options=dict(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
          args=['--disable-gpu','--disable-background-timer-throttling','--disable-dev-shm-usage'])
    if exe:=os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=exe
    browser=getattr(pw,engine).launch(**options)
    p=browser.new_page(viewport=dict(width=1240,height=850),accept_downloads=True)
    p.set_default_timeout(180000)
    E=p.evaluate
    failures=[];resources=[]
    def route(r):
        url=r.request.url
        if not url.startswith((base,'blob:','data:')):
            failures.append(url[:100]);r.abort()
        else:
            if '/rt/' in url:resources.append(url.rsplit('/',1)[1])
            r.continue_()
    p.route('**/*',route)
    p.on('pageerror',lambda e:failures.append(str(e)))
    p.on('response',lambda r:failures.append((r.status,r.url[:120])) if r.status>=400 else None)
    p.add_init_script("""(()=>{
      Object.defineProperty(navigator,'gpu',{value:undefined})
      Object.defineProperty(navigator,'deviceMemory',{value:8})
      window.calls=[];window.finished=[];window.held=false
      const send=Worker.prototype.postMessage
      Worker.prototype.postMessage=function(m,...args){
        if(m?.phase==='start'&&m.level?.mode==='cpu'){
          calls.push(structuredClone(m))
          if(window.hold){window.held=true;return}
          // Limit the pixel count for this test. Keep the real number of
          // passes, complete 3D scene budget, textures and light transport.
          m={...m,level:{...m.level,long:190,pixels:23500}}
          if(m.level.strips)m.level.tilePixels=6010
          this.addEventListener('message',({data:z})=>{
            if(z.phase==='complete')finished.push(z)
          })
        }
        return send.call(this,m,...args)
      }
    })()""")
    def wait(js):p.wait_for_function('()=>'+js,timeout=300000)
    def click(selector):p.locator(selector).first.click()
    def detail(value):
        key='[data-fidelity="'+str(value)+'"]'
        click(key)
        assert p.locator(key).get_attribute('aria-pressed')=='true'
    def shot(key):
        p.screenshot(path=out/(engine+'-surfaces-'+key+'.jpg'),quality=90)
    def render():
        click('.trace-go')
        wait('document.querySelector(".light-progress").hidden')
        info=p.inner_text('.light-info')
        assert 'passes complete' in info,(info,failures,resources)
        print(engine,info,E('finished.at(-1)'),flush=True)
    def save():
        with p.expect_download()as dl:click('.light-save')
        with Image.open(dl.value.path())as img:
            meta=json.loads(img.info['Description'].split('reconstruction. ')[1])
            return img.convert('RGB').tobytes(),meta
    try:
        p.goto(base+'?portable&eco&reduced#'+os.getenv('VIEW','courtyard'),wait_until='domcontentloaded')
        p.wait_for_selector('body.ready',state='attached',timeout=300000)
        p.keyboard.press('g')
        wait('document.querySelector("#light-quality")&&!document.querySelector(".trace-go").disabled')
        for quality in ('local','still','studio','fine'):
            p.select_option('#light-quality',quality)
            assert p.locator('.ray-surface').is_visible()==(quality in ('fine','studio'))
        detail(1);detail(0)
        assert 'architecture.bin' not in resources and E('!calls.length')
        render()
        original,meta=save()
        assert 'surfaces' not in meta and meta['samples']==24 and meta['transport']['maxBounces']==1
        assert 'processor.bin' in resources and 'architecture.bin' not in resources
        detail(1)
        assert 'compare' in p.inner_text('.light-info')
        E('window.hold=true')
        click('.trace-go')
        wait('window.held')
        assert p.locator('[data-fidelity="0"]').is_disabled()
        click('.trace-go')
        wait('document.querySelector(".light-progress").hidden')
        assert save()==(original,meta) and p.locator('.ray-paired').is_hidden()
        E('window.hold=false')
        render()
        assert {'studio.bin','architecture.bin'}<=set(resources)
        new,description=save()
        assert description.pop('surfaces')=='Fine surfaces' and description==meta and original!=new
        assert E('calls[0].spec.eye.join()===calls.at(-1).spec.eye.join()&&calls[0].spec.quat.join()===calls.at(-1).spec.quat.join()')
        assert E('calls.at(-1).level.budget===400000&&calls.at(-1).level.packets===2&&calls.at(-1).level.strips')
        assert E('finished.at(-1).bands>1&&finished.at(-1).frames===24&&finished.at(-1).faces>0')
        assert p.locator('.light-wipe b').all_text_contents()==['Regular','Fine surfaces']
        assert p.locator('.light-first').is_visible()
        click('.pair-tour')
        assert p.locator('.light-reference').is_visible() and p.locator('.light-first').is_hidden()
        click('.pair-render')
        click('.light-expand');click('[data-paper="in"]')
        shot('inspect')
        p.keyboard.press('Escape')
        wait('!document.querySelector("#modal").classList.contains("light-detail")')
        for width,height in [(1200,840),(760,375),(390,844),(320,568)]:
            p.set_viewport_size(dict(width=width,height=height))
            p.wait_for_timeout(220)
            assert E('document.querySelector(".study-body").scrollWidth<=document.querySelector(".study-body").clientWidth+1'),(width,height)
            p.locator('.ray-surface').scroll_into_view_if_needed()
            shot(str(width))
        click('[data-bounce="1"]')
        assert 'compare' in p.inner_text('.light-info')
        detail(0)
        assert 'compare' not in p.inner_text('.light-info')
        detail(1)
        render()
        assert p.locator('.light-wipe b').all_text_contents()==['Standard','Second bounce']
        reflected,record=save()
        assert record['surfaces']=='Fine surfaces' and record['transport']['maxBounces']==2 and new!=reflected
        click('.trace-clear')
        assert E('document.querySelector(".light-first").width===1')
        assert not failures,failures
        print(engine,'Fine surfaces, cancellation, both comparisons and PNG passed',flush=True)
    except Exception:
        shot('issue')
        print(failures,resources,p.locator('.light-info').all_text_contents(),flush=True)
        raise
    finally:browser.close()
