"""Map just the original arch to the unoptimised, metre-space scene."""
import json
import numpy as np
import sys
from pathlib import Path
from hashlib import sha256
def f(dir,name,ext):return Path(dir)/(name+'.'+ext)
def raw(dir,name):
    files=lambda e:f(dir,name,e)
    meta=json.loads(files('json').read_text())
    v=np.memmap(files('vert'),dtype='<f',mode='r').reshape(-1,12)
    t=np.memmap(files('tri'),dtype='<u4',mode='r').reshape(-1,3)
    return meta['groups'],v,t
def records(v,t):
    xyz=v[t,:3].copy().astype('f')
    xyz[xyz==0]=0
    xyz=xyz.view('V12').reshape(-1,3)
    xyz.sort(axis=1)
    return xyz.view('V36').reshape(-1)
def inspect(src,reference,output):
    groups,v,t=raw(src,'scene')
    wanted,b,idx=raw(reference,'original')
    assert len(idx)==31022
    all=[p for p in groups if p['area']=='edicule']
    start=all[0]['i']//3
    assert start==10312147
    span=sum(p['ic']for p in all)//3
    assert span==456727
    mask=np.zeros(span,dtype='u1')
    hits={}
    for p in wanted:
        g,=[q for q in all if q['m']==p['m'] and q['part']==p['part']]
        r=records(b,idx[p['i']//3:(p['i']+p['ic'])//3])
        s=records(v,t[g['i']//3:(g['i']+g['ic'])//3])
        ids=np.flatnonzero(np.isin(s,r))
        if len(ids)!=len(r):print(g['m'],len(ids),len(r),flush=True)
        assert np.array_equal(np.sort(r),np.sort(s[ids]))
        mask[g['i']//3-start+ids]=1
        hits[g['m']]=len(ids)
    assert mask.sum()==31022
    out=f(output,'lamps','omit')
    mask.tofile(out)
    print(hits,'total',mask.sum(),sha256(mask).hexdigest())
if __name__=='__main__':
    inspect(*sys.argv[1:])
