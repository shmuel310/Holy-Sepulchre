"""Build lens-aligned model depths, outlines and fine-mesh colour views."""
from pathlib import Path
import hashlib,json,sys
import numpy as np
from PIL import Image
from optics import records,read
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base.parents[2]/'atlas/rotunda'))
from geometry import load_cameras,witness_error,pack,unpack

def sha(b):return hashlib.sha256(b).hexdigest()
def install(p,data):
    tmp=p.with_suffix(p.suffix+'.pending')
    tmp.write_bytes(data)
    tmp.replace(p)

def form(source,dest,skip=False):
    dest.mkdir(exist_ok=True,parents=True)
    lenses=load_cameras(source.parent/'cameras.txt')
    assert (source.parent/'cameras.txt').read_text()==''.join(s+'\n'for s in records())
    manifest={}
    samples=valid=0
    total=maxerror=0
    for name in read('rt-radial.json'):
        key=name.lower()
        camera=lenses[key]
        w,h=camera[:2]
        z=np.fromfile(source/(key+'.depth'),'<u2').reshape((h+1)//2,(w+1)//2)
        lines=np.fromfile(source/(key+'.edges'),'u1').reshape((h,w))
        assert set(np.unique(lines))=={0,84,156,255}
        rows=np.loadtxt(source/(key+'.witness'))
        assert rows.shape==(96,5)
        error=witness_error(camera,2,rows,z)
        blob=pack(z,lines)
        a,b=unpack(blob)
        assert np.array_equal(a,z) and np.array_equal(b,lines)
        item=dict(size=[w,h],grid=list(z.shape[::-1]),count=int(z.size),valid=int((z>0).sum()),depthSha=sha(z.tobytes()),
            edgesSha=sha(lines.tobytes()),edgePixels=int((lines>0).sum()),packetSha=sha(blob),bytes=len(blob),
            witnessError=error,witness=[[int(s[0]),int(s[1]),*s[2:]] for s in rows])
        maxerror=max(maxerror,error)
        install(dest/(name+'.bin'),blob)
        if not skip:
            path=source/(key+'.webp')
            webp=path.read_bytes()
            with Image.open(path)as im:
                assert im.size==(w,h) and im.format=='WEBP'
                im.verify()
            item.update(renderBytes=len(webp),renderSha=sha(webp))
            total+=len(webp)
            install(dest/(name+'.webp'),webp)
        manifest[name]=item
        samples+=z.size;valid+=item['valid'];total+=len(blob)
        print(name,item['valid'],len(blob),round(1000*error,5),'mm')
    index=dict(vertices=13209333,triangles=16110299,samples=samples,valid=valid,views=manifest,maxError=maxerror)
    install(dest/'grid.json',(json.dumps(index,separators=(',',':'),allow_nan=False)+'\n').encode())
    print(samples,'samples',valid,'valid',total,'bytes',maxerror)
if __name__=='__main__':
    import argparse
    cmd=argparse.ArgumentParser(description=__doc__)
    cmd.add_argument('source',type=Path)
    cmd.add_argument('dest',type=Path)
    cmd.add_argument('--depth-only',action='store_true')
    a=cmd.parse_args()
    form(a.source,a.dest,a.depth_only)
