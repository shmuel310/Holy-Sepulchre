from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys
root=Path('tests')/os.getenv('CHECK','guide5')
root.mkdir(exist_ok=True)
html=Path(os.getenv('GUIDE_FILE','shared/progress-30-december.html')).read_bytes()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=b.new_page()
 p.on('pageerror',lambda e:errors.append(str(e)))
 addr='http://localhost:3000/guide'
 def serve(r):
  if r.request.url==addr:r.fulfill(body=html,content_type='text/html; charset=utf-8')
  else:errors.append(r.request.url);r.abort()
 p.route('**/*',serve)
 p.goto(addr,timeout=100000)
 p.evaluate("()=>document.fonts.ready")
 p.evaluate("async()=>{const im=[...document.images].filter(m=>!!m.src);await Promise.all(im.map(m=>{m.loading='eager';return m.decode()}))}")
 assert p.locator('.route').count()==11
 assert p.locator('.caption>div').count()==13
 assert not p.evaluate("()=>[...document.links].some(a=>!a.href.match(/^(https?:|data:)/))")
 p.context.set_offline(True)
 def fit(k):
  over=p.evaluate("""()=>[...document.querySelectorAll('body,html,.choices,.paper,table,.route,.over,.credits,.caption,.totals,figcaption,dialog,.bottom,nav,.rail,.stage')].filter(e=>e.clientWidth>0&&e.scrollWidth-e.clientWidth>2).map(e=>[e.className||e.tagName,e.clientWidth,e.scrollWidth])""")
  if over:errors.append((sz,k,over))
 def snap(k,loc=None):
  name=root/(sz+'-'+k+'.jpg')
  if loc:p.locator(loc).screenshot(path=str(name),quality=88)
  else:p.screenshot(path=str(name),quality=87)
 for j,sz in enumerate(sys.argv[1:] or ['1440x900','390x844','320x568','844x390','1024x768','768x1024','412x915','568x320','1366x650','667x375','393x852','812x375','480x480']):
  w,h=map(int,sz.split('x'))
  p.set_viewport_size(dict(width=w,height=h));p.evaluate("window.scrollTo(0,0)")
  fit('main')
  if j<4:snap('start')
  p.locator('#walk').evaluate("e=>e.scrollIntoView()")
  if j<4:snap('views')
  p.click('#next')
  p.keyboard.press('ArrowRight')
  assert p.locator('output').inner_text()=='03 / 13'
  p.click('#prev')
  p.locator('[data-view="12"]').click()
  p.click('#enlarge')
  p.wait_for_selector('dialog[open]')
  p.wait_for_function('()=>document.querySelector("dialog img").naturalWidth>0')
  p.click('#scale')
  fit('full')
  if j<3:snap('zoom')
  p.keyboard.press('ArrowRight')
  assert p.locator('.bottom span').text_content()=='The south courtyard'
  p.keyboard.press('Escape')
  p.wait_for_selector('dialog[open]',state='detached')
  if p.locator('#lighting').count():
   for k in ('light-wipe','chapel-wipe'):
     slider=p.locator('#'+k)
     slider.focus();p.keyboard.press('End')
     assert slider.get_attribute('aria-valuetext')=='100% tour, 0% ThreeRT'
     p.keyboard.press('Home')
     assert slider.get_attribute('aria-valuetext')=='0% tour, 100% ThreeRT'
     slider.fill('49')
     assert slider.evaluate("s=>s.parentNode.style.getPropertyValue('--reveal')")=='49%'
     fit('lighting')
     if j<2 and k=='light-wipe':snap('compare','#lighting figure:first-of-type')
   assert p.locator('.credits [download="THIRD-PARTY-RT.txt"]').count()==1
  elif os.getenv('FINAL'):raise AssertionError('Missing lighting section')
  p.locator('#reveal').focus();p.keyboard.press('End')
  assert p.locator('#reveal').get_attribute('aria-valuetext').startswith('100%')
  p.keyboard.press('Home')
  p.locator('#reveal').fill('49')
  if j<3:snap('plan','#measure')
  for k in (range(11) if j<1 else [1,9]):
   q=p.locator('.route').nth(k)
   q.locator('summary').click()
   fit('route')
   assert q.locator('li:visible').count()>=8
   q.locator('summary').click()
  p.locator('.credits>summary').click()
  fit('credits')
  p.locator('.credits>summary').click()
  print(sz,errors[-1:],flush=True)
 for i in range(13):
  p.locator(f'[data-view="{i}"]').click()
  assert p.locator('output').text_content().startswith(f'{i+1:02}')
  assert p.locator('#enlarge img:visible').evaluate('e=>e.naturalWidth')>=1500
 b.close()
assert not errors,errors
print('Offline images, licences, routes and controls OK')
