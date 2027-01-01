"""Generate equivalent overscanned pinhole cameras for the ThreeRT offline worker."""
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
import math,json,sys
def cameras(file=Path('cameras.txt')):
 for line in file.read_text().splitlines():
  name,*values=line.split()
  u=np.array([float(x)for x in values]);w,h=u[:2].astype(int)
  centre=u[2:5]
  R=Rotation.from_matrix(u[5:14].reshape(3,3)).as_matrix()
  f,cx,cy,k,ev=u[-5:]
  r2=(max(cx,w-cx)**2+max(cy,h-cy)**2)/f**2
  r=1.
  for i in range(12):r-=(r*(1+k*r*r*r2)-1)/(1+3*k*r*r*r2)
  assert abs(r*(1+k*r*r*r2)-1)<1.e-9 and r>0 and (1+3*k*r*r*r2)>.05
  # Margins at all four corners, avoiding edge clamping in resampling.
  sx=2*max(cx,w-cx)*r/w
  sy=2*max(cy,h-cy)*r/h
  size=max(1.009,1.009*max(sx,sy)) if k<0 else 1.015
  q=Rotation.from_matrix(R.T@np.diag([1,-1,-1])).as_quat()
  spec=dict(eye=centre.tolist(),quat=q.tolist(),fov=math.degrees(2*math.atan(size*h/(2*f))),ev=ev,
    walk=True,near=.045,region=5,context=True,onlyShrine=False,cut=200,crossCut=200,adjust=0,cleared=False,aspect=float(w/h))
  yield [name,0,'Anastasis · '+name,'Rotunda camera registration',spec],dict(f=f,cx=cx,cy=cy,k=k,width=int(w),height=int(h),scale=size)
if __name__=='__main__':
 poses=list(cameras())
 Path('rt-cameras.json').write_text(json.dumps([rec[0]for rec in poses],indent=1)+'\n')
 Path('rt-radial.json').write_text(json.dumps({rec[0][0]:rec[1]for rec in poses},indent=1)+'\n')
 for (_,_,_,_,camera),dist in poses:print(round(camera['fov'],3),round(dist['scale'],3))
