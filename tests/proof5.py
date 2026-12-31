"""Render the same unshifted lenses and moods as the local ThreeRT proofs.
No page scaling or cropping. Render the model, not the controls or sky behind
the canvas. Fully resolve every detail packet before making the image.
"""
import json,os,base64,sys
from pathlib import Path
from entry4 import production
from views import sync_playwright
from PIL import Image,ImageStat
root=Path(os.environ.get('PROOF','scratch/proofs'))
folder=root/'motion';folder.mkdir(exist_ok=True,parents=True)
all_views=json.loads(Path(os.getenv('CURATED','tour/src/proofs.json')).read_text())
data=[r[:4]for r in all_views]
cameras={r[0]:dict(id=r[0],**r[4])for r in all_views}
with production() as url,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-background-timer-throttling','--disable-gpu'])
 try:
  p=b.new_page(viewport={'width':1440,'height':960},device_scale_factor=1)
  p.set_default_timeout(480000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
  p.on('console',lambda m:print(m.type,m.text[:132],flush=True) if m.type in ('error','warning')else None)
  p.goto(url+'?portable&preload&reduced',wait_until='domcontentloaded')
  p.wait_for_selector('body.ready',state='attached')
  stats=p.evaluate("""async()=>{
    document.body.classList.add('raw')
    const {stream,lightFields}=w
    await stream.full()
    await lightFields()
    return stream.stats()
  }""")
  print('Loaded',stats['loaded'],stats['textures'],stats['mapBytes'],flush=True)
  assert len(stats['loaded'])>=14
  for i,(k,mood,title,note)in enumerate(data,1):
    if sys.argv[1:] and k not in sys.argv[1:]:continue
    s=cameras[k]
    s.update(mood=mood,adjust=0,aspect=1.5)
    output=p.evaluate("""async s=>{
      const {camera:cam,render,portable,stream}=w
      cam.clearViewOffset()
      cam.position.fromArray(s.eye)
      cam.quaternion.fromArray(s.quat)
      cam.aspect=s.aspect
      cam.fov=s.fov
      cam.near=s.near
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld()
      const count=render({walk:+s.walk,cut:s.cut,crossCut:s.crossCut,onlyShrine:s.onlyShrine,exposure:s.ev,fast:false,cpu:true,mood:s.mood,context:s.context,enhanced:true,scale:Math.sqrt(1440*960/2150000)+1e-6})
      const base=portable.canvas
      const picture=document.createElement('canvas')
      picture.width=base.width
      picture.height=base.height
      const ctx=picture.getContext('2d',{alpha:false})
      ctx.fillStyle='#e3dccc'
      ctx.fillRect(0,0,base.width,base.height)
      ctx.drawImage(base,0,0)
      return {png:picture.toDataURL('image/png'),count:count.triangles,projection:cam.projectionMatrix.elements,eye:cam.position.toArray()}
    }""",s)
    png=base64.b64decode(output.pop('png').split(',')[-1])
    path=folder/(k+'.png')
    path.write_bytes(png)
    with Image.open(path)as im:
     print(i,k,im.size,[round(t,1)for t in ImageStat.Stat(im.convert('RGB')).mean],output['count'],flush=True)
     assert im.size==(1440,960)
    assert s['eye']==output['eye']
    output['spec']=s
    (folder/(k+'.json')).write_text(json.dumps(output,indent=1))
  assert not errors,errors
  print('Passed',flush=True)
 finally:b.close()
