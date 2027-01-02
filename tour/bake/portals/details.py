"""Prepare native-resolution inspection crops and compare all marker positions."""
import argparse
from io import BytesIO
from hashlib import sha256
from pathlib import Path
from PIL import Image
import numpy as np
import csv
from cameras import here,archive,read,save,dump
from measure import K,uv,minimize,source

def collect(folder,target,check):
    triangle=read(here/'triangulated.json')
    anchors=read(here/'anchors.json')
    groups={'west':('capitals',[0,1]),'east':('capitals',[2,3]),'ladder':('ladder',list(range(10)))}
    cameras={}
    with (source/'sources.tsv').open() as f:
        rows={row['key']:row for row in csv.DictReader(f,delimiter='\t')}
    lookup={}
    total=0
    for name,(dataset,index) in groups.items():
        fit=triangle[dataset]
        records={}
        prefix='l' if dataset=='ladder'else 'c'
        predicted=[anchors[prefix+str(i)]['xyz']for i in index]
        # One common group per camera for the two lower corners or ten rung ends.
        ref=np.array(fit['points'])[index]
        for key,meta in {**fit['images'],**fit.get('otherDates',{})}.items():
            row=rows[key]
            assert row['terms']=='CC BY-SA 4.0'and key!='front91'
            place=np.array(meta['pixels'])[index]
            reference=uv(K[key],ref)
            model=uv(K[key],np.asarray(predicted))
            err=np.linalg.norm(place-reference,axis=-1)
            assert np.max(abs(err-np.array(meta['errors'])[index]))<.00004
            full=folder/(key+'.jpg')
            data=full.read_bytes()
            assert sha256(data).hexdigest()==row['SHA256']
            image=Image.open(BytesIO(data))
            W,H=image.size
            assert image.size==(K[key]['width'],K[key]['height'])
            pos=np.concatenate([place,reference,model])
            mx,my=(pos.min(axis=0)+pos.max(axis=0))*.5
            width,height=np.ptp(pos,axis=0)
            # Cropping does not rectify or resample the photographs. Use
            # a taller crop around the ladder, retaining the whole ledge.
            if name=='ladder':
                h=min(H,round(max(184,height*1.64)))
                w=min(W,round(max(1.26*h,width*1.5)))
            else:
                w=min(W,round(max(265,width*1.45)))
                h=min(H,round(w*.58))
                my-=h*.04
            x=max(0,min(W-w,round(mx-w*.5)))
            y=max(0,min(H-h,round(my-h*.5)))
            assert np.min(pos-[x,y])>=0 and np.max(pos-[x+w,y+h])<=0
            cropped=image.crop((x,y,x+w,y+h))
            blob=BytesIO()
            cropped.save(blob,'WEBP',quality=94,method=5)
            packet=blob.getvalue()
            filename=name+'-'+key+'.webp'
            save(target/filename,packet,check)
            total+=len(packet)
            cameras[key]=dict(author=row['author'],date=row['date'],file=row['filename'],
                              width=W,height=H,source=row['description URL'],
                              centre=K[key]['centre'])
            records[key]=dict(crop=[x,y,w,h],observation=place.tolist(),
                  fit=reference.tolist(),model=model.tolist(),bytes=len(packet),sha=sha256(packet).hexdigest())
        lookup[name]=records
    dump(here/'details.json',minimize(dict(cameras=cameras,groups=lookup,total=total)),check)
    print('Crops',sum(len(p)for p in lookup.values()),total)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path,help='Study JPEG directory with camera IDs as names')
    parser.add_argument('target',type=Path,help='Output directory for the crops')
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    collect(args.source,args.target,args.check)
