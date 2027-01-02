import {spec,decodeAddress,parseFace,siteFolder,checked} from './fabric.mjs'
import {channel,decodeImage} from '../surveyRoom/resources.js'
import {unpack} from '../surveyRoom/geometry.mjs'
import {roomFile,decodeReader} from '../surveyRoom/bundle.mjs'
import {photoPacket} from '../doorway/packets.mjs'
import {loadSurface} from '../landmarkSurface.mjs'
import {decodeStudy} from './packets.mjs'
import {splitDetails} from './details.mjs'
import {service} from './service.mjs'
import {release,views,ids} from './records.mjs'

export function resources({bytes,base},progress=()=>{}){
 const controller=new AbortController(),{signal}=controller
 const tasks=new Map(),urls=new Set()
 const compact=matchMedia('(max-width: 780px)').matches||navigator.deviceMemory<=4
 let backend,dispatch
 const state={maps:0,worker:false,mesh:false,count:0}
 function active(){
   if(signal.aborted)throw new DOMException('Closed entrance study','AbortError')
 }
 async function raw(name){
   active()
   const b=await bytes(name,signal)
   active()
   return b
 }
 async function file(name){
   const b=await raw(siteFolder+name),{bytes,sha}=release.index[name]
   if(b.length!==bytes)throw Error('Incomplete south façade data')
   return checked(b,sha)
 }
 function once(id,fn){
   active()
   if(!tasks.has(id))tasks.set(id,fn().catch(e=>{tasks.delete(id);throw e}))
   return tasks.get(id)
 }
 function uri(blob){
   active()
   const u=URL.createObjectURL(blob)
   urls.add(u)
   return u
 }
 function thumbnails(){
   return once('index',async()=>uri(new Blob([await file('views.webp')],{type:'image/webp'})))
 }
 async function photo(blob){
   const image=new Image()
   const src=uri(blob)
   try{
     image.src=src
     await image.decode()
     active()
     return image
   }finally{
     URL.revokeObjectURL(src)
     urls.delete(src)
   }
 }
 function camera(id){
   if(!ids.includes(id))throw Error('No such viewpoint')
   // Keep two decoded views for rapid checks without retaining every raster.
   const name='lens-'+id
   if(!tasks.has(name)){
     const prior=[...tasks.keys()].filter(k=>k.startsWith('lens-'))
     if(prior.length>=2)tasks.delete(prior[0])
   }else{
     const job=tasks.get(name);tasks.delete(name);tasks.set(name,job)
   }
   return once(name,async()=>{
     const packet=photoPacket(await file(id+'.bin'))
     const grid=await loadSurface(packet.surface,views[id].camera)
     const [image,model]=await Promise.all([
       photo(new Blob([packet.photo],{type:'image/jpeg'})),photo(grid.image)])
     const value={id,grid,image,model}
     if(release.threeRT){
       value.threeRT=()=>once('light-'+id,()=>photo(new Blob([packet.light],{type:'image/webp'})))
     }
     return value
   })
 }
 async function detail(key){
   const db=await once('details',async()=>splitDetails(await file('details.bin')))
   const picture=db.get(key)
   if(!picture)throw Error('Unknown inspection photograph')
   return photo(new Blob([picture],{type:'image/webp'}))
 }
 const tracks=()=>once('tracks',async()=>{
   const data=await unpack(await file('ties.bin'))
   return JSON.parse(new TextDecoder().decode(data))
 })
 async function open(){
   const [reader,reader2]=await Promise.all([raw(roomFile),file('reader.bin')])
   const {binary}=decodeReader(reader),{script,triangles}=decodeStudy(reader2)
   const message={type:'create',binary}
   try{
     const js=await unpack(script)
     active()
     backend=channel(new Blob([js],{type:'text/javascript'}))
     dispatch=backend.send
     await dispatch(message)
     state.worker=true
   }catch(e){
     active()
     backend?.end()
     dispatch=service()
     await dispatch(message)
   }
   active()
   await dispatch({type:'triangles',packed:triangles,hash:release.triangles})
   active()
   progress(state)
 }
 const ready=()=>once('reader',open)
 async function ask(message,transfer){
   await ready()
   active()
   return dispatch(message,transfer)
 }
 function mesh(){
   return once('mesh',async()=>{
     const [prefix,zone]=await Promise.all([base(signal),raw('data/zones/parvis.bin')])
     if(!prefix)throw Error('Open the main church geometry first')
     await ask({type:'mesh',base:prefix,zone})
     state.mesh=true
     progress(state)
   })
 }
 const order=['surface/southface','old','wash','era','metal','ash','surface','block','bronzed','marble','grain']
 const rank=k=>order.includes(k)?order.indexOf(k):100
 const keys=Object.keys(spec.textures).sort((a,b)=>rank(a)-rank(b))
 function colour(){
   return once('maps',async()=>{
     await mesh()
     let index=0
     async function stage(){
       while(index<keys.length){
         const key=keys[index++]
         await once('tex-'+key,async()=>{
           const bytes=await checked(await raw('data/'+key+'.webp'),spec.textures[key])
           const image=await decodeImage(bytes,compact?1024:2048)
           await ask({type:'texture',key,image},[image.data.buffer])
           state.maps++
           progress(state)
         })
       }
     }
     await Promise.all([stage(),stage()])
   })
 }
 function block(i){
   return once('set-'+i,async()=>{
     const bytes=await raw(spec.clouds[i].path)
     await ask({type:'points',block:i,bytes})
     state.count+=spec.clouds[i].n
     progress(state)
   })
 }
 function all(){
   return once('all',async()=>{
     await block(0)
     for(let i=1;i<spec.clouds.length;i++)await block(i)
   })
 }
 async function resolve(code){
   const a=decodeAddress(code)
   if(a)await block(a.block)
   else if(parseFace(code))await mesh()
   else return null
   return ask({type:'resolve',code})
 }
 async function compare(code){
   const a=decodeAddress(code)
   if(!a)return null
   await Promise.all([block(a.block),mesh()])
   return ask({type:'compare',code})
 }
 function close(){
   controller.abort()
   backend?.end()
   backend=dispatch=null
   for(const u of urls)URL.revokeObjectURL(u)
   urls.clear()
   tasks.clear()
 }
 return {camera,detail,thumbnails,tracks,mesh,ask,colour,block,all,resolve,compare,close,compact,state}
}
