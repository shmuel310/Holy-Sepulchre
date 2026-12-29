// Shared mouse, two-finger, wheel and keyboard controls for 3D inspections.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export function scanControls(canvas,{pan,spin,magnify,reset,inspect=()=>{},panFirst=()=>false}){
 const fingers=new Map()
 let tap
 const pairState=()=>{
  const [a,b]=fingers.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  canvas.focus({preventScroll:true})
  canvas.setPointerCapture(e.pointerId)
  const p={x:e.clientX,y:e.clientY}
  fingers.set(e.pointerId,p)
  tap=fingers.size===1?p:null
 })
 canvas.addEventListener('pointermove',e=>{
  const last=fingers.get(e.pointerId)
  if(!last)return
  const old=fingers.size>1&&pairState(),x=e.clientX,y=e.clientY
  if(tap&&Math.hypot(tap.x-x,tap.y-y)<4)return
  tap=null
  fingers.set(e.pointerId,{x,y})
  if(old){
   const curr=pairState()
   if(old.d>6&&curr.d>6)magnify(curr.d/old.d,old.x,old.y)
   pan(curr.x-old.x,curr.y-old.y)
  }else if(e.shiftKey||panFirst())pan(x-last.x,y-last.y)
  else spin(x-last.x,y-last.y)
 })
 function stop(e){
  if(tap&&e.type==='pointerup'&&fingers.has(e.pointerId))inspect(e.clientX,e.clientY)
  fingers.delete(e.pointerId)
  tap=null
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,stop)
 canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  magnify(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?17:e.deltaMode?250:1)*.00163,-.64,.64)),e.clientX,e.clientY)
 },{passive:false})
 canvas.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  const rect=canvas.getBoundingClientRect()
  if(e.key==='0'||e.key==='Home')reset()
  else if(e.key==='+'||e.key==='=')magnify(1.4)
  else if(e.key==='-')magnify(1/1.4)
  else if(e.key==='Enter')inspect(rect.left+rect.width/2,rect.top+rect.height/2)
  else if(e.key.startsWith('Arrow')){
   const x=e.key==='ArrowLeft'?-18:e.key==='ArrowRight'?18:0
   const y=e.key==='ArrowUp'?-18:e.key==='ArrowDown'?18:0
   if(e.shiftKey||panFirst())pan(2*x,2*y)
   else spin(x,y)
  }else return
  e.preventDefault()
 })
}
