"""Exercise the actual single-worker ThreeRT CPU path with WebGPU unavailable.
Use SMALL=1 for a short run of every pass and a cancellation per browser.
"""
from views import *
from pathlib import Path
from PIL import Image,ImageStat
from entry4 import production
import os,json,time,sys
o=Path('tests/lighting')/os.getenv('OUT','processor')
o.mkdir(exist_ok=True,parents=True)
engine=os.getenv('BROWSER','chromium')
quick=os.getenv('SMALL')=='1'
handheld=os.getenv('PHONE')=='1'
dims=(390,844)if handheld else(1200,800)
route=os.getenv('VIEW','tomb')
def log(*a):print(*a,flush=True)
with production()as site,sync_playwright()as pw:
 if engine=='chromium':
   b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling','--disable-dev-shm-usage'])
 else:b=getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()+'_EXE'))
 try:
   p=b.new_page(viewport=dict(zip(['width','height'],dims)),device_scale_factor=1,has_touch=handheld,accept_downloads=True)
   p.set_default_timeout(274000)
   failures=[];requests=[]
   p.on('pageerror',lambda x:failures.append(str(x)))
   p.on('console',lambda m:log(m.type,m.text[:213])if m.type in ('error','warning')else None)
   p.on('response',lambda r:failures.append((r.status,r.url))if r.status>=400 else None)
   p.on('request',lambda r:requests.append(r.url.rsplit('/',1)[-1])if '/rt/'in r.url else None)
   p.add_init_script("""(()=>{
     Object.defineProperty(navigator,'gpu',{value:undefined})
     Object.defineProperty(navigator,'deviceMemory',{value:8,configurable:true})
     const launch=Worker.prototype.postMessage,terminate=Worker.prototype.terminate
     window.starts=[];window.ends=0;window.samples=[]
     Worker.prototype.postMessage=function(msg,...args){
       if(msg?.phase==='start'&&msg?.level?.budget){
         this.local=true
         starts.push(JSON.parse(JSON.stringify(msg)))
         if(SMALL)msg={...msg,level:{...msg.level,long:198,pixels:26400}}
         this.addEventListener('message',e=>{
           if(e.data?.phase==='show'){
             const d=e.data.rgba
             if(d){
               let lo=255,hi=0,sum=0
               for(let i=0;i<d.length;i+=4){lo=Math.min(lo,d[i]);hi=Math.max(hi,d[i]);sum+=d[i]}
               window.ramp=[lo,hi,sum,d.length]
             }
             samples.push(e.data.samples)
           }
           if(e.data?.phase==='complete')window.record=e.data
         })
       }
       return launch.call(this,msg,...args)
     }
     Worker.prototype.terminate=function(){if(this.local)ends++;return terminate.call(this)}
   })()""".replace('SMALL',json.dumps(quick)))
   def click(sel):p.locator(sel).first.click(timeout=54000)
   def wait(js,t=285000):p.wait_for_function('()=>'+js,timeout=t)
   def note():return p.locator('.light-info').first.text_content()
   def shot(name):p.screenshot(path=o/(name+'.jpg'),quality=92)
   def save(name):
     with p.expect_download(timeout=43000)as d:click('.light-save')
     d.value.save_as(o/(name+'.png'))
     with Image.open(o/(name+'.png'))as f:
       a=json.loads(f.info['Description'].split('reconstruction. ')[1])
       assert a['renderer']=='ThreeRT compact · CPU'and 'OpenStreetMap'in f.info['Source']
       assert a['width']==f.width and a['height']==f.height and a['samples']in [1,2,4]
       r=f.convert('RGB')
       std=ImageStat.Stat(r).stddev
       assert min(std)>6,std
       assert ImageStat.Stat(r).sum[0]==p.evaluate('ramp[2]'),(ImageStat.Stat(r).sum[0],p.evaluate('ramp[2]'))
       log(name,f.size,a['samples'],a['id'],[round(q,2) for q in std])
       return r,a
   p.goto(site+'?portable&eco&reduced#'+route,wait_until='domcontentloaded')
   p.wait_for_selector('body.ready',state='attached')
   p.keyboard.press('g')
   p.wait_for_selector('.light-print')
   wait("!document.querySelector('.light-save').disabled&&!document.querySelector('#light-quality').disabled")
   log(engine,route,note(),requests)
   assert p.locator('.light-auto').is_hidden()and 'CPU'in note()
   assert p.locator('#light-quality').input_value()=='local'
   assert not set(requests).intersection(['tree.bin','worker.bin','processor.bin','still.bin','path.bin'])
   assert p.locator('#light-quality option').all_text_contents()==(['CPU preview','CPU still']if handheld else['CPU preview','CPU still','CPU fine detail','CPU 4K still'])
   p.select_option('#light-quality','still')
   assert ('720 px'if handheld else '1024 px')in note(),note()
   if not handheld:
     p.select_option('#light-quality','fine')
     assert '1600 px'in note()and'24 passes'in note()
     p.select_option('#light-quality','studio')
     assert '3840 px' in note() and '16 passes' in note()
     assert p.is_visible('#light-print-advice')
     assert 'print.bin' not in requests and 'studio.bin' not in requests
   p.select_option('#light-quality','local')
   shot('choice')
   log('before click',p.locator('.trace-go').evaluate("b=>[b.disabled,b.textContent,b.getBoundingClientRect().toJSON(),window.starts?.length]"))
   click('.trace-go')
   log('after click',p.locator('.trace-go').inner_text(),note(),requests)
   try:wait("starts.length===1",73000)
   except:
    shot('initial')
    log(note(),requests,failures,p.evaluate("[starts,ends,samples]"))
    raise
   click('.trace-go')
   wait("ends===1")
   assert p.locator('.light-progress').is_hidden()
   start=time.monotonic()
   click('.trace-go')
   try:wait('starts.length===2',73000)
   except:
    shot('repeat')
    log(note(),requests,failures,p.evaluate("[starts,ends,samples]"))
    raise
   wait("document.querySelector('.light-progress').hidden")
   log(round(time.monotonic()-start,1),note(),requests,p.evaluate('[starts.length,ends,samples,window.record]'))
   assert 'passes complete'in note(),note()
   assert p.evaluate('ends===2&&record.faces>0&&record.depth<=44&&record.frames===4&&starts.every(m=>m.level.mode==="cpu"&&m.level.long===480)'),p.evaluate('starts.map(m=>m.level)')
   assert p.evaluate('samples.slice(-3)')==[1,2,4]
   assert all(f in requests for f in ['processor.bin','lighting.bin','lamps.bin','still.bin','tree.bin'])and not any(f in requests for f in ['worker.bin','path.bin'])
   log('Delivered RGBA',p.evaluate('window.ramp'))
   assert p.evaluate('ramp[1]-ramp[0]>10&&ramp[3]===document.querySelector(".light-traced").width*document.querySelector(".light-traced").height*4')
   shot('result')
   click('.trace-compare')
   wait("!document.querySelector('.light-wipe').hidden")
   click('.light-expand')
   click('.paper-tools [data-paper="in"]')
   shot('compare')
   p.keyboard.press('Escape')
   p.wait_for_selector('.light-save')
   r,d=save('saved')
   assert d['samples']==4 and max(r.size)==(198 if quick else 480)
   if not os.getenv('ONE'):
     click('[data-hour="2"]')
     wait("document.querySelector('.light-traced').hidden&&!document.querySelector('.trace-go').disabled")
     click('.trace-go')
     wait("!document.querySelector('.light-traced').hidden||document.querySelector('.light-progress').hidden")
     p.evaluate("()=>{if(!document.querySelector('.light-progress').hidden)document.querySelector('.trace-go').click()}")
     wait('starts.length===3&&ends===3')
     r2,d=save('second')
     assert r.tobytes()!=r2.tobytes()and d['mood']==2
   p.keyboard.press('Escape')
   wait("!document.querySelector('#modal').open")
   p.evaluate("Object.defineProperty(navigator,'deviceMemory',{value:2,configurable:true})")
   p.keyboard.press('g')
   wait("document.querySelector('.light-info')&&!document.querySelector('.light-info').textContent.startsWith('Checking')&&!document.querySelector('.light-save').disabled")
   assert p.locator('.trace-go').is_disabled()and p.locator('#light-quality').is_hidden()
   assert p.locator('.light-examples').is_visible()
   assert failures==[],failures
   p.keyboard.press('Escape')
   wait("!document.querySelector('#modal').open")
   log('Passed',engine,route)
 finally:b.close()
