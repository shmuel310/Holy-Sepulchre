"""Check every photo against its model, verify focus and links and visit the virtual gallery."""
from views import *
import json
out=Path('tests')/os.getenv('CHECK','arcades4');out.mkdir(exist_ok=True,parents=True)
sizes=[tuple(map(int,s.split('x'))) for s in sys.argv[1:] or ['1366x820','390x844','568x320','768x1024','320x578','844x390']]
with sync_playwright() as pw:
 b=browser(pw)
 p=page_for(b,*sizes[0])
 p.set_default_timeout(14500)
 if os.getenv("CHECK_LAYOUT"):
  # Block the two scene fetches while their stills are rendering.
  for k in ('above-edicule','gallery-vault'):
   p.route("**/data/views/"+k+".webp",lambda route:route.fulfill(path=root/"data/views/rotunda.webp"))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 p.goto("http://localhost:3000/?reduced&stills#arcade",wait_until="domcontentloaded")
 p.wait_for_selector('body.ready',state='attached')
 def click(s):p.locator(s+':visible').first.click()
 def snap(n):
  p.wait_for_timeout(95)
  p.screenshot(path=str(out/(size+'-'+n+'.png')))
 def check_w():
  dims=p.evaluate("""()=>[...document.querySelectorAll('#modal,.sheet,.arcade-body,.map-tabs,.plan-columns,.arcade-cameras,.study-foci,.facade-side')].map(m=>[m.className,m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight])""")
  assert all(t[1]<=2 for t in dims),dims
  assert dims[0][2]<=2,dims
 def match(j):
  p.wait_for_function("""() => Array.from(document.querySelectorAll('.render-pair img')).filter(i=>i.complete&&i.naturalWidth&&getComputedStyle(i).visibility==='visible').length===2""")
  v=p.evaluate("""()=>{let q=s=>document.querySelector(s),r=q('.render-pair').getBoundingClientRect(),a=q('.render-pair img'),b=q('.paired-over img');return [q('.arcade-cameras select').value,a.src.split('/').pop(),b.src.split('/').pop(),q('.study-links [data-image]').dataset.image,q('.study-links [data-place]').dataset.place,q('.facade-byline a')?.href,r.width,r.height,a.naturalWidth/a.naturalHeight,b.naturalWidth/b.naturalHeight,q('.paired').style.getPropertyValue('--zoom')]}""")
  assert int(v[0])==j and v[2]==v[3]+'.webp' and v[5] and v[10]=='1',v
  assert abs(v[8]/v[9]-1)<.012,v
  assert abs((v[6]/v[7])/v[8]-1)<.025,v
  check_w()
  return v
 for w,h in sizes:
  size=f'{w}x{h}'
  print(size,flush=True)
  p.set_viewport_size({'width':w,'height':h})
  choose=p.locator('.arcade-cameras select')
  if not choose.count():p.evaluate("atlas.panels.arcade()")
  choose.select_option('0')
  p.wait_for_timeout(200)
  assert choose.locator('option').count()==7
  v=match(0);snap('intro')
  print('frame',round(v[6]),round(v[7]),flush=True)
  for j in range(7):
   if j:click('.arcade-cameras [data-step="1"]')
   v=match(j)
   for k in [1,2,3] if w==sizes[0][0] else [2]:
    click('[data-detail="'+str(k)+'"]')
    assert p.locator('[data-detail="'+str(k)+'"]').get_attribute('aria-pressed')=='true'
    assert p.locator('.paired').evaluate("e=>Number(e.style.getPropertyValue('--zoom'))")>1.1
   if j==2:snap('capital')
   if j==6:snap('organ')
  click('.arcade-cameras [data-step="1"]');match(0)
  click('.arcade-cameras [data-step="-1"]');match(6)
  for frac in (0,100,50):
   click('[data-amount="'+str(frac)+'"]')
   assert p.locator('#facade-divider').input_value()==str(frac)
   assert p.locator('.seam').is_hidden()==(frac!=50)
  p.locator('#facade-divider').press("ArrowRight")
  assert p.locator('#facade-divider').input_value()=='51'
  click('#study-method summary')
  assert p.locator('#study-method').evaluate('e=>e.open')
  snap('method')
  click('.study-links [data-image]')
  p.wait_for_selector('.imageWrap img')
  assert p.locator('.imageWrap img').get_attribute('src').endswith('ring-west.webp')
  print('album',p.locator('.photo-bar b').inner_text(),flush=True)
  click('#modal .modal-close')
  p.evaluate("atlas.panels.arcade()")
  choose.select_option('6')
  match(6)
  click('.study-links [data-place]')
  p.wait_for_function("()=>atlas.context.active==='above-edicule'")
  p.keyboard.press("p")
  p.wait_for_selector('.map-tabs')
  if not p.is_visible('.gallery-info'):click('.map-tabs [data-layer=balcony]')
  p.wait_for_selector('.map-crop img[src$="balcony.webp"]')
  p.wait_for_function("()=>document.querySelector('.map-crop img')?.naturalWidth>0")
  assert p.locator('.map-tabs button').count()==12
  check_w();snap('map')
  click('.map-tabs [data-layer=main]')
  p.wait_for_selector('.connector[data-layer=balcony]')
  snap('main')
  click('.connector[data-layer=balcony]')
  click('.map-list [data-place=gallery-vault]')
  p.wait_for_function("()=>atlas.context.active==='gallery-vault'")
  p.evaluate("atlas.panels.arcade()")
  assert not errors,errors
 print('all routes and comparisons OK')
 b.close()
