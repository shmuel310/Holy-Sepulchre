import {decodeReader,roomFile} from './bundle.mjs'
import {release,meta,unpack,digest,methods} from './geometry.mjs'
import {service} from './service.mjs'

const abort=()=>new DOMException('Closed chapel study','AbortError')
const allMaps=Object.keys(release.digests).filter(name=>name.endsWith('.webp'))
const priority=['shaftstone','tesserae','grain','marble','floor','ash','metal','block','wash','wood','rubble','bronzed','surface/hapse','surface/hdome','cupola']
const cost=key=>priority.indexOf(key.slice(0,-5))<0?100:priority.indexOf(key.slice(0,-5))
allMaps.sort((a,b)=>cost(a)-cost(b))

export function channel(blob){
 let url,worker,serial=0
 const pending=new Map()
 const end=(error=abort())=>{
   for(const p of pending.values())p.reject(error)
   pending.clear()
   worker?.terminate()
   if(url)URL.revokeObjectURL(url)
   worker=null
   url=null
 }
 try{
   url=URL.createObjectURL(blob)
   worker=new Worker(url)
   worker.onmessage=({data})=>{
     const p=pending.get(data.serial)
     if(!p)return
     pending.delete(data.serial)
     if(data.error)p.reject(Error(data.error))
     else p.resolve(data.response)
   }
   worker.onerror=e=>end(Error(e.message||'3D worker unavailable'))
 }catch(error){end(error);throw error}
 const send=(message,transfer=[])=>new Promise((resolve,reject)=>{
   if(!worker){reject(abort());return}
   pending.set(++serial,{resolve,reject})
   try{worker.postMessage({serial,message},transfer)}
   catch(error){pending.delete(serial);reject(error)}
 })
 return {send,end}
}
// decodeImage and texture uploads are independent of the survey geometry.
// Cap resolution for mobile browsers without changing sample count or picks.
export async function decodeImage(bytes,max){
 const blob=new Blob([bytes],{type:'image/webp'})
 let url,image
 try{
   if(typeof createImageBitmap==='function'){
     try{image=await createImageBitmap(blob)}catch{}
   }
   if(!image){
     url=URL.createObjectURL(blob)
     image=new Image()
     image.src=url
     await image.decode()
   }
   const f=Math.min(1,max/Math.max(image.height,image.width))
   const w=Math.max(2,Math.round(f*image.width)),h=Math.max(2,Math.round(f*image.height))
   const canvas=document.createElement('canvas')
   canvas.width=w;canvas.height=h
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(image,0,0,w,h)
   const data=ctx.getImageData(0,0,w,h).data
   canvas.width=canvas.height=1
   return {data,w,h}
 }finally{
   image?.close?.()
   if(url)URL.revokeObjectURL(url)
 }
}
export function roomResources({bytes,base},onProgress=()=>{}){
 const jobs=new Map()
 const controller=new AbortController()
 const {signal}=controller
 const active=()=>{if(signal.aborted)throw abort()}
 const get=async key=>{active();const q=await bytes(key,signal);active();return q}
 const once=(key,fn)=>{
   if(!jobs.has(key))jobs.set(key,fn().catch(e=>{jobs.delete(key);throw e}))
   return jobs.get(key)
 }
 const mobile=matchMedia('(max-width: 760px)').matches||navigator.deviceMemory<=4
 let backend,send
 const stats={maps:0,total:allMaps.length,worker:false,preview:[],full:[],mesh:false}
 function report(){if(!signal.aborted)onProgress(stats)}
 async function open(){
   const {binary,mask,worker}=decodeReader(await get(roomFile))
   const create={type:'create',binary}
   try{
     const src=await unpack(worker)
     active()
     backend=channel(new Blob([src],{type:'text/javascript'}))
     send=backend.send
     await send(create)
     stats.worker=true
   }catch(e){
     active()
     backend?.end()
     send=service()
     await send(create)
   }
   active()
   const [initial,chapel]=await Promise.all([base(signal),get('data/zones/chapel.bin')])
   active()
   if(!initial)throw Error('The church model is still opening')
   await send({type:'mesh',base:initial,chapel,mask})
   stats.mesh=true
   report()
 }
 const ready=()=>once('reader',open)
 function cloud(k,full){
   if(!methods.includes(k))throw Error('Unknown acquisition')
   const part=full?'rest':'preview'
   return once(k+part,async()=>{
     const key=meta[k][part].key
     const [,pack]=await Promise.all([full?cloud(k,false):ready(),get('data/plans/'+key+'.bin')])
     active()
     await send({type:'scan',k,part,pack})
     const list=stats[full?'full':'preview']
     if(!list.includes(k))list.push(k)
     report()
   })
 }
 function colour(){
   return once('textures',async()=>{
     await ready()
     const names=allMaps.slice()
     const load=async()=>{
       while(names.length){
         const name=names.shift()
         if(jobs.has('map-'+name))continue
         await once('map-'+name,async()=>{
           const raw=await get('data/'+name)
           if(globalThis.crypto?.subtle&&await digest(raw)!==release.digests[name])throw Error('Unexpected chapel texture')
           const large=/shaftstone|tesserae/.test(name)
           const cap=mobile?(large?1280:544):(large?2248:1024)
           const image=await decodeImage(raw,cap)
           active()
           await send({type:'texture',key:name.slice(0,-5),...image},[image.data.buffer])
           stats.maps++
           report()
         })
       }
     }
     await Promise.all(Array.from({length:mobile?2:4},load))
   })
 }
 const ask=async(message,transfer)=>{
   await ready()
   active()
   return send(message,transfer)
 }
 const close=()=>{
   controller.abort()
   backend?.end()
   backend=send=null
   jobs.clear()
 }
 return {ready,colour,cloud,ask,stats,close,mobile}
}
