"""The low door from the Chapel of the Angel to the burial chamber.
Tie the 5-view photogrammetric bundle to the printed plan through the two
red cylindrical jambs, flanking shafts, and pedestal. Detailed heights
are estimates here, even where reprojection error is low.
"""
from chFrame import *
from optical import solve
from edfit import Shrine
keys=['angel23','angel14','angel25','angel17','angel21']
# x,y,z in metres. The same point identified in two or more cameras.
# Pixel measures in full 1280px views and in three separate detail crops.
landmarks=[
 ((-.05,1.409,.156),(.024,.046,.077),(682,892),(372,535),(389,510),(286,432),(681,225)),
 ((-.05,1.563,.167),(.024,.062,.088),(689,739),(370,432),(384,384),(286,339),(680,72)),
 ((-.05,1.737,.15),(.028,.082,.085),(693,573),(364,326),(368,246),(277,235),None),
 ((-.05,1.953,.15),(.027,.094,.119),(699,356),(349,197),(332,76),(264,102),None),
 ((-.486,1.932,.122),(.056,.081,.076),(295,334),(139,214),(113,133),(59,99),None),
 ((.386,1.932,.122),(.056,.081,.076),(1153,331),(642,148),None,(569,42),None),
 ((-.494,1.545,.116),(.042,.061,.058),(267,733),(132,444),(127,402),(74,342),(276,107)),
 ((.401,1.545,.116),(.042,.061,.058),(1160,744),(676,426),None,(583,338),(1115,83)),
 ((-.47,1.042,.091),(.041,.036,.066),(249,1228),None,(124,756),None,(325,567)),
 ((-.355,1.197,.113),(.025,.043,.061),(368,1080),None,(217,653),(151,537),(414,425)),
 ((-.358,1.035,.077),(.025,.05,.052),(363,1222),None,(205,764),None,(416,557)),
 ((-.05,1.343,.162),(.032,.046,.077),(681,958),(370,579),(391,562),(287,468),(680,285)),
 ((-.514,1.31,.114),(.068,.044,.076),(211,981),(105,603),(101,578),(56,478),(259,342)),
 ((-.493,.858,.076),(.048,.065,.062),(269,1423),None,None,None,(352,747)),
 ((-.754,.851,.074),(.023,.074,.042),(47,1385),None,None,None,(133,706))
]
def picks():
 out=[]
 for j,data in enumerate(landmarks):
  for i,p in enumerate(data[2:]):
   if p is None:continue
   z=np.array(p)
   if i==1:z=z*900/725+[166,180]
   if i==2:z=z*909/748+[371,12]
   if i==3:z=z*2
   out.append((i,j,*z,4.1 if j>=6 else 3.25))
 return np.array(out)
def similarity(X,Y,w):
 w=w.reshape(-1,1)/np.sum(w)
 dx=np.sum(w*X,axis=0);dy=np.sum(w*Y,axis=0)
 A=X-dx;B=Y-dy
 M=(w*A).T@B
 l,s,r=np.linalg.svd(M);l[:,-1]*=np.sign(np.linalg.det(l@r))
 t=l@r;scale=np.sum(w*B*(A@t))/np.sum(w*A*A)
 return t,scale,dy-scale*dx@t
def raw(keys=keys):
 b=Shrine('chamberangel-pilot/0','angel23')
 uv=b.inframe('angel23')
 control=np.array([p[0] for p in landmarks])
 source=[]
 for a in landmarks:
  dist=np.linalg.norm(uv-a[2],axis=1)
  keep=np.argsort(dist)[:4]
  src=np.median(b.P[keep],axis=0)
  c,r,q=b.image('angel23')
  D=rays(q,np.array([a[2]]))[0]@r
  source.append(c+D*((src-c)@r[2]))
 M,S,B=similarity(np.array(source),control,np.array([1,1,1,.78,.65,.65,1,1,1,1,.8,1,.9,.2,.03]))
 x,R,Q=[np.array(row) for row in zip(*(b.image(k) for k in keys))]
 x=S*x@M+B;R=R@M;X=S*b.P@M+B
 w=[]
 for j in range(len(X)):
  for tr in b.r.point3D(b.id[j]).track.elements:
   im=b.r.image(tr.image_id);k=im.name[:-4]
   if k in keys:w.append([keys.index(k),j,*im.points2D[tr.point2D_idx].xy])
 m=len(X)
 J=np.array(w);L=picks()
 d=np.c_[J[:,:2].T,(L[:,:2]+[0,m]).T].astype(int)
 obs=np.r_[J[:,2:4],L[:,2:4]]
 sig=np.r_[np.ones(len(J))*.88,L[:,4]]
 X=np.r_[X,control]
 targets=X.copy();prior=np.ones_like(X)*9999
 prior[m:]=np.array([p[1] for p in landmarks])
 # A foreground control observed as a rectangle, with ~.01m positional
 # uncertainty in the lower-magnification axial view. Its corners use
 # the 1.2 m plan, referred to the centres of the slender corner posts.
 pts=corners(XP,.962,ZP,.404,.391)
 im=np.array([[196,1443],[1002,1451],[934,1075],[332,1081]])
 # Limit leverage at this short range. The front and back
 # corner details are rounded, and have variable wax deposits.
 pin=len(X)
 X=np.r_[X,pts];targets=np.r_[targets,pts]
 prior=np.r_[prior,np.tile([.011,.017,.012],(4,1))]
 obs=np.r_[obs,im];sig=np.r_[sig,[14,12,10,13]]
 d=np.c_[d,np.array([[4,pin+j]for j in range(4)]).T]
 return x,R,Q,X,d,obs,sig,targets,prior
def priors(x,R,Q):
 goals=x.copy();prev=R.copy();stdC=np.tile([.29,.197,.412],(len(keys),1));stdA=np.ones(len(keys))*.088
 F=np.array([34,34,29.4,31,34])*np.linalg.norm(Q[:,1:3],axis=1)/21.633
 F[3]=Q[3,0]
 s=np.array([.097,.035,.047,.193,.062])
 radSigma=np.array([.067,.084,.068,.105,.064])
 principal=np.tile([9.4,8.2],(len(keys),1))
 principal[3]=[180,131]
 q0=Q.copy();q0[:,3]=[-.063,-.058,-.038,-.009,-.061]
 return F,s,radSigma,principal,goals,prev,stdC,stdA,q0
def report(x,R,Q,X,d,obs,errors,m):
 U,V=d
 norm=np.linalg.norm(errors,axis=1)
 print('stats',m,len(norm),np.quantile(norm[V<m],[.5,.9,.95,.99,1]))
 for j,k in enumerate(keys):
  a=norm[(U==j)&(V<m)]
  print(k,len(a),np.round(x[j],3),np.round(Q[j],3),np.quantile(a,[.5,.99]))
 for j,v in enumerate(X[m:]):
  print('control',j,v.round(4),'err',norm[V==j+m].round(2))
 print('span',np.quantile(X[:m],[.02,.5,.98],0))
def adjust(save=dir/'lintel.npz'):
 x,R,Q,X,d,obs,sig,targets,prior=raw()
 m=len(X)-len(landmarks)-4
 args=priors(x,R,Q)
 print('initial',x.round(3))
 x,R,Q,X,errors=solve(x,R,Q,X,d,obs,sig,targets,prior,*args,runs=82)
 report(x,R,Q,X,d,obs,errors,m)
 np.savez(save,x=x,R=R,Q=Q,X=X,d=d,obs=obs,m=m,keys=keys,sig=sig,errors=errors,targets=targets,prior=prior,idx=np.arange(len(X)))
if __name__=='__main__':adjust()
