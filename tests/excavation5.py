"""Explore the St Vartan section, scale, paper, gallery and plate failure path."""
from views import page_for
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os,json
out=Path('tests')/os.getenv('CHECK','excavation5')
out.mkdir(parents=True,exist_ok=True)
sizes=sys.argv[1:] or ['1366x862','390x844','320x568','844x390','568x320','768x1024','480x480','340x708','1280x648','1024x768','1920x1080','360x740']
keys=['section','plan','ship','drum']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1280,800)
 p.set_default_timeout(4500)
 url='http://localhost:3000/?reduced&stills'
 errors=[]
 def problem(e):
  print('page',e,flush=True);errors.append(str(e))
 p.on('pageerror',problem)
 p.goto(url+'#excavation',wait_until='domcontentloaded')
 def wait(j):
  p.wait_for_selector('[data-diagram="'+str(j)+'"] .dig-wait[hidden]',state='attached')
  p.wait_for_function("()=>!!document.querySelector('.dig-mount img[aria-hidden=false]')?.naturalWidth")
 def check(label,j):
  p.wait_for_timeout(40)
  issues=p.evaluate("""()=>[...document.querySelectorAll('#modal,.dig-body,.dig-layout,.dig-plane,.facade-side,.dig-body button:not(.dig-pin),.dig-notes,.dig-level,.dig-presets,.dig-tabs,.dig-rail')].filter(x=>x.offsetWidth>0&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.innerText?.slice(0,24),x.scrollWidth,x.clientWidth])""")
  if issues:errors.append([size,label,issues])
  scale=p.evaluate('''()=>{const w=s=>document.querySelector(s).getBoundingClientRect().width
  const [val,unit]=document.querySelector('.dig-tape span').innerText.split(' ')
  return w('.dig-tape i')/w('.dig-mount')*(unit==='cm'?100:unit==='mm'?1000:1)/val}''')
  assert abs(scale*[9.962,10.345,.825,.403][j]-1)<.002,(j,scale)
  p.screenshot(path=out/(size+'-'+label+'.jpg'),quality=86)
 def tab(j):
  p.locator('.dig-body').evaluate('(e)=>e.scrollTop=0')
  p.locator('[data-dig="'+str(j)+'"]').click()
  wait(j)
 def choose(k):
  p.locator('[data-focus="'+str(k)+'"]').click()
 def view():return p.locator('.dig-mount img[aria-hidden="false"]').get_attribute('src')
 def top():p.locator('.dig-body').evaluate('(e)=>e.scrollTop=0')
 def fit():
  btn=p.locator('.dig-body [data-paper="fit"]')
  if btn.is_enabled():btn.click()
 wait(0)
 for i,size in enumerate(sizes):
  print(size,flush=True)
  w,h=map(int,size.split('x'));p.set_viewport_size({'width':w,'height':h})
  for j in range(4):
   tab(j);fit()
   if j==2:choose(0)
   if j==0:choose(3)
   wait(j);top();check(keys[j],j)
   if i>=2:continue
   target=p.locator('.dig-rail input')
   if j==0:
    assert p.locator('.dig-rail output').inner_text()=='747.65 m'
    choose(2);wait(j)
    assert 'south' in view()
    assert p.locator('.dig-rail output').inner_text()=='748.55 m'
    p.locator('[data-face="0"]').click();wait(j)
    assert 'north' in view()
    target.press('Home')
    assert p.locator('.dig-rail output').inner_text()=='743.70 m'
    target.press('ArrowRight')
    assert p.locator('.dig-rail output').inner_text()=='743.71 m'
    p.locator('[data-face="1"]').click();wait(j)
    top();check('quarry',j)
    choose(4);wait(j)
    p.locator('.dig-frame').press('+')
    top();check('zoom',j)
   if j==1:
    assert p.locator('.dig-pin').count()==6
    p.locator('[data-wall="5"]').click();wait(j)
    p.locator('[data-wall="0"]').click();wait(j)
    assert 'chapel' in view()
    p.locator('[data-blend="100"]').click();wait(j)
    assert 'below' in view()
    target.press('ArrowLeft');wait(j)
    assert target.input_value()=='99'
    choose(2);wait(j)
    assert 'partly exposed' in p.locator('.dig-notes').inner_text()
   if j==2:
    choose(4)
    assert 'VIMUS' in p.locator('.dig-notes').inner_text()
    top();check('letters',j)
    p.locator('.dig-body [data-image]').click()
    assert 'ship-stone' in p.locator('.imageWrap img').get_attribute('src')
    p.locator('.photo-bar [data-go="excavation"]').click();wait(j)
    assert 'VIMUS' in p.locator('.dig-notes').inner_text()
    assert p.locator('.dig-body [data-paper=fit]').is_enabled()
   if j==3:
    choose(3)
    p.locator('[data-light="0"]').click();wait(j)
    for step in range(1,7):
     target.press('ArrowRight');wait(j)
     assert 'mark'+str(step) in view()
    top();check('cross',j)
 p.set_viewport_size({'width':1280,'height':800})
 p.evaluate("()=>location.hash='studies'")
 p.wait_for_selector('.study-index')
 for j,k in enumerate(['excavation','quarry-plan','ship','drum']):
  p.evaluate('s=>location.hash=s',k)
  wait(j)
 p.locator('.modal-bar [data-go=studies]').click()
 assert p.locator('.research-link').count()>=12
 p.locator('.research-link[data-go=excavation]').click()
 wait(0)
 p.route('**/vart-south.webp',lambda route:route.abort())
 p.goto(url+'#excavation')
 p.reload(wait_until='domcontentloaded')
 wait(0)
 p.locator('[data-face="1"]').click()
 p.locator('[data-retry]').wait_for()
 p.unroute('**/vart-south.webp')
 p.locator('[data-retry]').click();wait(0)
 assert 'south' in view()
 print('errors',json.dumps(errors,ensure_ascii=False)[:1300],flush=True)
 assert not errors
 b.close()
