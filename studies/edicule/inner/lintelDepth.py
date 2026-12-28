"""Triangulate surfaces in an approximate local frame above the opening.
Cameras 23,14,17 and 25 see the upper carving. Final masking of visitors
and foreground occlusions is pending.
Use 2 mm planes. Only accept details with strong local support.
"""
from chFrame import *
from eastreg import Aligned
from frontcloud import Sweep,median_filter,uniform_filter
import cv2,os
cv2.setNumThreads(2)
B=Aligned('inner/lintel.npz')
class Marble(Sweep):
 def __init__(self,id,density=609):
  self.key='angel'+str(id)
  self.folder=f=dir/('lens'+str(id));f.mkdir(exist_ok=True)
  self.info=f/'cameras.txt';self.cost=f/'cost.bin'
  self.cameras=[self.key]+[k for k in B.frames if k!=self.key]
  self.pos=B.center(self.key)
  self.density=density
  low,high,bot,top=-.85,.71,.95,2.411
  if id==21:top=1.708;bot=.417
  self.w=round((high-low)*self.density)
  self.h=round((top-bot)*self.density)
  self.U=low;self.V=top
  self.X=self.U+np.arange(self.w)/self.density;self.Y=self.V-np.arange(self.h)/self.density
  self.d0=-.042;self.count=180;self.step=.002
  self.window=6
 def prepare(self):
  with open(self.info,'w') as f:
   print(self.w,self.h,self.density,self.U,self.V,self.d0,self.step,self.count,len(self.cameras),self.window,file=f)
   weights=[]
   for k in self.cameras:
    p=dir/(k+'.rgb')
    source=Path('study')/(k+'.jpg')
    W,H=Image.open(source).size
    if k!='angel21':source=Path('hi')/source.name
    img=cv2.imread(str(source))
    h,w=img.shape[:2]
    assert abs(h/w-H/W)<.012
    # Output the unmodified RGB values as a buffer for the matcher's sampler
    if not p.exists():img[:,:,::-1].copy().tofile(p)
    assert p.stat().st_size==w*h*3
    t,r,q=B.image(k)
    print(k,p,w,h,*(q*[w/W,w/W,h/H,1]),*t,*r.flatten(),file=f)
    weights.append({'angel17':.613,'angel25':1.,'angel14':.911,'angel23':1.,'angel21':.694}[k])
   print(*weights[1:],file=f)
 def points(self):
  z,val,support,curve,norm,gap,small,inside=self.maps
  med=median_filter(z,size=3)
  valid=(abs(z-med)<.009)&(inside>0)&(val>.026)&(small>.0031)&(curve>48)
  reliable=valid&(support>=2)&(val>.053)&(norm>.009)
  frac=uniform_filter(reliable*1.,5)
  choose=valid&((reliable&(frac>.31))|((support>=1)&(val>.059)&(uniform_filter(valid*1.,7)>.641)))
  X,Y=np.meshgrid(self.X,self.Y)
  r=z/self.pos[2]
  pts=np.c_[(X+(self.pos[0]-X)*r)[choose],(Y+(self.pos[1]-Y)*r)[choose],z[choose]]
  score=(val[choose]+frac[choose]*.107)*(1+reliable[choose]*.72)
  print(self.key,len(pts),'candidate points,',reliable.sum(),'observed by 3 or more cameras',flush=True)
  np.savez(self.folder/'cloud.npz',points=pts.astype('f'),score=score,probable=(reliable&choose)[choose])
  return pts
def combined():
 P=[]
 for k in [23,25,14,17,21]:
  p=dir/('lens'+str(k))/'cloud.npz'
  if p.exists():
   a=np.load(p)
   P.append(np.c_[a['points'],a['score'],a['probable'],np.full_like(a['score'],k)])
 return np.concatenate(P)
if __name__=='__main__':
 for k in sys.argv[1:]:
  S=Marble(int(k))
  if (S.folder/'peaks.npy').exists():S.load()
  else:
   S.run();S.solve()
   S.cost.unlink()
  S.points()
