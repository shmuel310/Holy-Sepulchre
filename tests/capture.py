from views import *
import base64,subprocess
from contextlib import suppress
out=Path(os.getenv('OUT','tests/drafts'));out.mkdir(exist_ok=True,parents=True)
rw=int(os.getenv('W',1400));rh=int(os.getenv('H',875))
sample=int(os.getenv('SS',1))
quality=os.getenv('Q','87')
work=sys.argv[1:]
with sync_playwright() as pw:
 b=browser(pw)
 page=page_for(b,rw,rh)
 t=time.time()
 page.goto('http://localhost:3000/render.html'+os.getenv('AA','?noaa&beauty'))
 page.wait_for_selector('body.ready,body.fail',state='attached',timeout=90000)
 if page.locator('.fail').count():sys.exit(1)
 if 'control' in work:
  import json
  page.evaluate('obj=>window.alternate=obj',json.loads(Path('studies/entrances/photo/front91.json').read_text()))
 if not work:work=['jerusalem']+page.evaluate('all')
 print('ready',time.time()-t,flush=True)
 for i,name in enumerate(work):
  dest=out/(name+'.webp')
  data=page.evaluate("""([key,ss])=>{
   shoot(key,ss)
   return w.renderer.domElement.toDataURL('image/png').split(',')[1]
  }""",[name,sample])
  # Encode the WebGL framebuffer as a portable photographic still.
  opts=['magick','png:-','-background','#544c42','-alpha','remove','-alpha','off']
  if sample>1:opts+=['-filter','Lanczos','-resize',f'{rw}x{rh}!']
  opts+=['-strip','-quality',quality,'-define','webp:method=5',str(dest)]
  subprocess.run(opts,input=base64.b64decode(data),check=True)
  print('saved',i+1,name,dest.stat().st_size,round(time.time()-t,2),flush=True)
 b.close()
