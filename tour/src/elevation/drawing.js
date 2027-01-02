import {frameFor} from '../surveyRoom/renderer.mjs'
import {clamp,project,sum} from '../surveyRoom/geometry.mjs'
import {cellAt,drawEdges} from '../landmarkSurface.mjs'
import {views,regions,extent,feature,position,cellPoint,cutAxes,divider,wipeRange,centreCrop} from './records.mjs'
import {span} from '../landmarkSurface.mjs'
import {metric} from './layout.js'
import {orient} from './observations.mjs'

const fresh=()=>document.createElement('canvas')
const limit=(a,min,max)=>a.map((v,i)=>clamp(v,min[i],max[i]))
const pair=t=>t==='split'?['high','low']:[t]
const circle=2*Math.PI
const turn=a=>((a+180)%360+360)%360-180
export function drawing(root,s,files,api){
 const $=q=>root.querySelector(q)
 const el=k=>$('[data-ee-text="'+k+'"]')
 const plane=$('.ee-stage'),canvas=$('.ee-stage canvas'),ctx=canvas.getContext('2d',{alpha:false})
 const bar=$('.ee-divider'),handle=$('.ee-divider span'),slider=$('.ee-divider input')
 const badge=$('.ee-names'),scale=$('.ee-scale'),spinner=$('.ee-wait')
 const a=fresh(),b=fresh(),under=fresh(),edge=fresh()
 const control=new AbortController(),{signal}=control
 const pointers=new Map()
 let drag=null,source,traces=[],frame,serial=0,ready=false,closed=false,time=0
 let request=0,width=0,height=0,w=0,h=0,dpr=1,active=false,dirty=false,quick=false
 let sequence=0,revision=0,indicator
 const flat=()=>s.page==='photos'
 const pairs=()=>s.page==='survey'&&s.points==='split'||flat()&&s.layer==='both'
 const mode=()=>s.page==='survey'?s.points:s.mode
 const state=()=>({...s,center:[...s.center],photo:[...s.photo]})
 const pointer=e=>{
   const r=canvas.getBoundingClientRect()
   return [e.clientX-r.left,e.clientY-r.top]
 }
 const notice=msg=>api.loading(msg)
 function size(){
    w=Math.max(1,plane.clientWidth);h=Math.max(1,plane.clientHeight)
    const pixels=files.compact?1380000:2800000
    dpr=Math.min(Math.max(devicePixelRatio,1.28),Math.sqrt(pixels/(w*h)),2.45)
    width=Math.round(w*dpr);height=Math.round(h*dpr)
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
 }
 function projection(pose=s){
    const v=views[pose.key],sx=v.width,sy=v.height
    const unit=Math.min(w/sx,h/sy)*pose.scale,W=sx*unit,H=sy*unit
    // Leave the original photo centred at overview. At close range a
    // feature near the edge can be centred with modest space on that side.
    return {unit,W,H,x:w*.5-pose.photo[0]*W,y:h*.5-pose.photo[1]*H}
 }
 function view(pose=s){
    const r=regions[pose.j],gap=Math.min(118,h*.26)
    const fit=Math.min((w-20)/r.width,(h-gap)/r.height)
    return {center:pose.center,az:pose.az,tilt:pose.tilt,span:Math.min(w,h)/fit/pose.zoom,
      extent,axis:cutAxes[pose.cut],side:pose.flip?-1:1,level:pose.level,
      slab:pose.cut==='none'?0:pose.band/1000,mark:false,light:pose.sun}
 }
 function settings(){
    const split=divider(s,w,h)
    bar.hidden=badge.hidden=!pairs()
    bar.style.setProperty('--ee-pos',split+'px')
    slider.value=s.split
    el('left').textContent=flat()?'Photograph':'Fine grid'
    el('right').textContent=flat()?s.render==='threert'?'ThreeRT':'Surface':'Coarse grid'
    el('left').hidden=split<98;el('right').hidden=w-split<98
    el('power').textContent=(flat()?s.scale:s.zoom).toFixed(1)+'×'
    scale.hidden=flat()||!frame
    if(!scale.hidden){
       const px=frame.scale*w/frame.w
       const cap=(w<420?61:97)/px
       const m=10**Math.floor(Math.log10(cap)),val=([5,2,1].find(i=>i*m<=cap)||1)*m
       scale.style.width=val*px+'px'
       scale.textContent=val>=1?val+' m':Math.round(val*1000)+' mm'
    }
    api.settings()
 }
 function coordinate(p){
    if(flat()){
       const q=position(p,s.key)
       if(!q)return
       const {x,y,unit}=projection()
       return [x+unit*q[0],y+unit*q[1]]
    }
    if(!frame)return
    const [x,y]=project(p.xyz,frame)
    return [(x+.5)/frame.w*w,(y+.5)/frame.h*h]
 }
 function marker(x,y,ink,r=4.2){
   ctx.fillStyle=ink;ctx.lineWidth=1.5;ctx.strokeStyle='#122326d9'
   ctx.beginPath();ctx.arc(x,y,r,0,circle);ctx.fill();ctx.stroke()
 }
 function label(text,x,y,tint='#fff7d8'){
    const px=ctx.measureText(text).width+15
    x=clamp(x-px/2,4,w-px-4)
    y=clamp(y-12,4,h-26)
    ctx.fillStyle='#112424ed'
    ctx.beginPath()
    if(ctx.roundRect)ctx.roundRect(x,y,px,22,5)
    else ctx.rect(x,y,px,22)
    ctx.fill()
    ctx.fillStyle=tint;ctx.fillText(text,x+7.5,y+15)
 }
 function line(u,v,ink,weight){
    ctx.beginPath();ctx.moveTo(...u);ctx.lineTo(...v)
    ctx.strokeStyle=ink;ctx.lineWidth=weight;ctx.stroke()
 }
 function marks(){
    const points=api.points()
    const xy=points.map(coordinate)
    ctx.font='600 12px Sans,Arial,sans-serif'
    if(xy.length===2&&xy.every(Boolean)){
       const [u,v]=xy
       line(u,v,'#19211ecc',5);line(u,v,'#fff7d2',1.85)
       const x=(u[0]+v[0])*.5,y=(u[1]+v[1])*.5
       if(x>=0&&x<w&&y>=0&&y<h)label(metric(span(points).distance),x,y-25)
    }
    xy.forEach((q,i)=>{
       if(!q)return
       const [x,y]=q,body=points[i],tint=i?'#ffaf76':'#84fff0'
       if(x< -5||y< -5||x>w+5||y>h+5)return
       if(flat()&&body.kind==='track'&&body.seen[s.key]){
          const v=position(body,s.key,false)
          if(v){
             const r=projection(),other=[r.x+v[0]*r.unit,r.y+v[1]*r.unit]
             line(q,other,'#fffadc',2)
             marker(...other,'#fff8db',3.5)
          }
       }
       marker(x,y,tint,6)
       label(i?'B':'A',x+(x>w-44?-21:21),y+(y<30?17:-16),tint)
    })
 }
 function clip(x,area,fn){
    ctx.save();ctx.beginPath();ctx.rect(x,0,area,h);ctx.clip()
    fn();ctx.restore()
 }
 function photo(){
    const p=projection()
    const rect=[p.x,p.y,p.W,p.H]
    const render=s.render==='threert'&&source.rt?source.rt:source.model
    const paint=img=>ctx.drawImage(img,...rect)
    ctx.imageSmoothingQuality='high'
    if(s.layer!=='photo')paint(render)
    if(s.layer==='photo')paint(source.image)
    else if(s.layer==='both')clip(0,divider(s,w,h),()=>paint(source.image))
    if(s.edges){
       if(edge.dataset.key!==s.key){
          drawEdges(edge,source.grid);edge.dataset.key=s.key
       }
       paint(edge)
    }
    if(s.read==='ties'){
       for(const t of traces){
          const x=p.x+p.unit*t.xy[0],y=p.y+p.unit*t.xy[1]
          if(x<0||x>w||y<0||y>h)continue
          marker(x,y,'#75fbd9',2.5)
       }
    }
    if(p.x>0||p.y>0){
       ctx.strokeStyle='#fff5c22e';ctx.lineWidth=1
       ctx.strokeRect(...rect)
    }
 }
 function repaint(){
    if(closed||s.page==='metal')return
    settings()
    ctx.setTransform(width/w,0,0,height/h,0,0)
    ctx.fillStyle='#1a2526';ctx.fillRect(0,0,w,h)
    if(flat()){
       if(source?.id!==s.key)return
       photo()
    }else if(frame){
       ctx.imageSmoothingQuality='high'
       if(s.page==='survey'&&s.backdrop&&under.width>1){
          ctx.save();ctx.globalAlpha=.32
          ctx.drawImage(under,0,0,w,h);ctx.restore()
       }
       if(mode()==='split'){
          const u=w*s.split/100
          clip(0,u,()=>ctx.drawImage(a,0,0,w,h))
          clip(u,w-u,()=>ctx.drawImage(b,0,0,w,h))
       }else ctx.drawImage(a,0,0,w,h)
    }
    marks()
 }
 function fill(z,d){
    if(z.width!==d.w||z.height!==d.h){z.width=d.w;z.height=d.h}
    z.getContext('2d').putImageData(new ImageData(d.data,d.w,d.h),0,0)
 }
 function quality(value){
    canvas.dataset.quality=value
    ready=value==='full'
    api.settings()
 }
 function schedule(){
    if(!request&&dirty&&!active&&!closed&&plane.clientWidth&&plane.clientHeight)request=requestAnimationFrame(draw)
 }
 async function draw(){
    request=0
    if(closed||active||!dirty||s.page==='metal')return
    active=true;dirty=false
    size()
    const q=state(),id=++sequence,change=revision,draft=quick
    const stale=()=>closed||change!==revision
    clearTimeout(indicator)
    indicator=setTimeout(()=>{if(!closed&&!draft)spinner.hidden=false},240)
    try{
       if(q.page==='photos'){
          const v=views[q.key]
          const [camera,points]=await Promise.all([files.camera(q.key),q.read==='ties'?files.tracks(v.fit):null])
          const rt=q.layer!=='photo'&&q.render==='threert'?await camera.threeRT():null
          if(stale()||s.page==='metal')return
          source={...camera,rt}
          traces=points?(points.byPhoto.get(q.key)||[]).map(p=>({xy:orient(p.xy,v),j:p.j,t:points.tracks[p.j]})):[]
          api.observations(traces)
          frame=null
       }else{
          const survey=q.page==='survey'
          if(survey)await Promise.all([files.all(),q.backdrop?files.mesh():true])
          else if(q.mode==='model')await files.colour()
          else await files.mesh()
          if(stale())return
          const k=draft?Math.min(.85,Math.sqrt(304000/(w*h))):dpr
          const W=Math.round(w*k),H=Math.round(h*k),pose=view(q)
          const layers=survey?pair(q.points):[q.mode]
          const options={draft,shadow:files.compact?1260:2070,full:true,
            paint:survey?q.style:'stone',stride:draft?2:1,density:1.12}
          const back=survey&&q.backdrop
          const r=await files.ask({type:'draw',view:pose,options,w:W,h:H,layers:back?[...layers,'ivory']:layers,sequence:id})
          if(stale()&&!(draft&&quick&&s.page===q.page&&s.points===q.points&&s.mode===q.mode))return
          serial=id
          if(back)fill(under,r.outputs[layers.length])
          else under.width=1
          for(let i=0;i<layers.length;i++)fill(i?b:a,r.outputs[i])
          const {data,...descriptor}=r.outputs[0]
          frame=descriptor
       }
       if(closed)return
       notice('')
       repaint()
       canvas.dataset.view=q.page==='photos'?q.key:q.page==='survey'?q.points:q.mode
       canvas.dataset.render=q.page==='photos'?(source.rt?'threert':q.layer==='photo'?'photo':'surface'):''
       canvas.dataset.sequence=String(id)
       quality(draft?'draft':'full')
    }catch(error){
       if(!stale()){quality('error');api.problem(error)}
    }finally{
       active=false;clearTimeout(indicator);spinner.hidden=true
       if(!closed)schedule()
    }
 }
 function change(fast=false){
    if(closed||s.page==='metal')return
    clearTimeout(time);revision++
    if(fast&&flat()&&source?.id===s.key&&ready&&!dirty&&!active){
       repaint();return
    }
    quality('pending')
    dirty=true;quick=fast&&!flat()
    if(quick)time=setTimeout(()=>change(),175)
    schedule()
 }
 function open(message=''){
    frame=null
    if(s.page==='metal')return
    notice(message)
    change()
 }
 async function choose(e){
    if(!ready)return
    const [x,y]=pointer(e)
    const expected=revision
    let hit
    if(flat()){
       const t=projection()
       const a=(x-t.x)/t.unit,b=(y-t.y)/t.unit
       if(s.read==='ties'){
          const best=traces.reduce((m,p)=>{
             const d=Math.hypot(a-p.xy[0],b-p.xy[1])*t.unit
             return d<m.d?{t:p.t,d}:m
          },{d:24})
          if(best?.t)hit=feature(views[s.key].fit,best.t)
       }else{
          const idx=cellAt(source.grid,a,b)
          if(idx!==null)hit=cellPoint(s.key,source.grid,idx)
       }
    }else if(frame){
       const layer=mode()==='split'?x<w*s.split/100?'high':'low':mode()
       const radius=Math.ceil(7*frame.w/w)
       try{
         hit=await files.ask({type:'pick',sequence:serial,layer,
           x:Math.floor(x*frame.w/w),y:Math.floor(y*frame.h/h),search:radius})
       }catch(error){if(!closed)api.problem(error);return}
    }
    if(closed||expected!==revision)return
    if(hit)api.mark(hit)
    else api.feedback(flat()&&s.read==='ties'?'Select one of the green points.':'No surface here. Try a point closer to the stonework.')
 }
 function shift(dx,dy,old){
    if(flat()){
       const {W,H}=projection(old)
       s.photo=limit([old.photo[0]-dx/W,old.photo[1]-dy/H],[0,0],[1,1])
    }else{
       const {basis,scale}=frameFor(view(old),w,h)
       const c=sum(sum(old.center,basis[0],-dx/scale),basis[1],dy/scale)
       s.center=limit(c,[-8,-4,-7],[8,10,7])
    }
    change(true)
 }
 function zoom(factor,dx=0,dy=0,old=state(),tx=0,ty=0){
    const k=flat()?'scale':'zoom'
    s[k]=clamp(old[k]*factor,flat()?1:.48,flat()?24:38)
    const f=s[k]/old[k]-1
    shift(tx-f*dx,ty-f*dy,{...old,[k]:s[k]})
 }
 function rotate(dx,dy,old){
    s.az=turn(old.az+dx);s.tilt=clamp(old.tilt+dy,-89,89)
    change(true)
 }
 function gesture(tap=false){
    if(!pointers.size){drag=null;return}
    const [a,b=a]=[...pointers.values()]
    const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5
    drag={start:state(),x,y,len:Math.hypot(a.x-b.x,a.y-b.y),tap:tap&&pointers.size===1,pan:a.pan}
 }
 canvas.addEventListener('pointerdown',e=>{
    if(e.button>1)return
    e.preventDefault();canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    const [x,y]=pointer(e)
    pointers.set(e.pointerId,{x,y,pan:flat()||s.move||e.button===1||e.shiftKey})
    gesture(true)
 },{signal})
 canvas.addEventListener('pointermove',e=>{
    if(!drag||!pointers.has(e.pointerId))return
    const a=pointers.get(e.pointerId)
    ;[a.x,a.y]=pointer(e)
    const [p,q=p]=[...pointers.values()]
    const dx=(p.x+q.x)*.5-drag.x,dy=(p.y+q.y)*.5-drag.y
    if(drag.tap&&Math.hypot(dx,dy)<4)return
    drag.tap=false
    if(pointers.size>1){
       zoom(Math.hypot(p.x-q.x,p.y-q.y)/Math.max(1,drag.len),drag.x-w*.5,drag.y-h*.5,drag.start,dx,dy)
    }else if(drag.pan)shift(dx,dy,drag.start)
    else rotate(dx*.24,dy*.24,drag.start)
 },{signal})
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(type,e=>{
      if(!drag||!pointers.has(e.pointerId))return
      const tap=drag.tap&&e.type==='pointerup'
      pointers.delete(e.pointerId)
      gesture()
      if(tap)choose(e)
      else if(!drag)change(true)
    },{signal})
 }
 canvas.addEventListener('wheel',e=>{
    if(e.metaKey||e.ctrlKey)return
    e.preventDefault()
    const [x,y]=pointer(e)
    zoom(Math.exp(clamp(-e.deltaY*(e.deltaMode?.054:.0021),-.43,.43)),x-w*.5,y-h*.5)
 },{passive:false,signal})
 canvas.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d){
       if(e.shiftKey||s.move||flat())shift(-d[0]*44,-d[1]*44,state())
       else rotate(d[0]*7,-d[1]*5,state())
    }else if(['+','=','-','_'].includes(e.key))zoom(e.key==='+'||e.key==='='?1.36:1/1.36)
    else if(e.key==='Home')api.home()
    else return
    e.preventDefault();e.stopPropagation()
 },{signal})
 const wipe=v=>{s.split=clamp(Math.round(v),0,100);repaint()}
 const slide=e=>{
    const [x,size]=wipeRange(s,w,h)
    wipe((e.clientX-plane.getBoundingClientRect().left-x)*100/size)
 }
 slider.oninput=()=>wipe(+slider.value)
 handle.onpointerdown=e=>{e.preventDefault();handle.setPointerCapture(e.pointerId);slider.focus({preventScroll:true});slide(e)}
 handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId))slide(e)}
 const observer=new ResizeObserver(()=>{
    if(closed||!plane.clientWidth||!plane.clientHeight)return
    if(plane.clientWidth!==w||plane.clientHeight!==h)change()
 })
 observer.observe(plane)
 function pointZoom(p){
    if(flat()){
       const q=position(p,s.key)
       if(!q)return false
       s.scale=Math.max(s.scale,4)
       s.photo=centreCrop(q,s,w,h)
    }else{
       s.center=limit([...p.xyz],[-8,-4,-7],[8,10,7])
       s.zoom=Math.max(s.zoom,Math.min(9,regions[s.j].height*1.34))
    }
    change(true)
    return true
 }
 function close(){
    closed=true
    observer.disconnect()
    control.abort()
    clearTimeout(time);clearTimeout(indicator);cancelAnimationFrame(request)
    for(const c of [canvas,a,b,under,edge])c.width=c.height=1
    frame=source=null;traces=[]
 }
 return {open,change,pointZoom,zoom,repaint,close,get ready(){return ready},canvas}
}
