"""East view. Frame in metres, x north y up z east; origin in the shrine
at the 1.20m plan's pixel (1046, 785.6). Front projection HEIC/Canon.
Frame coordinates in pixels of the 1280px reference views. Not a survey.
"""
from pathlib import Path
import sys
sys.path.insert(0,'.')
from edfit import np,pencil,rays,least_squares,Rotation
from PIL import Image
dir=Path('inner')
def view(q,k='fac152',cy=None):
 # Camera axes cam-from-world. Positive elevation is above horizontal.
 if cy is None:
  w,h=Image.open('study/'+k+'.jpg').size
  cy=h*.5
 return q[:3],Rotation.from_rotvec(q[3:6]).as_matrix()@np.diag([1.,-1.,-1.]),np.array([q[6],640,cy,q[7]])
def shoot(v,X):
 c,r,q=v
 return pencil(q)((np.atleast_2d(X)-c)@r.T)
def at(v,U,d,axis=2):
 c,r,q=v
 D=rays(q,U)@r
 return c+D*((np.asarray(d)-c[axis])/D[:,axis])[:,None]
def projX(p):return (785.6-p)/233.5
def projZ(p):return (p-1046)/233.5
def plan(x,y,z):return np.array([projX(x),y,projZ(z)])
# Window doorway and pedestal. Horizontal direction is to the right,
# heights from the jamb springers and ledge. Pedestal width at upper rim
# seen on the printed plan 101 px = .433m; not all outlines are vertical.
XP,ZP=projX(795),projZ(1365)
def corners(x,y,z,w,d):return [[x+i*w/2,y,z+j*d/2]for i,j in [(-1,1),(1,1),(1,-1),(-1,-1)]]
def poses(o):
 H,I,J,E,W,D,P,B,K,A,R,U,L,S,T,F=o[8:]
 # Measurements in the cropped fac152 view. Limits are an uncertainty
 # budget for identifying the planes of the jamb/slab from the 2011 view.
 anchors=[]
 def a(xyz,u,v,e=7):anchors.append([*xyz,u+389,v+736,e])
 for f,i,x in [(-1,872,1863),(1,700,1862)]:
  j=int(f>0)
  for v,y,xy in [(278,H,[56,639]),(718,I,[62,633]),(1104,J,[68,631])]:a(plan(i,y,1884),xy[j],v+[4,-3][j],10)
  a(plan([898,672][j],H+.029,1884),[-13,709][j],248,28)
  a(plan([898,672][j],I,1884),[-13,707][j],712,24)
 # Pedestal top and base
 for p,uv in zip(corners(XP,P,ZP,W,D),[(141,516),(353,512),(328,485),(141,490)]):a(p,*uv,7)
 for p,uv in zip(corners(XP,.117,ZP,B,B*.984)[:2],[(150,926),(353,917)]):a(p,*uv,9)
 a([XP,K,ZP+D*.511],248,660,7)
 # Back doorway, pillars and floor
 for j,sgn in enumerate([-1,1]):
  a([A+sgn*.327,E,S],[87,339][j],340,10)
  a([A+sgn*.276,L,R],[106,317][j],291,12)
  a([A+sgn*.45,T,S],[44,390][j],404,16)
 a([A,L+.104,R],209,254,5)
 a([A+.483,.164,F],407,775,28)
 return np.array(anchors)
def eq(o):
 data=poses(o);v=view(o[:8],cy=960.)
 r=(shoot(v,data[:,:3])-data[:,3:5])/data[:,5,None]
 return np.r_[r.ravel(),(o-q0)/dev]
# EXIF 33 mm on Canon EOS Digital Rebel XTi (22.2x14.8)
q0=np.array([.32,1.621,7.38,-.01,.053,-.012,2854.,-.016,1.594,.996,.421,1.192,.438,.413,1.079,.451,.779,-.032,.116,1.07,1.322,.046,1.025,-.017])
dev=np.array([.712,.221,.631,.119,.168,.035,91.,.026,.026,.06,.069,.081,.018,.023,.094,.072,.134,.027,.084,.1,.103,.048,.167,.07])
if __name__=='__main__':
 fit=least_squares(eq,q0,loss='soft_l1',x_scale='jac')
 o=fit.x;v=view(o)
 data=poses(o)
 print('Calibration',o)
 for p,uv,w in zip(data[:,:3],data[:,3:5],shoot(v,data[:,:3])):print(p.round(2),uv.astype(int),(w-uv).round(1))
 print('center zt',at(v,np.array([[210,254],[208,283],[90,342],[343,343],[401,790],[202,189],[392,681],[394,307],[387,409],[392,568]])+[389,736],.094))
 np.savez(dir/'axial.npz',o=o,sd=np.sqrt(np.diag(np.linalg.inv(fit.jac.T@fit.jac))))
