"""Render the parvis from a camera estimated independently in the 2006 photo.
The raw render is pinhole. Warp the model image only, in the same way as
the estimated camera lens. Keep the original photograph untouched."""
from entry4 import production
from views import *
from pathlib import Path
import json,base64
import numpy as np
from PIL import Image
root=Path(os.getenv('REF','tour/rt/reference'))
pose=json.loads((root/'pose.json').read_text())
w,h=pose['width'],pose['height']
output=root/os.getenv('OUT','fit')
output.mkdir(exist_ok=True,parents=True)
from math import floor
# Overscan for barrel distortion, with the principal point offset.
W=round(w*1.18)
H=round(h*1.18)
with production() as url,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-background-timer-throttling','--disable-gpu'])
 p=b.new_page(viewport=dict(width=W,height=H),device_scale_factor=1,has_touch=bool(os.getenv('MOBILE')))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:print(m.type,m.text[:195],flush=True)if m.type in ['error','warning']else None)
 p.goto(url+'?portable&reduced',wait_until='domcontentloaded')
 p.wait_for_selector('body.ready',state='attached',timeout=320000)
 p.evaluate("document.body.classList.add('raw')")
 for mood in [2,0,1]:
  img=p.evaluate("""async s=>{
   const {T,render,stream,portable}=w
   const {params:[f,cx,cy],R:[a,b,d],centre:[x,y,z],width,height}=s
   const c=w.camera.clone(),u=innerWidth,v=innerHeight
   c.clearViewOffset()
   c.position.set(x+20,y,z+24.165)
   const m=new T.Matrix4().makeBasis(new T.Vector3(...a),new T.Vector3(...b).negate(),new T.Vector3(...d).negate())
   c.quaternion.setFromRotationMatrix(m)
   c.aspect=u/v
   c.fov=360*Math.atan(.5*v/f)/Math.PI
   c.setViewOffset(u,v,.5*width-cx,.5*height-cy,u,v)
   const opt={mood:s.mood,walk:1,exposure:s.ev,enhanced:true,cpu:true,captureCamera:c}
   if(!w.readyLight){
      render({...opt,fast:true})
      await w.lightFields()
      await stream.whenReady()
   }
   render(opt)
   return portable.canvas.toDataURL('image/png')
  }""",dict(**pose,ev=float(os.getenv('EV','1.03')),mood=mood))
  print('Received',mood,flush=True)
  dest=output/('raw%d.png'%mood)
  dest.write_bytes(base64.b64decode(img.split(',')[1]))
  print(dest,Image.open(dest).size,flush=True)
 assert not errors,errors
 b.close()
