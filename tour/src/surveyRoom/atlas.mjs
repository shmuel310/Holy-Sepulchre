import {meta,methods,unpack,digest,absolute,clamp,subtract,separation} from './geometry.mjs'
import {scanIndex} from './index.mjs'
const counts={stereo:119000,lidar:121700}
const hash={stereo:'00ba29ac521ebe9fce827ed08a5f9225236e6507a604d7cfa465f503fe49f32c',
  lidar:'eae75e04557b0f2d0a843b8c643b9f2a6dcefdd8fe06c6836788121cb950391b'}
export const indexFile=k=>'atlas/skip_'+k+'.bin'
export function chapelAtlas(bytes){
 const loaded=new Map()
 async function index(k){
   const b=await bytes(indexFile(k))
   if(globalThis.crypto?.subtle&&await digest(b)!==hash[k])throw Error('Unexpected scan index')
   const gaps=await unpack(b)
   if(gaps.length!==counts[k])throw Error('Corrupt record numbers')
   return scanIndex(k,meta[k].count,gaps)
 }
 return async function codes(marks){
   return Promise.all(marks.map(async p=>{
     const k=p.kind
     if(!methods.includes(k))return null
     if(!loaded.has(k))loaded.set(k,index(k).catch(e=>{loaded.delete(k);throw e}))
     const table=await loaded.get(k)
     return table.encode(p.ordinal)
   }))
 }
}
export function focusOf(marks){
 const first=marks[0].xyz,other=marks.at(-1).xyz
 const d=subtract(other,first),length=separation(first,other)
 const horizontal=Math.hypot(d[0],d[2])
 const center=first.map((x,i)=>x+d[i]/2)
 const az=length&&horizontal>length*.16?Math.atan2(-d[2],d[0])*180/Math.PI:-53
 const tilt=horizontal>length*.37||!length?22:7
 const span=marks.length===1?3.62:clamp(length*2.10,1.12,50)
 const margin=marks.length===1?.92:clamp(length*.75,.35,2.5)
 const crop=[...first.map((x,i)=>Math.min(x,other[i])-margin),...first.map((x,i)=>Math.max(x,other[i])+margin)]
 return {center,az,tilt,span,crop}
}
export function atlasLink(marks,codes){
 if(!marks.length||codes.some(k=>!k))return ''
 const active=[...new Set(marks.map(p=>p.kind))]
 const {center,az,tilt,span}=focusOf(marks)
 const round=n=>Number(n.toFixed(6))
 const params=new URLSearchParams({
   mode:'cloud',plate:'helena',active:active.join(','),study:active[0],
   full:1,colour:active.length===1?'natural':'type',yaw:round(az),tilt,
   focus:absolute(center).map(round).join(','),span:round(span),measure:codes.join('|')})
 return '#atlas?'+params
}
