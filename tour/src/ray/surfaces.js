import {environment} from './sky.js'
import * as T from 'three'
import {cutTriangles} from '../caps.js'
import {lengthwise} from '../lengthwise.js'

const {max,min,floor,round,sqrt}=Math
// Return smoothly interpolated geometry cut by a horizontal plane, or by
// the movable plane of the long section. Do not mutate walkable geometry.
export function surfaceGeometry(it,spec){
 const {pos,norm,uv,rgba,index,take,mat}=it
 const {cut=200,crossCut=200}=spec
 const axis=crossCut<100?2:1,value=axis===1?cut:crossCut
 const clipped=value<100
 const memo=new Int32Array(pos.length/3)
 let p=[],n=[],tex=[],colors=[],faces=[],fields=[]
 const extra=it.fields
 function add(i){
  if(memo[i])return memo[i]-1
  let j=3*i,k=2*i,z=p.length/3
  p.push(pos[j],pos[j+1],pos[j+2])
  n.push(norm[j],norm[j+1],norm[j+2])
  tex.push(uv[k],uv[k+1])
  // Tint alpha is the per-stone brightness in the compressed model. Its
  // top bit has a different meaning. Do not bake the old sunlight in again.
  const c=(rgba[i*16+15]&127)*.01
  let t=c*c
  if(mat.art)t*=3.46
  colors.push(t,t,t)
  if(extra){
    const src=16*i+12,local=extra[i]||0,lamps=it.pools
    const k=1/118
    fields.push((rgba[src]*k)**2,(rgba[src+1]*k)**2,(rgba[src+2]*k)**2,((local>>2)/31)**2,lamps?(lamps[2*i]/255)**2*8:0,lamps?(lamps[2*i+1]/255)**2*8:0,rgba[src+3]>>7,(local&3)/3)
  }
  memo[i]=z+1
  return z
 }
 function boundary(i,j){
  const a=add(i),b=add(j),t=(value-pos[i*3+axis])/(pos[j*3+axis]-pos[i*3+axis])
  const id=p.length/3
  for(const attr of [p,n,tex,colors]){
    const stride=attr===tex?2:3
    for(let k=0;k<stride;k++){
     const x=attr[a*stride+k],y=attr[b*stride+k]
     attr.push(x+t*(y-x))
    }
  }
  if(extra)for(let k=0;k<8;k++){
    const x=fields[8*a+k]
    fields.push(x+t*(fields[8*b+k]-x))
  }
  const len=Math.hypot(n[id*3],n[id*3+1],n[id*3+2])||1
  for(let k=0;k<3;k++)n[id*3+k]/=len
  p[id*3+axis]=value
  return id
 }
 function plane(a,b,c){
   const ids=[a,b,c]
   const poly=[]
   let prev=c,inside=pos[c*3+axis]<=value
   for(const id of ids){
    let ok=pos[id*3+axis]<=value
    if(inside!==ok)poly.push(boundary(prev,id))
    if(ok)poly.push(add(id))
    prev=id;inside=ok
   }
   for(let j=2;j<poly.length;j++)faces.push(poly[0],poly[j-1],poly[j])
 }
 for(const {first,last} of take){
  for(let j=first;j<last;j+=3){
   const a=index[j],b=index[j+1],c=index[j+2]
   if(a===b||a===c||b===c)continue
   if(clipped){
     const x=pos[a*3+axis],y=pos[b*3+axis],z=pos[c*3+axis]
     if(min(x,y,z)>value)continue
     if(max(x,y,z)>value){plane(a,b,c);continue}
   }
   faces.push(add(a),add(b),add(c))
  }
 }
 if(!faces.length)return null
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geom.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geom.setIndex(faces)
 if(extra)geom.userData.incident=new Float32Array(fields)
 return geom
}
export function caps(scene,spec,sections){
 if(!(spec.cut<100))return 0
 const {cut,crossCut,onlyShrine=false,cleared=false}=spec
 let raw=[]
 const vertical=crossCut<100
 const coord=vertical?crossCut:cut
 const emit=(a,b,c,d,e,f)=>vertical?raw.push(a,b,coord,c,d,coord,e,f,coord):raw.push(a,coord,b,c,coord,d,e,coord,f)
 if(vertical)lengthwise(sections.filter(r=>r[0]===2),crossCut,cleared,emit)
 else cutTriangles(onlyShrine?sections.filter(r=>r[0]===2):sections,cut,onlyShrine,emit,cleared)
 if(!raw.length)return 0
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(raw,3))
 geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({color:0x604639,emissive:0x574636,emissiveIntensity:.115,side:T.DoubleSide})
 mat.userData={section:true,vertical}
 const m=new T.Mesh(geo,mat)
 m.name='Plane of the architectural section'
 m.castShadow=m.receiveShadow=true
 scene.add(m)
 return raw.length/9
}
function texName(m){return m.chart||m.texture}
const canTint=k=>k!=='plain'
// A worker can read either the small texture sheet or the complete source
// images. Each unique image is transferred once. Colour space is explicit.
export async function textures(chosen,palette,asset,limit={}){
 const {selected,model}=chosen,{names,tile,columns}=model
 const rank=new Map()
 for(const it of selected){
  const key=texName(it.mat)
  if(!canTint(key))continue
  const e=rank.get(key)||{key,mat:it.mat,pixels:0}
  e.pixels+=it.weight;rank.set(key,e)
 }
 const textureCache=new Map()
 const sheet=await createImageBitmap(new Blob([await asset('data/materials.webp')],{type:'image/webp'}))
 const canvas=new OffscreenCanvas(1,1),ctx=canvas.getContext('2d',{willReadFrequently:true})
 const sorted=[...rank.values()].sort((a,b)=>b.pixels-a.pixels)
 let available=limit.texels||0,high=0,size=0
 function assign(img,x,y,sx,sy,w,h,key,m,normal=false){
  canvas.width=w;canvas.height=h
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(img,x,y,sx,sy,0,0,w,h)
  const bytes=ctx.getImageData(0,0,w,h).data,d=palette[key]
  if(d&&!normal&&!m.art&&!m.plant){
    const ratio={wood:.53,marble:.54,metal:.26,bronzed:.26,leadSheet:.53}[key]??1
    const red=220*ratio/d[0],green=220*ratio/d[1],blue=220*ratio/d[2],base=220*(1-ratio)
    for(let i=0;i<bytes.length;i+=4){
     bytes[i]=base+red*bytes[i]
     bytes[i+1]=base+green*bytes[i+1]
     bytes[i+2]=base+blue*bytes[i+2]
    }
  }
  const t=new T.DataTexture(new Uint8Array(bytes.buffer),w,h)
  if(!m.art&&!m.plant)t.wrapS=t.wrapT=T.RepeatWrapping
  t.colorSpace=normal?T.NoColorSpace:T.SRGBColorSpace
  t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.flipY=true
  t.name=key;t.needsUpdate=true
  textureCache.set(key,t)
  size+=w*h*4
 }
 async function upgrade(k,m,target,normal=false){
   const buf=await asset('data/'+k+'.webp')
   const image=await createImageBitmap(new Blob([buf],{type:'image/webp'}))
   const scale=min(1,target/max(image.width,image.height))
   const w=max(1,round(image.width*scale)),h=max(1,round(image.height*scale))
   assign(image,0,0,image.width,image.height,w,h,k,m,normal)
   image.close()
   available-=w*h;high++
 }
 for(const {key,mat,pixels} of sorted){
  let target=min(limit.side||0,pixels>10000?1024:pixels>1600?512:pixels>225?256:128)
  if(target>128&&target*target<=available){
    try{
      await upgrade(key,mat,target)
      if(limit.normals&&available>=target*target*.5&&(palette[key]||mat.relief)&&names.includes(key+'N')){
        try{await upgrade(key+'N',mat,min(512,target),true)}catch{}
      }
      continue
    }catch{}
  }
  const i=names.indexOf(key)
  if(i!==-1)assign(sheet,i%columns*tile,floor(i/columns)*tile,tile,tile,tile,tile,key,mat)
 }
 sheet.close();canvas.width=canvas.height=1
 const cache=new Map()
 function make(it){
  if(cache.has(it.entry.m))return cache.get(it.entry.m)
  const m=it.mat,id=texName(m),map=textureCache.get(id)||null
  const metal=m.metal||0
  const ratio=map&&palette[id]&&!m.art&&!m.plant?255/220:1
  const color=new T.Color(...m.rgb.map(c=>min(1.21,c*ratio)**2.14))
  const normalMap=textureCache.get(id+'N')||null
  let scale=m.relief||palette[id]?.[3]||0
  if(m.matte)scale*=m.matte
  if(id==='metal'||id==='bronzed')scale*=.39
  const roughness=id==='marble'?.34:m.sheet?.345:m.cup?.164:m.art?.69:it.entry.m==='damascene'?.206:max(.18,.896-.635*metal)
  let options={name:it.entry.m,color,roughness,metalness:min(.92,metal),side:T.DoubleSide,vertexColors:true,
    map,normalMap,normalScale:new T.Vector2(scale,-scale)}
  if(m.plant)options.alphaTest=.34
  if(m.clear)Object.assign(options,{transparent:true,opacity:.17,depthWrite:false})
  if(m.glow>0){
    options.emissive=color
    options.emissiveIntensity=(m.cup||m.opalglass?1:1.067)*m.glow
    options.emissiveMap=map
  }
  const mat=new T.MeshStandardMaterial(options)
  mat.userData={grain:map&&palette[id]&&!m.art&&!m.plant?min(m.sheet?1.95:1.25,m.variation??1):1,cup:m.cup,opal:m.opalglass,sheet:m.sheet}
  cache.set(it.entry.m,mat)
  return mat
 }
 return {make,high,size,count:textureCache.size}
}
export function lightChurch(scene,values,spec,style='day',cap=56){
 const section=spec.cut<100
 const outside=!spec.walk||spec.eye[2]>24||spec.region===13
 const warm=style==='evening',night=style==='lamps'
 const key=night?0:warm?2.8:4.9
 const sky=night?.115:warm?.72:1.57
 const dir=warm?[-.91,.31,.41]:[-.54,.855,.63]
 scene.background=new T.Color(section?0xe3dccc:night?0x345278:warm?0xe7b696:0xabcaec)
 const sun=new T.DirectionalLight(warm?0xffb27d:0xffebcf,key)
 sun.castShadow=true
 sun.position.set(...dir).normalize().multiplyScalar(90)
 sun.userData.angularDiameter=warm?1.98:.88
 if(!night)scene.add(sun,sun.target)
 const fill=new T.HemisphereLight(night?0xa4bcf5:0xdaeaff,0xe5bea2,sky*(section?1.09:1))
 scene.add(fill)
 // Match the two colours used for the parvis at night. These four
 // virtual emitters are illustrative and do not add visible fixtures.
 let parvis=0
 if(night&&!section&&(outside||spec.eye[2]>=20.75)){
   const sources=[
    [[15.92,4.65,26.52],[18.55,3.98,24.18],24.5,.19,.68],
    [[20.86,6.45,36.33],[21.65,3.27,24],167,1.08,1.62],
    [[27.31,8.88,27.37],[23.71,12.43,24.12],151,.266,2.11],
    [[17.33,7.05,33.23],[22.69,4.6,29.16],41.8,1.74,.46],
   ]
   for(const [k,[at,target,power,r,cone]] of sources.entries()){
     const color=k===2?new T.Color(.96,.797,.30):new T.Color(1,.393,.058)
     const angle=Math.min(1.558,Math.acos(.125**(1/(2.45*cone)))*1.33)
     const light=new T.SpotLight(color,power*2.55,37,angle,.914,2)
     light.position.set(...at)
     light.target.position.set(...target)
     light.userData.radius=r
     light.castShadow=true
     scene.add(light,light.target)
     parvis++
   }
   cap-=parvis
 }
 let lights=[]
 for(let i=0;i<values.length;i+=7){
  const x=values[i],y=values[i+1],z=values[i+2],r=values[i+3],g=values[i+4],b=values[i+5],rad=values[i+6]
  if(y>spec.cut||z>spec.crossCut)continue
  const d2=(x-spec.eye[0])**2+(y-spec.eye[1])**2+(z-spec.eye[2])**2
  const power=max(r,g,b)
  const rank=power/(d2+rad*rad+.003)
  if(rank<.00056&&!section)continue
  const lamp=rad<.56&&b<r*.644
  if(night&&!lamp&&r>2.7)continue
  lights.push({rank,x,y,z,r,g,b,rad,power,lamp})
 }
 lights.sort((a,b)=>b.rank-a.rank)
 for(const {x,y,z,r,g,b,rad,power,lamp} of lights.slice(0,cap)){
  const light=new T.PointLight(new T.Color(r/power,g/power,b/power),power*(lamp?1.62:1.39)*(night&&lamp?1.31:1),max(3.2,sqrt(power*240)),2)
  light.position.set(x,y,z)
  light.userData.radius=min(1.8,rad*.43)
  light.castShadow=true
  scene.add(light)
 }
 if(!outside&&!section||night){
  const key=new T.PointLight(0xffe6c2,night?.22:.41,7,2)
  key.userData.radius=.35
  key.castShadow=true
  key.position.set(...spec.eye)
  scene.add(key)
 }
 return parvis+min(lights.length,cap)
}
export async function buildChurch(spec,palette,asset,chosen,limit={}){
 const scene=new T.Scene()
 const surf=await textures(chosen,palette,asset,limit)
 let groups=0,faces=0
 for(const it of chosen.selected){
   const g=surfaceGeometry(it,spec)
   if(!g)continue
   faces+=g.index.count/3
   const mesh=new T.Mesh(g,surf.make(it))
   mesh.castShadow=mesh.receiveShadow=true
   mesh.userData.field=it.entry.area==='saviour'?2:+(it.entry.part==='context')
   mesh.name=[it.entry.area,it.entry.part,it.entry.m].join('/')
   scene.add(mesh)
   groups++
 }
 faces+=caps(scene,spec,chosen.model.sections)
 const lightBytes=await asset('data/rt/lamps.bin')
 const lamps=lightChurch(scene,new Float32Array(lightBytes.buffer,lightBytes.byteOffset,lightBytes.byteLength/4),spec,limit.style,limit.lights)
 if(limit.sky!==false)await environment(asset,scene,spec,limit.style,limit.skySize||2048)
 if(limit.mode!=='full'){
   scene.userData.glows=chosen.model.glows
   const image=await createImageBitmap(new Blob([await asset('data/light.webp')],{type:'image/webp'}))
   const w=1024,h=952
   const cvs=new OffscreenCanvas(w,h),ctx=cvs.getContext('2d',{willReadFrequently:true})
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(image,0,0,w,h)
   image.close()
   const pixel=new Uint8Array(ctx.getImageData(0,0,w,h).data.buffer)
   scene.userData.radiance=new T.DataTexture(pixel,w,h)
   cvs.width=cvs.height=1
 }
 scene.updateMatrixWorld(true)
 return {scene,info:{groups,faces,lamps,maps:surf.count,high:surf.high,bytes:surf.size}}
}
