// One transform serves both canvases. The comparison boundary stays in
// screen coordinates, even when the centre of the image is off screen.
import {icon} from './icons.js'
import {paper} from './paper.js'
import {detailBox,nestDetail} from './studyCrop.mjs'

export function inspectStill(modal,update,select){
 const $=s=>modal.querySelector(s)
 const body=$('.study-body'),frame=$('.light-frame'),print=$('.light-print')
 const base=$('.light-reference'),viewport=$('.light-viewport'),tools=$('.paper-tools')
 const wipe=$('.light-wipe'),divider=wipe.querySelector('input'),handle=wipe.querySelector('i')
 const expand=$('.light-expand'),scale=$('.light-scale'),split=$('.light-split')
 const abort=$('.light-abort')
 const target=$('.light-target'),mark=$('.light-target-box')
 let selection=null,canSelect=false,parent=null
 const [left,right]=wipe.querySelectorAll('b')
 let active=false,drag=null,pane,rect,top=0,hasRender=false,painting=0,running=false,passes=0
 const limit=32
 function draw(){
   if(frame.clientWidth<=0||!print.clientWidth)return
   const w=frame.clientWidth,h=frame.clientHeight
   const full=active&&rect
   const x=full?rect.position(0,0)[0]:(w-print.offsetWidth)/2
   const y=full?rect.position(0,0)[1]:(h-print.offsetHeight)/2
   const width=full?rect.w*rect.scale:print.offsetWidth
   const height=full?rect.h*rect.scale:print.offsetHeight
   const l=Math.max(0,x),r=Math.min(w,x+width)
   const t=Math.max(0,y),b=Math.min(h,y+height)
   if(active){
     const px=hasRender?$('.light-traced').width:base.width
     scale.textContent=Math.max(1,Math.round(width*100/px))+'%'+(running&&passes&&frame.clientWidth>=520?' · Pass '+passes:'')
     scale.title=px+' px at the original resolution'
     tools.querySelector('[data-paper=actual]').disabled=Math.abs(width-px)<1||px<width/(rect?.scale||1)-1
   }
   const box=full&&canSelect&&!running?detailBox(x,y,width,height,w,h):null
   selection=nestDetail(parent,box)
   target.hidden=!box
   target.disabled=!selection
   mark.hidden=!selection
   if(box){
     const {u,v,side}=box
     const label=selection?'Frame detail · '+(1/selection.side).toFixed(1)+'×':'32× limit · Zoom out'
     if(target.lastElementChild.textContent!==label)target.lastElementChild.textContent=label
     Object.assign(mark.style,{left:x+(u-side*.5)*width+'px',top:y+(v-side*.5)*height+'px',
       width:width*side+'px',height:height*side+'px'})
   }
   if(wipe.hidden)return
   Object.assign(wipe.style,{left:l+'px',top:t+'px',width:r-l+'px',height:b-t+'px'})
   const part=+divider.value
   const edge=l+(r-l)*part/100
   left.hidden=edge-l<Math.max(75,left.textContent.length*7.6+32)
   right.hidden=r-edge<Math.max(90,right.textContent.length*7.6+32)
   wipe.style.setProperty('--split',part+'%')
   print.style.setProperty('--split',Math.max(0,Math.min(100,(edge-x)*100/width))+'%')
 }
 function align(){
    if(active)pane?.api.resize()
    else draw()
 }
 function full(value){
   if(active===value)return
   active=value
   if(active)top=body.scrollTop
   modal.classList.toggle('light-detail',value)
   tools.hidden=scale.hidden=!active
   split.hidden=!hasRender||!active
   abort.hidden=!running||!active
   expand.innerHTML=active?icon('shrink')+'Done':icon('zoom')+'Inspect'
   expand.setAttribute('aria-expanded',String(active))
   if(active){
     viewport.tabIndex=0
     body.scrollTop=0
     if(!pane)pane=paper(viewport,print,{
        limit,
        paint(p){rect=p;draw()},
        custom(action,api){
          if(action!=='actual')return false
          const px=hasRender?$('.light-traced').width:base.width
          api.zoom(px/(rect.w*rect.scale))
          viewport.focus({preventScroll:true})
          return true
        }
     })
   }else{
     viewport.removeAttribute('tabindex')
     pane?.api.center(.5,.5,1)
   }
   update()
   body.scrollTop=active?0:top
   cancelAnimationFrame(painting)
   painting=requestAnimationFrame(()=>{update();body.scrollTop=active?0:top})
   ;(active?viewport:expand).focus({preventScroll:true})
 }
 function refresh(present,paired,working,count,canFrame,detail){
    parent=detail
    canSelect=canFrame
    hasRender=present
    running=working
    passes=count
    abort.hidden=!running||!active
    expand.hidden=false
    split.hidden=!present||!active
    split.setAttribute('aria-pressed',String(paired))
    draw()
 }
 function cancel(e){
    if(!active)return
    e.preventDefault()
    e.stopImmediatePropagation()
    full(false)
 }
 // Native dialog cancellation can become non-cancellable after
 // several dismissals. Handle keyboard Escape before the default.
 function key(e){
    if(e.key==='Escape'&&active&&modal.open)cancel(e)
 }
 document.addEventListener('keydown',key,true)
 modal.addEventListener('cancel',cancel,true)
 abort.onclick=()=>{if(running)$('.trace-go').click()}
 expand.onclick=()=>full(!active)
 target.onclick=()=>{
   if(!active||!selection||running)return
   const box=selection
   full(false)
   select(box)
 }
 split.onclick=()=>{$('.trace-compare').click();if(wipe.hidden)split.focus({preventScroll:true})}
 function move(e){
   const box=wipe.getBoundingClientRect()
   divider.value=Math.round(Math.max(0,Math.min(1,(e.clientX-box.left)/Math.max(1,box.width)))*100)
   divider.dispatchEvent(new Event('input',{bubbles:true}))
 }
 handle.onpointerdown=e=>{
    if(e.button!==0||drag!==null||!active)return
    e.preventDefault()
    drag=e.pointerId
    handle.setPointerCapture(drag)
    move(e)
 }
 handle.onpointermove=e=>{if(e.pointerId===drag)move(e)}
 for(const name of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(name,e=>{if(e.pointerId===drag)drag=null})
 return {align,refresh,release(){
   document.removeEventListener('keydown',key,true)
   modal.removeEventListener('cancel',cancel,true)
   cancelAnimationFrame(painting)
   pane?.release()
   modal.classList.remove('light-detail')
 }}
}
