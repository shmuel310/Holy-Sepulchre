"""Compare stored views. Check browser, downloaded and standalone versions."""
from views import *
from entry4 import production
from pathlib import Path
from PIL import Image,ImageStat
import os,sys,base64,json,time
out=Path('tests/lighting')/os.getenv('OUT','proofPanelA')
out.mkdir(exist_ok=True,parents=True)
window_sizes=[(1366,820),(390,844),(760,375),(320,568),(1024,768)]
if os.getenv('WINDOWS'):window_sizes=[tuple(map(int,s.split('x')))for s in os.environ['WINDOWS'].split()]
with production() as url,sync_playwright() as pw:
 engine=os.getenv('BROWSER','chromium')
 if engine=='chromium':b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 else:b=getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()+'_EXE'))
 try:
  W,H=window_sizes[0]
  p=b.new_page(viewport=dict(width=W,height=H),device_scale_factor=1,has_touch=bool(os.getenv('TOUCH')),accept_downloads=True)
  p.set_default_timeout(185000)
  errors=[];requests=[];online=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda m:print(m.type,m.text[:186],flush=True) if m.type in ['error','warning'] else None)
  p.on('request',lambda r:requests.append(r.url)if '/rt/'in r.url else None)
  p.on('request',lambda r:online.append(r.url)if r.url.startswith('http')else None)
  p.on('response',lambda r:errors.append((r.status,r.url))if r.status>=400 else None)
  def at(*args):print(*args,flush=True)
  def click(sel):p.locator(sel).first.click()
  def press(key):p.keyboard.press(key)
  def shown(sel):p.locator(sel).first.wait_for(state='visible')
  def wait(expr):p.wait_for_function('()=>'+expr)
  def ready(idx):
    wait("""document.querySelector('#proof-list')?.value==='"""+str(idx)+"""'&&document.querySelector('.proof-wait').hidden&&!!document.querySelector('.proof-media img').naturalWidth""")
  def frame(name):
    p.screenshot(path=out/(name+'.png'))
    data=p.evaluate("""()=>{
     const el=s=>document.querySelector(s)
     const box=s=>el(s).getBoundingClientRect()
     const {width:w,height:h,top:t}=box('.proof-frame')
     const b=el('.proof-body')
     return [b.scrollWidth-b.clientWidth,b.scrollHeight-b.clientHeight,box('#modal').height,Math.round(w),Math.round(h),Math.round(t),Math.round(box('.proof-range').bottom),Math.round(box('.proof-download').bottom),Math.round(box('.proof-roll').bottom)]}""")
    at(name,data)
    assert data[0]<=2 and min(data[3:5])>108 and data[2]<=p.viewport_size['height']+.5 and data[5]>=-1 and abs(data[3]/data[4]-1.5)<.025,data
  solo=os.getenv('SOLO')
  local=os.getenv('BOOK')
  preview=bool(solo and os.getenv('THREE_VIEWS'))
  count=int(os.getenv('COUNT_VIEWS','3')) if preview else 9
  flags="" if solo else "?portable&eco&reduced#threert-roofscape"
  if solo or local:
    from offline import primary
    document=primary(p,solo or local,flags)
    assert online==[document.split("#")[0]],online[:3]
    online.clear()
  else:p.goto(url+flags,wait_until="domcontentloaded",timeout=400000)
  if not solo:p.wait_for_selector('body.ready',state='attached',timeout=360000)
  ready(0)
  p.evaluate('document.fonts.ready')
  if not solo:
    view=p.evaluate("[location.hash,w.camera.position.toArray()]")
    at('view',view)
  slider=p.locator('.proof-range input')
  def fraction():return int(slider.input_value())
  def factor():
    return p.locator('.proof-media').evaluate("m=>m.getBoundingClientRect().width/m.parentElement.clientWidth")
  assert 49<=fraction()<=51
  frame('first')
  for w,h in window_sizes:
    p.set_viewport_size(dict(width=w,height=h))
    p.wait_for_timeout(480)
    p.evaluate("document.querySelector('.proof-body').scrollTop=0")
    frame(str(w))
    if os.getenv('AXE') and w in [390,1366,320]:
      if not p.evaluate('!!window.axe'):p.evaluate(Path(os.environ['AXE']).read_text()+'\n;void(0)')
      result=p.evaluate("""async()=>{const o=await axe.run(document.querySelector('#modal'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return o.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])])}""")
      if result:errors.append(result)
    click('[data-proof-expand]')
    p.wait_for_timeout(305)
    frame('big'+str(w))
    click('[data-proof-expand]')
  p.set_viewport_size(dict(width=W,height=H))
  wait("[...document.querySelectorAll('.proof-roll img')].filter(i=>i.naturalWidth===318).length==="+str(count))
  el=p.locator('.proof-frame')
  el.focus()
  press('ArrowLeft');ready(count-1)
  press('ArrowRight');ready(0)
  click('[data-fraction="100"]')
  assert fraction()==100
  click('[data-fraction="0"]')
  assert fraction()==0
  click('[data-fraction="50"]')
  slider.focus();press('ArrowLeft')
  assert fraction()==49,fraction()
  wait("!document.querySelector('.proof-boundary').hidden")
  box=el.bounding_box()
  def pt(x,y=.48):return (box['x']+x*box['width'],box['y']+y*box['height'])
  def drag(f,t):
    p.mouse.move(*pt(*f));p.mouse.down()
    p.mouse.move(*pt(*t),steps=4);p.mouse.up()
  drag((.49,.5),(.237,.5))
  assert 22<=fraction()<=25,fraction()
  assert .95<factor()<1.05
  click('.proof-frame [data-paper=in]')
  assert factor()>1.4,factor()
  drag((.71,.78),(.79,.65))
  f=p.locator('.proof-media')
  was=f.bounding_box()
  el.focus();press('ArrowRight')
  assert f.bounding_box()['x']<was['x']-2
  ready(0);frame('zoom')
  p.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.received=s}},configurable:true})")
  click('.proof-copy')
  wait("!!window.received")
  copied=p.evaluate("received")
  from urllib.parse import urlparse,parse_qs
  at('copied',[copied[:136]])
  addr,arg=urlparse(copied).fragment.split('?')
  q=parse_qs(arg)
  assert addr=='threert-roofscape' and int(q['split'][0])==fraction()and abs(float(q['zoom'][0])-factor())<.005
  assert abs(float(q['x'][0])-.5)>.03
  if solo or local:
   assert copied.startswith('#')
  else:
   assert copied.startswith(url+'#')
   p.evaluate("document.querySelector('.proof-body').scrollTop=0")
   before=f.bounding_box()
   p.evaluate("s=>location.hash=s",urlparse(copied).fragment)
   wait("document.querySelector('.proof-range input').value==='"+q['split'][0]+"' && document.querySelector('.proof-media img').naturalWidth===1440")
   ready(0)
   p.wait_for_timeout(330)
   after=f.bounding_box()
   at('framing',before,after)
   assert max(abs(before[k]-after[k])for k in ['x','y','width','height'])<2.3,(before,after)
   p.evaluate("()=>{navigator.clipboard.writeText=async()=>{throw Error('Disabled')};document.execCommand=()=>false}")
   click('.proof-copy');shown('.proof-address')
   assert p.locator('.proof-address').input_value().startswith(url+'#threert-roofscape?')
   press('Tab')
   click('.proof-next');ready(1)
   assert p.locator('.proof-address').is_hidden()
   click('.proof-back');ready(0)
  if p.locator('.proof-frame [data-paper=fit]').is_enabled():click('.proof-frame [data-paper=fit]')
  assert .95<factor()<1.05
  click('[data-fraction="50"]')
  click('.proof-next');ready(1)
  click('.proof-back');ready(0)
  for i in ([2,0,count-1,*range(3,count-1),2,1]if preview else[3,2,4,6,7,5,8,1]):
    click('[data-proof="'+str(i)+'"]')
    at('pick',i,p.evaluate("""[document.querySelector('#proof-list')?.value,document.activeElement.dataset.proof,document.querySelector('.proof-wait')?.textContent]"""))
    try:
      p.set_default_timeout(28000)
      ready(i)
    except Exception:
      at('could not open',i,errors,p.evaluate("""[document.querySelector('#proof-list')?.value,document.activeElement.dataset.proof,document.querySelector('.proof-wait')?.textContent,[...document.querySelectorAll('.proof-media img')].map(i=>[i.src.slice(0,88),i.complete,i.naturalWidth])]"""))
      frame('missing')
      raise
    finally:p.set_default_timeout(185000)
    assert p.locator('[data-proof][aria-pressed=true]').count()==1
    if i in [2,1,7]:frame('plate'+str(i))
  if engine=='chromium':
    with p.expect_download()as download:click('.proof-download')
    f=out/'download.png';download.value.save_as(f)
    with Image.open(f)as im:
      d=im.info
      at('saved',im.size,d.get('Title'),len(d.get('Source','')))
      assert im.size==(1440,960)and 'ThreeRT'in d['Title']and '"stored":true'in d['Description']and'"samples":32'in d['Description']
      assert 'OpenStreetMap'in d['Source']and 'Wikimedia'in d['Source']and'creativecommons.org'in d['Source']
  p.select_option('#proof-list',str(count-2));ready(count-2)
  if not solo:
    click('.proof-visit')
    wait("document.body.dataset.mode==='section'&&!document.querySelector('#modal').open")
    press('g');shown('.light-print')
    click('#modal [data-go="proofs"]');shown('.proof-next')
    p.select_option('#proof-list','1');ready(1)
    click('.proof-visit')
    wait("location.hash.includes('tomb')&&!document.querySelector('#modal').open")
    click('#tools [data-go="menu"]')
    click('#modal [data-go=proofs]')
    ready(1)
    press('Escape');wait("!document.querySelector('#modal').open")
    assert p.evaluate("location.hash.includes('tomb')")
    assert not any(r.endswith(('worker.bin','processor.bin','still.bin'))for r in requests)
  else:
    click('.proof-notes summary')
    click('.proof-notes [data-go=credits]')
    shown('dialog[open]')
    press('Escape')
    wait("!document.querySelector('dialog[open]')")
  if solo or local:assert not online,online[:3]
  assert errors==[],errors
  at('passed',engine,len(requests),len(online))
 finally:b.close()
