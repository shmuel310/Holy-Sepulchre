"""Reproduce the entrance views with the same distortion used for the study.
The 2018 check frame is independent of the reconstruction camera network.
"""
import argparse,csv,hashlib,json,sys
from pathlib import Path
import numpy as np
from PIL import Image

here=Path(__file__).resolve().parent
root=here.parents[2]
archive=root/'studies/entrances'
sys.path.insert(0,str(root/'atlas/rotunda'))
import render_cameras,geometry

titles={'front165':'Twin portals','front91':'The 2018 check','front191':'From the steps',
        'gate27':'The sealed entrance','front58':'Upper windows'}
sha=lambda b:hashlib.sha256(b).hexdigest()
def read(p):return json.loads(p.read_text())
def save(p,b,check=False):
    if check:
        assert p.read_bytes()==b,p
        return
    p.parent.mkdir(parents=True,exist_ok=True)
    t=p.with_suffix(p.suffix+'.partial')
    t.write_bytes(b)
    t.replace(p)
def dump(p,data,check):
    save(p,(json.dumps(data,ensure_ascii=False,indent=1)+'\n').encode(),check)
def photos():
    with (archive/'portico/sources.tsv').open()as f:
        rows={row['key']:row for row in csv.DictReader(f,delimiter='\t')}
    info=read(archive/'portico/metadata.json')
    external=read(archive/'photo/front91.json')
    assert 'front91' not in rows and 'front91' not in info['cameras']
    assert info['ref']==info['cameras']['front165']
    for k,name in titles.items():
        d=external if k=='front91' else info['cameras'][k]
        x,y=d['width'],d['height']
        scale=.5 if k=='front165' else 1
        assert x*scale==int(x*scale)and y*scale==int(y*scale)
        w,h=int(x*scale),int(y*scale)
        f,cx,cy,radial=d['params']
        centre=np.array(info['frameOriginInChurch'])+d['centre']
        rot=np.array(d['R'])
        assert np.max(abs(rot@rot.T-np.eye(3)))<1.e-8
        assert abs(np.linalg.det(rot)-1)<1.e-8
        assert centre[2]>24.8
        numbers=[w,h,*centre,*rot.flatten(),scale*f,scale*cx,scale*cy,radial,1.03]
        if k=='front91':
            source=dict(title='Holy Sepulchre (Jerusalem) + Ladder 2018.jpg',href=d['href'],author=d['author'],
                        date=d['date'],licence=d['license'],original=sha((archive/'photo/front91.jpg').read_bytes()))
        else:
            row=rows[k]
            assert [int(row['width']),int(row['height'])]==[x,y]
            source=dict(title=row['filename'],href=row['description URL'],author=row['author'],date=row['date'],
                        licence=row['license URL'],original=row['SHA256'],download=row['matched image URL'])
        assert source['licence'].startswith('https://creativecommons.org/licenses/by-sa/4.0')
        yield k,numbers,dict(name=name,width=w,height=h,sourceWidth=x,sourceHeight=y,**source)
def build(args):
    dest=args.directory
    table=list(photos())
    data=''.join(k+' '+' '.join(format(float(v),'.13g')for v in row)+'\n' for k,row,src in table)
    file=dest/'cameras.txt'
    save(file,data.encode(),args.check)
    output=[];lens={}
    for camera,radial in render_cameras.cameras(file):
        k=camera[0]
        camera[2]='South façade · '+titles[k]
        camera[3]='Entrance camera registration'
        camera[4]['region']=1
        output.append(camera)
        lens[k]=radial
    dump(dest/'rt-cameras.json',output,args.check)
    dump(dest/'rt-radial.json',lens,args.check)
    if args.photos:
        assert args.out
        for key,numbers,src in table:
            original=next((a for a in [archive/'photo'/(key+'.jpg'),args.photos/(key+'.jpg'),
                args.photos/'hi'/(key+'.jpg'),args.photos/'records'/(key+'.jpg')] if a.is_file() and sha(a.read_bytes())==src['original']),None)
            assert original,(key,src)
            image=Image.open(original)
            assert image.size==(src['sourceWidth'],src['sourceHeight'])
            out=args.out/(key+'.jpg')
            if image.size==(src['width'],src['height']):save(out,original.read_bytes(),args.check)
            else:
                assert key=='front165'
                from io import BytesIO
                b=BytesIO()
                image.convert('RGB').resize((src['width'],src['height']),Image.Resampling.LANCZOS).save(
                    b,'JPEG',quality=96,subsampling=0,optimize=True)
                save(out,b.getvalue(),args.check)
            print(key,out.stat().st_size,'bytes',src['author'])
    dump(dest/'sources.json',{k:s for k,n,s in table},args.check)
    if args.source:
        assert args.out and not args.check
        args.out=args.out/'surfaces'
        geometry.main(args,geometry.load_cameras(file))
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--directory',type=Path,default=here)
    ap.add_argument('--check',action='store_true')
    ap.add_argument('--source',type=Path,help='Raw output from geometry.cpp')
    ap.add_argument('--out',type=Path,help='Scratch directory for photographs and surface files')
    ap.add_argument('--photos',type=Path,help='Original Commons JPEGs as listed in sources.json')
    build(ap.parse_args())
