"""Bake incident light for the draft drum with the complete church as context."""
from pathlib import Path
import argparse
import json
import subprocess
import numpy as np

def inspect(raw, source):
    get=lambda p:json.loads(p.with_suffix('.json').read_text())
    fields=('keyed','dressed')
    groups=[g for g in get(source)['groups'] if g['m'] in fields
            and g['area']=='rotunda' and g['part']=='roof']
    a,b=groups
    assert a['m']=='keyed' and b['m']=='dressed' and a['i']+a['ic']==b['i']
    assert a['i']%3==0 and b['ic']%3==0
    first=a['i']//3
    stop=(b['i']+b['ic'])//3
    src=np.memmap(source.with_suffix('.vert'),dtype='<f4',mode='r').reshape((-1,12))
    copy=np.fromfile(raw.with_suffix('.vert'),dtype='<f4').reshape((-1,12))
    tri=np.fromfile(raw.with_suffix('.tri'),dtype='<u4').reshape((-1,3))
    inner=get(raw)['groups'][-1]
    assert inner['m']=='dressed'
    original=src[b['v']+b['vc']-inner['vc']:b['v']+b['vc']]
    assert np.array_equal(copy[inner['v']:],original)
    idx=np.memmap(source.with_suffix('.tri'),dtype='<u4',mode='r').reshape((-1,3))
    orig_ids=idx[stop-inner['ic']//3:stop].astype(int)-(b['v']+b['vc']-inner['vc'])
    assert np.array_equal(tri[inner['i']//3:].astype(int)-inner['v'],orig_ids)
    old=src[a['v']:b['v']+b['vc']-inner['vc']]
    assert old[:,1].min()>16 and old[:,1].max()<21.2
    assert (np.hypot(old[:,0],old[:,2])>10.44).all()
    assert (np.hypot(old[:,0],old[:,2])<10.87).all()
    assert np.isfinite(copy).all()
    assert np.max(abs(np.linalg.norm(copy[:,3:6],axis=1)-1)) < 1.e-5
    xyz=copy[tri,:3].astype(float)
    u,v,w=xyz.transpose(1,0,2)
    normal=np.cross(v-u,w-u)
    area=np.linalg.norm(normal,axis=1)
    used=area>1.e-7
    dot=np.sum(copy[tri,3:6]*normal[:,None,:],axis=-1)/np.maximum(area[:,None],1.e-7)
    assert dot[used].min()>.70
    print('Unchanged mouldings',inner['vc'],'vertices',inner['ic']//3,'triangles')
    print('Replacing faces',first,'to',stop,'with',used.sum(),'nonzero triangles')
    return first,stop

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--tour',type=Path,required=True)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--spp',type=int,default=256)
    p.add_argument('--threads',type=int,default=3)
    p.add_argument('--check',action='store_true')
    a=p.parse_args()
    self=a.out.resolve()
    raw=self/'drum'
    first,stop=inspect(raw,a.tour/'bake'/'scene')
    if not a.check:
        subprocess.run([self/'light',raw,str(first),str(stop),str(a.spp),str(a.threads)],
                       cwd=a.tour,check=True)
