import {readerFor,mesh,readField,indexAt,spec,meshKey} from './field.mjs'
import {parseFace} from '../portals/fabric.mjs'

const navy=0x182e48,teal=0x43bece,sand=0xf5e6be,rust=0xe16443,red=0xa6322e
const sea=0x4ca99a,neutral=0x998ca7
const blend=(a,b,p)=>[16,8,0].reduce((n,k)=>
 n*256+Math.round((1-p)*(a>>k&255)+p*(b>>k&255)),0)
export function tint(d,spread){
 if(d===null)return neutral
 const ramp=spread?[sea,sand,rust,red]:[navy,teal,sand,rust,red]
 const q=spread?d/20:2+d/50
 const j=Math.min(ramp.length-2,Math.max(0,Math.floor(q)))
 return blend(ramp[j],ramp[j+1],Math.max(0,Math.min(1,q-j)))
}
export const range=(spread=false)=>spread?[0,20,40,60]:[-100,-50,0,50,100]
function colour(field,frame,mode){
 const low=frame.layer==='low'
 const gap=mode==='pair'
 const {depth,coarse,originals}=field,n=spec.stats.count
 // Even in a comparison a camera miss is never painted as a zero.
 const swatch=new Uint32Array(low?originals.length:n)
 for(let j=0;j<swatch.length;j++){
   const i=low?originals[j]:j
   const q=depth[4*n+i]
   swatch[j]=tint(gap?(low?coarse[originals.length*5+j]:field.gap[i]):q===-32768?null:q/10,gap)
 }
 const base=low?2000000:1000000
 const {ids,data}=frame
 for(let k=0;k<ids.length;k++){
   const j=ids[k]-base
   if(j<0)continue
   const c=swatch[j]
   data[k*4]=c>>16
   data[k*4+1]=c>>8&255
   data[k*4+2]=c&255
 }
}
export function service(){
 let reader,field,serial=-1
 const frames=new Map()
 function identify(p){
   if(!p)return null
   if(p.kind==='model')return {...p,code:meshKey(p)}
   return field?.identify(p)??null
 }
 function replay(code){
   if(typeof code!=='string')return null
   const low=code.startsWith('b')
   const i=indexAt(low?code.slice(1):code)
   if(i>=0)return field.decode(i,low?'low':'high')
   const face=parseFace(code)
   if(!face||face.id>spec.faces)return null
   return identify(reader.resolve(face.id,null,[face.a,face.b]))
 }
 return async msg=>{
   switch(msg.type){
    case 'create':
     reader=await readerFor(msg.binary)
     return true
    case 'points':
     field=await readField(msg.packed,msg.blocks)
     field.load(reader)
     return true
    case 'mesh':
     await mesh(reader,msg.base,msg.zone)
     return true
    case 'texture':
     reader.map(msg.key,msg.image)
     return true
    case 'draw':{
     const {view,w,h,layers,options,sequence}=msg
     const outputs=[]
     if(!options.draft){serial=sequence;frames.clear()}
     for(const layer of layers){
       const frame=reader.draw(view,w,h,layer,options)
       if(!options.draft){
         if(options.paint==='pair'&&(layer==='high'||layer==='low')||
            options.paint==='depth'&&layer==='high')
           colour(field,frame,options.paint)
         const {data,...buffers}=frame
         frames.set(layer,buffers)
       }
       const {ids,depth,...picture}=frame
       outputs.push(picture)
     }
     return {sequence,outputs}
    }
    case 'pick':{
     const frame=frames.get(msg.layer)
     if(serial!==msg.sequence||!frame)return null
     return identify(reader.pick(frame,msg.x,msg.y,msg.search))
    }
    case 'resolve':return replay(msg.code)
    case 'compare':{
     const p=replay(msg.code)
     if(!p||p.kind==='model')return null
     const high=field.decode(p.ordinal)
     const low=field.decode(p.ordinal,'low')
     const ray=field.locate(reader,p.ordinal)
     // Seed the nearest-face search with the available bound. For a
     // missing ray, the method expands the search if necessary.
     const {hit,metres}=reader.closest({...p,mm:Math.ceil(Math.abs(high.signed??50)*1.5+66)})
     return {high,low,ray:ray??null,nearest:identify(hit),metres}
    }
    default:throw Error('Unknown Edicule operation')
   }
 }
}
