// Lazy, per-study resources. Keep at most two registered photographs,
// never detach buffers owned by the tour, and release the worker on close.
import {dataDirectory,detailPacket,photoPacket,workerSource,textures} from './packets.mjs'
import {createMarble,unpackSupport,pick} from './marble.mjs'
import {loadSurface} from '../landmarkSurface.mjs'
import {readSections} from '../planReadings.mjs'
import {views} from './records.mjs'

function imageFrom(blob){
 return new Promise((resolve,reject)=>{
   const url=URL.createObjectURL(blob)
   const im=new Image()
   im.draggable=false
   im.alt=''
   im.onerror=()=>{
     URL.revokeObjectURL(url)
     reject(Error('This picture could not be opened'))
   }
   im.onload=()=>{
     URL.revokeObjectURL(url)
     resolve(im)
   }
   im.src=url
 })
}
export function studyFiles(bytes){
 let disposed=false,detail,grid,sections,drawing
 let maps,api,worker,sourceURL,fallback=false
 const images=new Map(),controller=new AbortController()
 const read=name=>bytes(name,controller.signal)
 const getDetail=()=>detail||=read(dataDirectory+'detail.bin').then(detailPacket).catch(err=>{detail=null;throw err})
 const support=()=>grid||=getDetail().then(d=>unpackSupport(d.support)).catch(err=>{grid=null;throw err})
 const profile=()=>sections||=read('data/slices.bin').then(readSections).then(d=>d.profile).catch(err=>{sections=null;throw err})
 const nav=async()=>{
   const b=await read(dataDirectory+'views.webp')
   return imageFrom(new Blob([b],{type:'image/webp'}))
 }
 function evict(key){
   const old=images.get(key)
   if(old){images.delete(key);images.set(key,old)}
   while(images.size>2)images.delete(images.keys().next().value)
 }
 function photograph(key){
   if(disposed||!Object.hasOwn(views,key))throw Error('Unknown doorway view')
   if(!images.has(key))images.set(key,read(dataDirectory+key+'.bin').then(async data=>{
     const cam=views[key]
     const {photo,surface,light}=photoPacket(data)
     const grid=await loadSurface(surface,cam)
     return {photo,grid,light,cam}
   }).catch(err=>{images.delete(key);throw err}))
   evict(key)
   return images.get(key)
 }
 async function surface(key){return (await photograph(key)).grid}
 async function frames(key,layer){
   const d=await photograph(key)
   const full=layer==='model'
   const picture=async(blob)=>{
     const img=await imageFrom(blob)
     if(img.naturalWidth!==d.cam.size[0]||img.naturalHeight!==d.cam.size[1])throw Error('Image dimensions do not match the camera')
     return img
   }
   const [source,render]=await Promise.all([
     d.original||picture(new Blob([d.photo],{type:'image/jpeg'})),
     d[layer]||picture(full?d.grid.image:new Blob([d.light],{type:'image/webp'}))
   ])
   d.original=source
   d[layer]=render
   return {source,render,grid:d.grid}
 }
 async function loadMaps(){
   if(!maps)maps=Promise.all(textures.map(async k=>[k,await read('data/'+k+'.webp')]))
     .then(Object.fromEntries).catch(e=>{maps=null;throw e})
   return maps
 }
 let rejectJob
 function stopWorker(){
   worker?.terminate();worker=null
   if(sourceURL)URL.revokeObjectURL(sourceURL)
   sourceURL=null
 }
 function run(data){
   return new Promise((ok,fail)=>{
     let done=false
     function finish(err,frame){
       if(done)return
       done=true
       clearTimeout(timeout)
       rejectJob=null
       if(err)fail(err)
       else ok(frame)
     }
     rejectJob=err=>finish(err)
     const timeout=setTimeout(()=>finish(Error('The drawing took too long')),20000)
     worker.onmessage=e=>finish(e.data.error?Error(e.data.error):null,e.data)
     worker.onerror=e=>{e.preventDefault();finish(Error('Worker unavailable'))}
     worker.onmessageerror=()=>finish(Error('Incomplete drawing'))
     try{worker.postMessage(data)}catch(e){finish(e)}
   })
 }
 async function ready(){
   if(disposed)throw Error('Study closed')
   const [model,layer,images]=await Promise.all([getDetail(),support(),loadMaps()])
   if(disposed)throw Error('Study closed')
   const {worker:script,geometry,info,wasm,sections:cuts}=model
   const modelData={geometry,info,wasm,sections:cuts}
   if(!fallback&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'){
     try{
       const blob=await workerSource(script)
       if(disposed)throw Error('Study closed')
       sourceURL=URL.createObjectURL(blob)
       worker=new Worker(sourceURL,{name:'Edicule · Carved doorway'})
       const message=await run({open:{...modelData,maps:images,grid:layer}})
       if(!message.ready)throw Error('Incomplete doorway worker')
       URL.revokeObjectURL(sourceURL);sourceURL=null
       return layer
     }catch(e){
       stopWorker()
       if(disposed)throw e
       fallback=true
     }
   }
   api=await createMarble({...modelData,grid:layer,image:k=>images[k]})
   return layer
 }
 let queue=Promise.resolve()
 function draw(view){
   const task=queue.then(async()=>{
     const layer=await(drawing||=ready().catch(e=>{drawing=null;throw e}))
     if(disposed)throw Error('Study closed')
     if(worker){
       try{
         const {pixels,depth}=await run({view})
         return {pixels,depth,view,layer,background:true}
       }catch(e){
         stopWorker()
         if(disposed)throw e
         fallback=true
         drawing=ready().catch(e=>{drawing=null;throw e})
         await drawing
       }
     }
     if(disposed)throw Error('Study closed')
     return {pixels:api.draw(view).slice(),depth:api.depth().slice(),view,layer,background:false}
   })
   queue=task.catch(()=>{})
   return task
 }
 const relief=async(view,x,y)=>{
   const f=await draw(view)
   return pick(view,f.depth,f.layer,x,y)
 }
 function dispose(){
   disposed=true
   controller.abort()
   rejectJob?.(Error('Study closed'))
   stopWorker()
   images.clear()
   api=grid=maps=drawing=detail=sections=null
 }
 return {draw,relief,nav,support,profile,frames,surface,dispose}
}
