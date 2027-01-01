// Navigation, gestures and portable exports. A fragment preserves the view.
let visibleNotice
function tell(text){
 $('notice').textContent=text
 $('notice').hidden=false
 $('status').textContent=text
 clearTimeout(visibleNotice)
 visibleNotice=setTimeout(()=>$('notice').hidden=true,2600)
}
const on=(id,fn)=>$(id).addEventListener('click',fn)
const wide=()=>document.body.classList.contains('model-full')
function fit(){
 v.panX=v.panY=0;v.zoom=1
 v.tilt=v.view==='ring'?59:v.view==='side'||v.view==='outside'?8:0
 v.yaw=v.view==='ring'?13:v.view==='side'?-21:v.view==='outside'?14:0
}
function choices(){
 const arg=new URLSearchParams(location.hash.slice(1))
 const read=(key,start,end,alt)=>{
   const s=arg.get(key)
   if(!s||!Number.isFinite(+s))return alt
   return clamp(+s,start,end)
 }
 v=initialView()
 v.i=Math.round(read('bay',1,20,18))-1
 v.j=Math.round(read('photo',1,images[v.i].length,v.i===17?4:1))-1
 if(arg.get('profile')==='original')v.version='original'
 if(['front','side','outside','ring'].includes(arg.get('view')))v.view=arg.get('view')
 fit()
 v.yaw=read('angle',v.view==='ring'?-180:-72,v.view==='ring'?180:72,v.yaw)
 v.tilt=read('tilt',v.view==='ring'?8:-46,v.view==='ring'?89:50,v.tilt)
 v.zoom=read('zoom',.61,8,1)
 v.panX=read('x',-15,15,0)
 v.panY=read('y',-15,15,0)
 v.sun=read('light',-84,84,-47)
 v.finish=Math.round(read('surface',0,2,0))
 v.lines=arg.get('lines')!=='off'
 v.match=arg.has('split')
 v.mix=read('split',0,1,.5)
 v.aligned=arg.get('fit')!=='off'
}
function fragment(){
 const p=new URLSearchParams()
 p.set('bay',v.i+1)
 if(v.j!==(v.i===17?3:0))p.set('photo',v.j+1)
 if(original())p.set('profile','original')
 if(v.view!=='side')p.set('view',v.view)
 const fixed=[
  ['angle',v.yaw,v.view==='front'?0:v.view==='ring'?13:v.view==='outside'?14:-21],
  ['tilt',v.tilt,v.view==='front'?0:v.view==='ring'?59:8],
  ['zoom',v.zoom,1],['x',v.panX,0],['y',v.panY,0],['light',v.sun,-47],['surface',v.finish,0]]
 for(const [key,n,ref] of fixed)if(n!==ref)p.set(key,+n.toFixed(4))
 if(!v.lines)p.set('lines','off')
 if(v.match)p.set('split',+v.mix.toFixed(4))
 if(!v.aligned)p.set('fit','off')
 return '#'+p.toString()
}
function address(){
 const hash=fragment()
 if(hash!==location.hash)try{history.replaceState(null,'',hash)}catch{}
}
function controls(){
 for(const b of document.querySelectorAll('[data-version]'))b.setAttribute('aria-pressed',b.dataset.version===v.version)
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===v.view)
 for(const b of document.querySelectorAll('[data-finish]'))b.setAttribute('aria-pressed',+b.dataset.finish===v.finish)
 $('sun').value=v.sun
 $('angle').textContent=v.sun+'°'
 $('ruler').setAttribute('aria-pressed',measure)
 $('model').classList.toggle('taping',measure)
 $('drag').textContent=v.view==='ring'?'Pick a bay on the ring':v.view==='outside'?'Same exterior in both versions':'Drag to turn · Scroll to zoom'
}
function toggleMeasure(on=!measure){
 points=[];measure=on;controls();labels()
}
function loadState(){
 if(loaded&&location.hash==='#model'){canvas.focus();address();return}
 choices()
 toggleMeasure(false)
 findings();fillPhoto();queue(false)
}
function choose(i,focus=false,center=false){
 if(!Number.isInteger(i))return
 v.i=(20+i)%20
 v.j=isGate()?3:0
 if(center)v.view='front'
 if(center||v.view!=='ring')fit()
 toggleMeasure(false)
 findings();fillPhoto();queue(false)
 if(focus)$('rail').children[v.i].focus({preventScroll:true})
}
function version(name){
 if(v.version===name)return
 v.version=name
 toggleMeasure(false)
 findings();photographOverlay()
 queue(false)
}
function full(mode,enable){
 const isModel=mode==='model'
 document.body.classList.toggle(mode+'-full',enable)
 const b=isModel?$('wide'):$('inspect')
 const label=(enable?'Return to comparison':'Enlarge '+(isModel?'3D view':'photo'))
 b.innerHTML=icon(enable?'restore':'expand')
 b.setAttribute('aria-label',label);b.title=label
 b.setAttribute('aria-pressed',enable)
 const mask=['.mast','.lead','.notes','.circuit','footer',isModel?'.plate':'.explorer']
 for(const selector of mask)document.querySelector(selector).inert=enable
 $('photoZoom').hidden=!inGallery()
 if(!isModel)zoomPhoto()
 queue(false)
 if(enable)b.focus({preventScroll:true})
}
function turn(dx,dy){
 const ring=v.view==='ring'
 v.yaw+=dx
 v.yaw=ring?((v.yaw+540)%360)-180:clamp(v.yaw,-72,72)
 v.tilt=clamp(v.tilt+dy,ring?8:-46,ring?89:50)
 queue()
}
function pan(dx,dy){
 if(!lastRender)return
 const m=v.view==='ring'?14:4.82
 v.panX=clamp(v.panX+dx/lastRender.k,-m,m)
 v.panY=clamp(v.panY+dy/lastRender.k,-m,m)
 queue()
}
function zoom(factor,x=0,y=0){
 const old=v.zoom
 v.zoom=clamp(v.zoom*factor,.61,8)
 if(lastRender&&v.zoom!==old)pan(x*(old/v.zoom-1),y*(old/v.zoom-1))
 queue()
}
function selectModel(x,y){
 const point=hit(x,y)
 if(!point){tell('Choose a point on the stonework');return}
 if(measure){
   if(points.length===2)points=[]
   points.push(point)
   labels()
   $('status').textContent=$('span').textContent
 }else if(v.view==='ring')choose(point.bay,false,true)
 else if(point.bay!==v.i)choose(point.bay)
 else tell('Drag to turn or choose the ruler to measure')
}
const fingers=new Map()
let start=null,prev=null,motion=false,multi=false
function gesture(){
 const [p,q]=fingers.values()
 return q?{x:(p.x+q.x)*.5,y:(p.y+q.y)*.5,d:hypot(q.x-p.x,q.y-p.y)}:p
}
function connect(surface,photoMode){
 function pos(e){
   const b=surface.getBoundingClientRect()
   return {x:e.clientX-b.x,y:e.clientY-b.y,w:b.width,h:b.height}
 }
 surface.addEventListener('pointerdown',e=>{
   if(e.button!==0&&!(!photoMode&&e.button===2)||photoMode&&!inGallery()||!photoMode&&!loaded)return
   if(!fingers.size){start=pos(e);motion=multi=false}
   fingers.set(e.pointerId,pos(e));prev=gesture()
   if(fingers.size>1)multi=true
   surface.setPointerCapture(e.pointerId)
   e.preventDefault()
   if(!photoMode)canvas.focus({preventScroll:true})
 })
 surface.addEventListener('pointermove',e=>{
   if(!fingers.has(e.pointerId))return
   fingers.set(e.pointerId,pos(e))
   const cur=gesture()
   if(!multi&&!motion&&hypot(cur.x-start.x,cur.y-start.y)<4)return
   motion=true
   const dx=cur.x-prev.x,dy=cur.y-prev.y
   if(cur.d&&prev.d){
     const f=cur.d/prev.d
     if(photoMode)zoomPhoto(f)
     else zoom(f,cur.x-start.w*.5,cur.y-start.h*.5)
   }
   if(photoMode){photoShift=add2(photoShift,dx,dy);placePhoto()}
   else if(e.shiftKey||e.buttons===2||multi)pan(dx,dy)
   else turn(-dx*.255,dy*.2)
   prev=cur
 })
 function end(e){
   if(!fingers.has(e.pointerId))return
   fingers.delete(e.pointerId)
   if(!fingers.size){
     if(!photoMode&&!motion&&!multi&&e.type==='pointerup')selectModel(start.x,start.y)
     else if(!photoMode)queue(false)
   }else prev=gesture()
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(name,end)
 surface.addEventListener('wheel',e=>{
   if(photoMode&&!inGallery())return
   e.preventDefault()
   const f=Math.exp(clamp(-e.deltaY*(e.deltaMode?.035:.0014),-.65,.65))
   if(photoMode)zoomPhoto(f)
   else{const p=pos(e);zoom(f,p.x-p.w*.5,p.y-p.h*.5)}
 },{passive:false})
 surface.addEventListener('contextmenu',e=>{if(!photoMode)e.preventDefault()})
}
const add2=(p,x,y)=>[p[0]+x,p[1]+y]
function settings(open){
 $('light').hidden=!open
 $('settings').setAttribute('aria-expanded',open)
}
window.addEventListener('keydown',e=>{
 if(dialog.open||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(k==='escape'){
   if(!$('light').hidden){settings(false);$('settings').focus();return}
   if(measure){toggleMeasure(false);return}
   if(wide())full('model',false)
   if(inGallery())full('photo',false)
   return
 }
 if(e.target.matches('input,select,textarea'))return
 const dx=+(e.key==='ArrowRight')-+(e.key==='ArrowLeft'),dy=+(e.key==='ArrowDown')-+(e.key==='ArrowUp')
 const amount=k==='+'||k==='='?1.23:k==='-'?1/1.23:0
 if(inGallery()){
  if(k==='c'){if(loaded)version(original()?'estimate':'original')}
  else if(dx||dy){photoShift=add2(photoShift,-dx*35,-dy*35);placePhoto()}
  else if(amount)zoomPhoto(amount)
  else if(k==='r')zoomPhoto()
  else if(['[',']'].includes(k))changePhoto(v.j+(k==='['?-1:1))
  else return
 }else if(e.target===canvas&&(dx||dy)){
   if(e.shiftKey)pan(-dx*18,-dy*18)
   else turn(6*dx,5*dy)
 }else if(e.target===canvas&&k==='enter'&&measure)selectModel(view.clientWidth/2,view.clientHeight/2)
 else if(k==='['||k===']')choose(v.i+(k==='['?-1:1))
 else if(k==='p')showPage('plan')
 else if(k==='m')toggleMeasure()
 else if(k==='c')version(original()?'estimate':'original')
 else if(k==='r'){fit();queue(false)}
 else if(amount)zoom(amount)
 else return
 e.preventDefault()
})
document.querySelector('main').addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.bay!=null)choose(+d.bay,b.matches(':focus-visible'))
 else if(d.version)version(d.version)
 else if(d.photo!=null)changePhoto(+d.photo)
 else if(d.view){v.view=d.view;fit();controls();queue(false)}
 else if(d.finish!=null){v.finish=+d.finish;controls();queue(false)}
})
document.addEventListener('pointerdown',e=>{
 if(!$('light').hidden&&!$('light').contains(e.target)&&!$('settings').contains(e.target))settings(false)
})
on('prev',()=>choose(v.i-1))
on('next',()=>choose(v.i+1))
for(const id of ['plan','title','openPlan'])on(id,()=>showPage('plan'))
for(const page of ['help','method','evidence'])on(page,()=>showPage(page))
on('compare',()=>{
 if(!loaded)return
 v.match=!v.match
 if(v.match&&(v.mix===0||v.mix===1))v.mix=.5
 matchControls();queue(false)
})
on('align',()=>{v.aligned=!v.aligned;queue(false)})
on('swap',()=>version(original()?'estimate':'original'))
on('lines',()=>{v.lines=!v.lines;photographOverlay();address()})
on('wide',()=>full('model',!wide()))
on('inspect',()=>full('photo',!inGallery()))
on('settings',()=>settings($('light').hidden))
on('less',()=>{settings(false);$('settings').focus()})
on('reset',()=>{fit();queue(false)})
on('plus',()=>zoom(1.35))
on('minus',()=>zoom(1/1.35))
on('closer',()=>zoomPhoto(1.34))
on('further',()=>zoomPhoto(1/1.34))
on('restore',()=>zoomPhoto())
on('clear',()=>toggleMeasure(true))
on('points',pointTable)
on('ruler',()=>toggleMeasure())
on('data',surveyTable)
$('sun').addEventListener('input',e=>{v.sun=Number(e.target.value);controls();queue()})
on('image',()=>{
 if(!loaded||!view.clientWidth||!view.clientHeight)return
 const {W,H,frame,c:cam,quality}=draw(false,true)
 const picture=document.createElement('canvas')
 picture.width=W;picture.height=H
 picture.getContext('2d').putImageData(frame,0,0)
 const output=document.createElement('canvas'),c=output.getContext('2d')
 output.width=W;output.height=H+150
 c.fillStyle='#f8f7f1';c.fillRect(0,0,W,output.height)
 c.drawImage(picture,0,0)
 c.fillStyle='#183e36';c.strokeStyle=c.fillStyle;c.lineWidth=3
 const s=max(12,min(33,W/43))
 const limit=min(W*.21,290),k=cam.k*quality
 const unit=[10,5,2,1,.5,.25,.1,.05,.025,.01,.005].find(t=>t*k<=limit)||.001
 const label=unit>=1?unit+' m':Math.round(unit*1000)+' mm'
 const x=W-40-(limit+unit*k)/2,y=H+100
 c.beginPath();c.moveTo(x,y-10);c.lineTo(x,y);c.lineTo(x+unit*k,y);c.lineTo(x+unit*k,y-10);c.stroke()
 c.font='600 '+s+'px DM, sans-serif'
 c.textAlign='center';c.fillText(label,x+unit*k/2,y-21,limit)
 c.textAlign='left'
 const where=v.view==='ring'?'Full ring':bayName(v.i)+(v.view==='outside'?' · Exterior':'')
 c.fillText('Rotunda · '+where+' · '+closed(),35,H+63,W-limit-105)
 c.font=.79*s+'px DM, sans-serif'
 c.fillText('Church of the Holy Sepulchre, Jerusalem · Interpretive reconstruction',35,H+110,W-limit-105)
 output.toBlob(b=>b&&download('rotunda-bay-'+d2(v.i+1)+'-'+v.version+'-'+v.view+'.png',b))
})
on('copy',async()=>{
 const url=local?fragment():location.href.split('#')[0]+fragment()
 try{await navigator.clipboard.writeText(url);tell(local?'View address copied · Append it to this file’s address':'View link copied')}
 catch{
   const a=document.createElement('input')
   a.value=url;a.readOnly=true;a.setAttribute('aria-label','View address')
   const old=$('link-field')
   if(old)old.remove()
   a.id='link-field'
   $('copy').after(a);a.focus();a.select()
 }
})
function reflow(){queue(false);placePhoto()}
if(window.ResizeObserver){
 const watch=new ResizeObserver(reflow)
 watch.observe(view);watch.observe($('photoStage'))
}
window.addEventListener('resize',reflow)
window.addEventListener('hashchange',loadState)
drawIcons()
connect(canvas,false)
connect($('frame'),true)
loadState()
initScene().catch(e=>{
 console.error(e)
 $('load').textContent='The 3D view could not open. Photographs and evidence are still available.'
 loaded=false
 $('load').hidden=false
 $('compare').disabled=true
 $('status').textContent=$('load').textContent
})
