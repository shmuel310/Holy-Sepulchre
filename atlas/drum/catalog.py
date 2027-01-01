"""Publish rectified photograph details and a source manifest for the study.

The camera solution stays fixed. No retouching or colour correction is used.
"""
from pathlib import Path
import json
import hashlib
import argparse
from PIL import Image
import numpy as np
from outlines import picks, rectify, base
from compare import hold
from warp import points, xyz, read, patch
import gate

here=Path(__file__).resolve().parent
def load(name):
    return json.loads((here/(name+'.json')).read_text(encoding='utf8'))
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def bundle(dest):
    dest.mkdir(exist_ok=True,parents=True)
    images={}
    sources=load('originals')
    h=load('relief')['hits']
    extra=load('extra')
    registered=base(h)
    registered.update(base({b:v['matches']for b,v in extra.items()}))
    def save(b,k,path,data,scale,top,z):
        source=sources[k]
        im=Image.fromarray(data[:,:,::-1])
        path=dest/(path+'.webp')
        p=path.with_suffix('.tmp')
        im.save(p,format='WEBP',method=6,quality=87)
        if path.exists() and p.read_bytes()==path.read_bytes():
            p.unlink()
        else:
            p.replace(path)
        images.setdefault(b,[]).append(dict(camera=k,name=path.name,w=im.width,h=im.height,
            top=top,ppm=scale,distance=round(float(z),5),sha=sha(path)))
    for b,k in picks.items():
        for j,n in enumerate((k,hold[b])):
            save(b,n,f'{b}-{j}',rectify(b,n),180,21.55,registered[b])
    for j,k in enumerate(gate.views):
        data=gate.rectify(k)
        save(17,k,'17-'+str(j),data,gate.S,21.84,0)
    for b,names in {4:['onion12','onion27'],12:['onion21','onion22'],
                    0:['onion13'],1:['onion13'],2:['onion13'],5:['onion8'],6:['onion8'],
                    13:['onion20'],18:['onion17'],19:['onion27']}.items():
        for j,k in enumerate(names):
            t,y=points(b,15.90,21.55,150)
            rad=registered.get(b,0)
            data=patch(read(k),xyz(t,y,rad),k)
            save(b,k,f'{b}-{j}',data,150,21.55,rad)
    assert sorted(images)==list(range(20))
    (here/'images.json').write_text(json.dumps(images,indent=1,sort_keys=True)+'\n')
    print(sum(map(len,images.values())), 'rectified images', sum((dest/m['name']).stat().st_size
          for rows in images.values() for m in rows), 'bytes')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=here/'assets')
    bundle(p.parse_args().out)
