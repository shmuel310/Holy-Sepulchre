"""Metric frame estimates for the Aedicule. Camera height and verticality
are priors only. Scale and depth reference are the columns in the horizontal
section at +1.2 m. Center anchors are observations on fac161 at 1280 px."""
from edfit import *
class Metric(Shrine):
 def coeffs(self):
  B=self
  B.fit()
  X=B.align()
  u,v=B.inframe(B.key).T
  self.view0=self.view
  self.raw,X0=self.xyz.copy(),np.array([B.center(n) for n in B.frames])
  good=(self.E<1.7)&(self.L>2)
  self.x0=X0
  self.X0=X
  # Two tablets, four twisted columns and the upper/lower stone cornices
  self.layers=[]
  for U,V,L,H,z,s in [
    (243,431,374,500,-.061,.061),(922,431,1060,500,-.017,.061),
    (406,591,431,995,.067,.066),(869,588,895,994,.132,.077),
    (466,979,485,1103,-.016,.058),(435,1100,482,1199,-.009,.049),
    (805,993,847,1148,.04,.067),(455,773,480,927,.0,.048),
    (394,95,449,191,.093,.092),(837,101,912,191,.106,.086),
    (331,272,468,291,.332,.095),(832,278,959,292,.361,.095),
    (374,393,440,405,.149,.075),(878,394,928,405,.188,.075),
    (531,83,751,221,.456,.118),(481,747,802,777,.171,.133),
    (557,884,597,922,-.404,.137),(694,887,747,917,-.382,.136)]:
   sel=(u>U)&(v>V)&(u<L)&(v<H)&good
   if sel.sum()<2:continue
   m=np.median(X[sel],axis=0)
   self.layers.append([m[0],m[1],m[2],z,s,sel.sum(),U,V])
  self.layers=np.array(self.layers)
 def solve(self,quiet=True):
  self.coeffs()
  B=self;T0,R0,q0=self.view0
  a=np.array([
   # shaft centres just below capital & just above plinth
   [-2.64,4.01,-.037,169,560,17,40],
   [-1.325,4.01,-.026,418,563,4,40],
   [1.236,4.01,.044,877,564,5,40],
   [2.675,4.01,.042,1119,563,16,40],
   [-1.325,1.063,-.026,411,1039,6,22],
   [1.236,1.063,.044,888,1043,6,22],
   # exit corners and lower screen
   [-.447,.132,-.64,575,1195,8,5],
   [.433,.132,-.64,715,1195,8,5],
   [-.922,.113,-.017,483,1221,6,6],
   [.864,.113,.026,809,1222,6,6],
   # high corners at balustrade
   [-2.89,6.7,.149,126,85,15,27],
   [2.917,6.7,.164,1187,82,15,27],
   [-1.357,6.7,.149,412,85,10,23],
   [1.274,6.7,.164,879,85,10,23],
   # spring
   [-.364,1.578,-.633,581,943,8,32],
   [.384,1.578,-.633,720,943,8,32]
  ])
  layers=self.layers
  def shift(o):
   s=o[0];r=Rotation.from_rotvec(o[1:4]).as_matrix();center=o[4:7]
   return s,r,center,lambda p:(p-T0)@r.T*s+center
  def residual(o,details=False):
   s,r,c,w=shift(o)
   C=w(self.x0); M=w(layers[:,:3])
   e=pencil(q0)((a[:,:3]-c)@(R0@r.T).T)-a[:,3:5]
   f=(M[:,2]-layers[:,3])/layers[:,4]
   cam=(C[:,1]-1.648)/.334
   vertical=(C[:,2]-6.1)
   row=(C[:,1]-1.648)@vertical/np.sqrt(vertical@vertical)/.18
   if details:print('dUV',e.round(2),'\nheight',np.round(C[:,1],2),'\n layers',np.c_[layers[:,6:],M,layers[:,3:5],M[:,2]-layers[:,3]].round(3))
   return np.r_[(e/a[:,5:]).ravel(),f,cam,row]
  opt=least_squares(residual,[.965,.176,.039,0.,-.08,1.626,7.743],loss='soft_l1',x_scale='jac')
  s,r,c,w=shift(opt.x)
  if not quiet:print('fit',opt.x);residual(opt.x,True)
  self.view=c,R0@r.T,q0
  self.align(self.s*s)
  return opt
 def rotation(self,n):
  return self.image(n)[1]@self.D
 def project(self,n,x):
  return pencil(self.image(n)[2])((np.asarray(x)-self.center(n))@self.rotation(n).T)
 def triangulate(self,frames,N=None):
  # 2D image positions in undistorted-normalized multi-view systems.
  org=[];dir=[]
  for n,pix in frames.items():
   D=rays(self.image(n)[2],pix)@self.rotation(n)
   org.append(self.center(n));dir.append(D/np.linalg.norm(D,axis=1,keepdims=True))
  mats=np.eye(3)-np.array(dir)[:,:,:,None]*np.array(dir)[:,:,None,:]
  b=(mats@np.array(org)[:,None,:,None]).sum(0)
  X=np.linalg.solve(mats.sum(0),b).squeeze(2)
  du=np.array([self.project(n,X)-np.asarray(pix) for n,pix in frames.items()])
  return X,np.linalg.norm(du,axis=2)
 def proj(self,n,pix,d=0,axis=2):
  c=self.center(n)
  D=rays(self.image(n)[2],pix)@self.rotation(n)
  return c+D*((np.asarray(d)-c[axis])/D[:,axis])[:,None]
if __name__=='__main__':
 B=Metric(sys.argv[1] if len(sys.argv)>1 else 'front-pilot/1')
 B.solve(False)
 print(B.view)
 print('door, lamp, shaft, text')
 for x,y,z in [(644,891,-.554),(642,720,.213),(529,422,.22),(408,1042,-.026),(420,543,-.025),(378,875,.425),(340,422,-.051),(637,13,.561),(640,358,.46)]:
  print(x,y,z,B.world([[x,y]],d=z).round(3))
def candles(B):
 f=[[225,62],[1060,73],[207,826],[1055,826],[125,91],[1187,84],[635,813],[903,554],[411,1043],[653,708],[114,200],[1154,194],[487,184],[795,188],[488,305],[795,307],[642,362],[641,424],[802,454],[920,853],[384,851]]
 g=[[539,266],[1130,417],[538,976],[1180,991],[151,219],[1043,405],[670,982],[829,744],[439,1191],[660,875],[298,350],[1110,463],[553,394],[838,451],[548,482],[839,530],[672,555],[664,607],[777,656],[944,1016],[460,968]]
 if B.frames['fac46'].camera.width>3000:g=[[v*.75,(1280-u)*.75] for u,v in g]
 x,e=B.triangulate({'fac161':f,'fac46':g})
 return np.c_[f,x,e.mean(0)]
