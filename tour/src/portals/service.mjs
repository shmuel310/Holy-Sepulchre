import {spec,facadeRenderer,bind,readBlock,replay,decodeAddress,cloudBase,meshKey,checked} from './fabric.mjs'
import {sourceFace,target} from './sightline.mjs'
import {unpack} from '../surveyRoom/geometry.mjs'

export function service(){
 let r,triangles,frame,sequence
 const loaded=new Set()
 function identify(p){
   if(!p)return null
   if(p.kind==='model')return {...p,code:meshKey(p)}
   const id=decodeAddress(p.atlas).id-cloudBase
   const triangle=triangles[id],area=sourceFace(triangle)
   return {...p,code:p.atlas,triangle,area}
 }
 return async message=>{
   const {type}=message
   switch(type){
     case 'create':{
       r=await facadeRenderer(message.binary)
       return true
     }
     case 'mesh':
       await bind(r,message.base,message.zone)
       return true
     case 'texture':
       r.map(message.key,message.image)
       return true
     case 'triangles':{
       const b=await unpack(await checked(message.packed,message.hash))
       if(b.length!==spec.stats.count*4)throw Error('Missing triangle labels')
       triangles=new Uint32Array(b.buffer,b.byteOffset,spec.stats.count)
       return true
     }
     case 'points':{
       if(!loaded.has(message.block)){
         r.scan(await readBlock(message.bytes,message.block))
         loaded.add(message.block)
       }
       return loaded.size
     }
     case 'resolve':return identify(replay(r,message.code))
     case 'draw':{
       const {view,w,h,layer,options}=message
       const result=r.draw(view,w,h,layer,options)
       const {ids,depth,...display}=result
       if(!options.draft){
         frame={...display,ids,depth,data:null}
         sequence=message.sequence
       }
       return display
     }
     case 'pick':{
       if(sequence!==message.sequence||!frame)return null
       return identify(r.pick(frame,message.x,message.y,message.search))
     }
     case 'compare':{
       const sample=identify(replay(r,message.code))
       if(sample?.kind!=='cloud')return null
       const {ray,match,distance}=target(r,sample)
       const {hit,metres}=r.closest(sample)
       return {ray:{...ray,code:'r'+sample.atlas},match:identify(match),
          adjustment:distance,nearest:identify(hit),metres}
     }
     default:throw Error('Unknown elevation operation')
   }
 }
}
