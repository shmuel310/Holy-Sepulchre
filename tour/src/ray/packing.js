// Convert only the visible and likely reflecting/occluding surfaces into
// the compact ThreeRT layout. Vertices and texture pixels remain shared.
import * as THREE from 'three'
import {probes,siteOf} from './rooms.js'
const {min,max,round,sqrt,abs}=Math
export function attachLighting(chosen,light){
 if(new DataView(light.buffer,light.byteOffset,4).getUint32(0)!==0x564c5432)throw Error('Unknown field format')
 const entries=new Map(chosen.selected.map(it=>[it.entry,it]))
 let off=4
 for(const e of chosen.model.details){
   const {initial,count}=e
   const it=entries.get(e)
   const extra=light[off++],fine=it?.detail&&count!==initial
   const n=fine?count:initial,k=fine?initial:0,step=initial+(count!==initial?count:0)
   if(it){
     if(n*16!==it.rgba.length)throw Error('Mismatched vertices')
     it.fields=light.subarray(off+k,off+k+n)
     if(extra)it.pools=light.subarray(off+step+2*k,off+step+2*k+2*n)
   }
   off+=step*(extra?3:1)
 }
 if(off!==light.length)throw Error('Incorrect lighting layout')
}
function oct(x,y,z){
 const r=1/(abs(x)+abs(y)+abs(z)||1)
 x*=r;y*=r
 if(z<0){let f=x;x=(1-abs(y))*(x<0?-1:1);y=(1-abs(f))*(y<0?-1:1)}
 return (round(x*32767)&65535)|(round(y*32767)<<16)
}
const sat=x=>min(1,max(0,x))
const q8=x=>round(255*sat(x))
const rise=x=>{x=sat(x);return x*x*(3-2*x)}
function incident(f,i,x,y,z,spec){
 let r=.87,g=.76,b=.62,lit=1
 if(f){
  const j=i*8
  r=f[j];g=f[j+1];b=f[j+2];lit=f[j+6]
  if(spec.mood===1){
   const w=f[j+3]
   r*=.755+.415*w;g*=.646+.422*w;b*=.684+.265*w;lit=f[j+7]
  }else if(spec.mood===2){
   const w=f[j+3]
   r*=.145+1.273*w;g*=.212+.874*w;b*=.418+.261*w;lit=0
   if(f[j+4]||f[j+5]){
    const court=rise((z-23.23)*1.32)*(1-rise((z-28.6)*.138))*(1-rise((abs(x-20)-5.7)*.287))
    const deep=(1-rise((y-4.25)*.377))*rise(y*1.25)*court
    const soft=1-.57*rise((y-13.4)*.227)
    const bounce=deep*rise((x-14.5)*.403)*(1-rise((x-23.5)*.313))*.664
    const l=f[j+4]*soft*(.911+.035*court),u=f[j+5]*soft*(.83+.261*rise((x-19)*.195))
    r+=2.02*l+1.93*u+1.48*bounce
    g+=.793*l+1.597*u+.503*bounce
    b=b*(1-.683*court*rise(11.3*(f[j+4]+f[j+5])))+.118*l+.602*u+.036*bounce
   }
  }
 }
 return q8(sqrt(r)*.322)|(q8(sqrt(g)*.322)<<8)|(q8(sqrt(b)*.322)<<16)|(q8(lit)<<24)
}
function materialTable(scene){
 const ids=new Map(),maps=new Map()
 let bytes=4
 function texture(map){
   if(!map||maps.has(map))return
   const {width,height}=map.image
   const size=width*height*4
   if(size!==map.image.data.byteLength)throw Error('Missing texture pixels')
   maps.set(map,bytes/4);bytes+=size
 }
 texture(scene.environment)
 texture(scene.userData.radiance)
 for(const item of scene.children)if(item.isMesh){
    const m=item.material
    if(ids.has(m))continue
    ids.set(m,ids.size)
    texture(m.map);texture(m.normalMap)
 }
 const pixels=new Uint8Array(bytes)
 pixels.fill(255,0,4)
 for(const [map,offset] of maps)pixels.set(map.image.data,offset*4)
 const mats=new Float32Array(16*ids.size),words=new Uint32Array(mats.buffer)
 for(const [m,i] of ids){
   const offset=i*16,map=m.map,normal=m.normalMap
   mats.set([m.color.r,m.color.g,m.color.b,m.emissive?.r||m.emissive?.g||m.emissive?.b?m.emissiveIntensity:0],offset)
   mats.set([m.metalness,m.roughness,m.normalScale?.x||0,m.userData.grain??1],offset+4)
   for(const [slot,tex] of [[8,map],[12,normal]]){
     words.set([maps.get(tex)||0,tex?.image.width||1,tex?.image.height||1,(tex?.wrapS===THREE.RepeatWrapping?1:0)|(m.alphaTest>0?2:0)|(m.transparent?4:0)|(m.userData.opal?8:0)|(m.userData.cup?16:0)|(m.userData.sheet?32:0)|(m.userData.section?64:0)|(m.userData.vertical?128:0)],offset+slot)
   }
 }
 return {ids,pixels,mats,sky:maps.get(scene.environment)||0,atlas:maps.get(scene.userData.radiance)||0}
}
function lampTable(scene){
 let list=[]
 for(const l of scene.children)if(l.isPointLight||l.isSpotLight){
   const {position:p,color:c,intensity:j}=l
   let dir=l.target?l.target.position.clone().sub(p).normalize():new THREE.Vector3(0,1,0)
   list.push(p.x,p.y,p.z,l.userData.radius||.1,c.r*j,c.g*j,c.b*j,l.isSpotLight?Math.cos(l.angle):-2,dir.x,dir.y,dir.z,l.isSpotLight?Math.cos(l.angle*(1-l.penumbra)):0)
 }
 return new Float32Array(list)
}
// Convert lamp apertures to a compact list for each screen tile. They
// use the same position and falloff as the glows on the walk. Depth is
// tested at every illuminated pixel before compositing, never screen-wide.
function project(glows,cam,spec,w,h){
 if(!spec.walk||spec.cut<100||!glows?.length)return
 const n=Math.ceil(w/16),rows=Math.ceil(h/16)
 const tiles=Array.from({length:n*rows},()=>[])
 const apertures=[]
 const lens=.66*h/Math.tan(cam.fov*Math.PI/360)
 for(let [,x,y,z,r,R,G,B,p] of glows){
   const pos=new THREE.Vector3(x,y,z).applyMatrix4(cam.matrixWorldInverse)
   const d=-pos.z
   if(d<cam.near||d>38)continue
   const distance=pos.length()
   pos.applyMatrix4(cam.projectionMatrix)
   const u=(pos.x+1)*w*.5-.5,v=(1-pos.y)*h*.5-.5
   const portico=spec.mood===2&&z>26.4&&z<26.5&&x>15.8&&x<15.9
   const a=r*lens/d*(portico?2.55:1)
   if(a<.47||u+a<0||v+a<0||u-a>=w||v-a>=h)continue
   const power=p*(portico?3.925:.969)*(spec.mood===2?1.113:1)*2**(.459*spec.adjust)
   const index=apertures.length
   apertures.push([u,v,1/(a*a),distance-min(.155,.466*r),R*power,G*power,B*power,0])
   const i0=max(0,Math.floor((u-a)/16)),j0=max(0,Math.floor((v-a)/16))
   const i1=min(n-1,Math.floor((u+a)/16)),j1=min(rows-1,Math.floor((v+a)/16))
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)tiles[j*n+i].push(index)
 }
 if(!apertures.length)return
 const starts=tiles.length+1,items=tiles.reduce((a,b)=>a+b.length,0),base=starts+items
 const lut=new Uint32Array(base+apertures.length*8)
 let offset=starts
 for(let i=0;i<tiles.length;i++){
    lut[i]=offset
    for(const q of tiles[i])lut[offset++]=base+8*q
 }
 lut[tiles.length]=offset
 const data=new Float32Array(lut.buffer)
 for(let i=0;i<apertures.length;i++)data.set(apertures[i],base+8*i)
 return lut
}
export function studio(table,scene,camera,spec,w,h){
 const block=project(scene.userData.glows,camera,spec,w,h)
 if(block){
    const f=new Uint8Array(table.pixels.length+block.byteLength)
    f.set(table.pixels)
    const at=table.pixels.byteLength
    f.set(new Uint8Array(block.buffer),at)
    table.pixels=f
    table.tiles=at/4
 }
 table.numLights=table.lamps.length/12
 const lamps=new Float32Array(table.lamps.length+probes.length*12)
 lamps.set(table.lamps)
 for(let i=0;i<probes.length;i++)lamps.set(probes[i],(i+table.numLights)*12)
 table.lamps=lamps
}
export async function prepareTree(scene,spec,code){
 const {instance:{exports:x}}=await WebAssembly.instantiate(code)
 const meshes=scene.children.filter(it=>it.isMesh)
 const total=meshes.reduce((n,m)=>n+(m.geometry.index?.count||m.geometry.attributes.position.count)/3,0)
 const nv=meshes.reduce((n,m)=>n+m.geometry.attributes.position.count,0)
 if(total<1||nv<3)throw Error('Empty scene')
 const ptr=x.geometry(total)
 if(!ptr)throw Error('Scene too large for this device')
 const input=new Float32Array(x.memory.buffer,ptr,total*9)
 const table=materialTable(scene),lamps=lampTable(scene)
 const index=new Uint32Array(3*total),vtx=new Float32Array(nv*8),vi=new Uint32Array(vtx.buffer)
 let f=0,v=0
 for(const m of meshes){
   const g=m.geometry,{position,normal,uv,color}=g.attributes
   const p=position.array,n=normal.array,t=uv?.array,r=color?.array
   const ids=g.index?.array,M=table.ids.get(m.material)
   for(let i=0;i<position.count;i++){
     let b=8*(v+i),j=3*i
     vi[b]=oct(n[j],n[j+1],n[j+2]);vi[b+1]=M
     vtx[b+2]=t?t[i*2]:0;vtx[b+3]=t?t[i*2+1]:0
     vtx[b+4]=r?r[j]:1
     vi[b+6]=siteOf(p[j],p[j+1],p[j+2])
     vi[b+7]=m.userData.field||0
     vi[b+5]=incident(g.userData.incident,i,p[j],p[j+1],p[j+2],spec)
   }
   const count=ids?ids.length:position.count
   for(let i=0;i<count;i++,f++){
     const id=ids?ids[i]:i
     index[f]=v+id
     input[f*3]=p[id*3];input[f*3+1]=p[id*3+1];input[f*3+2]=p[id*3+2]
   }
   v+=position.count
 }
 if(v!==nv||f!==total*3)throw Error('Vertex count mismatch')
 const size=x.build()
 if(!size||x.depth()>44)throw Error('Cannot construct a bounded tree')
 const nodes=new Uint32Array(x.memory.buffer,x.nodes(),size*8).slice()
 const order=new Uint32Array(x.memory.buffer,x.order(),total)
 const tri=new Float32Array(x.memory.buffer,ptr,total*9)
 const leaves=new Float32Array(total*12),id=new Uint32Array(leaves.buffer)
 for(let i=0;i<total;i++){
   const k=order[i],off=k*9,l=12*i
   for(let j=0;j<3;j++){
     const a=tri[off+j]
     leaves[l+j]=a;leaves[l+4+j]=tri[off+3+j]-a;leaves[l+8+j]=tri[off+6+j]-a
     id[l+4*j+3]=index[k*3+j]
   }
 }
 return {nodes,leaves,vtx,mats:table.mats,pixels:table.pixels,lamps,sky:table.sky,atlas:table.atlas,
         skySize:scene.environment?.image.width||0,total,nv,size,depth:x.depth()}
}