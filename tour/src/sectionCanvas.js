import {registrations,within,closest,span} from './planReadings.mjs'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const tint={plan:'#9c420d',model:'#00574f'}
export function planCanvas(canvas,{change,announce,scaleText}){
 const ctx=canvas.getContext('2d')
 let current=null,origin=[0,0],zoom=1,w=1,d=1,ppm=1,scale=1,aim=null,marker=null,track=null
 let framing=null
 const fingers=new Map()
 const pixel=([x,z])=>[w/2+(x-origin[0])*scale,d/2+(z-origin[1])*scale]
 const local=([u,v])=>[origin[0]+(u-w/2)/scale,origin[1]+(v-d/2)/scale]
 const screen=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function bounds(){
   const {width,height,x,z,ppm:r}=registrations[current.h]
   ppm=Math.min((w-14)*r/width,(d-14)*r/height)
   scale=ppm*zoom
   const clip=(v,zero,size,room)=>{
     const a=-zero/r+(room-14)/(2*scale),b=(size-zero)/r-(room-14)/(2*scale)
     return a>b?(size*.5-zero)/r:clamp(v,a,b)
   }
   origin=[clip(origin[0],x,width,w),clip(origin[1],z,height,d)]
 }
 function path(points,ink,size,pattern=[]){
   ctx.beginPath()
   for(let i=0;i<points.length;i++)ctx[i?'lineTo':'moveTo'](...points[i])
   ctx.lineWidth=size;ctx.strokeStyle=ink;ctx.setLineDash(pattern);ctx.stroke();ctx.setLineDash([])
 }
 function dot(x,y,r,fill,ink,thick=1.4){
   ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI)
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(ink){ctx.strokeStyle=ink;ctx.lineWidth=thick;ctx.stroke()}
 }
 function geometry(){
   const lines=current.cut.lines
   const [u,v]=pixel([0,0])
   ctx.beginPath()
   for(let i=0;i<lines.length;i+=4){
     const a=u+lines[i]*scale,b=v+lines[i+1]*scale
     const c=u+lines[i+2]*scale,f=v+lines[i+3]*scale
     if(Math.max(a,c)<0||Math.min(a,c)>w||Math.max(b,f)<0||Math.min(b,f)>d)continue
     ctx.moveTo(a,b);ctx.lineTo(c,f)
   }
   ctx.lineWidth=clamp(scale/410,.82,1.6)
   ctx.strokeStyle='#004641'
   ctx.stroke()
 }
 function mark(p1,p2,type,active){
   const a=pixel(p1),b=pixel(p2),ink=tint[type]
   const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.max(.01,Math.hypot(dx,dy))
   const nx=dx/length,ny=dy/length
   path([a,b],'#fffdf6ef',active?5:3.8)
   path([a,b],ink,active?2.6:1.9,type==='plan'?[6,3]:[])
   for(const [i,[x,y]] of [a,b].entries()){
     if(x<0||x>w||y<0||y>d)continue
     const q=i?1:-1
     if(active){
       let u=clamp(x+nx*q*22-ny*15,13,w-13),v=clamp(y+ny*q*22+nx*15,13,d-13)
       if(Math.hypot(x-u,y-v)<17){
         const side=x<w/2?1:-1
         u=x+side*23;v=clamp(y+q*12,13,d-13)
       }
       path([[x,y],[u,v]],'#fffcf4',3)
       path([[x,y],[u,v]],ink,1.4)
       dot(u,v,10.4,ink,'#fff8e7')
       ctx.fillStyle='white';ctx.font='bold 12px sans-serif'
       ctx.fillText(i?'B':'A',u,v+.3)
     }
     dot(x,y,active?5:4,'#fff',ink,active?2.2:1.6)
     dot(x,y,1.7,ink)
   }
 }
 function draw(){
   if(!current||!canvas.isConnected)return
   bounds()
   const {h,layer,cut,model,plan,source,photo,render,band}=current
   const reg=registrations[h],r=reg.ppm
   const [u,v]=pixel([-reg.x/r,-reg.z/r]),iw=reg.width*scale/r,ih=reg.height*scale/r
   ctx.save()
   ctx.fillStyle='#e8e1d4';ctx.fillRect(0,0,w,d)
   ctx.fillStyle='#fff';ctx.fillRect(u,v,iw,ih)
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineCap='round';ctx.lineJoin='round'
   if(layer==='model')ctx.drawImage(render,u,v,iw,ih)
   else{
     ctx.globalAlpha=layer==='both' ? .64 : 1
     ctx.drawImage(photo,u,v,iw,ih)
     ctx.globalAlpha=1
   }
   if(layer!=='plan'&&cut)geometry()
   if(layer!=='plan'&&model&&band){
     const [a,b]=pixel([band[0],model[0][1]]),[c,f]=pixel([band[1],model[1][1]])
     ctx.fillStyle='#00b49638';ctx.fillRect(a,b,c-a,f-b)
     for(const z of [b,f])path([[a,z],[c,z]],tint.model,1.6,[4,3])
   }
   for(const key of [source==='model'?'plan':'model',source]){
     const pts=key==='model'?model:plan
     if(pts?.length===2)mark(...pts,key,key===source)
     if(pts?.length===1){
       const [x,y]=pixel(pts[0]);dot(x,y,8,tint[key],'#fff')
       ctx.font='bold 10px sans-serif';ctx.fillStyle='#fff';ctx.fillText('A',x,y)
     }
   }
   const distance=[.01,.02,.05,.1,.2,.5,1,2,5].filter(k=>k*scale<Math.min(w<385?62:116,w*.27)).at(-1)||.02
   const bar=distance*scale
   if(aim){
     const [x,y]=pixel(aim)
     for(const [color,size] of [['white',4],['#25231d',1.5]]){
       path([[x-10,y],[x+10,y]],color,size);path([[x,y-10],[x,y+10]],color,size)
     }
     if(marker)dot(...pixel(marker),4.5,'#a4f3da',tint.model,2)
   }
   ctx.restore()
   scaleText(zoom,bar,distance,marks().some(p=>{
     const [x,y]=pixel(p)
     return x<0||x>w||y<0||y>d
   }))
 }
 function marks(){
   return [...(current?.model||[]),...(current?.plan||[])]
 }
 function frameSelection(){
   const {n,point}=framing,points=marks()
   if(!points.length){zoom=clamp(n,1,14);origin=point.slice();return}
   const {ppm:r,width,height}=registrations[current.h]
   const unit=Math.min((w-14)*r/width,(d-14)*r/height)
   const room=[w,d].map(s=>Math.max(1,s-54))
   const lo=[0,1].map(i=>Math.min(...points.map(p=>p[i])))
   const hi=[0,1].map(i=>Math.max(...points.map(p=>p[i])))
   zoom=clamp(Math.min(n,...room.map((s,i)=>s/(unit*Math.max(.01,hi[i]-lo[i])))),1,14)
   origin=point.map((a,i)=>{
     const half=room[i]/(2*unit*zoom)
     return clamp(a,hi[i]-half,lo[i]+half)
   })
 }
 function resize(){
   if(!canvas.clientWidth||!canvas.clientHeight)return
   w=canvas.clientWidth;d=canvas.clientHeight
   const ratio=Math.min(2.5,window.devicePixelRatio||1)
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(d*ratio)
   ctx.setTransform(canvas.width/w,0,0,canvas.height/d,0,0)
   if(framing)frameSelection()
   draw()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 function fit(n=1,point=[0,0],frame=false){
   aim=marker=null
   framing=frame?{n,point}:null
   zoom=clamp(n,1,14);origin=point.slice()
   if(frame)frameSelection()
   draw()
 }
 function adjust(n,from=[w/2,d/2],to=from){
   framing=null
   const focus=local(from)
   zoom=clamp(n,1,14)
   origin=[focus[0]-(to[0]-w/2)/(zoom*ppm),focus[1]-(to[1]-d/2)/(zoom*ppm)]
   aim=marker=null;draw()
 }
 function moveTo(p){
   aim=p
   marker=current.snap&&current.cut?closest(current.cut.lines,p,11/scale):null
 }
 function point(p,index){
   moveTo(p)
   const snapped=!!marker,value=marker||p
   if(!within(value,current.h)){announce('Choose a point inside the drawing.');return}
   const pts=current.raw&&current[current.source]||[]
   const next=index==null?pts.length<2?[...pts,value]:[value]:pts.map((v,i)=>i===index?value:v)
   if(next.length===2&&span(next)<=.0005){announce('Choose two different points.');return}
   aim=marker=null
   change(next,snapped)
 }
 const pinch=()=>{
   const [a,b]=[...fingers.values()]
   return {distance:Math.max(5,span([a,b])),mid:a.map((x,i)=>(x+b[i])/2)}
 }
 canvas.onpointerdown=e=>{
   if(!current||e.button!==0)return
   const start=screen(e)
   canvas.setPointerCapture(e.pointerId)
   fingers.set(e.pointerId,start)
   if(fingers.size>1){track={...pinch(),multi:true};return}
   const pts=current.raw?current[current.source]:null
   const radius=e.pointerType==='touch'?21:12
   let target=null,best=radius
   pts?.forEach((p,i)=>{
     const n=span([pixel(p),start])
     if(n<best){best=n;target=i}
   })
   track={start,prev:start,target}
   aim=marker=null
 }
 canvas.onpointermove=e=>{
   if(!current)return
   const p=screen(e)
   if(!fingers.has(e.pointerId)){
     if(!fingers.size&&e.pointerType==='mouse'&&(current.raw||current.snap)){moveTo(local(p));draw()}
     return
   }
   fingers.set(e.pointerId,p)
   if(track.multi){
     if(fingers.size!==2)return
     const next=pinch()
     adjust(zoom*next.distance/track.distance,track.mid,next.mid)
     Object.assign(track,next);return
   }
   if(span([p,track.start])>4)track.drag=true
   if(!track.drag)return
   if(track.target==null){
     adjust(zoom,track.prev,p);track.prev=p
   }else {moveTo(local(p));draw()}
 }
 function end(e,cancel){
   if(!fingers.has(e.pointerId))return
   fingers.delete(e.pointerId)
   if(!fingers.size){
     const t=track;track=null
     if(!cancel&&!t.multi&&(!t.drag||t.target!=null)){
       if(t.target==null||t.drag)point(local(screen(e)),t.target)
     }
     else{aim=marker=null;draw()}
   }
 }
 canvas.onpointerup=e=>end(e,false)
 canvas.onpointercancel=canvas.onlostpointercapture=e=>end(e,true)
 canvas.onpointerleave=()=>{if(!fingers.size){aim=marker=null;draw()}}
 canvas.onwheel=e=>{
   if(!current||e.ctrlKey)return
   if(e.deltaY<0&&zoom>=14||e.deltaY>0&&zoom<=1)return
   e.preventDefault();adjust(zoom*Math.exp(-e.deltaY*(e.deltaMode ? .032 : .0023)),screen(e))
 }
 canvas.onkeydown=e=>{
   if(!current||e.ctrlKey||e.altKey||e.metaKey)return
   const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
   if(delta){
     const p=pixel(aim||origin),speed=e.shiftKey?1:e.repeat?12:6
     const target=local(p.map((v,i)=>v+delta[i]*speed))
     if(within(target,current.h)){
       const [x,y]=pixel(target)
       if(x<12||x>w-12||y<12||y>d-12)origin=target
       moveTo(target);draw()
     }
   }else if(e.key==='Enter'||e.key===' '){
     if(!e.repeat)point(aim||origin,null)
   }else if(e.key==='+'||e.key==='=')adjust(zoom*1.5)
   else if(e.key==='-')adjust(zoom/1.5)
   else if(e.key==='0')fit()
   else return
   e.preventDefault()
 }
 return {
   show(d){
     if(d.raw)framing=null
     current=d;resize()
   },
   fit,adjust:f=>adjust(zoom*f),destroy:()=>observer.disconnect(),
   get frame(){return {zoom,origin:origin.slice()}}
 }
}
