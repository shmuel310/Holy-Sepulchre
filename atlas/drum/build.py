"""Build the Rotunda drum study as a portable single file or a hosted study."""
from pathlib import Path
import base64,gzip,hashlib,json,re,io,argparse
import numpy as np
from PIL import Image

here=Path(__file__).resolve().parent
def read(path):
    return json.loads(path.read_text(encoding='utf8'))
def digest(b):
    return hashlib.sha256(b).hexdigest()
def b64(b):
    return base64.b64encode(b).decode()
def write(path,content):
    if path.exists() and path.read_bytes()==content:return
    path.parent.mkdir(exist_ok=True,parents=True)
    tmp=path.with_suffix('.pending')
    tmp.write_bytes(content)
    tmp.replace(path)
def safe(obj):
    return json.dumps(obj,ensure_ascii=False,allow_nan=False,separators=(',',':')).replace('<','\\u003c')
def build(project,dest,local=False):
    dist=project/'dist'
    media={}
    def include(name,blob):
        assert name not in media and re.fullmatch(r'[a-zA-Z0-9_/-]+\.(webp|bin)',name)
        if name.endswith('webp'):
            im=Image.open(io.BytesIO(blob))
            assert im.format=='WEBP' and im.width>90
            im.load()
        if local:
            media[name]='<script type="application/octet-stream" id="asset-'+name+'">'+b64(blob)+'</script>'
        elif name.startswith('drum/'):
            write(dest.parent/name,blob)
        else:
            assert blob==(dest.parent/name).read_bytes()
        return blob
    def asset(name,expected=None):
        path=here/'assets'/name
        if not path.is_file():path=dist/'drum'/name
        blob=path.read_bytes()
        assert not expected or digest(blob)==expected,name
        return include('drum/'+name,blob)
    def shared(name):
        return include(name,(dist/name).read_bytes())
    data={key:read(here/(key+'.json'))for key in ['study','gate','images','profiles','checks','originals','release','extra','relief']}
    primary=data['study']
    assert primary['fitted']==9 and primary['total']==37 and primary['candidates']==214
    assert set(data['profiles'])==set(data['checks'])
    images=data['images']
    assert len(images)==20 and sum(len(q)for q in images.values())==35
    eyes={}
    with np.load(here.parent/'sources'/'vault.npz') as net:
        for i,p in enumerate(read(here.parent/'sources'/'vault.json')):
            eyes[p[0]]=net['eye'][i].astype(float).tolist()
    data['eyes']=eyes
    data['licences']={k:v for k,v in read(project/'src/licenses.json').items()
        if k in ('meshoptimizer','DM Sans','Libre Caslon Display')}
    assert len(data['licences'])==3
    for key,q in images.items():
        for j,m in enumerate(q):
            assert m['camera'] in data['originals'] and m['camera'] in eyes
            assert m['name']==f'{key}-{j}.webp'
            photo=Image.open(io.BytesIO(asset(m['name'],m['sha'])))
            assert photo.size==(m['w'],m['h'])
    release=data['release']
    for name,sha in release['sources'].items():
        assert digest((dist/('data/'+name+'.bin')).read_bytes())==sha
    for label,blob in [('original',asset('original.bin',release['hash'])),('inner',shared('data/inner-drum.bin')),
                       ('outside',asset('outside.bin',release['outside']['hash']))]:
        stream=gzip.decompress(blob)
        size=int.from_bytes(stream[:4],'little')
        info=json.loads(stream[4:4+size])
        assert info['type']==label+'-drum'
        assert info['faces']==sum(d['ic']//3 for d in info['details'])
        assert info['vertices']==sum(d['count']for d in info['details'])
        assert info['offset']==info['details'][-1]['end']
        if label=='inner':
            data['model']=info['profile']
            assert info['faces']==62834 and info['profile']['gate']==17
        elif label=='outside':
            assert info['faces']==7720
            data['materials'].update(info['textures'])
        else:
            assert info['faces']==release['faces']==25760
            data['materials']=info['textures']
    # The same texture maps and renderer as the 3D tour and arcade study.
    maps=sorted({m['texture']for m in data['materials'].values()}-{'plain'})
    assert maps==['ancient','era','grain','jerusalemStone','metal','old','wash']
    for m in maps:shared('data/'+m+'.webp')
    kernel=shared('supports/inspect.bin')
    assert kernel[:4]==b'\0asm'
    shared('supports/credits.bin')
    decoder=gzip.decompress((dist/'supports'/'reader.bin').read_bytes())
    assert digest(decoder)==read(here.parent/'supports'/'parts.json')['reader']
    data.update(local=local,atlas='coverage-map.html'if local else 'atlas.html',
                tour='https://shmuel310.github.io/Holy-Sepulchre/' if local else './')
    brand=re.search(r'<button class="brand".*?(<svg .*?</svg>)',(project/'src/index.html').read_text(),re.S)[1]
    params=dict(brand=brand,tour=data['tour'],atlas=data['atlas'],css=(here/'style.css').read_text(),
                config=safe(data),icons=(here.parent/'icons.js').read_text(),media='\n'.join(media.values()),
                decoder=decoder.decode(),program='\n'.join((here/(k+'.js')).read_text()
                   for k in ['clip','render','photo','details','visitor']))
    for name in ['sans','display']:params[name]=b64((dist/'data'/(name+'.woff2')).read_bytes())
    for name in ['config','decoder','program','icons']:assert '</script'not in params[name].lower()
    page=re.sub(r'\{\{(\w+)\}\}',lambda x:params[x[1]],(here/'layout.html').read_text()).encode()
    write(dest,page)
    print(dest,len(page),digest(page))

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('--tour',type=Path,default=here.parent.parent/'tour')
    a.add_argument('--local',type=Path)
    options=a.parse_args()
    build(options.tour,options.local or options.tour/'dist/drum.html',bool(options.local))
