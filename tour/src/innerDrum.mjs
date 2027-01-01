// A small independent mesh and its light field. The release packet always
// remains intact. Both the WebGL tour and CPU renderer use the same entries.
import {openMesh,firstLevel} from './mesh.mjs'

export const isOriginal=e=>e.area==='rotunda'&&e.part==='roof'&&
  !e.drum&&(e.m==='keyed'||e.m==='dressed')
const combine=(a,b)=>{
 const result=new Uint8Array(a.length+b.length)
 result.set(a);result.set(b,a.length)
 return result
}
export function drumPackage(model,bytes){
 const {type,details,textures,offset,body,base,slots,profile,vertices,faces}=openMesh(bytes)
 if(type!=='inner-drum'||model.body.length!==base||model.details.length!==slots||
   model.details.filter(isOriginal).length!==2||details.length!==11||
   vertices!==47748||faces!==62834||offset+details.length+vertices!==body.length||
   profile.bays!==20||profile.gate!==17)throw Error('Incompatible Rotunda study')
 const light=body.subarray(offset),geometry=body.subarray(0,offset)
 let pos=0,n=0,count=0
 for(const e of details){
   const m=textures[e.m]||model.textures[e.m]
   if(!e.drum||!m||e.area!=='rotunda'||e.part!=='roof'||e.packet!=='rotunda'||
      !Number.isInteger(e.count)||e.count!==e.initial||e.count<1||e.count>vertices||
      e.lc!==e.ic||e.lc<3||e.lc>faces*3||e.lc%3||e.start!==pos||
      e.split<=e.start||e.split>=e.end||e.end>offset||light[n]!==0)
     throw Error('Invalid Rotunda entry')
   // Decode before adding anything to the church, including the materials.
   const decoded=firstLevel(e,geometry)
   for(const index of decoded.index)if(index>=e.count)throw Error('Invalid Rotunda index')
   pos=e.end;n+=1+e.count;count+=e.ic/3
 }
 if(pos!==geometry.length||n!==light.length||count!==faces)throw Error('Incomplete Rotunda study')
 return {details,textures,geometry,light,profile,base,slots}
}

export function drumVisible(mesh,on){
 return mesh.entry.drum?on:!mesh.originalDrum||!on
}

// Asset handoff to the existing ThreeRT workers. Keep the old entries in
// order for the matching lighting stream, with zero faces in the draft.
export function replaceDrum(name,data,study){
 if(!study)return data
 if(name==='data/rt/lighting.bin')return combine(data,study.light)
 if(name!=='data/stone.bin')return data
 const {body,...model}=openMesh(data)
 if(study.base!==body.length||study.slots!==model.details.length)
   throw Error('Rotunda study needs the original model')
 for(const e of model.details)if(isOriginal(e)){
    e.vis=[];e.ic=0;e.lc=0
 }
 for(const e of study.details)model.details.push({...e,
   start:body.length+e.start,split:body.length+e.split,end:body.length+e.end})
 Object.assign(model.textures,study.textures)
 const header=new TextEncoder().encode(JSON.stringify(model))
 const out=new Uint8Array(4+header.length+body.length+study.geometry.length)
 new DataView(out.buffer).setUint32(0,header.length,true)
 out.set(header,4);out.set(body,4+header.length)
 out.set(study.geometry,4+header.length+body.length)
 return out
}
