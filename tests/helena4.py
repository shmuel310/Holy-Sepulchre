"""Exercise the two St Helena studies. Run with DIST=/path/to/dist."""
from views import *
import json
out=Path('tests')/os.getenv('CHECK','hl4');out.mkdir(exist_ok=True,parents=True)
sizes=[tuple(map(int,s.split('x'))) for s in sys.argv[1:] or ['1366x850','390x844','568x320','768x1024','320x578','844x390']]
sets=json.loads(Path('tour/src/helena-metrics.json').read_text())
fourth=json.loads(Path('tour/src/helena-fourth.json').read_text())
keys=['all']+[s['id'] for s in sets['sections']]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=["--disable-gpu","--disable-background-timer-throttling"])
 p=page_for(b,*sizes[0])
 p.set_default_timeout(90000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 addr=os.getenv('OFFLINE','http://localhost:3000/')
 p.goto(addr+'?reduced&stills#helena',wait_until="domcontentloaded",timeout=180000)
 p.wait_for_selector('body.ready',state='attached',timeout=120000)
 def wait(d='preview'):
  p.wait_for_selector('.hl-view canvas[data-rendered='+d+']',timeout=73000)
 wait()
 def click(q):
  p.locator(q+':visible').first.click()
 def action(q,v=''):
  click('[data-hl='+q+']'+('[value="'+str(v)+'"]' if str(v) else ''))
 def view(k):
  p.locator('.hl-cycle select').select_option(k)
  p.wait_for_selector('.hl-view canvas[data-view='+k+']')
 def check():
  mismatches=p.evaluate("""()=>[...document.querySelectorAll('#modal,.hl-panel,.hl-body,.hl-history,.hl-history table,.hl-history-tables,.hl-studio,.hl-pair,.hl-side,.hl-tools,.hl-score,.hl-section,.hl-ruler,.hl-data,.hl-copy,.hl-heat,.hl-label,.hl-probe,.hl-copy h3,.hl-notes,.hl-cycle,.hl-cycle button')].filter(e=>e.clientWidth>0&&e.scrollWidth-e.clientWidth>1).map(m=>[m.className,m.scrollWidth,m.clientWidth])""")
  if mismatches:errors.append([size,mismatches])
 def snap(n):
  p.wait_for_timeout(110)
  check()
  if n.startswith(('a-','stereo-','lidar-')):
   import base64
   (out/(size+'-'+n+'.png')).write_bytes(base64.b64decode(p.locator('.hl-view canvas').evaluate('c=>c.toDataURL().split(",")[1]')))
  else:p.screenshot(path=str(out/(size+'-'+n+'.png')))
  print(n,flush=True)
 def focus():
  p.evaluate("()=>document.querySelector('.hl-body').scrollTop=0")
 def metric(source,k):
  count=sets[source]['metrics'][k]
  assert format(count[0],',') in p.locator('.hl-sample').inner_text()
  assert p.locator('.hl-history').get_attribute('data-view')==k
  for i,src in enumerate(['stereo','lidar']):
   table=p.locator('.hl-history table').nth(i)
   n,a,b,c,d=sets[src]['metrics'][k]
   m,e,f=fourth[src][k]
   assert n==m and format(n,',') in table.locator('caption').text_content()
   assert table.locator('td').all_text_contents()==[format(x,'.2f') for x in (a,b,e,f,c,d)]
 for j,(w,h) in enumerate(sizes):
  size=str(w)+'x'+str(h)
  print(size,flush=True)
  p.set_viewport_size({'width':w,'height':h})
  focus()
  snap('start')
  action('cycle',-1)
  snap('grotto')
  action('cycle',1)
  canvas=p.locator('.hl-view canvas')
  canvas.focus()
  canvas.press('ArrowUp')
  canvas.press('Shift+ArrowDown')
  canvas.press('=')
  canvas.press('0')
  slider=p.locator('#hl-z')
  slider.fill('0')
  slider.press('End')
  assert p.locator('.hl-ruler span').inner_text()=='All'
  action('reset')
  view('stairs')
  metric('stereo','stairs')
  history=p.locator('.hl-notes').first.locator('summary')
  history.click()
  p.locator('.hl-history').scroll_into_view_if_needed()
  check()
  p.screenshot(path=out/(size+'-history.jpg'),quality=86)
  history.click()
  focus()
  action('paint','gap')
  action('edition',0)
  focus();snap('distance')
  action('edition',1)
  action('paint','colour')
  focus()
  action('overlay')
  action('overlay')
  action('plus')
  action('minus')
  view('all')
  focus()
  if j==0 and not os.getenv('LAYOUT'):
   for k in keys:
    view(k)
    metric('stereo',k)
    snap('a-'+k)
   view('all')
   before=canvas.evaluate("c=>c.toDataURL()")
   box=canvas.bounding_box()
   x=box['x']+box['width']*.5;y=box['y']+box['height']*.52
   p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+69,y-19,steps=4);p.mouse.up()
   assert before!=canvas.evaluate("c=>c.toDataURL()")
   p.mouse.wheel(0,-270);p.wait_for_timeout(180)
   p.mouse.click(x,y)
   if p.locator('.hl-probe').is_hidden():
    p.mouse.click(x,y+23)
   assert p.locator('.hl-probe').is_visible(),'probe'
   snap('inspect')
   action('reset')
   for src in ['stereo','lidar']:
    action('source',src)
    wait()
    action('load')
    wait('full')
    focus()
    for k in keys:
     view(k);metric(src,k);snap(src+'-'+k)
    view('all')
    action('load');wait()
   action('source','stereo');wait()
   focus()
  check()
 if not os.getenv('LAYOUT'):
  view('dome')
  click('.hl-enter')
  p.wait_for_function("()=>atlas.context.active==='helena-dome'")
  p.evaluate("()=>location.hash='helena'")
  wait()
  click('.hl-side [data-start=below]')
  p.wait_for_function("()=>atlas.context.active==='eastern-stair'&&!!atlas.context.tour")
 b.close()
assert not errors,errors
print('Scans verified',sizes,flush=True)
