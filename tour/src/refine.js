// A render belongs to a single camera and one set of tour settings.
// Never block the motion renderer or keep a WebGPU device between views.
import {availability,develop,resourcePool} from './ray.js'
import {automaticLevel} from './ray/detail.mjs'
const el=s=>document.querySelector(s)
const hint='Light study · G'

export function idleFrames(settings,hooks){
 const canvas=el('#ray-layer'),tool=el('#tools [data-go="lighting"]')
 const modal=el('#modal'),menu=el('#tools [data-go="menu"]')
 const cache=resourcePool()
 let timer,task,frameId='',generation=0,level=null
 const active=()=>!!(settings.trace&&level)
 function indicators(kind='',title=hint){
   for(const button of [tool,menu]){
      button.classList.toggle('ray-pending',kind==='waiting')
      button.classList.toggle('ray-ready',kind==='ready')
   }
   menu.dataset.tip=kind?'Menu · '+title:'Menu'
   menu.setAttribute('aria-label',menu.dataset.tip)
   tool.dataset.tip=title
   tool.setAttribute('aria-label',kind?'Light study · '+title:'Light study')
 }
 function reset(){
   if(!frameId)return
   clearTimeout(timer)
   task?.abort()
   task=null
   frameId=''
   canvas.hidden=true
   canvas.width=canvas.height=1
   indicators()
 }
 function available(){
   return active()&&!document.hidden&&!modal.open&&!document.body.classList.contains('raw')
 }
 function clear(){
   reset()
   ++generation
   level=null
   settings.trace=false
   cache.clear()
 }
 function notify(text){hooks.notify(text,4450)}
 async function enable(on,ready){
   clear()
   if(!on)return
   const token=generation
   const result=ready||await availability()
   if(token!==generation)return
   if(!result.ok||!result.level)return result.notice||'Automatic refinement requires hardware WebGPU.'
   const l=result.level
   // A moving visitor benefits more from a prompt, bounded refinement
   // than the highest sample count. The study still offers longer renders.
   level={...l,live:true,long:Math.min(l.long,1920),pixels:Math.min(l.pixels,2073600),count:Math.min(l.count,16)}
   settings.trace=true
 }
 function queue(spec){
   if(!available()||spec.aspect<.28||spec.aspect>3.56){reset();return}
   const key=JSON.stringify([spec,!!settings.reflected,!!settings.fineSurfaces])
   if(key===frameId)return
   reset()
   frameId=key
   timer=setTimeout(()=>start(spec,key),1450)
 }
 async function start(spec,key){
   if(frameId!==key||!available()){reset();return}
   const job=task=new AbortController()
   const valid=()=>!job.signal.aborted&&job===task&&frameId===key&&available()
   const ctx=canvas.getContext('2d',{alpha:true})
   let count=0
   indicators('waiting','ThreeRT · Preparing the view')
   try{
     await develop(spec,{level:automaticLevel(level,settings)},job.signal,{
       report(text,value){
         if(!valid())return
         const label=value===undefined?'Preparing the view':Math.floor(100*value)+'%'
         indicators('waiting','ThreeRT · '+label)
       },
       show(bitmap){
         try{
           if(!valid())return
           count++
           // Wait for antialiasing to settle before replacing the tour.
           if(count<2&&level.count>1)return
           if(canvas.width!==bitmap.width)canvas.width=bitmap.width
           if(canvas.height!==bitmap.height)canvas.height=bitmap.height
           ctx.globalCompositeOperation='copy'
           ctx.drawImage(bitmap,0,0)
           canvas.hidden=false
         }finally{bitmap.close?.()}
       }
     },cache)
     if(!valid())return
     if(!count)throw Error('No ThreeRT passes')
     indicators('ready','ThreeRT · View complete')
   }catch(e){
     if(!valid())return
     console.warn('Automatic ThreeRT rendering stopped',e.message)
     clear()
     hooks.restore()
     notify('ThreeRT stopped. The standard 3D view is available.')
   }finally{
     if(job===task)task=null
   }
 }
 function restart(){
   if(!active())return
   if(!available())reset()
   else hooks.restore()
 }
 document.addEventListener('visibilitychange',restart)
 window.addEventListener('pagehide',reset)
 window.addEventListener('pageshow',restart)
 window.addEventListener('resize',reset)
 return {enable,active,reset,queue,restart}
}
