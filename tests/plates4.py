"""Render the site stills at twice their pixel scale and reduce them in linear light.
From the project root after 'node bake/capture.mjs' in tour. Requires Playwright, ImageMagick and Chromium.
Arguments: scene names, --plates, --tour or --missing. Existing same-size outputs in OUT are reused.
Set INSTALL=1 to update the site as each frame finishes.
"""
from views import *
import json,base64,subprocess,shutil
from PIL import Image,ImageStat
out=Path(os.getenv('OUT','tests/church5a'));out.mkdir(exist_ok=True,parents=True)
deploy=os.getenv('INSTALL')=='1'
quality=os.getenv('Q','93')
angles=json.loads(Path('research/stoa/arcade.json').read_text())
control=json.loads(Path('research/portico/check/front91.json').read_text())
sizes={'arcade-'+k:(1280,1707) for k in ('dome15','dome14','dome16','dome17')}
sizes.update({'arcade-dome10':(1536,1026),'arcade-onion38':(1200,1800),'arcade-northBay9':(1440,960),
 'lowdoor':(816,1088),'shrine':(1050,1400),'study120':(2094,1567),'study130':(1386,1058),
 'openrooms':(1632,870),'openrooms-lit':(1632,870),'openroof':(957,930),'openroof-lit':(957,930),
 'control':(1280,853),'facade':(1280,1584),'vault-onion18':(1056,1582),'vault-onion23':(1056,1582),
 'jerusalem':(3270,1500),'vertical':(1472,1600)})
def test(f,size):
 with Image.open(f) as im:
  assert im.size==size,(f,im.size,size)
  st=ImageStat.Stat(im.convert('RGB').resize((130,100)))
  assert max(st.stddev)>4,(f,st.mean,st.stddev)
def publish(name,dest):
 if not deploy:return
 files=[]
 if name=='control':return # evidence report reads this view directly from OUT
 else:
  for d in (Path('tour/assets'),Path('tour/dist/data')):
   if name not in sizes:d=d/'views'
   elif name not in ('jerusalem','vertical'):d=d/'plans'
   files.append(d)
 for d in files:
  d.mkdir(exist_ok=True,parents=True)
  temp=d/(dest.name+'.part')
  shutil.copyfile(dest,temp);temp.replace(d/dest.name)
with sync_playwright() as pw:
 b=browser(pw)
 page=page_for(b,1500,1000)
 page.on('crash',lambda _:print('renderer crashed',flush=True))
 t=time.time()
 page.goto('http://localhost:3000/render.html?noaa&beauty',timeout=165000)
 page.wait_for_selector('body.ready,body.fail',state='attached',timeout=165000)
 if page.locator('.fail').count():sys.exit(1)
 print('ready',round(time.time()-t,1),flush=True)
 tour=page.evaluate('all')
 work=[]
 for key in sys.argv[1:] or ['--plates','--tour']:
  work+=list(sizes) if key=='--plates' else tour if key in ('--tour','--missing') else [key]
 work=list(dict.fromkeys(work))
 for i,name in enumerate(work):
  assert name in sizes or name in tour,name
  rw,rh=size=sizes.get(name,(1500,1000))
  sample=float(os.getenv('SS',1.4 if name=='jerusalem' else 2))
  dest=out/(name+'.webp')
  if dest.is_file():
   test(dest,size);publish(name,dest);continue
  page.set_viewport_size({'width':rw,'height':rh})
  args=control if name=='control' else None
  key=name
  if name.startswith('arcade-'):
   key='ring'
   args={**angles[name[7:]],'exposure':1.297}
  print('exposing',i+1,len(work),name,round(time.time()-t,1),flush=True)
  data=page.evaluate("""([key,ss,args])=>{
    if(args)window.alternate=args
    shoot(key,ss)
    const c=w.renderer.domElement,g=w.renderer.getContext()
    if(g.isContextLost()||c.width!==Math.round(innerWidth*ss)||c.height!==Math.round(innerHeight*ss))throw Error('incomplete frame')
    return c.toDataURL('image/png').split(',')[1]
  }""",[key,sample,args])
  temp=out/(name+'.tmp.webp')
  opts=['magick','png:-','-background','#544c42','-alpha','remove','-alpha','off']
  if sample>1:opts+=['-colorspace','RGB','-filter','Lanczos','-resize',f'{rw}x{rh}!','-colorspace','sRGB']
  opts+=['-strip','-quality',quality if name in sizes else '92','-define','webp:method=5',str(temp)]
  subprocess.run(opts,input=base64.b64decode(data),check=True)
  test(temp,size);temp.replace(dest);publish(name,dest)
  print('saved',i+1,len(work),name,dest.stat().st_size,round(time.time()-t,2),flush=True)
 b.close()
