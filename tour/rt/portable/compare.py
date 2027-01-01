#!/usr/bin/env python3
"""Compare local CPU and GPU renders with matched cameras, materials and sample counts."""
from pathlib import Path
from hashlib import sha256
from PIL import Image,ImageChops,ImageStat
import argparse,json,math

def read(folder):
    record=folder/'report.json'if folder.is_dir()else folder
    meta=json.loads(record.read_text())
    src=folder/'plate.png'if folder.is_dir()else record.with_suffix('.png')
    if sha256(src.read_bytes()).hexdigest()!=meta['outputHash']:
        raise ValueError(f'Unexpected image bytes in {folder}')
    if meta['result']['phase']!='complete':
        raise ValueError(f'Unfinished image in {folder}')
    with Image.open(src)as image:
        if list(image.size)!=meta['dimensions']:
            raise ValueError('Unexpected image size')
        return meta,image.convert('RGB')

def compare(cpu,gpu):
    a,x=read(cpu)
    b,y=read(gpu)
    if a['mode']!='cpu-match'or b['mode']!='preview':
        raise ValueError('Use cpu-match then preview')
    for key in ('id','dimensions','camera'):
        if a[key]!=b[key]:raise ValueError(f'Different {key}')
    settings=dict(a['level'])
    settings.pop('mode',None)
    if settings.get('architecture') and settings.get('strips') and settings.get('tilePixels')==1250000:
        # The CPU frame uses a tiled allocator even for a single band.
        if a['result']['bands']!=1:raise ValueError('Unexpected CPU band count')
        del settings['strips'],settings['tilePixels']
    if settings!=b['level']:
        raise ValueError('Rendering options differ')
    for key in ('frames','faces','depth'):
        if a['result'][key]!=b['result'][key]:raise ValueError(f'Different {key}')
    dif=ImageChops.difference(x,y)
    stat=ImageStat.Stat(dif)
    hist=dif.histogram()
    bins=[sum(hist[k::256])for k in range(256)]
    levels={str(q):next(k for k in range(256)if sum(bins[:k+1])>=sum(bins)*q/100)
            for q in (50,90,95,99,99.9,99.99)}
    mae=sum(stat.mean)/3
    rmse=math.sqrt(sum(v*v for v in stat.rms)/3)
    return dict(id=a['id'],dimensions=a['dimensions'],passes=a['result']['frames'],
                triangles=a['result']['faces'],mean_absolute=mae,rms=rmse,
                psnr_db=20*math.log10(255/rmse)if rmse>0 else None,
                percentiles=levels,maximum=max(v[1]for v in stat.extrema),
                units='8-bit RGB levels, per channel',cpu=a['script'],gpu=b['script'],
                cpu_png=a['outputHash'],gpu_png=b['outputHash'])

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cpu',type=Path,nargs='?')
    parser.add_argument('gpu',type=Path,nargs='?')
    parser.add_argument('--reference',action='store_true',help='Recompute the saved courtyard result')
    parser.add_argument('--reflected',action='store_true',help='Compare the second bounce references')
    args=parser.parse_args()
    if args.reflected and not args.reference:parser.error('Use --reflected with --reference')
    if args.reference:
        if args.cpu or args.gpu:parser.error('Use --reference by itself')
        ref=Path(__file__).resolve().parents[1]
        ref=(ref/'reflected'if args.reflected else ref)/'results'
        result=compare(ref/'matchCourtCpu.json',ref/'matchCourtGpu.json')
        expected=json.loads((ref/'processor-courtyard.json').read_text())
        for k,v in result.items():
            if isinstance(v,float)and math.isclose(v,expected[k],rel_tol=1e-10):continue
            if v!=expected[k]:raise ValueError(f'Reference mismatch in {k}')
    else:
        if not args.cpu or not args.gpu:parser.error('Supply two rendering folders or use --reference')
        result=compare(args.cpu,args.gpu)
    print(json.dumps(result,indent=2))
