// Sources in the south elevation share the church axes and pavement zero.
// A mesh pick refers to the released facade group. An atlas pick keeps its
// original block and zero-based row, including the distinct quick block.
import spec from './site.json' with {type:'json'}
import {renderer} from '../surveyRoom/renderer.mjs'
import {unpack,digest,subtract,sum} from '../surveyRoom/geometry.mjs'
export {spec}
export const ref=spec.ref
export const world=xyz=>sum(xyz,spec.origin)
export const local=xyz=>subtract(xyz,spec.origin)
export const siteFolder='data/portals/'
export const cloudBase=1000000
const offsets=spec.clouds.map((_,i)=>spec.clouds.slice(0,i).reduce((a,b)=>a+b.n,0))
export function decodeAddress(s=''){
 const match=/^portico([0-4])\.(0|[1-9]\d{0,5})$/.exec(s)
 if(!match)return
 const a=+match[1],b=+match[2]
 if(b>=spec.clouds[a].n)return
 return {block:a,row:b,id:cloudBase+offsets[a]+b}
}
export const asCode=(block,row)=>spec.clouds[block].k+'.'+row
export async function checked(bytes,hash){
 if(globalThis.crypto?.subtle&&await digest(bytes)!==hash)
   throw Error('The files come from different editions. Please reload.')
 return bytes
}
export async function readBlock(bytes,block){
 const {sha,n}=spec.clouds[block]
 await checked(bytes,sha)
 const raw=await unpack(bytes)
 if(raw.length!==12*n)throw Error('Incomplete observation set')
 const q=new Int16Array(raw.buffer,raw.byteOffset,6*n)
 // X, Y, Z in mm. Signed shift in tenths of mm, RGB565, flag.
 for(let b=0;b<6;b++)for(let i=1+b*n;i<(b+1)*n;i++)q[i]+=q[i-1]
 // Reorder for the shared renderer. Keep the signed depth difference
 // exactly and use absolute mm for the optional colour ramp only.
 for(let j=0;j<n;j++){
    const d=q[3*n+j]
    if(d===-32768||q[5*n+j])throw Error('Unexpected missing comparison')
    q[3*n+j]=q[4*n+j];q[4*n+j]=d;q[5*n+j]=Math.round(Math.abs(d)/10)
 }
 return {q,n,start:cloudBase+offsets[block],part:String(block),k:'depth'}
}
export function observation(q,n,j,part){
 const block=Number(part)
 const xyz=[q[j],q[j+n],q[j+2*n]].map(v=>v/1000)
 const signed=q[4*n+j]/10
 return {kind:'cloud',ordinal:j,block,atlas:asCode(block,j),xyz,signed,
   rgb565:q[3*n+j]&65535,mm:Math.abs(signed)}
}
export function projectedPoint(p){
 // The saved shift is along the courtyard Z axis. To move a point onto
 // the hit, travel along the acquisition ray, including its X and Y terms.
 const diff=subtract(p.xyz,ref.centre)
 const xyz=sum(p.xyz,diff,p.signed*.001/diff[2])
 return {kind:'ray',block:p.block,ordinal:p.ordinal,atlas:p.atlas,signed:p.signed,xyz}
}
export const facadeRenderer=binary=>renderer(binary,{key:'facade',spec,observation})
export async function bind(reader,base,zone){
 await Promise.all([checked(base,spec.prefix),checked(zone,spec.zone)])
 await reader.mesh(base,await unpack(zone),new Uint8Array(spec.faces))
}
export const meshKey=p=>'m'+[p.ordinal,...p.weights].map(i=>i.toString(36)).join('.')
export function parseFace(code=''){
 if(!/^m[0-9a-z]{1,4}\.[0-9a-z]{1,4}\.[0-9a-z]{1,4}$/.test(code))return
 const [id,a,b]=code.slice(1).split('.').map(v=>parseInt(v,36))
 if(id<1||id>spec.faces||a+b>1e6)return
 return {id,a,b}
}
export function replay(r,code){
 const addr=decodeAddress(code)
 if(addr)return r.resolve(addr.id)
 const f=parseFace(code)
 if(f)return r.resolve(f.id,null,[f.a,f.b])
}
export const extents=[-7.89,-.34,-2.38,7.77,20.93,1.37]
export const locations={
 front:{name:'Twin portals',center:[0,9.72,-.36],az:0,tilt:0,width:17.8,height:23.7},
 entry:{name:'Open doorway',center:[-2.65,4.12,-.68],az:13,tilt:4,width:7.18,height:10.4},
 sealed:{name:'Sealed doorway',center:[2.66,4.55,-.71],az:-17,tilt:3,width:7.25,height:10.35},
 join:{name:'Paired capitals',center:[0,4.25,-.36],az:24,tilt:8,width:3.61,height:3.79},
 shaft:{name:'West columns',center:[-4.62,2.74,-.59],az:36,tilt:8,width:3.25,height:5.34},
 arches:{name:'Carved arches',center:[.03,6.641,-.28],az:-3,tilt:-8,width:12.6,height:6.2},
 sill:{name:'Window ledge',center:[2.46,11.52,-.49],az:-12,tilt:13,width:5.79,height:5.93},
 windows:{name:'Window arches',center:[0,15.19,-.61],az:0,tilt:-8,width:13.31,height:10.1},
 cut:{name:'Threshold plan',center:[0,1.345,-.48],az:0,tilt:90,width:11.75,height:3.25,axis:2,side:1,level:1.49},
 cross:{name:'Central section',center:[0,9.45,-.44],az:81,tilt:5,width:5.17,height:23.9,axis:1,side:1,level:.02}
}
