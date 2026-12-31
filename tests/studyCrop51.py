"""Check the camera recorded in an exported still against the central crop.
Wide and tall monitor configurations exercise both clamped edges.
"""
from views import *
from entry4 import production
from PIL import Image,ImageStat
import math,json
out=Path('tests/lighting')/os.getenv('OUT','crop')
out.mkdir(exist_ok=True,parents=True)
with production() as url,sync_playwright() as pw:
 engine=os.getenv('BROWSER','chromium')
 if engine=='chromium':b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 else:b=getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()+'_EXE'))
 try:
  p=b.new_page(viewport=dict(width=1800,height=360),accept_downloads=True)
  p.set_default_timeout(128000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(url+'?portable&eco&reduced#courtyard',wait_until='domcontentloaded')
  p.wait_for_selector('body.ready',state='attached')
  p.keyboard.press('g')
  p.wait_for_selector('.light-print')
  for w,h in [(1800,360),(320,1536),(872,582),(1424,400),(350,1250)]:
   p.set_viewport_size(dict(width=w,height=h))
   a=w/h
   r=min(3.56,max(.28,a))
   crop=a!=r
   p.wait_for_function("""([a,r,crop])=>{
    const src=w.portable?.canvas,view=document.querySelector('.light-reference')
    return !document.querySelector('.light-save').disabled&&
     Math.abs(w.camera.aspect-a)<1e-6&&Math.abs(src.width/src.height-a)<.04&&
     Math.abs(view.width/view.height-r)<.04&&
     document.querySelector('.light-place').textContent.includes('Centre crop')===crop
   }""",arg=[a,r,crop])
   actual,source= p.evaluate("[w.camera.fov,[w.portable.canvas.width,w.portable.canvas.height]]")
   with p.expect_download() as job:p.locator('.light-save').click()
   dest=out/(str(w)+'.png')
   job.value.save_as(dest)
   with Image.open(dest) as im:
    d=json.loads(im.info['Description'].split('reconstruction. ')[1])
    assert 'OpenStreetMap'in im.info['Source']and im.size==(d['width'],d['height'])
    assert d['renderer']=='Tour'and d['id']=='courtyard'
    assert min(ImageStat.Stat(im.convert('RGB')).stddev)>8
    assert abs(d['aspect']-r)<1e-9,(r,d)
    if crop:
     assert math.isclose(d['sourceLens']['aspect'],a,abs_tol=1e-8)
     assert math.isclose(d['sourceLens']['fov'],actual,abs_tol=1e-8)
    else:assert 'sourceLens'not in d
    # The half-angle tangents scale linearly in a perspective image.
    sx,sy=min(1,r/a),min(1,a/r)
    tangent=lambda x:math.tan(math.radians(x)*.5)
    assert math.isclose(tangent(d['fov']),tangent(actual)*sy,abs_tol=1e-7)
    assert math.isclose(tangent(d['fov'])*r,tangent(actual)*a*sx,abs_tol=1e-7)
    assert abs(im.width-source[0]*sx)<=.501 and abs(im.height-source[1]*sy)<=.501
    print('Frame',w,h,source,im.size,round(actual,4),round(d['fov'],4),flush=True)
  assert not errors,errors
  print('Passed',engine)
 finally:b.close()
