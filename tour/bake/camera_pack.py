"""Generate a portable camera and subtitle set for an existing church.glb.

Run node bake/transfer.mjs OUTPUT first. Read the original archive and
check its static cameras, its original tracks and all reused media.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import struct
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

import tour_sequence

directory = Path(__file__).resolve().parent
base_glb = 'caf1bc65d8ea85a6972c6d94dd9c907f01cc4ba723686b0e8fc7049b5d006652'


def verify(archive, root):
    def original(name):
        return archive.read('Holy-Sepulchre/'+name)
    old = json.loads(original('visits.json'))
    places,tours,paths = tour_sequence.load(root)
    assert len(places)==135 and len(tours)==16 and len(paths)==181
    unchanged = json.loads(original('paths.json'))['tracks']
    assert len(unchanged)==153
    for r in unchanged:
        assert paths[frozenset([r['from'],r['to']])]==r
    with archive.open('Holy-Sepulchre/church.glb') as f:
        header=f.read(20)
        magic,version,size,length,kind=struct.unpack('<4sIII4s',header)
        assert (magic,version,kind)==(b'glTF',2,b'JSON')
        data=f.read(length)
        h=hashlib.sha256(header+data)
        while chunk:=f.read(4194304):
            h.update(chunk)
        assert h.hexdigest()==base_glb
    gltf=json.loads(data)
    nodes={n['extras']['visit']:n for n in gltf['nodes'] if 'camera' in n}
    assert nodes.keys()==places.keys()
    for v in [old['opening'],*old['views']]:
        new=places[v['id']]
        for key in ('eye','look','quaternion','fovY','seated','audio'):
            assert new.get(key)==v.get(key),(v['id'],key)
        n=nodes[v['id']]
        assert math.dist(n['translation'],new['eye'])<1e-6
        assert math.dist(n['rotation'],new['quaternion'])<1e-6
        camera=gltf['cameras'][n['camera']]['perspective']
        assert abs(camera['yfov']-math.radians(new['fovY']))<1e-7
        if 'audio' in v:
            assert original(v['audio'])==(root/v['audio']).read_bytes()
    print('Original mesh, 135 cameras, 153 paths and 33 recordings checked')


def export(root, archive, target):
    tour_sequence.check(root)
    files={}
    places,tours,paths=tour_sequence.load(root)
    with ZipFile(archive) as model:
        verify(model,root)
        for name in ('DM Sans OFL.txt','Libre Caslon Display OFL.txt'):
            files[name]=model.read('Holy-Sepulchre/'+name)
    for name in ('CREDITS.html','quarter.json','licenses.json','visits.json','paths.json','sans.woff2','display.woff2'):
        files[name]=(root/name).read_bytes()
    for name in ('prepare_blender.py','tour_sequence.py'):
        files[name]=(directory/name).read_bytes()
    for v in places.values():
        if 'audio' in v:
            files[v['audio']]=(root/v['audio']).read_bytes()
    rows=[]
    for key,tour in tours.items():
        timeline=tour_sequence.plan(root,tour['stops'])
        sub=tour_sequence.srt(timeline)
        assert sub==tour_sequence.srt(tour_sequence.plan(root,tour['stops'],True))
        files['subtitles/'+key+'.srt']=sub.encode()
        minutes,secs=divmod(round(timeline['last']/24),60)
        recordings=sum(bool(v.get('audio')) for _,_,v in timeline['stops'])
        rows.append(f"| {tour['title']} | `{key}` | {len(tour['stops'])} | {minutes}:{secs:02d} | {recordings} | {len(timeline['captions'])} | {len(timeline['cuts'])} |")
    table='\n'.join(rows)
    files['README.md']=f"""# Church of the Holy Sepulchre · Guided cameras

Use these 16 tours alongside the original **church.glb** in the fifth-edition
**church-model.zip**. Extract this folder separately, beside the extracted
Holy-Sepulchre folder. Keep the original model and credits together.
The model's SHA-256 digest is `{base_glb}`.

From inside **Guided-cameras**, try the following commands. The first
checks every route and subtitle at both eye heights. The second uses
Blender to make a new guided scene with cameras, sound and captions.

```sh
python tour_sequence.py
blender --background --factory-startup --python-exit-code 1 --python prepare_blender.py -- --file ../Holy-Sepulchre/church.glb --tour guide --save introduction.blend
```

Use any ID below with `--tour`. Include `--seated` for a lower eye.
Choose an unused output filename for each film. Open your .blend file
and play the timeline. The sequence runs at 24 fps. Keep this folder in
place for linked media. Each SRT file uses the matching tour's timing.
Some stops have timed captions only. Recorded stops use synthetic speech.
Seconds in this table are rounded. The last frame in the scene is exact.

| Tour | ID | Stops | Time | Voice clips | Captions | Cuts |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
{table}

The visits file retains every original standing and seated camera.
Paths include **161 walks and 20 flights**, five of which meet the ground.
Each walk and landing includes a second track for the lower eye. Aerial
views stay fixed. The two gallery cuts and three excavation cuts avoid
inventing a passage through sealed or unverified spaces. The paths
describe movement through a reconstruction. They provide no assurance
of physical access or clearance on site.

Distances use the existing local metric frame. The model contains estimates
and several historical phases. See CREDITS.html and the original model
documentation for survey limitations and rights. Keep the acknowledgements,
font licences and all source credits with derived work.
""".encode()
    files['SHA256SUMS']=''.join(hashlib.sha256(b).hexdigest()+'  '+n+'\n' for n,b in sorted(files.items())).encode()
    with ZipFile(target,'x') as pack:
        for n,data in sorted(files.items()):
            info=ZipInfo('Guided-cameras/'+n,(2027,1,1,0,0,0))
            info.external_attr=0o100644<<16
            pack.writestr(info,data,compress_type=ZIP_DEFLATED,compresslevel=8)
    with ZipFile(target) as pack:
        assert not pack.testzip() and len(pack.namelist())==len(files)
        for name,data in files.items():
            assert pack.read('Guided-cameras/'+name)==data
    print(target,len(files),'verified members,',target.stat().st_size,'bytes')


if __name__=='__main__':
    if not __debug__:
        raise SystemExit('Run with Python assertions enabled')
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('metadata',type=Path)
    parser.add_argument('model_archive',type=Path)
    parser.add_argument('output_zip',type=Path)
    args=parser.parse_args()
    export(args.metadata,args.model_archive,args.output_zip)
