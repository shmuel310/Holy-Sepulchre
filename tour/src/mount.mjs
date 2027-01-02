// Reversible 2018 interpretation, independent of the survey, reference
// cameras and drawing indices. Customary east, up, south church axes.
import {openMesh,firstLevel,ready} from './mesh.mjs'

export const frameFile='data/elevation/mounted.bin'
export const photoFile='data/elevation/metalwork.webp'
export const sourceName='elevation/metalwork'
export const backSource='surface/medallions'
export const backFile='data/elevation/relief.webp'
// Select the private chart before looking in the worker's byte cache.
// Its texture dimensions, coordinates and material are unchanged.
export function fittedFile(name){
 return name==='data/'+backSource+'.webp'?backFile:name
}
const sum=(a,b)=>{
 const bytes=new Uint8Array(a.length+b.length)
 bytes.set(a);bytes.set(b,a.length)
 return bytes
}
function demand(ok){
 if(!ok)throw Error('The lamp study needs the matching Edicule and light field.')
}
export async function openMount(bytes){
 demand(bytes.length===7870535)
 if(globalThis.crypto?.subtle){
   const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
   demand(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')===
     'd24a23a6dff70d33892374cb0717e1a4a12e2c4af47fbc0a465b1d1f19bec38b')
 }
 await ready
 const {type,base,slots,zone,records,full,motion,body,candle,totals}=openMesh(bytes)
 const original=[3.598,2.238,.043],halo=313,lightIndex=585
 const matches=(a,b)=>b.every((v,i)=>Math.abs(v-a[i])<.000001)
 demand(candle?.length===3&&matches(candle,[3.519,2.3083914,.0810383]))
 function checkHalo(glows){
   const g=glows[halo]
   demand(g?.[0]==='edicule'&&matches(g.slice(1),original)&&g[4]===.179)
 }
 demand(type==='East arch · 2018'&&base===40331738&&slots===2322&&zone===27569701&&records.length===8&&
   totals.join(',')==='2708,31022,9528')
 function part([start,n]){
   demand(Number.isSafeInteger(start)&&Number.isSafeInteger(n)&&start>=0&&n>=0&&start+n<=body.length)
   return body.subarray(start,start+n)
 }
 function verify(entry,array,coarse){
   const target=keep.get(entry.m)
   if(!target||entry.part!=='furnish'||entry.area!=='edicule')return
   let h=2166136261
   for(const v of [array.length,array[0],array[array.length-1]])h=Math.imul(h^v,16777619)
   demand((h>>>0)===(coarse?target.lo:target.hi))
 }
 const keep=new Map()
 let end=zone
 for(const r of records){
   const {low,high,m,slot}=r
   demand(!keep.has(m)&&Number.isInteger(slot)&&slot>=0&&slot<slots)
   keep.set(m,{low:part(low.bits),high:part(high.bits),slot,lo:low.hash,hi:high.hash})
   demand([low,high].every(p=>Number.isInteger(p.count)&&p.count>=0&&p.count%3===0&&
     p.bits[1]>0&&part(p.bin).length<zone)&&low.vis.filter((_,i)=>i%2).reduce((v,n)=>v+n,0)===low.count)
   demand(r.from>=0&&r.to>r.from&&r.to<zone)
   r.start=end
   end+=r.to-r.from+part(high.bin).length
   r.end=end
 }
 function level(item,count,faces){
   demand(item.vertices===count&&item.faces===faces&&item.details.length===16)
   const geometry=part(item.geometry),light=part(item.lighting)
   demand(geometry.length>0&&light.length===count+16)
   let cursor=0,v=0,total=0
   for(const e of item.details){
     const mat=item.textures[e.m]
     demand(e.area==='edicule'&&e.part==='furnish'&&e.packet==='shrine'&&e.fittings===1&&mat&&
       e.m.startsWith('lampStudy_')&&['metal','plain',sourceName].includes(mat.texture)&&
       e.count===e.initial&&e.count>0&&e.count<=count&&e.ic===e.lc&&e.ic>0&&e.ic<=3*faces&&e.ic%3===0&&
       e.start===cursor&&e.start<e.split&&e.split<e.end&&e.end<=geometry.length&&light[v]===0)
     e.lampField=v+1
     v+=e.count+1
     total+=e.ic/3;cursor=e.end
     const {index}=firstLevel(e,geometry)
     for(const n of index)demand(n<e.count)
   }
   demand(cursor===geometry.length&&v===light.length&&total===faces)
   return {...item,geometry,light}
 }
 const draft=level(motion,165450,230412)
 const fine=level(full,406748,605902)
 for(const [i,e] of fine.details.entries()){
   const low=draft.details[i]
   demand(e.m===low.m&&e.vis[0]===524287&&low.vis[0]===524287&&
     e.vis[1]===e.ic&&low.vis[1]===low.ic&&JSON.stringify(fine.textures[e.m])===JSON.stringify(draft.textures[e.m]))
 }
 const cleaned=new WeakMap()
 function clean(mesh,index,coarse,Attribute){
   const e=mesh.entry
   if(e.area!=='edicule'||e.part!=='furnish')return index
   const target=keep.get(e.m)
   if(!target)return index
   if(cleaned.has(index))return cleaned.get(index)
   const bits=coarse?target.low:target.high
   const old=index.array,values=new old.constructor(old.length)
   let w=0
   for(let j=0;j<old.length;j+=3){
     const q=old[j]
     if(bits[q>>3]&(1<<(q&7)))continue
     values[w++]=q;values[w++]=old[j+1];values[w++]=old[j+2]
   }
   const result=w===old.length?index:new Attribute(values.subarray(0,w),1)
   cleaned.set(index,result)
   return result
 }

 // A ray worker receives isolated buffers. Modify only its copy. The
 // optional Rotunda must already have been inserted, in its own order.
 function replace(name,bytes,large){
   const variant=large?fine:draft
   if(name==='data/rt/lamps.bin'){
     demand(bytes.byteLength===783*28)
     const result=new Uint8Array(bytes)
     const data=new Float32Array(result.buffer,lightIndex*28,7)
     demand(matches(data,original))
     data.set(candle)
     return result
   }
   if(name==='data/rt/lighting.bin')return sum(bytes,variant.light)
   if(name==='data/zones/shrine.bin'){
      demand(bytes.length===zone)
      const result=new Uint8Array(end)
      result.set(bytes)
      for(const r of records){
         demand(r.end<=end&&r.start>=zone)
         result.set(bytes.subarray(r.from,r.to),r.start)
         result.set(part(r.high.bin),r.end-r.high.bin[1])
      }
      return result
   }
   if(name!=='data/stone.bin')return bytes
   const {body:source,...model}=openMesh(bytes)
   demand(source.length>=base&&(model.details.length===slots||model.details.length===slots+11))
   checkHalo(model.glows)
   model.glows[halo].splice(1,3,...candle)
   for(const r of records){
      const {slot,m,low,high}=r
      const e=model.details[slot]
      demand(e.area==='edicule'&&e.part==='furnish'&&e.m===m&&low.bin[1]<=e.end-e.split)
      e.lc=low.count;e.vis=low.vis;e.ic=high.count
      e.end=e.split+low.bin[1]
      demand(e.offset===r.from&&e.faces===r.to)
      e.offset=r.start;e.faces=r.end-high.bin[1];e.stop=r.end
      delete e.stroll
   }
   for(const e of variant.details)model.details.push({...e,start:e.start+source.length,
        split:e.split+source.length,end:e.end+source.length})
   Object.assign(model.textures,variant.textures)
   const head=new TextEncoder().encode(JSON.stringify(model))
   const begin=4+head.length
   const out=new Uint8Array(begin+source.length+variant.geometry.length)
   new DataView(out.buffer).setUint32(0,head.length,true)
   out.set(head,4);out.set(source,begin)
   out.set(variant.geometry,begin+source.length)
   for(const r of records)out.set(part(r.low.bin),begin+model.details[r.slot].split)
   return out
 }
 return {draft,fine,clean,replace,keep,verify,checkHalo,halo,candle}
}
