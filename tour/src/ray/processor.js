// Single-worker stills for visitors without WebGPU. The mesh selection,
// textures, ThreeRT tree builder, light samples and camera are shared.
import {selectBatches} from './batches.js'
import {frameCamera,nearby} from './choose.js'
import {prepareTree,studio} from './packing.js'
import {buildChurch} from './surfaces.js'
import {uniforms} from './compact.js'
import palette from './palette.json'
const pending=new Map()
let serial=0
function asset(name){
 return new Promise((resolve,reject)=>{
  const i=serial++
  pending.set(i,buf=>buf?resolve(buf):reject(Error('Could not open '+name)))
  postMessage({phase:'asset',name,i})
 })
}
function progress(text,value){postMessage({phase:'working',text,value})}
function failure(error){postMessage({phase:'error',detail:String(error).slice(0,650),reason:error?.reason})}
self.addEventListener('unhandledrejection',e=>failure(e.reason))
async function geometry(spec,level,width,height){
 const style=['day','evening','lamps'][spec.mood]||'day'
 const cam=frameCamera(spec,width/height)
 progress('Opening the church for a local render…')
 const mesh=await asset('data/stone.bin')
 progress('Selecting surfaces for this view…')
 const detail=level.extra?((...a)=>nearby(...a,asset,level)):null
 const chosen=await selectBatches(mesh,cam,spec,level.budget,detail,()=>asset('data/rt/lighting.bin'))
 if(!chosen.faces)throw Error('No surfaces in this view')
 progress('Preparing the surfaces and lamps…')
 const {scene}=await buildChurch(spec,palette,asset,chosen,{...level,style})
 return {scene,cam}
}
async function prepare(spec,level,width,height){
 const {scene,cam}=await geometry(spec,level,width,height)
 progress('Building the ThreeRT triangle tree…')
 const t=await prepareTree(scene,spec,await asset('data/rt/tree.bin'))
 studio(t,scene,cam,spec,width,height)
 const u=uniforms(spec,cam,width,height,t,scene)
 return {t,u}
}
async function initialise(spec,level,width,height){
 const {t,u}=await prepare(spec,level,width,height)
 const code=await asset('data/rt/still.bin')
 const imports={env:{atan2f:Math.atan2,asinf:Math.asin,powf:Math.pow,expf:Math.exp}}
 const {instance:{exports:x}}=await WebAssembly.instantiate(code,imports)
 let cursor=x.__heap_base.value
 function reserve(n){
   const at=cursor
   cursor=Math.ceil((at+n)/16)*16
   return at
 }
 const inputs=[u,t.nodes,t.leaves,t.vtx,t.mats,t.pixels,t.lamps]
 const offsets=inputs.map(d=>reserve(d.byteLength))
 const n=width*height,storage=reserve(n*36),out=reserve(n*4)
 if(cursor>225*1024*1024)throw Error('The local render exceeds the scene budget')
 x.memory.grow(Math.max(0,Math.ceil((cursor-x.memory.buffer.byteLength)/65536)))
 const heap=new Uint8Array(x.memory.buffer)
 inputs.forEach((d,k)=>heap.set(new Uint8Array(d.buffer,d.byteOffset,d.byteLength),offsets[k]))
 if(x.prepare(...offsets,storage,out)!==36)throw Error('Still renderer layout changed')
 return {x,out,faces:t.total,depth:t.depth,bytes:heap.length}
}
async function render(spec,level){
 const {count,long,pixels}=level
 const aspect=Math.max(.28,Math.min(3.56,spec.aspect))
 const h=Math.min(long,long/aspect,Math.sqrt(pixels/aspect))
 const w=Math.max(40,Math.round(h*aspect)),height=Math.max(40,Math.round(h))
 if(!Number.isInteger(count)||count<1||count>64||!Number.isFinite(w+height)||w*height>2600000)throw Error('Invalid output size')
 const {x,out,faces,depth,bytes}=await initialise(spec,level,w,height)
 const rgba=new Uint8ClampedArray(x.memory.buffer,out,w*height*4)
 let clock=-1
 for(let k=0;k<count;k++){
   for(let y=0;y<height;){
     const bottom=Math.min(height,y+Math.max(2,Math.floor(7200/w)))
     x.accumulate(y,bottom,k)
     y=bottom
     const now=performance.now()
     if(now-clock>225||y===height){
       progress('ThreeRT · CPU pass '+(k+1)+' of '+count+' · '+Math.floor(100*y/height)+'%',(k+y/height)/count)
       clock=now
     }
   }
   if(k===0||k===1||k===count-1||(k<8?(k+1)%2===0:(k+1)%4===0)){
     x.resolve(0,height)
     // Transfer only this finished copy. Keep the WebAssembly heap for
     // later passes, and avoid a second GPU-backed canvas on the receiver.
     const data=rgba.slice()
     postMessage({phase:'show',rgba:data,width:w,height,samples:k+1},[data.buffer])
   }
 }
 postMessage({phase:'complete',frames:count,faces,depth,bytes})
}
self.onmessage=({data:m})=>{
 if(m.phase==='asset'){pending.get(m.i)?.(m.buffer);pending.delete(m.i)}
 else if(m.phase==='start')render(m.spec,m.level).catch(failure)
}

// The manual large-format worker reuses the same scene preparation and asset channel.
export {geometry,prepare,asset,progress,failure}
