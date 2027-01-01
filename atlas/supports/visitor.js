// Camera and selection state. All distances and camera pans are in metres.
let cursor=null,clock=0
const radios=(selector,k)=>document.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(k(b))))
const pressed=(id,x)=>el(id).setAttribute('aria-pressed',String(x))
function tell(s){
 const q=el('notice')
 q.textContent=s;q.hidden=false
 clearTimeout(clock)
 clock=setTimeout(()=>q.hidden=true,2650)
}
const bounded=(n,lo,hi,def=0)=>Number.isFinite(n)?cap(n,lo,hi):def
const wrap=n=>((n+180)%360+360)%360-180
const rounded=n=>Math.round(n*1e4)/1e4
function readState(code){
 const params=new URLSearchParams(code.slice(1))
 if(!groupKeys.includes(params.get('part')))return
 const a=configure(params.get('part'),params.get('zoomTo'))
 function number(name,lo,hi,fallback){
  if(!params.get(name))return fallback
  return bounded(Number(params.get(name)),lo,hi,fallback)
 }
 a.finish=Math.round(number('surface',0,2,a.finish))
 a.spin=number('turn',-180,180,a.spin)
 a.tilt=number('tilt',-86,86,a.tilt)
 a.zoom=number('zoom',.6,10,a.zoom)
 a.panX=number('x',-6,6,0)
 a.panY=number('y',-7,7,0)
 a.solar=Math.round(number('light',-160,160,a.solar))
 a.dimensions=params.get('labels')!=='0'
 if(!isPier(a.key)&&['base','shaft','capital'].includes(params.get('show')))a.section=params.get('show')
 return a
}
function shareState(){
 const p=new URLSearchParams()
 const d=configure(v.key)
 p.set('part',v.key)
 const params={zone:'zoomTo',spin:'turn',tilt:'tilt',zoom:'zoom',panX:'x',panY:'y',solar:'light',dimensions:'labels',finish:'surface',section:'show'}
 for(const [k,name]of Object.entries(params)){
  if(d[k]!==v[k])p.set(name,typeof v[k]==='string'?v[k]:rounded(+v[k]))
 }
 return '#'+p
}
function updateAddress(){
 if(busy)return
 const f=shareState()
 if(location.hash!==f&&!(f==='#part=pair'&&!location.hash)){
  try{history.replaceState(null,'',f)}catch{}
 }
}
function updateControls(){
 const pier=isPier(v.key)
 el('mat').classList.toggle('relief',v.finish===2)
 el('keyname').textContent=v.key==='pair'?'North-east pair':label(v.key)
 el('model').setAttribute('aria-label',label(v.key)+', 3D study')
 stage.classList.toggle('point',v.tape)
 stage.classList.toggle('move',v.pan)
 el('azimuth').value=v.solar
 el('angle').textContent=v.solar+'°'
 pressed('drag',v.pan);pressed('measure',v.tape);pressed('dim',v.dimensions)
 el('dim').disabled=v.tape
 radios('[data-finish]',b=>Number(b.dataset.finish)===v.finish)
 radios('[data-zone]',b=>b.dataset.zone===v.zone)
 el('viewer').querySelectorAll('.zones [data-zone]').forEach(b=>b.hidden=pier&&b.dataset.zone!=='all')
 radios('[data-isolate]',b=>b.dataset.isolate===v.section)
 rulerBody()
}
function resetGesture(){
 pointers.clear();gesture=null;stage.classList.remove('dragging')
}
function lightPanel(show){
 el('light').hidden=!show
 el('sun').setAttribute('aria-expanded',String(show))
}
async function change(next){
 const id=++serial
 busy=true
 clearTasks();resetGesture();lightPanel(false)
 el('notice').hidden=true
 el('status').textContent='Opening '+label(next.key).toLowerCase()+'…'
 el('status').hidden=false
 stage.setAttribute('aria-busy','true')
 el('print').disabled=el('share').disabled=true
 if(active?.key!==next.key){
  active=null;rendered=null
  ctx.clearRect(0,0,canvas.width,canvas.height)
  overlay.innerHTML='';el('proof').textContent=''
 }
 cursor=null;v=next
 present();updateControls()
 try{
  if(!kernel){
   if(!('DecompressionStream'in window))throw Error('This viewer needs a browser with gzip support.')
   const [program]=await Promise.all([raw('inspect.bin').then(bytes=>WebAssembly.instantiate(bytes)),MeshoptDecoder.ready])
   if(id!==serial)return
   kernel=program.instance.exports
  }
  const content=active||await buildScene(v.key,id)
  if(id!==serial)return
  active=content
  busy=false
  render(false)
  el('status').hidden=true
  el('print').disabled=el('share').disabled=false
  el('announcement').textContent=label(v.key)+'. '+el('proof').textContent
 }catch(e){
  if(id!==serial)return
  active=null;rendered=null;busy=false
  console.error(e)
  el('status').textContent='Could not open the model. Check the files and use a recent browser.'
  const b=document.createElement('button')
  b.textContent='Try again';b.onclick=()=>change(v)
  el('status').append(b)
 }finally{if(id===serial)stage.setAttribute('aria-busy','false')}
}
function selectKey(key,zone='all'){
 if(!groupKeys.includes(key))return
 const next=configure(key,zone)
 Object.assign(next,{finish:v.finish,solar:v.solar,dimensions:v.dimensions})
 closeRead()
 change(next)
 if(stage.getBoundingClientRect().top<0)el('viewer').scrollIntoView({block:'start'})
}
function setZone(zone='all',section='all'){
 const d=configure(v.key,zone)
 for(const k of ['zone','height','target','panX','panY','spin','tilt','zoom'])v[k]=d[k]
 v.section=section;v.pan=false;cursor=null
 updateControls();queue(false)
 if(stage.getBoundingClientRect().bottom<130)el('viewer').scrollIntoView({block:'start'})
}
function stepBy(amount){
 selectKey(groupKeys[(groupKeys.indexOf(v.key)+amount+groupKeys.length)%groupKeys.length])
}
function toggleRuler(enabled=!v.tape){
 v.tape=enabled;v.pan=false;v.points=[];cursor=null
 if(enabled)lightPanel(false)
 updateControls();queue(false)
}
function pan(dx,dy){
 const s=crop(stage.clientWidth,stage.clientHeight).scale
 v.panX=cap(v.panX+dx/s,-6,6);v.panY=cap(v.panY+dy/s,-7,7)
}
function turn(x,y){
 v.spin=wrap(v.spin-x);v.tilt=cap(v.tilt+y,-86,86)
}
function zoom(factor,x=stage.clientWidth/2,y=stage.clientHeight/2){
 const w=stage.clientWidth,h=stage.clientHeight
 const before=crop(w,h)
 v.zoom=cap(v.zoom*factor,.6,10)
 const after=crop(w,h)
 pan((x-w/2)*(1-after.scale/before.scale),(y-h/2)*(1-after.scale/before.scale))
}
function expand(){
 const full=document.body.classList.toggle('large')
 const elButton=el('expand')
 elButton.innerHTML=icon(full?'restore':'expand')
 elButton.title=full?'Reduce model':'Enlarge model'
 elButton.setAttribute('aria-label',elButton.title)
 pressed('expand',full)
 queue(false)
}
const pointers=new Map()
let gesture=null
const point=e=>{
 const r=stage.getBoundingClientRect()
 return [e.clientX-r.left,e.clientY-r.top]
}
function centreGesture(){
 const [a,b]=pointers.values()
 if(!b)return [...a,0]
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
}
function press(e){
 if(busy||!active||e.button>1||pointers.size>1)return
 lightPanel(false);cursor=null
 stage.focus({preventScroll:true})
 stage.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,point(e))
 gesture={last:centreGesture(),moved:pointers.size>1,move:e.shiftKey||e.button===1||v.pan}
 stage.classList.add('dragging')
}
function motion(e){
 if(!pointers.has(e.pointerId)||!gesture)return
 pointers.set(e.pointerId,point(e))
 const now=centreGesture(),[px,py,pr]=gesture.last
 const [x,y,r]=now
 const dx=x-px,dy=y-py
 if(!gesture.moved&&dx*dx+dy*dy<12)return
 if(r&&pr){pan(dx,dy);zoom(r/pr,x,y)}
 else if(gesture.move||e.shiftKey)pan(dx,dy)
 else turn(dx*.42,dy*.35)
 gesture.moved=true
 gesture.last=now
 queue()
}
function release(e){
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId)
 if(pointers.size){gesture.last=centreGesture();return}
 if(e.type==='pointerup'&&!gesture.moved&&v.tape)markPoint(...point(e))
 resetGesture()
}
function keyboard(e){
 const key=e.key
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}
 if(Object.hasOwn(dir,key)){
  const [x,y]=dir[key]
  if(v.tape&&!e.altKey&&!v.pan){
   const n=e.shiftKey?1:8
   if(!cursor)cursor=[stage.clientWidth*.5,stage.clientHeight*.5]
   cursor=[cap(cursor[0]+x*n,0,stage.clientWidth-1),cap(cursor[1]+y*n,0,stage.clientHeight-1)]
   drawLabels();e.preventDefault();return
  }else if(e.shiftKey||v.pan)pan(x*27,y*27)
  else turn(x*7,y*6)
 }else if(key==='Enter'&&v.tape)markPoint(...(cursor||[stage.clientWidth/2,stage.clientHeight/2]))
 else if(key==='Home')setZone()
 else if(key==='='||key==='+')zoom(1.25)
 else if(key==='-'||key==='_')zoom(.8)
 else if(key==='m'||key==='M')toggleRuler()
 else if(key==='Delete'||key==='Backspace'){v.points=[];rulerBody()}
 else return
 e.preventDefault();queue()
}
function listen(){
 drawIcons()
 el('prev').onclick=()=>stepBy(-1)
 el('next').onclick=()=>stepBy(1)
 el('choose').onclick=showPlan
 el('how').onclick=help
 el('evidence').onclick=showPlanCheck
 el('photo').onclick=()=>photoSet()
 el('credits').onclick=credits
 el('csv').onclick=csv
 el('close').onclick=closeRead
 el('share').onclick=share
 el('print').onclick=savePlate
 el('measure').onclick=()=>toggleRuler()
 el('end').onclick=()=>toggleRuler(false)
 el('spanCsv').onclick=exportSpan
 el('wipe').onclick=()=>{v.points=[];updateControls();queue(false)}
 el('drag').onclick=()=>{v.pan=!v.pan;updateControls()}
 el('up').onclick=()=>{zoom(1.25);queue()}
 el('down').onclick=()=>{zoom(.8);queue()}
 el('restore').onclick=()=>setZone()
 el('expand').onclick=expand
 el('dim').onclick=()=>{v.dimensions=!v.dimensions;updateControls();queue(false)}
 el('sun').onclick=()=>lightPanel(el('light').hidden)
 el('azimuth').oninput=e=>{v.solar=Number(e.target.value);el('angle').textContent=v.solar+'°';queue()}
 for(const b of document.querySelectorAll('[data-finish]'))b.onclick=()=>{
  v.finish=Number(b.dataset.finish);updateControls();queue(false)
 }
 for(const b of document.querySelectorAll('[data-zone]'))b.onclick=()=>setZone(b.dataset.zone)
 stage.onpointerdown=press;stage.onpointermove=motion
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release
 stage.addEventListener('wheel',e=>{
  if(!active||busy)return
  e.preventDefault()
  const n=e.deltaY*(e.deltaMode===1?15:e.deltaMode===2?70:1)
  zoom(Math.exp(-cap(n,-260,260)*.00175),...point(e))
  queue()
 },{passive:false})
 stage.onkeydown=keyboard
 document.addEventListener('keydown',e=>{
  if(el('read').open||e.key!=='Escape')return
  if(!el('light').hidden){lightPanel(false);el('sun').focus()}
  else if(v.tape)toggleRuler(false)
  else if(document.body.classList.contains('large'))expand()
 })
 new ResizeObserver(()=>{if(active&&!busy)queue()}).observe(stage)
 window.addEventListener('hashchange',()=>{
  const next=readState(location.hash)
  if(next)change(next)
 })
 document.querySelector('.skip').onclick=e=>{e.preventDefault();stage.focus()}
}
listen()
change(readState(location.hash)||configure())
