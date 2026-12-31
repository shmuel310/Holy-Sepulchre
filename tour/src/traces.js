// Two local sections. Values are derived from original, unrounded observations.
// The browser does not re-fit, warp, filter or measure off the display pixels.
import meta from './helena-traces.json'
import {unpack} from './helena.js'
import {scanControls} from './scanControls.js'
import {link,references} from './library.js'
import {icon} from './icons.js'

const {traces:t,sources:{stereo:photo,lidar:laser}}=meta
const comma=n=>n.toLocaleString('en-US'),fixed=n=>n.toFixed(1),mm=n=>Math.round(n)+' mm'
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a))
const views={flight:'Lower stair',shaft:'Northwest shaft'}
const chip=(key,label,sample='')=>'<button type="button" data-tr="'+key+'" aria-pressed="true">'+
  (sample?'<i class="tr-'+sample+'"></i>':'')+label+'</button>'
const statRow=(label,q)=>'<tr><th scope="row">'+label+'</th><td>'+comma(q.n)+'</td><td>'+fixed(q.p50)+'</td><td>'+fixed(q.p95)+'</td></tr>'
const stats=(name,rows)=>'<table class="tr-table"><caption>'+name+'</caption><thead><tr><th scope="col">Source</th><th scope="col">Points</th><th scope="col">Median</th><th scope="col">95th</th></tr></thead><tbody>'+
 rows.map(item=>statRow(...item)).join('')+'</tbody></table>'
const credit=key=>link(references[key][1],references[key][3])
const alt={
 flight:'Side view looking north. The photographic record descends to the right in 22 steps. The lower laser trace overlaps the first three, while the higher trace begins its descent almost one metre farther to the right. Both end before the foot of the stair.',
 shaft:'Plan with north up. The photographs trace one circular column. Part of the laser record follows its southern edge. A second arc lies to the northeast. Dotted circles show the two fitted traces.'
}
function fitNotes(){
 const {fit,check}=meta.bands
 const parts=laser.parts
 return `<details class="hl-notes">
 <summary>How the column was checked</summary>
 <p>The north section in the St Helena scans crosses two columns, the floor, walls and vaults. Only ${comma(parts.west[1].n)} of its ${comma(laser.columns[1].n)} iPad points lie in the northwest shaft window. At this shaft the median went from ${fixed(parts.west[0].p50)} to ${fixed(parts.west[1].p50)} mm. At the northeast shaft it went from ${fixed(parts.east[0].p50)} to ${fixed(parts.east[1].p50)} mm. Each window extends 710 mm either side of its axis along the section and from 0.82 to 2.48 m above the mosaic.</p>
 <p>The plan above uses a different window, 1.26 m square around the northwest support. We fitted a circle, then two circles with a common radius, to points ${fit[0]}–${fit[1]} m above the floor. The dashed lines are the two mobile fits. Their radius is about ${mm(laser.pair.radius)}. A single circle through the photographic points has a radius near ${mm(photo.circle.radius)}. The solid outline cuts through the model at ${meta.views.shaft.at} m.</p>
 <p>We applied both fits without moving them to points ${check[0]}–${check[1].toFixed(2)} m above the floor. The numbers below give the absolute radial difference in millimetres to the nearest circle. We used this lower band only to check the circle fits. The chapel registration and earlier modelling used these same records.</p>
 ${stats('Lower band · difference from fitted circles (mm)',[['iPad · one',laser.circle.check],['iPad · two',laser.pair.check],['Photo · one',photo.circle.check],['Photo · two',photo.pair.check]])}
 <p>Two circles have more freedom, so they can also fit noise or a slight taper. Reducing the error alone does not prove scan drift. Partial arcs make the inferred centres sensitive to the fitting method. The centres in the photographic fit are only ${mm(photo.pair.separation)} apart.</p></details>`
}
function flightNotes(){
 const range=t.sensitivity.filter(s=>s.major.length===2)
 return `<details class="hl-notes"><summary>How the stair traces were separated</summary>
 <p>The drawing includes every point within 352 mm of the vertical section at Z = 4.512 m. We connected mobile points no farther apart than 60 mm in three dimensions. The two large groups each contain more than 10,000 points. We kept the other ${t.other.n} points in the totals. No model surface was used to separate the groups.</p>
 <p>We tested connection distances from ${mm(range[0].radius)} to ${mm(range[range.length-1].radius)}. Two groups persisted at these tested distances. At 90 mm they joined. The colours describe connected points, not the order of recording. The file supplies no trajectory to establish a cause.</p>
 <p>Near the landing, from X = −0.52 to +0.63 m, the median heights of the two traces are ${fixed(t.a.landing)} and ${fixed(t.b.landing)} mm above the chapel reference plane. We located abrupt drops in the smoothed height profile in 4 mm increments. The first three drops fall at ${t.a.edges.map(mm).join(', ')} in A and ${t.b.edges.slice(0,3).map(mm).join(', ')} in B, measured east from the chapel origin.</p>
 <p>The white line follows the top of the model at the centre of the section, sampled every millimetre along the stair. The marker at each first drop shows the measured position along the stair. Neither record measures the absolute height of this floor in the main church. The section ends before the altar.</p>
 </details>`
}
export function tracePage(){
 return `<div class="modal-scroll hl-body tr-body">
 <div class="hl-studio">
 <div class="hl-panel">
  <div class="hl-pair" aria-label="Compare a feature" role="group">${Object.entries(views).map(([id,title])=>chip(id,title)).join('')}</div>
  <div class="hl-view tr-view">
   <canvas tabindex="0" aria-describedby="tr-hint tr-alt"></canvas>
   <span role="status" class="hl-message">Loading the two sections…</span>
   <div class="hl-top"><span class="tr-title"></span><span class="tr-axis"></span></div>
   <div class="hl-tools">${[['plus','Zoom in'],['minus','Zoom out'],['reset','Reset view']].map(([ic,name])=>'<button data-tr="'+ic+'" title="'+name+'" aria-label="'+name+'">'+icon(ic)+'</button>').join('')}</div>
   <div class="hl-bar"><span></span></div>
   <output class="hl-probe" hidden aria-live="polite"></output>
  </div>
  <div class="tr-controls" role="group" aria-label="Visible layers">
    ${chip('photo','Photo','photo')}${chip('a','iPad A','a')}${chip('b','iPad B','b')}${chip('outline','Model','outline')}
  </div>
  <p id="tr-hint" class="hl-hint">Drag to pan. Pinch or scroll to zoom. Select a point to inspect it.</p>
  <p id="tr-alt" class="tr-offscreen"></p>
 </div>
 <div class="hl-side">
  <div class="hl-copy" aria-live="polite"></div>
  <div class="tr-focus" role="group" aria-label="Choose a close view"></div>
  <div class="tr-values"></div>
  <div class="study-links">
    <button data-go="helena">${icon('cloud')} All St Helena scans ${icon('next')}</button>
    <button class="tr-enter" data-visit="grotto-stair">${icon('walk')} Visit in 3D ${icon('next')}</button>
  </div>
  <button class="hl-load tr-reload" data-tr="retry" hidden>Retry loading the sections</button>
 </div>
 </div>
 <div class="tr-explain"></div>
 <details class="hl-notes"><summary>Controls, distances and limitations</summary>
 <p>Use the layer buttons to isolate the photographic record, either mobile trace or the model. Muted pink points on the stair lie outside the two large mobile groups. The table always includes all original points. Its distances are in millimetres from each point to the nearest triangle in the current chapel model, including furnishings. The 95th percentile is the distance within which 95% of points lie.</p>
 <p>The points share the same floor and shaft alignment as the St Helena scans. We enlarged the photographic reconstruction by about 2.7% during alignment. We kept the mobile scan at its original scale. We used both records to model the chapel. There are no independent survey checkpoints here.</p>
 <p>With the drawing focused, use the arrow keys to pan, + or − to zoom and Home to reset. Press Enter to inspect a point near the centre. Its displayed position and distance are rounded to millimetres. Zoom and layer visibility leave the numbers in the table unchanged.</p>
 </details>
 <p class="hl-credit">Point clouds by Moshe Caine · ${link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')} · ${credit('photostudy')} and ${credit('helenastudy')}. Aligned, sectioned, classified by geometry and rounded for display.</p>
 </div>`
}
function summary(key){
 if(key==='flight')return {
  label:'Looking north',title:'Where does the stair begin?',
  body:'The iPad shows two landings, one '+mm(t.b.landing-t.a.landing)+' above the other. The first drop in B is '+mm(t.b.edges[0]-t.a.edges[0])+' farther east. The photographs follow the lower trace and continue to the foot of the stair.',
  table:stats('Distance to model · mm',[['Photo',photo.flight[1]],['iPad · all',laser.flight[1]],['A · lower',t.a],['B · upper',t.b],['Other',t.other]]),
  note:flightNotes(),visit:'grotto-stair',axis:'East →',caption:'22 steps · side view',choices:[['all','Whole stair'],['top','First steps'],['last','Foot of stair']]
 }
 return {
  label:'Looking down',title:'One shaft, two arcs',
  body:'The photographic points describe a single shaft. The two dashed circles follow arcs in the iPad record. Their centres are about '+mm(laser.pair.separation)+' apart. Compare the same circles lower down the shaft to see where the points still agree.',
  table:stats('Distance to model · mm',[['Photo',photo.shaft[1]],['iPad · all',laser.shaft[1]]]),
  note:fitNotes(),visit:'saint-helena',axis:'↑ North',caption:'Shaft · plan',choices:[['all','Full band'],['fit','Upper fit'],['check','Lower check']]
 }
}
async function fetchTraces(){
 const raw=await unpack(meta.packet)
 if(raw.byteLength<4||new DataView(raw).getUint32(0)!==0x54524335)throw Error('Unexpected section format')
 let start=4
 const read=count=>{
  const result=new Int16Array(raw,start,count)
  start+=count*2
  return result
 }
 const sets={}
 for(const [id,s] of Object.entries(meta.views)){
  const layers=s.counts.map(n=>Array.from({length:6},()=>{
   const lane=read(n)
   for(let i=1;i<n;i++)lane[i]+=lane[i-1]
   return lane
  }))
  sets[id]={layers,cuts:read(4*s.cuts)}
 }
 if(start!==raw.byteLength)throw Error('Unexpected section size')
 return sets
}
const colors=['#ffe2a6','#75d8ee','#fa8868','#d69fb0']
const layers=['photo','a','b','other']
export function prepareTraces(root,which='flight'){
 const $=s=>root.querySelector(s)
 const canvas=$('.tr-view canvas'),ctx=canvas.getContext('2d',{alpha:false})
 const info=$('.hl-message'),probe=$('.hl-probe'),retry=$('.tr-reload')
 let key=which,mode='all',data=null,closed=false,pending=0
 let width=0,height=0,scale=1,frame,cx=0,cy=0,zoom=1,span=1,view
 let cache=[],chosen=null
 const visible={photo:true,a:true,b:true,outline:true}
 const on=(type)=>type===3?visible.a||visible.b:visible[layers[type]]
 function update(){
  if(!pending&&!closed)pending=requestAnimationFrame(draw)
 }
 function grid(){
  const line=(x,y,X,Y)=>{
    ctx.moveTo(x,y);ctx.lineTo(X,Y)
  }
  const step=[10,20,50,100,200,500,1000,2000,5000,10000].find(n=>n*scale>=57)||10000
  const [l,b]=world(0,0),[r,u]=world(width,height)
  ctx.beginPath()
  for(let t=Math.ceil(l/step)*step;t<r;t+=step)line(px(t),0,px(t),height)
  for(let t=Math.ceil(Math.min(b,u)/step)*step;t<Math.max(b,u);t+=step)line(0,py(t),width,py(t))
  ctx.strokeStyle='#9facbb22';ctx.lineWidth=.8;ctx.stroke()
  if(key==='flight'){
   ctx.beginPath();line(px(-654),py(0),px(10592),py(0))
   ctx.strokeStyle='#ccd7de6e';ctx.setLineDash([4,5]);ctx.stroke();ctx.setLineDash([])
  }
  const size=([5,10,20,50,100,200,500,1000,2000,5000,10000].filter(n=>n*scale<=Math.min(100,width*.29)).pop()||5)
  $('.hl-bar').style.width=size*scale+'px'
  $('.hl-bar span').textContent=size>=1000?(size/1000)+' m':size>=100?(size/10)+' cm':size+' mm'
 }
 function px(u){return width*.5+(u-cx)*scale}
 function py(v){return height*.5+(v-cy)*scale*view.dir}
 function world(x,y){return [(x-width*.5)/scale+cx,(y-height*.5)*view.dir/scale+cy]}
 function circle(x,z,r,c,letter){
  const u=px(x),v=py(z)
  ctx.save();ctx.strokeStyle=c;ctx.fillStyle=c
  ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(u,v,scale*r,0,2*Math.PI)
  ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([])
  ctx.beginPath();ctx.moveTo(u-5,v);ctx.lineTo(u+5,v);ctx.moveTo(u,v-5);ctx.lineTo(u,v+5);ctx.stroke()
  ctx.font='bold 12px sans-serif'
  if(scale*200>=31)ctx.fillText(letter,u+8,v-6)
  ctx.restore()
 }
 function marks(){
  if(key==='shaft'){
   const {centres,radius}=laser.pair
   if(visible.a)circle(...centres[0],radius,colors[1],'A')
   if(visible.b)circle(...centres[1],radius,colors[2],'B')
   return
  }
  const ax=px(t.a.edges[0]),bx=px(t.b.edges[0])
  const base=Math.max(52,py(t.b.landing)-clamp(440*scale,25,66))
  if(base>height-58)return
  const render=(x,y,s,j)=>{
   if(x<12||x>width-12||!on(j)||py(y)<base+8)return
   ctx.save();ctx.strokeStyle=ctx.fillStyle=colors[j]
   ctx.beginPath();ctx.arc(x,base,9,0,Math.PI*2);ctx.fill()
   ctx.beginPath();ctx.moveTo(x,base+9);ctx.lineTo(x,py(y)-2);ctx.lineWidth=1.2;ctx.stroke()
   ctx.fillStyle='#1f262b';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText(s,x,base+4);ctx.restore()
  }
  if(bx-ax>21){render(ax,t.a.landing,'A',1);render(bx,t.b.landing,'B',2)}
  if(ax>8&&bx<=width-8&&visible.a&&visible.b&&bx-ax>83){
   ctx.save();ctx.fillStyle='#e6e1d6';ctx.font='500 12px sans-serif';ctx.textAlign='center';ctx.fillText(mm(t.b.edges[0]-t.a.edges[0]),(ax+bx)/2,base+4);ctx.restore()
  }
 }
 function draw(){
  pending=0
  if(closed||!view||!ctx)return
  const r=Math.min(2.5,window.devicePixelRatio||1)
  const rect=canvas.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  width=rect.width;height=rect.height
  const W=Math.round(width*r),H=Math.round(height*r)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  ctx.setTransform(W/width,0,0,H/height,0,0)
  ctx.fillStyle='#1d2328';ctx.fillRect(0,0,width,height)
  const room=Math.min(width-28,Math.max(60,height-88))
  scale=zoom*(key==='shaft'?room/span:Math.min((width-25)/span,Math.max(60,height-99)/frame))
  if(!(scale>0))return
  grid()
  if(!data)return
  const {cuts}=data[key]
  if(visible.outline){
    ctx.beginPath()
    for(let i=0;i<cuts.length;i+=4){
     ctx.moveTo(px(cuts[i]),py(cuts[i+1]))
     ctx.lineTo(px(cuts[i+2]),py(cuts[i+3]))
    }
    ctx.lineWidth=key==='shaft'?1.8:1.35
    ctx.strokeStyle='#ffffffa8'
    ctx.stroke()
  }
  const dot=key==='shaft'?clamp(.86*Math.sqrt(scale/.24),.85,2.7):clamp(.82*Math.sqrt(scale/.064),.83,2.8)
  let count=0
  for(let i of [3,2,1,0]){
   if(!on(i))continue
   const points=cache[i],n=points.length
   ctx.fillStyle=colors[i]
   ctx.globalAlpha=key==='shaft'?.74:i===0?.62:.56
   for(let j=0;j<n;j+=5){
    const x=px(points[j]),y=py(points[j+1])
    if(x<0||y<0||x>width||y>height)continue
    ctx.fillRect(x-dot,y-dot,dot*2,dot*2)
    count++
   }
  }
  ctx.globalAlpha=1
  marks()
  canvas.dataset.rendered=key
  canvas.dataset.shown=count
  canvas.dataset.mode=mode
  const noPoints=!count&&!visible.outline
  info.hidden=!noPoints
  if(noPoints)info.textContent='No points in view. Show a layer or reset the view.'
  if(chosen){
    const x=px(chosen.u),y=py(chosen.v)
    probe.hidden=x<0||y<0||x>width||y>height
    const marker=probe.querySelector('i')
    if(marker){marker.style.left=x+'px';marker.style.top=y+'px'}
  }
 }
 function subset(){
  cache=[[],[],[],[]]
  if(!data)return
  const s=meta.views[key],sets=data[key].layers
  for(let j=0;j<2;j++){
   const [X,Y,Z,,D,M]=sets[j],V=s.axis===1?Z:Y
   const band=key==='shaft'?(mode==='fit'?4:mode==='check'?8:0):0
   for(let i=0;i<X.length;i++){
    if(band&&!(M[i]&band))continue
    cache[j?((M[i]&3)||3):0].push(X[i],V[i],Y[i],Z[i],D[i])
   }
  }
 }
 function deselect(){
  chosen=null;probe.hidden=true;probe.textContent=''
 }
 function inspect(x,y){
  if(!data)return
  const r=canvas.getBoundingClientRect()
  x-=r.left;y-=r.top
  let closest=19**2,best
  for(let k=0;k<4;k++){
   if(!on(k))continue
   const v=cache[k]
   for(let i=0;i<v.length;i+=5){
    const u=v[i],a=v[i+1]
    const d=(x-px(u))**2+(y-py(a))**2
    if(d<closest){closest=d;best={u,v:a,y:v[i+2],z:v[i+3],d:v[i+4],k}}
   }
  }
  probe.hidden=false
  chosen=best
  if(best){
   const name=['Photo','iPad A','iPad B','iPad · other'][best.k]
   probe.innerHTML='<i></i><span>'+name+' · '+mm(best.d)+' to model<br>X '+best.u+' &nbsp; Y '+best.y+' &nbsp; Z '+best.z+' mm</span>'
  }else{probe.innerHTML='<span>No point nearby. Zoom in or pan closer.</span>'}
  update()
 }
 function choose(value){
  mode=value
  if(key==='flight'){
    ;[cx,cy,span,frame]=({all:[4969,-1409,11640,4950],top:[1840,-316,4300,1910],last:[8075,-2380,5040,2700]})[mode]
  }else{
    cx=meta.shaftCenter[0]*1000+59;cy=meta.shaftCenter[1]*1000-49
    span=1050;frame=span
  }
  zoom=1
  deselect();subset()
  const text=key==='flight'?'Z = 4.512 m · ±352 mm':mode==='fit'?'Upper · 1.65–2.32 m':mode==='check'?'Lower · 0.82–1.50 m':'Height · 0.82–2.32 m'
  $('.tr-title').textContent=text
  canvas.setAttribute('aria-label',views[key]+' · '+text)
  for(const btn of root.querySelectorAll('[data-tr-focus]'))btn.setAttribute('aria-pressed',btn.dataset.trFocus===mode)
  update()
 }
 function sync(){
  const d=summary(key)
  view={...d,dir:key==='flight'?-1:1}
  $('.hl-copy').innerHTML='<span class="hl-label">'+d.label+'</span><h3>'+d.title+'</h3><p>'+d.body+'</p>'
  $('.tr-values').innerHTML=d.table+'<p>All points in the '+(key==='flight'?'section':'full band')+' · nearest model surface</p>'
  $('.tr-axis').textContent=d.axis
  $('.tr-enter').dataset.visit=d.visit
  $('.tr-explain').innerHTML=d.note
  $('.tr-focus').innerHTML=d.choices.map(([v,t])=>'<button data-tr-focus="'+v+'">'+t+'</button>').join('')
  $('#tr-alt').textContent=alt[key]
  for(const btn of root.querySelectorAll('.tr-body [data-tr][aria-pressed]')){
   const name=btn.dataset.tr
   btn.setAttribute('aria-pressed',name in views?name===key:visible[name])
  }
  choose('all')
 }
 function zoomBy(f,x,y){
  if(!scale)return
  const rect=canvas.getBoundingClientRect()
  const [u,v]=world(x==null?width/2:x-rect.left,y==null?height/2:y-rect.top)
  const before=zoom
  zoom=clamp(zoom*f,.72,23)
  cx+=(u-cx)*(1-before/zoom);cy+=(v-cy)*(1-before/zoom)
  update()
 }
 function pan(x,y){
  cx-=x/scale;cy-=y/scale*view.dir
  if(!chosen)probe.hidden=true
  update()
 }
 function restore(){
  for(const k of Object.keys(visible))visible[k]=true
  for(const btn of root.querySelectorAll('.tr-controls button'))btn.setAttribute('aria-pressed',true)
  choose('all')
 }
 async function load(){
  retry.hidden=true;info.hidden=false;info.textContent='Loading the two sections…'
  try{
   const a=await fetchTraces()
   if(closed)return
   data=a
   subset();update()
  }catch{
   if(closed)return
   info.textContent='Could not load the sections.'
   retry.hidden=false
  }
 }
 const body=$('.tr-body')
 body.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   const id=btn.dataset.tr
   if(btn.dataset.trFocus)return choose(btn.dataset.trFocus)
   if(id in views){
    if(id===key)return
    key=id
    Object.keys(visible).forEach(k=>visible[k]=true)
    sync()
   }else if(id in visible){
    visible[id]=!visible[id];btn.setAttribute('aria-pressed',visible[id])
    deselect();update()
   }else if(id==='plus'||id==='minus')zoomBy(id==='plus'?1.5:1/1.5)
   else if(id==='reset')restore()
   else if(id==='retry')load()
 }
 scanControls(canvas,{pan,spin:pan,magnify:zoomBy,reset:restore,inspect,panFirst:()=>true})
 const observer=new ResizeObserver(update)
 observer.observe(canvas)
 sync()
 if(ctx)load()
 else info.textContent='The drawing needs a browser with canvas support. The tables remain available below.'
 return ()=>{closed=true;observer.disconnect();cancelAnimationFrame(pending);body.onclick=null;data=null;cache=[]}
}

