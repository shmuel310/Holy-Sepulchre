"""Package the 16 selected supports for the tour site or one offline HTML file."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json,re,io
from PIL import Image
here=Path(__file__).resolve().parent

def read(p):
    return json.loads(p.read_text(encoding='utf8'))
def b(data):
    return base64.b64encode(data).decode()
def digest(data):
    return hashlib.sha256(data).hexdigest()
def safe(d):
    return json.dumps(d,ensure_ascii=False,allow_nan=False,separators=(',',':')).replace('<','\\u003c')
def write(path,data):
    if path.exists() and path.read_bytes()==data:return
    path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_suffix('.pending')
    tmp.write_bytes(data)
    tmp.replace(path)
def build(tour,target,local):
    dist=tour/'dist'
    plan,profile,parts=[read(here/name)for name in ('plan.json','profiles.json','parts.json')]
    assert sum(p['faces'] for p in parts['items'].values())==parts['total']==608326
    assert len(parts['items'])==len(profile['supportPlan'])==16
    assert sum(len(x['trace']) for x in profile['records'])==205
    assert set(plan['observations'])=={'2','3'} and len(plan['checks'])==4
    for name,sha in profile['assets'].items():
        assert digest((dist/('data/'+name+'.bin')).read_bytes())==sha
    files={}
    def asset(name):
        source=here/'data'/name
        if not source.exists():source=dist/'supports'/name
        return source.read_bytes()
    def attach(file,data):
        assert re.fullmatch(r'[a-zA-Z0-9_/-]+\.(webp|bin)',file)
        if local:files[file]='<script type="application/octet-stream" id="file-'+file+'">'+b(data)+'</script>'
        elif '/'not in file:write(target.parent/'supports'/file,data)
    for key,record in parts['items'].items():
        assert record['name']==key+'.bin'
        data=asset(record['name'])
        assert len(data)==record['bytes'] and digest(data)==record['hash']
        assert len(gzip.decompress(data))==sum(r['vertices']+r['indices']for r in record['records'])
        attach(record['name'],data)
    attach('credits.bin',gzip.compress((here.parent/'CREDITS.txt').read_bytes(),mtime=0))
    raw=asset('inspect.bin')
    assert raw[:4]==b'\0asm'
    attach('inspect.bin',raw)
    packed=asset('reader.bin')
    decoder=gzip.decompress(packed)
    assert digest(decoder)==parts['reader']
    if not local:attach('reader.bin',packed)
    licences={k:v for k,v in read(tour/'src/licenses.json').items() if k in ('meshoptimizer','DM Sans','Libre Caslon Display')}
    assert len(licences)==3
    photos=read(tour/'src/photos.json')
    images=['ring-'+i for i in ('halves','carving','shaft','pier','lit','doors','portico','stone','arch','west')]
    faces={k:photos[k] for k in images}
    maps=sorted({mat['texture']for mat in parts['materials'].values()}-{'plain'})
    for key in maps+['photos/'+name for name in images]:
        file='data/'+key+'.webp'
        data=(dist/file).read_bytes()
        with Image.open(io.BytesIO(data))as img:
            assert img.format=='WEBP' and img.width>32 and img.height>32
        attach(file,data)
    visit='https://shmuel310.github.io/Holy-Sepulchre/' if local else './'
    config=dict(parts=parts,plan=plan,profile=profile,photos=faces,licences=licences,local=local,tour=visit)
    brand=re.search(r'<button class="brand".*?(<svg .*?</svg>)',(tour/'src/index.html').read_text(),re.S)[1]
    values=dict(brand=brand,decoder=decoder.decode(),config=safe(config),css=(here/'style.css').read_text(),
                tour=visit,icons=(here.parent/'icons.js').read_text(),media='\n'.join(files.values()),
                program='\n'.join((here/(s+'.js')).read_text()for s in ('viewer','notes','export','visitor')))
    for name in ('display','sans'):values[name]=b((dist/'data'/(name+'.woff2')).read_bytes())
    for name in ['config','decoder','icons','program']:assert '</script' not in values[name].lower()
    page=re.sub(r'\{\{(\w+)\}\}',lambda m:values[m[1]],(here/'layout.html').read_text())
    assert '{{'not in page[:700]
    html=page.encode()
    write(target,html)
    print(target,len(html),'bytes',len(images),'photos',digest(html))
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--tour',type=Path,required=True)
    parser.add_argument('--standalone',action='store_true')
    args=parser.parse_args()
    build(args.tour,args.out,args.standalone)
