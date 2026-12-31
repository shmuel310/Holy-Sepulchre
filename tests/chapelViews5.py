"""Western chapels comparison tests and alignment controls. Use a local request router without a server."""
from views import page_for
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,os
out=Path('tests')/os.getenv('CHECK','chapelViews5')
out.mkdir(parents=True,exist_ok=True)
sizes=sys.argv[1:] or ['1366x862','390x844','320x568','844x390','568x320','768x1024','480x480','340x708','1280x648','1024x768','1920x1080']
records=json.loads(Path('tour/src/chapelViews.json').read_text())
keys=[r['asset'] for r in records]
assert len(set(keys))==14 and sum(len(r['dots']) for r in records)==65
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1280,800)
 p.set_default_timeout(7400)
 url='http://localhost:3000/?reduced&stills'
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'#chapel-views',wait_until='domcontentloaded')
 def wait(j):p.wait_for_selector('[data-ready="'+keys[j]+'"]')
 wait(0)
 def check(label,snap=True):
  p.wait_for_timeout(60)
  issues=p.evaluate("""()=>[...document.querySelectorAll('#modal,.epoch-body,.chapel-check,.chapel-pick,.facade-layout,.paired-pane,.era-strip,.facade-side,.epoch-body button:not([data-era]),.era-note,.study-foci')].filter(x=>x.offsetWidth>0&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.innerText?.slice(0,24),x.scrollWidth,x.clientWidth])""")
  if issues:errors.append([size,label,issues])
  if snap:p.screenshot(path=out/(size+'-'+label+'.jpg'),quality=84)
 def select(i):
  p.locator('.arcade-cameras select').select_option(str(i))
  wait(i)
 def top():
  p.locator('.epoch-body').evaluate('(e)=>e.scrollTop=0')
 for i,size in enumerate(sizes):
  w,h=map(int,size.split('x'));p.set_viewport_size({'width':w,'height':h})
  for j in (range(len(keys)) if i<2 else [0,3,4,7,9,11,13]):
   select(j);top();check(keys[j],j in [0,3,4,7,9,11,13])
   assert p.locator('.paired-pane .render-pair img').evaluate_all('''images=> images.every(e=>e.complete&&e.naturalWidth>850&&Math.abs(e.naturalWidth/e.naturalHeight-images[0].naturalWidth/images[0].naturalHeight)<.002)''')
   dots=records[j]['dots']
   assert p.locator('.chapel-check').is_visible()==bool(dots)
   if dots:
    p.locator('[data-map-fit]').check()
    drop=p.locator('.chapel-pick select')
    assert drop.locator('option').count()==len(dots)
    for k in (range(len(dots)) if not i else [0]):
     drop.select_option(str(k))
     assert p.locator('.chapel-marks i:visible').count()==2
     assert abs(float(p.locator('.chapel-pick p').inner_text().split('%')[0])-dots[k][5])<.006
    top();check('check-'+keys[j],j in [3,7])
   if i>1:continue
   text=p.locator('.era-caption').inner_text()
   p.locator('.study-foci button').nth(1).click()
   assert text!=p.locator('.era-caption').inner_text()
   p.locator('[data-amount="0"]').click()
   split=p.locator('#facade-divider')
   split.focus();split.press('ArrowRight');split.press('ArrowRight')
   assert split.input_value()=='2'
   p.locator('[data-amount="50"]').click()
   split.focus();split.press('ArrowLeft')
   assert split.input_value()=='49'
   p.locator('.epoch-body [data-image]').click()
   assert p.locator('.imageWrap img').get_attribute('src').endswith(keys[j]+'.webp')
   p.locator('.photo-bar [data-go="chapel-views"]').click()
   wait(j)
   assert split.input_value()=='49' and p.locator('.study-foci button[aria-pressed=true]').get_attribute('data-detail')=='1'
   if dots:
    assert p.locator('[data-map-fit]').is_checked()
    assert p.locator('.chapel-pick select').input_value()==str(k)
   if j==0:
    p.locator('#study-method summary').click()
    check('method')
    p.locator('#study-method summary').click()
   top()
  print(size,'done',flush=True)
 p.locator('[data-step="1"]').click();wait(0)
 p.locator('[data-step="-1"]').click();wait(13)
 p.locator('[data-era="1"]').click();wait(1)
 p.locator('[data-go="studies"]:visible').first.click()
 assert p.locator('.research-link').count()>=11
 p.locator('.research-link[data-go="chapel-views"]').click();wait(0)
 p.route('**/james-windows-model.webp',lambda route:route.abort())
 p.goto(url+'#chapel-views-james-windows',wait_until='domcontentloaded')
 p.reload(wait_until='domcontentloaded')
 p.locator('.era-status button').wait_for()
 p.unroute('**/james-windows-model.webp')
 p.locator('.era-status button').click();wait(6)
 p.evaluate("()=>location.hash='chapel-views-james-link'");wait(7)
 p.evaluate("()=>location.hash='chapel-views-john-axis'");wait(1)
 if os.getenv('CHECK_EXIT'):
  p.locator('[data-place="well"]:visible').first.click()
  p.wait_for_function("()=>!document.querySelector('#modal').open&&location.hash.includes('well')")
 print('errors',json.dumps(errors,ensure_ascii=False)[:1400])
 assert not errors
 b.close()
