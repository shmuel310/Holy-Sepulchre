"""Check projected openings independently by casting westward rays.
Run after node rt/fidelity/capture.mjs <directory> generate.
Only NumPy and the standard library are required.
"""
import argparse
import json
from pathlib import Path
import struct
import numpy as np

def wall(directory):
    groups=json.loads((directory/'groups.json').read_text())
    with (directory/'reference.bin').open('rb') as f:
        assert struct.unpack('<I',f.read(4))[0]==len(groups)
        triangles=[]
        total=0
        for area,part,_material,packet,n,_low in groups:
            nv,ni=struct.unpack('<II',f.read(8))
            if not ni or (area,part,packet)!=('chamber','furnish','shrine'):
                f.seek(12*nv+4*ni,1)
                continue
            assert ni==3*n
            points=np.fromfile(f,'<f4',3*nv).reshape(-1,3).astype('float64')
            points[:,0]+=.79
            tri=points[np.fromfile(f,'<u4',ni).reshape(-1,3)]
            keep=((tri.max(1)>=[-1.12,1.072,-.32]) & (tri.min(1)<=[.28,1.412,.396])).all(1)
            triangles.append(tri[keep])
            total+=n
        assert f.read(1)==b''
    assert total==1581254,total
    return np.concatenate(triangles)

# Project onto the YZ plane perpendicular to each ray, then use barycentric
# weights at each ray centre to get the corresponding distance along X.
def test_rays(tri,y,z):
    lo,hi=tri.min(1),tri.max(1)
    a,b,c=tri[(lo[:,1]<=y)&(hi[:,1]>=y)].transpose(1,0,2)
    u,v=b-a,c-a
    det=u[:,1]*v[:,2]-u[:,2]*v[:,1]
    first=z.searchsorted(np.minimum.reduce([a[:,2],b[:,2],c[:,2]]))
    last=z.searchsorted(np.maximum.reduce([a[:,2],b[:,2],c[:,2]]),side='right')
    count=np.where(abs(det)>1e-16,last-first,0)
    ids=np.repeat(np.arange(len(det)),count)
    ray=np.arange(len(ids))+(last-count.cumsum())[ids]
    dy,dz=y-a[ids,1],z[ray]-a[ids,2]
    s=(dy*v[ids,2]-dz*v[ids,1])/det[ids]
    t=(u[ids,1]*dz-u[ids,2]*dy)/det[ids]
    x=a[ids,0]+s*u[ids,0]+t*v[ids,0]
    inside=(s>=-1e-11)&(t>=-1e-11)&(s+t<=1+1e-11)&(x<=.28)
    result=np.full(len(z),-np.inf)
    np.maximum.at(result,ray[inside],x[inside])
    return result

def scan(directory):
    tri=wall(directory)
    readings=json.loads(Path(__file__).with_name('catalogue.json').read_text())['profile']
    assert len(readings)==71
    # 716 mm window sampled at 0.125 mm pitch. Compare both ends of the
    # largest open run, ignoring smaller cracks under the 0.5 mm threshold.
    step=1/8000
    z=-.32+step*(np.arange(5728)+.5)
    errors=[]
    opened=0
    for r in readings:
        first=test_rays(tri,r['mm']/1000+.112,z)
        for key,depth in [('lip',-.07),('through',-1.12)]:
            edges=np.flatnonzero(np.diff(np.r_[False,first<depth,False])).reshape(-1,2)
            width=np.diff(edges).ravel()
            expected=r[key]
            if not len(width) or width.max()*step<=.0005:
                assert expected is None,(r,key,width)
                continue
            got=edges[width.argmax()]*step-.32
            assert expected is not None,(r,key,got)
            errors.extend(abs(got-expected))
            assert max(errors)<=step*.5+.0000006,(r,key,got,max(errors))
            opened+=1
    print(f'{len(z)*len(readings):,} rays · {2*len(readings)} bands · {opened} open · '
          f'maximum endpoint difference {1000*max(errors):.4f} mm')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory',type=Path)
    scan(parser.parse_args().directory)
