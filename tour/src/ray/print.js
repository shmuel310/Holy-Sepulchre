// ThreeRT output at up to 3840 pixels on the long side without WebGPU.
// prepare() constructs a single scene, light list and acceleration tree.
// Retain a small band of sample history plus a full 4-byte output raster.
import {prepare,asset,progress,failure} from './processor.js'
import {schedule} from './bands.mjs'
const {min,max,ceil,floor,sqrt,round}=Math
async function initialise(spec,level,w,h,n){
 const {t,u}=await prepare(spec,level,w,h)
 const code=await asset('data/rt/studio.bin')
 const imports={env:{atan2f:Math.atan2,asinf:Math.asin,powf:Math.pow,expf:Math.exp}}
 const {instance:{exports:x}}=await WebAssembly.instantiate(code,imports)
 let cursor=x.__heap_base.value
 function reserve(n){
   const at=cursor
   cursor=ceil((at+n)/16)*16
   return at
 }
 const inputs=[u,t.nodes,t.leaves,t.vtx,t.mats,t.pixels,t.lamps]
 const offsets=inputs.map(d=>reserve(d.byteLength))
 const history=reserve(n*36),out=reserve(n*4)
 if(cursor>225*1024*1024)throw Error('Print frame exceeds the local scene budget')
 x.memory.grow(max(0,ceil((cursor-x.memory.buffer.byteLength)/65536)))
 const heap=new Uint8Array(x.memory.buffer)
 inputs.forEach((d,k)=>heap.set(new Uint8Array(d.buffer,d.byteOffset,d.byteLength),offsets[k]))
 if(x.prepare(...offsets,history,out)!==36)throw Error('Incorrect print module')
 const words=new Uint32Array(heap.buffer,offsets[0],48)
 words[38]=Number(!!level.reflected)
 const rgba=new Uint8ClampedArray(heap.buffer,out,n*4)
 return {x,rgba,words,faces:t.total,depth:t.depth,bytes:heap.length}
}
async function render(spec,level){
 const {count,long,pixels,tilePixels}=level
 const aspect=max(.28,min(3.56,spec.aspect))
 const ratio=min(long,long/aspect,sqrt(pixels/aspect))
 const w=max(40,round(ratio*aspect)),h=max(40,round(ratio))
 if(!Number.isInteger(count)||count<1||count>64||!Number.isFinite(w+h)||max(w,h)>3840||
    w*h>11063520||!Number.isInteger(tilePixels)||tilePixels>1500000||tilePixels<5*w)throw Error('Invalid print settings')
 const bands=schedule(w,h,tilePixels)
 const n=w*max(...bands.map(b=>b.end-b.start))
 const {x,rgba,words,faces,depth,bytes}=await initialise(spec,level,w,h,n)
 // Present the whole first pass. A stopped render must never mix sample
 // counts, e.g. a sharp top half and noisy lower half of the nave.
 const rounds=count===1?[1]:[1,count]
 const rows=bands.reduce((sum,b)=>sum+b.end-b.start,0)
 const total=rows*rounds.reduce((a,b)=>a+b,0)
 const dy=max(1,floor(6100/w))
 let done=0,clock=-Infinity
 for(const passes of rounds){
   const image=new Uint8ClampedArray(w*h*4)
   for(const [j,{start,end,top,bottom}]of bands.entries()){
     words[47]=start
     for(let k=0;k<passes;k++){
       for(let y=start;y<end;){
         const last=min(y+dy,end)
         x.accumulate(y,last,k)
         done+=last-y
         y=last
         const now=performance.now()
         if(now-clock>400||y===end){
           const step=passes===1?'First pass':('Pass '+(k+1)+' of '+passes)
           progress('ThreeRT · CPU · '+step+' · Strip '+(j+1)+' of '+bands.length+' · '+floor(100*done/total)+'%',done/total)
           clock=now
         }
       }
     }
     x.resolve(top,bottom)
     image.set(rgba.subarray((top-start)*w*4,(bottom-start)*w*4),top*w*4)
   }
   postMessage({phase:'show',rgba:image,width:w,height:h,samples:passes},[image.buffer])
 }
 postMessage({phase:'complete',frames:count,faces,depth,bytes,bands:bands.length,capacity:n,rows})
}
// Retain the processor's asset dispatcher. Its renderer is never invoked
// for print jobs, which have a separate worker and session lifetime.
const receive=self.onmessage
self.onmessage=e=>{
 const m=e.data
 if(m.phase==='start')render(m.spec,m.level).catch(failure)
 else if(m.phase==='asset')receive(e)
}
