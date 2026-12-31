"""Run the panoramic guide, including keyboard access and independent playback.
Run from root with a local build. PHONE can reference the standalone edition.
"""
from pathlib import Path
import json,os,sys,subprocess
from playwright.sync_api import sync_playwright
from views import page_for
from offline import primary
out=Path('tests')/os.getenv('CHECK','panoramic5');out.mkdir(exist_ok=True)
spec=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {tours} from './tour/src/stops.mjs'
import {spheres} from './tour/src/sphereStops.mjs'
console.log(JSON.stringify({tours:Object.fromEntries(tours.map(t=>[t.id,t.stops])),spheres}))
"""]))
routes=spec['tours']
phone=os.getenv('PHONE')
sizes=sys.argv[1:] or ['1366x862','390x844','320x568','844x390','568x320','768x1024','480x480','340x708','1280x648','1024x768','1920x1080','744x588','360x612','1024x312']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1280,800) if not phone else b.new_page(viewport={'width':1280,'height':800})
 p.set_default_timeout(48000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 p.add_init_script("""window.clips=[];
 window.Audio=new Proxy(Audio,{construct(a,args){const e=new a(...args);clips.push(e);return e}})""")
 def ready(key=None,route=None):
  sel='.sphere.pan-ready'
  if key:sel+='[data-id="'+key+'"]'
  if route is not None:sel+='[data-route="'+route+'"]'
  p.wait_for_selector(sel,state='attached')
 def grab(k):p.screenshot(path=out/(k+'.jpg'),quality=88)
 def click(k):p.locator('[data-pan="'+k+'"]:visible').first.click()
 def choose(k):
  p.locator('.pan-picker select').select_option(k)
  assert p.locator('.pan-index').get_attribute('data-route')==k
  expect=routes[k] if k else spec['spheres']
  assert p.locator('.pan-roll [data-pan=select]').evaluate_all('a=>a.map(b=>b.dataset.id)')==expect
  assert p.locator('.pan-from-start').count()==(1 if k else 0)
 def check(label):
  result=p.evaluate("""()=>{
   const q=s=>document.querySelector(s),issues=[]
   for(let sel of ['.pan-picker select','.pan-from-start','.pan-index-top button','.pan-roll','.pan-chooser','.pan-chooser>span']){
    const e=q(sel)
    if(!e)continue
    let r=e.getBoundingClientRect()
    if(r.left<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+1||r.height<10)issues.push([sel,'bounds',r.x,r.y,r.width,r.height])
    if(e.matches('button,select')&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push([sel,'hidden'])
    if(e.scrollWidth>e.clientWidth+1&&!e.matches('select'))issues.push([sel,'scroll'])
   }
   return issues
  }""")
  assert not result,(label,result)
 def reopen():
  # primary() has already closed its single-file server and disconnected
  # the browser. Reopen only the saved document with the current fragment.
  # All other URLs remain intercepted. The browser is disconnected again
  # before exercising any of the embedded controls.
  fragment=p.evaluate('location.hash')
  assert fragment and '/' not in fragment
  p.context.set_offline(False)
  primary(p,phone,fragment)
  assert p.evaluate('location.hash')==fragment
 if phone:
  def only_book(route):
   from urllib.parse import urlsplit
   u=urlsplit(route.request.url)
   if u.hostname=='127.0.0.1' and u.path=='/sample.html' and route.request.resource_type=='document':
    route.continue_()
   else:
    errors.append(('external dependency',u.netloc,u.path))
    route.abort()
  p.route('http*://**',only_book)
  primary(p,phone,'#panorama-courtyard')
 else:
  base='http://localhost:3000/?reduced&stills#panorama-'
  p.goto(base+'courtyard',wait_until='domcontentloaded')
 ready('courtyard','')
 click('index')
 p.evaluate('document.fonts.ready')
 for k in routes:choose(k)
 for size in sizes:
  w,h=map(int,size.split('x'));p.set_viewport_size({'width':w,'height':h})
  choose('');check(size)
  choose('western');check(size)
  if size in sizes[:5]:grab('western-'+size)
  choose('complete');check(size)
  print('layout',size,flush=True)
 p.set_viewport_size({'width':390,'height':844})
 choose('guide')
 click('begin')
 ready('courtyard','guide')
 p.wait_for_function('clips.at(-1)?.currentTime>.1')
 p.wait_for_selector('.pan-speech:visible')
 grab('play')
 click('listen')
 assert p.evaluate('clips.every(c=>c.paused)')
 paused=p.evaluate('clips.at(-1).currentTime')
 click('listen')
 p.wait_for_function('t=>clips.at(-1).currentTime>t+.1',arg=paused)
 p.evaluate("clips.at(-1).currentTime=clips.at(-1).duration-.18")
 ready('portals','guide')
 p.wait_for_function('clips.at(-1)?.currentTime>.1')
 assert p.evaluate('clips.filter(c=>!c.paused).length===1')
 p.keyboard.press('g')
 p.wait_for_selector('.pan-picker select')
 assert p.locator('.pan-picker select').input_value()=='guide'
 assert p.evaluate('clips.every(c=>c.paused)')
 choose('chapels')
 p.keyboard.press('Escape')
 p.wait_for_selector('.pan-index[hidden]',state='attached')
 ready('portals','guide')
 p.keyboard.press(']')
 ready('stone-of-unction','guide')
 click('prev')
 ready('portals','guide')
 assert p.evaluate('clips.every(c=>c.paused)')
 click('index')
 choose('guide')
 p.locator('[data-pan=select][data-id=finding-of-the-cross]').click()
 ready('finding-of-the-cross','guide')
 click('listen')
 p.wait_for_function('clips.at(-1).currentTime>.1')
 p.evaluate("clips.at(-1).currentTime=clips.at(-1).duration-.16")
 p.wait_for_selector('.pan-hint:visible:has-text("Tour complete")')
 assert p.evaluate('clips.every(c=>c.paused)')
 click('next')
 choose('')
 p.locator('[data-pan=select][data-id=tomb]').click()
 ready('tomb','')
 reopen() if phone else p.evaluate("location.hash='panorama-tomb?tour=inside'")
 ready('tomb','' if phone else 'inside')
 if not phone:
  p.evaluate("location.hash='panorama-omphalos'")
  ready('omphalos','')
 print('playback, pause, automatic advance, end, resume, keyboard selection and route links passed',flush=True)
 if os.getenv('FINAL_CHECK'):
  click('index')
  choose('western')
  click('begin')
  ready('greek-door','western')
  p.wait_for_selector('.pan-speech:visible')
  p.wait_for_selector('.sphere.pan-ready[data-id=saint-john]',timeout=42000)
  click('listen')
  if phone:
   assert p.url.endswith('#saint-john?tour=western'),p.url
   reopen()
   ready('saint-john','western')
  grab('reading')
  print('timed captions passed',flush=True)
 assert not errors,errors
 b.close()
