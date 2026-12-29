"""Exercise physical movement using browser key events and touch positions."""
from views import *
def test(b,w,h,mode):
 touch=mode=="touch"
 p=page_for(b,w,h)
 p.goto('http://localhost:3000/?portable&reduced#stone-of-unction',timeout=120000)
 p.wait_for_function('()=>typeof atlas!=="undefined"&&atlas.ctrl?.world&&atlas.ctrl.state.id==="stone-of-unction"&&!atlas.ctrl.locked',timeout=130000)
 p.evaluate("""()=>{window.runs=[];for(let k of ['keydown','keyup','blur'])addEventListener(k,e=>runs.push([k,e.code,e.defaultPrevented,performance.now(),atlas.ctrl.view.eye.toArray(),document.activeElement.outerHTML.slice(0,60)]))}""")
 p.set_default_timeout(45000)
 def getpos():return p.evaluate('atlas.ctrl.view.eye.toArray()')
 a=getpos()
 if not touch:
  p.keyboard.down('a')
  p.wait_for_function('a=>atlas.ctrl.view.eye.x<a-.11',arg=a[0])
  p.keyboard.up('a')
  print('A',p.evaluate('runs'),flush=True)
  p.evaluate("atlas.ctrl.reset({instant:true})")
  p.keyboard.press('w')
  p.wait_for_timeout(400)
  print('tap events',p.evaluate('runs.slice(-2)'),getpos(),flush=True)
  p.wait_for_function('a=>atlas.ctrl.view.eye.z<a-.065',arg=a[2])
  print('W tap',a,getpos(),flush=True)
  p.keyboard.down('w')
  p.wait_for_function('a=>atlas.ctrl.view.eye.z<a-.30',arg=a[2])
  p.keyboard.up('w')
  p.wait_for_timeout(600)
  assert getpos()[2]<a[2]-.28
  print('W',getpos(),flush=True)
 else:
  pad=p.locator('#stick')
  pad.wait_for()
  hold=pad.bounding_box()
  x=hold['x']+hold['width']*.5;y=hold['y']+hold['height']*.5
  p.mouse.move(x,y)
  p.mouse.down()
  p.mouse.move(x,y-hold['height']*.41)
  p.wait_for_function('a=>atlas.ctrl.view.eye.z<a-.1',arg=a[2])
  p.mouse.up()
  p.wait_for_timeout(560)
  assert getpos()[2]<a[2]-.1
  print("pad",getpos(),flush=True)
 print('angle',p.evaluate('atlas.ctrl.view.yaw'))
 p.screenshot(path='tests/stride-'+mode+'.png',timeout=60000)
 p.close()
with sync_playwright() as pw:
 b=browser(pw)
 for md in sys.argv[1:] or ['keys','touch']:
  test(b,406 if md=='touch' else 1196,831 if md=='touch' else 764,md)
 b.close()
