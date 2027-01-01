"""Encode the support classes on the 2 mm development grid of the doorway.

The first surface of the reconstructed stone is measured separately from
the multi-image estimates. The label refers to the column in the frontal
drawing. The viewer checks its depth before projecting a label onto a mesh.
"""
from pathlib import Path
import argparse,hashlib,json,struct,gzip
import numpy as np
from form import refine,fuse
from lintelCloud import W,H,ppm,u0,top,ids,folder

def pack(a):
    parts=[]
    for v in a:
        if v.dtype.itemsize==1:
            parts.append(v.astype('u1').tobytes())
        else:
            p=v.astype('i4')
            p[1:]-=p[:-1].copy()
            p[:,1:]-=p[:,:-1].copy()
            p=p.astype('<i2').astype('i4')
            z=(p<<1)^(p>>15)
            parts.extend(((z&255).astype('u1').tobytes(),(z>>8).astype('u1').tobytes()))
    return gzip.compress(struct.pack('<4sHH',b'FRN1',W,H)+b''.join(parts),compresslevel=9,mtime=0)

def digest(b):
    return hashlib.sha256(b).hexdigest()

def make(work):
    d=json.loads((work/'meta.json').read_text())
    assert (d['W'],d['H'],d['ppm'],d['u0'],d['top'])==(W,H,ppm,u0,top)
    z=np.fromfile(work/'full.raw','<f4').reshape(H,W)
    material=np.fromfile(work/'tag.raw','<u2').reshape(H,W)
    assert d['seen']==int(np.count_nonzero(material))==466908
    assert (z[material>0]>=d['crop'][0]).all()
    fused=fuse()
    out=refine(fused)
    retained=out['good']
    visible=out['visible']
    reflected=visible&~retained&(out['reflected']>.17)
    strong=retained&fused['strong']
    used=fused['good']
    # Values before the cleanup step describe the photographic input to
    # the modelling process, independently of the adjusted final surface.
    assert not np.any(visible&(material==0))
    assert not np.any(retained&~used)
    assert not np.any(retained&reflected)
    assert np.all(fused['n'][retained]>=2)
    assert np.count_nonzero(retained)==159594 and np.count_nonzero(visible)==304987
    assert np.count_nonzero(reflected)==32690 and np.count_nonzero(strong)==138110
    assert np.count_nonzero(used)==193232
    kind=np.zeros_like(material,dtype='u1')
    kind[visible]=1
    kind[reflected]=2
    kind[retained]=3
    kind[strong]=4
    layer=np.where(retained,fused['n']<<3,0).astype('u1')|kind
    # 0.1 mm storage step. A nonzero class marks a valid model depth.
    # The observation is defined only on classes 3 and 4.
    encoded=[]
    for a,keep in [(z,visible),(fused['z'],retained)]:
        r=np.rint(a.astype('f8')*10000).astype('i4')
        r[~keep]=0
        assert r.max()<32768 and r.min()>-32768
        assert np.max(abs(r[keep]/10000-a[keep]))<=.00005001
        encoded.append(r.astype('<i2'))
    grid=pack([layer,*encoded])
    summary=dict(width=W,height=H,samplesPerMetre=ppm,origin=[u0,top],domain=int(visible.sum()),
      original=int(used.sum()),retained=int(retained.sum()),strong=int(strong.sum()),
      symmetry=int(reflected.sum()),inferred=int((kind==1).sum()),
      compared=int((retained&(material==d['material'].index('angelDoor'))).sum()))
    summary['support']=[int(np.count_nonzero(retained&(fused['n']==k))) for k in range(2,6)]
    summary['residuals']={}
    for category,mask in [('front',retained),('relief',retained&(material==d['material'].index('angelDoor')))]:
        residual=abs(z[mask].astype('f8')-fused['z'][mask])*1000
        summary['residuals'][category]=dict(count=int(mask.sum()),medianMM=round(float(np.median(residual)),5),
           p95MM=round(float(np.quantile(residual,.95)),5),within15MM=int(np.count_nonzero(residual<15)))
    summary.update(bytes=len(grid),sha256=digest(grid))
    summary['clouds']={str(k):digest((folder/f'lens{k}/cloud.npz').read_bytes()) for k in ids}
    summary['mesh']=d['sources']
    (work/'support.bin').write_bytes(grid)
    (work/'support.json').write_text(json.dumps(summary,indent=1)+'\n')
    print('Packed',len(grid),'bytes',summary['residuals'])

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work',type=Path)
    make(parser.parse_args().work)
