"""Alternate software motion, hardware stills and room cuts using shared geometry."""
from views import *
import base64, json
with sync_playwright() as p:
 b=browser(p); c=page_for(b,int(os.getenv('W',714)),int(os.getenv('H',495)))
 errors=[]
 c.on('pageerror',lambda e:errors.append(str(e)))
 c.on('console',lambda m:errors.append(m.text[:96])if m.type=='error'else None)
 out=Path('tests',os.getenv('OUT','adapter'))
 out.mkdir(exist_ok=True,parents=True)
 c.goto('http://localhost:3000/?noaa&dual&reduced',wait_until='domcontentloaded',timeout=120000)
 c.wait_for_function("window.w && w.portable && w.renderer",timeout=120000)
 c.evaluate("document.body.classList.add('raw')")
 view=[[-2.61,1.612,.461],[-2.81,1.936,-1.064],69]
 t=time.time()
 def go(k,pose,options):
   print(k,'starting',round(time.time()-t,2),flush=True)
   state=c.evaluate("""([[eye,target,fov],options])=>{
     const {renderer:r,portable,camera,render,stream,objects}=w,gl=r.getContext()
     camera.clearViewOffset();camera.position.set(...eye);camera.lookAt(...target);camera.fov=fov
     const {triangles,draws}=render({walk:1,exposure:1.414,...options})
     const cpu=portable.canvas.style.display==='block',canvas=cpu?portable.canvas:r.domElement
     const image=canvas.toDataURL('image/webp',.95).split(',')[1]
     const g=objects.filter(m=>m.visible).map(m=>m.geometry)
     const shared=g.every(m=>m.attributes.normal.isInterleavedBufferAttribute&&m.attributes.uv.data===m.attributes.position.data&&m.attributes.position.data.array.buffer===m.attributes.tint.array.buffer)
     return [image,{cpu,shared,w:canvas.width,h:canvas.height,triangles,draws,error:gl.getError(),requested:stream.stats().requested}]
    }""",[pose,options])
   data=base64.b64decode(state[0]);meta=state[1]
   print(k,len(data),meta,round(time.time()-t,2),flush=True)
   assert len(data)>5000 and not meta['error']and meta['shared']and meta['cpu']==bool(options.get('fast') or options.get('cpu'))
   (out/(k+'.webp')).write_bytes(data)
   return data
 go('first',view,{'fast':True})
 c.evaluate("w.stream.whenReady()")
 low=go('motion',view,{'fast':True})
 first=go('fine',view,{})
 go('cpu',view,{'cpu':True})
 assert first==go('again',view,{})
 cut=[[5.108,5.651,9.221],[0,3.25,0],47]
 go('gl-cut',cut,{'walk':0,'onlyShrine':True,'cut':50,'crossCut':.3,'context':False})
 go('sw-cut',cut,{'walk':0,'onlyShrine':True,'cut':50,'crossCut':.3,'context':False,'fast':True})
 assert low==go('return',view,{'fast':True})
 assert not errors,errors
 b.close()
