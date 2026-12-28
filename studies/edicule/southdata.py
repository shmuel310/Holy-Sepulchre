"""Register a reconstruction to the estimate read from plate V.
x points east in the church, y up, z out into the courtyard. The local
origin is at pavement level below the seam of the two entrance bays.
No control monuments, no promise of accuracy to a field tolerance."""
from frompictures import *
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from scipy.spatial import cKDTree
from math import *
import itertools
# Paired, undistorted photo rays. Human readings on W. Harvey, Plate V.
anchors=[
  # u, v in Zairon 6, X and Y read on plate V (m), estimated recess
  # into wall at picked detail from a preliminary unconstrained alignment.
  [321,1208,-3.985,4.37,-1.01],[537,1208,-1.021,4.37,-1.01],[710,1206,1.021,4.37,-1.01],[922,1205,3.985,4.37,-1.01],
  [446,627,-2.50,12.355,-1.19],[793,624,2.50,12.355,-1.19],
  [446,404,-2.5,15.77,-1.22],[789,404,2.5,15.77,-1.22],
  [621,1207,0,4.37,-.23],[617,441,0,14.94,-.16],
  [432,887,-2.5,8.59,.01],[813,884,2.5,8.59,.01],
  [448,208,-2.5,18.33,.009],[791,204,2.5,18.33,.009],
  [429,1550,-2.5,0,-1.16],[812,1547,2.5,0,-1.21]]
def unit(v):return v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))
def fitplane(z):
 c=np.median(z,axis=0)
 u,s,v=np.linalg.svd(z-c,full_matrices=False)
 return c,unit(v[-1])
def percent(x,p=[5,25,50,75,95],r=3):return np.percentile(x,p,axis=0).round(r)
class Study:
 def __init__(self,tag='cc4',im='front165.jpg',verbose=False):
  self.tag=tag
  self.model=r=p.Reconstruction(db_dir/tag/'0')
  self.frames={r.image(k).name[:-4]:r.image(k) for k in r.reg_image_ids()}
  self.key=im[:-4]
  self.ref=f=r.find_image_with_name(im)
  self.ids=np.array(sorted(r.point3D_ids()))
  pts=[r.point3D(int(i)) for i in self.ids]
  self.orig=P=np.array([q.xyz for q in pts])
  self.errors=np.array([q.error for q in pts])
  self.tracks=np.array([q.track.length() for q in pts])
  self.colors=np.array([q.color for q in pts])
  self.xyz=X=(P-f.projection_center())@f.cam_from_world().rotation.matrix().T
  self.cam=f.camera
  self.scaleUV=U=np.array([self.cam.width/1280.,self.cam.height/1584.])
  self.uv=uv=f.camera.img_from_cam(X)/U
  self.good=mask=(self.tracks>=3)&(self.errors<1.25*U[0]**.65)&(uv[:,0]>111)&(uv[:,0]<1141)&(uv[:,1]>141)&(uv[:,1]<1521)
  if verbose:print('starting',self.tag,len(P),mask.sum())
  # The large planar field is used to infer the wall normal.
  z=X[mask]
  factor=np.median(z[:,2])/28.25 # rough length in reconstruction units per metre
  rng=np.random.default_rng(3246);best=None;score=-1
  for _ in range(2200):
   a,b,c=z[rng.choice(len(z),3,replace=False)]
   n=unit(np.cross(b-a,c-a))
   if abs(n[2])<.65:continue
   d=abs((z-a)@n)
   s=(d<.096*factor).sum()
   if score<s:score=s;best=(a,n)
  c,n=best
  for t in [.225,.168,.153,.144]:
   d=abs((z-c)@n);c,n=fitplane(z[d<t*factor])
  # Second fit uses the ashlar fields outside the sculpted areas.
  wall=np.zeros(len(X),bool)
  for x0,y0,x1,y1 in [(127,196,209,398),(148,449,232,755),(1011,459,1097,775),(264,192,288,264),(1007,197,1088,354),(977,877,1102,929),(1066,1016,1153,1110),(1052,1224,1150,1350),(302,806,941,874),(538,190,706,226)]:
   wall|=(uv[:,0]>x0)&(uv[:,0]<x1)&(uv[:,1]>y0)&(uv[:,1]<y1)
  patch=X[mask&wall]
  for lim in [.214,.138,.076,.054]:
   v=patch[abs((patch-c)@n)<lim*factor]
   if len(v)>40:c,n=fitplane(v)
  if n[2]>0:n=-n
  self.planeN=n
  C=np.array(anchors)
  C[:,:2]*=self.scaleUV
  U=unit(np.cross(np.array([0,-1.,0]),n));V=np.cross(n,U)
  B=np.array([U,V,n]).T
  # Camera y points down. Rectify its image directions using this plane.
  H=np.c_[f.camera.cam_from_img(C[:,:2]),np.ones(len(C))]
  d=(c@n)/(H@n)
  ab=(H*d[:,None])@B
  relief=(H*(C[:,4]/(H@n))[:,None])@B
  # Least squares solution for scale, roll and translation in that plane.
  def task(p,raw=False):
   s,t,x,y=p
   R=np.array([[cos(t),sin(t)],[-sin(t),cos(t)]])
   out=(ab[:,:2]*s+relief[:,:2])@R+[x,y]
   return out if raw else (out-C[:,2:4]).flatten()
  sol=least_squares(task,[1/factor,0.,0.,9.],bounds=([.3/factor,-.27,-13,-3],[2.1/factor,.27,13.,22]),loss='soft_l1',f_scale=.11)
  s,t,x,y=sol.x
  M=B@Rotation.from_rotvec([0,0,-t]).as_matrix()*s
  T=np.array([x,y,-c@n*s])
  self.M=M;self.T=T;self.scale=s
  self.world=Q=X@M+T
  self.fit=task(sol.x,True)
  if verbose:
   print('plane',n.round(4),'score',score,'scale',round(s,4),'cam pose',T.round(3),'roll',round(t,4))
   print('fit',self.fit.round(3))
   print('near',percent(Q[mask]))
 def to3D(self,X):
  f=self.ref
  return (X-f.projection_center())@f.cam_from_world().rotation.matrix().T@self.M+self.T
 def original(self,X):
  f=self.ref
  return (X-self.T)@np.linalg.inv(self.M)@f.cam_from_world().rotation.matrix()+f.projection_center()
 def asPix(self,xyz,k=None):
  f=self.frames[k or self.key]
  return f.camera.img_from_cam((self.original(xyz)-f.projection_center())@f.cam_from_world().rotation.matrix().T)/(self.scaleUV if f.name==self.ref.name else 1)
 def R(self,k):
  return self.frames[k].cam_from_world().rotation.matrix()@self.ref.cam_from_world().rotation.matrix().T@(self.M/self.scale)
 def center(self,k):
  return self.to3D(self.frames[k].projection_center())
 def uvAt(self,C,z=0.,key=None):
  f=self.frames[key or self.key];R=f.cam_from_world().rotation.matrix()
  ray=np.c_[f.camera.cam_from_img(np.array(C,dtype=float)*(self.scaleUV if f.name==self.ref.name else 1)),np.ones(len(C))]
  orig=self.to3D(f.projection_center())
  world=ray@R@self.ref.cam_from_world().rotation.matrix().T@self.M
  return orig+world*((np.asarray(z)-orig[2])/world[:,2])[:,None]
 def cropPixel(self,rect):
  x,y=self.uv.T
  a,b,c,d=rect
  return self.world[(x>a)&(x<c)&(y>b)&(y<d)&(self.tracks>=3)&(self.errors<1.13)]
 def inspect(self):
  print('centres')
  for k,f in self.frames.items():print(k,self.to3D(f.projection_center()).round(2))
  rects=dict(top=(111,129,1080,174),block=(721,1269,919,1475),wing=(1003,466,1089,746),lower=(237,797,1038,852),ladder=(781,644,824,754),left=(331,1029,502,1149),middle=(548,1268,690,1488),shaft=(604,1257,636,1495),rose=(451,875,556,939),groove=(342,928,486,976),crowns=(293,183,867,220),ledge=(254,754,952,789),leftglaze=(398,449,491,612),girdle=(262,847,1012,878),lintel=(326,1159,537,1206))
  for k,b in rects.items():
   q=self.cropPixel(b)
   if len(q):print(k,len(q),percent(q[:,2]))
if __name__=='__main__':
 a=Study(sys.argv[1] if len(sys.argv)>1 else 'cc4',verbose=True)
 a.inspect()
