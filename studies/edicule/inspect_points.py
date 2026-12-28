"""Inspect a saved fit without external services or images. Use --ply for sparse XYZ."""
import numpy as np
from pathlib import Path
import argparse
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--ply',action='store_true')
args=parser.parse_args()
base=Path(__file__).resolve().parent/'inner'
a=np.load(base/'lintel.npz',allow_pickle=False)
m=int(a['m'])
i,j=a['d']
p=(a['R'][i]@(a['X'][j]-a['x'][i])[...,None]).squeeze(-1)
u=p[:,:2]/p[:,2:]
f,cx,cy,k=a['Q'][i].T
res=u*(f*(1+k*(u*u).sum(1)))[:,None]+np.c_[cx,cy]-a['obs']
assert np.allclose(res,a['errors'],atol=1.e-7)
err=np.linalg.norm(res[j<m],axis=1)
print(m,'sparse tracks,',len(err),'observations, median and 95th percentile fitting errors in pixels',np.quantile(err,[.5,.95]))
count=0
for k in (23,25,14,17,21):
 with np.load(base/f'lens{k}'/'cloud.npz',allow_pickle=False) as b:
  pts=b['points']
  assert pts.shape==(len(b['score']),3) and len(pts)==len(b['probable'])
  assert np.all(np.isfinite(pts)) and np.all(np.isfinite(b['score']))
  print(k,len(pts),'candidates,',sum(b['probable'].astype(int).tolist()),'flagged stronger')
  count+=len(pts)
print(count,'candidate samples, including overlap and outliers')
if args.ply:
 with open('sparse.ply','xb') as stream:
  stream.write(f"ply\nformat binary_little_endian 1.0\nelement vertex {m}\nproperty float x\nproperty float y\nproperty float z\nend_header\n".encode())
  stream.write(a['X'][:m].astype('<f4').tobytes())
 print('Wrote sparse.ply in local metres')
