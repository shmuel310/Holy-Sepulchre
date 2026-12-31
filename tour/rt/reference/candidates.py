"""Optional. Recreate the candidate pairs from the entrance study release
and the original day photograph. The camera refit only needs matches.npz.
"""
from pathlib import Path
from calibrate import project, folder
import argparse,cv2 as cv,numpy as np,json,hashlib
from scipy.spatial import cKDTree

def cloud(path):
 with path.open('rb') as fin:
  for i in range(256):
   if fin.readline().strip()==b'end_header':break
  else:raise ValueError('Bad PLY header')
  a=np.fromfile(fin,dtype=[('p','3f'),('rgb','3B'),('score','f')])
 if len(a)!=931088:raise ValueError('Expected 931088 entrance points')
 return a
def fit(ply,image,out):
 if hashlib.sha256(image.read_bytes()).hexdigest()!='d83a3515ca171eb58bb23865d01368b1b9bec6995d6fcb98a0f6cda6bb32655d':raise ValueError('Expected front165 or its original full-resolution equivalent')
 P=json.loads((folder.parent.parent/'src/portico.json').read_text())['ref']
 np.random.seed(23)
 cv.setNumThreads(1);cv.setRNGSeed(9)
 col=cv.imread(str(folder/'parvis.jpg'))
 depth=cloud(ply)['p']
 tree=cKDTree(project(depth,P))
 if not out.exists():
   ref=cv.imread(str(image),0)
   pic=cv.cvtColor(col,cv.COLOR_BGR2GRAY)
   clahe=cv.createCLAHE(clipLimit=2.53,tileGridSize=(13,13))
   sift=cv.SIFT_create(17000,contrastThreshold=.019,edgeThreshold=13)
   def find(a):
    keys,D=sift.detectAndCompute(clahe.apply(a),None)
    return np.array([k.pt for k in keys]),np.sqrt(D/(D.sum(axis=1)[:,None]+1e-12))
   A,D=find(cv.resize(ref,None,fx=.5,fy=.5,interpolation=cv.INTER_AREA))
   B,E=find(pic)
   m=cv.FlannBasedMatcher(dict(algorithm=1,trees=5),dict(checks=128))
   allm=m.knnMatch(E,D,k=2)
   q=np.array([[i.queryIdx,i.trainIdx]for i,j in allm if i.distance<.823*j.distance])
   print('descriptor pairs',len(q),flush=True)
   a,b=2*A[q[:,1]],B[q[:,0]]
   d,I=tree.query(a)
   good=(d<7.1)&(a[:,0]>=285)&(a[:,0]<=3040)
   x=depth[I[good]].astype('d')
   u=b[good]
   np.savez(out,x=x,u=u)
   print('Matched pairs',len(u))
   with np.load(folder/'matches.npz',allow_pickle=False) as saved:
    print('Identical candidates',np.array_equal(x,saved['x']) and np.array_equal(u,saved['u']))
 else:raise FileExistsError(out)

if __name__=='__main__':
 a=argparse.ArgumentParser(description=__doc__)
 a.add_argument('cloud',type=Path)
 a.add_argument('day',type=Path)
 a.add_argument('output',type=Path)
 p=a.parse_args()
 if p.output.suffix!='.npz':a.error('Supply a new .npz path')
 fit(p.cloud,p.day,p.output)
