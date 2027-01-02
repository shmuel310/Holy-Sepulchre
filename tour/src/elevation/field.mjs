// The two reconstructions face east. The grids use different
// resolutions of one reference photograph. Coordinates returned by
// this module follow the Edicule in church axes, relative to (3.258,0,0).
import spec from './site.json' with {type:'json'}
import fit from '../../bake/elevation/cells.json' with {type:'json'}
import {renderer} from '../surveyRoom/renderer.mjs'
import {unpack,subtract,sum,separation} from '../surveyRoom/geometry.mjs'
import {nearestOnTriangle} from '../portals/sightline.mjs'
import {checked,meshKey} from '../portals/fabric.mjs'

export {spec,fit,meshKey}
export const siteFolder='data/elevation/'
export const local=point=>subtract(point,spec.origin)
export const world=point=>sum(point,spec.origin)
export const church=([right,up,depth])=>[depth,up,-right]
export const front=([east,up,south])=>[-south,up,east]
const ref=church(fit.high.centre)
const n=spec.stats.count
const cellBase=1000000,lowerBase=2000000
const split=spec.clouds[0].n
export const atlas=idx=>'eastface'+(idx<split?'0.'+idx:'1.'+(idx-split))
export function indexAt(str){
 const m=/^eastface([01])\.(0|[1-9]\d{0,4})$/.exec(str)
 if(!m||+m[2]>=spec.clouds[+m[1]].n)return -1
 return (m[1]==='1'?split:0)+Number(m[2])
}
export function gridPoint(i,z,{centre,scale}){
 const w=Math.floor(6.12*scale)+1
 const u=-3.06+i%w/scale,v=6.975-Math.floor(i/w)/scale
 const [x,y,d]=centre
 return [z,v+(y-v)*z/d,-(u+(x-u)*z/d)]
}
export function incidence(a,shift){
 const vector=subtract(a,ref)
 return sum(a,vector,shift/vector[0])
}
export const readerFor=binary=>renderer(binary,{key:'edicule',spec,
 observation:(q,num,j,part)=>({kind:part,ordinal:j})})
export async function mesh(reader,base,zone){
 await Promise.all([checked(base,spec.prefix),checked(zone,spec.zone)])
 await reader.mesh(base,await unpack(zone),new Uint8Array(spec.faces))
}
export function field(raw,table){
 if(raw.length!==n*22||table.length!==n*6)throw Error('Incomplete east elevation')
 const channel=(type,j)=>new type(raw.buffer,raw.byteOffset+4*n*j,n)
 const A=channel(Uint32Array,0),B=channel(Uint32Array,1)
 const Z=channel(Float32Array,2),Z2=channel(Float32Array,3)
 const triangles=channel(Int32Array,4),order=channel(Uint16Array,5)
 const heads=new Map(),lower=new Uint32Array(n),counts=new Uint16Array(n)
 const depth=new Int16Array(n*6),reverse=new Int32Array(n)
 const gap=new Uint16Array(n)
 for(let id=0;id<n;id++){
   const key=B[id],j=heads.get(key)??id
   if(j===id)heads.set(key,j)
   counts[j]++
   lower[id]=j
   reverse[order[id]]=id
   const a=gridPoint(A[id],Z[id],fit.high),b=gridPoint(key,Z2[id],fit.low)
   const d=separation(a,b)
   gap[id]=Math.round(d*1000)
   if(!(d<.065001))throw Error('Mismatched depth grids')
   const signed=table[3*n+id]
   if((signed===-32768)!==(triangles[id]===-1))throw Error('Inconsistent comparison')
   for(let k=0;k<3;k++)if(Math.abs(table[k*n+id]-a[k]*1000)>.501)throw Error('Wrong atlas order')
   for(let k=0;k<3;k++)depth[k*n+id]=table[k*n+id]
   depth[3*n+id]=table[4*n+id]
   depth[4*n+id]=signed
   depth[5*n+id]=signed===-32768?0:Math.round(Math.abs(signed)/10)
 }
 if(heads.size!==fit.unique)throw Error('Incomplete lower grid')
 const coarse=new Int16Array(6*heads.size)
 const originals=Uint32Array.from(heads.values())
 // One disk per lower-resolution cell. Use the colour of the closest
 // retained upper neighbour for orientation. No additional photograph.
 const nearest=new Map()
 for(let i=0;i<n;i++){
   const j=nearest.get(B[i])
   if(j===undefined||gap[i]<gap[j])nearest.set(B[i],i)
 }
 for(let j=0;j<originals.length;j++){
   const i=nearest.get(B[originals[j]])
   originals[j]=i
   const p=gridPoint(B[i],Z2[i],fit.low)
   for(let k=0;k<3;k++)coarse[k*heads.size+j]=Math.round(p[k]*1000)
   coarse[3*heads.size+j]=table[4*n+i]
   coarse[5*heads.size+j]=gap[i]
 }
 function decode(i,side='high'){
   if(!Number.isInteger(i)||i<0||i>=n)return
   const high=gridPoint(A[i],Z[i],fit.high),low=gridPoint(B[i],Z2[i],fit.low)
   const signed=table[3*n+i]===-32768?null:table[3*n+i]/10
   const name=atlas(i)
   const row={kind:side,ordinal:i,atlas:name,code:(side==='low'?'b':'')+name,
     xyz:side==='low'?low:high,high,low,signed,triangle:triangles[i],
     count:counts[lower[i]],index:order[i],gap:separation(high,low),fine:A[i],coarse:B[i]}
   if(signed!==null)row.ray=incidence(high,signed*.001)
   return row
 }
 function identify(p){
   if(!p)return
   if(p.kind==='model')return {...p,code:meshKey(p)}
   return p.kind==='low'?decode(originals[p.ordinal],'low'):decode(p.ordinal)
 }
 function locate(reader,i){
   const point=decode(i)
   if(!point||point.signed===null)return
   const id=point.triangle-fit.offset+1
   const {weights,distance}=nearestOnTriangle(point.ray,reader.face(id).corners)
   const p=identify(reader.resolve(id,null,weights))
   return {...p,rounding:distance,paired:point.code,triangle:point.triangle}
 }
 function load(reader){
   reader.scan({q:depth,n,k:'high',part:'high',start:cellBase})
   reader.scan({q:coarse,n:heads.size,k:'low',part:'low',start:lowerBase})
 }
 return {decode,identify,locate,load,depth,coarse,originals,gap,reverse,triangles}
}
export async function readField(packed,blocks){
 const source=await unpack(await checked(packed,fit.sha))
 const table=new Int16Array(6*n)
 for(let i=0;i<2;i++){
   const c=spec.clouds[i],count=c.n
   const b=await unpack(await checked(blocks[i],c.sha))
   if(b.length!==count*12)throw Error('Incorrect atlas packet')
   const q=new Int16Array(b.buffer,b.byteOffset,count*6)
   for(let j=0;j<6;j++){
     const at=n*j+(i?split:0)
     let v=0
     for(let k=0;k<count;k++)table[at+k]=(v+=q[count*j+k])
   }
 }
 return field(source,table)
}
