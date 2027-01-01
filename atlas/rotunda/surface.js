// First-hit surface samples from the full mesh. These are model dimensions.
// The two study point networks remain separate and use their original ruler.
let grid=null,gridRequest=null,generation=0,aim=null
const measuring=()=>v.gauge&&!!grid&&grid.key===v.key
function surfaceState(args,value){
 const s=cfg.surface[value.key]
 value.edges=args.get('edges')==='1'
 value.gauge=args.has('span')
 if(value.gauge){
  value.marks=false;value.pick=null
  const q=args.get('span')
  if(/^\d{1,6}(?:,\d{1,6})?$/.test(q)){
    const indices=q.split(',').map(Number)
    if(indices.every(i=>i<s.count)&&new Set(indices).size===indices.length)value.ends=indices
  }
 }
}
function sampleRay(lens,u,y){
 const [,,eye,R,[f,cx,cy,k]]=lens
 const x=(u-cx)/f,t=(y-cy)/f,d=k*(x*x+t*t)
 let h=1
 for(let iter=0;iter<8;iter++){
   const b=d*h*h
   h-=(h*(1+b)-1)/(1+3*b)
 }
 const ray=[0,1,2].map(j=>R[j]*x*h+R[3+j]*t*h+R[6+j])
 const len=Math.hypot(...ray)
 return ray.map(q=>q/len)
}
const length3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
function sampleAt(g,i){
 if(!g||!Number.isInteger(i)||i<0||i>=g.depth.length||!g.depth[i])return null
 const {lens,w,h,depth}=g,[W,H,eye]=lens
 const x=i%w,y=Math.floor(i/w),u=(x+.5)*W/w,t=(y+.5)*H/h
 const dir=sampleRay(lens,u,t),range=depth[i]/1000
 const pos=dir.map((b,j)=>eye[j]+range*b)
 // One sample spacing at the measured range on a front-facing plane.
 const pitch=range*Math.max(length3(dir,sampleRay(lens,u+W/w,t)),length3(dir,sampleRay(lens,u,t+H/h)))
 let span=0,drift=0,border=false
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
  const j=i+a*w+b
  if(y+a<0||y+a>=h||x+b<0||x+b>=w||!depth[j]){border=true;continue}
  span=Math.max(span,Math.abs(depth[j]-depth[i])/1000)
  const ray=sampleRay(lens,u+b*W/w,t+a*H/h)
  drift=Math.max(drift,length3(pos,ray.map((k,c)=>eye[c]+depth[j]*k/1000)))
 }
 const edge=border||span>Math.max(.085,3.25*pitch)
 return {i,u,t,pos,range,pitch,drift,edge}
}
function decodeSurface(key,raw){
 const data=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 const w=data.getUint16(8,true),h=data.getUint16(10,true),n=w*h
 const {camera:lens,count}=cfg.surface[key],[W,H]=lens
 if(data.getUint32(0)!==0x53485331||data.getUint16(4,true)!==W||data.getUint16(6,true)!==H||
  w!==Math.ceil(W/2)||h!==Math.ceil(H/2)||n!==count||raw.length!==12+2*n+W*H)throw Error('Depth grid mismatch')
 const depth=new Uint16Array(n)
 for(let j=0;j<h;j++){
  let row=0
  for(let x=0;x<w;x++){
   const i=j*w+x
   const z=raw[12+i]+(raw[12+n+i]<<8)
   row+=(z>>>1)^-(z&1)
   depth[i]=row+(j?depth[i-w]:0)
  }
 }
 return {key,lens,w,h,depth,ink:raw.subarray(12+2*n)}
}
async function fetchSurface(key){
 const name=cfg.surface[key].file
 let bytes
 if(cfg.standalone){
  const content=id('image-'+name).textContent.trim()
  bytes=Uint8Array.from(atob(content),c=>c.charCodeAt(0))
 }else{
  const result=await fetch('rotunda/'+name)
  if(!result.ok)throw Error('Surface request failed')
  bytes=new Uint8Array(await result.arrayBuffer())
 }
 const stream=new ReadableStream({start(c){c.enqueue(bytes);c.close()}})
 return decodeSurface(key,new Uint8Array(await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))
}
function drawOutlines(){
 const canvas=id('contours')
 if(!v.edges||grid?.key!==v.key){canvas.hidden=true;return}
 if(canvas.dataset.key!==v.key){
  const [w,h]=grid.lens
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d')
  const img=c.createImageData(w,h),d=img.data,b=grid.ink
  // Thin dark keylines keep the projection legible over the pale plaster.
  for(let j=0;j<b.length;j++){
   const p=4*j
   if(b[j]){
    d[p]=65;d[p+1]=255;d[p+2]=222;d[p+3]=b[j]===255?249:b[j]===156?212:136
   }else{
    const a=Math.max(b[j+1]||0,b[j-1]||0,b[j+w]||0,b[j-w]||0)
    if(a){d[p]=2;d[p+1]=26;d[p+2]=31;d[p+3]=Math.round(a*.66)}
   }
  }
  c.putImageData(img,0,0)
  canvas.dataset.key=v.key
 }
 canvas.hidden=false
}
function showSurfaceStatus(text){
 const el=id('surfaceHelp')
 el.hidden=!text;el.textContent=text
}
async function ensureSurface(){
 const serial=++generation
 if(grid?.key!==v.key){grid=null;aim=null}
 id('gauge').setAttribute('aria-pressed',String(v.gauge))
 id('edges').setAttribute('aria-pressed',String(v.edges))
 stage.classList.toggle('measuring',v.gauge)
 id('reading').hidden=!v.gauge
 if(!v.gauge)stage.removeAttribute('aria-description')
 showSurfaceStatus('')
 drawOutlines()
 if(!v.gauge&&!v.edges){paint();return}
 if(!grid){
   if(gridRequest?.key!==v.key)gridRequest={key:v.key,promise:fetchSurface(v.key)}
   showSurfaceStatus('Opening model surfaces…')
   id('reading').hidden=true
   const req=gridRequest
   try{
    const item=await req.promise
    if(generation!==serial||item.key!==v.key)return
    grid=item;gridRequest=null
    v.ends=v.ends.filter(k=>grid.depth[k])
   }catch{
    if(serial!==generation)return
    gridRequest=null
    showSurfaceStatus('The model layer did not load. ')
    const retry=document.createElement('button')
    retry.textContent='Retry';retry.onclick=ensureSurface;id('surfaceHelp').append(retry)
    return
   }
 }
 showSurfaceStatus('')
 drawOutlines()
 showReading()
 paint()
}
const metric=v=>v.toFixed(2)+' m'
function measureData(){
 const readings=measuring()?v.ends.map(i=>sampleAt(grid,i)).filter(Boolean):[]
 const [a,b]=readings
 if(b){
  const delta=b.pos.map((q,i)=>q-a.pos[i])
  const total=Math.hypot(...delta)
  return {readings,total,delta,level:Math.hypot(delta[0],delta[2]),angle:Math.atan2(delta[1],Math.hypot(delta[0],delta[2]))*180/Math.PI}
 }
 return {readings}
}
function showReading(){
 id('reading').hidden=!measuring()
 if(!measuring())return
 const {readings,total,delta,level}=measureData()
 const [a,b]=readings
 const risky=readings.some(p=>p.edge)
 const summary=b?'Model span · '+metric(total):a?'A · '+metric(a.range)+' from camera':'Model ruler'
 id('gaugeResult').textContent=summary
 id('gaugeClear').disabled=id('gaugeUndo').disabled=!a
 const desc=b?'Horizontal '+metric(level)+' · Rise '+(delta[1]>=0?'+':'−')+metric(Math.abs(delta[1]))+'. ':
  a?'Choose point B. ':'Choose two points. '
 id('gaugeNote').textContent=desc+(risky?'Depth changes sharply nearby. Check the selected surfaces.':
  b?'Straight line between model surfaces.':'The ruler uses the full model, even over the photograph.')
 id('gaugeNote').classList.toggle('risk',risky)
 stage.setAttribute('aria-description',summary+'. '+id('gaugeNote').textContent)
}
function surfaceControl(){
 if(!v.gauge){aim=null;stage.removeAttribute('aria-description')}
 else if(v.marks){v.marks=false;v.pick=null;renderPanel()}
 ensureSurface()
 write()
}
function nearestCell(x,y){
 if(!measuring()||!frame)return null
 const {left,top,dx,dy}=frame,{w,h}=grid
 const a=Math.floor((x-left)*w/dx),b=Math.floor((y-top)*h/dy)
 if(a<0||b<0||a>=w||b>=h)return null
 return b*w+a
}
function addCell(i){
 if(i===null||!measuring())return
 if(v.ends.length>=2){note('Undo a point or clear the ruler to start again.');return}
 if(!grid.depth[i]||v.ends.includes(i)){note('Select a different model point.');return}
 v.ends.push(i);aim=null
 showReading();paint();write()
}
function removeCell(all=false){
 if(all)v.ends=[];else v.ends.pop()
 aim=null
 showReading();paint();write()
}
function keyboardSurface(e){
 if(!measuring()||e.shiftKey||!loaded)return false
 if(e.key==='Backspace'){removeCell();return true}
 if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Enter',' '].includes(e.key))return false
 const {w,h}=grid
 const i=aim??nearestCell(frame.W/2,frame.H/2)
 if(e.key==='Enter'||e.key===' '){addCell(i);return true}
 const x=clamp(i%w+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),0,w-1)
 const y=clamp(Math.floor(i/w)+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,h-1)
 aim=y*w+x
 const q=sampleAt(grid,aim),[a,b]=px(q.u,q.t)
 if(a<12||b<12||a>frame.W-12||b>frame.H-12){
   v.x=q.u/grid.lens[0];v.y=q.t/grid.lens[1];imageFit()
 }
 paint()
 note('Model sample '+(x+1)+', '+(y+1)+'. '+metric(q.range)+' from the camera.'+(q.edge?' Near an edge.':''))
 return true
}
function paintRuler(){
 if(!measuring())return
 const {readings,total}=measureData()
 const places=readings.map(q=>px(q.u,q.t))
 const [a,b]=places
 for(const [x,y]of places){
  if(y<68&&x<118)id('mount').classList.add('overBefore')
  if(y<68&&x>frame.W-147)id('mount').classList.add('overAfter')
  if(Math.hypot(x-frame.cut,y-frame.H/2)<50)id('mount').classList.add('overHandle')
 }
 const border='#0b201d',paper='#fffefa',tint='#ffe184'
 ctx.save()
 ctx.lineCap='round';ctx.lineJoin='round'
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold 12px DM, sans-serif'
 if(b){
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b)
  ctx.strokeStyle=border;ctx.lineWidth=4.8;ctx.stroke()
  ctx.strokeStyle=tint;ctx.lineWidth=2.15;ctx.stroke()
  const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
  const word=metric(total),w=ctx.measureText(word).width+20
  if(x>0&&x<frame.W&&y>0&&y<frame.H){
   const tx=clamp(x,5+w/2,frame.W-w/2-5)
   const ty=clamp(y>44?y-26:y+27,16,frame.H-16)
   ctx.fillStyle=border;ctx.beginPath();ctx.roundRect(tx-w/2,ty-12,w,24,6);ctx.fill()
   ctx.fillStyle=paper;ctx.fillText(word,tx,ty+1)
  }
 }
 for(const [j,[x,y]]of places.entries()){
   const col=readings[j].edge?'#ff9f79':tint
   ctx.beginPath();ctx.arc(x,y,5.2,0,2*Math.PI);ctx.lineWidth=2.8;ctx.strokeStyle=border;ctx.stroke()
   ctx.fillStyle=col;ctx.fill()
   const u=x+(x<frame.W*.5?16:-16),t=y+(y<26?17:-17)
   ctx.beginPath();ctx.arc(u,t,10.5,0,Math.PI*2);ctx.fillStyle=border;ctx.fill()
   ctx.strokeStyle=col;ctx.lineWidth=1;ctx.stroke()
   ctx.fillStyle=paper;ctx.fillText(j?'B':'A',u,t+.8)
 }
 if(aim!==null&&places.length<2){
  const q=sampleAt(grid,aim)
  const [x,y]=px(q.u,q.t)
  ctx.beginPath()
  for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]]){
   ctx.moveTo(x+a*4,y+b*4);ctx.lineTo(x+a*13,y+b*13)
  }
  ctx.moveTo(x+1,y);ctx.arc(x,y,1,0,Math.PI*2)
  ctx.strokeStyle=border;ctx.lineWidth=4;ctx.stroke()
  ctx.strokeStyle=paper;ctx.lineWidth=2;ctx.stroke()
 }
 ctx.restore()
}
function inspectSpan(){
 if(!measuring())return
 const {readings,total,delta,level,angle}=measureData()
 let html='<div class="guide"><div class="eyebrow">Full model · '+esc(descriptions[v.key][0])+'</div>'
 if(delta)html+='<h3>'+metric(total)+' in a straight line</h3><p>Horizontal distance '+metric(level)+
  ' · Vertical difference '+metric(delta[1])+' · Inclination '+angle.toFixed(1)+'°</p>'
 if(readings.length){
  html+='<table><thead><tr><th scope="col">Model</th>'+readings.map((_,j)=>'<th scope="col">Point '+(j?'B':'A')+'</th>').join('')+'</tr></thead><tbody>'
  const row=(title,fn)=>'<tr><th scope="row">'+title+'</th>'+readings.map(q=>'<td>'+fn(q)+'</td>').join('')+'</tr>'
  html+=['X','Y, up','Z'].map((label,j)=>row(label,q=>metric(q.pos[j]))).join('')
  html+=row('Camera range',q=>metric(q.range))+row('Sample spacing',q=>dist(q.pitch))+row('Nearby spread',q=>metric(q.drift))+
   row('At a depth edge',q=>q.edge?'Check':'No warning')+'</tbody></table>'
 }
 html+='<p>These distances belong to the reconstruction. Each mark snaps to a ray through the full model. A photograph or a ThreeRT rendering can show a different surface here.</p>'+
  '<p>Each grid step spans about two image pixels. Sample spacing is estimated on a plane facing the camera. Nearby spread is the largest 3D distance to any of the eight neighbouring hits. A large spread can signal a ledge, a gap or an oblique surface. It is not a confidence interval.</p>'+
  '<p>Use the arrow keys to move a crosshair one sample at a time. Enter sets a point. Backspace removes it. Use the slider to compare the same location over the photograph.</p>'
 if(readings.length)html+='<button id="spanCsv" class="primary">Save model points as CSV</button>'
 modal('Model measurement',html+'</div>')
 if(readings.length)bind('spanCsv',()=>{
   const text=['camera,endpoint,grid_index,u_px,v_px,model_x_m,model_y_m,model_z_m,range_m,spacing_m,nearby_spread_m,edge,span_m,plan_m,rise_m',
    ...readings.map((q,j)=>[v.key,j?'B':'A',q.i,...[q.u,q.t,...q.pos,q.range,q.pitch,q.drift].map(a=>a.toFixed(4)),+q.edge,...(delta?[total,level,delta[1]].map(d=>d.toFixed(4)):['','',''])].join(','))].join('\r\n')+'\r\n'
   const link=document.createElement('a')
   const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}))
   link.href=url;link.download='rotunda-'+v.key+'-model.csv'
   document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
 })
}
function bindSurface(){
 bind('gauge',()=>{
  v.gauge=!v.gauge
  if(!v.gauge)v.ends=[]
  surfaceControl()
 })
 bind('edges',()=>{v.edges=!v.edges;surfaceControl()})
 bind('gaugeClear',()=>removeCell(true))
 bind('gaugeUndo',()=>removeCell())
 bind('gaugeInfo',inspectSpan)
 stage.addEventListener('pointerleave',()=>{if(aim!==null&&measuring()&&document.activeElement!==stage){aim=null;paint()}})
}
