"""Independent reconstruction of image-space coverage from the supplied point packets."""
import numpy as np
from pathlib import Path
import json,gzip,sys
def read(kind, name, prefix):
 path=Path(kind,name+'.bin')
 if not path.is_file():path=Path('../tour/dist/atlas',prefix+name+'.bin')
 return gzip.decompress(path.read_bytes())
eyes=json.loads(Path('lenses/cameras.json').read_text())
regs=json.loads(Path('packed/register.json').read_text())
results={}
def points(k,quick=True):
 r=regs[k]
 typ='<i4' if r['kind']=='sparse' else '<i2'
 for id,n,big,size in r['blocks']:
  if big and quick:continue
  data=read('packed',id,'b_')
  pts=np.frombuffer(data,typ,count=3*n).reshape(3,-1).cumsum(1,dtype=typ)
  yield pts.astype('f8')*.001+np.array(r['origin'])[:,None]
for key,m,t,n,c in eyes:
 data=read('lenses',key,'z_')
 z=np.frombuffer(data,'<u2').reshape(480,720).cumsum(1,dtype='<u2')*c['unit']
 assert np.count_nonzero(z)==c['hits']
 if Path('lenses',key+'.f32').exists():
  original=np.fromfile(Path('lenses',key+'.f32'),'<f4').reshape(480,720)
  assert abs(original-z).max()<=.5001*c['unit']
 expected=results[key]={}
 for k in [k for k in regs if not k.startswith('_')]:
  out=np.zeros(5,dtype=np.int64)
  for x in points(k):
   q=np.array(c['axes'])@(x-np.array(c['eye'])[:,None])
   valid=q[2]>c['near']
   if c['onlyShrine']:valid &= x[2]<=c['crossCut']
   u,v,d=q[:,valid]
   i=np.floor(360+u*c['focus']/d).astype('i')
   j=np.floor(240-v*c['focus']/d).astype('i')
   in_frame=(i>=0)&(j>=0)&(i<720)&(j<480)
   depth=z[j[in_frame],i[in_frame]]
   delta=abs(depth-d[in_frame])
   out+=[len(depth)]+[int(np.sum((depth>0)&(delta<=scale)))for scale in [.05,.1,.25,.5]]
  if out[0]:expected[k]=out.tolist()
 print(key,' '.join(f'{k}={a[0]}/{a[2]}'for k,a in expected.items()if a[2] or k in ['lowdoor','eastface']),flush=True)
expected_path=Path('lenses/expected.json')
if '--write' in sys.argv:
 expected_path.write_text(json.dumps(results,indent=1)+'\n')
else:
 assert results==json.loads(expected_path.read_text()),'Projection counts changed'
 print('Verified all nine sets of image and surface counts.')
