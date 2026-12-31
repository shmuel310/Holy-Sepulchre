"""Validate a matching pair of captures from proof5.py and render.mjs.
Read only the named input folders. A new folder contains the encoded WebPs,
a record for comparison and the camera, worker and image checksums.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
from PIL import Image, ImageStat

here=Path(__file__).resolve().parent
project=here.parents[1]
def read(p):
    return json.loads(p.read_text(encoding='utf-8'))
def digest(data):
    return hashlib.sha256(data).hexdigest()
def require(test,message):
    if not test:raise ValueError(message)
def render(img,quality):
    buffer=io.BytesIO()
    img.convert('RGB').save(buffer,'WEBP',quality=quality,method=5)
    data=buffer.getvalue()
    with Image.open(io.BytesIO(data)) as check:
        require(check.size==img.size,'Image dimensions changed')
        require(min(ImageStat.Stat(check.convert('RGB')).stddev)>7,'Suspect empty image')
    return data

def collect(record,motion,rt):
    key,mood,title,note,spec=record
    pair=read(motion/(key+'.json'))
    job=read(rt/'report.json')
    require(job['mode']=='plate' and job['id']==key,'Wrong capture')
    require(job['dimensions']==[1440,960],'Wrong capture dimensions')
    source=read(project/'rt/rendered-views.json')
    old=next(v for v in source if v['id']==key)
    require(job['script']==old['worker'],'Different renderer revision')
    for camera in [job['camera'],pair['spec']]:
        for k,v in dict(spec,id=key,mood=mood).items():
            require(camera.get(k,False if k=='cleared'else None)==v,'Different camera parameter '+k)
    require(job['result']['phase']=='complete' and job['result']['frames']==job['level']['count']==32,'Incomplete render')
    for k,v in job['level'].items():
        require(old['settings'][k]==v,'Unexpected rendering option '+k)
    require(pair['count']>0 and 0<job['result']['faces']<=400000,'Unexpected geometry count')
    png=rt/'plate.png'
    require(job['outputHash']==digest(png.read_bytes()),'ThreeRT image checksum changed')
    with Image.open(motion/(key+'.png')) as a,Image.open(png) as b:
        require(a.size==b.size==(1440,960),'Pair dimensions')
        images={
            key+'-tour.webp':render(a,92),key+'-rt.webp':render(b,94),
            key+'-thumb.webp':render(b.resize((318,212),Image.Resampling.LANCZOS),87)}
    hashes={n:digest(b) for n,b in images.items()}
    require(len(set(hashes.values()))==3,'Repeated image')
    metadata=dict(id=key,motionTriangles=pair['count'],worker=job['script'],settings=job['level'],
                  camera=job['camera'],render=job['result'],assets=hashes)
    for name,h in hashes.items():
        print(name,'matches release' if h==old['assets'][name] else 'different encoding or pixels',h)
    return images,metadata

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('input',type=Path,help='Parent of motion/ and the folders named after the camera IDs')
    cli.add_argument('output',type=Path,help='New folder to write')
    rows=read(project/'src/proofs.json')
    cli.add_argument('--id',choices=[r[0] for r in rows],help='Check only this pair')
    opt=cli.parse_args()
    out=opt.output
    if out.exists():cli.error('Choose a new output folder')
    images={}
    log=[]
    for row in rows:
        if opt.id and row[0]!=opt.id:continue
        files,m=collect(row,opt.input/'motion',opt.input/row[0])
        images.update(files)
        log.append(m)
    out.mkdir(parents=True)
    for name,data in images.items():(out/name).write_bytes(data)
    (out/'rendered-views.json').write_text(json.dumps(log,indent=2)+'\n',encoding='utf-8')
    print('Checked',len(log),'pairs')
if __name__=='__main__':main()
