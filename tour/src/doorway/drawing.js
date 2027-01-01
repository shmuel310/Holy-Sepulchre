import {scanControls} from '../scanControls.js'
import {sightlines} from '../planReadings.mjs'
import {hatched} from './cutaway.mjs'
import {pick,basis,projectPoint,localFromWorld} from './marble.mjs'
import {chapelDatum} from '../../model/measures.mjs'
import {cellAt,drawEdges} from '../landmarkSurface.mjs'
import {scenes} from './layout.js'
import {clamp,views,modes,controls,tracks,locationOnPhoto,modelPoint,photoPoint,controlPoint,featurePoint} from './records.mjs'

const {min,max,abs,hypot,round,sqrt}=Math
const turn=Math.PI/180
const section={center:[-.04,1.24,.112],size:[1.52,1.158],az:0,tilt:.048}
const cut={center:[-.04,.98,-.332],size:[1.926,1.846],az:-.215,tilt:1.072}
const isView=(a,b)=>a&&b&&a.w===b.w&&a.h===b.h&&a.az===b.az&&a.tilt===b.tilt&&
 a.scale===b.scale&&a.height===b.height&&a.cut===b.cut&&a.center.every((n,i)=>n===b.center[i])
const clampCenter=(n,i)=>clamp(n,[-1.32,-.12,-.6][i],[1.25,2.66,.65][i])
function sceneOf(state){
 return state.page==='section'?state.cut?cut:section:scenes[state.detail]
}
function freshPose(scene){
 return {center:[...scene.center],az:scene.az,tilt:scene.tilt,zoom:1}
}
const emptyPhoto=()=>({x:.5,y:.5,zoom:1})
const within=(v,x,y)=>x>=0&&y>=0&&x<v.w&&y<v.h
const label=i=>i===0?'A':'B'
function marker(x,y,i,outlined){
 const ink=i?'#ffd193':'#96e7d5',f=outlined?'#2b241cd9':ink,t=outlined?ink:'#142422'
 return `<g transform="translate(${x},${y})">
   <circle r="6.5" fill="none" stroke="#2c2319" stroke-width="4"/><circle r="6.5" fill="none" stroke="${ink}" stroke-width="2.5"/>
   <circle r="1.9" fill="${ink}" stroke="#342719" stroke-width="1.1"/>
   <path stroke="${ink}" stroke-width="1.6" d="M3 -6L9 -14" />
   <circle cx="12" cy="-19" r="10" fill="${f}" stroke="${outlined?ink:'#251d16'}" stroke-width="1.5"/>
   <text x="12" y="-15" text-anchor="middle" fill="${t}">${label(i)}</text>
 </g>`
}
function rule(x,y,X,Y){
 return `<path d="M${x} ${y}L${X} ${Y}" stroke="#211d16" opacity=".86" stroke-width="4.4"/>
 <path d="M${x} ${y}L${X} ${Y}" stroke="#fff5ce" stroke-width="2.2" stroke-dasharray="6 3"/>`
}
const coeffs=[.01,.02,.05,.1,.2,.5,1,2]
export function drawing(root,state,files,{place,notice,failed,section,loaded}){
 const $=s=>root.querySelector(s),all=s=>root.querySelectorAll(s)
 const stage=$('.dw-canvas'),canvas=$('.dw-view'),ctx=canvas.getContext('2d')
 const image=$('.dw-image'),paper=$('.dw-photo-wrap'),edges=$('.dw-outlines'),divider=$('.dw-split')
 const marks=$('.dw-marks'),bar=$('.dw-distance'),progress=$('.dw-spinner'),chips=$('.dw-chips').children
 const input=name=>$('[data-d-input='+name+']')
 const rect=()=>stage.getBoundingClientRect()
 let stopped=false,holding=true,serial=0,revision=0,pending=null,drawing=false,sharpen,frameID,resizeID
 let pose=freshPose(sceneOf(state)),photo=emptyPhoto(),comp=.48
 let final=null,actual=null,registration=null,photoBox,spinTool='orbit'
 let active=false,moving=false,sharp=false,pendingTap=null
 let info3d,spots=[]
 const inPhoto=()=>state.page==='photos'
 function waiting(text=''){
   progress.hidden=!text
   progress.textContent=text
 }
 function setTool(tool){
   if(tool)spinTool=tool
   if(inPhoto()&&spinTool==='orbit')spinTool='pan'
   stage.dataset.tool=spinTool
   for(const b of all('.dw-mode button')){
     const id=b.dataset.dAction
     b.hidden=id==='orbit'&&inPhoto()
     b.setAttribute('aria-pressed',String(id===spinTool))
   }
   $('.dw-hint').textContent=inPhoto()?'Drag to pan · Tap to mark':
     spinTool==='orbit'?'Drag to turn · Tap to mark':spinTool==='measure'?'Select two points':'Drag to pan · Tap to mark'
 }
 function dimensions(){
   const bounds=rect()
   return {w:bounds.width,h:bounds.height}
 }
 function frameView(fast=false){
   const {w:W,h:H}=dimensions()
   const area=fast?110000:1770000
   const ratio=min(fast?.71:max(1,window.devicePixelRatio||1),sqrt(area/max(1,W*H)),4096/max(W,H,1))
   const w=max(1,round(W*ratio)),h=max(1,round(H*ratio))
   const {center,az,tilt,zoom}=pose
   const scene=sceneOf(state)
   const scale=clamp(min(w/scene.size[0],h/scene.size[1])*zoom,1,30000)
   const marker=state.page==='section'
   const mode=marker?1:modes.indexOf(state.mode)+1
   const angle=Number(input('light').value)*turn
   return {w,h,center:[...center],az,tilt,scale,angle,mode,incidence:mode===2?.37:.61,
    height:chapelDatum+state.mm/1000,line:marker,cut:marker&&state.cut,shadowSize:fast||mode>=3?0:Math.round(clamp(1.68*max(w,h),1200,1880))}
 }
 function drawScale(s){
   const target=min(113,stage.clientWidth*.205)
   const val=coeffs.filter(n=>n*s<=target).pop()||coeffs[0]
   bar.querySelector('span').textContent=val>=1?val+' m':Math.round(val*100)+' cm'
   bar.querySelector('i').style.width=(s*val)+'px'
 }
 function pointXY(p){
   if(inPhoto()){
     if(!registration||!photoBox)return null
     const l=locationOnPhoto(state.key,p,registration)
     if(!l)return null
     return [photoBox.left+l.px[0]*photoBox.scale,photoBox.top+l.px[1]*photoBox.scale,
       l.state!=='near',l]
   }
   if(!actual)return null
   const q=localFromWorld(p.xyz),[x,y,d]=projectPoint(q,actual.view)
   const {w,h,cut,height}=actual.view
   if(!within(actual.view,x,y))return null
   const a=actual.depth[clamp(round(y),0,h-1)*w+clamp(round(x),0,w-1)]
   const hidden=abs(a-d)>.013||cut&&q[1]>height||p.type==='bracket'
   return [(x+.5)/w*stage.clientWidth,(y+.5)/h*stage.clientHeight,hidden]
 }
 // Bound each projected opening in the same plane as the section. The
 // planes are illustrative. They never write to the surface depth buffer.
 function sightlineBands(){
   if(!actual?.view.cut||inPhoto()||state.page!=='section'||!state.cut)return ''
   const {view}=actual,{height,w,h}=view
   const row=section(round(1000*(height-chapelDatum)))
   if(!row||view.tilt<.05)return ''
   const pt=(z,x)=>{
     const [u,v]=projectPoint([-z,height,x],view)
     return [(u+.5)*stage.clientWidth/w,(v+.5)*stage.clientHeight/h].join(',')
   }
   return ['lip','through'].map(part=>{
     const interval=row[part]
     if(!interval)return ''
     const [a,b]=interval,[away,here]=sightlines[part]
     const polygon=[pt(a,here),pt(b,here),pt(b,away),pt(a,away)].join(' ')
     const through=part==='through'
     const fill=through?'#176259':'#abebcd',line=through?'#c5fff2':'#20453b'
     return '<polygon class="dw-band" points="'+polygon+'" fill="'+fill+'" fill-opacity=".60" stroke="'+line+
       '" stroke-width="1.7" stroke-linejoin="round" stroke-dasharray="'+(through?'5 3':'none')+'"/>'
   }).join('')
 }
 function overlay(){
   spots=[]
   if(!active||stopped)return
   const locations=state.points.map(pointXY)
   const size={w:stage.clientWidth,h:stage.clientHeight}
   let html=sightlineBands()
   if(inPhoto()&&registration&&photoBox){
     const visible=(p,mode)=>{
       const l=pointXY(p)
       if(!l||!l[3].seen||!within(size,...l))return
       const [x,y,,note]=l
       const isControl=mode==='p',r=isControl?9:3.2
       const label=isControl?'Fitted point '+(p.id+1):p.name
       const fill=isControl?'#ffdf92':'#92e7dc'
       const glyph=isControl?`<text y="3.5" font-size="10.5" text-anchor="middle" fill="#352b21">${p.id+1}</text>`:''
       html+=`<g class="dw-select" data-d-spot="${p.code}" transform="translate(${x} ${y})"><title>${label}</title>
         <circle r="${r}" fill="${fill}" stroke="#2e261b" stroke-width="1.4"/>${glyph}</g>`
       if(note.observed&&photo.zoom>1.7){
         const [u,v]=note.observed
         const a=photoBox.left+u*photoBox.scale,b=photoBox.top+v*photoBox.scale
         html+=`<path stroke="#ffd78b" d="M${a} ${b}L${x} ${y}"/><circle cx="${a}" cy="${b}" r="2.8" fill="#e98d41" stroke="#251e19"/>`
       }
       spots.push({p,x,y,r})
     }
     if(input('tracks').checked)for(let i=0;i<tracks.length;i++)visible(featurePoint(i),'f')
     if(input('marks').checked)for(let i=0;i<controls.length;i++)visible(controlPoint(i),'p')
   }
   if(locations.length===2&&locations.every(Boolean))html+=rule(...locations[0].slice(0,2),...locations[1].slice(0,2))
   locations.forEach((p,i)=>{if(p)html+=marker(p[0],p[1],i,p[2])})
   marks.innerHTML=html
   if(!inPhoto()&&actual)drawScale(actual.view.scale*stage.clientWidth/actual.view.w)
 }
 function refreshSplit(){
   if(!photoBox)return
   const {left,width}=photoBox
   const ratio=state.flip==='photo'?1:state.flip==='model'?0:clamp((comp*stage.clientWidth-left)/width,0,1)
   $('.dw-source').style.clipPath='inset(0 '+(100-ratio*100)+'% 0 0)'
   edges.hidden=!input('outlines').checked
   divider.hidden=state.flip!=='compare'
   divider.style.left=comp*100+'%'
   divider.setAttribute('aria-valuenow',String(round(comp*100)))
   const model=state.layer==='model'?'Full model':'ThreeRT'
   chips[0].textContent=state.flip==='model'?model:state.flip==='compare'&&comp<.17?'':'Photograph'
   chips[1].textContent=state.flip==='compare'&&comp<.84?model:''
 }
 function paintPhoto(){
   if(!registration)return
   const [w,h]=registration.cam.size,{w:W,h:H}=dimensions()
   const scale=min(W/w,H/h)*photo.zoom
   const width=scale*w,height=scale*h
   const cx=width<=W?.5:clamp(photo.x,W/width*.5,1-W/width*.5)
   const cy=height<=H?.5:clamp(photo.y,H/height*.5,1-H/height*.5)
   const left=W/2-cx*width,top=H/2-cy*height
   photo.x=cx;photo.y=cy
   photoBox={width,height,left,top,scale}
   Object.assign(paper.style,{width:width+'px',height:height+'px',left:left+'px',top:top+'px'})
   refreshSplit();overlay()
 }
 function title(){
   if(inPhoto())return
   const part=state.page==='section'
   chips[0].textContent=part?(state.cut?'Cut at ':'Height ')+(state.mm/1000).toFixed(3)+' m':
    ({colour:'Coloured marble',stone:'Raking light',support:'Photo evidence',difference:'Depth difference'})[state.mode]
   chips[1].textContent=''
 }
 function showError(err){
   if(stopped)return
   active=false
   waiting()
   failed(err)
 }
 function showFrame(f,full){
   actual=f
   if(full)final=f
   const {w,h}=f.view
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.putImageData(new ImageData(f.pixels,w,h),0,0)
   active=true;sharp=full;info3d=f.layer
   canvas.dataset.quality=full?'full':'preview'
   canvas.dataset.engine=f.background?'worker':'local'
   title();overlay()
   if(full){
     stage.dataset.ready='true'
     waiting()
     loaded({layer:info3d,frame:f})
     if(pendingTap){
       const [x,y]=pendingTap;pendingTap=null
       inspectAt(x,y)
     }
   }
 }
 async function flush(){
   frameID=0
   if(stopped||drawing||inPhoto()||!pending)return
   drawing=true
   const {view,full,id,version}=pending
   pending=null
   try{
     const result=await files.draw(view)
     if(stopped||version!==serial||inPhoto())return
     if(id===revision||!full&&!pendingTap)showFrame(result,full&&id===revision)
   }catch(e){if(version===serial)showError(e)}
   finally{
     drawing=false
     if(pending&&!stopped&&!frameID)frameID=requestAnimationFrame(flush)
   }
 }
 function schedule(full=true){
   if(stopped||holding||inPhoto())return
   sharp=false
   stage.dataset.ready='false'
   const view=frameView(!full)
   if(!view.w||!view.h)return
   const id=++revision
   pending={view,id,full,version:serial}
   if(!drawing&&!frameID)frameID=requestAnimationFrame(flush)
   if(!active)waiting('Opening the carved marble…')
   if(moving&&!full){
     clearTimeout(sharpen)
     sharpen=setTimeout(()=>{moving=false;schedule(true)},165)
   }
 }
 function change(){
   pendingTap=null
   if(inPhoto())paintPhoto()
   else{moving=true;schedule(false)}
 }
 // Do not draw a default view while another page or saved marks load.
 // ResizeObserver also fires on the first layout of a newly opened study.
 function pause(){
   holding=true
   ++serial
   pending=null;pendingTap=null
   clearTimeout(sharpen)
   moving=false
   stage.dataset.ready='false'
   notice('')
   active=false;sharp=false
   marks.replaceChildren()
   registration=photoBox=null
   image.hidden=true
   final=actual=null
   ctx.clearRect(0,0,canvas.width,canvas.height)
   $('.dw-alert').hidden=true
   waiting('Opening the study…')
 }
 async function open(resetPose=true){
   holding=false
   const turn=serial
   bar.hidden=inPhoto()
   canvas.setAttribute('aria-label',inPhoto()?'Photograph and reconstruction. Drag to pan. Use plus and minus to zoom. Enter marks the centre.':
     'Doorway model. Drag or use arrows to turn. Shift to pan. Plus and minus zoom. Enter marks the centre.')
   setTool(inPhoto()?'pan':'orbit')
   chips[0].textContent=chips[1].textContent=''
   if(resetPose){
     if(inPhoto()){photo=emptyPhoto();comp=.48}
     else pose=freshPose(sceneOf(state))
   }
   if(!inPhoto()){
     schedule(true)
     return
   }
   waiting('Opening the photograph…')
   try{
     const [{grid,source,render},layer]=await Promise.all([
       files.frames(state.key,state.layer),files.support().catch(()=>null)
     ])
     if(stopped||turn!==serial)return
     registration=grid
     $('.dw-render').replaceChildren(render)
     $('.dw-source').replaceChildren(source)
     drawEdges(edges,grid)
     active=true;sharp=true
     stage.dataset.ready='true'
     image.hidden=false
     paintPhoto();waiting()
     loaded({grid,layer})
   }catch(e){if(turn===serial)showError(e)}
 }
 function reset(){
   pendingTap=null
   comp=.48
   if(inPhoto()){
     photo=emptyPhoto();paintPhoto()
   }else{
     clearTimeout(sharpen);moving=false
     pose=freshPose(sceneOf(state));schedule()
   }
 }
 function viewScale(){
   const {w,h}=dimensions(),scene=sceneOf(state)
   return max(.01,min(w/scene.size[0],h/scene.size[1])*pose.zoom)
 }
 function pan(x,y){
   if(inPhoto()){
     if(!photoBox)return
     photo.x-=x/photoBox.width;photo.y-=y/photoBox.height
   }else{
     const [u,v]=basis(pose.az,pose.tilt),s=viewScale()
     pose.center=pose.center.map((n,i)=>clampCenter(n+(-x*u[i]+y*v[i])/s,i))
   }
   change()
 }
 function spin(x,y){
   pose.az=clamp(pose.az-x*.0065,-1.16,1.16)
   pose.tilt=clamp(pose.tilt+y*.0065,-1.25,1.29)
   change()
 }
 function magnify(factor,x,y){
   const r=rect()
   if(x==null){x=r.left+r.width/2;y=r.top+r.height/2}
   const current=inPhoto()?photo:pose
   const prev=current.zoom,next=clamp(prev*factor,inPhoto()?1:.55,inPhoto()?15:8)
   if(prev===next)return
   current.zoom=next
   const dx=x-r.left-r.width/2,dy=y-r.top-r.height/2
   if(inPhoto()){
     if(photoBox){
       photo.x+=dx/photoBox.width*(1-prev/next)
       photo.y+=dy/photoBox.height*(1-prev/next)
     }
     change()
   }else pan((1-next/prev)*dx,(1-next/prev)*dy)
 }
 function inspectAt(a,b){
   if(!active||stopped)return
   const {w,h}=dimensions()
   let point
   if(inPhoto()){
     if(!registration||!photoBox)return
     const x=a*w,y=b*h,near=spots.map(s=>({...s,d:hypot(x-s.x,y-s.y)}))
         .filter(s=>s.d<=s.r+4).sort((u,v)=>u.d-v.d)
     if(near.length)point=near[0].p
     else{
       const u=(x-photoBox.left)/photoBox.scale,v=(y-photoBox.top)/photoBox.scale
       const index=cellAt(registration,u,v)
       if(index!=null)point=photoPoint(state.key,registration,index)
     }
   }else{
     if(!sharp||!final||!isView(final.view,frameView())){
       pendingTap=[a,b];waiting('Reading the full surface…')
       clearTimeout(sharpen);moving=false;schedule()
       return
     }
     const v=final.view,i=Math.floor(v.w*a),j=Math.floor(v.h*b)
     if(within(v,i,j)&&final.depth[j*v.w+i]===hatched){
       notice('The hatching marks a cut. Select the stone below it to measure.')
       return
     }
     point=modelPoint(v,pick(v,final.depth,final.layer,i,j))
   }
   if(point)place(point)
   else notice(inPhoto()?'Select a point inside the image.':'There is no carved surface here. Select the stone beside the opening.')
 }
 function inspect(x,y){
   const r=rect()
   inspectAt((x-r.left)/r.width,(y-r.top)/r.height)
 }
 scanControls(canvas,{pan,spin,magnify,reset,inspect,panFirst:()=>inPhoto()||spinTool!=='orbit'})
 const moveDivider=event=>{
   const r=rect()
   comp=clamp((event.clientX-r.left)/r.width,.02,.98)
   refreshSplit()
 }
 divider.addEventListener('pointerdown',e=>{
   if(e.button!==0)return
   divider.setPointerCapture(e.pointerId)
   moveDivider(e)
 })
 divider.addEventListener('pointermove',e=>{if(divider.hasPointerCapture(e.pointerId))moveDivider(e)})
 divider.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End','ArrowUp','ArrowDown'].includes(e.key))return
   e.preventDefault()
   if(e.key==='Home'||e.key==='End')comp=e.key==='Home'?.02:.98
   else comp=clamp(comp+(['ArrowLeft','ArrowDown'].includes(e.key)?-.025:.025)*(e.shiftKey?4:1),.02,.98)
   refreshSplit()
 })
 function resize(){
   if(stopped||holding||!stage.isConnected)return
   if(inPhoto())paintPhoto()
   else schedule()
 }
 const observer=new ResizeObserver(()=>{
   cancelAnimationFrame(resizeID)
   resizeID=requestAnimationFrame(resize)
 })
 observer.observe(stage)
 function remove(){
   stopped=true
   ++serial
   observer.disconnect()
   clearTimeout(sharpen);cancelAnimationFrame(frameID);cancelAnimationFrame(resizeID)
   actual=registration=final=pending=info3d=null
   canvas.width=edges.width=1
 }
 function viewpoint(){
   return inPhoto()?[photo.x,photo.y,photo.zoom,comp]:[...pose.center,pose.az,pose.tilt,pose.zoom]
 }
 function restore(frame){
   if(inPhoto()){
     const [x,y,zoom,split]=frame
     photo={x,y,zoom};comp=split
   }else{
     const [a,b,c,az,tilt,zoom]=frame
     pose={center:[a,b,c],az,tilt,zoom}
   }
 }
 function editPose(orthographic){
   if(!orthographic)return
   const {w,h,scale,center,az,tilt}=orthographic,s=sceneOf(state)
   pose={az,tilt,center:[...center],zoom:clamp(scale/min(w/s.size[0],h/s.size[1]),.55,8)}
 }
 return {viewpoint,restore,pause,open,remove,reset,overlay,change,magnify,setTool,refreshSplit,editPose,
   position:pointXY,schedule,grid:()=>registration,full:()=>final}
}
