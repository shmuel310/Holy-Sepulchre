import {reader} from './artReader.js'
import {data,rows,circle,reset,sourceLens,encodeMetal,subject,bound,flat,ids,evidence,labelOf} from './galleryData.mjs'
import {photoUV,cropPlane,plus,hypot,round,max,min} from './casting.mjs'
import {screenPoint,cameraFor} from './metal.mjs'
import {metalNotes,metalLayout} from './galleryLayout.js'
import {icon} from '../icons.js'
export {metalLayout}
export {parseMetal,encodeMetal} from './galleryData.mjs'

const modes=['colour','plaster','compare','source']
const store=(data,name)=>{
 const a=document.createElement('a')
 const url=URL.createObjectURL(data)
 a.href=url;a.download='edicule-'+name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const fresh=()=>document.createElement('canvas')
const limit=(p,lo,hi)=>p.map((v,i)=>bound(v,lo[i],hi[i]))
const wrapped=a=>a>180?a-360:a< -180?a+360:a

export function prepareMetal(host,s,api){
 const root=host.querySelector('.mt')
 const $=key=>root.querySelector(key),el=k=>$('[data-mt-value="'+k+'"]')
 const btn=k=>$('[data-mt="'+k+'"]')
 const box=$('.mt-plane'),canvas=$('canvas'),light=$('.mt-sun input')
 const select=$('select'),status=$('.mt-note'),progress=$('.mt-progress')
 const divider=$('.mt-divider'),handle=$('.mt-divider>span'),wipe=$('.mt-divider input')
 const context=canvas.getContext('2d',{alpha:false}),raster=fresh(),drawing=raster.getContext('2d')
 const control=new AbortController(),{signal}=control
 const pointers=new Map()
 let busy=false,full=false,scheduled=0,resume=0,closed=false,revision=0,sequence=0
 let pending=false,mode='turn',dirty=false,drag=null,engine,large=false,alert=0,indicator
 let w=0,h=0,shown,oldSelect=-1,stamp=''
 const say=(msg,time=3000)=>{
    clearTimeout(alert)
    status.textContent=msg
    if(time)alert=setTimeout(()=>{if(!closed)status.textContent=''},time)
 }
 function trouble(msg,again){
    say(msg+' ',0)
    const button=document.createElement('button')
    button.textContent='Try again'
    button.type='button'
    button.onclick=()=>{say('Opening the metalwork…',0);again()}
    status.append(button)
 }
 function tool(key,on){
    btn(key).setAttribute('aria-pressed',String(on))
 }
 function update(){
    const on=flat(s)
    for(const key of modes)tool(key,s.mode===key)
    tool('marks',s.pins);tool('solo',s.isolate)
    const zoom=on?s.scale:s.zoom
    btn('minus').disabled=zoom<=(on?1:.68)
    btn('plus').disabled=zoom>=18
    btn('pan').disabled=on
    btn('marks').disabled=s.isolate&&s.select>13
    btn('solo').disabled=!s.select||s.mode==='source'
    const soloText=s.isolate?'Show all':'Isolate'
    btn('solo').lastElementChild.textContent=btn('solo').title=soloText
    btn('solo').setAttribute('aria-label',soloText)
    tool('pan',mode==='pan'||on)
    box.classList.toggle('pan',on||mode==='pan')
    box.classList.toggle('source',s.mode==='source')
    btn('save').disabled=!full||dirty||busy||!engine
    btn('expand').setAttribute('aria-label',large?'Return to study':'Enlarge view')
    if(oldSelect!==s.select){
       oldSelect=s.select
       const entry=subject(s.select)
       select.value=String(entry.id)
       el('name').textContent=entry.name
       el('kind').textContent=entry.info
       $('.mt-story').innerHTML=metalNotes(s.select)
       if(!large&&$('.mt-shelf').scrollTop>65)$('.mt-shelf').scrollTop=0
    }
    el('power').textContent=zoom.toFixed(1)+'×'
    light.value=s.lamp
    light.disabled=s.mode==='source'
    $('.mt-sun output').textContent=round(s.lamp)+'°'
    wipe.value=s.split
    divider.hidden=$('.mt-key').hidden=s.mode!=='compare'
    $('.mt-legend').hidden=!s.pins||btn('marks').disabled
    const split=bound(s.split,0,100)
    const clampPx=min(20,box.clientWidth*.12)
    divider.style.setProperty('--wipe',split+'%')
    handle.style.left='clamp('+clampPx+'px,'+split+'%,calc(100% - '+clampPx+'px))'
    $('.mt-key span').hidden=split*box.clientWidth<9200
    $('.mt-key span+span').hidden=(100-split)*box.clientWidth<8200
    const q=encodeMetal(s).toString()
    if(stamp!==q){stamp=q;root.dataset.view=q;api.change?.(q)}
 }
 const saveState=()=>({...s,center:[...s.center],photo:[...s.photo]})
 function frameFor(state,W,H){
    const registered=flat(state)
    const margin=H/Math.max(1,box.clientHeight)
    const usable=max(.39,1-108*margin/H),ratio=(W/H)
    const need=2.17/1.13
    const fit=max(1,min(1,ratio/need)/usable)
    const zoom=state.zoom
    return registered?{photo:sourceLens,zoom:state.scale/fit,position:state.photo,lamp:state.lamp,
      select:state.select,isolate:state.isolate}:
      {span:1.145*fit/zoom,center:state.center,az:state.turn,tilt:state.tilt,lamp:state.lamp,
       select:state.select,isolate:state.isolate,grey:state.mode==='plaster'}
 }
 function boundaries(ctx,frame,state,r){
    ctx.save()
    ctx.translate(.5,.5)
    ctx.lineJoin='round'
    for(const row of rows){
      if(state.isolate&&state.select!==row.id)continue
      for(const original of [true,false]){
         const points=circle(row,original).map(p=>screenPoint(frame,p))
         ctx.beginPath()
         points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
         ctx.closePath()
         ctx.setLineDash(original?[5*r,3*r]:[])
         ctx.lineWidth=r*(state.select===row.id?4:3)
         ctx.strokeStyle='#0c14138c';ctx.stroke()
         ctx.strokeStyle=original?'#ffb766':'#7efce5';ctx.lineWidth=r*(state.select===row.id?2.6:1.5);ctx.stroke()
         if(!original&&(!state.select||state.select===row.id)){
            const [x,y]=screenPoint(frame,row.xyz)
            ctx.beginPath();ctx.arc(x,y,2.6*r,0,Math.PI*2)
            ctx.fillStyle=ctx.strokeStyle;ctx.fill()
         }
      }
    }
    ctx.restore()
 }
 function backdrop(ctx,W,H){
   const g=ctx.createRadialGradient(.4*W,.35*H,0,.45*W,H*.38,.75*W+.28*H)
   g.addColorStop(0,'#3e4947');g.addColorStop(.62,'#202c2b');g.addColorStop(1,'#101817')
   ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 }
 function scaleBar(frame,r){
   const el=$('.mt-scale')
   el.hidden=!!frame.ctrl
   if(el.hidden)return
   const px=frame.scale/r,limit=box.clientWidth<445?64:98
   const base=10**Math.floor(Math.log10(limit/px)),val=[5,2,1].map(q=>q*base).find(q=>q*px<=limit)||base
   el.textContent=Math.round(val*1000)+' mm'
   el.style.width=val*px+'px'
 }
 function compose(ctx,layer,record,state,wide=false){
    const {w:W,h:H,frame}=record
    const r=W/max(1,box.clientWidth)
    backdrop(ctx,W,H)
    if(!wide)scaleBar(frame,r)
    if(state.mode!=='source'){
       ctx.drawImage(layer,0,0,W,H)
    }
    if(flat(state)){
       const [sw,sh]=sourceLens.size
       ctx.save()
       if(state.mode==='compare'){
         ctx.beginPath();ctx.rect(0,0,W*state.split/100,H);ctx.clip()
       }
       const left=frame.x+.5,top=frame.y+.5
       ctx.imageSmoothingEnabled=true
       ctx.imageSmoothingQuality='high'
       ctx.drawImage(engine.photo,left,top,sw*frame.scale,sh*frame.scale)
       ctx.restore()
       if(wide&&state.mode==='compare'){
         ctx.fillStyle='#f7e3b5';ctx.fillRect(W*state.split/100,0,max(1,W/900),H)
       }
    }
    if(state.pins)boundaries(ctx,frame,state,r)
 }
 function place(record,state){
    const {w:W,h:H,data}=record
    if(!W||!H)return
    if(raster.width!==W||raster.height!==H){raster.width=W;raster.height=H}
    if(data)drawing.putImageData(new ImageData(data,W,H),0,0)
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    shown={w:W,h:H,sequence:record.sequence,frame:record.frame}
    compose(context,raster,shown,state)
 }
 function repaint(){
    update()
    if(shown&&full&&!dirty&&!busy)compose(context,raster,shown,s)
 }
 function schedule(){
    if(!scheduled&&!closed&&engine&&dirty&&!busy&&box.clientWidth&&box.clientHeight)scheduled=requestAnimationFrame(draw)
 }
 async function draw(){
    scheduled=0
    if(closed||!engine||!dirty||busy)return
    const draft=pending,level=revision,seq=++sequence,state=saveState()
    dirty=false;busy=true
    const width=max(1,box.clientWidth),height=max(1,box.clientHeight)
    const limit=draft?260000:engine.mobile?1220000:2440000
    const ratio=min(draft?.76:max(1.32,devicePixelRatio),Math.sqrt(limit/(width*height)))
    const W=max(32,round(width*ratio)),H=max(32,round(height*ratio))
    const position=frameFor(state,W,H)
    clearTimeout(indicator)
    indicator=setTimeout(()=>{if(!closed&&!draft)progress.hidden=false},190)
    try{
      const result=state.mode==='source'?{w:W,h:H,frame:cameraFor(position,W,H),sequence:seq}:
         await engine.call({type:'render',state:position,w:W,h:H,draft,sequence:seq})
      if(closed)return
      if(level===revision||draft&&pending&&state.mode===s.mode){
         if(result.faces)el('status').textContent=result.faces.toLocaleString('en')+' triangles · '+
           (engine.thread?'Background renderer':'Local renderer')+' · '+engine.photo.width+' px image'
         full=level===revision&&!draft
         place(result,level===revision?s:state)
         canvas.dataset.quality=full?'full':'preview'
         canvas.dataset.sequence=seq
      }
    }catch(e){
      if(!closed){trouble('This view could not be drawn.',()=>request());console.warn(e)}
    }finally{
      busy=false
      if(!closed){
        clearTimeout(indicator);progress.hidden=true;update();schedule()
      }
    }
 }
 function request(fast=false){
    revision++;full=false;dirty=true;pending=fast
    canvas.dataset.quality='pending'
    clearTimeout(resume)
    if(fast)resume=setTimeout(()=>{if(!closed)request(false)},167)
    update();schedule()
 }
 function go(id,zoom=true){
    const item=subject(id)
    s.select=item.id
    if(!s.select)s.isolate=false
    if(zoom){
      s.zoom=s.scale=item.k
      s.center=item.center
      s.photo=id?photoUV(item.center):[.5,.5]
    }
    request()
 }
 function shift(dx,dy,start,fast=true){
    const W=box.clientWidth,H=box.clientHeight
    const cam=cameraFor(frameFor(start,W,H),W,H)
    if(flat(start)){
      const [a,b]=sourceLens.size
      s.photo=limit([start.photo[0]-dx/(a*cam.scale),start.photo[1]-dy/(b*cam.scale)],[0,0],[1,1])
    }else{
      const center=plus(plus(start.center,cam.r,-dx/cam.scale),cam.u,-dy/cam.scale)
      s.center=limit(center,[-2,1.4,-1],[2,4.2,1.5])
    }
    request(fast)
 }
 function zoomAt(factor,dx=0,dy=0,start=saveState(),tx=0,ty=0){
    const prop=flat(start)?'scale':'zoom',old=start[prop]
    s[prop]=bound(old*factor,prop==='scale'?1:.68,18)
    const delta=s[prop]/old-1
    const step={...start,[prop]:s[prop]}
    shift(tx-delta*dx,ty-delta*dy,step)
 }
 function rotate(dx,dy,start,fast=true){
    s.turn=wrapped(start.turn+dx);s.tilt=bound(start.tilt+dy,-83,83)
    request(fast)
 }
 function goHome(){
    const finish=s.mode
    mode='turn'
    Object.assign(s,reset(),{mode:finish})
    request()
 }
 function enlarge(value){
    large=value
    root.classList.toggle('mt-enlarge',large)
    btn('expand').innerHTML=icon(large?'shrink':'full')
    btn('expand').title=large?'Return to study':'Enlarge view'
    canvas.focus({preventScroll:true})
    request()
 }
 async function choose(x,y){
    if(!shown||!full||busy||!engine)return
    const r=canvas.getBoundingClientRect()
    const a=round((x-r.left)*shown.w/r.width-.5),b=round((y-r.top)*shown.h/r.height-.5)
    const start=revision
    let hit
    if(s.mode!=='source'){
      try{hit=await engine.call({type:'pick',x:a,y:b,sequence:shown.sequence,search:6})}catch{}
    }
    if(!hit&&flat(s)){
       const best=ids.map(id=>{
          const [u,v]=screenPoint(shown.frame,subject(id).center)
          return {id,d:hypot(u-a,v-b)}
       }).filter(item=>item.id!==20&&item.id!==21).sort((x,y)=>x.d-y.d)[0]
       if(best.d<shown.frame.scale*148)hit=best
    }
    if(closed||start!==revision)return
    if(hit){go(hit.id);say(labelOf(hit.id),1450)}
    else if(s.select)go(0)
 }
 function gesture(allowTap=false){
    if(!pointers.size){drag=null;return}
    const [a,b=a]=[...pointers.values()],r=canvas.getBoundingClientRect()
    const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5
    drag={start:saveState(),x,y,dx:x-r.left-r.width*.5,dy:y-r.top-r.height*.5,
      len:hypot(a.x-b.x,a.y-b.y),tap:allowTap&&pointers.size===1,move:a.pan}
 }
 canvas.addEventListener('pointerdown',e=>{
    if(e.button>1)return
    e.preventDefault();canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:mode==='pan'||e.shiftKey||e.button===1||flat(s)})
    gesture(true)
 },{signal})
 canvas.addEventListener('pointermove',e=>{
    if(!drag||!pointers.has(e.pointerId))return
    const obj=pointers.get(e.pointerId)
    obj.x=e.clientX;obj.y=e.clientY
    const [a,b=a]=[...pointers.values()]
    const dx=(a.x+b.x)*.5-drag.x,dy=(a.y+b.y)*.5-drag.y
    if(drag.tap&&hypot(dx,dy)<4)return
    drag.tap=false
    if(pointers.size>1){
      zoomAt(hypot(a.x-b.x,a.y-b.y)/max(1,drag.len),drag.dx,drag.dy,drag.start,dx,dy)
    }else if(drag.move)shift(dx,dy,drag.start)
    else rotate(dx*.28,dy*.24,drag.start)
 },{signal})
 function release(e){
   if(!drag||!pointers.has(e.pointerId))return
   const tap=drag.tap&&e.type==='pointerup'
   pointers.delete(e.pointerId)
   gesture()
   if(tap)choose(e.clientX,e.clientY)
   else if(!drag)request()
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release,{signal})
 canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return
    e.preventDefault()
    const r=canvas.getBoundingClientRect()
    zoomAt(Math.exp(bound(-e.deltaY*(e.deltaMode?.051:.00195),-.46,.46)),
       e.clientX-r.left-r.width*.5,e.clientY-r.top-r.height*.5)
 },{passive:false,signal})
 canvas.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return
   const arrow={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
   if(arrow){
      const [a,b]=arrow
      if(e.shiftKey||flat(s)||mode==='pan')shift(-a*39,-b*39,saveState())
      else rotate(a*7,-b*5,saveState())
   }else if(['+','=','-','_'].includes(e.key))zoomAt('+-='.includes(e.key)&&e.key!=='-'?1.42:1/1.42)
   else if(e.key==='Home')goHome()
   else if(e.key==='['||e.key===']')btn(e.key==='['?'prev':'next').click()
   else if(e.key.toLowerCase()==='m')btn('marks').click()
   else return
   e.stopPropagation();e.preventDefault()
 },{signal})
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&large){
     e.stopImmediatePropagation()
     e.preventDefault()
     enlarge(false)
   }
 },{capture:true,signal})
 const setSplit=p=>{s.split=bound(round(p),0,100);repaint()}
 const slide=e=>{
   const r=box.getBoundingClientRect()
   setSplit((e.clientX-r.left)*100/r.width)
 }
 handle.onpointerdown=e=>{e.preventDefault();handle.setPointerCapture(e.pointerId);wipe.focus({preventScroll:true});slide(e)}
 handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId))slide(e)}
 wipe.oninput=()=>setSplit(+wipe.value)
 select.onchange=()=>go(+select.value)
 light.oninput=()=>{s.lamp=+light.value;request(true)}
 light.onchange=()=>request()
 function setMode(next){
    if(next===s.mode)return
    if(flat(s)!==['compare','source'].includes(next)){
       if(next==='source'||next==='compare'){
         s.scale=max(1,s.zoom)
         s.photo=s.zoom<=1&&!s.select?[.5,.5]:limit(photoUV(s.center),[0,0],[1,1])
       }else{
         s.zoom=s.scale
         const spot=subject(s.select).center
         const pt=cropPlane(s.photo,spot[2])
         s.center=s.zoom<=1&&!s.select?initial():limit(pt,[-2,1.4,-1],[2,4.2,1.5])
       }
    }
    s.mode=next
    if(next==='source')s.isolate=false
    request()
 }
 function initial(){return reset().center}
 async function copy(){
    const raw=api.url(encodeMetal(s).toString())
    const link=raw?.startsWith('file:')?raw.slice(raw.indexOf('#')):raw
    if(!link)return
    try{
      await navigator.clipboard.writeText(link)
      say(link.startsWith('#')?'View fragment copied. Add it to the address of this file.':'View link copied.')
    }catch{
      const input=document.createElement('textarea')
      input.value=link
      input.setAttribute('aria-label','Copy the address of this view')
      input.style.cssText='display:block;width:100%;padding:8px;font:12px/1.5 monospace'
      $('.mt-nav').after(input);input.focus();input.select()
      input.onblur=()=>input.remove()
    }
 }
 function save(){
    if(!shown||!full)return
    const sheet=fresh(),W=shown.w,H=shown.h
    const ratio=max(1,W/1320)
    sheet.width=W;sheet.height=H+round(100*ratio)
    const ctx=sheet.getContext('2d')
    compose(ctx,raster,shown,s,true)
    ctx.fillStyle='#f8f2e3';ctx.fillRect(0,H,W,sheet.height-H)
    ctx.fillStyle='#1e3333';ctx.font='bold '+round(20*ratio)+'px sans-serif'
    const line=(t,h)=>ctx.fillText(t,round(20*ratio),H+round(h*ratio),W-40*ratio)
    line('Edicule · '+subject(s.select).name+' · '+({source:'Photograph',compare:'Photo (left) / reconstruction (right)',colour:'3D reconstruction',plaster:'Unpainted 3D study'}[s.mode]),30)
    ctx.font=round(15*ratio)+'px sans-serif'
    line('Church of the Holy Sepulchre, Jerusalem · Decorative study · Depth and mounting estimated',58)
    line('Image adapted from Gary Todd, 9 July 2018 · CC0 1.0'+(s.pins?' · Green fitted, gold original':''),82)
    sheet.toBlob(file=>{if(file)store(file,'metalwork-'+s.select+'.png')},'image/png')
 }
 root.addEventListener('click',e=>{
    const button=e.target.closest('[data-mt]')
    if(!button||button.disabled)return
    const k=button.dataset.mt
    if(modes.includes(k)){setMode(k);return}
    if(k==='next'||k==='prev'){
       const list=[0,...ids],at=list.indexOf(s.select)
       go(list[(at+(k==='next'?1:-1)+list.length)%list.length]);return
    }
    if(['panel','light','leaf'].includes(k)){go({panel:7,light:55,leaf:20}[k]);return}
    if(k==='pan'){mode=mode==='pan'?'turn':'pan';update()}
    if(k==='plus'||k==='minus')zoomAt(k==='plus'?1.4:1/1.4)
    if(k==='solo'){s.isolate=!s.isolate;request()}
    if(k==='expand')enlarge(!large)
    if(k==='home')goHome()
    if(k==='marks'){s.pins=!s.pins;repaint()}
    if(k==='save')save()
    if(k==='data')store(new Blob([JSON.stringify(evidence(s),null,2)+'\n'],{type:'application/json'}),'metalwork-'+s.select+'.json')
    if(k==='link')copy()
 },{signal})
 const observer=new ResizeObserver(()=>{
    if(w===box.clientWidth&&h===box.clientHeight)return
    w=box.clientWidth;h=box.clientHeight
    if(w&&h)request()
 })
 observer.observe(box)
 update()
 function load(){
   reader(api.files,signal).then(next=>{
      if(closed){next.close();return}
      engine=next;say('');request()
   }).catch(e=>{
      if(!closed){trouble('The metalwork could not open.',load);console.warn(e)}
   })
 }
 load()
 return ()=>{
   closed=true;control.abort()
   observer.disconnect()
   clearTimeout(resume);clearTimeout(alert);clearTimeout(indicator)
   cancelAnimationFrame(scheduled)
   engine=null
   canvas.width=raster.width=canvas.height=raster.height=1
 }
}
