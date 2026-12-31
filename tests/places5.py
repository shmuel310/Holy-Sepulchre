"""Cover filters, place aliases, keyboard focus, linked searches and interrupted tours."""
from views import *
import json
root=Path('tests')/os.getenv('CHECK','find5');root.mkdir(parents=True,exist_ok=True)
sizes=sys.argv[1:] or ['1366x850','390x844','320x568','568x320','844x390','768x1024','412x915','375x667','1920x1080','480x480','720x540','980x372','1024x768','340x780','535x390','667x375']
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1366,850)
 p.set_default_timeout(40000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 addr='http://localhost:3000/?reduced&stills'
 p.goto(addr+'#places?q=Golgotha',wait_until='domcontentloaded',timeout=84000)
 p.wait_for_selector('body.ready',state='attached')
 field=p.locator('.place-search input')
 field.wait_for(state='visible')
 rows=p.locator('#all-places button:visible')
 area=p.locator('#place-area')
 kind=p.locator('#place-kind')
 clear=p.locator('.reset-places')
 def ids():return rows.evaluate_all("es=>es.map(e=>e.dataset.visit)")
 def check(name):
  issues=p.evaluate("""()=>{
   const tests=['#modal','.sheet','.place-search','.place-filters','.modal-scroll','#all-places','.itinerary:not([hidden])','.empty-places','.finder','.place-search small']
   const visible=[...document.querySelectorAll(tests.join(','))].filter(e=>e.clientWidth>0)
   const errors=visible.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth])
   let s=document.querySelector('#modal .modal-scroll')
   if(s.clientHeight<76)errors.push(['short',s.clientHeight])
   let end=s.getBoundingClientRect().bottom
   if(end>innerHeight+.51)errors.push(['bottom',end])
   return errors
  }""")
  if issues:errors.append([size,name,issues])
  assert p.locator('.place-search [role=status]').text_content().split()[0]==str(rows.count())
 def snap(label):
  p.screenshot(path=root/(size+'-'+label+'.jpg'),quality=87)
 assert 'calvary' in ids()
 clear.click()
 every=set(ids())
 assert len(every)==134
 plans=set()
 for i in range(1,13):
  area.select_option(index=i)
  found=set(ids())
  print('area',i,len(found),flush=True)
  assert found
  plans.update(found)
 assert every==plans,sorted(every-plans)
 clear.click()
 for mode,n in {'audio':33,'reading':69,'notes':32,'360':134,'orbit':17,'walk':117}.items():
  kind.select_option(mode)
  assert len(ids())==n,(mode,len(ids()))
 clear.click()
 for query,target in [('Golgotha','calvary'),('Aedicule','edicule'),('Saint James','saint-james'),('Ædicule','edicule'),('Sépulchre','tomb'),('anointing','stone-of-unction'),('immovable ladder','ladder'),('St. Helen','saint-helena'),('Michaël','saint-michael'),('Saint Vardan','saint-vartan'),('Arimathea','rock-tomb')]:
  field.fill(query);assert target in ids(),(query,ids())
 field.press('Escape');assert field.is_visible() and len(ids())==134
 field.press('Escape');p.locator('#modal').wait_for(state='hidden')
 p.keyboard.press('/')
 assert field.evaluate("e=>e===document.activeElement")
 for j,size in enumerate(sizes):
  w,h=map(int,size.split('x'));p.set_viewport_size({'width':w,'height':h})
  check('all')
  if j<4:snap('all')
  field.fill('zzxyz')
  assert not rows.count() and p.locator('.empty-places').is_visible()
  check('empty')
  if j==2:snap('empty')
  clear.click()
  area.select_option('western')
  western=ids()
  assert len(western)==18 and len(set(western))==18,western
  kind.select_option('360')
  assert ids()==western,(western,ids())
  field.fill('james')
  assert 'saint-james' in ids()
  check('james')
  if j<4:snap('james')
  field.press('ArrowDown')
  assert p.evaluate("document.activeElement.dataset.visit")==ids()[0]
  p.keyboard.press('End')
  assert p.evaluate("document.activeElement.dataset.visit")==ids()[-1]
  p.keyboard.press('Home');p.keyboard.press('ArrowUp')
  assert field.evaluate("e=>e===document.activeElement")
  clear.click();assert ids()[0]=='roofscape'
  print(size,errors[-1:],flush=True)
 if os.getenv('FINAL_CHECK'):
  kind.select_option('360');area.select_option('western')
  p.locator('#all-places [data-visit=saint-james]').click()
  p.wait_for_selector('#modal[data-page=panorama] [data-id=saint-james]')
  p.keyboard.press('Escape')
  p.keyboard.press('/')
  field.wait_for()
 field.fill('immovable ladder')
 assert ids()[0]=='ladder',ids()
 field.press('Enter')
 p.wait_for_function("()=>location.hash==='#ladder'")
 p.set_viewport_size(dict(width=1280,height=810))
 p.evaluate("()=>location.hash='tomb?tour=guide'")
 p.wait_for_function("()=>atlas.context.active==='tomb'&&atlas.context.tour==='guide'")
 p.keyboard.press('/')
 field.fill('Golgotha')
 p.locator('#all-places [data-visit=calvary]').click()
 p.wait_for_function("()=>atlas.context.active==='calvary'&&!atlas.context.tour")
 p.locator('[data-go=menu]:visible').first.click()
 p.locator('#modal [data-go=resume]').click()
 p.wait_for_function("()=>atlas.context.active==='tomb'&&atlas.context.tour==='guide'")
 p.keyboard.press('/')
 field.fill('<b>wrong</b>');assert not p.locator('.place-search b').count()
 field.press('Escape');field.press('Escape')
 assert not p.locator('#modal').is_visible()
 p.locator('[data-go=menu]:visible').first.click()
 p.locator('[data-go=browse]').click()
 assert len(ids())==134
 assert p.locator('[data-visit=tomb]').evaluate('e=>e.getBoundingClientRect().top<innerHeight')
 print('errors',errors,flush=True)
 b.close()
assert not errors,errors
