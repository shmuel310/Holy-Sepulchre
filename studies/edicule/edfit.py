from shrine import *
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
np.set_printoptions(suppress=True,precision=4)
def pencil(q):
 f,cx,cy,k=q
 def proj(P):
  x,y,z=P.T
  return np.c_[x,y]*(f/z*(1+k*(x*x+y*y)/(z*z)))[:,None]+[cx,cy]
 return proj
def rays(q,V):
 f,cx,cy,k=q
 val=(np.array(V)-[cx,cy])/f
 v=val
 for _ in range(12):v=val/(1+k*(v*v).sum(1,keepdims=True))
 return np.c_[v,np.ones(len(v))]
def read(pts):
 return (np.array(pts)-[1046.,785.6])*[1/233.5,-1/233.5]
# Facing east elevation. x to the right (model north), y up, z towards
# the viewer. Model coords are [4.048+z,y,-x]. Plan from Lampropoulos.
plan=read([[1982,1402],[1985,1095],[2000,497],[1998,161],[1849,875],[1849,697],[1839,881],[1839,680],[1978,989],[1986,597]])
# Order of measurements in fac161. A mix of world landmarks and
# vertical constraints. The angles derive from the camera itself.
def anchor(x,y,z,u,v,err=9):
 return [x,y,z,u,v,err]
def pillar(n,u,pa,v,pb,r=0,eps=8):
 x,z=plan[n,1],plan[n,0]-4.048
 return [anchor(x,pa,z+r,u,v,eps)]
A=[anchor(plan[i,1],h,plan[i,0]-4.048,u,v,9) for i,u,v,h in [
 (0,170,524,4.247),(1,419,526,4.247),(2,879,525,4.247),(3,1128,526,4.247),
 (1,405,1042,.949),(2,881,1045,.949),
 (4,575,1195,.126),(5,712,1195,.126),
 (6,574,946,1.69),(7,717,946,1.69)]]
A+=[anchor(-2.698,6.707,.085,126,86,16),anchor(2.715,6.707,.085,1187,82,16),anchor(-1.039,.113,-.029,478,1221,13),anchor(.959,.113,-.019,815,1221,13)]
class Shrine:
 def __init__(self,folder='front-pilot/1',key='fac161'):
  self.r=r=p.Reconstruction(base/folder)
  self.frames={r.image(i).name[:-4]:r.image(i) for i in r.reg_image_ids()}
  self.key=key
  self.P=np.array([r.point3D(i).xyz for i in r.point3D_ids()])
  self.id=np.array(list(r.point3D_ids()))
  self.E=np.array([r.point3D(i).error for i in self.id])
  self.L=np.array([r.point3D(i).track.length() for i in self.id])
  self.C=np.array([r.point3D(i).color for i in self.id])
  self.T,self.R,self.q0=self.image(key)
 def image(self,n):
  f=self.frames[n]
  return f.projection_center(),f.cam_from_world().rotation.matrix(),f.camera.params/[f.camera.width/1280]*np.array([1,1,1,f.camera.width/1280])
 def inframe(self,key):
  T,R,q=self.image(key)
  return pencil(q)((self.P-T)@R.T)
 def fit(self,A=A,F=False):
  anchors=np.array(A)
  def unpack(o):
   return o[:3],Rotation.from_rotvec(o[3:6]).as_matrix()@np.diag([1,-1,-1]),self.q0 if not F else np.r_[o[6],self.q0[1:3],o[7]]
  def eq(o):
   c,r,q=unpack(o)
   res=pencil(q)((anchors[:,:3]-c)@r.T)-anchors[:,3:5]
   return np.r_[(res/anchors[:,5,None]).ravel(),(q[0]-self.q0[0])/59,(q[3]-.01)/.046]
  s=[0.,1.6,7.24,-.214,0,0]
  if F:s+=list(self.q0[::3])
  ans=least_squares(eq,s,loss='soft_l1',x_scale='jac')
  T,R,q=unpack(ans.x)
  e=pencil(q)((anchors[:,:3]-T)@R.T)-anchors[:,3:5]
  self.view=T,R,q
  return T,R,q,e
 def world(self,pix,d=0,axis=2):
  T,R,q=self.view
  D=rays(q,pix)@R
  return T+D*((np.asarray(d)-T[axis])/D[:,axis])[:,None]
 def align(self,s=None):
  c,r,q=self.view
  self.D=self.R.T@r
  pts=(self.P-self.T)@self.D
  a=(self.L>2)&(self.E<1.1)
  self.s=s if s else -c[2]/np.median(pts[a,2])
  self.xyz=pts*self.s+c
  return self.xyz
 def center(self,n):return self.view[0]+(self.image(n)[0]-self.T)@self.D*self.s
def summary(K):
 B=Shrine(K)
 for F in [False,True]:
  T,R,q,e=B.fit(F=F)
  print('fit',T,q,'e',np.linalg.norm(e,axis=1).round(2),'mean',np.mean(abs(e)))
  if not F:print(e.round(1))
 B.fit()
 X=B.align()
 print('depth by height')
 for h in np.arange(0,8,.5):
  m=(X[:,1]>=h)&(X[:,1]<h+.5)&(abs(X[:,0])<2.69)
  if m.any():print(h,m.sum(),np.percentile(X[m,2],[5,25,50,75,95]).round(2))
 for n in B.frames:print(n,B.center(n).round(2))
 print('model estimates')
 for x0,y0 in [(121,85),(1184,83),(116,266),(330,280),(1214,291),(263,522),(418,546),(403,1041),(580,962),(720,952),(578,1196),(716,1197),(644,892),(638,787),(642,681),(643,426),(497,18),(780,26)]:
  print(x0,y0,B.world([[x0,y0]])[0].round(3))
if __name__=='__main__':summary(sys.argv[1] if len(sys.argv)>1 else 'front-pilot/1')
