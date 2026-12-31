from pathlib import Path
import os
from test_host import browser,offline
with offline() as (p,errors):
 E=p.evaluate
 import json
 reference=json.loads(Path('lenses/expected.json').read_text())
 def loaded():
  p.wait_for_function('()=>lens&&lens.ready&&el("rtLight")?.naturalWidth===1440&&el("tourLight")?.naturalWidth===1440&&el("tourLight")?.complete&&el("rtLight")?.complete')
  assert not E('lens.error')
 def capture(key):
  if browser=='chromium':p.screenshot(path=browser+'-'+key+'.png')
 def check(key,ix):
  counts=E('lens.info.counts')
  for k,(a,d)in counts.items():
   r=reference[key].get(k,[0]*5)
   assert r[0]==a and r[ix]==d,(key,k,a,d,r,ix)
 def select(id,option):p.locator('#'+id).select_option(option);loaded()
 def layer(name):p.locator('[data-layer="'+name+'"]').click();loaded()
 p.locator('#light').click()
 loaded()
 print('default',E('lens.id'),E("viewCode()"),flush=True)
 capture('pair')
 layer('near')
 capture('mask')
 assert E('lens.info.drawn')>0
 for key in reference:
  select('lensView',key)
  check(key,2)
  data=E('[lens.id,lens.info.drawn,lens.info.total,lens.info.filled,lens.info.keys]')
  print('points',data,flush=True)
  if key=='saint-helena':capture('stair')
  if key=='courtyard':
   pos=E("""()=>{const a=lens.info.hit,i=a.findIndex((x,i)=>x&&i>170*720&&(i%720)>270&&(i%720)<450);return [i%720+.5,Math.floor(i/720)+.5]}""")
   frame=p.locator('#lightFrame').bounding_box()
   p.mouse.click(frame['x']+pos[0]*frame['width']/720,frame['y']+pos[1]*frame['height']/480)
   print('picked',E('lens.picked?.k'))
   assert E('!!lens.picked')
   capture('identified')
  select('lensSource','all')
  check(key,2)
  layer('all');check(key,0)
  layer('depth')
  p.locator('#lightFrame').click()
  assert E("!el('lensDetail').hidden")
  if key=='cutaway-lengthwise':capture('section')
  select_pose=E("lens.info.z.length")
  assert select_pose==345600
  layer('near');select('lensSource','local')
 select('lensView','saint-helena')
 for ix,val in enumerate(['0.05','0.1','0.25','0.5'],1):
  select('lensGate',val);check('saint-helena',ix)
 select('lensSource','lidar')
 p.locator('#lensPlus').click()
 p.locator('#lightFrame').press('ArrowLeft')
 p.locator('#lensWipe').press('ArrowLeft')
 code=E('viewCode()')
 print('code',code)
 p.locator('#lensSave').click()
 assert p.locator('#address').input_value()==code
 p.locator('[data-do=restore]').click()
 loaded()
 assert E('viewCode()')==code
 p.locator('#lensReset').click()
 p.locator('#lensPrev').click()
 loaded()
 select('lensSource','local')
 select('lensView','cutaway-lengthwise')
 p.locator('#lensNext').click()
 loaded()
 assert E('lens.id')=='intro'
 for w,h in [(1360,915),(1024,768),(812,375),(390,844),(320,568),(412,710)]:
  p.set_viewport_size({'width':w,'height':h})
  E('el("paneBody").scrollTop=0')
  if w==390:capture('phonepair')
  result=E("""()=>{const list=[document.documentElement,pane,el('paneBody'),$('.lensBody'),$('.lensBar'),$('.lensSwitch'),$('.lensAside')];return list.map(b=>[b.className,b.scrollWidth-b.clientWidth]).filter(a=>a[1]>2)}""")
  print([w,h],result)
  assert not result
 p.locator('#closePane').click()
 p.wait_for_function('()=>!lens')
 assert 'light=' not in E('viewCode()')
 print('complete',browser,errors)
 assert not errors
