"""Exercise both compact ThreeRT paths on the same camera without WebGPU."""
from pathlib import Path
import json,os,sys
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
from entry4 import production

engine=sys.argv[1]if len(sys.argv)>1 else 'chromium'
out=Path(os.environ.get('OUT','tests/ui/transport'))
out.mkdir(parents=True,exist_ok=True)
with production()as site,sync_playwright()as pw:
    options={}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                       args=['--disable-gpu','--disable-background-timer-throttling','--disable-dev-shm-usage'])
    if w:=os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=w
    browser=getattr(pw,engine).launch(**options)
    p=browser.new_page(viewport={'width':1280,'height':860},accept_downloads=True)
    p.set_default_timeout(105000)
    failures=[];requests=[]
    p.on('pageerror',lambda err:failures.append(str(err)))
    p.on('response',lambda r:failures.append(r.url[:120])if r.status>=400 else None)
    p.on('request',lambda r:requests.append(r.url.rsplit('/',1)[1])if '/rt/'in r.url else None)
    p.route('**/*',lambda r:r.continue_()if r.request.url.startswith((site,'data:','blob:'))else r.abort())
    p.add_init_script("""(()=>{
      Object.defineProperty(navigator,'gpu',{value:undefined})
      Object.defineProperty(navigator,'deviceMemory',{value:8,configurable:true})
      window.items=[]
      const send=Worker.prototype.postMessage
      Worker.prototype.postMessage=function(msg,...args){
        if(msg?.phase==='start'&&msg.level?.mode==='cpu'){
          if(window.delayPreview){ window.waitingForPreview=true; return }
          items.push(structuredClone(msg))
          // Leave the pass count, materials, lights and geometry intact.
          if(SMALL)msg={...msg,level:{...msg.level,long:232,pixels:44500}}
        }
        return send.call(this,msg,...args)
      }
    })()""".replace('SMALL',json.dumps(os.getenv('SMALL')=='1')))
    E=p.evaluate
    def png():
        with p.expect_download()as item:p.click('.light-save')
        with Image.open(item.value.path())as result:
            assert 'OpenStreetMap'in result.info['Source']
            return result.convert('RGB'),json.loads(result.info['Description'].split('reconstruction. ')[1])
    def picture(name):
        p.screenshot(path=out/(engine+'-'+name+'.jpg'),quality=90)
    def click(s):
        p.locator(s).first.click(timeout=32000)
    def wait(s,t=260000):
        p.wait_for_function('()=>'+s,timeout=t)
    def path(i):
        click('[data-bounce="%d"]'%i)
        assert p.locator('[data-bounce="%d"]'%i).get_attribute('aria-pressed')=='true'
    def draw():
        count=E('items.length')
        click('.trace-go')
        wait('items.length>'+str(count)+'||document.querySelector(".light-progress").hidden')
        wait('document.querySelector(".light-progress").hidden')
        note=p.inner_text('.light-info')
        print(engine,'render',count+1,note,requests,flush=True)
        assert 'passes complete'in note,(note,failures)
    try:
        p.goto(site+'?portable&eco&reduced#'+os.getenv('VIEW','tomb'),wait_until='domcontentloaded')
        p.wait_for_selector('body.ready',state='attached',timeout=300000)
        p.keyboard.press('g')
        p.wait_for_selector('.ray-path')
        wait('!document.querySelector(".trace-go").disabled')
        picture('open')
        assert p.locator('#light-quality').input_value()=='local'
        path(1)
        assert not set(requests)&{'reflected.bin','indirect.bin','still.bin','processor.bin'}
        path(0)
        draw()
        assert 'still.bin'in requests and 'reflected.bin'not in requests
        a,meta=png()
        assert meta['transport']==dict(name='Standard',maxBounces=1,contact=False)
        path(1)
        assert p.locator('.ray-paired').is_hidden()
        # Hold the first frame and cancel the comparison. Previously saved
        # pixels and PNG metadata must both remain available.
        E('window.delayPreview=true')
        click('.trace-go')
        wait('window.waitingForPreview===true')
        click('.trace-go')
        wait('document.querySelector(".light-progress").hidden')
        assert p.locator('.ray-paired').is_hidden()
        assert E('document.querySelector(".light-first").width===1')
        recovered,info=png()
        assert info==meta and recovered.tobytes()==a.tobytes()
        E('window.delayPreview=false')
        draw()
        assert 'reflected.bin'in requests and 'indirect.bin'not in requests
        assert p.locator('.ray-paired').is_visible() and p.locator('.light-first').is_visible()
        assert E('items[1].level.reflected===true&&JSON.stringify(items[0].spec)===JSON.stringify(items[1].spec)')
        assert p.locator('.light-wipe b').all_text_contents()==['Standard','Second bounce']
        b,other=png()
        assert a.size==b.size and a.tobytes()!=b.tobytes()
        assert other.pop('transport')==dict(name='Second bounce',maxBounces=2,contact=True)
        meta.pop('transport')
        assert other==meta
        print('difference',ImageChops.difference(a,b).getextrema(),flush=True)
        assert p.locator('.light-reference').is_hidden()
        picture('pair')
        click('.pair-tour')
        assert p.locator('.light-first').is_hidden()and p.locator('.light-reference').is_visible()
        click('.pair-render')
        click('.light-expand')
        click('.paper-tools [data-paper=in]')
        picture('detail')
        p.keyboard.press('Escape')
        wait('!document.querySelector("#modal").classList.contains("light-detail")')
        for w,h in [(1024,768),(760,375),(390,844),(320,568)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(200)
            assert E('document.querySelector(".study-body").scrollWidth<=document.querySelector(".study-body").clientWidth+1'),(w,h)
            if w==390:
                p.locator('.ray-paired').scroll_into_view_if_needed()
                picture('phone')
        click('.trace-clear')
        wait('document.querySelector(".light-traced").hidden&&document.querySelector(".ray-paired").hidden')
        assert E('document.querySelector(".light-first").width===1')
        p.keyboard.press('Escape')
        wait('!document.querySelector("#modal").open')
        p.keyboard.press('g')
        p.wait_for_selector('.ray-path')
        assert p.locator('[data-bounce="1"]').get_attribute('aria-pressed')=='true'
        assert E('items.length===2')
        assert not failures,failures
        print('OK',engine,flush=True)
    except Exception:
        picture('issue')
        print('Failure',requests,failures,p.locator('.light-info').all_text_contents(),flush=True)
        raise
    finally:browser.close()
