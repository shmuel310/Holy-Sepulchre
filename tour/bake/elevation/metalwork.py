"""July 2018 model guides in shrine coordinates.

Depth and thickness are estimates. Source JPEG must be the CC0 original
from the fac43 entry. A full-resolution texture cut from it is sufficient
for the viewer and GLB export. The marks are in an intermediate crop of
that photograph. The three projected curves guide the scrolls and ledge.
"""
from pathlib import Path
from hashlib import sha256
from io import BytesIO
import json
import argparse
import numpy as np
from PIL import Image
from frames import cal, project, values, output

here = Path(__file__).resolve().parent
key = 'fac43'
camera = cal[key]
crop = [890, 1740, 4210, 1910]
scales = [4210/1135, 1910/515]
# Each row is [u, v, assumed depth in millimetres].
glass = [[97,194,167], [243,108,209], [405,57,241],
         [643,56,253], [803,117,235], [935,182,209]]
candles = [[171,146,102], [319,91,147], [471,59,183],
           [571,55,180], [733,92,159], [873,144,141]]
metal = [[315,441,171], [358,435,185], [404,434,201], [450,433,215],
         [507,426,226], [567,431,223], [613,434,210],
         [661,436,187], [712,438,171]]
mounts = [[327,244,171], [365,239,185], [408,235,201], [454,232,215],
          [515,229,226], [570,233,223], [613,234,210],
          [660,237,187], [702,243,171]]
arch = [[47,352,39], [144,278,62], [243,222,92], [347,184,116],
        [438,165,130], [526,159,142], [621,164,146], [717,181,142],
        [806,214,128], [903,272,102], [1001,353,78]]
pelmet = [[308,259,71], [400,240,100], [476,228,117],
          [519,228,121], [588,230,116], [659,240,100], [741,259,72]]


def reconstruct(row):
    u, v, z = row
    f, cx, cy, k = camera['params']
    p = (np.array(crop[:2]) + np.array([u,v])*scales - [cx,cy])/f
    m = p
    for _ in range(12):
        m = p / (1+k*np.dot(m,m))
    d = np.array([*m,1.]) @ np.array(camera['R'])
    eye = np.array(camera['centre'])
    q = eye + d*((z*.001-eye[2])/d[2])
    assert np.linalg.norm((project(key, q)-crop[:2])/scales - [u,v]) < 1e-6
    return values(q)


def prepare(args):
    source = json.loads((here/'sources.json').read_text())[key]
    info = {k: [reconstruct(p) for p in rows] for k, rows in
            dict(glass=glass, candles=candles, metal=metal, mounts=mounts,
                 arch=arch, pelmet=pelmet).items()}
    assert len(info['mounts']) == len(info['metal']) == 9
    path = here/'metalwork.json'
    if args.photos:
        file = next(p for p in [args.photos/'study/high/fac43.jpg', args.photos/'fac43.jpg',
                               args.photos/source['title']] if p.is_file() and
                    sha256(p.read_bytes()).hexdigest() == source['original'])
        with Image.open(file) as im:
            assert im.size == (6000,4000)
            x, y, w, h = crop
            picture = im.crop((x, y, x+w, y+h)).convert('RGB')
            out = BytesIO()
            picture.save(out, format='WEBP', quality=97, method=6, exact=True)
            data = out.getvalue()
            texture = args.out/'metalwork.webp'
            if args.check:
                assert texture.read_bytes() == data
            else:
                texture.write_bytes(data)
        checksum = sha256(data).hexdigest()
    else:
        checksum = json.loads(path.read_text())['sha']
    info.update(key=key, crop=crop, sha=checksum, R=camera['R'],
                eye=camera['centre'], params=camera['params'])
    data = (json.dumps(info, indent=1)+'\n').encode()
    output(path.name, data, args.check)
    print('Guides', len(metal), len(glass), len(candles), checksum)
    print('Upper band (mm)', np.rint(np.array(info['arch'])*1000).astype(int).tolist())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path)
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    assert not args.photos or args.out
    prepare(args)
