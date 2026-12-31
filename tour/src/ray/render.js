// The worker owns a fresh scene and its GPU device. Closing a study or
// moving to a new camera drops the entire worker and its allocations.
import {choose,frameCamera,nearby} from './choose.js'
import {compact} from './compact.js'
import {attachLighting} from './packing.js'
import {buildChurch} from './surfaces.js'
import palette from './palette.json'
import * as THREE from 'three'
import {PathTracedRenderer} from '../../rt/vendor/packages/three/src/path.ts'
import {webEngine} from '../../rt/vendor/renderer/web/www/engine.ts'
import * as wasm from '../../rt/vendor/threert_web.js'
import {finishFrame} from './readback.js'
const pending=new Map()
let serial=0
function asset(name){
 return new Promise((resolve,reject)=>{
  const i=serial++
  pending.set(i,buf=>buf?resolve(buf):reject(Error('Could not open '+name)))
  postMessage({phase:'asset',name,i})
 })
}
function progress(text,value){
 postMessage({phase:'working',text,value})
}
function failure(error){
 postMessage({phase:'error',detail:String(error).slice(0,2000),reason:error?.reason})
}
self.addEventListener('unhandledrejection',e=>failure(e.reason))
async function render(spec,level){
 if(!self.navigator.gpu)throw Object.assign(Error('Missing worker WebGPU'),{reason:'WebGPU is unavailable to background tasks in this browser.'})
 const {count,long,pixels}=level
 const aspect=Math.max(.28,Math.min(3.56,spec.aspect))
 const h=Math.min(long,long/aspect,Math.sqrt(pixels/aspect))
 const width=Math.max(40,Math.round(h*aspect)),height=Math.max(40,Math.round(h))
 const canvas=new OffscreenCanvas(width,height)
 const style=['day','evening','lamps'][spec.mood]||'day'
 progress('Opening ThreeRT and the church model…')
 const full=level.mode==='full'
 const [code,mesh,light]=await Promise.all([asset(full?'data/rt/path.bin':'data/rt/tree.bin'),asset('data/stone.bin'),full?null:asset('data/rt/lighting.bin')])
 if(full)await wasm.default({module_or_path:code})
 const cam=frameCamera(spec,width/height)
 progress('Selecting surfaces for this view…')
 const detail=level.extra?((...a)=>nearby(...a,asset,level)):null
 const choice=await choose(mesh,cam,spec,level.budget,detail)
 if(!choice.faces)throw Error('No surfaces in this view')
 if(!full)attachLighting(choice,light)
 progress('Preparing materials and light sources…')
 const {scene,info}=await buildChurch(spec,palette,asset,choice,{...level,style})
 if(!full){
   const result=await compact(scene,cam,spec,width,height,code,count,progress,level.tilePixels)
   postMessage({phase:'complete',frames:count,...result})
   return
 }
 const renderer=new PathTracedRenderer({engine:webEngine(wasm),canvas,preset:'preview',look:'three',exposureMode:'manual'})
 renderer.toneMapping=THREE.ACESFilmicToneMapping
 renderer.toneMappingExposure=spec.ev*2**spec.adjust
 renderer.setDrawingBufferSize(width,height,1)
 renderer.render(scene,cam)
 progress('Preparing the graphics device…')
 const adapter=JSON.parse(await wasm.start(canvas,width,height,'{}',1,30,0))
 if(!adapter.triangles)throw Error('No mesh reached WebGPU')
 wasm.setLockstep(true)
 progress('Computing the first pass. Preparing shaders can take several minutes…')
 for(let n=1;n<=count;n++){
  wasm.frameBegin(1/30)
  const f=JSON.parse(wasm.frameEnd(1/30))
  if(f.guard_trips||f.fallback)throw Error('Frame exceeded the scene budget')
  const visible=n<=2||n===count||(n<=8?n%2===0:n%4===0)
  const bitmap=await finishFrame(visible)
  if(bitmap){
    postMessage({phase:'show',bitmap},[bitmap])
    progress('ThreeRT · Pass '+n+' of '+count+' · '+info.faces.toLocaleString('en')+' triangles',n/count)
  }
  if(n<count)await new Promise(resolve=>setTimeout(resolve,10))
 }
 postMessage({phase:'complete',frames:count})
}
self.onmessage=({data:m})=>{
 if(m.phase==='asset'){pending.get(m.i)?.(m.buffer);pending.delete(m.i)}
 else if(m.phase==='start')render(m.spec,m.level).catch(failure)
}
