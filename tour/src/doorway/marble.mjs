// Orthographic cutaway of the detailed chapel entrance. Model coordinates
// inside this module are in metres north, up and east. Position data in a
// saved reading or sent to the church is always in the main church frame.
import {MeshoptDecoder as D} from 'meshoptimizer'
import {sectionsOf,hatch} from './cutaway.mjs'
import {chapelDatum,shrineWest} from '../../model/measures.mjs'
const {max,ceil,round,sin,cos,abs,min}=Math
const valid=(value,message='Invalid doorway model')=>{if(!value)throw Error(message)}
const arrays=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
export const worldFromLocal=([x,y,z])=>[z-shrineWest,y,-x]
export const localFromWorld=([x,y,z])=>[-z,y,x+shrineWest]
export const classes=['Outside the study','Inferred','Symmetry assisted','Photo support','Stronger photo support']
export const residuals=['Under 3 mm','3 to 10 mm','10 to 30 mm','30 mm or more']
export function inspectSurface(layer,q){
 const x=round((q[0]+.716)*500),y=round((2.338-q[1])*500)
 if(!layer||!arrays(q,3)||x<0||x>=681||y<0||y>=831)return null
 const i=y*681+x,v=layer.kind[i],k=v&7
 if(!k||abs(layer.front[i]/10000-q[2])>.006)return null
 const depth=layer.front[i]/10000,observed=k>2?layer.observed[i]/10000:null
 return {column:x,row:y,kind:k,category:classes[k],support:v>>3,depth,observed,
   difference:observed==null?null:(layer.front[i]-layer.observed[i])/10}
}
export async function unpackSupport(bytes){
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 const data=new Uint8Array(await new Response(stream).arrayBuffer())
 const n=681*831
 const view=new DataView(data.buffer)
 valid(data.length===8+5*n&&view.getUint32(0)===0x46524e31&&view.getUint16(4,true)===681&&view.getUint16(6,true)===831,'Invalid doorway support')
 const kind=data.subarray(8,8+n)
 function decode(offset){
   const a=new Int16Array(n)
   for(let y=0;y<831;y++){
     let d=0
     for(let x=0,i=y*681;x<681;x++,i++){
       const b=data[offset+i]+256*data[offset+n+i]
       d+=(b>>>1)^-(b&1)
       a[i]=d+(y?a[i-681]:0)
     }
   }
   return a
 }
 const front=decode(8+n),observed=decode(8+n*3)
 let count=0,observations=0,strong=0,mirror=0
 for(let i=0;i<n;i++){
   const k=kind[i]&7,h=kind[i]>>3
   valid(k<5&&h<=5&&(k>2?h>=2:h===0&&observed[i]===0),'Invalid support class')
   if(k)count++
   if(k>2)observations++
   if(k===4)strong++
   if(k===2)mirror++
 }
 valid(count===304987&&observations===159594&&strong===138110&&mirror===32690,'Incomplete doorway support')
 return {kind,front,observed}
}
export function basis(az,tilt){
 const a=sin(az),b=cos(az),c=sin(tilt),d=cos(tilt)
 return [[b,0,-a],[-a*c,d,-b*c],[a*d,c,b*d]]
}
export function projectPoint([x,y,z],view){
 const [a,b,c]=view.center,rows=view.rows||basis(view.az,view.tilt)
 const [u,v,d]=rows.map(r=>(x-a)*r[0]+(y-b)*r[1]+(z-c)*r[2])
 return [view.w/2+u*view.scale,view.h/2-v*view.scale,d]
}
export function unproject(x,y,d,view){
 const u=(x-view.w/2)/view.scale,v=(view.h/2-y)/view.scale
 const rows=view.rows||basis(view.az,view.tilt)
 return view.center.map((s,i)=>s+rows[0][i]*u+rows[1][i]*v+rows[2][i]*d)
}
// Shared decoded colours use sRGB as in the door photograph. Preserve the
// fine photographic maps. Tiled stone maps are adjusted for their mean.
const rear=new Set(['benchStone','grain','benchTrim','eastLip','komnenos'])
const averages={marble:[198,178,154],bronzed:[132,84,20],metal:[84,73,62]}
export async function openTexture(image,key){
 const blob=new Blob([image],{type:'image/webp'})
 let source,url
 try{
   if(typeof createImageBitmap==='function')source=await createImageBitmap(blob)
   else{
     url=URL.createObjectURL(blob)
     source=new Image();source.src=url
     await source.decode()
   }
   const factor=rear.has(key)?.5:1
   const w=Math.ceil(source.width*factor),h=Math.ceil(source.height*factor)
   valid(w>1&&h>1&&w*h<=6500000,'Incomplete marble image')
   const canvas=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas')
   if(canvas.width!==w)canvas.width=w
   if(canvas.height!==h)canvas.height=h
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   ctx.drawImage(source,0,0,w,h)
   const data=ctx.getImageData(0,0,w,h).data
   canvas.width=canvas.height=1
   return {w,h,data}
 }finally{
   source?.close?.()
   if(url)URL.revokeObjectURL(url)
 }
}
export async function createMarble({info,geometry,wasm,support,image,sections,decode=openTexture,grid:inputGrid}){
 const [{instance},layer,section]=await Promise.all([WebAssembly.instantiate(wasm),inputGrid||unpackSupport(support),sectionsOf(sections),D.ready])
 const mask=new Uint8Array(1448*1520)
 let prior
 valid(info.shrineWest===shrineWest&&info.chapelDatum===chapelDatum)
 const {memory,__heap_base,begin,transform,triangles}=instance.exports
 valid(geometry.byteLength===info.bytes&&info.vertices===190699&&info.triangles===332534&&info.groups.length===37)
 const maxPixels=2457600,maxShadow=1900
 let end=__heap_base.value
 const alloc=n=>{const at=end;end+=ceil(n/16)*16;return at}
 const dest=alloc(maxPixels*4),depth=alloc(maxPixels*4),shadow=alloc(maxShadow*maxShadow*4)
 const scratch=alloc(82940*48),params=alloc(24*4)
 const mapArea=layer.kind.length
 const flags=alloc(mapArea),front=alloc(2*mapArea),observed=alloc(2*mapArea)
 const groups=[]
 const maps=new Map()
 const sources=Object.freeze({marble:1024*1024,bronzed:768*768,metal:768*768,trumpets:1254*565,'surface/angelDoor':2002*3036,
   benchStone:1360*680,grain:384*384,benchTrim:864*780,eastLip:466*71,komnenos:926*931})
 for(const k of info.maps){
   valid(Object.hasOwn(sources,k)&&!maps.has(k))
   maps.set(k,{at:alloc(4*sources[k])})
 }
 for(const g of info.groups){
   valid([g.count,g.faces,...g.vertices,...g.indices].every(Number.isInteger)&&g.count>0&&g.count<=82940&&g.faces>0&&g.faces<=161454&&g.us>0&&
       [g.center,g.scale,g.tint].every(a=>arrays(a,3))&&maps.has(g.map)&&
       [g.vertices,g.indices].every(v=>arrays(v,2)&&v[0]>=0&&v[1]>v[0]&&v[1]<=geometry.length))
   groups.push({g,vertices:alloc(g.count*16),indices:alloc(g.faces*12),params:alloc(16*4)})
 }
 valid(end<=112*1024**2,'Local model exceeds memory limit')
 memory.grow(max(0,ceil((end-memory.buffer.byteLength)/65536)))
 const buffer=memory.buffer,bytes=new Uint8Array(buffer)
 bytes.set(layer.kind,flags)
 new Int16Array(buffer,front,mapArea).set(layer.front)
 new Int16Array(buffer,observed,mapArea).set(layer.observed)
 const grid={kind:bytes.subarray(flags,flags+mapArea),front:new Int16Array(buffer,front,mapArea),
             observed:new Int16Array(buffer,observed,mapArea)}
 for(const [k,t] of maps){
   const {w,h,data}=await decode(await image(k),k)
   valid(w>1&&h>1&&w*h<=sources[k]&&w*h*4===data.length,'Unsupported marble image dimensions')
   t.w=w;t.h=h
   bytes.set(data,t.at)
 }
 for(const {g,vertices,indices,params}of groups){
   D.decodeVertexBuffer(bytes.subarray(vertices,vertices+16*g.count),g.count,16,geometry.subarray(...g.vertices))
   D.decodeIndexBuffer(bytes.subarray(indices,indices+12*g.faces),3*g.faces,4,geometry.subarray(...g.indices))
   const ix=new Uint32Array(buffer,indices,3*g.faces)
   for(let i=0;i<ix.length;i++)valid(ix[i]<g.count)
   const center=g.center.slice()
   center[0]+=info.shrineWest
   const tex=maps.get(g.map)
   const mean=averages[g.map]
   const tint=g.tint.map((t,i)=>mean?t*235/mean[i]:t*1.085)
   new Float32Array(buffer,params,16).set([...center,...g.scale,g.us,...tint,tex.w,tex.h,Number(g.art)])
 }
 const vp=new Float32Array(buffer,params,24)
 const zbuffer=new Float32Array(buffer,depth,maxPixels)
 let view
 function draw(input){
   const {w,h,center,az,tilt,scale,angle,incidence,mode=1,height=1.312,line=false,cut=false,shadowSize=1550}=input
   valid(Number.isInteger(w)&&Number.isInteger(h)&&min(w,h)>0&&w*h<=maxPixels&&scale>0&&
     Number.isInteger(shadowSize)&&shadowSize>=0&&shadowSize<=maxShadow&&arrays(center,3)&&
     [az,tilt,angle,incidence,scale,height].every(Number.isFinite),'Invalid relief view')
   const rows=basis(az,tilt)
   view={...input,rows,height}
   const edge=max(.001,1.9/scale)
   vp.set([w/2,h/2,scale,...center,...rows.flat(),cos(angle),sin(angle),incidence,height,edge,edge*3,Number(cut),Number(line)])
   begin(dest,depth,shadow,scratch,w,h,shadowSize,params,mode,flags,front,observed)
   for(let pass=shadowSize?1:0;pass>=0;pass--)for(const g of groups){
      transform(g.vertices,g.g.count,g.params,pass)
      triangles(g.indices,3*g.g.faces,maps.get(g.g.map).at,g.params,pass)
   }
   const pixels=new Uint8ClampedArray(buffer,dest,w*h*4)
   if(cut&&input.hatch!==false){
     const mm=round((height-chapelDatum)*1000)
     if(prior!==mm){section(mm,mask);prior=mm}
     hatch(view,pixels,zbuffer,mask)
   }
   return pixels
 }
 return {
   draw,grid,bytes:bytes.length,
   depth:()=>zbuffer.subarray(0,view.w*view.h),
   project:q=>projectPoint(q,view),pick:(x,y)=>pick(view,zbuffer,grid,x,y)
 }
}
export function pick(view,zbuffer,grid,x,y){
 if(!view||!Number.isFinite(x)||!Number.isFinite(y))return null
 const {w,h}=view
 x=round(x);y=round(y)
 if(x<0||x>=w||y<0||y>=h)return null
 const i=y*w+x,d=zbuffer[i]
 if(d< -1e4)return null
 let edge=false
 for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
   if(x+a<0||x+a>=w||y+b<0||y+b>=h||abs(zbuffer[i+b*w+a]-d)>max(.02,4/view.scale))edge=true
 }
 const q=unproject(x,y,d,view)
 return {pixel:[x,y],xyz:worldFromLocal(q),local:q,edge,cell:inspectSurface(grid,q)}
}
