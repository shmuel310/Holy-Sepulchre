"""Exercise the live 3D study with Chromium and the production worker.
Only the capability probe in the main page gets the test override. In lab
mode request a small frame on the real software adapter that the released
viewer would skip. The worker receives no substitute pixel or GPU data.
"""
from entry4 import production
from views import *
from pathlib import Path
import os,sys,time,json
from PIL import Image,ImageStat
out=Path(os.getenv('OUT','tests/threeRT-browser'))
out.mkdir(exist_ok=True,parents=True)
lab=bool(os.getenv('LAB_GPU'))
fine=os.getenv('FINE_SURFACES')=='1'
def report(*a):print(*a,flush=True)
def verify(p,sel,label):
 with p.expect_download() as d:p.locator(sel).first.click()
 image=d.value
 dst=out/(label+'.png')
 image.save_as(dst)
 with Image.open(dst) as im:
  desc=json.loads(im.info['Description'].split('reconstruction. ')[-1])
  assert all(key in desc for key in ('eye','orientation','fov','exposure'))
  assert 'OpenStreetMap' in im.info['Source'] and 'ThreeRT' in im.info['Title']
  rgb=im.convert('RGB')
  st=ImageStat.Stat(rgb)
  report(image.suggested_filename,im.size,[round(n,1) for n in st.mean],[round(n,1)for n in st.stddev],desc['eye'])
  assert min(st.stddev)>7 and min(st.mean)>12
 return rgb
overrides="""
(()=>{
  const gpu=navigator.gpu,real=gpu.requestAdapter.bind(gpu)
  gpu.requestAdapter=async(...args)=>{
    const a=await real(...args)
    if(!a)return null
    // Simulate eligibility only in the page. The worker still uses the real
    // adapter and its limits. Retain the full geometry in fine mode.
    const l=a.limits
    return {info:{},limits:window.fineStudy?{maxStorageBufferBindingSize:268435456,maxBufferSize:536870912,
      maxStorageBuffersPerShaderStage:l.maxStorageBuffersPerShaderStage,maxTextureArrayLayers:l.maxTextureArrayLayers,
      maxTextureDimension2D:l.maxTextureDimension2D}:l}
  }
  Object.defineProperty(navigator,'deviceMemory',{value:8,configurable:true})
  const original=Worker.prototype.postMessage,kill=Worker.prototype.terminate
  window.observedFrames=[]
  window.workerStops=0
  window.seen=[]
  Worker.prototype.postMessage=function(message,...args){
    if(message?.phase==='start'&&message?.level?.budget){
      const {level,spec}=message
      window.observedFrames.push({level:{...level},spec})
      this.isLight=true
      const id=observedFrames.length
      this.addEventListener('message',e=>{
        const {phase,text,value}=e.data
        if(phase==='working'||phase==='complete'||phase==='error')seen.push([id,phase,text,value])
      })
      if(window.fineStudy)Object.assign(level,{long:180,pixels:21600,count:3})
      else Object.assign(level,{long:180,pixels:21600,count:3,budget:110000,texels:2100000,normals:false,side:512,skySize:1024,lights:16,extra:0})
      if(window.failNow){
        this.dispatchEvent(new MessageEvent('message',{data:{phase:'error',reason:'Simulated graphics failure.'}}))
        return
      }
    }
    return original.call(this,message,...args)
  }
  Worker.prototype.terminate=function(){if(this.isLight)window.workerStops++;return kill.call(this)}
})()
"""
with production() as url,sync_playwright() as pw:
 args=['--disable-background-timer-throttling','--disable-dev-shm-usage']
 if lab:args+=['--enable-unsafe-webgpu','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-features=Vulkan','--use-vulkan=swiftshader','--disable-vulkan-surface']
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=args)
 try:
  p=b.new_page(viewport={'width':1200,'height':800},device_scale_factor=1,accept_downloads=True)
  p.set_default_timeout(270000)
  errors=[];requests=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
  p.on('request',lambda r:requests.append(r.url.split('/')[-1]) if '/rt/' in r.url else None)
  p.on('console',lambda m:report(m.type,m.text[:184]) if m.type in ('error','warning') else None)
  if lab:p.add_init_script('window.fineStudy='+json.dumps(fine)+';'+overrides)
  def click(sel):p.locator(sel).first.click(timeout=17000)
  def wait(expr,t=270000):p.wait_for_function("()=>"+expr,timeout=t)
  def msg():return p.locator('.light-info').first.text_content()
  def inspect(title):
   report(title,msg(),requests[-6:])
   p.screenshot(path=out/(title+'.png'))
  def monitor():
   old='';start=time.time()
   while time.time()-start<330:
    value=msg()
    if value!=old:
     report(round(time.time()-start,1),value)
     old=value
    if p.locator('.light-progress').evaluate('e=>e.hidden'):return
    p.wait_for_timeout(290)
   raise RuntimeError('render timeout '+old)
  route=os.getenv('VIEW','tomb')
  p.goto(os.getenv('OFFLINE',url)+'?portable&eco&reduced#'+route,wait_until='domcontentloaded')
  p.wait_for_selector('body.ready',state='attached')
  if route!='lighting':p.keyboard.press('g')
  p.wait_for_selector('.light-print')
  wait("!document.querySelector('.light-save').disabled && !document.querySelector('.light-info').textContent.includes('Checking')")
  p.evaluate('document.fonts.ready')
  p.wait_for_timeout(860)
  inspect('initial')
  assert not requests
  if os.environ.get('DEEP_ONLY'):
    click('[data-hour="1"]')
    wait('w.readyLight && !document.querySelector(".light-save").disabled')
    inspect('low-sun')
    p.keyboard.press('Escape')
    assert not errors,errors
    sys.exit(0)
  assert lab,'Run this instrumented check on lab software WebGPU'
  assert p.evaluate("!atlas.settings.trace && !atlas.ctrl.refinement.active()")
  if fine:
   p.wait_for_selector('.ray-surface')
   click('[data-fidelity="1"]')
   click('[data-bounce="1"]')
   assert p.evaluate("atlas.settings.fineSurfaces&&!atlas.settings.trace")
   assert 'Fine surfaces'in p.inner_text('.light-auto')
   assert 'architecture.bin' not in requests
  click('.light-auto')
  wait("atlas.settings.trace")
  p.keyboard.press('Escape')
  wait("observedFrames.length>0")
  report('initial',p.evaluate('observedFrames[0].spec'))
  def info(name):
    state=p.evaluate("[location.hash,observedFrames.length,workerStops,seen.slice(-2),document.querySelector('#ray-layer').hidden,atlas.settings.trace]")
    report(name,state)
    return state
  def shot(name):
    info(name)
    p.screenshot(path=out/(name+'.png'))
  def idle():wait("!!document.querySelector('.ray-ready')||!atlas.settings.trace")
  def noImage():assert p.evaluate("document.querySelector('#ray-layer').hidden")
  try:
   info('start')
   p.evaluate("atlas.visit('rotunda')")
   noImage()
   wait("observedFrames.length>=2")
   wait("seen.some(([n,k])=>n===2 && k==='working')")
   p.keyboard.press('ArrowRight')
   wait("workerStops>=2")
   noImage()
   info('move')
   wait("observedFrames.length>=3")
   idle()
   shot('indoor')
   if fine:
    assert p.evaluate("observedFrames.every(o=>o.level.architecture&&o.level.budget===400000&&o.level.reflected)")
    assert 'architecture.bin'in requests and 'indirect.bin'not in requests and 'worker.bin'not in requests
   assert p.evaluate("!!document.querySelector('.ray-ready') && !document.querySelector('#ray-layer').hidden")
   assert p.evaluate("observedFrames.at(-1).spec.id==='rotunda'")
   p.keyboard.press('t')
   wait("atlas.ctrl.ruler.active")
   noImage()
   info('ruler')
   p.keyboard.press('Escape')
   wait("!atlas.ctrl.ruler.active")
   p.evaluate("location.hash='cutaway-lengthwise'")
   wait("document.body.dataset.mode==='section'")
   wait("observedFrames.at(-1).spec.crossCut===.25")
   report('section',p.evaluate('observedFrames.at(-1).spec'))
   offset=p.evaluate('observedFrames.at(-1).spec.offset')
   assert max(map(abs,offset))>.06
   idle()
   shot('cutaway')
   assert p.evaluate("document.querySelector('.ray-ready')!==null")
   import base64
   for k in ['ray-layer','motion']:
    data=p.evaluate("""k=>(k==='motion'?w.portable.canvas:document.querySelector('#ray-layer')).toDataURL('image/png')""",k)
    (out/(k+'.png')).write_bytes(base64.b64decode(data.split(',')[-1]))
   import numpy as np
   def mask(name):
    im=Image.open(out/(name+'.png')).convert('RGBA')
    return np.array(im.resize((180,120)))[:,:,3]>128
   a,z=mask('ray-layer'),mask('motion')
   ratio=(a&z).sum()/(a|z).sum()
   report('Silhouette overlap',ratio)
   assert ratio>.90,ratio
   p.keyboard.press('g')
   wait('!!document.querySelector(".study-body")')
   noImage()
   wait("document.querySelector('.light-auto').getAttribute('aria-checked')==='true'")
   if fine:
    wait('document.querySelector(\'[data-fidelity="1"]\').getAttribute("aria-pressed")==="true"')
   p.evaluate("window.failNow=true")
   p.keyboard.press('Escape')
   wait("!atlas.settings.trace")
   info('simulated error')
   noImage()
   p.evaluate("window.failNow=false")
   p.keyboard.press('g')
   wait("!document.querySelector('.light-auto')?.disabled")
   click('.light-auto')
   wait("atlas.settings.trace")
   click('.light-auto')
   wait("!atlas.settings.trace")
   p.keyboard.press('Escape')
   p.wait_for_timeout(2200)
   summary=info('off')
   assert summary[1]==summary[2] and summary[4] and not summary[5]
   assert not errors,errors
   report('Passed')
  finally:
   info('end')
   if errors:report(errors)
 finally:b.close()
