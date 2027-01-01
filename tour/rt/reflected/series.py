"""Measure two matched CPU render sets, with the scene and camera held fixed.

Run from tour/ after rendering into the folders listed in the README.
Requires Python 3, Pillow and numpy.
"""
from pathlib import Path
import argparse,hashlib,json,sys
import numpy as np
from PIL import Image

here=Path(__file__).resolve().parent
tour=here.parents[1]

def read(path):
    v=json.loads((path/'report.json').read_text())
    file=path/'plate.png'
    if v['outputHash']!=hashlib.sha256(file.read_bytes()).hexdigest():
        raise ValueError('Image mismatch for '+str(path))
    if v['result']['phase']!='complete'or v['mode']!='cpu-match':
        raise ValueError('Expected a finished cpu-match frame')
    with Image.open(file)as im:
        if list(im.size)!=v['dimensions']or im.size!=(450,300):
            raise ValueError('Use the matching 450 × 300 test lens')
        rgb=np.asarray(im.convert('RGB'),dtype=np.int16)
    return v,rgb

def measure(where):
    reference=json.loads((tour/'src'/'proofs.json').read_text())
    rows=[]
    for key,mood,title,note,geometry in reference:
        a,x=read(where/('check-'+key+'-standard'))
        b,y=read(where/('check-'+key+'-indirect'))
        if any(a[k]!=b[k]for k in ('id','dimensions','camera','result','script')):
            raise ValueError('Changed camera, number of surfaces or renderer')
        if a['id']!=key or a['camera']['mood']!=mood or a['camera']['adjust']!=0 or any(
                a['camera'][k]!=geometry[k] for k in ('eye','quat','fov')):
            raise ValueError('Camera does not match '+key)
        if a['level'].get('reflected')or b['level']!=dict(a['level'],reflected=True):
            raise ValueError('Use both light settings and identical quality')
        if b['portable']!=hashlib.sha256((tour/'dist/data/rt/reflected.bin').read_bytes()).hexdigest():
            raise ValueError('Rebuild the processor module')
        if a['result']['frames']!=10 or a['result']['faces']>400000:
            raise ValueError('Use --passes 10')
        delta=y-x
        movement=np.max(np.abs(delta),axis=2)
        if not movement.any()or np.mean(movement>100)>.01:
            raise ValueError('Inspect reflected image for '+key)
        rows.append(dict(id=key,triangles=a['result']['faces'],
            meanDelta=round(float(delta.mean()),5),
            meanAbsolute=round(float(np.abs(delta).mean()),5),
            pixelsOver4=int(np.sum(movement>4)),
            p99=int(np.percentile(movement,99,method='higher')),
            maxChannel=int(movement.max()),standard=a['outputHash'],reflected=b['outputHash']))
        print(key,a['result']['faces'],rows[-1]['meanAbsolute'],rows[-1]['p99'],rows[-1]['pixelsOver4'],file=sys.stderr)
    return dict(passes=10,dimensions=[450,300],mode='cpu-match',
                units='8-bit RGB levels. Means use all channels. Other statistics use the largest absolute channel change per pixel.',rows=rows)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('parent',type=Path)
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    output=measure(args.parent)
    if args.check:
        if output!=json.loads((here/'results'/'comparisons.json').read_text()):
            raise ValueError('Different series')
        print('Nine matched pairs verified')
    else:
        print(json.dumps(output,indent=2))
