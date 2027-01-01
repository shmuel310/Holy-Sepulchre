"""Assemble a self-contained offline HTML using the checked figures and data."""
from pathlib import Path
import sys,os,argparse,base64,hashlib,io,json,re,html
from PIL import Image
from compile_map import root,safe_json,parse
def bundle(tour,folder,output,hosted=False):
    export=folder/'packed'
    def asset(original, key):
        # The compact checkout already stores immutable binaries in dist.
        if original.is_file():
            return original
        data=tour/'dist/atlas'/(key+original.suffix)
        if not data.is_file():
            raise FileNotFoundError(f'Missing study input. Expected {original} or {data}')
        return data
    msg=parse(export/'register.json')
    shared={}
    from shared_scans import generate
    for k,record,index in generate(tour,msg,export):
        shared[k]=index
        msg[k]['shared']=record
    geos=parse(root/'cameras.json')
    pos=parse(root/'positions.json')
    allSources=(root/'CREDITS.txt').read_text(encoding='utf8')
    fonts=parse(tour/'src/licenses.json')
    def load64(x):
        return base64.b64encode(x).decode('ascii')
    plan=tour/'dist/data/plans'
    pictures={k:asset(folder/'renders'/(k+'.webp'),'i_'+k)for k in geos}
    for k in pos['bounds']: pictures['plan-'+k]=plan/(k+'.webp')
    assert len(pictures)==56
    brand=re.search(r'<button class="brand".*?(<svg .*?</svg>)',(tour/'src/index.html').read_text(),re.S)[1]
    read=lambda s:(root/s).read_text(encoding='utf8')
    content={'meta':safe_json(msg),'plates':safe_json(geos),'pos':safe_json(pos),'credits':safe_json(allSources+'\n\n'+fonts['DM Sans']+'\n\n'+fonts['Libre Caslon Display']),'mark':brand,'css':read('atlas.css')}
    content['kind']='hosted' if hosted else 'standalone'
    lenses=root/'lenses'
    cameraPairs=parse(lenses/'cameras.json')
    assert len(cameraPairs)==9
    for rec,reference in zip(cameraPairs,parse(tour/'src/proofs.json'),strict=True):
        assert rec[:4]==reference[:4]
        assert all(rec[4][k]==v for k,v in reference[4].items())
    content['lights']=safe_json(cameraPairs)
    content['marks']=safe_json(parse(root/'tracks/controls.json'))
    content['css']+='\n'+read('ruler.css')
    content['css']+='\n'+read('light.css')
    if 'ThreeRT renderer for the Church' not in allSources:
        content['credits']=safe_json(json.loads(content['credits'])+'\n\n'+parse(tour/'dist/data/rt/notices.json')['text'])
    for name in ['sans','display']: content[name]=load64((tour/'dist/data'/(name+'.woff2')).read_bytes())
    for key in ['catalog','icons']:content[key]=read(key+'.js')
    content['render']='\n'.join(read(k+'.js')for k in ['engine','project','render'])
    source=tour/'src/surveyRoom/index.mjs'
    indices=(source if source.exists() else root/'scan-index.mjs').read_text(encoding='utf8')
    content['render']+='\n'+indices.replace('export function scanIndex(','function scanIndex(')
    content['render']+='\n'+read('scan_reader.js')
    content['main']='\n'.join(read(k+'.js')for k in ['action','chapters','light','ruler','controls','state'])
    for k in ['catalog','icons','render','main']:
        assert '</script'not in content[k].lower()
    base=read('layout.html')
    names=set(re.findall(r'\{\{(\w+)\}\}',base))
    assert names==set(content)|{'assets'}
    page=re.sub(r'\{\{(\w+)\}\}',lambda m:content.get(m[1],m[0]),base)
    before,after=page.split('{{assets}}')
    raw=output.with_suffix('.working')
    output.parent.mkdir(exist_ok=True,parents=True)
    count=0
    relative='atlas/'
    size=0
    def write_asset(key,data):
        nonlocal size
        if key.startswith('i_plan-'):
            return 'data/plans/'+key[7:]+'.webp'
        if key.startswith('i_tour-') or key.startswith('i_rt-'):
            kind,identifier=key[2:].split('-',1)
            return 'data/rt/views/'+identifier+'-'+kind+'.webp'
        assert re.fullmatch('[a-zA-Z0-9_-]+',key)
        name=relative+key+('.webp' if key.startswith('i_')else '.bin')
        target=output.parent/name
        target.parent.mkdir(parents=True,exist_ok=True)
        size+=len(data)
        if target.is_file()and target.read_bytes()==data:return name
        temp=target.with_suffix(target.suffix+'.working')
        temp.write_bytes(data)
        temp.replace(target)
        return name
    with raw.open('wb')as f:
        f.write(before.encode())
        def blob(k,b):
            if hosted:
                path=write_asset(k,b)
                f.write(('<script type="application/octet-stream" id="'+k+'" data-src="'+path+'"></script>\n').encode())
                return
            f.write(('<script type="application/octet-stream" id="'+k+'">').encode())
            f.write(base64.b64encode(b));f.write(b'</script>\n')
        for key,img in pictures.items():
            b=img.read_bytes();blob('i_'+key,b)
            with Image.open(io.BytesIO(b))as q:
                if key in geos:assert q.size==(geos[key]['w'],geos[key]['h'])
                q.thumbnail((438,306),Image.Resampling.LANCZOS)
                out=io.BytesIO();q.save(out,'WEBP',quality=77,method=3);blob('i_thumb-'+key,out.getvalue())
        for key,_,title,note,pose in cameraPairs:
            assert key in ('intro','cutaway-lengthwise') or key in {e['id'] for e in pos['places']}
            for rendition in ['tour','rt']:
                u=tour/'dist/data/rt/views'/(key+'-'+rendition+'.webp')
                with Image.open(u)as img:assert img.size==(1440,960)
                blob('i_'+rendition+'-'+key,u.read_bytes())
            depth=asset(folder/'lenses'/(key+'.bin'),'z_'+key).read_bytes()
            assert len(depth)==pose['bytes']
            blob('z_'+key,depth)
        for rec,item in msg.items():
            if rec.startswith('_'):continue
            if item['kind']=='sparse':blob('t_'+rec,asset(folder/'tracks'/(rec+'.bin'),'t_'+rec).read_bytes())
            if rec in shared:blob('skip_'+rec,shared[rec])
            for name,n,rest,size_bytes in item['blocks']:
                if hosted and rec in shared and rest:
                    count+=n
                    continue
                data=asset(export/(name+'.bin'),'b_'+name).read_bytes()
                assert len(data)==size_bytes
                blob('b_'+name,data);count+=n
        f.write(after.encode())
    assert count==7064568
    print(len(geos),'architectural illustrations,',len(pos['places']),'stations,',count,'points. File',raw.stat().st_size,flush=True)
    if hosted:print('Additional hosted assets',size)
    raw.replace(output)
    with output.open('rb')as temp:print(hashlib.file_digest(temp,'sha256').hexdigest(),output.name,flush=True)
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--tour',type=Path,required=True)
    ap.add_argument('--store',type=Path,default=root)
    ap.add_argument('--out',type=Path,default=root/'coverage-map.html')
    ap.add_argument('--hosted',action='store_true',help='Output an atlas.html with separate on-demand files in atlas/. Place beside the tour index.')
    a=ap.parse_args()
    bundle(a.tour,a.store,a.out,a.hosted)
