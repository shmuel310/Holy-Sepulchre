// All cardinals follow the church model. Distances are local metres,
// except in the archived 6-channel scan streams, which use millimetres.
import {openMesh,ready,firstLevel,fineLevel} from '../mesh.mjs'
import release from './release.json' with {type:'json'}
import meta from '../helena-metrics.json' with {type:'json'}
export {release,meta}
export const methods=['stereo','lidar']
export const labels=['NW','SW','NE','SE']
export const names=['Northwest','Southwest','Northeast','Southeast']
export const cloudStart={stereo:2000000,lidar:6000000}

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const sum=(a,b,t=1)=>a.map((v,i)=>v+t*b[i])
export const subtract=(a,b)=>sum(a,b,-1)
export const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0)
export const separation=(a,b)=>Math.hypot(...subtract(a,b))
export const absolute=p=>sum(p,release.origin)
export function shaft(i,y){
 const [x,z,,top]=release.columns[i],f=release.flanks[i]
 const t=clamp((y-f[0])/(top-f[0]),0,1)
 return [x+f[3]+t*(f[5]-f[3]),z+f[4]+t*(f[6]-f[4]),
         f[1]+t*(f[2]-f[1])+f[7]*Math.sin(Math.PI*t)]
}
export function projectBasis(azimuth,tilt){
 const a=azimuth*Math.PI/180,b=tilt*Math.PI/180
 const c=Math.cos(a),s=Math.sin(a),u=Math.sin(b),v=Math.cos(b)
 return [[c,0,-s],[-s*u,v,-c*u],[s*v,u,c*v]]
}
export function project(world,frame){
 const {center,basis,scale,w,h}=frame,p=subtract(world,center)
 return [(w-1)*.5+scale*dot(p,basis[0]),(h-1)*.5-scale*dot(p,basis[1]),dot(p,basis[2])]
}
export function unproject(x,y,z,frame){
 const {center,basis,scale,w,h}=frame
 return sum(sum(sum(center,basis[0],(x-(w-1)*.5)/scale),basis[1],((h-1)*.5-y)/scale),basis[2],z)
}
export function sampleData(bytes,k,part){
 const info=meta[k],offset=part==='rest'?info.sample:0
 const n=part==='rest'?info.count-offset:info.sample
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 if(bytes.length!==n*12+8||dv.getUint32(0,true)!==0x34504843||dv.getUint32(4,true)!==n)
   throw Error(`Invalid ${k} ${part} point packet`)
 const q=new Int16Array(bytes.buffer,bytes.byteOffset+8,n*6)
 for(let j=0;j<q.length;j+=n)for(let i=j+1;i<j+n;i++)q[i]+=q[i-1]
 return {k,part,n,q,start:cloudStart[k]+offset}
}
export function point(q,n,j,k,ordinal){
 return {kind:k,ordinal,xyz:[q[j]*.001,q[j+n]*.001,q[j+2*n]*.001],
   rgb565:q[j+3*n]&65535,previous:q[j+4*n],mm:q[j+5*n]}
}
export const keyOf=t=>t.chart||(t.texture==='plain'?'grain':t.texture)
export async function* triangles(stone,detail,mask,spec=release,selection='helena'){
 await ready
 const model=openMesh(stone)
 if(mask.byteLength!==spec.faces)throw Error('Wrong triangle mask')
 let first=1,count=0,checks=[0,0,0,0,0]
 for(const e of model.details){
   if(e.area!==selection)continue
   const coarse=firstLevel(e,model.body)
   const {packed,index}=fineLevel(e,detail,coarse.packed)
   if(index.length!==e.ic||packed.length!==e.count*16)throw Error('Incomplete area mesh')
   const center=subtract(e.center,spec.origin),t=model.textures[e.m]
   let support=false
   for(let i=0;i<e.ic/3;i++){
     const flag=mask[first-1+i]
     if(flag>4)throw Error('Invalid support number')
     if(flag)support=true
     checks[flag]++
   }
   yield {e,t,packed,index,first,center,support,coarse}
   first+=e.ic/3
   count+=e.count
 }
 if(first-1!==spec.faces||count!==spec.vertices||spec.shafts?.some((n,i)=>checks[i+1]!==n))
   throw Error('The mesh is from a different edition')
}
export function vertex(packed,i,center,scale){
 const p=new Int16Array(packed.buffer,packed.byteOffset+16*i,3)
 return center.map((x,j)=>x+scale[j]*p[j])
}
export async function unpack(bytes){
 if(bytes[0]!==31||bytes[1]!==139)return bytes
 // WebKit can reject blob: reads in a worker under file://. Keep the
 // compressed mesh and scan packets in memory throughout decompression.
 const input=new ReadableStream({start(c){c.enqueue(bytes);c.close()}})
 const stream=input.pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(stream).arrayBuffer())
}
export async function digest(bytes){
 const d=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,'0')).join('')
}
