import {unpack,digest} from '../surveyRoom/geometry.mjs'
import {channel,decodeImage} from '../surveyRoom/resources.js'
import {guides} from './casting.mjs'
import {painter} from './metal.mjs'
export async function reader(files,signal){
 const active=()=>{if(signal.aborted)throw new DOMException('Closed metalwork','AbortError')}
 const [raw,art]=await Promise.all([files('metal-reader.bin',signal),files('metalwork.webp',signal)])
 const h=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 const a=h.getUint32(4,true),b=h.getUint32(8,true)
 if(h.getUint32(0)!==0x41524331||raw.length!==12+a+b||!a||!b)throw Error('Incomplete metalwork reader')
 if(globalThis.crypto?.subtle&&await digest(art)!==guides.sha)throw Error('Incorrect metalwork photograph')
 const program=raw.subarray(12,12+a)
 const mobile=matchMedia('(max-width: 740px)').matches||navigator.deviceMemory<=4
 const compact=navigator.deviceMemory>0&&navigator.deviceMemory<=2
 const [image,js]=await Promise.all([decodeImage(art,mobile?2304:4210),unpack(raw.subarray(12+a))])
 active()
 const ref=document.createElement('canvas')
 ref.width=image.w;ref.height=image.h
 ref.getContext('2d',{alpha:false}).putImageData(new ImageData(image.data,image.w,image.h),0,0)
 let worker,tool,call
 const close=()=>{
    worker?.end()
    ref.width=ref.height=1
    tool=null
 }
 signal.addEventListener('abort',close,{once:true})
 try{
   worker=channel(new Blob([js],{type:'text/javascript'}))
   await worker.send({type:'open',program,image,simple:compact})
   call=worker.send
 }catch(error){
   active()
   worker?.end()
   tool=await painter(program,image,compact)
   call=async msg=>msg.type==='render'?tool.render(msg):tool.pick(msg)
 }
 active()
 return {photo:ref,call,close,compact,mobile,thread:!tool}
}
