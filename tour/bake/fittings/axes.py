from pathlib import Path
import numpy as np,json,sys
def check(prefix):
    base=Path(prefix)
    v=np.fromfile(base.with_suffix('.vert'),dtype='f').reshape(-1,12).astype('d')
    t=np.fromfile(base.with_suffix('.tri'),dtype='<u4').reshape(-1,3)
    meta=json.loads(base.with_suffix('.json').read_text())
    tags=np.fromfile(base.with_suffix('.tags'),dtype='u1')
    p=v[t,:3]
    normals=v[t,3:6].sum(axis=1)
    face=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0])
    length=np.linalg.norm(face,axis=1)
    agreement=np.sum(face*normals,axis=1)/np.maximum(1e-22,length)
    print('triangles',len(t),'zero',sum(length<3e-13),'reversed',sum(agreement<-.1),'min',min(agreement),flush=True)
    for g in meta['groups']:
        start=g['i']//3;end=start+g['ic']//3
        a=agreement[start:end]
        ids=np.flatnonzero(a<-.1)+start
        if len(ids):
            print(g['m'],len(ids),min(a),np.unique(tags[ids]),flush=True)
    assert np.all(length>=3e-13) and np.all(agreement>=-.1)
    print(v[np.unique(t),:3].min(axis=0),v[np.unique(t),:3].max(axis=0))
if __name__=='__main__':check(sys.argv[1])
