"""Write the model and visit cameras in glTF 2 binary, in the same local metres.

Run node bake/transfer.mjs first, after the geometry & lighting build.
python bake/transfer.py [--area facade] [--draft] [--relight] [--limit 1024]
Position and texture coordinates retain their float32 values and UV seams.
"""
import argparse, io, json, math, struct
from pathlib import Path
import numpy as np
from PIL import Image

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--area', nargs='+', help='Export just these architectural zones.')
parser.add_argument('--draft', action='store_true', help='Use the coarser motion indices.')
parser.add_argument('--relight', action='store_true', help='PBR, optional normal maps and editable light sources instead of the display colours.')
parser.add_argument('--limit', type=int, default=0, help='Optional maximum texture dimension.')
parser.add_argument('--out',type=Path,default=Path('bake/export/church.glb'))
args=parser.parse_args()
def load(file): return json.loads(Path(file).read_text())
def binary(ext,dtype='<f4',columns=1):
    a=np.memmap('bake/'+ext,dtype,mode='r')
    return a if columns==1 else a.reshape(-1,columns)

data=load('bake/walk.json' if args.draft else 'bake/scene.json')
pigment=load('bake/export/pigments.json')
visits=load('bake/export/visits.json')
vertices=binary('scene.vert',columns=12)
faces=binary('walk.lod' if args.draft else 'scene.tri','<u4')
if not args.relight:
    irradiance=binary('scene.irr',columns=3)
    daylight=binary('scene.sun','u1')
    assert len(daylight)==len(vertices)==len(irradiance),'Rebuild the lighting before export'
sun=np.array([-.54,.855,.63],np.float32)
sun/=np.linalg.norm(sun)
groups=[g for g in data['groups'] if not args.area or g['area'] in args.area]
if args.area and set(args.area)-set(g['area'] for g in groups):
    parser.error('Available areas: '+' '.join(sorted(set(g['area'] for g in data['groups']))))
doc={
    'asset':{'version':'2.0','generator':'Holy Sepulchre | Jerusalem, fourth edition',
        'copyright':'See CREDITS.html and photos.json. Includes OpenStreetMap contributors (ODbL). Retain source and licence details.',
        'extras':{'frame':visits['axis'],'origin':visits['origin'],'metres':True,'lighting':'PBR' if args.relight else 'baked',
                  'geometry':'motion' if args.draft else 'full','note':'Interpretive reconstruction. Do not use for site work or navigation.'}},
    'extensionsUsed':['EXT_texture_webp','KHR_lights_punctual' if args.relight else 'KHR_materials_unlit'],
    'extensionsRequired':['EXT_texture_webp'],'scene':0,'scenes':[{'name':'Church of the Holy Sepulchre','nodes':[]}],
    'nodes':[], 'meshes':[], 'accessors':[], 'bufferViews':[], 'materials':[], 'cameras':[], 'images':[], 'textures':[],
    'samplers':[{'wrapS':k,'wrapT':k,'magFilter':9729,'minFilter':9987} for k in (10497,33071)]
}
def put(key,obj):
    doc[key].append(obj)
    return len(doc[key])-1
def node(name,parent=None,**opts):
    n=put('nodes',dict(name=name,**opts))
    (doc['scenes'][0]['nodes'] if parent is None else doc['nodes'][parent].setdefault('children',[])).append(n)
    return n

# Leave a space-padded JSON chunk. Stream image and geometry bytes only once.
args.out.parent.mkdir(parents=True,exist_ok=True)
tmp=args.out.with_suffix('.glb.partial')
fp=tmp.open('wb')
space=1048576+4096*len(groups)
base=28+space
fp.seek(base)
def pad(): fp.write(b'\0'*(-fp.tell()%4))
def block(buf,target=None):
    pad()
    where=fp.tell()
    fp.write(buf)
    item=dict(buffer=0,byteOffset=where-base,byteLength=fp.tell()-where)
    if target:item['target']=target
    return put('bufferViews',item)
def accessor(a,position=False,normalized=False):
    a=np.ascontiguousarray(a)
    kind={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}[a.shape[1] if a.ndim>1 else 1]
    rec=dict(bufferView=block(a,34963 if kind=='SCALAR' else 34962),count=len(a),type=kind,
             componentType={'<f4':5126,'<u4':5125,'<u2':5123,'|u1':5121}[a.dtype.str])
    if normalized:rec['normalized']=True
    if position:
        rec['min']=a.min(0).tolist()
        rec['max']=a.max(0).tolist()
    return put('accessors',rec)

textures={}
materials={}
def image(key,variant):
    # The renderer divides tiling colour by the measured mean of each channel.
    # Recenter these maps on a bright neutral swatch, leaving headroom for grain.
    cache=(key,variant)
    if cache in textures:return textures[cache]
    loc=Path('assets',key+'.webp')
    raw=loc.read_bytes()
    im=Image.open(io.BytesIO(raw))
    resize=args.limit and max(im.size)>args.limit
    if resize: im.thumbnail((args.limit,args.limit),Image.Resampling.LANCZOS)
    if variant=='grain':
        ratio={'marble':.54,'metal':.26,'bronzed':.26,'wood':.53}.get(key,1.)
        lut=[max(0,min(255,round(220*(1+ratio*(i/m-1))))) for m in pigment[key][:3] for i in range(256)]
        im=im.convert('RGB').point(lut)
    if variant=='grain' or resize:
        mem=io.BytesIO()
        im.save(mem,'WEBP',quality=92,method=2)
        raw=mem.getvalue()
    idx=put('images',dict(name=key,bufferView=block(raw),mimeType='image/webp'))
    result=put('textures',{'name':key,'sampler':int(variant=='art'),'extensions':{'EXT_texture_webp':{'source':idx}}})
    textures[cache]=result
    return result

def material(key,t):
    if key in materials:return materials[key]
    tex=t['texture']
    gloss=t.get('metal',0)
    glow=t.get('glow',0)
    art=bool(t.get('art') or t.get('plant'))
    pbr=dict(metallicFactor=min(1,gloss) if args.relight else 0,
             roughnessFactor=max(.2,.9-.56*gloss) if args.relight else 1)
    item=dict(name=key,doubleSided=True,pbrMetallicRoughness=pbr,extras={'surface':tex,'metal':gloss,'glow':glow})
    if tex!='plain':
        pbr['baseColorTexture']=dict(index=image(tex,'art' if art else 'grain'))
    if t.get('plant'):item.update(alphaMode='MASK',alphaCutoff=.34)
    if t.get('clear'):
        item.update(alphaMode='BLEND')
        pbr['baseColorFactor']=[1,1,1,.21]
    if args.relight:
        if not art and tex in pigment and Path('assets',tex+'N.webp').exists():
            scale=pigment[tex][3]*t.get('matte',.4 if tex=='marble' else .64 if tex=='metal' else 1)
            item['normalTexture']=dict(index=image(tex+'N','normal'),scale=scale)
        if glow>0:
            item['emissiveFactor']=[min(1,max(0,glow*k*k)) for k in t['rgb']]
            if tex!='plain':item['emissiveTexture']=pbr['baseColorTexture']
    else:
        item['extensions']={'KHR_materials_unlit':{}}
    materials[key]=put('materials',item)
    return materials[key]

def colour(v,n,ids,t):
    raw=np.maximum(v[:,8:11],.0001)
    art=t.get('art')
    if args.relight: rgb=raw
    else:
        # Compromise between the interior and exterior exposures. Keep light from
        # the sampled sky, indirect bounce, lamps and direct sun in separate terms.
        sky=irradiance[ids]
        lit=np.maximum((n*sun).sum(axis=1),0)*daylight[ids]
        light=sky*np.array([.656,.661,.717],np.float32)
        light+=lit[:,None]*np.array([2.04,1.58,1.12],np.float32)
        metal=t.get('metal',0)
        light+=t.get('glow',0)+.066*metal
        if t.get('sheet'):light+=np.array([.13,.17,.21],np.float32)
        elif metal>.1:
            light=light*(1.-.32*metal)+(.1+.5*np.minimum(sky,1.1))*metal*metal
        if t.get('opalglass'):light+=.12
        anchor=.64 if art else 1
        x=np.maximum((anchor*raw)**2.18*light-.0025,.0002)
        rgb=(x*(1.72*x+.075)/(x*(1.54*x+.777)+.154))**(1/2.2)/anchor
        if t.get('plant'):rgb=.64+.21*sky
        if t.get('clear'):rgb[:]=[.59,.72,.78]
    if t['texture']!='plain' and not (art or t.get('plant')):rgb=rgb*(255/220)
    rgb=np.clip(rgb,0,1)
    # glTF vertex colours are linear even though the image is tagged sRGB.
    linear=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
    out=np.full((len(v),4),255,'u1')
    out[:,:3]=np.rint(255*linear)
    return out

title=node('Holy Sepulchre | local metres')
zones={}
layers={}
totals=[0,0]
duplicates=0
for g in groups:
    area,part,m=g['area'],g['part'],g['m']
    t=data['textures'][m]
    if args.draft:
        if not g['lc']:continue
        f=faces[g['li']:g['li']+g['lc']]
        keep,f=np.unique(f,return_inverse=True)
        ids=keep+g['v']
    else:
        if not g['ic']:continue
        f=faces[g['i']:g['i']+g['ic']]-g['v']
        ids=slice(g['v'],g['v']+g['vc'])
    # Blender's mesh validation drops duplicate triples, e.g. on captured
    # double-sided reliefs. Keep one face with the original winding. This
    # leaves positions and texture seams untouched. Materials are two-sided.
    ordered=np.sort(f.reshape(-1,3).astype('<u4'),axis=1)
    unique,idx=np.unique(ordered.view('V12'),return_index=True)
    repeated=len(ordered)-len(idx)
    if repeated:
        duplicates+=repeated
        print('Coincident triangles',area,part,m,repeated,flush=True)
        f=f.reshape(-1,3)[np.sort(idx)].ravel()
    v=vertices[ids]
    assert f.max()<len(v) and f.size%3==0 and np.isfinite(v).all(),(area,m)
    if area not in zones:
        zones[area]=node(area.title(),title)
        print(area,totals,len(textures),'maps',round((fp.tell()-base)/2**20,1),'MiB',flush=True)
    if (area,part) not in layers: layers[area,part]=node(area+' / '+part,zones[area])
    n=v[:,3:6].copy()
    norm=np.linalg.norm(n,axis=1)
    n/=np.maximum(norm[:,None],1.e-12)
    n[norm<1.e-12]=[0,1,0]
    uv=v[:,6:8].copy()
    uv[:,1]=1-uv[:,1]
    a=dict(POSITION=accessor(v[:,:3],True),NORMAL=accessor(n),TEXCOORD_0=accessor(uv),
           COLOR_0=accessor(colour(v,n,ids,t),normalized=True))
    p=dict(attributes=a,indices=accessor(f.astype('<u2' if len(v)<=65535 else '<u4')),material=material(m,t))
    name=' / '.join((area,part,m))
    mesh=put('meshes',dict(name=name,primitives=[p]))
    node(name,layers[area,part],mesh=mesh,extras={'area':area,'layer':part,'pigment':m})
    totals[0]+=len(v)
    totals[1]+=len(f)//3

cams=node('Visitor cameras | 16 by 10')
for c in [visits['opening'],*visits['views']]:
    name=f"{c['index']:02} {c['name']}"
    spec=dict(aspectRatio=1.6,yfov=math.radians(c['fovY']),znear=.031,zfar=2640.)
    ix=put('cameras',dict(name=name,type='perspective',perspective=spec))
    node(name,cams,camera=ix,translation=c['eye'],rotation=c['quaternion'],extras={'visit':c['id']})
if args.relight:
    lamps=[]
    parent=node('Interpretive lighting')
    for x,y,z,r,g,b,radius in binary('scene.light',columns=7).tolist():
        strength=max(.0001,r,g,b)
        name='Light %03d'%(len(lamps)+1)
        lamps.append(dict(type='point',name=name,color=[i/strength for i in (r,g,b)],intensity=strength*92,extras={'radius':radius}))
        node(name,parent,translation=[x,y,z],extensions={'KHR_lights_punctual':{'light':len(lamps)-1}})
    quat=np.array([-sun[1],sun[0],0,1+sun[2]])
    quat/=np.linalg.norm(quat)
    lamps.append(dict(type='directional',name='Daylight',color=[1,.774,.543],intensity=986.))
    node('Daylight',parent,rotation=quat.tolist(),extensions={'KHR_lights_punctual':{'light':len(lamps)-1}})
    doc['extensions']={'KHR_lights_punctual':{'lights':lamps}}

pad()
end=fp.tell()
doc['buffers']=[dict(byteLength=end-base)]
doc['asset']['extras'].update(coincidentFacesRemoved=duplicates,vertices=totals[0],triangles=totals[1],zones=list(zones))
meta=json.dumps(doc,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode('utf-8')
assert len(meta)<=space,(len(meta),space)
fp.seek(0)
fp.write(struct.pack('<4sIII4s',b'glTF',2,end,space,b'JSON'))
fp.write(meta.ljust(space,b' '))
fp.write(struct.pack('<I4s',end-base,b'BIN\0'))
assert fp.tell()==base
fp.close()
tmp.replace(args.out)
print(args.out,*totals,'vertices / triangles,',len(doc['materials']),'materials,',len(textures),'maps,',len(doc['cameras']),'cameras,',end,'bytes')
