import {clamp,project,projectBasis,separation,sum,subtract,dot} from '../surveyRoom/geometry.mjs'
import {drawEdges,cellAt,readCell,span} from '../landmarkSurface.mjs'
import {extents,locations} from './fabric.mjs'
import {position,cellPoint,feature,references,views,pointName,release} from './records.mjs'

import {shot,register} from './details.mjs'
import {base,drawPlane,active as aligned,liftShadows} from './wall.mjs'
const tau=Math.PI*2
const temp=()=>document.createElement('canvas')
const isCloud=k=>k==='depth'||k==='error'
function linearScale(target){
 const f=10**Math.floor(Math.log10(target))
 return [5,2,1].find(t=>t*f<=target)*f
}
function roundRect(ctx,x,y,w,h,r){
 ctx.beginPath()
 if(ctx.roundRect)ctx.roundRect(x,y,w,h,r)
 else ctx.rect(x,y,w,h)
}
const degrees=a=>((a+540)%360+360)%360-180
const clip=(ctx,x,y,w,h)=>{ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()}
export function drawing(root,s,files,api){
 const $=q=>root.querySelector(q)
 const stage=$('[data-pv-stage]'),canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
 const status=$('[data-pv-text=status]'),handle=$('[data-pv=handle]'),bar=handle.parentElement
 const off=temp(),edge=temp()
 const points=new Map(),targets=[]
 let closed=false,dirty=false,active=false,draft=false,timer,anim,revision=0,paint=0,serial=0,lastSerial=0
 let w=0,h=0,ratio=1,source,transform,frame,drag,tracks,hover,crosshair=false
 const flat=()=>s.page!=='stone'
 const size=()=>s.page==='detail'&&source?.sheet?{width:source.sheet.w,height:source.sheet.h}:views[s.key]
 const cleanups=[]
 function on(node,k,fn,opts){
   node.addEventListener(k,fn,opts)
   cleanups.push(()=>node.removeEventListener(k,fn,opts))
 }
 function indicate(text=''){
   status.textContent=text
   status.hidden=!text
 }
 function measure(){
   const W=Math.max(1,stage.clientWidth),H=Math.max(1,stage.clientHeight)
   const dpr=Math.min(window.devicePixelRatio||1,2,Math.sqrt((files.compact?1540000:3100000)/(W*H)))
   w=W;h=H;ratio=dpr
   const a=Math.round(W*dpr),b=Math.round(H*dpr)
   if(a!==canvas.width||b!==canvas.height){canvas.width=a;canvas.height=b}
 }
 function background(){
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
   const g=ctx.createRadialGradient(w*.51,h*.42,0,w*.51,h*.42,Math.max(w,h)*.67)
   g.addColorStop(0,'#39474a')
   g.addColorStop(1,'#122125')
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
 }
 function mark(x,y,text,tint='#b6ffec',radius=4){
   ctx.save()
   ctx.fillStyle=tint
   ctx.lineWidth=1.55;ctx.strokeStyle='#122526'
   ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.fill();ctx.stroke()
   if(text){
     const width=ctx.measureText(text).width+12,x0=x+width+15<w?x+10:x-10-width
     const yy=y<35?y+5:y-28
     ctx.fillStyle='#112a29ef';roundRect(ctx,x0,yy,width,21,5);ctx.fill()
     ctx.fillStyle=tint;ctx.fillText(text,x0+6,yy+14.5)
   }
   ctx.restore()
 }
 function line(a,b,tint='#b3fff1',thickness=2){
   ctx.beginPath()
   ctx.moveTo(...a);ctx.lineTo(...b)
   ctx.lineWidth=thickness+2;ctx.strokeStyle='#162825dc';ctx.stroke()
   ctx.lineWidth=thickness;ctx.strokeStyle=tint;ctx.stroke()
 }
 function indicator(p,fields){
   if(s.page==='stone'){
     if(!frame)return
     const [x,y]=project(p.xyz,frame)
     return [(x+.5)*w/frame.w,(y+.5)*h/frame.h]
   }
   if(!source||!transform)return
   if(s.page==='detail'){
     const v=(fields||source.sheet?.values)?.find(v=>v.point.code===p.code||v.stone.code===p.code)
     if(v){
       if(v.point.code===p.code)return s.marks&2?toPage(v.fit):undefined
       if(s.marks&4)return toPage(v.model)
     }
     return
   }
   const uv=position(p,source.id,true)
   if(uv)return toPage(uv)
 }
 function selection(fields,divided=false){
   const selected=s.points.map(p=>indicator(p,fields))
   const report=span(s.points)
   const visible=selected.every(Boolean)
   ctx.font='bold 12px Arial, sans-serif'
   if(visible&&report){
     const [a,b]=selected
     line(a,b)
     const mm=report.distance<1?Math.round(report.distance*1000)+' mm':report.distance.toFixed(3)+' m'
     let x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
     const ww=ctx.measureText(mm).width+18
     // Keep the value away from both the divider and its drag target.
     if(!bar.hidden){
       const split=parseFloat(bar.style.left)
       if(Math.abs(x-split)<ww/2+24){
         const side=split>w/2?-1:1
         if(Math.abs(a[0]-b[0])>2*ww+70){
           x=split+side*(ww/2+27)
           y=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
         }else{
           x=split+side*(ww/2+7)
           y+=y<h/2?40:-40
         }
       }
     }
     if(!divided&&Math.hypot(a[0]-b[0],a[1]-b[1])>ww+27){
       ctx.fillStyle='#102221ed';roundRect(ctx,x-ww/2,y-12,ww,24,5);ctx.fill()
       ctx.fillStyle='#bafae6';ctx.fillText(mm,x-ww/2+9,y+4)
     }
   }
   selected.forEach((q,i)=>{if(q)mark(...q,i?'B':'A','#baffeb',5.9)})
   if(crosshair){
     line([w/2-9,h/2],[w/2+9,h/2],'#fff',1)
     line([w/2,h/2-9],[w/2,h/2+9],'#fff',1)
   }
 }
 function photoRect(){
   const {width:W,height:H}=size()
   const f=Math.min(w/W,h/H)*s.zoom,a=f*W,b=f*H
   s.crop=[a<=w?.5:clamp(s.crop[0],w/(2*a),1-w/(2*a)),b<=h?.5:clamp(s.crop[1],h/(2*b),1-h/(2*b))]
   return {x:w*.5-s.crop[0]*a,y:h*.5-s.crop[1]*b,a,b,f}
 }
 const toPage=uv=>[transform.x+uv[0]*transform.f,transform.y+uv[1]*transform.f]
 const toLens=(x,y)=>[(x-transform.x)/transform.f,(y-transform.y)/transform.f]
 function overlays(){
   const key=source.id,cam=views[key]
   const f=transform.f
   const high=w>550
   const native=key==='front91'
   ctx.font='bold 11px Arial, sans-serif'
   for(const p of s.read==='marks'?references:s.read==='ties'?(tracks||[]):[]){
     if(p.kind==='scale'&&native||p.kind&&p.kind!=='scale'&&!native)continue
     const isTrack=!p.kind
     const obs=isTrack&&p.views.find(v=>v[0]===cam.i)
     if(isTrack&&!obs)continue
     const q=isTrack?feature(p):p
     const pix=isTrack?[obs[1],obs[2]]:position(q,key,true)
     if(!pix||pix[0]<0||pix[0]>=cam.width||pix[1]<0||pix[1]>=cam.height)continue
     const [x,y]=toPage(pix)
     if(x<0||x>=w||y<0||y>=h)continue
     const model=position(q,key,false)
     const tint=isTrack?(obs[4]>100?'#ff9864':'#8affe6'):q.kind==='alignment'?'#fbd171':'#a4fff1'
     if(model){
       const u=toPage(model)
       if(separation(u,[x,y])>=3){
         line([x,y],u,tint,1.1)
         ctx.strokeStyle='#fff9ea';ctx.lineWidth=1.2
         ctx.beginPath();ctx.arc(...u,3.5,0,tau);ctx.stroke()
       }
     }
     const selected=hover===q.code
     const text=selected?pointName(q):!isTrack&&s.zoom>2.4&&high?q.code.toUpperCase():''
     mark(x,y,text,tint,selected?5.8:isTrack?clamp(f*1.35,1.7,3.7):4)
     targets.push({x,y,p:q})
   }
 }
 function showDivider(split,rect,label){
   const {y,b}=rect
   bar.hidden=false
   bar.style.left=split+'px'
   bar.style.top=Math.max(0,y)+'px'
   bar.style.bottom=Math.max(0,h-y-b)+'px'
   handle.style.left=(clamp(split,20,w-20)-split)+'px'
   handle.setAttribute('aria-valuenow',String(Math.round(s.split*100)))
   handle.setAttribute('aria-valuetext',Math.round(s.split*100)+' percent '+label)
 }
 function paintDetail(){
   background()
   targets.length=0;bar.hidden=true
   if(!source?.sheet||source.id!==s.subject+'-'+s.detail)return
   transform=photoRect()
   const {x,y,a,b}=transform
   const {sheet,image,left}=source
   if(left){
     const x0=Math.max(0,x),x1=Math.min(w,x+a)
     const split=x0+(x1-x0)*s.split
     if(split>x0)stripe(left,x0,split,sheet.baseline,true)
     if(split<x1)stripe(image,split,x1,sheet.values,sheet.fit)
     showDivider(split,transform,'March 2014')
     // Keep one complete value on screen. If each half wrote its own
     // label the split could splice two labels or cover them with the grip.
     if(s.points.length===2&&s.points.every(p=>indicator(p,sheet.values))){
       const {distance}=span(s.points)
       const text=distance<1?Math.round(distance*1000)+' mm':distance.toFixed(3)+' m'
       ctx.font='bold 12px Arial, sans-serif'
       const width=ctx.measureText(text).width+18
       const left=split<width+27?w-width-14:14
       const top=left>20||w<320?h-88:h-42
       ctx.fillStyle='#102221ed';roundRect(ctx,left,top,width,26,5);ctx.fill()
       ctx.fillStyle='#bafae6';ctx.fillText(text,left+9,top+17)
     }
   }else stripe(image,x,x+a,sheet.values,sheet.fit)
   api.stats()
   function stripe(pic,from,to,values,fit){
     const start=targets.length
     ctx.save();clip(ctx,from,y,to-from,b)
     ctx.drawImage(pic,x,y,a,b)
     drawMarkers(values,sheet.ladder,fit,!!left)
     ctx.restore()
     for(let i=targets.length-1;i>=start;i--)if(targets[i].x<from||targets[i].x>=to)targets.splice(i,1)
   }
 }
 function drawMarkers(values,ladder,fit,divided){
   for(const [i,key,tint]of [[2,'model','#ffbe66'],[1,'fit','#79ffdc']]){
     if(!(s.marks&(1<<i)))continue
     ctx.lineJoin='round'
     const path=ids=>{
       ctx.beginPath()
       ids.forEach((n,j)=>{
         const p=toPage(values[n][key])
         if(!j)ctx.moveTo(...p)
         else ctx.lineTo(...p)
       })
       ctx.lineWidth=3;ctx.strokeStyle='#112323ad';ctx.stroke()
       ctx.lineWidth=1.4;ctx.strokeStyle=tint
       if(i===2)ctx.setLineDash([7,5])
       ctx.stroke();ctx.setLineDash([])
     }
     if(ladder){path([0,2,4,6,8]);path([1,3,5,7,9])}
     for(let j=0;j<values.length;j+=2)path([j,j+1])
   }
   ctx.font='bold 11px Arial'
   for(const p of values){
     const [u,v]=toPage(p.observation),t=toPage(p.fit),q=toPage(p.model)
     if(s.marks&1){
       if(s.marks&2&&Math.hypot(u-t[0],v-t[1])>4){
         ctx.setLineDash([3,3]);line([u,v],t,'#fff5de',1);ctx.setLineDash([])
       }
       ctx.lineWidth=3.7;ctx.strokeStyle='#112e2b'
       ctx.beginPath();ctx.arc(u,v,6,0,tau);ctx.stroke()
       ctx.strokeStyle='#fff9e7';ctx.lineWidth=1.8;ctx.stroke()
       if(fit&&s.marks&2)targets.push({x:u,y:v,p:p.point})
     }
     if(s.marks&4){mark(...q,'','#ffbe66',3.7);targets.push({x:q[0],y:q[1],p:p.stone})}
     if(s.marks&2){mark(...t,'','#79ffdc',3.6);targets.push({x:t[0],y:t[1],p:p.point})}
   }
   selection(values,divided)
 }
 function paintPhoto(){
   background()
   targets.length=0
   bar.hidden=true
   if(!source||source.id!==s.key)return
   transform=photoRect()
   const {x,y,a,b}=transform
   const x0=Math.max(0,x),x1=Math.min(w,x+a)
   const split=x0+(x1-x0)*s.split
   const draw=image=>ctx.drawImage(image,x,y,a,b)
   const layer=s.render==='rt'&&source.light?source.light:source.model
   if(s.display!=='surface')draw(source.image)
   if(s.display==='surface')draw(layer)
   if(s.display==='both'){
     ctx.save();clip(ctx,split,0,w-split,h)
     draw(layer);ctx.restore()
     showDivider(split,transform,'photograph')
   }
   if(s.edges){
     if(edge.dataset.key!==s.key){drawEdges(edge,source.grid);edge.dataset.key=s.key}
     draw(edge)
   }
   ctx.save();clip(ctx,x,y,a,b)
   overlays();selection()
   ctx.restore()
   api.stats()
 }
 function scaleBar(){
   const scale=frame.scale*w/frame.w
   const distance=linearScale(Math.min(w*.23,117)/scale)
   const d=distance*scale
   const label=distance<1?Math.round(distance*1000)+' mm':distance+' m'
   const x=17,y=h-22
   ctx.save()
   ctx.strokeStyle='#111f24';ctx.fillStyle='#fff9ec';ctx.lineWidth=2.7
   ctx.font='600 12px Arial'
   ctx.strokeText(label,x,y-10);ctx.fillText(label,x,y-10)
   line([x,y],[x+d,y],'#fff9ec',1.4)
   for(const dx of [0,d])line([x+dx,y-3],[x+dx,y+3],'#fff9ec',1.4)
   ctx.restore()
 }
 function paintStone(){
   background()
   bar.hidden=true
   if(!frame)return
   ctx.drawImage(off,0,0,w,h)
   selection()
   scaleBar()
   api.stats()
 }
 function redraw(){
   if(!closed)(s.page==='detail'?paintDetail:flat()?paintPhoto:paintStone)()
 }
 function schedule(){
   if(paint||closed)return
   paint=requestAnimationFrame(()=>{paint=0;redraw()})
 }
 function pose(){
   const loc=locations[s.pose],fit=Math.min(w/loc.width,h/loc.height)
   return {center:[...s.origin],az:s.az,tilt:s.tilt,span:Math.min(w,h)/(fit*s.scale),
     extent:extents,axis:s.axis,side:s.side,level:s.level,mark:true,light:s.sun}
 }
 async function drawStone(){
   if(closed||!dirty||s.page!=='stone'||active)return
   active=true;dirty=false
   const tick=revision,sequence=++serial
   const loaded=!api.loading()
   const isDraft=draft,cloud=isCloud(s.texture)
   const pix=Math.min(ratio,isDraft?Math.sqrt(409000/(w*h)):2)
   const W=Math.max(1,Math.round(w*pix)),H=Math.max(1,Math.round(h*pix))
   const view=pose(),scale=Math.min(W,H)/view.span
   const layer=cloud?'depth':s.texture
   const stride=isDraft&&cloud?4:1
   const options={draft:isDraft,shadow:isDraft?0:files.compact?1280:1920,
      points:+(s.texture==='error'),full:true,stride,
      radius:clamp((.65+.0085*scale)*Math.sqrt(stride),1,5.9)}
   try{
     const output=await files.ask({type:'draw',w:W,h:H,view,layer,options,sequence})
     if(closed||tick!==revision||s.page!=='stone')return
     off.width=W;off.height=H
     off.getContext('2d').putImageData(new ImageData(output.data,W,H),0,0)
     delete output.data
     frame=output
     lastSerial=sequence
     canvas.dataset.sequence=sequence
     canvas.dataset.quality=isDraft?'moving':loaded?'full':'preview'
     canvas.dataset.layer=s.texture
     paintStone()
     if(!isDraft&&loaded)indicate()
   }catch(e){if(!closed&&tick===revision)api.error(e)}
   finally{
     active=false
     if(dirty&&!closed)anim=requestAnimationFrame(drawStone)
   }
 }
 function refresh(interactive=false){
   if(closed)return
   if(flat()){schedule();return}
   draft=interactive
   dirty=true
   if(!active){cancelAnimationFrame(anim);anim=requestAnimationFrame(drawStone)}
   if(interactive){
     clearTimeout(timer)
     timer=setTimeout(()=>{if(!closed&&s.page==='stone')refresh(false)},170)
   }
 }
 async function open(){
   measure()
   const tick=++revision
   const current=()=>tick===revision&&!closed
   clearTimeout(timer)
   dirty=false
   bar.hidden=true
   frame=null;lastSerial=0;hover=null;transform=null;source=null
   targets.length=0
   delete canvas.dataset.sequence
   delete canvas.dataset.quality
   delete canvas.dataset.layer
   background()
   try{
     if(s.page==='detail'){
       const id=s.subject+'-'+s.detail
       indicate('Opening the detail…')
       const align=aligned(s),k=s.detail
       const [right,prior]=await Promise.all([files.detail(id),align?files.detail('ladder-'+base):null])
       if(!current())return
       const render=(photo,key)=>{
         const image=align?drawPlane(photo,key,register.groups.ladder[key].crop,temp()):photo
         return s.lift?liftShadows(image,temp()):image
       }
       const sheet=shot(s)
       if(align)sheet.baseline=sheet.values.map((v,i)=>({...v,...sheet.baseline[i]}))
       source={image:render(right,k),id,sheet,left:prior?render(prior,base):null}
       paintDetail()
       canvas.dataset.layer=(align?'wall-':'')+id;canvas.dataset.quality='full';indicate()
       api.stats()
     }else if(s.page==='photos'){
       const {key}=s
       indicate('Opening the photograph…')
       const picture=await files.camera(key)
       if(!current())return
       source=picture
       if(s.render==='rt'&&release.threeRT&&!source.light)source.light=await source.threeRT()
       if(!current())return
       if(s.read==='ties'&&!tracks)tracks=await files.tracks()
       if(!current())return
       paintPhoto()
       canvas.dataset.layer=key;canvas.dataset.quality='full'
       indicate()
     }else if(isCloud(s.texture)){
       indicate('Opening the photo points…')
       await files.block(0)
       if(!current())return
       refresh()
       await files.all()
       if(current())refresh()
     }else{
       indicate('Opening the façade…')
       await files.mesh()
       if(!current())return
       refresh()
       if(s.texture==='model'){
         await files.colour()
         if(current())refresh()
       }
     }
   }catch(e){if(current())api.error(e)}
 }
 function nearest(x,y,radius=13){
   let selected=null,d=radius
   for(const t of targets){
     const r=Math.hypot(x-t.x,y-t.y)
     if(r<d){selected=t.p;d=r}
   }
   return selected
 }
 async function pick(x,y,touch=false){
   const tick=revision
   let p
   try{
     if(s.page==='detail'){
       p=nearest(x,y,touch?23:15)
       if(!p){api.notice('Pick a coloured mark, or use a span in the comparison.');return}
     }else if(s.page==='photos'){
       if(!source||source.id!==s.key||!transform)return
       if(s.read==='surface'){
         const id=cellAt(source.grid,...toLens(x,y))
         p=cellPoint(s.key,source.grid,id)
       }else p=nearest(x,y,touch?20:14)
     }else{
       if(!frame||frame.draft||!lastSerial||dirty||active||canvas.dataset.quality!=='full'){
         api.notice('Wait for the detail to settle, then select a point.')
         return
       }
       p=await files.ask({type:'pick',sequence:lastSerial,x:Math.floor(x*frame.w/w),
          y:Math.floor(y*frame.h/h),search:Math.ceil((touch?6:3)*frame.w/w)})
     }
     if(!closed&&tick===revision){
       if(p)api.place(p)
       else api.notice(s.page==='photos'&&s.read!=='surface'?'Select one of the coloured marks.':'No surface here. Try the stone beside it.')
     }
   }catch(e){if(!closed)api.error(e)}
 }
 function translate(dx,dy){
   if(flat()){
     if(!transform)return
     s.crop=[s.crop[0]-dx/transform.a,s.crop[1]-dy/transform.b]
   }else{
     const [right,up]=projectBasis(s.az,s.tilt)
     const f=pose().span/Math.min(w,h)
     s.origin=sum(sum(s.origin,right,-dx*f),up,dy*f).map((v,i)=>clamp(v,-32,i===1?40:32))
   }
 }
 function zoom(factor,x=w*.5,y=h*.5){
   if(flat()){
     if(!transform)return
     const old=s.zoom
     s.zoom=clamp(s.zoom*factor,1,30)
     const gain=1-old/s.zoom
     translate((w*.5-x)*gain,(h*.5-y)*gain)
     transform=photoRect()
   }else{
     const old=s.scale
     s.scale=clamp(s.scale*factor,.3,100)
     const gain=s.scale/old-1
     translate((w*.5-x)*gain,(h*.5-y)*gain)
   }
   refresh(true)
 }
 function rotate(x,y){
   s.az=degrees(s.az-x*.42)
   s.tilt=clamp(s.tilt+y*.36,-90,90)
 }
 function divider(x){
   if(!transform)return
   const left=Math.max(0,transform.x),right=Math.min(w,transform.x+transform.a)
   s.split=clamp((x-left)/(right-left),0,1)
   schedule()
 }
 const coords=e=>{
   const r=stage.getBoundingClientRect()
   return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]
 }
 function down(e){
   if(e.button>1||points.size>=2||e.target!==canvas&&!handle.contains(e.target))return
   const xy=coords(e)
   const split=handle.contains(e.target)||(!bar.hidden&&Math.abs(xy[0]-parseFloat(bar.style.left))<(e.pointerType==='touch'?14:6))
   if(split&&points.size||drag?.split)return
   points.set(e.pointerId,xy)
   stage.setPointerCapture(e.pointerId)
   crosshair=false;hover=null
   if(points.size===2){drag.moved=true;return}
   drag={start:xy,split,moved:false,pan:e.shiftKey||e.button===1||s.move}
   if(split)divider(xy[0])
 }
 function move(e){
   const a=points.get(e.pointerId),[x,y]=coords(e)
   if(!a||!drag){
     if(e.pointerType==='mouse'&&s.page==='photos'&&s.read!=='surface'){
       const id=nearest(x,y)?.code
       if(hover!==id){hover=id;schedule()}
     }
     return
   }
   const old=[...points.values()]
   const dx=x-a[0],dy=y-a[1]
   if(!drag.moved&&separation([x,y],drag.start)>(e.pointerType==='touch'?6:3))drag.moved=true
   if(!drag.moved&&!drag.split)return
   points.set(e.pointerId,[x,y])
   if(drag.split){divider(x);return}
   if(points.size>1){
     const next=[...points.values()]
     const center=sum(next[0],next[1]).map(v=>v/2)
     translate(dx*.5,dy*.5)
     zoom(Math.max(10,separation(...next))/Math.max(10,separation(...old)),...center)
   }else{
     if(flat()||drag.pan)translate(dx,dy)
     else rotate(dx,dy)
     refresh(true)
   }
 }
 function up(e){
   if(!points.delete(e.pointerId)||!drag)return
   if(points.size)return
   if(e.type==='pointerup'&&!drag.moved&&!drag.split)pick(...coords(e),e.pointerType==='touch')
   if(drag.moved&&s.page==='stone'){clearTimeout(timer);refresh()}
   drag=null
 }
 on(stage,'pointerdown',down);on(stage,'pointermove',move)
 for(const k of ['pointerup','pointercancel','lostpointercapture'])on(stage,k,up)
 on(stage,'pointerleave',()=>{if(hover){hover=null;schedule()}})
 on(stage,'wheel',e=>{
   if(e.target!==canvas&&!handle.contains(e.target))return
   e.preventDefault()
   zoom(Math.exp(-clamp((e.deltaMode?e.deltaY*16:e.deltaY)*.0022,-.6,.6)),...coords(e))
 },{passive:false})
 on(handle,'keydown',e=>{
   const dir=['ArrowLeft','ArrowDown'].includes(e.key)?-1:['ArrowRight','ArrowUp'].includes(e.key)?1:0
   if(!dir&&!['Home','End'].includes(e.key))return
   e.preventDefault();e.stopPropagation()
   s.split=dir?clamp(s.split+dir*(e.shiftKey?.1:.02),0,1):+(e.key==='End')
   schedule()
 })
 on(canvas,'keydown',e=>{
   const key=e.key
   const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[key]
   if(dir){
     const [x,y]=dir.map(n=>n*(e.altKey?1:22))
     if(e.shiftKey||flat()||s.move)translate(x,y)
     else rotate(x,y)
     crosshair=true;refresh(true)
   }else if(['+','=','-'].includes(key))zoom(key==='-'?.8:1.25)
   else if(key==='Enter'||key===' ')pick(w/2,h/2)
   else if(key==='Home')api.reset()
   else return
   e.preventDefault();e.stopPropagation()
 })
 on(canvas,'blur',()=>{if(crosshair){crosshair=false;schedule()}})
 const observer=new ResizeObserver(()=>{
   if(!closed&&(stage.clientWidth!==w||stage.clientHeight!==h)){
     measure();refresh()
   }
 })
 observer.observe(stage)
 function fit(marks=s.points){
   if(!marks.length)return
   const [a,b=a]=marks
   if(flat()){
     const loc=p=>{
       if(s.page==='photos')return position(p,s.key)
       const v=source?.sheet?.values.find(v=>v.point.code===p.code||v.stone.code===p.code)
       if(v)return v.point.code===p.code?v.fit:v.model
     }
     const p=loc(a),q=loc(b)
     if(!p||!q)return
     const {width:W,height:H}=size()
     const fit=Math.min(w/W,h/H)
     const pair=Math.max((Math.abs(p[0]-q[0])+65)*fit/w,(Math.abs(p[1]-q[1])+65)*fit/h)
     s.zoom=clamp(.67/pair,1,marks.length===1?5:12)
     s.crop=[(p[0]+q[0])/(W*2),(p[1]+q[1])/(H*2)]
   }else{
     const loc=locations[s.pose]
     s.origin=sum(a.xyz,b.xyz).map(v=>v/2)
     const base=Math.min(w/loc.width,h/loc.height)
     const d=subtract(a.xyz,b.xyz),[x,y]=projectBasis(s.az,s.tilt)
     const gap=marks.length===1?1.45:Math.max(.23,separation(a.xyz,b.xyz)*.26)
     s.scale=clamp(.79*Math.min(w/(Math.abs(dot(d,x))+gap),h/(Math.abs(dot(d,y))+gap))/base,.3,100)
   }
   refresh()
 }
 function image(){
   if(canvas.dataset.quality!=='full')throw Error('Wait for the image to finish loading.')
   return canvas
 }
 function close(){
   closed=true;revision++
   clearTimeout(timer);cancelAnimationFrame(anim);cancelAnimationFrame(paint)
   observer.disconnect();cleanups.forEach(fn=>fn())
   source=frame=tracks=transform=null
   canvas.width=off.width=edge.width=1
 }
 return {open,refresh,schedule,indicate,fit,zoom,image,close}
}
