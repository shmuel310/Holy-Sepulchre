# Local form of the camera/point block least-squares adjustment
# in eastadjust & adrefine, retaining the SO(3) update. Image space
# is the size of the working set. Radii k are dimensionless.
from scipy import sparse as sp
from scipy.spatial.transform import Rotation
import numpy as np
def crossm(P):
 x,y,z=P.T
 q=np.zeros(len(x))
 return np.array([[q,-z,y],[z,q,-x],[-y,x,q]]).transpose(2,0,1)
def jac(R,Q,x,P,d):
 i,j=d
 A=R[i]
 V=(A@(P[j]-x[i])[:,:,None]).squeeze(-1)
 L=V[:,:2]/V[:,2,None];l2=(L**2).sum(axis=1)
 f,u,v,k=Q[i].T
 s=f*(1+k*l2)
 pred=L*s[:,None]+np.c_[u,v]
 H=np.eye(2)[None,:,:]*s[:,None,None]+(2*f*k)[:,None,None]*L[:,:,None]*L[:,None,:]
 dV=np.concatenate([H,-(H@L[:,:,None])],axis=2)/V[:,2,None,None]
 F=np.concatenate([L[:,:,None]*s[:,None,None]*.02,L[:,:,None]*(f*l2*.04)[:,None,None],np.tile(np.eye(2)*10,(len(i),1,1))],axis=2)
 B=dV@A
 J=np.concatenate([-B,-dV@crossm(V)*.018,F],axis=2)
 return pred,B,J
def blocksum(inv,shape,vals):
 r=np.zeros(shape)
 for j in range(vals.shape[1]):
  if vals.ndim==2:r[:,j]=np.bincount(inv,weights=vals[:,j],minlength=shape[0])
  else:
   for k in range(vals.shape[-1]):r[:,j,k]=np.bincount(inv,weights=vals[:,j,k],minlength=shape[0])
 return r
def scatter(a,n,ii,jj,c,p):
 # One dense block per (camera, feature) relation.
 u,v,w=a.shape
 return sp.coo_matrix((a.ravel(),(np.broadcast_to((ii[:,None]*v+np.arange(v))[:,:,None],a.shape).ravel(),np.broadcast_to((jj[:,None]*w+np.arange(w))[:,None,:],a.shape).ravel())),shape=(c*v,p*w)).tocsr()
def compact(m):
 p,w,h=m.shape
 return sp.bsr_matrix((m,np.arange(p),np.arange(p+1)),shape=(p*w,p*h)).tocsr()

def solve(x,R,Q,X,d,obs,sig,targets,prior,f0,s,radSigma,principal,goals,prev,stdC,stdA,q0,runs):
 n,nc,l=len(x),10,len(X)
 U,V=d
 unit=np.array([1,1,1,.018,.018,.018,.02,.04,10,10])
 def res(Q,x,R,X,details=False):
   pred,Jp,Jc=jac(R,Q,x,X,d)
   du=pred-obs
   e=(du**2).sum(1)/(sig**2)
   E=(X-targets)/prior
   intr=np.zeros((n,nc));std=np.ones((n,nc))*1e7
   intr[:,6]=np.log(Q[:,0]/f0);std[:,6]=s
   intr[:,7]=Q[:,3]-q0[:,3];std[:,7]=radSigma
   intr[:,8:]=Q[:,1:3]-q0[:,1:3];std[:,8:]=principal
   intr[:,:3]=x-goals;std[:,:3]=stdC
   intr[:,3:6]=Rotation.from_matrix(R@prev.transpose(0,2,1)).as_rotvec()
   std[:,3:6]=stdA[:,None]
   homo=np.sum(2*(np.sqrt(e+1)-1))
   soft=np.sum(2*(np.sqrt(E**2+1)-1))
   loss=homo+soft+np.sum((intr/std)**2)
   if not details:return loss
   wt=1/np.sqrt(1+e)/sig**2
   w=1/np.sqrt(1+E**2)/prior**2
   JpT=Jp.transpose(0,2,1)*wt[:,None,None]
   JcT=Jc.transpose(0,2,1)*wt[:,None,None]
   A=blocksum(U,(n,nc,nc),JcT@Jc)+np.eye(nc)[None,:,:]*(unit/std)[:,:,None]**2
   C=blocksum(V,(l,3,3),JpT@Jp)+np.eye(3)[None,:,:]*w[:,:,None]
   D=scatter(JcT@Jp,n,U,V,n,l)
   t=blocksum(U,(n,nc),(JcT@du[:,:,None]).squeeze(-1))+intr*unit/std**2
   u=blocksum(V,(l,3),(JpT@du[:,:,None]).squeeze(-1))+w*(X-targets)
   return loss,A,C,D,t,u,np.median(np.sqrt(e)),homo,soft
 mu=.0001
 for j in range(runs):
  loss,A,C,D,t,u,med,photo,priorloss=res(Q,x,R,X,True)
  if j%8==0:print(j,'loss',round(loss,3),'med',round(med,3),'photo',round(photo,1),'planes',round(priorloss,2),'lambda',mu,flush=True)
  for trial in range(6):
    a=compact(A+mu*np.eye(nc)*A);invC=compact(np.linalg.inv(C+mu*np.eye(3)*C))
    W=D@invC
    L=(a-W@D.T).toarray()
    ds=np.linalg.solve(L,W@u.ravel()-t.ravel())
    dX=(-invC@(u.ravel()+D.T@ds)).reshape(-1,3)
    ds=ds.reshape(-1,nc)*unit
    Q1=Q.copy();Q1[:,0]*=np.exp(ds[:,6]);Q1[:,3]+=ds[:,7];Q1[:,1:3]+=ds[:,8:]
    R1=Rotation.from_rotvec(ds[:,3:6]).as_matrix()@R
    x1=x+ds[:,:3];X1=X+dX
    if res(Q1,x1,R1,X1)<loss:
     R,x,Q,X=R1,x1,Q1,X1
     mu=max(mu*.32,1.e-10)
     break
    mu*=8
  else:break

 return x,R,Q,X,jac(R,Q,x,X,d)[0]-obs
