from views import *
from math import *
import sys,os,json
with sync_playwright() as pw:
 b=browser(pw)
 p=page_for(b,1366,855)
 p.set_default_timeout(10000)
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.goto("http://localhost:3000/?stills&reduced#tomb",wait_until="domcontentloaded")
 p.wait_for_function("()=>window.atlas?.context?.active==='tomb'")
 def click(s):p.locator(s+':visible').first.click()
 def go(k):click('[data-go="'+k+'"]')
 def btn(k):click('.paper-tools [data-paper="'+k+'"]')
 def snap(k,verify=False):
  p.wait_for_timeout(170)
  dims=p.evaluate("""()=>{let m=document.querySelector('#modal'),map=document.querySelector('.map-illustration').getBoundingClientRect(),crop=document.querySelector('.map-crop').getBoundingClientRect(),items=[...m.querySelectorAll('.plan-pin span,.connector,.you,.paper-tools')].map(a=>a.getBoundingClientRect())
  let overlaps=[]
  if(items[0].width>0)items.forEach((a,i)=>items.slice(0,i).forEach((b,j)=>{
  if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3)overlaps.push([i,j])}))
  return [m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight,Math.round(map.width),Math.round(map.height),Math.round(crop.width),Math.round(crop.height),overlaps]}""")
  print(k,dims,flush=True)
  p.screenshot(path='tests/ui/map-'+str(k)+'.png')
  if verify:
   assert dims[0]==0 and dims[1]<=2
   assert dims[3]>116 and not dims[6]
 go('plan')
 for w,h in [(1366,855),(1024,691),(850,390),(675,377),(572,320),(390,844),(320,565),(360,640),(768,1024),(724,573),(435,903)]:
  p.set_viewport_size({"width":w,"height":h})
  snap(w,True)
 btn('in');btn('in')
 snap('zoomed')
 a=p.locator('.map-illustration').bounding_box()
 A,B=a['x']+a['width']*.46,a['y']+a['height']*.55
 p.mouse.move(A,B)
 p.mouse.down();p.mouse.move(A+90,B-54,steps=4);p.mouse.up()
 snap('panned')
 btn('measure')
 p.mouse.click(A,B);p.mouse.click(A+90,B)
 snap('measured')
 t=p.locator('.map-ruler').inner_text()
 print('ruler',t,flush=True)
 west,north,east,south=json.load(open('tour/src/layout.json'))['main']
 assert abs(float(t.split('≈')[1].split()[0])-90*(east-west)/p.locator('.map-crop').bounding_box()['width'])<.055
 p.mouse.click(A,B);p.mouse.click(A,B+72)
 t=p.locator('.map-ruler').inner_text()
 print('vertical',t,flush=True)
 assert abs(float(t.split('≈')[1].split()[0])-72*(south-north)/p.locator('.map-crop').bounding_box()['height'])<.055
 click('.map-ruler button')
 btn('fit')
 for layer in ['calvary','terrace','helena','grotto','main']:
  click('.map-tabs [data-layer='+layer+']')
  snap(layer,True)
 p.mouse.move(A,B);p.mouse.wheel(0,-201)
 snap('mouse')
 p.locator('.map-illustration').focus()
 p.keyboard.press('+');p.keyboard.press('ArrowDown')
 snap('keys')
 p.keyboard.press('0')
 p.locator('.plan-pin[data-place=syriac-chapel]').focus()
 snap('focus')
 click('.plan-pin[data-place=syriac-chapel]')
 p.wait_for_function("()=>atlas.context.active==='syriac-chapel'")
 p.wait_for_function("()=>document.querySelector('#rendered').dataset.view==='syriac-chapel' && document.querySelector('#rendered').naturalWidth>0")
 p.wait_for_load_state('networkidle')
 print('end',errors,p.evaluate("location.hash"))
 b.close()
 assert not errors
