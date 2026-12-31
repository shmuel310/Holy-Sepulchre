import json,sys
from pathlib import Path
import numpy as np
root=Path(sys.argv[1]);study=Path('lenses');study.mkdir(exist_ok=True)
poses=json.load(open(root/'src/proofs.json'))
with open('sections.txt','w')as out:
 for row in json.load(open(root/'bake/scene.json'))['groups']:
  if row['area']in ['chamber','edicule']and row['part']!='apron':
   print(row['i']//3,(row['i']+row['ic'])//3,file=out)
with open('lenses.txt','w')as f:
 for k,m,t,n,s in poses:
  x,y,z,w=s['quat']
  v=np.array([x,y,z])
  def rot(d):return d+2*np.cross(v,w*d+np.cross(v,d))
  R=np.stack([rot(d)for d in np.diag([1.,1.,-1.])])
  np.testing.assert_allclose(R@R.T,np.eye(3),atol=1.e-6)
  assert s['aspect']==1.5 and not s.get('offset')
  s.update(axes=R.tolist(),focus=240/np.tan(np.deg2rad(s['fov']/2)))
  print(k,*s['eye'],*R.ravel(),s['focus'],s['near'],s['crossCut'],int(s['onlyShrine']),file=f)
(study/'views.json').write_text(json.dumps(poses,indent=1)+'\n')
