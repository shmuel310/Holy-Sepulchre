"""Check the orthographic plan, projected dome centres, and guided flight."""
from views import page_for
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,os
out=Path('tests')/os.getenv('CHECK','flight5')
out.mkdir(parents=True,exist_ok=True)
sizes=sys.argv[1:] or ['1366x862','390x844','320x568','844x390','568x320','768x1024','480x480','340x708','1280x648','1024x768','1920x1080','744x588','360x612','1024x312']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1280,800)
 p.set_default_timeout(int(os.getenv('CHECK_TIMEOUT','20000')))
 url='http://localhost:3000/?reduced&stills'
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'#bell-loft',wait_until='domcontentloaded')
 click=lambda s:p.locator(s).first.click()
 wait=lambda s:p.wait_for_selector(s)
 p.wait_for_timeout(510)
 def grab(k):p.screenshot(path=str(out/(k+'.jpg')),type='jpeg',quality=91)
 p.keyboard.press('p')
 p.wait_for_timeout(240)
 grab('arrival')
 print('intro',p.url,errors,p.locator('body').get_attribute('class'),flush=True)
 wait('.map-tabs [data-layer=roofs][aria-pressed=true]')
 p.wait_for_function('document.querySelector(".roof-map img").naturalWidth>1000')
 for size in sizes:
  w,h=map(int,size.split('x'));p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(140)
  click('.map-tabs [data-layer=main]')
  click('.map-tabs [data-layer=roofs]');p.wait_for_timeout(95)
  grab('plan-'+size)
  data=p.evaluate("""()=>{const g=s=>document.querySelector(s),rect=e=>e.getBoundingClientRect(),box=s=>rect(g(s)),r=box('.roof-map'),nodes=Array.from(document.querySelectorAll('.plan-pin')),list=box('.map-list'),buttons=nodes.map(e=>{let a=rect(e),x=a.x+a.width/2,y=a.y+a.height/2;let u=document.elementFromPoint(x,y); return [e.dataset.place,Math.round(x),Math.round(y),e.contains(u),u?.className||u?.nodeName]});return {width:r.width,height:r.height,list:list.height,bad:buttons.filter(p=>!p[3]),count:nodes.length,edges:nodes.filter(e=>e.dataset.edge).length,overflow:[...document.querySelectorAll('#modal,.map-list,.map-list button,.map-tabs button,.map-placement')].filter(e=>e.scrollWidth-e.clientWidth>3).map(e=>[e.className,e.innerText.slice(0,21)])}}""")
  print(size, data,flush=True)
  assert data['count']==17 and data['edges']==2,data
  click('[data-centres]');p.wait_for_timeout(95)
  grab('measure-'+size)
  assert p.locator('.map-ruler').inner_text().strip().endswith('21.1 m')
  check=p.evaluate("""()=>{let rect=s=>document.querySelector(s).getBoundingClientRect();let im=rect('.map-crop img'),box=rect('.map-illustration');return [...document.querySelectorAll('circle.point-aim')].map((c,i)=>{let x=box.x + +c.getAttribute('cx'),y=box.y + +c.getAttribute('cy');return [x-im.x-im.width*(21+(i?21.1466:0))/96,y-im.y-im.height*(31+(i?.0316:0))/84,x-box.x,box.right-x,y-box.y,box.bottom-y]})}""")
  assert len(check)==2 and max(abs(e) for c in check for e in c[:2])<1.1 and min(e for c in check for e in c[2:])>=0,(size,check)
  click('.map-ruler button')
  click('[data-paper=fit]')
  p.wait_for_timeout(55)
 p.set_viewport_size(dict(width=1280,height=800))
 click('.plan-pin[data-place=wheel-cross]');p.wait_for_timeout(370);grab('chosen')
 assert '#wheel-cross' in p.url,p.url
 p.keyboard.press('p')
 click('.roof-about [data-tour=sky]');wait('.startline [data-start=sky]')
 assert p.locator('.itinerary').count()==13
 click('.itinerary[data-visit=bell-loft]');p.wait_for_timeout(440);grab('visit')
 print('route',p.url,'errors',errors,flush=True)
 p.goto(url+'#roof-plan',wait_until='domcontentloaded')
 wait('.roof-map')
 assert not errors,errors
 b.close()
