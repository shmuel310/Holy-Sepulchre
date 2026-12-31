"""Pack the model's first intersections for the side-by-side camera study."""
from pathlib import Path
import json, gzip, numpy as np
from PIL import Image,ImageOps,ImageDraw
import sys
root=Path('lenses')
figs=['exterior','inside','south','helena','rotunda','west','face','inside','profile']
positions=json.loads((root/'views.json').read_text())
comp=Image.new('RGB',(1080,len(positions)*150))
for j,(key,mood,title,caption,cam)in enumerate(positions):
 z=np.fromfile(root/(key+'.f32'),'<f4').reshape((480,720))
 assert np.min(z)>=0 and np.max(z)<710
 step=int(np.ceil(np.max(z)*1000/65534))
 q=np.rint(z.astype("float64")*(1000./step)).astype('<u2')
 assert (q[z>0]>0).all()
 dif=q.copy()
 dif[:,1:]-=q[:,:-1]
 data=gzip.compress(dif.tobytes(),compresslevel=9,mtime=0)
 restored=np.frombuffer(gzip.decompress(data),'<u2').reshape((480,720)).cumsum(axis=1,dtype='<u2')
 assert np.array_equal(restored,q) and abs(restored*.001*step-z).max()<=.000501*step
 (root/(key+'.bin')).write_bytes(data)
 cam.update(unit=step*.001,bytes=len(data),plate=figs[j],hits=int(np.count_nonzero(z)))
 print(key,len(data),step,float(z.max()),flush=True)
 for x,name in enumerate(['tour','rt']):
  frame=Image.open(Path(sys.argv[1])/'dist/data/rt/views'/(key+'-'+name+'.webp'))
  assert frame.size==(1440,960)
  comp.paste(frame.resize((225,150)),(x*242,j*150))
 log=np.log1p(z)
 left,right=np.percentile(log[z>0],[2,98])
 grey=(np.clip((log-left)/(right-left),0,1)*180+50).astype('uint8')
 grey[z==0]=0
 comp.paste(Image.fromarray(grey).resize((225,150)),(484,j*150))
 edge=abs(np.gradient(log,axis=1))+abs(np.gradient(log,axis=0))
 frame=frame.resize((720,480)).convert('RGB')
 frame.paste((61,252,199),(0,0,720,480),Image.fromarray((np.clip(edge*13,0,.85)*255).astype('uint8')))
 comp.paste(frame.resize((225,150)),(726,150*j))
 ImageDraw.Draw(comp).text((955,150*j+55),key,fill='white')
(root/'cameras.json').write_text(json.dumps(positions,indent=1)+'\n')
comp.save('registered.jpg',quality=89)
