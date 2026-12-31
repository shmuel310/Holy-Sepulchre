"""Archive comparison smoke tests. Use a local request router without a server."""
from views import page_for
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,os
out=Path('tests')/os.getenv('CHECK','epochs5')
out.mkdir(parents=True,exist_ok=True)
sizes=sys.argv[1:] or ['1366x862','390x844','320x568','844x390','568x320','768x1024','480x480','340x708','1280x648','1024x768','1920x1080']
keys=['lintels','window','tower','parvis','chamber','cupola','terrace','sanctuary','columns']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1280,800)
 p.set_default_timeout(4500)
 url='http://localhost:3000/?reduced&stills'
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'#then-and-now',wait_until='domcontentloaded')
 def wait(j):p.wait_for_selector('[data-ready="'+keys[j]+'"]')
 wait(0)
 def check(label,snap=True):
  p.wait_for_timeout(60)
  issues=p.evaluate("""()=>[...document.querySelectorAll('#modal,.epoch-body,.facade-layout,.paired-pane,.era-strip,.facade-side,.epoch-body button:not([data-era]),.era-note,.study-foci')].filter(x=>x.offsetWidth>0&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.innerText?.slice(0,24),x.scrollWidth,x.clientWidth])""")
  if issues:errors.append([size,label,issues])
  if snap:p.screenshot(path=out/(size+'-'+label+'.jpg'),quality=84)
 def select(i):
  p.locator('.arcade-cameras select').select_option(str(i))
  wait(i)
 def top():
  p.locator('.epoch-body').evaluate('(e)=>e.scrollTop=0')
 for i,size in enumerate(sizes):
  w,h=map(int,size.split('x'));p.set_viewport_size({'width':w,'height':h})
  for j in (range(len(keys)) if i<2 else [0,2,6,8]):
   select(j);top();check(keys[j],j in [0,2,6,8])
   assert p.locator('.paired-pane .render-pair img').evaluate_all('''images=> images.every(e=>e.complete&&e.naturalWidth>850&&Math.abs(e.naturalWidth/e.naturalHeight-images[0].naturalWidth/images[0].naturalHeight)<.001)''')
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
   assert p.locator('.imageWrap img').get_attribute('src').endswith('era-'+keys[j]+'.webp')
   p.locator('.photo-bar [data-go="then-and-now"]').click()
   wait(j)
   assert split.input_value()=='49' and p.locator('.study-foci button[aria-pressed=true]').get_attribute('data-detail')=='1'
   if j==0:
    p.locator('#study-method summary').click()
    check('method')
    p.locator('#study-method summary').click()
   top()
  print(size,'done',flush=True)
 p.locator('[data-step="1"]').click();wait(0)
 p.locator('[data-step="-1"]').click();wait(8)
 p.locator('[data-era="1"]').click();wait(1)
 p.locator('[data-go="studies"]:visible').first.click()
 assert p.locator('.research-link').count()>=11
 p.locator('.research-link[data-go="then-and-now"]').click();wait(0)
 p.route('**/era-terrace-model.webp',lambda route:route.abort())
 p.goto(url+'#archive-terrace',wait_until='domcontentloaded')
 p.reload(wait_until='domcontentloaded')
 p.locator('.era-status button').wait_for()
 p.unroute('**/era-terrace-model.webp')
 p.locator('.era-status button').click();wait(6)
 p.locator('[data-place="roof-light"]:visible').first.click()
 p.wait_for_function("()=>!document.querySelector('#modal').open&&location.hash.includes('roof-light')")
 p.evaluate("()=>location.hash='archive-columns'");wait(8)
 p.evaluate("()=>location.hash='arcade'")
 p.wait_for_selector('.arcade-note')
 p.locator('.study-foci button').nth(2).click()
 assert p.locator('.arcade-note').is_visible()
 print('errors',json.dumps(errors,ensure_ascii=False)[:1400])
 assert not errors
 b.close()
