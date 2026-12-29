// Shared controls for plans, measured distances and photographs.
// Positions are in pixels relative to the centre of the paper, before zoom.
import {clamp} from './navigation.mjs'
import {icon} from './icons.js'
const {abs,hypot,exp,min,max}=Math
export const controls=(label)=>`<div class="paper-tools" role="group" aria-label="${label} controls">
 <button data-paper="in" aria-label="Zoom in">${icon('plus')}</button>
 <button data-paper="out" aria-label="Zoom out">${icon('minus')}</button>
 <button data-paper="fit" aria-label="Fit ${label}">${icon('full')}</button>
</div>`
export function paper(frame,mount,{paint=()=>{},point=()=>{},custom=()=>false,swipe=null,limit=6}={}){
 let W=0,H=0,w=0,h=0,scale=1,x=0,y=0,lock=false,initial,clickOK=true
 const fingers=new Map()
 const tool=frame.querySelector('.paper-tools')
 const position=(l,t)=>[W*.5+x+(l-.5)*w*scale,H*.5+y+(t-.5)*h*scale]
 const inverse=(u,v)=>[(u-W*.5-x)/(w*scale)+.5,(v-H*.5-y)/(h*scale)+.5]
 function show(){
   const dx=max((scale*w-W)*.5,min(36,(scale-1)*w*.5))
   const dy=max((scale*h-H)*.5,min(36,(scale-1)*h*.5))
   x=clamp(x,-dx,dx)
   y=clamp(y,-dy,dy)
   mount.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')'
   frame.classList.toggle('magnified',scale>1.01)
   tool.querySelector('[data-paper=in]').disabled=scale>=limit-.004
   tool.querySelector('[data-paper=out]').disabled=scale<1.005
   tool.querySelector('[data-paper=fit]').disabled=scale<1.005
   paint({W,H,w,h,scale,x,y,position,inverse})
 }
 function resize(){
   const rect=mount.getBoundingClientRect()
   const prev=mount.style.transform?scale:1
   let a=frame.clientWidth,b=frame.clientHeight,c=rect.width/prev,d=rect.height/prev
   if(!a||!b||!c||!d)return
   if(w&&h){x=x*c/w;y=y*d/h}
   W=a;H=b;w=c;h=d;show()
 }
 function zoom(f,u=W*.5,v=H*.5){
    const n=clamp(scale*f,1,limit),q=n/scale
    x=x*q+(1-q)*(u-W*.5);y=y*q+(1-q)*(v-H*.5);scale=n;show()
 }
 const loc=e=>{let r=frame.getBoundingClientRect();return [e.clientX-r.left-frame.clientLeft,e.clientY-r.top-frame.clientTop]}
 function setup(){
    let [[u,v],[a,b]=[u,v]]=[...fingers.values()]
    return {x,y,scale,u:(u+a)*.5,v:(v+b)*.5,d:hypot(a-u,b-v)}
 }
 frame.addEventListener('pointerdown',e=>{
   if(e.button!==0||e.target.closest('.paper-tools,.map-ruler'))return
   if(!fingers.size){lock=false;clickOK=true}
   if(e.target.closest('button'))e.target.closest('button').setPointerCapture(e.pointerId)
   else frame.setPointerCapture(e.pointerId)
   fingers.set(e.pointerId,loc(e))
   if(fingers.size>1)clickOK=false
   initial=setup()
 })
 frame.addEventListener('pointermove',e=>{
   if(!fingers.has(e.pointerId))return
   fingers.set(e.pointerId,loc(e))
   const q=setup(),o=initial,du=q.u-o.u,dv=q.v-o.v
   if(!lock&&hypot(du,dv)<(e.pointerType==='touch'?6:3.2)&&abs(q.d-o.d)<2.5)return
   lock=true;clickOK=false;frame.classList.add('panning')
   scale=clamp(o.scale*(o.d>4?q.d/o.d:1),1,limit)
   const f=scale/o.scale
   x=o.x*f+(1-f)*(o.u-W*.5)+du
   y=o.y*f+(1-f)*(o.v-H*.5)+dv
   show()
 })
 function lift(e){
   if(!fingers.delete(e.pointerId))return
   if(e.type!=='pointerup')clickOK=false
   if(fingers.size){initial=setup();return}
   frame.classList.remove('panning')
   let o=initial
   if(!clickOK&&swipe&&!o.d&&e.type==='pointerup'&&scale===1){
    let [a,b]=loc(e),s=a-o.u,t=b-o.v
    if(abs(s)>max(.16*W,42)&&abs(t)<abs(s)*.55)swipe(s>0?-1:1)
   }
 }
 for(let k of ['pointerup','pointercancel','lostpointercapture'])frame.addEventListener(k,lift)
 frame.addEventListener('click',e=>{
    if(e.target.closest('.map-ruler'))return
    const tool=e.target.closest('button[data-paper]')
    if(tool){
      let k=tool.dataset.paper
      if(!custom(k,api))zoom(k==='fit'?0:k==='in'?1.63:1/1.63)
      return
    }
    if(e.detail&&!clickOK){e.preventDefault();e.stopImmediatePropagation();return}
    if(!e.target.closest('button')&&e.detail===1)point(inverse(...loc(e)),api)
 },true)
 frame.addEventListener('dblclick',e=>{
   if(!e.target.closest('button')&&!frame.classList.contains('measuring'))zoom(scale>=2.6?0:2.46,...loc(e))
 })
 frame.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.metaKey)return
   e.preventDefault();zoom(exp(-clamp(e.deltaY*(e.deltaMode?16:1)*.00285,-.61,.61)),...loc(e))
 },{passive:false})
 frame.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(['+','=','-','0'].includes(e.key))zoom(e.key==='0'?0:e.key==='-'?1/1.5:1.5)
    else if(!swipe&&scale>1&&/^Arrow/.test(e.key)){
      x+=(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0)*.16*W
      y+=(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*.16*H;show()
    }else return
    e.preventDefault()
 })
 const observer=new ResizeObserver(resize)
 observer.observe(frame);observer.observe(mount)
 // Recompute the pin positions within the viewport resize event as well.
 // A previous frame's virtual paper must not outlive a rotation.
 window.addEventListener('resize',resize)
 const api={show,zoom,resize,position,get scale(){return scale},center(l,t,k=scale){scale=clamp(k,1,limit);x=-(l-.5)*w*scale;y=-(t-.5)*h*scale;show()}}
 resize()
 return {api,release(){window.removeEventListener('resize',resize);observer.disconnect()}}
}
