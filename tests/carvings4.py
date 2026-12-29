"""Object inspector checks for the scan files, detail controls and links."""
from views import *
import base64
out=Path('tests')/os.getenv('CHECK','carvings4');out.mkdir(exist_ok=True,parents=True)
sizes=[tuple(map(int,s.split('x'))) for s in sys.argv[1:] or ['1366x850','390x844','568x320','768x1024','320x578','844x390']]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 p=page_for(b,*sizes[0])
 p.set_default_timeout(80000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 p.goto(os.getenv('OFFLINE','http://localhost:3000/')+'?stills&reduced#carvings',wait_until="domcontentloaded",timeout=180000)
 p.wait_for_selector('body.ready',state='attached',timeout=180000)
 def click(q):
  p.locator(q+':visible').first.click()
 def action(q,v=''):
  click('[data-cv='+q+']'+('[value="'+str(v)+'"]' if str(v) else ''))
 def wait(k):
  p.wait_for_selector('.cv-view canvas[data-object='+k+'][data-rendered=full]')
 def check():
  mismatch=p.evaluate("""()=>[...document.querySelectorAll('#modal,.cv-body,.cv-actions,.hl-pair,.cv-info,.cv-ruler,.hl-studio,.hl-side,.hl-tools,.hl-copy,.hl-label,.hl-heat,.hl-cycle,.cv-focus,.cv-focus button,.hl-pair button,.hl-cycle button')].filter(e=>e.clientWidth>0&&e.scrollWidth-e.clientWidth>1).map(m=>[m.className,m.scrollWidth,m.clientWidth])""")
  if mismatch:errors.append([size,mismatch])
 def snap(n):
  p.evaluate("()=>document.querySelector('.hl-body').scrollTop=0")
  p.wait_for_timeout(140)
  check()
  p.screenshot(path=str(out/(size+'-'+n+'.png')))
 def raw():
  return base64.b64decode(p.locator('.cv-view canvas').evaluate('c=>c.toDataURL().split(",")[1]'))
 def section(k):
  p.locator('.hl-cycle select').select_option(k)
  wait(k)
 def settle():
  p.wait_for_function("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
 wait('door')
 for j,(w,h) in enumerate(sizes):
  size=str(w)+'x'+str(h)
  p.set_viewport_size({'width':w,'height':h})
  section('door')
  snap('start')
  action('next')
  wait('crosses')
  action('focus',0)
  action('mode',2)
  snap('detail')
  action('prev')
  wait('door')
  action('mode',1)
  print('layouts',size,flush=True)
 p.set_viewport_size({'width':1176,'height':812})
 size='1176x812'
 if not os.getenv('LAYOUT'):
  for k in ['relief','crosses','door']:
   section(k)
   canvas=p.locator('.cv-view canvas')
   before=raw()
   print(k,'original frame',canvas.get_attribute('data-ms'),flush=True)
   action('mode',0)
   settle()
   assert raw()!=before
   snap(k+'-texture')
   assert p.locator('.cv-ruler input').is_disabled()
   action('mode',2)
   settle()
   current=raw()
   p.locator('.cv-ruler input').fill('301')
   p.wait_for_timeout(170)
   wait(k)
   assert raw()!=current
   snap(k+'-plain')
   action('mode',1)
   for i in range(3):
    action('focus',i)
    settle()
    img=raw()
    assert len(img)>90000
    assert img!=before
    (out/(k+str(i)+'.png')).write_bytes(img)
   action('reset')
   action('plus')
   action('minus')
   action('pan')
   canvas.focus()
   canvas.press('ArrowUp')
   action('orbit')
   canvas.press('ArrowLeft')
   canvas.press('0')
   wait(k)
   if k!='relief':
    click('.cv-links [data-image]')
    p.wait_for_function("()=>document.querySelector('.imageWrap img')?.naturalWidth>100")
    click('.photo-bar [data-go=carvings]')
    wait(k)
   print(k,'passed',size,flush=True)
  click('.cv-links [data-visit]')
  p.wait_for_function("()=>atlas.context.active==='west-leaf'")
 b.close()
assert not errors,errors
print('Objects verified',sizes,flush=True)
