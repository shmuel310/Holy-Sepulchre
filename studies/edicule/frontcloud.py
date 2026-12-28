"""CPU multi-view depth study of the south portals.
Camera geometry is supplied by PyCOLMAP and southdata. 3D vertices are
constructed from the best supported depth of each reference ray.
Outputs measurements and 3D data only. No rendered wall or texture here."""
from southdata import *
from scipy.ndimage import median_filter,uniform_filter,maximum_filter
from scipy.spatial import cKDTree
import subprocess,time
class Sweep:
 def __init__(self,study,tag='small',density=40,step=.026,n=102,depth=-1.84,window=3,views=None):
  self.a=a=study
  self.folder=F=db_dir/'dense'/tag
  self.folder.mkdir(parents=True,exist_ok=True)
  self.pos=a.T
  self.images=imgs=db_dir/'south' if a.scaleUV[0]>1.5 else data
  keys=views or dict(front160=1,front161=1,front162=.97,front186=.61,front187=.46,front188=.49,front46=.59,front47=.56,gate14=.86,gate27=1,gate29=.81,gate30=.6,gate31=.75,par41=.78)
  self.views={k:v for k,v in keys.items() if k in a.frames}
  self.cameras=[a.key]+list(self.views)
  self.density=density
  self.d0=depth;self.step=step;self.count=n;self.window=window
  self.U=-7.53;self.V=19.84
  self.w=int(15.1*density)+1;self.h=int(20.42*density)+1
  self.X=self.U+np.arange(self.w)/density;self.Y=self.V-np.arange(self.h)/density
  self.RGBdir=db_dir/'dense'/a.tag
  self.RGBdir.mkdir(exist_ok=True)
  self.info=F/'calibrations.txt';self.cost=F/'cost.bin'
 def prepare(self):
  a=self.a
  with open(self.info,'w') as f:
   print(self.w,self.h,self.density,self.U,self.V,self.d0,self.step,self.count,len(self.cameras),self.window,file=f)
   for k in self.cameras:
    p=self.RGBdir/(k+'.rgb')
    cam=a.frames[k].camera
    w,h=cam.width,cam.height
    if not p.is_file() or p.stat().st_size!=w*h*3:
     subprocess.run(['magick',str(self.images/(k+'.jpg')),'-depth','8','rgb:'+str(p)],check=True)
    assert p.stat().st_size==w*h*3
    assert len(cam.params)==4
    print(k,p,w,h,*cam.params,*a.center(k),*a.R(k).flatten(),file=f)
   print(*self.views.values(),file=f)
 def run(self):
  self.prepare()
  subprocess.run([str(db_dir/'match'),str(self.info),str(self.cost)],check=True)
 def solve(self,verbose=False):
  num,h,w=self.count,self.h,self.w;N=w*h
  m=np.memmap(self.cost,dtype=np.uint16,mode='r',shape=(num,N))
  top=np.zeros((8,N),np.float32)
  for begin in range(0,N,16128):
   Z=top[:,begin:begin+16128]
   k,c=m[:,begin:begin+16128],np.arange(Z.shape[1])
   Y=(k&16383)*(1/16380.)
   t=np.argmax(Y,axis=0).clip(1,num-2)
   r,s,v=Y[t-1,c],Y[t,c],Y[t+1,c]
   adj=np.clip((v-r)*.5/np.maximum(1e-7,2*s-r-v),-.5,.5)
   Z[0]=self.d0+(t+adj)*self.step
   Z[1]=s
   Z[2]=k[t,c]>>14
   Z[3]=(2*s-r-v)/self.step**2
   sep=np.abs(np.arange(num)[:,None]-t)*self.step
   Z[4]=s-(Y*(sep>.14)).max(axis=0)
   Z[5]=s-(Y*(sep>.34)).max(axis=0)
   Z[6]=s-(Y*(sep>.063)).max(axis=0)
   Z[7]=(t>1)&(t<num-2)
  self.maps=top.reshape((8,h,w))
  if verbose:
   for a in self.maps:print(percent(a.ravel()))
  np.save(self.folder/'peaks.npy',self.maps)
 def load(self):
  self.maps=np.load(self.folder/'peaks.npy')
 def points(self,report=True):
  z,val,support,curve,d,dd,narrow,inside=self.maps
  a=self.a
  # Test both uniqueness and mutual agreement over a small neighbourhood.
  W=median_filter(z,size=3)
  strong=(inside>0)&(val>.081)&(support>=2)&(d>.008)&(dd>.022)&(curve>.51)
  scat=abs(z-W)
  smooth=(scat<.064)
  supportfrac=uniform_filter((strong&smooth)*1.,5)
  chosen=strong&smooth&(supportfrac>.34)
  x,y=np.meshgrid(self.X,self.Y)
  X=x+(self.pos[0]-x)*z/self.pos[2]
  Y=y+(self.pos[1]-y)*z/self.pos[2]
  # Remove foreground visitors, stairs, door void, skyline and bell tower.
  full=a.asPix(np.c_[X.ravel(),Y.ravel(),z.ravel()])
  u,v=full.reshape(self.h,self.w,2).transpose(2,0,1)
  ok=architecture(u,v,X,Y,z)
  if report:
   print('matched',strong.sum(),'select',chosen.sum(),'in area',(chosen&ok).sum(),'of',ok.sum())
   for k,b in dict(right=(710,1270,918,1470),wing=(1030,503,1080,780),leaf=(719,981,918,1140),window=(406,453,484,613),left=(330,1030,502,1149),shaft=(610,1270,636,1450),rose=(450,875,554,946),wall=(315,801,939,877),entry=(354,1164,523,1190),ribs=(607,1087,639,1165),top=(241,144,1080,170),ladder=(781,644,824,744),step=(323,631,557,736)).items():
    i=(u>b[0])&(u<b[2])&(v>b[1])&(v<b[3])
    if (chosen&i).any():print(k,int(i.sum()),int((chosen&i).sum()),percent(z[i&chosen]))
   reference=a.world[(a.tracks>=3)&(a.errors<1.45)]
   xx,yy,zz=reference.T
   xx=xx+(xx-a.T[0])*zz/(a.T[2]-zz)
   yy=yy+(yy-a.T[1])*zz/(a.T[2]-zz)
   i=np.round((xx-self.U)*self.density).astype(int).clip(0,self.w-1)
   j=np.round((self.V-yy)*self.density).astype(int).clip(0,self.h-1)
   vref=chosen[j,i]&ok[j,i]&(abs(zz)<1.83)
   e=z[j,i]-zz
   print('tracks',vref.sum(),'|z|',percent(abs(e[vref])))
  I=chosen&ok
  xyz=np.c_[X[I],Y[I],z[I]]
  cmap=(self.RGBdir/(a.key+'.rgb'))
  C=np.memmap(cmap,dtype='uint8',mode='r',shape=(a.cam.height,a.cam.width,3))
  U=(u[I]*a.scaleUV[0]).astype(int);V=(v[I]*a.scaleUV[1]).astype(int)
  rgb=np.asarray(C[V,U])
  rank=np.c_[val[I],d[I],dd[I],support[I],supportfrac[I],narrow[I]]
  return xyz,rgb,rank
def architecture(u,v,x,y,z):
 mask=(x>-7.19)&(x<7.15)&(y>.21)&(y<19.44)&(z> -1.7)&(z<.82)
 mask&=(u>85)&(v>113)&(u<1144)&(v<1527)
 mask&=~(((u<228)&(v>852))|((u<250)&(v>951))|((u<278)&(v>1100)))
 mask&=~((u>926)&(v>1396)|(u>1066)&(v>1253)|(u>985)&(v>1346))
 mask&=~((u>311)&(u<547)&(v>1205))
 return mask
if __name__=='__main__':
 a=Study(sys.argv[1],verbose=True)
 q=Sweep(a,sys.argv[1]+'-draft')
 if 'read' not in sys.argv:
  q.run();q.solve(verbose=True)
 else:q.load()
 q.points()
