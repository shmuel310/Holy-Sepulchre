"""Browser checks for the St Helena two-record comparison."""
from views import page_for
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, json, os
out=Path('tests')/os.getenv('CHECK','traces5')
out.mkdir(exist_ok=True,parents=True)
sizes=sys.argv[1:] or ['1366x862','390x844','320x568','844x390','568x320','768x1024','480x480','340x708','1280x648']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1280,800)
 addr='http://localhost:3000/?reduced&stills'
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(addr+'#traces',wait_until='domcontentloaded')
 canvas=p.locator('.tr-view canvas')
 wait=lambda s:p.wait_for_selector('.tr-view canvas[data-rendered="'+s+'"]')
 wait('flight')
 def snap(label):
  p.wait_for_timeout(105)
  issues=p.evaluate("""()=>[...document.querySelectorAll('#modal, .tr-body, .hl-side,.hl-studio,.hl-copy,.tr-body button,.tr-table th,.tr-controls,.tr-table,.hl-view,.tr-values,.hl-notes,.study-links')].filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.clientWidth,e.scrollWidth,e.textContent.slice(0,28)])""")
  if issues:errors.append([size,label,issues])
  p.screenshot(path=out/(size+'-'+label+'.png'))
 def btn(key):
  p.locator('[data-tr="'+key+'"]').click()
 def closeup(key):
  p.locator('[data-tr-focus="'+key+'"]').click()
  p.wait_for_selector('.tr-view canvas[data-mode="'+key+'"]')
 def top():
  p.locator('.tr-body').evaluate('(e)=>e.scrollTop=0')
 for i,size in enumerate(sizes):
  w,h=map(int,size.split('x'));p.set_viewport_size({'width':w,'height':h})
  btn('flight');wait('flight')
  btn('reset');top()
  snap('stair')
  if i<2:
   assert int(canvas.get_attribute('data-shown'))>47000
   closeup('top');top();snap('steps')
   n=int(canvas.get_attribute('data-shown'))
   btn('a');p.wait_for_timeout(65)
   assert int(canvas.get_attribute('data-shown'))<n
   btn('reset');top()
   canvas.focus();canvas.press('+');canvas.press('ArrowLeft');canvas.press('Home')
   p.wait_for_function("()=>document.querySelector('.tr-view canvas').dataset.mode==='all'")
   box=canvas.bounding_box()
   p.mouse.click(box['x']+box['width']*.5,box['y']+box['height']*.54)
   p.wait_for_timeout(50)
   if not p.locator('.hl-probe i').count():canvas.press('Enter')
   assert 'mm' in p.locator('.hl-probe').inner_text(),p.locator('.hl-probe').inner_text()
   snap('point')
  btn('shaft');wait('shaft')
  top()
  snap('shaft')
  if i<2:
   n=int(canvas.get_attribute('data-shown'))
   closeup('fit');assert 2860<int(canvas.get_attribute('data-shown'))<n
   closeup('check');top();snap('lower')
   for key in ['b','a','photo','outline']:btn(key)
   p.wait_for_selector('.tr-view .hl-message:visible')
   btn('reset');p.wait_for_selector('.tr-view .hl-message',state='hidden')
  p.locator('.tr-explain summary').click()
  p.locator('.tr-explain table').scroll_into_view_if_needed()
  if i<2:snap('table')
  print(size,errors[-1:] if errors else 'OK',flush=True)
 p.locator('[data-go="helena"]:visible').first.click()
 p.wait_for_selector('.hl-view canvas[data-rendered=preview]')
 p.locator('[data-go="traces"]:visible').first.click()
 wait('flight')
 p.locator('.tr-enter').click()
 p.wait_for_function("()=>atlas.context.active==='grotto-stair'")
 p.evaluate("()=>location.hash='shaft-traces'");wait('shaft')
 p.keyboard.press('Escape')
 p.wait_for_selector('#modal',state='hidden')
 p.route('**/helena-traces.bin',lambda r:r.abort())
 p.evaluate("()=>location.hash='traces'")
 p.wait_for_selector('.tr-reload:visible')
 assert '35,716' in p.locator('.tr-values').inner_text()
 p.unroute('**/helena-traces.bin')
 btn('retry');wait('flight')
 b.close()
print('errors',errors)
assert not errors
