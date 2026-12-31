function drawLocations(){
 overlay.replaceChildren()
 const f=cf,r=plot.width/f.w
 const activeCam=v.selectedCam
 if(v.cams){
  ctx.save();ctx.scale(r,r)
  for(const k of v.active){
   const item=meta[k]
   const cameras=item.cameras||(item.eye?[item.eye]:[])
   for(let i=0;i<cameras.length;i++){
    const row=cameras[i]
    const [ref,x,y,z,dx,dy,dz,n]=row
    const sel=activeCam?.[0]===k&&activeCam[1]===i
    if(!sel&&activeCam)continue
    const [u,t,depth]=project([x,y,z])
    if(u<0||t<0||u>f.w||t>f.h)continue
    coords.push({k,i,ref,pos:[x,y,z],direction:[dx,dy,dz],n,uv:[u,t],depth})
    const dx2=dot(f.right,[dx,dy,dz]),dy2=dot(f.down,[dx,dy,dz]),angle=Math.atan2(dy2,dx2)
    ctx.save()
    ctx.translate(u,t);ctx.rotate(angle)
    ctx.fillStyle=sel?'#841f19':f.cloud?'#ffe394':'#083e34'
    ctx.strokeStyle=f.cloud?'#162320':'#fffdf5';ctx.lineWidth=1.4
    ctx.beginPath();ctx.moveTo(sel?17:9,0);ctx.lineTo(-4,4);ctx.lineTo(-4,-4);ctx.closePath()
    ctx.fill();ctx.stroke()
    if(sel){
     ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(200,0);ctx.setLineDash([4,4]);ctx.strokeStyle=f.cloud?'#ffb29d':'#a33528';ctx.stroke()
    }
    ctx.restore()
   }
  }
  ctx.restore()
 }
 if(labelsOn()&&!measuring()){
  const sheet=site.loc[v.plan]
  let i=0
  for(const [id,[x,z]] of Object.entries(sheet)){
   i++
   const [u,t]=project([x,0,z])
   if(u<0||t<0||u>f.w||t>f.h)continue
   coords.push({id,i,uv:[u,t]})
   const el=document.createElement('span')
   el.style.left=u+'px';el.style.top=t+'px';el.textContent=i
   if(v.spot===id)el.className='selected'
   overlay.appendChild(el)
  }
 }
 plotRuler()
 if(lastClick?.pos){
  const [u,t]=project(lastClick.pos)
  const dot=document.createElement('span')
  dot.className='pin'
  dot.style.left=u+'px';dot.style.top=t+'px'
  overlay.appendChild(dot)
 }
}
function unpin(){
 lastClick=null;el('probe').hidden=true;el('toast').hidden=true
 overlay.querySelector('.pin')?.remove()
}
function bubble(a,s){
 el('readout').innerHTML=s
 const panel=el('probe')
 panel.hidden=false
 positionBubble(a)
 el('announce').textContent=el('readout').textContent
}
function positionBubble(a){
 const panel=el('probe')
 panel.classList.toggle('above',a[1]>cf.h*.51)
 panel.classList.toggle('right',a[0]<cf.w*.51)
}
function findPoint(u,t,radius=10){
 if(!currentDraw||!v.visible)return null
 const {sel,W,H,idbuf,ratio}=currentDraw
 const x=Math.floor(u*ratio),y=Math.floor(t*ratio),d=Math.ceil(radius*ratio)
 let best=Infinity,found=0
 for(let dy=-d;dy<=d;dy++){
  if(y+dy<0||y+dy>=H)continue
  for(let dx=-d;dx<=d;dx++){
   if(x+dx<0||x+dx>=W)continue
   const idx=(y+dy)*W+x+dx
   const score=dx*dx+dy*dy
   if(idbuf[idx]&&score<best&&score<=d*d){best=score;found=idbuf[idx]}
  }
 }
 if(!found)return null
 const block=sel[(found>>>20)-1],j=(found&1048575)-1
 return pinfo(block,j)
}
function probe(u,t){
 unpin()
 if(measuring())return measureAt(u,t)
 let near=null,range=16
 for(const c of coords){
  const dist=Math.hypot(c.uv[0]-u,c.uv[1]-t)
  if(dist<range){near=c;range=dist}
 }
 if(near){
  if(near.id)return showStop(near.id,true)
  const {k,i,ref,pos,n}=near
  const entry=meta[k].sources[ref]
  lastClick=near
  const source=entry?'<p><bdi>'+esc(entry[2])+'</bdi> · '+esc(entry[3])+' · '+fnum(n)+' observations</p>'+external('Source photograph',entry[4]):'<p>Study reference camera</p>'
  bubble([u,t],'<div class="mini">'+theme[k][0]+'</div><b>Camera '+(i+1)+'</b>'+source+'<p>'+xyz(pos)+'</p><button class="text" data-cam="'+k+'|'+i+'">'+(v.selectedCam?'Show all cameras':'Isolate camera')+'</button>')
  paint();return
 }
 const p=findPoint(u,t)
 if(!p){
  if(v.spot){v.spot=null;updateBody();saveAddress()}
  if(v.cams&&v.selectedCam){v.selectedCam=null;paint();saveAddress();return}
  return
 }
 lastClick=p
 const {k,pos,method,area,tag,support,manual,d}=p
 const state=method==='depth'?'Depth offset':method==='scan'?'Chapel distance':'Nearest surface'
 const special=manual?' · Manual mark':tag&32768?' · Outside room':k==='lowdoor'?(tag?' · Excluded':' · Used in relief'):''
 const unit=d==null?'No matched intersection':state+' '+(method==='depth'&&d>0?'+':'')+fnum(d)+' mm'
 const note=area?'<p>'+esc(labels[area]||area)+' · '+support+(support===1?' camera':' cameras')+special+'</p>':special?'<p>'+special.slice(3)+'</p>':''
 bubble([u,t],'<div class="mini">'+esc(theme[k][0])+'</div><b>'+unit+'</b><p>'+xyz(pos)+'</p>'+note+pointLinks(p))
 paint()
}
const xyz=p=>'X '+p[0].toFixed(3)+' · Y '+p[1].toFixed(3)+' · Z '+p[2].toFixed(3)+' m'
function reserveScale(value,ux=.5,uy=.5){
 const factor=clamp(value,.32,75)/v.zoom
 v.panX=clamp((v.panX+.5-ux)*factor+ux-.5,-80,80)
 v.panY=clamp((v.panY+.5-uy)*factor+uy-.5,-80,80)
 v.zoom*=factor
}
function magnify(t,x=.5,y=.5){
 unpin()
 reserveScale(v.zoom*t,x,y)
 active()
}
function active(){
 paint(1);clearTimeout(settleId)
 settleId=setTimeout(()=>{if(!drag){paint();saveAddress()}},155)
}
function homeFrame(){
 v.panX=v.panY=0;v.zoom=1;v.span=0;v.focus=null;v.selectedCam=null
 v.yaw=geo[v.plate].azimuth;v.tilt=geo[v.plate].altitude
 v.spanY=[-15,55]
 v.bands=31;v.cameraMin=0;v.category='all'
 unpin()
}
function resetView(){
 homeFrame()
 v.visible=!!v.active.length;v.clips=false
 refresh()
}
function orient(dx,dy){
 v.yaw=(v.yaw-dx*.32+540)%360-180
 v.tilt=clamp(v.tilt+dy*.26,-90,90)
}
const pointers=new Map()
let origin=null,clicked=0,didMove=false
function mid(){
 const a=[...pointers.values()]
 if(a.length<2)return a[0]
 return [(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])]
}
function position(e){
 const r=mapUI.getBoundingClientRect()
 return [e.clientX-r.left,e.clientY-r.top]
}
mapUI.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.button!==1)return
 mapUI.setPointerCapture(e.pointerId)
 if(!pointers.size){origin=position(e);didMove=false}
 else didMove=true
 pointers.set(e.pointerId,position(e))
})
mapUI.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId)||!cf)return
 const old=mid();pointers.set(e.pointerId,position(e));const now=mid()
 if(!old)return
 if(!didMove&&Math.hypot(now[0]-origin[0],now[1]-origin[1])<3.6)return
 if(!drag){unpin();drag=true}
 didMove=true
 const dx=now[0]-old[0],dy=now[1]-old[1]
 if(now.length>2&&old[2]>2)reserveScale(v.zoom*now[2]/old[2],old[0]/cf.w,old[1]/cf.h)
 if(bgMode()&&!v.dragPan&&!e.shiftKey&&now.length===2&&e.buttons!==4)orient(dx,dy)
 else{v.panX=clamp(v.panX+dx/cf.w,-80,80);v.panY=clamp(v.panY+dy/cf.h,-80,80)}
 paint(1)
})
function pointerEnd(e){
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId)
 if(!pointers.size){
  drag=false
  if(!didMove&&e.type==='pointerup'){
    const [u,t]=position(e);probe(u,t)
  }
  paint();saveAddress()
 }
}
for(const type of ['pointerup','lostpointercapture','pointercancel'])mapUI.addEventListener(type,pointerEnd)
mapUI.addEventListener('wheel',e=>{
 if(!cf)return
 e.preventDefault()
 const [x,y]=position(e)
 const d=e.deltaY*(e.deltaMode===1?20:e.deltaMode===2?160:1)
 magnify(Math.exp(clamp(-d*.0017,-.72,.72)),x/cf.w,y/cf.h)
},{passive:false})
mapUI.addEventListener('dblclick',e=>{
 const [x,y]=position(e)
 magnify(1.84,x/cf.w,y/cf.h)
})
mapUI.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||!cf)return
 if(e.key==='+'||e.key==='=')magnify(1.36)
 else if(e.key==='-'||e.key==='_')magnify(1/1.36)
 else if(e.key==='Home'||e.key==='0')resetView()
 else if(e.key==='Enter'||e.key===' ')probe(cf.w/2,cf.h/2)
 else if(e.key.startsWith('Arrow')){
   const dx=(e.key==='ArrowLeft')-(e.key==='ArrowRight'),dy=(e.key==='ArrowUp')-(e.key==='ArrowDown')
   unpin()
   if(bgMode()&&!v.dragPan&&!e.shiftKey)orient(dx*31,dy*31)
   else{v.panX=clamp(v.panX+dx*.08,-80,80);v.panY=clamp(v.panY+dy*.08,-80,80)}
   active()
 }else return
 e.preventDefault()
})
function delayedResize(){
 if(!el('probe').hidden){
  const stop=isPlan()&&v.spot&&!lastClick&&site.loc[v.plan]?.[v.spot]
  if(stop){
   cf=viewFrame()
   const [x,y]=project([stop[0],0,stop[1]])
   if(x>=0&&x<=cf.w&&y>=0&&y<=cf.h)positionBubble([x,y])
   else unpin()
  }else unpin()
 }
 paint()
}
new ResizeObserver(delayedResize).observe(mapUI)
