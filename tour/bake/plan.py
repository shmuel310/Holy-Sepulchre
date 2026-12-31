"""Extract actual horizontal cuts through the master. A simplified walking
surface and small fixtures are drawn separately for legibility on a phone."""
import numpy as np, json,os,subprocess,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import binary_dilation,binary_erosion,gaussian_filter,maximum_filter
from pathlib import Path
groups=json.load(open('bake/scene.json'))['groups']
v=np.fromfile('bake/scene.vert','<f').reshape(-1,12)[:,:3]
indices=np.fromfile('bake/scene.tri','<u4').reshape(-1,3)
keys={'main':[-22,-33,55,51,1.478,21],'calvary':[19,8,39,25,6.161,62],'terrace':[51,-10,83,35,38/7,39],
      'helena':[46,-4,78,15,-3.475,49],'grotto':[67,3,89,19,-6.911,71],
      'vartan':[77.4,-4.8,90.6,6.2,-4.618,116],'quarry':[79.4,-2.8,90.6,5.6,-8.318,141],
      'passage':[26,12,61,33,1.643,57],
      'western':[-6,21,20,50,1.573,68],
      'balcony':[-17,-16,17,18,10.565,58],
      'edicule':[-6.01,-3.6,5.31,3.6,1.312,176]}
out=Path(os.getenv('PLAN_DIR','assets/plans'));out.mkdir(exist_ok=True,parents=True)
# Project the sloping stairs above and below section height in fine ink.
# Use the same datum and individually traced lines as the 3D model.
steps=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {flight} from './model/belowFrame.mjs'
import {stairZ,stairWidth,footX,rises,treadX} from './model/passageFrame.mjs'
const chapel=Array.from({length:rises},(_,i)=>[-1,1].map(sign=>[treadX(i),stairZ+sign*stairWidth/2]))
import {stepX} from './model/grottoFrame.mjs'
import {helenaX,helenaZ} from './model/ambulatoryFrame.mjs'
const rock=stepX.map((x,i)=>[i<3?3.558:3.711,i<3?5.476:i>=15?5.367:5.771].map(z=>[x+helenaX,z+helenaZ]))
console.log(JSON.stringify({flight,rock,chapel}))
"""]))
def cuts(k):
 x0,z0,x1,z1,y,s=keys[k]
 W,H=round((x1-x0)*s),round((z1-z0)*s)
 ink=Image.new('L',(W,H),'black')
 hatch=Image.new('L',(W,H),'black')
 fine=Image.new('L',(W,H),'black')
 A=ImageDraw.Draw(ink);B=ImageDraw.Draw(hatch);C=ImageDraw.Draw(fine)
 # At the parvis and on the rooftop, use a separate horizontal
 # section for each half of the continuous route. The section line
 # changes level at the arch at the upper end of the long stair.
 for g,isHigh in ((g,h) for g in groups for h in ([False,True] if k=='passage' and g['area']=='passage' else [False])):
  a,m,p=g['area'],g['m'],g['part']
  if k=='passage':
   if a not in ('passage','court','facade','cloister','grounds','chapels'):continue
   if a=='cloister':isHigh=True
   y=4.815 if isHigh else 1.643
  if a=='passage' and k not in ('passage','main','terrace'):continue
  if k=='western' and a not in ('westgroup','tower','facade','court','chapels','grounds','abutments'):continue
  if a=='westgroup' and k not in ('western','main','balcony'):continue
  if k in ('quarry','vartan') and a!='vartan':continue
  if a=='vartan' and k not in ('quarry','vartan'):continue
  if k=='edicule' and a not in ('chamber','shrine','edicule','rotunda'):continue
  if p=='context' or (k in ['grotto','helena'] and a!='helena') or (k=='main' and a in ['cloister','helena']):continue
  if k=='terrace' and a not in ('cloister','passage'):continue
  tri=indices[g['i']//3:(g['i']+g['ic'])//3]
  q=v[tri]
  inside=np.max(q[:,:,0],1)>x0
  inside &= np.min(q[:,:,0],1)<x1
  inside &= np.max(q[:,:,2],1)>z0
  inside &= np.min(q[:,:,2],1)<z1
  q=q[inside]
  if not len(q):continue
  if k=='passage' or a=='passage' and k in ('main','terrace'):
   x,z=q[:,:,[0,2]].mean(1).T
   high=(z<22.709)|((z<25.276)&(x>39.553))
   if a=='passage':
    q=q[high==(isHigh or k=='terrace')]
   elif a=='cloister':
    q=q[(z<17.353)&(x>54.095)]
   else:
    q=q[(x<33.463)&(z>23.164)]
   if not len(q):continue
  if k=='helena':
   q=q[(q[:,:,0].mean(axis=1)<77.15)]
   if not len(q):continue
  poly=q[(np.min(q[:,:,1],1)<y)&(np.max(q[:,:,1],1)>y)]
  def pixel(pp):
   return ((pp[0]-x0)*s,(pp[2]-z0)*s)
  for f in poly:
   pts=[]
   for j in range(3):
    u,w=f[j-1],f[j]
    if (u[1]>y)!=(w[1]>y):
     pts.append(pixel(u+(w-u)*((y-u[1])/(w[1]-u[1]))))
   if len(pts)==2:A.line(pts,fill=255,width=3 if s<30 else 4)
  # Lighter overhead linework at the height of altar tables, benches, rails.
  h=-5.33 if k=='vartan' else -9.12 if k=='quarry' else .58 if k=='edicule' else y-(1.27 if k!='grotto' else 1.128)
  surfaces=q[(np.min(q[:,:,1],1)<=h)&(np.max(q[:,:,1],1)>=h)]
  for f in surfaces:
   pts=[]
   for j in range(3):
    u,w=f[j-1],f[j]
    if (u[1]>h)!=(w[1]>h):
     pts.append(pixel(u+(w-u)*((h-u[1])/(w[1]-u[1]))))
   if len(pts)==2:C.line(pts,fill=255,width=2)
  q=q[(np.max(q[:,:,1],1)<=y+.02)&(np.min(q[:,:,1],1)>y-2.75)]
  # Horizontal, upward-facing surfaces give a soft shadow under the cut.
  if len(q):
   normal=np.cross(q[:,1,:]-q[:,0,:],q[:,2,:]-q[:,0,:])
   for f in q[normal[:,1]>.012]:
    col=int(max(68,min(219,195+(f[:,1].mean()-y)*39)))
    B.polygon(list(map(pixel,f)),fill=col)
 def contours(p,ends):
   def pos(a):
      return ((a[0]-x0)*s,(a[1]-z0)*s)
   for a,b in p:C.line((pos(a),pos(b)),fill=255,width=2)
   if ends:
    for f in [0,1]:C.line([pos(e[f]) for e in p],fill=255,width=3)
 if k in ('passage','main'):contours(steps['chapel'] if k=='passage' else steps['chapel'][:9],True)
 if k=='main':contours(steps['flight'][:13],True)
 if k=='helena':
   contours(steps['flight'],True)
   contours(steps['rock'],True)
 if k=='grotto':contours(steps['rock'],True)
 depth=np.asarray(hatch).astype('f')
 strokes=np.asarray(ink)
 thin=np.asarray(fine)
 walk=np.fromfile('bake/route.p','<f').reshape(-1,3)
 if k in ('main','edicule','western'):
  r=walk[(walk[:,1]>=0.)&(walk[:,1]<3.69)]
 elif k in ('quarry','vartan'):
  r=walk[(walk[:,0]>77.51)&(walk[:,2]<5.437)&(walk[:,1]<0)&((walk[:,1]<-6.4)==(k=='quarry'))]
 elif k=='passage':
  x,y,z=walk.T
  r=walk[((x<=33.5)&(z>23.472)&(y>0)&(y<2.4))|((x>33.5)&(z>17.33)&(y>0)&(y<5.29)&(x<56.474))|((x>54)&(y>4.49)&(z<=17.648))]
 elif k=='balcony':r=walk[walk[:,1]>=8.72]
 elif k=='terrace':r=walk[(walk[:,0]>54)&(walk[:,1]>3.5)]
 elif k=='calvary':r=walk[(walk[:,1]>=2.518)&((walk[:,0]<31.29)|(walk[:,2]<17.487))]
 elif k=='helena':r=walk[(walk[:,1]<1.71)&(walk[:,0]>=48.4)&(walk[:,0]<76.913)&((walk[:,0]>=50.098)|(abs(walk[:,2]-5.4)<1.68))]
 else:r=walk[(walk[:,1]<-2.916)&(walk[:,0]>68.897)&(walk[:,2]>9) | ((walk[:,1]<-6.489)&(walk[:,2]>5.437))]
 x=np.rint((r[:,0]-x0)*s).astype('i');z=np.rint((r[:,2]-z0)*s).astype('i')
 good=(x>=0)&(x<W)&(z>=0)&(z<H)
 raster=np.zeros((H,W),np.uint8)
 raster[z[good],x[good]]=255
 area=maximum_filter(raster,(round(s*(.102 if k=='edicule' else .194)),)*2).astype('f')/255
 shade=gaussian_filter(area,1.3)
 yy,xx=np.mgrid[:H,:W]
 paper=np.array([236,228,210],dtype='f')
 back=np.full((H,W,3),paper,dtype='f')
 light=np.array([255,252,240],dtype='f')
 score=.13*(depth>0)+.38*depth/255
 back=(1-score[:,:,None])*back+light*score[:,:,None]
 fog=(np.mod(yy+xx,round(s*.31))<2)*(depth>150)
 back-=fog[:,:,None]*12
 back=back*(1-shade[:,:,None])+np.array([211,221,209],dtype='f')*shade[:,:,None]
 border=maximum_filter(shade,5)-shade
 back-=border[:,:,None]*np.array([33,29,31])
 back-=np.where(thin[:,:,None]>0,57,0)
 blur=gaussian_filter(strokes.astype('f')/255,2.3)[:,:,None]
 back-=blur*46
 back[strokes>0,:]=[66,59,51]
 img=Image.fromarray(np.clip(back,0,255).astype('uint8'),'RGB')
 tmp=out/(k+'.pending.webp')
 img.save(tmp,quality=95,method=5)
 tmp.replace(out/(k+'.webp'))
 print(k,img.size,flush=True)
for k in sys.argv[1:] or keys:cuts(k)
bounds={k:v[:4] for k,v in keys.items()}
# The overhead image comes from the orthographic camera in bake/plates.cpp.
# One source for the renderer's extent and the HTML ruler.
roofs=Path('bake/roofs.plates')
if roofs.is_file():
 name,w,h,x,z,W,H,f,*rest=roofs.read_text().strip().split()
 x,z,W,H=map(float,[x,z,W,H])
 assert name=='roofs' and float(f)==0 and abs(int(w)*H-int(h)*W)<1e-5
 bounds[name]=[x,z,x+W,z+H]
Path('src/layout.json').write_text(json.dumps(bounds,indent=1)+'\n')
