"""Package calibrated outlines and a half-resolution first-hit depth grid.
Rotate recovered rays back to 3D and compare positions with Embree witnesses.
"""
from pathlib import Path
import argparse,struct,json,gzip,hashlib
import numpy as np

here=Path(__file__).resolve().parent
def sha(b):return hashlib.sha256(b).hexdigest()
def load_cameras(path):
    result={}
    for line in path.read_text().splitlines():
        label,*nums=line.split()
        v=np.asarray(nums,dtype='float64')
        assert len(v)==19 and np.all(np.isfinite(v))
        w,h=map(int,v[:2])
        result[label]=[w,h,v[2:5].tolist(),v[5:14].tolist(),v[14:18].tolist()]
    return result
def witness_error(camera,step,rows,depth):
    width,height,eye,R,lens=camera
    w,h=(width+step-1)//step,(height+step-1)//step
    f,cx,cy,k=lens
    i=rows[:,0].astype(int)
    mm=depth.ravel()[i]
    assert np.array_equal(mm,rows[:,1])
    a=((i%w+.5)*width/w-cx)/f
    b=((i//w+.5)*height/h-cy)/f
    # Fixed-point inversion is independent of the Newton solve in the renderer.
    factor=np.ones_like(a)
    d=k*(a**2+b**2)
    for _ in range(50):factor=1/(1+d*factor**2)
    assert np.max(np.abs(factor*(1+d*factor**2)-1))<1e-8
    rays=np.column_stack([a*factor,b*factor,np.ones_like(a)]) @ np.array(R).reshape(3,3)
    rays/=np.linalg.norm(rays,axis=1,keepdims=True)
    pos=np.array(eye)+rays*(mm[:,None]/1000)
    errors=np.linalg.norm((pos-rows[:,2:])[mm>0],axis=1)
    assert errors.max()<.00053,errors.max()
    return float(errors.max())
def unpack(content):
    raw=gzip.decompress(content)
    magic,w,h,n,m=struct.unpack_from('<4s4H',raw)
    assert magic==b'SHS1' and len(raw)==12+w*h+2*n*m
    parts=np.frombuffer(raw[12:12+2*n*m],dtype='u1').reshape(2,m,n)
    a=parts[0].astype('i4')+256*parts[1].astype('i4')
    u=(a>>1)^-(a&1)
    arr=u.cumsum(0).cumsum(1).astype('<u2')
    return arr,np.frombuffer(raw[12+2*n*m:],dtype='u1').reshape(h,w)
def pack(depth,edges):
    h,w=edges.shape
    m,n=depth.shape
    a=depth.astype('i4')
    a[1:]-=a[:-1].copy()
    a[:,1:]-=a[:,:-1].copy()
    a=a.astype('<i2').astype('i4')
    u=(a<<1)^(a>>15)
    content=struct.pack('<4s4H',b'SHS1',w,h,n,m)+(u&255).astype('u1').tobytes()+(u>>8).astype('u1').tobytes()+edges.tobytes()
    payload=gzip.compress(content,compresslevel=7,mtime=0)
    b,c=unpack(payload)
    assert np.array_equal(b,depth) and np.array_equal(c,edges)
    return payload
def main(args,camera=None):
    if camera is None:
        camera=load_cameras(here/'cameras.txt')
        assert len(camera)==13
    manifest={}
    checks={}
    folder=args.source
    args.out.mkdir(exist_ok=True,parents=True)
    count=valid=size=0
    for key,lens in camera.items():
        w,h=lens[:2]
        depth=np.fromfile(folder/(key+'.depth'),'<u2').reshape((h+1)//2,(w+1)//2)
        edges=np.fromfile(folder/(key+'.edges'),'u1').reshape(h,w)
        assert np.array_equal(np.unique(edges),[0,84,156,255])
        payload=pack(depth,edges)
        checks[key]=rows=np.loadtxt(folder/(key+'.witness')).tolist()
        assert len(rows)==96
        error=witness_error(lens,2,np.array(rows),depth)
        path=args.out/(key+'-surface.bin')
        tmp=path.with_suffix('.pending')
        tmp.write_bytes(payload);tmp.replace(path)
        manifest[key]=dict(camera=lens,file=path.name,sha=sha(payload),depth=sha(depth.tobytes()),edges=sha(edges.tobytes()),
                           rays=depth.size,valid=int(np.count_nonzero(depth)),marks=int(np.count_nonzero(edges)),
                           checked=len(rows),maxMetres=error)
        count+=depth.size;valid+=manifest[key]['valid'];size+=len(payload)
        print(key,len(payload),round(error*1000,5),'mm',flush=True)
        checks[key]=[[int(s[0]),int(s[1]),*s[2:]] for s in rows]
    dest=args.out.parent
    (dest/'edges.json').write_text(json.dumps(manifest,indent=1)+'\n')
    (dest/'witness.json').write_text(json.dumps(checks,separators=(',',':'))+'\n')
    print(count,valid,size,max(t['maxMetres']for t in manifest.values()))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source',type=Path,default=here/'raw')
    p.add_argument('--out',type=Path,default=here/'assets')
    main(p.parse_args())
