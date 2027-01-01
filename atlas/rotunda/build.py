"""Package the registered images for the tour site or as a single offline study."""
from pathlib import Path
from PIL import Image
import base64,hashlib,json,gzip,html,sys,os,argparse,io,re,shutil

here=Path(__file__).resolve().parent
def b64(data):
    return base64.b64encode(data).decode()
def dig(data):
    return hashlib.sha256(data).hexdigest()
def parse(path):
    return json.loads(path.read_text(encoding='utf8'))
def safe(data):
    return json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(',',':')).replace('<','\\u003c')
def update(path,data):
    if path.is_file()and path.read_bytes()==data:return
    tmp=path.with_suffix(path.suffix+'.pending')
    tmp.write_bytes(data)
    tmp.replace(path)
def build(tour,target,local=False):
    out=target.parent/'rotunda'
    target.parent.mkdir(exist_ok=True,parents=True)
    if not local:out.mkdir(exist_ok=True)
    origin=here/'assets'
    stored=tour/'dist/rotunda'
    def read(file):
        src=origin/file
        return (src if src.exists()else stored/file).read_bytes()
    refs=parse(origin/'assets.json' if (origin/'assets.json').exists()else here/'assets.json')
    compressed=(here/'features.bin').read_bytes()
    data=json.loads(gzip.decompress(compressed))
    analysis=data['summary']
    assert len(data['photos'])==len(refs)==13 and data['version']==1
    assert analysis['pairs']==len(data['points'])==1986 and analysis==parse(here/'analysis.json')
    assert sum(len(rec['matches'])for rec in data['photos'].values())==6789
    assets={}
    config=dict(keys=list(data['photos']),images={},thumbs={},rt={},standalone=local,counts=analysis['pairs'])
    # Prefer a photographed bay near the middle of the available run, or
    # the doorway where the jamb and lintel are clear in this photograph.
    preferred={'onion13':2,'onion17':18,'onion18':11,'onion19':18,'onion20':14,
        'onion21':13,'onion22':11,'onion23':8,'fac31':18,'onion9':12,'onion12':5}
    arches=parse(here.parent/'drum/images.json')
    config['bays']={}
    assert set(preferred)==(set(data['photos'])&{r['camera']for a in arches.values()for r in a})
    for camera,bay in preferred.items():
        detail=next(j for j,rec in enumerate(arches[str(bay-1)],1)if rec['camera']==camera)
        config['bays'][camera]=[bay,detail]
    def emit(file,content):
        if not re.fullmatch(r'[a-z0-9_-]+\.(webp|jpg|bin)',file):raise ValueError(file)
        if local:
            assets[file]=f'<script type="application/octet-stream" id="image-{file}">{b64(content)}</script>'
        else:
            update(out/file,content)
        return file
    config['features']=emit('features.bin',compressed)
    config['credits']=emit('sources.bin',gzip.compress((here.parent/'CREDITS.txt').read_bytes(),mtime=0))
    rt=parse(here/'rt.json') if (here/'rt.json').exists()else{}
    assert set(rt)<=set(data['photos'])
    surfaces=parse(here/'edges.json')
    assert set(surfaces)==set(data['photos'])
    config['surface']={}
    poses={p[0]:dict(p[4],id=p[0],mood=p[1])for p in parse(here/'rt-cameras.json')}
    assert set(poses)==set(data['photos'])
    if rt:worker=dig(gzip.decompress((tour/'dist/data/rt/worker.bin').read_bytes()))
    for key,photo in data['photos'].items():
        assert key.isalnum()and photo['photo'][0]==key
        sizes=tuple(photo['size'])
        for ext in ('.jpg','.webp'):
            name=key+ext
            raw=read(name)
            assert dig(raw)==refs[key][name]
            if ext=='.jpg':assert photo['sha']==dig(raw)
            with Image.open(io.BytesIO(raw))as im:
                assert im.size==sizes
                if ext=='.jpg':
                    im.thumbnail((320,275),Image.Resampling.LANCZOS)
                    buf=io.BytesIO()
                    im.save(buf,'WEBP',quality=80,method=4)
                    config['thumbs'][key]='data:image/webp;base64,'+b64(buf.getvalue())
            emit(name,raw)
        control=surfaces[key]
        name=key+'-surface.bin'
        assert control['file']==name and tuple(control['camera'][:2])==sizes
        grid=read(name)
        assert dig(grid)==control['sha'] and control['checked']==96 and control['maxMetres']<.00053
        assert control['rays']==control['valid']==((sizes[0]+1)//2)*((sizes[1]+1)//2)
        raw=gzip.decompress(grid)
        assert raw[:4]==b'SHS1' and len(raw)==12+sizes[0]*sizes[1]+2*control['rays']
        assert dig(raw[12+2*control['rays']:])==control['edges']
        emit(name,grid)
        config['surface'][key]=dict(camera=control['camera'],file=name,count=control['rays'])
        if key in rt:
            record=rt[key]
            assert record['script']==worker and record['id']==key and record['mode']=='study'
            assert record['camera']==poses[key] and record['result']['phase']=='complete'
            assert record['result']['frames']==record['level']['count']==24
            assert record['margin']>.5 and record['maxError']<1e-6
            assert 100000<record['result']['faces']<=record['level']['budget']
            assert tuple(record['outputDimensions'])==sizes
            name=key+'-rt.webp'
            image=read(name)
            assert record['output']==dig(image)
            with Image.open(io.BytesIO(image))as im:assert im.size==sizes
            emit(name,image)
            config['rt'][key]=dict(passes=record['result']['frames'],faces=record['result']['faces'])
        config['images'][key]=dict(size=sizes,photo=photo['photo'])
    config['notices']=(parse(tour/'dist/data/rt/notices.json')['text'] if rt else '')
    config['licences']=parse(tour/'src/licenses.json')
    config['licences']={k:v for k,v in config['licences'].items()if k in ('DM Sans','Libre Caslon Display')}
    brand=re.search(r'<button class="brand".*?(<svg .*?</svg>)',(tour/'src/index.html').read_text(),re.S)[1]
    tourlink='https://shmuel310.github.io/Holy-Sepulchre/' if local else './'
    labels={'mark':brand,'media':'\n'.join(assets.values()),'kind':'standalone' if local else 'hosted',
            'tour':tourlink,'atlas':'coverage-map.html' if local else 'atlas.html',
            'config':safe(config),'css':(here/'registration.css').read_text(),
            'main':(here/'surface.js').read_text()+'\n'+(here/'registration.js').read_text(),'icons':(here.parent/'icons.js').read_text()}
    for key in ['display','sans']:labels[key]=b64((tour/'dist/data'/(key+'.woff2')).read_bytes())
    source=(here/'layout.html').read_text()
    for key in ['main','icons','config']:assert '</script'not in labels[key].lower()
    page=re.sub(r'\{\{(\w+)\}\}',lambda m:labels[m[1]],source)
    assert '{{'not in page[:650]
    update(target,page.encode())
    print(target.name,len(page.encode()),'bytes',len(rt),'ThreeRT views',dig(page.encode()))
if __name__=='__main__':
    arg=argparse.ArgumentParser(description=__doc__)
    arg.add_argument('--tour',type=Path,required=True)
    arg.add_argument('--out',type=Path,required=True)
    arg.add_argument('--standalone',action='store_true')
    a=arg.parse_args()
    build(a.tour,a.out,a.standalone)
