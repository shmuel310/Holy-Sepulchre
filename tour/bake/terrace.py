"""Choose the accessible component and encode its spans at 5 cm spacing."""
import numpy as np, json
from scipy.ndimage import label,distance_transform_edt
from pathlib import Path
raw=np.fromfile('bake/court.field',np.uint8).reshape(881,601)
z,x=np.mgrid[-300:581,-320:281]/20
open_=raw==0
# The public route stays within the west passage and the central court.
open_ &= ((z<10.2)&(x>-13.8)&(x<10.63)&(z>-13.25) | ((x>-7.68)&(x<-1.016)&(z>9.38)&(z<26.6)))
free=(distance_transform_edt(open_)>=5.56)
q,n=label(free)
a=q[301,200]
if not a:raise ValueError('check seed')
area=q==a
print('Walkable roof',area.sum()*.0025,'m² in model')
spans=[]
for line in area:
 edges=np.flatnonzero(np.diff(np.r_[False,line,False].astype(int)))
 spans.append((edges-320).tolist())
out=[]
for i,s in enumerate(spans):
 if i==0 or spans[i-1]!=s:out.append([i-300,s])
Path('src/roofWalk.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
if __name__=='__main__':
 print('rows',len(out))
 for j in range(20,880,16):
  print('%5.1f'%z[j,0],''.join('  ' if area[j,i] else ('..' if open_[j,i] else '##' if raw[j,i]>=2 else ' -') for i in range(28,562,10)).rstrip())
