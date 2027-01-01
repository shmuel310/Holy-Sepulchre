"""Exercise manual CPU prints without WebGPU and save actual PNGs.

Use REAL_PRINT=1 for a complete full-size first pass before cancellation.
The default test shrinks the target raster and runs the complete 16 passes.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
from entry4 import production
import json,os,sys

engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
place=os.getenv('VIEW','drum-18')
large=os.getenv('REAL_PRINT')=='1'
with production()as base,sync_playwright()as pw:
    args={}
    if engine=='chromium':
        args=dict(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
             args=['--disable-gpu','--disable-background-timer-throttling','--disable-dev-shm-usage'])
    if exe:=os.getenv('PLAYWRIGHT_'+engine.upper()):args['executable_path']=exe
    b=getattr(pw,engine).launch(**args)
    context=b.new_context(viewport=dict(width=1200,height=800),accept_downloads=True)
    p=context.new_page()
    p.set_default_timeout(120000)
    requests=[];errors=[]
    def route(r):
        name=r.request.url
        if not name.startswith((base,'blob:','data:')):
            errors.append(name[:130]);r.abort()
        else:
            if '/rt/'in name:requests.append(name.rsplit('/',1)[1])
            r.continue_()
    context.route('**/*',route)
    p.on('pageerror',lambda r:errors.append(str(r)))
    p.on('response',lambda r:errors.append((r.status,r.url[:140]))if r.status>=400 else None)
    p.add_init_script("""(()=>{
     Object.defineProperty(navigator,'gpu',{value:undefined})
     Object.defineProperty(navigator,'deviceMemory',{value:8})
     window.runs=[];window.passes=[];window.progress=[];window.result=null
     const send=Worker.prototype.postMessage
     Worker.prototype.postMessage=function(m,...args){
       if(m?.phase==='start'&&m.level?.strips){
         runs.push(structuredClone(m))
         if(!LARGE)m={...m,level:{...m.level,long:196,pixels:28800,tilePixels:5680}}
         this.addEventListener('message',({data:z})=>{
           if(z.phase==='show')passes.push([z.width,z.height,z.samples])
           if(z.phase==='complete')window.result=z
           if(z.phase==='working'&&z.value!=null)progress.push(z.value)
         })
       }
       return send.call(this,m,...args)
     }
    })()""".replace('LARGE',json.dumps(large)))
    E=p.evaluate
    try:
        p.goto(base+'?portable&eco&reduced#'+place,wait_until='domcontentloaded')
        p.wait_for_selector('body.ready',state='attached',timeout=260000)
        p.wait_for_function("()=>atlas.ctrl.world&&!atlas.ctrl.locked",timeout=260000)
        p.keyboard.press('g')
        p.wait_for_function("()=>!document.querySelector('#light-quality').disabled")
        assert p.input_value('#light-quality')=='local'
        p.select_option('#light-quality','studio')
        assert '3840 px' in p.inner_text('.light-info')
        p.click('[data-bounce="1"]')
        assert '16-pass' in p.inner_text('#light-print-advice')
        assert p.locator('#light-print-advice').is_visible()
        assert not requests,requests
        p.click('.trace-go')
        p.wait_for_function('()=>runs.length===1')
        print('requested',E('runs[0].level'),flush=True)
        assert E("runs[0].level.strips&&runs[0].level.count===16&&runs[0].level.reflected&&runs[0].level.long===3840")
        p.wait_for_function("""()=>passes.length||document.querySelector('.light-progress').hidden""",timeout=2400000)
        assert E('passes.length>0'),(p.inner_text('.light-info'),errors,requests)
        print('first',E('passes'),flush=True)
        if large:
            p.click('.trace-go')
            assert 'Stopped' in p.inner_text('.light-info')
            assert E('passes.length===1&&progress.length>2&&!result')
        else:
            p.wait_for_function("()=>document.querySelector('.light-progress').hidden",timeout=720000)
            assert E('result.frames===16&&result.bands>=4&&result.bytes<=225*1024*1024')
            assert E('passes.length===2&&passes[1][2]===16&&progress.at(-1)===1')
        assert E('passes[0][2]===1&&progress.every((v,i)=>!i||v>=progress[i-1])')
        assert set(requests)>={'print.bin','studio.bin','tree.bin','lamps.bin'},requests
        assert not set(requests)&{'worker.bin','processor.bin','still.bin','indirect.bin','reflected.bin'}
        p.click('.trace-compare')
        assert p.locator('.light-wipe').is_visible()
        with p.expect_download(timeout=200000)as d:p.click('.light-save')
        with Image.open(d.value.path())as image:
            data=json.loads(image.info['Description'].split('reconstruction. ')[1])
            assert image.size==(data['width'],data['height'])==tuple(E('passes.at(-1).slice(0,2)'))
            assert max(image.size)==(3840 if large else 196)
            assert data['renderer']=='ThreeRT compact · CPU 4K'
            assert data['samples']==(1 if large else 16)
            assert data['transport']['name']=='Second bounce'
            if place.startswith('drum-'):assert 'estimate'in data['drum']
            assert len(image.resize((80,62)).getcolors(5000))>220
            print('export',image.size,data['samples'],data['id'],E('result'),flush=True)
        p.keyboard.press('Escape')
        p.wait_for_function('()=>!document.querySelector("#modal").open')
        assert not errors,errors
        print('OK',engine,place,flush=True)
    except Exception:
        print(errors,requests,p.locator('.light-info').all_text_contents(),E('[passes,result,runs.length]'))
        raise
    finally:b.close()
