"""Integrated controls, image provenance, tour continuity and fallback."""
from views import *
from entry4 import production
from pathlib import Path
from PIL import Image,ImageStat
import os,sys,base64,json,time
out=Path('tests/lighting')/os.getenv('OUT','uiA')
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
  errors=[];requests=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda m:print(m.type,m.text[:186],flush=True) if m.type in ['error','warning'] else None)
  p.on('request',lambda r:requests.append(r.url)if '/rt/'in r.url else None)
  p.on('response',lambda r:errors.append((r.status,r.url))if r.status>=400 else None)
  def at(*args):print(*args,flush=True)
  def click(sel):p.locator(sel).first.click()
  def press(key):p.keyboard.press(key)
  def shown(sel):p.locator(sel).first.wait_for(state='visible')
  def wait(expr):
   try:p.wait_for_function('()=>'+expr,timeout=42000)
   except Exception as e:
    at('timeout',expr,p.evaluate("""()=>[document.activeElement?.className,document.querySelector('#modal')?.className,document.querySelector('#modal')?.open,document.querySelector('.light-viewport')?.className,innerWidth,innerHeight,document.querySelector('.light-print')?.style.cssText]"""))
    raise
  def mode(m):wait("document.querySelector('[data-hour=\\\""+str(m)+"\\\"]')?.getAttribute('aria-pressed')==='true'&&!document.querySelector('.light-save').disabled")
  def frame(name):
   p.screenshot(path=out/(name+'.png'))
   data=p.evaluate("""()=>{
    const el=s=>document.querySelector(s)
    const box=s=>el(s).getBoundingClientRect()
    const {width:w,height:h}=box('.light-print')
    const b=el('.study-body')
    return [b.scrollWidth-b.clientWidth,b.scrollHeight-b.clientHeight,box('#modal').height,Math.round(w),Math.round(h),el('.light-info').textContent.slice(0,45)]}""")
   at(name,data)
   assert data[0]<=2 and min(data[3:5])>57 and data[2]<=p.viewport_size['height']+.5,data
  key=os.getenv('VIEW','tomb?tour=inside')
  p.goto(url+'?portable&eco&reduced#'+key,wait_until='domcontentloaded')
  p.wait_for_selector('body.ready',state='attached',timeout=360000)
  assert p.evaluate('!!window.w?.portable'),errors
  p.evaluate('document.fonts.ready')
  view=p.evaluate("[location.hash,w.camera.position.toArray()]")
  at('view',view)
  assert not requests,requests
  press('g')
  shown('#modal[data-page=lighting] .light-print')
  mode(0)
  wait("!document.querySelector('.light-info').textContent.startsWith('Checking')")
  assert not requests,requests
  frame('day')
  click('[data-hour="1"]');mode(1)
  frame('evening')
  click('[data-hour="2"]');mode(2)
  assert p.evaluate('w.readyLight')
  assert [s.split('/')[-1]for s in requests]==['lighting.bin'],requests
  frame('lamps')
  ev=p.locator('#light-ev')
  ev.focus();press('ArrowRight')
  wait("document.querySelector('.light-exposure output').textContent==='+0.1 EV'&&!document.querySelector('.light-save').disabled")
  if engine=='chromium':
   with p.expect_download() as download:click('.light-save')
   f=out/'export.png';download.value.save_as(f)
   with Image.open(f) as im:
    stat=ImageStat.Stat(im)
    at('PNG',im.size,im.info.get('Title'),len(im.info.get('Source','')),stat.mean)
    assert min(im.size)>200 and max(stat.stddev[:3])>12 and 'Lamplight'in im.info['Title']
    assert 'OpenStreetMap'in im.info['Source']and'creativecommons.org'in im.info['Source']and'Wikimedia'in im.info['Source']
    assert '"exposure":0.1'in im.info['Description']
    meta=json.loads(im.info['Description'].split('reconstruction. ')[-1])
    assert meta['width']==im.width and meta['height']==im.height and meta['mood']==2 and meta['id']==key.split('?')[0]
  assert p.locator('.light-auto').is_hidden()
  if p.locator('.trace-go').is_enabled():
   assert p.locator('#light-quality').input_value()=='local'
  else:assert p.locator('#light-quality').is_hidden()
  press('Escape')
  wait("!document.querySelector('#modal').open")
  assert view==p.evaluate("[location.hash,w.camera.position.toArray()]"),view
  assert p.locator('#still').is_hidden()
  click('#tools [data-go="menu"]')
  click('#modal [data-go="lighting"]');mode(2)
  for w,h in window_sizes:
    at('checking',w,h)
    p.set_viewport_size(dict(width=w,height=h))
    p.wait_for_timeout(420)
    p.evaluate("document.querySelector('.study-body').scrollTop=0")
    wait("Math.abs(document.querySelector('.light-print').clientWidth/document.querySelector('.light-print').clientHeight-innerWidth/innerHeight)<.05")
    frame(str(w))
    if os.getenv('AXE') and w in [390,1366,320]:
      if not p.evaluate('!!window.axe'):p.add_script_tag(path=os.environ['AXE'])
      result=p.evaluate("""async()=>{const o=await axe.run(document.querySelector('#modal'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return o.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])])}""")
      if result:errors.append(result)
    click('.light-expand')
    wait("document.querySelector('#modal.light-detail .light-viewport')===document.activeElement")
    press('=')
    press('ArrowRight')
    wait("document.querySelector('.light-viewport').classList.contains('magnified')")
    press('0')
    wait("!document.querySelector('.light-viewport').classList.contains('magnified')")
    zoom=p.locator('.light-frame [data-paper=actual]')
    if zoom.is_enabled():
      zoom.click()
      wait("document.querySelector('.light-scale').textContent==='100%'")
      assert abs(p.evaluate("document.querySelector('.light-reference').getBoundingClientRect().width-document.querySelector('.light-reference').width"))<1.1
    click('.light-frame [data-paper=in]')
    wait("document.querySelector('.light-viewport').classList.contains('magnified')")
    if os.getenv('AXE') and w in [390,1366,320]:
      result=p.evaluate("""async()=>{const o=await axe.run(document.querySelector('#modal'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return o.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])])}""")
      if result:errors.append(result)
    frame('detail'+str(w))
    assert p.evaluate('''()=>{
     const b=document.querySelector('.study-body')
     const c=document.querySelector('.light-frame .paper-tools').getBoundingClientRect()
     return b.scrollHeight<=b.clientHeight+2 && c.bottom<=innerHeight && c.left>0 && c.right<innerWidth
    }''')
    if w<700:click('.light-expand')
    else:press('Escape')
    wait("!!document.querySelector('#modal[open][data-page=lighting]:not(.light-detail)')")
    wait("!document.querySelector('.light-viewport').classList.contains('magnified')")
    assert p.locator('.light-exposure').is_visible()
  click('.light-reset');mode(0)
  assert p.locator('.light-exposure output').text_content()=='0 EV'
  press('Escape')
  click('#tools [data-go="menu"]')
  click('#modal [data-go="settings"]')
  click('#modal [data-go="lighting"]');mode(0)
  click('.light-notes summary')
  click('.light-notes [data-go="credits"]')
  click('[data-go="licenses"]')
  wait("document.querySelector('.legal pre')?.textContent.includes('meshy-dev/ThreeRT')")
  at('RT notices',len(p.locator('.legal pre').first.text_content()))
  press('Escape')
  p.evaluate("location.hash='cutaway-lengthwise'")
  wait("document.body.dataset.mode==='section'")
  before=p.locator('#cut-height').input_value()
  press('g');mode(0)
  click('[data-hour="1"]');mode(1)
  frame('section')
  press('Escape')
  assert before==p.locator('#cut-height').input_value()
  assert errors==[],errors
  at('passed',requests)
 finally:b.close()
