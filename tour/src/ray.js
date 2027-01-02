// Ray tracing runs only on request for stationary views. Its scene, Three.js release,
// WASM module and WebGPU device only live in the dedicated worker.
import {estimate,fit} from '../rt/vendor/packages/three/src/start.ts'
import {bytes,currentDrum,currentMount} from './engine.js'
import {printLevel} from './ray/print.mjs'
import {fittedFile} from './mount.mjs'
import {replaceDrum} from './innerDrum.mjs'
const GiB=2**30,MiB=2**20
const levels=[
 {memory:3.74*GiB,side:1024,texels:12800000,budget:400000,extra:320000,packets:2,lights:66,skySize:2048,normals:true,long:2048,pixels:2320000,count:48},
 {memory:2.69*GiB,side:1024,texels:8300000,budget:280000,extra:197000,packets:1,lights:46,skySize:2048,normals:true,long:1536,pixels:1382400,count:32},
 {memory:1.81*GiB,side:768,texels:3500000,budget:128000,extra:126000,packets:1,lights:24,skySize:1024,normals:true,long:968,pixels:523000,count:24},
 {memory:1.17*GiB,side:512,texels:2100000,budget:110000,extra:0,lights:16,skySize:1024,normals:false,long:760,pixels:352000,count:16}
]
const notReady=notice=>({ok:false,notice:notice+' The three lighting options work in the 3D tour.'})
const failure=(publicMessage,blocked=false)=>Object.assign(Error(publicMessage),{publicMessage,blocked})
// Desktop presets. 'full' runs upstream's scene upload and path tracer.
// This is a manual, per-study choice, never used on camera movement.
export function presets(level,full){
 const quick={...level,long:Math.min(896,level.long),pixels:Math.min(level.pixels,465000),budget:Math.min(level.budget,165000),extra:Math.min(122000,level.extra),side:Math.min(768,level.side),texels:Math.min(level.texels,3800000),packets:1,lights:Math.min(30,level.lights),skySize:1024,count:8}
 // Reserve the larger scene for desktops with the highest budget.
 // History is split into bands. One GPU binding never has to fit 4K.
 const print={...level,long:3840,pixels:11059200,tilePixels:2250000,count:64,budget:720000,extra:640000,packets:3,texels:16900000,lights:84}
 const classic={...level,mode:'full',long:1024,pixels:612000,count:24,budget:128000,side:768,lights:24,texels:3500000,extra:0,skySize:1024,normals:true}
 return [
   {key:'detail',name:'Detailed still',level},
   {key:'quick',name:'Quick preview',level:quick},
   ...(full?[{key:'print',name:'4K still',level:print},{key:'full',name:'Full ThreeRT · Experimental',level:classic}]:[])
 ]
}
// The full engine posts frames on a fixed cadence. The compact worker
// sends explicit counts, including the two frames in a tiled export.
export function renderedPass(frame,total){
 const n=frame===1?1:frame<=5?(frame-1)*2:8+(frame-5)*4
 return Math.min(total,n)
}
// A local CPU render is a deliberate choice. It has no access to the live
// camera and never replaces the moving tour or starts from a copied link.
export function processorPresets(){
 if(!globalThis.Worker||!globalThis.WebAssembly||!globalThis.OffscreenCanvas||!globalThis.createImageBitmap||!globalThis.DecompressionStream)return []
 const memory=navigator.deviceMemory,phone=navigator.userAgentData?.mobile===true||matchMedia('(pointer:coarse)').matches
 if(memory&&memory<3)return []
 const modest=phone||memory&&memory<6
 const common={mode:'cpu',side:512,budget:110000,lights:18,texels:1950000,extra:0,normals:true,skySize:1024}
 const quick={...common,long:480,pixels:155000,count:4}
 const still=modest?{...common,long:720,pixels:361000,count:8}:
   {...common,long:1024,pixels:738000,count:12,side:768,texels:4360000,budget:196000,lights:36,extra:138000,packets:1}
 const fine={...common,long:1600,pixels:1760000,count:24,side:1024,texels:8300000,budget:320000,lights:54,extra:258000,packets:2,skySize:2048}
 return [
   {key:'local',name:'CPU preview',level:quick},
   {key:'still',name:'CPU still',level:still},
   ...(modest?[]:[{key:'fine',name:'CPU fine detail',level:fine},{key:'studio',name:'CPU 4K still',level:printLevel}])
 ]
}
export async function availability(){
 const gpu=await hardware()
 const cpu=processorPresets()
 if(!cpu.length)return gpu
 return {...gpu,ok:true,hardware:gpu.ok,presets:[...gpu.presets||[],...cpu]}
}
async function hardware(){
 if(!globalThis.isSecureContext)return notReady('GPU rendering requires HTTPS or localhost.')
 if(!navigator.gpu||!globalThis.Worker||!globalThis.OffscreenCanvas||!globalThis.createImageBitmap||!globalThis.DecompressionStream)return notReady('Hardware ray tracing needs WebGPU and offscreen rendering.')
 try{
   const adapter=await Promise.race([navigator.gpu.requestAdapter({powerPreference:'high-performance'}),new Promise(r=>setTimeout(r,6000))])
   if(!adapter)return notReady('No WebGPU adapter was available.')
   const info=adapter.info||{}
   if(info.isFallbackAdapter||adapter.isFallbackAdapter||/swiftshader|llvmpipe|software|lavapipe/i.test([info.architecture,info.description].join(' ')))return notReady('This browser uses a software graphics adapter.')
   const limits=adapter.limits
   if(limits.maxStorageBuffersPerShaderStage<8||limits.maxStorageBufferBindingSize<128*MiB||limits.maxBufferSize<256*MiB)return notReady('This graphics adapter has too little space for this scene.')
   const handheld=navigator.userAgentData?.mobile===true||matchMedia('(pointer:coarse)').matches
   const memory=estimate({handheld,memory:navigator.deviceMemory})
   const buffer=limits.maxStorageBufferBindingSize
   const budget=Math.min(memory,buffer<192*MiB?1.99*GiB:buffer<256*MiB?2.99*GiB:Infinity)
   const level=fit(levels,budget)
   if(!level)return notReady('There is too little reported graphics memory for this scene.')
   // The full engine compiles many more GPU pipelines. Offer it only
   // behind an explicit choice on the highest desktop profile.
   const full=level===levels[0]&&!handheld&&limits.maxBufferSize>=512*MiB&&
     limits.maxTextureDimension2D>=8192&&limits.maxTextureArrayLayers>=256
   return {ok:true,level,presets:presets(level,full),notice:'Optional WebGPU still · up to '+level.long+' px. The first render loads extra data and may take several minutes. You can stop at any time.'}
 }catch{return notReady('WebGPU is unavailable in this browser.')}
}
// Only model data and textures within this local build are served to
// the worker. Never detach an array owned by the offline book.
const assetPath=/^data\/(?:stone\.bin|elevation\/metalwork\.webp|zones\/[a-z]+\.bin|rt\/(?:path|lamps|tree|lighting|still|studio)\.bin|(?:surface\/)?[a-zA-Z0-9_-]+\.webp)$/
// Retain compressed inputs only for automatic refinement. Each worker
// gets a fresh transferable buffer. Offline editions already hold blobs.
export function resourcePool(){
 const entries=new Map()
 let total=0
 const limit=64*MiB
 async function read(name,signal){
   let src=entries.get(name)
   if(!src){
     src=await bytes(name,signal)
     if(signal.aborted)throw signal.reason
     if(!window.book&&src.byteLength<=limit){
       while(total+src.length>limit&&entries.size){
         const k=entries.keys().next().value
         total-=entries.get(k).length
         entries.delete(k)
       }
       if(!entries.has(name)){
         total+=src.length
         entries.set(name,src)
       }
     }
   }else{
     entries.delete(name);entries.set(name,src)
   }
   if(src[0]===31&&src[1]===139&&name.endsWith('.bin')&&!name.endsWith('/lamps.bin')){
     const stream=new Blob([src]).stream().pipeThrough(new DecompressionStream('gzip'))
     return new Uint8Array(await new Response(stream).arrayBuffer())
   }
   return entries.has(name)||src.byteOffset||src.byteLength!==src.buffer.byteLength?src.slice():src
 }
 return {read,clear(){entries.clear();total=0}}
}
export async function develop(spec,{level},signal,hooks,cache=resourcePool()){
 const {report,show}=hooks
 if(signal.aborted)return
 const controller=new AbortController()
 const halt=()=>controller.abort()
 signal.addEventListener('abort',halt,{once:true})
 // The optional extra bounce uses the same camera, samples and hierarchy.
 // Keep both reference workers intact for comparison and archived views.
 const cpu=level.mode==='cpu',reflected=level.reflected===true&&level.mode!=='full'
 const drum=spec.drum?currentDrum():null
 const mount=spec.fittings?currentMount():null
 const workerName=level.architecture?(mount?'lamplight':'architecture'):cpu?(level.strips?'print':'processor'):reflected?'indirect':'worker'
 let packet
 try{packet=await cache.read('data/rt/'+workerName+'.bin',controller.signal)}
 catch(e){signal.removeEventListener('abort',halt);if(signal.aborted)return;throw e}
 if(signal.aborted){signal.removeEventListener('abort',halt);return}
 const url=URL.createObjectURL(new Blob([packet],{type:'text/javascript'}))
 let worker,timer,frames=0
 try{
   worker=new Worker(url,{name:'Church of the Holy Sepulchre · ThreeRT'})
   await new Promise((resolve,reject)=>{
     const reset=ms=>{
       clearTimeout(timer)
       timer=setTimeout(()=>reject(failure('This frame took too long to render.')),ms)
     }
     const fail=(why,blocked)=>reject(failure(why,blocked))
     if(signal.aborted){resolve();return}
     signal.addEventListener('abort',()=>resolve(),{once:true})
     worker.onerror=e=>{e.preventDefault();fail('This browser could not start the rendering worker.')}
     worker.onmessageerror=()=>fail('The renderer could not return a frame.')
     worker.onmessage=async({data:m})=>{
        if(signal.aborted||!worker){m.bitmap?.close();return}
        reset(level.mode==='full'?1200000:m.phase==='working'?420000:174000)
        if(m.phase==='asset'){
          if(!assetPath.test(m.name))return fail('Unknown scene resource.')
          try{
            const name=reflected&&cpu&&m.name==='data/rt/still.bin'?'data/rt/reflected.bin':m.name
            const file=mount?fittedFile(name):name
            const bare=replaceDrum(name,await cache.read(file,controller.signal),drum)
            const copy=mount?mount.replace(name,bare,level.budget>=400000):bare
            if(signal.aborted||!worker)return
            worker.postMessage({phase:'asset',i:m.i,buffer:copy},[copy.buffer])
          }catch{worker?.postMessage({phase:'asset',i:m.i})}
        }else if(m.phase==='error'){
          console.warn('Light study',m.detail||m.reason)
          fail(m.reason||'ThreeRT could not render this view.',!!m.blocked)
        }else if(m.phase==='show'){
          try{
            const expected=renderedPass(++frames,level.count)
            const frame=m.rgba?new ImageData(m.rgba,m.width,m.height):m.bitmap
            show(frame,m.samples||expected)
          }catch{m.bitmap?.close?.();fail('The frame was not readable on this device.')}
        }else if(m.phase==='complete'){
          report((level.mode==='cpu'?'ThreeRT · CPU · ':'ThreeRT · ')+m.frames+' passes complete. Choose Compare to inspect both images.',1)
          resolve()
        }else if(m.text)report(m.text,m.value)
     }
     reset(180000)
     worker.postMessage({phase:'start',level,spec})
   })
 }finally{
   signal.removeEventListener('abort',halt)
   halt()
   clearTimeout(timer)
   worker?.terminate()
   worker=null
   URL.revokeObjectURL(url)
 }
}
