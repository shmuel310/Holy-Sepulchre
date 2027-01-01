import {studyCrop,detailLens} from './studyCrop.mjs'
import {icon} from './icons.js'
import {inspectStill} from './inspectStill.js'
import {saveView} from './postcard.js'
import {availability,develop} from './ray.js'
import {canRefine,renderingLevel} from './ray/detail.mjs'

const names=['Daylight','Low sun','Lamplight']
const symbols=['daylight','evening','lamplight']
const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
const stops=n=>n===0?'0 EV':(n>0?'+':'−')+Math.abs(n).toFixed(1)+' EV'

export function studyPage(settings){
 return `<div class="modal-scroll study-body">
   <div class="light-frame">
    <div class="light-viewport" role="group" aria-label="Inspect image with plus, minus, zero and arrow keys">
     <div class="light-print">
      <canvas class="light-reference" role="img" aria-label="Model with the selected lighting"></canvas>
      <canvas class="light-first" hidden role="img" aria-label="Previous ThreeRT rendering"></canvas>
      <canvas class="light-traced" hidden role="img" aria-label="ThreeRT rendering of the same view"></canvas>
     </div>
     <div class="paper-tools" role="group" aria-label="Magnification" hidden>
      <button data-paper="out" aria-label="Zoom out" title="Zoom out">${icon('minus')}</button>
      <button data-paper="in" aria-label="Zoom in" title="Zoom in">${icon('plus')}</button>
      <button data-paper="fit" aria-label="Fit image" title="Fit image">${icon('full')}</button>
      <button data-paper="actual" title="One image pixel per screen unit" aria-label="Show at actual size">1:1</button>
     </div>
    </div>
    <div class="light-wipe" hidden>
     <b>Tour</b><b>ThreeRT</b><i aria-hidden="true">${icon('compare')}</i>
     <input type="range" aria-label="Compare tour and ThreeRT" min="0" max="100" value="50">
    </div>
    <div class="light-wait">Preparing the view…</div>
    <button type="button" class="light-expand" aria-expanded="false" hidden>${icon('zoom')}Inspect</button>
    <button type="button" class="light-split" aria-pressed="false" hidden>${icon('compare')}Compare</button>
    <span class="light-scale" hidden></span>
    <span class="light-target-box" hidden aria-hidden="true"></span>
    <button type="button" class="light-target" title="Use this area for the next render" hidden>${icon('focus')}<span>Frame detail</span></button>
    <button type="button" class="light-abort" hidden>${icon('close')}Stop rendering</button>
   </div>
   <div class="light-foot">
    <strong class="light-place"></strong>
    <button type="button" class="light-parent" title="Return to the previous framing" hidden>${icon('back')}Back</button>
    <button type="button" class="light-wide" hidden>${icon('expand')}Full frame</button>
    <span class="light-size"></span>
   </div>
   <div class="light-resized" hidden>
    <span>Keeping the original framing for this render.</span>
    <button type="button">Use new framing</button>
   </div>
   <div class="light-choices">
    <div class="light-moods" role="group" aria-label="Light in the 3D tour">
     ${names.map((v,i)=>`<button type="button" data-hour="${i}" aria-pressed="${settings.mood===i}">${icon(symbols[i])}${v}</button>`).join('')}
    </div>
    <div class="light-exposure">
      <label for="light-ev">Exposure</label>
      <input id="light-ev" type="range" min="-15" max="15" step="1" value="${Math.round(settings.adjust*10)}">
      <output for="light-ev">${stops(settings.adjust)}</output>
      <button class="light-reset" title="Restore daylight and exposure" aria-label="Restore daylight and exposure">${icon('reset')}</button>
    </div>
   </div>
   <p class="light-help">Lighting follows you in 3D. Saving a place or copying a stop link keeps the lighting. Daylight at 0 EV restores the original views. Panoramas and photographs keep their own light.</p>
   <div class="light-controls">
    <div class="light-tools">
      <label class="light-quality" hidden><span class="sr">ThreeRT render quality</span><select id="light-quality" aria-describedby="light-advice" disabled></select></label>
      <button class="trace-go" disabled>${icon('rays')} Render with ThreeRT</button>
      <button class="trace-compare" aria-pressed="false" hidden>${icon('compare')} Compare</button>
      <button class="trace-clear" hidden>Tour view</button>
      <button class="light-save" disabled>${icon('save')} Save PNG</button>
    </div>
    <div class="ray-surface" hidden>
      <div role="group" aria-label="Architectural detail" aria-describedby="surface-meaning">
       <button data-fidelity="0" aria-pressed="true">Regular</button>
       <button data-fidelity="1" aria-pressed="false">Fine surfaces</button>
      </div>
      <small id="surface-meaning">Choose Fine surfaces to prioritise visible stonework, roofs and fittings.</small>
    </div>
    <div class="ray-path" hidden>
      <div role="group" aria-label="ThreeRT light paths">
       <button data-bounce="0" aria-pressed="true">Standard</button>
       <button data-bounce="1" aria-pressed="false">Second bounce</button>
      </div>
      <small id="bounce-meaning">One reflected or diffuse segment per camera ray.</small>
    </div>
    <div class="ray-paired" hidden>
      <span>Compare with</span>
      <button class="pair-tour" aria-pressed="true">3D tour</button>
      <button class="pair-render" aria-pressed="false">Previous render</button>
    </div>
    <p class="print-note" id="light-print-advice" hidden>4K still uses up to 3,840 pixels on the long side and 64 passes. It can take a long time. After the first pass, the preview stays in place while ThreeRT refines sections of the image. The complete image replaces it when all sections finish.</p>
    <p id="light-advice" hidden>Full ThreeRT uses its own path tracer and a smaller portion of the model. Expect different colours, shadows and fine detail. This experimental mode can use several GB of memory and take many minutes. Stop if your device becomes slow. Automatic refinement always uses the compact renderer.</p>
    <progress class="light-progress" hidden aria-label="Ray tracing progress"></progress>
    <p class="light-info" role="status" aria-live="polite"></p>
    <button class="light-examples" data-go="proofs">${icon('rays')} View nine ThreeRT comparisons ${icon('arrow')}</button>
    <button class="setting light-auto" role="switch" aria-checked="${!!settings.trace}" hidden>
     <span>Refine the tour when I stop<small>ThreeRT adds reflections and soft shadows to stationary views. Uses extra data, graphics memory and battery. Applies for this visit.</small></span><i></i>
    </button>
    <details class="light-notes">
      <summary>How the lighting works</summary>
      <p>Choose <b>Inspect</b> to fill the window. Use the zoom buttons, pinch or scroll, then drag the view. With the image focused, use + or − to zoom, arrow keys to move and 0 to fit. Choose <b>1:1</b> to see each image pixel at one browser pixel. The comparison handle moves independently. A saved PNG includes the whole study image. At extreme window shapes, both images use a centre crop to keep the same framing. If you rotate or resize the window, the render keeps its original frame. Choose Tour view or Use new framing to release it.</p>
      <p>For a close-up, choose <b>Inspect</b>, zoom in and drag the detail into the outline. Choose <b>Frame detail</b> to view that area of the model, then <b>Render with ThreeRT</b> to trace it at the selected resolution. Repeat up to 32×. Use <b>Back</b> for the preceding detail or <b>Full frame</b> for the original lens. The last framed still can be restored if the camera and lighting match. Save important renders before changing the light or framing another still. The experimental full engine requires the original lens.</p>
      <p>The model uses three lighting studies. Low sun casts longer shadows from the west. Lamplight reduces the daylight entering through the roofs and gives more weight to light from the lamps. Exposure controls the brightness of the whole image. At the entrance, four virtual lights approximate the pattern on the walls in a 2006 photograph by Hynek Moravec. <button data-go="parvis-night">Compare the parvis at night</button>. The lighting and positions are estimates. They do not predict conditions on a particular date.</p>
      <p>Choose <b>CPU preview</b> to ray-trace a still with your device’s processor. A CPU still takes longer. On supported desktops, CPU 4K still renders up to 3,840 pixels on the long side. Stop at any pass to keep the latest image. On a phone, allow extra time and watch battery use. The regular 3D tour and the nine comparisons work without running a render.</p>
      <p>The CPU and WebGPU stills use a compact version of Meshy’s ThreeRT. The two previews use smaller images and fewer passes. Each worker traces rays from your camera through selected parts of the church. Direct shadows and a reflected or scattered ray add to light calculated in advance on the full model. The image gets clearer over several passes. Fine details and colours can differ from the tour. Choose Compare to move the divider. Changing the lighting or closing this panel ends the render. Choose Save PNG to keep the last image.</p>
      <p>On supported desktops, try <b>Fine surfaces</b> with a detailed or 4K still. ThreeRT checks which surfaces face the camera before loading the detailed model. It takes longer and can use more memory. For a comparison, finish a regular still below 4K and switch only the surface setting. Render again and drag the divider to see both. A saved PNG records the setting. When you turn on automatic refinement, supported WebGPU desktops can also use Fine surfaces throughout this visit.</p>
      <p><b>Second bounce</b> follows more light through the scene and checks for close shadows in the stonework. It takes more time. Use the same camera and quality to render both settings, then compare them with the divider. The viewer keeps a previous still up to 2.5 million pixels. The choice also applies to automatic refinement and stays in this tab. Full ThreeRT uses its own path tracer.</p>
      <p>Saved images include the camera position and project credits. See <button data-go="credits">credits and licences</button> before sharing. The city model includes © OpenStreetMap contributors.</p>
    </details>
   </div>
  </div>`
}

export function lightStudy(modal,ctrl,settings){
 const $=s=>modal.querySelector(s)
 const body=$('.study-body'),info=$('.light-info'),waiter=$('.light-wait'),place=$('.light-place'),size=$('.light-size')
 const frame=$('.light-frame'),print=$('.light-print'),base=$('.light-reference')
 let photo=$('.light-traced')
 const fader=$('.light-wipe'),divider=fader.querySelector('input'),compare=$('.trace-compare'),clear=$('.trace-clear')
 const save=$('.light-save'),trace=$('.trace-go'),progress=$('.light-progress')
 const framing=$('.light-resized')
 const auto=$('.light-auto'),quality=$('#light-quality'),advice=$('#light-advice')
 const paths=$('.ray-path'),pathHelp=$('#bounce-meaning'),pairControls=$('.ray-paired'),first=$('.light-first')
 const selectPrevious=$('.pair-render'),selectTour=$('.pair-tour')
 const [leftLabel,rightLabel]=fader.querySelectorAll('b')
 const surfaces=$('.ray-surface'),surfaceHelp=$('#surface-meaning')
 let fine=!!settings.fineSurfaces
 const surfaceName=value=>value?'Fine surfaces':'Regular'
 const pathName=extra=>extra?'Second bounce':'Standard'
 const preset=()=>ready?.presets?.find(p=>p.key===quality.value)
 const caution=()=>quality.value==='full'
 const printNote=$('.print-note')
 const gpuNote=printNote.textContent
 const printing=()=>quality.value==='print'||quality.value==='studio'
 const ev=$('#light-ev'),output=$('.light-exposure output')
 const state={running:false,alive:true,present:false,split:false,busy:false,reframe:false,previous:false,comparePasses:false}
 let current,key,request=0,job,ready,resize,timer=0,waitJob=0
 const message=s=>{info.textContent=s}
 function fallback(){
   const p=preset()
   if(!p)return ready?.notice||'Checking WebGPU support…'
   if(p.level.mode==='cpu'){
     const size='Up to '+p.level.long+' px · '+p.level.count+' passes. '
     if(p.key==='studio')return size+'A large CPU render can take hours. Use Preview to check the framing first.'
     const cost=p.key==='local'?'Uses your processor and extra data. Allow a few minutes.':'May take many minutes and use significant battery power.'
     return (ready.hardware?'':'Using the CPU because hardware WebGPU is unavailable. ')+size+cost+' Stop at any time.'
   }
   const note=caution()||printing()?'Starts only when you choose Render.':'The first render loads extra data and may take several minutes. You can stop at any time.'
   return 'Optional WebGPU still · up to '+p.level.long+' px · '+p.level.count+' passes. '+note
 }
 const label=()=>names[settings.mood]
 const wide=$('.light-wide'),parent=$('.light-parent')
 const previous=[]
 let detail=null,lens=null,heldPhoto=null
 const inspection=inspectStill(modal,fit,frameDetail)
 function status(){
   const canvas=state.present?photo:base
   size.textContent=current?canvas.width+' × '+canvas.height+(state.present?' · '+state.samples+(state.samples===1?' pass':' passes'):''):''
   surfaces.hidden=!canRefine(preset())
   for(const b of surfaces.querySelectorAll('[data-fidelity]')){
     b.setAttribute('aria-pressed',String(Boolean(+b.dataset.fidelity)===fine))
     b.disabled=!current||state.busy||state.running
   }
   surfaceHelp.textContent=(state.present&&state.fine!==fine?'Next render · ':'')+
     (fine?'Prioritises visible carvings, roofs and fittings. Uses extra time and memory.':'Choose Fine surfaces for more of the detailed geometry in this view.')
   paths.hidden=!ready?.ok||caution()
   for(const b of paths.querySelectorAll('[data-bounce]')){
     b.setAttribute('aria-pressed',String(Boolean(+b.dataset.bounce)===!!settings.reflected))
     b.disabled=!current||state.busy||state.running
   }
   pathHelp.textContent=(state.present&&state.extra!==!!settings.reflected?'Next render · ':'')+
     (settings.reflected?'More reflected light paths and close shadows. Takes longer.':'One reflected or diffuse segment per camera ray.')
   quality.parentElement.hidden=!ready?.ok
   quality.disabled=!current||!ready?.ok||state.busy||state.running
   advice.hidden=!caution()
   printNote.hidden=!printing()
   printNote.textContent=quality.value==='studio'?
     'CPU 4K still keeps the complete first pass available while it refines the image in strips. Save the preview or stop at any time. Keep this tab open. The final 16-pass image replaces the preview when all strips finish.':gpuNote
   if(printing()||caution())quality.setAttribute('aria-describedby',printing()?'light-print-advice':'light-advice')
   else quality.removeAttribute('aria-describedby')
   compare.hidden=clear.hidden=!state.present
   framing.hidden=!state.reframe
   framing.querySelector('button').disabled=state.running
   compare.setAttribute('aria-pressed',String(state.split))
   trace.disabled=!state.running&&(state.busy||!current||!ready?.ok)
   trace.classList.toggle('active',state.running)
   trace.innerHTML=state.running?icon('close')+'Stop rendering':icon('rays')+(state.present?'Render again':'Render with ThreeRT')
   progress.hidden=!state.running
   auto.hidden=!(ready?.level||settings.trace)
   if(!auto.hidden){
     const mode=ready?.level?.budget>=400000&&fine?' with Fine surfaces':''
     auto.querySelector('small').textContent='ThreeRT adds reflections and soft shadows to stationary views'+mode+'. Uses extra data, graphics memory and battery. Applies for this visit.'
   }
   auto.disabled=!current||state.busy||state.running
   auto.setAttribute('aria-checked',String(!!settings.trace))
   save.disabled=!current||state.busy
   photo.hidden=!state.present
   const pair=state.present&&state.previous,ab=pair&&state.comparePasses
   const detailPair=pair&&state.compareDetail
   const before=detailPair?surfaceName(!state.fine):pathName(!state.extra)
   const after=detailPair?surfaceName(state.fine):pathName(state.extra)
   const left=ab?before:'Tour'
   const right=pair?after:state.fine?'Fine surfaces':state.extra?'Second bounce':'ThreeRT'
   if(state.present&&state.extra!==undefined)size.textContent+=' · '+pathName(state.extra)+(state.fine?' · Fine surfaces':'')
   pairControls.hidden=!pair
   selectPrevious.textContent=pair?before:'Previous render'
   selectTour.setAttribute('aria-pressed',String(!ab))
   selectPrevious.setAttribute('aria-pressed',String(ab))
   base.hidden=state.present&&(!state.split||ab)
   first.hidden=!state.split||!ab
   fader.hidden=!state.split
   leftLabel.textContent=left;rightLabel.textContent=right
   print.classList.toggle('split',state.split)
   divider.setAttribute('aria-label','Compare '+left+' and '+right)
   divider.setAttribute('aria-valuetext',divider.value+'% '+left+', '+(100-+divider.value)+'% '+right)
   wide.hidden=!detail
   parent.hidden=previous.length<2
   wide.disabled=parent.disabled=state.running||state.busy
   const full=quality.querySelector('option[value=full]')
   if(full)full.disabled=!!detail
   if(current)inspection.refresh(state.present,state.split,state.running,state.samples,
     !state.busy&&!state.reframe&&!caution(),detail)
   const used=settings.mood||settings.adjust
   document.querySelector('#tools [data-go="lighting"]')?.classList.toggle('light-set',!!used)
   for(const b of body.querySelectorAll('[data-hour]'))b.setAttribute('aria-pressed',String(+b.dataset.hour===settings.mood))
 }
 function forget(){
   state.rollback=null
   state.previous=false;state.comparePasses=false;state.compareDetail=false
   first.width=first.height=1
 }
 // Compare one variable at a time. A second image is retained only if
 // it has the exact same dimensions, quality, lens and number of samples.
 function comparable(selected){
   if(!state.present||!selected||state.choice!==selected.key||state.extra===undefined||
      state.samples!==selected.level.count||photo.width*photo.height>2500000)return false
   const newDetail=canRefine(selected)&&fine
   return (newDetail!==state.fine)!==(state.extra!==!!settings.reflected)
 }
 function remember(selected){
   if(!comparable(selected))return false
   try{
     first.width=photo.width;first.height=photo.height
     first.getContext('2d',{alpha:false}).drawImage(photo,0,0)
     const byDetail=state.extra===!!settings.reflected
     first.setAttribute('aria-label',(byDetail?surfaceName(state.fine):pathName(state.extra))+' rendering of this view')
     const {renderer,samples,extra,choice}=state
     return {renderer,samples,extra,choice,fine:state.fine}
   }catch{return false}
 }
 function recover(){
   if(!state.rollback||state.present)return
   // No new pass arrived. Restore the completed still, including the
   // sampling and transport metadata that will be written to a PNG.
   photo.width=first.width;photo.height=first.height
   photo.getContext('2d',{alpha:false}).drawImage(first,0,0)
   Object.assign(state,state.rollback,{present:true})
   forget()
 }
 function stop(reset=true,retain=false){
   job?.abort()
   job=null
   state.running=false
   if(reset){
     state.reframe=false
     state.present=state.split=false
     state.samples=0
     state.renderer=state.choice=state.extra=undefined;state.fine=false
     if(!retain)forget()
     else{
       state.previous=true;state.comparePasses=true
       state.compareDetail=retain.extra===!!settings.reflected
       state.rollback=retain
     }
     photo.width=photo.height=1
     divider.value='50'
   }else recover()
   status()
 }
 function fit(){
   if(!current)return
   const ratio=current.aspect,w=Math.min(frame.clientWidth,Math.floor(frame.clientHeight*ratio))
   print.style.width=w+'px'
   print.style.height=Math.round(w/ratio)+'px'
   inspection.align()
 }
 function observe({source,spec:view}){
   if(!state.alive)return
   const {spec,x,y,w,h}=studyCrop(view,source.width,source.height)
   if(lens)Object.assign(spec,{detail:lens.detail,offset:lens.offset})
   const stamp=JSON.stringify(spec)
   // Keep the exact reference, off-axis lens and aspect used to start
   // this render, even across a browser resize or rotation.
   if(key&&(state.running||state.present)&&!state.busy){
     state.reframe=stamp!==key
     fit()
     status()
     return
   }
   if(key&&key!==stamp){
     stop()
     if(!state.busy)message(fallback())
   }
   current=spec
   key=stamp
   place.textContent=spec.name+(spec.detail?' · '+(1/spec.detail.side).toFixed(1)+'× detail':spec.sourceLens?' · Centre crop':'')
   if(!state.busy&&Math.round(spec.adjust*10)!==+ev.value){
     ev.value=Math.round(spec.adjust*10)
     exposure()
   }
   waiter.hidden=true
   fit()
   const bw=Math.max(1,Math.round(w)),bh=Math.max(1,Math.round(h))
   if(base.width!==bw)base.width=bw
   if(base.height!==bh)base.height=bh
   const ctx=base.getContext('2d',{alpha:false})
   ctx.fillStyle='#e3dccc'
   ctx.fillRect(0,0,base.width,base.height)
   ctx.drawImage(source,x,y,w,h,0,0,bw,bh)
   status()
 }
 // Both the model preview and the worker use the same off-axis frustum.
 // A crop does not change the tour's view, track or authored camera.
 observe.frame=cam=>{
   lens=detail?detailLens(cam.fov,cam.aspect,detail):null
   if(!lens)return
   const {viewFov,dx,dy}=lens
   const a=cam.aspect
   cam.fov=viewFov
   cam.setViewOffset(a,1,dx*a*.5,-dy*.5,a,1)
 }
 // Detach one completed canvas, including a stopped partial render.
 // A 4K image is never copied or read back solely to visit a detail.
 function releasePhoto(){
   if(!heldPhoto)return
   heldPhoto.canvas.width=heldPhoto.canvas.height=1
   heldPhoto=null
 }
 function holdPhoto(){
   if(!state.present)return
   releasePhoto()
   const {renderer,samples,extra,choice,fine}=state
   heldPhoto={canvas:photo,key,detail,fields:{renderer,samples,extra,choice,fine}}
   const blank=photo.cloneNode(false)
   blank.width=blank.height=1
   photo.replaceWith(blank)
   photo=blank
 }
 function restorePhoto(){
   if(!heldPhoto)return false
   if(heldPhoto.key!==key){
     // A changed aspect, light, or camera cannot share a comparison.
     if(!previous.includes(heldPhoto.detail))releasePhoto()
     return false
   }
   photo.replaceWith(heldPhoto.canvas)
   photo=heldPhoto.canvas
   Object.assign(state,heldPhoto.fields,{present:true})
   heldPhoto=null
   status()
   return true
 }
 function frameDetail(box,back=false){
   if(!state.alive||state.busy||state.running||!current||box&&(caution()||state.reframe))return
   if(box){
     holdPhoto()
     previous.push(detail)
   }else if(back)box=previous.pop()??null
   else previous.length=0
   stop()
   detail=box
   ctrl.draw(false,false,true)
   const restored=restorePhoto()
   message(restored?'Previous render restored.':box?'Detail framed. Render to trace this area at the selected resolution.':fallback())
   ;(box?(trace.disabled?save:trace):$('.light-expand')).focus({preventScroll:true})
 }
 wide.onclick=()=>frameDetail(null)
 parent.onclick=()=>frameDetail(null,true)
 const rest=ctrl.studyFrames(observe)
 if(typeof ResizeObserver!=='undefined'){
  resize=new ResizeObserver(fit)
  resize.observe(frame)
 }
 function exposure(){
   let value=stops(+ev.value/10)
   output.textContent=value
   ev.setAttribute('aria-valuetext',value)
   ev.style.setProperty('--fill',(50+(+ev.value/30)*100)+'%')
 }
 async function change(hour,adjust=+ev.value/10){
   ctrl.cancelLight()
   if(hour!==0&&!ctrl.world){message('The 3D model is still loading. Try again in a moment.');return}
   clearTimeout(timer)
   const sequence=++request
   stop()
   ev.value=Math.round(adjust*10)
   exposure()
   state.busy=true
   status()
   try{
     if(hour!==0&&!ctrl.world.readyLight){
       message('Loading sunlight and lamp positions…')
       await ctrl.world.lightFields()
     }
     if(sequence!==request||!state.alive)return
     message('Updating the lighting…')
     await wait()
     if(sequence!==request||!state.alive)return
     settings.mood=hour
     settings.adjust=adjust
     ctrl.lightingChanged()
     ctrl.draw(false,false,true)
     message(fallback())
   }catch(e){
     if(sequence!==request||!state.alive)return
     ev.value=Math.round(settings.adjust*10)
     exposure()
     message('This lighting file could not be opened. Daylight is available. Try again when the download is complete.')
   }finally{
     if(sequence===request&&state.alive){state.busy=false;status()}
   }
 }
 function releaseLens(){
   const changed=state.reframe
   stop()
   if(changed&&state.alive&&ctrl.world)ctrl.draw(false,false,true)
   message(fallback())
 }
 framing.querySelector('button').onclick=()=>{if(!state.running)releaseLens()}
 async function run(){
   if(state.running){
     stop(false)
     if(!state.present&&state.reframe)releaseLens()
     message(state.present?'Stopped. You can save the last pass.':'Rendering stopped. The tour view is unchanged.')
     return
   }
   if(!current||state.busy||!ready?.ok||!preset()||detail&&caution())return
   const held=state.reframe
   const selected=preset()
   const full=selected.key==='full',cpu=selected.level.mode==='cpu'
   const extra=!full&&!!settings.reflected
   const level=renderingLevel(selected,fine,extra)
   stop(true,!full&&remember(selected))
   state.reframe=held
   const control=job=new AbortController()
   state.running=true
   progress.removeAttribute('value')
   status()
   message('Preparing ThreeRT…')
   try{
     await develop(current,{level},control.signal,{
      report(text,value){
       if(control.signal.aborted)return
       message(text)
       if(value!==undefined){progress.max=1;progress.value=value}
      },
      show(bitmap,passes){
       if(!control.signal.aborted){
         if(photo.width!==bitmap.width)photo.width=bitmap.width
         if(photo.height!==bitmap.height)photo.height=bitmap.height
         const ctx=photo.getContext('2d',{alpha:false})
         if(bitmap instanceof ImageData)ctx.putImageData(bitmap,0,0)
         else ctx.drawImage(bitmap,0,0)
         state.rollback=null
         if(state.previous&&(first.width!==bitmap.width||first.height!==bitmap.height))forget()
         if(!state.present&&state.previous)state.split=true
         state.present=true
         state.choice=selected.key
         state.extra=full?undefined:extra
         state.samples=passes
         state.fine=!!level.architecture
         state.renderer=full?'ThreeRT full':selected.key==='studio'?'ThreeRT compact · CPU 4K':cpu?'ThreeRT compact · CPU':'ThreeRT compact'
         status()
       }
       bitmap.close?.()
      }
     })
   }catch(e){
     if(!control.signal.aborted){
       recover()
       message((e.publicMessage||'ThreeRT could not complete this view.')+(state.present?' You can save the last pass.':' The regular 3D view is still available.'))
       if(full||printing()){
         quality.value='detail'
         message(info.textContent+' Detailed still is selected for the next attempt.')
       }else if(!cpu&&ready.presets.some(p=>p.key==='local')){
         quality.value='local'
         message(info.textContent+' CPU preview is selected for the next attempt.')
       }else if(cpu&&selected.key!=='local'){
         quality.value='local'
         message(info.textContent+' Try a smaller CPU preview.')
       }else if(e.blocked)ready={ok:false,notice:info.textContent}
     }
   }finally{
     if(job===control){
       job=null
       recover()
       state.running=false
       if(!state.present&&state.reframe){
         state.reframe=false
         if(ctrl.world)ctrl.draw(false,false,true)
       }
       status()
     }
   }
 }
 async function saveFrame(){
   if(!current||state.busy)return
   try{
     const name=label()
     const frame={...current,renderer:state.present?state.renderer:'Tour',samples:state.present?state.samples:undefined,
       surfaces:state.present&&state.fine?'Fine surfaces':undefined,
       transport:state.present&&state.extra!==undefined?{name:pathName(state.extra),maxBounces:state.extra?2:1,contact:state.extra}:undefined}
     await saveView(state.present?photo:base,frame,name,state.present)
     if(state.alive&&!state.running)message(name+' image saved with camera information and credits.')
   }catch{if(state.alive)message('This browser could not save the image. You can still take a screenshot.')}
 }
 quality.onchange=()=>{
   status()
   message(fallback())
 }
 auto.onclick=async()=>{
   auto.disabled=true
   const problem=await ctrl.refinement.enable(!settings.trace,ready)
   if(!state.alive)return
   status()
   message(problem||(settings.trace?'Automatic ThreeRT is on. Close the study, then pause at any view to render.':'Automatic ThreeRT is off.'))
 }
 body.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled)return
   if(b.dataset.bounce!==undefined||b.dataset.fidelity!==undefined){
     const isSurface=b.dataset.fidelity!==undefined
     if(isSurface)settings.fineSurfaces=fine=!!+b.dataset.fidelity
     else settings.reflected=!!+b.dataset.bounce
     status()
     const name=isSurface?surfaceName(fine):pathName(settings.reflected)
     message(name+' selected. '+(comparable(preset())?'Render again at this quality to compare.':
       state.present?'Choose Render again to replace the current still.':'Choose Render with ThreeRT to start.'))
   }
   if(b===selectTour||b===selectPrevious){
     state.comparePasses=b===selectPrevious
     state.split=true
     status()
     divider.focus({preventScroll:true})
   }
   if(b.dataset.hour!==undefined)change(+b.dataset.hour)
   if(b.classList.contains('light-reset'))change(0,0)
   if(b===compare){state.split=!state.split;status();if(state.split)divider.focus({preventScroll:true})}
   if(b===clear)releaseLens()
   if(b===trace)run()
   if(b===save)saveFrame()
 })
 ev.addEventListener('input',()=>{
   exposure()
   clearTimeout(timer)
   request++
   stop()
   state.busy=true
   status()
   timer=setTimeout(()=>change(settings.mood),179)
 })
 ev.addEventListener('change',()=>{clearTimeout(timer);change(settings.mood)})
 divider.addEventListener('input',status)
 exposure()
 status()
 message(fallback())
 availability().then(result=>{
   if(!state.alive)return
   ready=result
   for(const option of ready.presets||[])quality.add(new Option(option.name,option.key))
   if(!state.busy)message(fallback())
   status()
 })
 if(!current){
   const check=()=>{
    if(!state.alive||current)return
    if(document.body.classList.contains('static')){
      waiter.textContent='The light study needs the 3D model. Fixed views remain available.'
      return
    }
    if(ctrl.world)ctrl.draw(false,false,true)
    else waitJob=setTimeout(check,400)
   }
   check()
 }
 return ()=>{
   state.alive=false
   ++request;clearTimeout(timer);clearTimeout(waitJob)
   resize?.disconnect()
   releasePhoto()
   stop()
   inspection.release()
   rest()
   base.width=base.height=1
 }
}
