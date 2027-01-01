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
def report(*a):print(*a,flush=True)
def verify(p,sel,label):
 with p.expect_download() as d:p.locator(sel).first.click()
 image=d.value
 dst=out/(label+'.png')
 image.save_as(dst)
 with Image.open(dst) as im:
  desc=json.loads(im.info['Description'].split('reconstruction. ')[-1])
  assert all(key in desc for key in ('id','eye','orientation','ev','walk','near','fov','mood','exposure','width','height'))
  assert [im.width,im.height]==[desc['width'],desc['height']]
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
    window.deviceCaps=[a.limits.maxStorageBufferBindingSize,a.limits.maxBufferSize,a.limits.maxTextureArrayLayers,a.limits.maxTextureDimension2D]
    // Simulate eligibility for the full button only. Cancel it before
    // worker startup. Compact passes query the unmodified worker GPU.
    const l=a.limits
    return {info:{},limits:{maxStorageBufferBindingSize:268435456,maxBufferSize:536870912,maxTextureDimension2D:l.maxTextureDimension2D,maxTextureArrayLayers:l.maxTextureArrayLayers,maxStorageBuffersPerShaderStage:l.maxStorageBuffersPerShaderStage}}
  }
  Object.defineProperty(navigator,'deviceMemory',{value:8,configurable:true})
  const original=Worker.prototype.postMessage,kill=Worker.prototype.terminate
  window.observedFrames=[]
  window.workerStops=0
  Worker.prototype.postMessage=function(message,...args){
    if(message?.phase==='start'&&message?.level?.budget){
      const {level,spec}=message
      window.observedFrames.push({level:{...level},spec})
      if(level.tilePixels)level.tilePixels=4700
      this.isLight=true
      Object.assign(level,{long:156,pixels:16700,count:4,budget:110000,texels:2100000,normals:false,side:512,skySize:1024,lights:16,extra:0})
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
  if lab:p.add_init_script(overrides)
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
  assert not p.locator('.trace-go').is_disabled(),msg()
  if lab:
   report('Capabilities',p.evaluate("deviceCaps"))
   assert p.locator('#light-quality option').all_text_contents()==['Detailed still','Quick preview','4K still','Full ThreeRT · Experimental','CPU preview','CPU still','CPU fine detail','CPU 4K still']
   p.select_option('#light-quality','print')
   assert '64 passes' in msg() and '3840 px'in msg() and p.locator('#light-print-advice').is_visible()
   inspect('print-choice')
   p.select_option('#light-quality','full')
   assert p.locator('#light-advice').is_visible() and p.locator('#light-print-advice').is_hidden()
   assert '24 passes'in msg()
   inspect('full-choice')
   p.evaluate("""()=>{
    const go=document.querySelector('.trace-go')
    go.click()
    if(!document.querySelector('#light-quality').disabled)throw Error('Quality selection changed while rendering')
    go.click()
   }""")
   # Interruption before loading a worker leaves no graphics context.
   assert 'path.bin'not in requests,requests
   p.select_option('#light-quality','quick')
   assert '8 passes'in msg()and p.locator('#light-advice').is_hidden()
   inspect('quick-choice')
  click('.trace-go')
  wait("document.querySelector('.trace-go').classList.contains('active')")
  click('.trace-go')
  assert p.locator('.light-progress').is_hidden(),msg()
  inspect('stop')
  click('.trace-go')
  wait("document.querySelector('.trace-go').classList.contains('active')")
  p.set_viewport_size(dict(width=390,height=844))
  wait("!document.querySelector('.light-resized').hidden")
  assert p.locator('.light-resized button').is_disabled()
  inspect('rotated')
  click('.light-expand')
  assert p.locator('.light-abort').is_visible()
  monitor()
  wait("document.querySelector('.light-abort').hidden")
  assert p.locator('.light-split').is_visible()
  click('.light-split')
  inspect('rotate-frame')
  assert abs(p.evaluate("document.querySelector('.light-print').offsetWidth/document.querySelector('.light-print').offsetHeight")-1.5)<.02
  p.set_viewport_size(dict(width=1200,height=800))
  wait("document.querySelector('.light-resized').hidden")
  assert p.locator('.light-traced').is_visible()
  click('.light-split')
  click('.light-expand')
  inspect('complete')
  assert 'passes complete' in msg(),msg()
  click('.trace-compare')
  assert p.locator('.light-wipe').is_visible()
  p.keyboard.press('Home')
  assert p.locator('.light-wipe input').input_value()=='0'
  p.keyboard.press('End')
  assert p.locator('.light-wipe input').input_value()=='100'
  p.locator('.light-wipe input').fill('38')
  inspect('compare')
  click('.light-expand')
  wait("document.querySelector('#modal.light-detail .light-viewport')===document.activeElement")
  p.keyboard.press('=')
  p.keyboard.press('ArrowRight')
  wait("document.querySelector('.light-viewport').classList.contains('magnified')")
  def aligned():
   check=p.evaluate("""()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    const box=rect('.light-print')
    const pct=parseFloat(document.querySelector('.light-print').style.getPropertyValue('--split'))
    const line=rect('.light-wipe i')
    return [box.left+box.width*pct/100,line.left+line.width/2,rect('.light-wipe').width,rect('.light-wipe').left]
   }""")
   report('divider',check)
   assert abs(check[0]-check[1])<1.6
   return check
  _,x,width,start=aligned()
  y=p.locator('.light-wipe i').bounding_box()['y']+15
  p.mouse.move(x,y);p.mouse.down()
  p.mouse.move(start+.72*width,y,steps=4)
  p.mouse.up()
  assert p.locator('.light-wipe input').input_value()=='72'
  aligned()
  inspect('pan-compare')
  click('.light-split')
  assert p.locator('.light-wipe').is_hidden()and p.locator('.light-traced').is_visible()
  click('.light-split')
  p.keyboard.press('Home')
  assert p.locator('.light-wipe input').input_value()=='0'
  p.keyboard.press('End')
  assert p.locator('.light-wipe input').input_value()=='100'
  p.locator('.light-wipe input').fill('38')
  aligned()
  p.keyboard.press('Escape')
  wait("!!document.querySelector('#modal[open][data-page=lighting]:not(.light-detail)')")
  assert p.locator('.light-wipe').is_visible()
  aligned()
  first=verify(p,'.light-save','save')
  assert 'worker.bin' in requests and 'tree.bin' in requests and 'lighting.bin' in requests
  with Image.open(out/'save.png')as img:
    info=json.loads(img.info['Description'].split('reconstruction. ')[-1])
    report('renderer',info.get('renderer'),'passes',info.get('samples'))
    assert info['renderer']=='ThreeRT compact' and info['aspect']==1.5 and info['mood']==0
    assert info['samples']==(4 if lab else 48)or(not lab and info['samples']>0)
  p.set_viewport_size(dict(width=800,height=600))
  wait("!document.querySelector('.light-resized').hidden")
  if lab:
   p.select_option('#light-quality','print')
   assert p.locator('.light-traced').is_visible()
  click('.light-resized button')
  wait("document.querySelector('.light-resized').hidden && document.querySelector('.light-traced').hidden")
  wait("Math.abs(document.querySelector('.light-print').offsetWidth/document.querySelector('.light-print').offsetHeight-4/3)<.02")
  p.set_viewport_size(dict(width=1200,height=800))
  wait("Math.abs(document.querySelector('.light-print').offsetWidth/document.querySelector('.light-print').offsetHeight-1.5)<.02")
  if lab:
   p.select_option('#light-quality','print')
   click('.trace-go')
   monitor()
   assert 'passes complete'in msg(),msg()
   assert p.evaluate('observedFrames.at(-1).level.long===3840')
   assert '4 passes'in p.locator('.light-size').inner_text()
   picture=verify(p,'.light-save','print')
   assert picture.tobytes()==first.tobytes(), 'Tiled output changed pixels'
   with Image.open(out/'print.png')as img:
     info=json.loads(img.info['Description'].split('reconstruction. ')[-1])
     assert info['renderer']=='ThreeRT compact' and info['samples']==4
   click('.trace-clear')
   p.select_option('#light-quality','detail')
  assert p.locator('.light-traced').is_hidden()
  click('[data-hour="2"]')
  wait("w.readyLight && !document.querySelector('.light-save').disabled && document.querySelector('[data-hour=\"2\"]').getAttribute('aria-pressed')==='true'")
  inspect('night')
  click('.trace-go')
  wait("!document.querySelector('.light-traced').hidden || document.querySelector('.light-progress').hidden")
  if p.locator('.light-progress').is_visible():
    click('.light-expand')
    p.evaluate("""()=>{const b=document.querySelector('.light-abort');if(!b.hidden)b.click()}""")
    p.keyboard.press('Escape')
  assert p.locator('.light-traced').is_visible(),msg()
  assert p.locator('.light-progress').is_hidden()
  inspect('stopped')
  second=verify(p,'.light-save','stopped-view')
  assert first.tobytes()!=second.tobytes()
  click('.light-reset')
  wait("!document.querySelector('.light-save').disabled && document.querySelector('.light-traced').hidden")
  if lab:
    p.select_option('#light-quality','full')
    p.evaluate("window.failNow=true")
    click('.trace-go')
    wait("document.querySelector('.light-info').textContent.includes('Simulated graphics failure')",15000)
    assert p.locator('#light-quality').input_value()=='detail'
    assert p.locator('#light-advice').is_hidden()
    assert p.evaluate("observedFrames.at(-1).level.mode")=='full'
    inspect('failure')
    p.evaluate("window.failNow=false")
  click('.trace-go')
  wait("document.querySelector('.trace-go').classList.contains('active')")
  p.keyboard.press('Escape')
  wait("!document.querySelector('.study-body')",20000)
  if lab:
   starts,ends,a=p.evaluate("[observedFrames.length,workerStops,observedFrames[0].spec]")
   report('terminated',starts,ends,a)
   assert starts>=3 and ends==starts
   assert a['aspect']==1.5 and a['eye']
  assert not errors,errors
  report('Passed')
 finally:b.close()
