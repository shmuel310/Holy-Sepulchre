"""Refit the 2006 courtyard camera using the 421 saved point matches.

Use --check for a fast audit of the archived camera and label coordinates
with NumPy alone. Refitting also needs opencv-python and scipy. Neither
mode overwrites the archived camera, overlay or any of the images.
"""
from pathlib import Path
import argparse, hashlib, json
import numpy as np

folder=Path(__file__).resolve().parent
overlay=folder.parent.parent/'src/parvisMatches.json'

def project(X,P):
 Y=(X-np.array(P["centre"]))@np.array(P['R']).T
 xy=Y[:,:2]/Y[:,2:]
 f,cx,cy,k=P['params']
 return xy*(1+k*np.sum(xy**2,axis=1)[:,None])*f+[cx,cy]

def load():
 with np.load(folder/'matches.npz',allow_pickle=False) as pairs:
  x,u=pairs['x'],pairs['u']
 if x.shape!=(421,3) or u.shape!=(421,2) or not np.isfinite(x).all() or not np.isfinite(u).all():
  raise ValueError('Expected 421 entrance points and image positions')
 return x,u

def residuals(pose):
 x,u=load()
 v=project(x,pose)
 error=np.linalg.norm(v-u,axis=1)
 good=error<6
 e=error[good]
 a={'pairs':len(u),'kept':int(good.sum()),'positions':len(np.unique(u[good],axis=0)),
    'landmarks':len(np.unique(x[good],axis=0)),
    'median':round(float(np.median(e)),3),'p90':round(float(np.quantile(e,.9)),3),
    'within1':int((e<1).sum()),'within2':int((e<2).sum()),
    'marks':np.hstack((u[good],v[good])).round(2).tolist()}
 return a

def audit(pose):
 x,u=load()
 record=residuals(pose)
 stats={k:v for k,v in record.items() if k!='marks'}
 print(json.dumps(stats,indent=2))
 if stats!=dict(pairs=421,kept=187,positions=175,landmarks=173,median=.844,p90=2.332,within1=115,within2=156):
   raise ValueError('The camera fit disagrees with the archived summary')
 if record!=json.loads(overlay.read_text()):
   raise ValueError('Check the points shown on the comparison')
 for key in ('median','p90'):
   if round(pose[key],3)!=record[key]:raise ValueError(key)
 if record['kept']!=pose['inliers']:raise ValueError('inlier count')
 for file,digest in [
   ('parvis.jpg','b60e2d4bd4547d65cf94edf46cbe48c94249257ef09ff507bfc3becf47bd3a9a'),
   ('matches.npz','1ca5167ee8859b0b8cebb7b4290f6289799cc3e05b74c8648ff6ee91b001218a')]:
   if hashlib.sha256((folder/file).read_bytes()).hexdigest()!=digest:raise ValueError('Check '+file)

def fit():
 import cv2 as cv
 from scipy.optimize import least_squares
 np.random.seed(23)
 cv.setNumThreads(1);cv.setRNGSeed(9)
 h,w=cv.imread(str(folder/'parvis.jpg')).shape[:2]
 x,u=load()
 print('candidates',len(x),flush=True)
 best=0
 for f in range(1460,2350,72):
  K=np.array([[f,0,w/2],[0,f,h/2],[0,0,1]],dtype='d')
  ok,v,t,J=cv.solvePnPRansac(x,u,K,None,iterationsCount=15000,reprojectionError=8.9,confidence=.9999,flags=cv.SOLVEPNP_EPNP)
  if ok and J.size>best:
    idx=J.ravel()
    best=len(idx);initial=np.r_[v.ravel(),t.ravel(),f,w/2,h/2,0.]
 print('inliers',best,flush=True)
 if best<14:raise ValueError('Insufficient matches')
 def camera(p):
   R=cv.Rodrigues(p[:3])[0]
   return dict(width=w,height=h,centre=(-R.T@p[3:6]).tolist(),R=R.tolist(),params=p[6:].tolist())
 def residual(p,m):
   return np.r_[(project(x[m],camera(p))-u[m]).ravel(), (p[7]-w/2)/19,(p[8]-h/2)/19,p[9]/.065]
 p=initial
 for i in range(5):
   p=least_squares(lambda p:residual(p,idx),p,loss='soft_l1',f_scale=2).x
   err=np.linalg.norm(project(x,camera(p))-u,axis=1)
   idx=np.where(err<(6 if i>1 else 11))[0]
 a=camera(p)
 print('camera',a,flush=True)
 print('inliers',len(idx),'median',np.median(err[idx]),'p90',np.quantile(err[idx],.9),'box',np.min(u[idx],axis=0),np.max(u[idx],axis=0),flush=True)
 if len(idx)<17 or min(a['centre'][1],a['centre'][2])<=0:raise ValueError('weak fit')
 a.update(inliers=len(idx),median=float(np.median(err[idx])),p90=float(np.quantile(err[idx],.90)))
 return a

if __name__=='__main__':
 args=argparse.ArgumentParser(description=__doc__)
 args.add_argument('--check',action='store_true',help='Check archived data without running the estimator')
 args.add_argument('--output',type=Path,help='Write a new camera and overlay into a fresh directory')
 a=args.parse_args()
 saved=json.loads((folder/'pose.json').read_text())
 if a.check:
  audit(saved)
 else:
  new=fit()
  if a.output:
   a.output.mkdir(parents=True,exist_ok=False)
   (a.output/'pose.json').write_text(json.dumps(new,indent=1)+'\n')
   (a.output/'parvisMatches.json').write_text(json.dumps(residuals(new),separators=(',',':'))+'\n')
  x,_=load()
  delta=np.linalg.norm(project(x,saved)-project(x,new),axis=1)
  print('Largest change in projected position relative to the archive (px)',delta.max())
  if delta.max()>.02:raise ValueError('Check the OpenCV and solver versions before using this result.')
