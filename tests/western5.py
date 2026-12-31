"""Check the Greek chapel plan, guide controls and doors between all three rooms."""
from views import page_for
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,os
out=Path('tests')/os.getenv('CHECK','western5')
out.mkdir(parents=True,exist_ok=True)
sizes=sys.argv[1:] or ['1366x862','390x844','320x568','844x390','568x320','768x1024','480x480','340x708','1280x648','1024x768','1920x1080','744x588','360x612','1024x312']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1280,800)
 p.set_default_timeout(int(os.getenv('CHECK_TIMEOUT','20000')))
 url='http://localhost:3000/?reduced&stills'
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'#saint-john',wait_until='domcontentloaded')
 click=lambda s:p.locator(s).first.click()
 wait=lambda s:p.wait_for_selector(s)
 p.wait_for_timeout(510)
 def grab(k):p.screenshot(path=str(out/(k+'.jpg')),type='jpeg',quality=91)
 p.keyboard.press('p')
 p.wait_for_timeout(240)
 grab('arrival')
 print('intro',p.url,errors,p.locator('body').get_attribute('class'),flush=True)
 wait('.map-tabs [data-layer=western][aria-pressed=true]')
 p.wait_for_function('document.querySelector(".west-map img").naturalWidth>1000')
 for size in sizes:
  w,h=map(int,size.split('x'));p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(140)
  click('.map-tabs [data-layer=main]')
  click('.map-tabs [data-layer=western]');p.wait_for_timeout(95)
  grab('plan-'+size)
  data=p.evaluate("""()=>{const frame=document.querySelector('.west-map'),r=frame.getBoundingClientRect(),pins=[...frame.querySelectorAll('.plan-pin')],hidden=[]
   for (let b of pins){
     const q=b.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2
     const at=document.elementFromPoint(x,y)
     if(!b.contains(at))hidden.push([b.dataset.place,x,y,at?.className])
   }
   const layer=document.querySelector('.chapel-route path')
   return [pins.length,Math.round(layer.getTotalLength()*10)/10,hidden]
  }""")
  print(size,data,flush=True)
  assert data[0]==18 and 75<data[1]<77 and not data[2],(size,data)
  click('[data-paper=measure]')
  assert p.locator('.map-ruler').is_visible() and not p.locator('.chapel-route').is_visible()
  click('.map-ruler button')
 p.set_viewport_size(dict(width=1280,height=800))
 click('.plan-pin[data-place=forty-caskets]');p.wait_for_timeout(400);grab('chosen')
 assert '#forty-caskets' in p.url,p.url
 p.keyboard.press('p')
 click('.roof-about [data-tour=western]');wait('.startline [data-start=western]')
 assert p.locator('.itinerary').count()==18
 click('.itinerary[data-visit=james-cloth]');p.wait_for_timeout(440);grab('visit')
 print('route',p.url,'errors',errors,flush=True)
 assert '#james-cloth' in p.url
 p.goto(url+'#chapel-plan',wait_until='domcontentloaded')
 wait('.west-map')
 click('.west-map ~ .map-list [data-go=chapel-views]')
 wait('[data-ready="john-hall"]')
 p.reload(wait_until='domcontentloaded')
 wait('.west-map')
 click('.west-map ~ .map-list [data-go=drawing-parvis]')
 wait('[data-folio="7"][aria-pressed=true]')
 assert 'Three chapels' in p.locator('.folio-side h3').inner_text()
 click('.folio-spans [data-span="5"]')
 assert p.locator('.folio-values dd').all_inner_texts()==['5.63 m','5.63 m']
 assert '5.95 m' in p.locator('.folio-note').inner_text()
 grab('survey')
 assert not errors,errors
 b.close()
