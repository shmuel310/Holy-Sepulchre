// Explore the sparse observations in the two independently aligned chapels.
import {icon} from './icons.js'
import {photos,link} from './library.js'
import {resource} from './engine.js'
import {readRoom,saveRoom} from './roomData.js'
import {mountPlot} from './roomPlot.js'

const n=v=>v.toLocaleString('en-US')
const tab=(key,label,ico='')=>`<button type="button" data-projection="${key}" aria-pressed="false">${ico?icon(ico):''}${label}</button>`
const control=(id,title,ico,txt='')=>`<button data-lens="${id}" title="${title}" aria-label="${title}">${icon(ico)}${txt}</button>`
export const networkPage=()=>`
<div class="modal-scroll survey-rooms">
 <div class="camera-work">
  <div class="camera-main">
   <div class="camera-toolbar">
    <label><span>Room</span><select aria-label="Select chapel">
     <option value="john">St John</option><option value="james">St James</option>
    </select>${icon('down')}</label>
    <div class="survey-tabs" role="group" aria-label="Projection">
     ${tab('orbit','3D','orbit')}${tab('plan','Plan','map')}${tab('pair','Photo','photo')}
    </div>
   </div>
   <div class="camera-stage">
    <canvas tabindex="0" aria-label="3D point cloud" aria-describedby="view-tip point-info"></canvas>
    <div class="camera-status" role="status"><span>Reading camera locations…</span><button hidden type="button">Try again</button></div>
    <p class="camera-note" aria-hidden="true"></p>
    <button data-lens="fit" hidden type="button" title="Fit all visible points (F)">Fit points</button>
    <div class="camera-tools">
      ${control('minus','Zoom out','minus')}${control('plus','Zoom in','plus')}${control('reset','Reset view','reset')}
    </div>
   </div>
   <div class="camera-count" aria-live="polite"><strong></strong><span></span></div>
   <div class="camera-flags">
    <label><input type="checkbox" id="net-show" checked> Cameras</label>
    <label><input type="checkbox" id="net-this"> This photo only</label>
    <label><input type="checkbox" id="net-all"> Outside room</label>
    <label hidden><input type="checkbox" id="net-dots" checked> Matched points</label>
    <label class="camera-turn"><input type="checkbox" id="net-spin"> Rotate</label>
   </div>
   <p id="view-tip"></p>
  </div>
  <div class="camera-aside">
    <div class="camera-source">
      <div class="camera-step"><span>Source photograph</span><b></b>
       ${control('prev','Previous camera','prev')}${control('next','Next camera','next')}
      </div>
      <label><select aria-label="Select a source photograph"></select>${icon('down')}</label>
      <button class="camera-photo" aria-label="Open source photograph" type="button"><img alt=""><span>${icon('expand')}</span></button>
      <div class="camera-rights"></div>
    </div>
    <div class="camera-stats">
      <h3></h3>
      <p id="point-info" aria-live="polite"></p>
      <dl></dl>
      <div class="study-links">
        <button data-go="match-room">${icon('compare')}Compare with model${icon('next')}</button>
        <button class="camera-entry">${icon('walk')}Visit in 3D${icon('next')}</button>
        <button id="save-room" type="button">${icon('save')}Save 3D points<span>PLY</span></button>
      </div>
    </div>
  </div>
 </div>
 <details class="camera-guide">
  <summary>How we reconstructed the two rooms</summary>
  <div></div>
 </details>
</div>`
const faq=part=>`
<p>We aligned 17 photographs of St John and 25 of St James in separate groups. A point marks a detail seen by at least two cameras. Most fall on patterned surfaces such as the carved screens. Blank walls, shadows, people and reflections can hide features or create false matches. No depth is filled into the gaps.</p>
<p>Each wire pyramid represents a camera and its approximate field of view. The floor outline is a reference rectangle from figure 93 in ${link('Vincent and Abel, 1914','https://archive.org/details/p1jrusalemrecher02vinc/page/n187/mode/1up')}. The metric scale depends on the dimensions adopted for each room. The pale verticals rise from the corners of that rectangle. Their ends do not mark measured ceiling heights.</p>
<p>The selected photograph contributes the highlighted points. Switch to Photo to inspect the image positions. Repeated detections by the same camera count once in this view. We use all recorded detections to calculate the average pixel difference for each point and then take the mean across points. That result describes how well the points project back into these images. It cannot establish a physical tolerance.</p>
<p>${part} Select Outside room to include points beyond the box. Use Fit points to see how far some of these matches fall from the room. Reset returns to the room. These may represent a false match, a reflection or something seen through an opening. The PLY always includes all points. Its coordinates are in church metres, with Y up and Z towards the south. The file includes the source credits and a flag for points inside the box.</p>
<p>With the diagram in focus, use the arrow keys to rotate or pan and Shift with the arrows to pan in 3D. Press F to fit the visible set or Home to reset. Use Page Up and Page Down to step between visible points. In Photo, press Enter to find the selected feature in 3D. Point numbers start at 1 and follow the row order of the downloaded PLY.</p>
<p>The two groups share no physical survey control. Each view of the Forty Martyrs uses a separate camera estimate. There was too little overlapping coverage there to reconstruct a third set of points.</p>
<p>Derived from photographs on Wikimedia Commons. See each selected image for authorship and terms. The two sets of points are shared under ${link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')}.</p>
<button type="button" data-go="drawing-parvis" class="inline-action">See figure 93 ${icon('arrow')}</button>`
const entry={john:'saint-john',james:'saint-james'}
const limit=(k,a,b)=>Math.max(a,Math.min(k,b))
export function prepareNetwork(modal,state){
 const $=s=>modal.querySelector(s),all=s=>Array.from(modal.querySelectorAll(s))
 const box=$('.survey-rooms'),stage=$('.camera-stage'),status=$('.camera-status'),canvas=$('canvas')
 const room=$('.camera-toolbar select'),cams=$('.camera-source select'),match=$('[data-go="match-room"]')
 const fig=$('.camera-photo'),picture=$('.camera-photo img'),rights=$('.camera-rights'),count=$('.camera-count')
 const guide=$('.camera-guide'),notice=$('#point-info')
 const show=$('#net-show'),here=$('#net-this'),allPts=$('#net-all'),dots=$('#net-dots'),spin=$('#net-spin')
 const flags=[show,here,allPts,dots,spin]
 const dir=$('.camera-note'),tip=$('#view-tip')
 let data,active,plot,version=0,generation=0,closed=false
 let chosen=-1
 let mode=state.mode||'orbit'
 const btn=k=>$('[data-lens="'+k+'"]')
 room.value=state.room||'john'
 show.checked=state.show!==false;here.checked=!!state.here;allPts.checked=!!state.outside;dots.checked=state.dots!==false
 guide.open=!!state.guide
 function stop(){spin.checked=false;plot?.turn(false)}
 function busy(message,error=false){
  status.hidden=!message
  status.querySelector('span').textContent=message
  status.querySelector('button').hidden=!error
  status.querySelector('button').disabled=!error
 }
 function note(id){
  chosen=id
  const p=data.points[id]
  notice.textContent=p?`Point ${n(id+1)} · ${p.hits} cameras · ${p.error.toFixed(2)} px mean difference${p.inRoom?'':' · outside room'}`:mode==='pair'?'The circles mark matched features in the original image.':'The gold points appear in this photograph. The others come from neighbouring views.'
  plot?.pick(id)
 }
 function update(){
  if(!data||!active)return
  const aligned=mode==='pair'
  const outside=allPts.checked
  const linked=active.observations.filter(q=>outside||data.points[q.id].inRoom).length
  const total=outside?data.n:data.active
  const isolate=here.checked||aligned
  let summary=isolate?n(linked)+' matched points':n(total)+' points'
  if(aligned&&!dots.checked)summary='Original photograph'
  count.firstElementChild.textContent=summary
  count.lastElementChild.textContent=aligned?'Camera '+(active.slot+1)+' / '+data.cameras.length:
   !isolate?n(linked)+' in this photo':n(total)+' in room study'
  dir.textContent=aligned?'':outside?n(data.n-data.active)+' outside the room box':mode==='plan'?'Plan · east to the right':'3D · floor grid in metres'
  dir.hidden=aligned
  btn('fit').hidden=aligned||!outside
  box.dataset.mode=mode
  for(const e of all('[data-projection]'))e.setAttribute('aria-pressed',String(e.dataset.projection===mode))
  for(const el of flags)el.closest('label').hidden=el===dots?!aligned:el===spin?mode!=='orbit':aligned
  canvas.setAttribute('aria-label',aligned?'Matched points on '+photos[active.asset].title:(mode==='plan'?'Plan of ':'3D points in ')+room.selectedOptions[0].textContent)
  tip.textContent=aligned?(dots.checked?'Select a circle to see its 3D position. Use Page Up or Page Down to choose a point, then Enter.':'Drag to pan. Pinch or use + and − to zoom.'): 
   (mode==='plan'?'Drag to pan.':'Drag to turn. Shift-drag to pan.')+' Select a point or camera. Use Page Up or Page Down to step through the points.'
  plot?.configure({cam:active,mode,show:show.checked,only:here.checked,outside,dots:dots.checked})
 }
 async function imageFor(cam){
   const seq=++generation
   const source='data/photos/'+cam.asset+'.webp'
   fig.classList.add('pending')
   fig.classList.remove('absent')
   picture.removeAttribute('src')
   plot?.photo(null)
   const latest=()=>!closed&&seq===generation
   if(mode==='pair')busy('Opening photograph…')
   try{
    if(window.book)await window.book.wait(source)
    if(!latest())return
    picture.src=resource(source)
    await picture.decode()
    if(!latest())return
    plot.photo(picture)
    busy('')
   }catch{
    if(!latest())return
    fig.classList.add('absent')
    if(mode==='pair')busy('The photograph did not load.',true)
   }finally{if(latest())fig.classList.remove('pending')}
 }
 function select(index,id=-1){
   if(!data)return
   const {cameras,name,mean}=data
   const m=cameras.length
   const cam=cameras[(index+m)%m],p=photos[cam.asset]
   const changed=active!==cam
   active=cam
   cams.value=String(cam.slot)
   state.asset=cam.asset;state.room=name;state.pair=cam.pair
   fig.dataset.image=cam.asset
   fig.setAttribute('aria-label','Open photograph · '+p.title)
   $('.camera-step b').textContent=(cam.slot+1)+' / '+m
   $('.camera-entry').dataset.place=entry[name]
   match.hidden=!cam.pair
   $('.camera-stats h3').textContent=room.selectedOptions[0].textContent
   $('.camera-stats dl').innerHTML=[['Cameras',m],['All points',n(data.n)],['Mean difference',mean.toFixed(2)+' px']].map(([k,z])=>'<div><dt>'+k+'</dt><dd>'+z+'</dd></div>').join('')
   rights.innerHTML=link(p.author,p.href)+' · '+p.date+' · '+link(p.license,p.terms)
   if(changed){
    busy('');fig.classList.remove('absent')
    plot?.photo(null)
   }
   update();note(id)
   if(changed)imageFor(cam)
 }
 function projection(k,pick){
  if(!plot)return
  if(k!==mode)stop()
  mode=k
  update()
  if(pick!==undefined)note(pick)
  else if(chosen<0||!data.points[chosen]||k==='pair'&&!(active.bit&data.points[chosen].mask))note(-1)
  if(mode==='pair'){
   if(fig.classList.contains('pending'))busy('Opening photograph…')
   else if(fig.classList.contains('absent'))busy('The photograph did not load.',true)
  }else busy('')
 }
 function navigate(key,id){
  stop()
  if(key==='cam')select(id)
  else if(key==='pick')note(id)
  else if(key==='pair'){
   projection('orbit',id)
   if(!data.points[id]?.inRoom)plot.action('fit')
  }
 }
 function restrict(e){
   const p=data?.points[chosen]
   if(e.target===dots&&!dots.checked)note(-1)
   if(e.target===spin)plot?.turn(spin.checked)
   if(p&&(!p.inRoom&&!allPts.checked||here.checked&&!(p.mask&active.bit)))note(-1)
   update()
 }
 async function load(first=false){
   const request=++version
   generation++
   stop()
   plot?.dispose()
   plot=data=active=null;chosen=-1;box.dataset.ready=''
   for(const b of all('.camera-aside button, .camera-aside select, .camera-main button, .camera-main input'))b.disabled=true
   busy('Reading camera locations…')
   canvas.setAttribute('aria-busy','true')
   const key=room.value
   try{
    const result=await readRoom(key)
    if(closed||request!==version)return
    data=result
    cams.replaceChildren()
    for(const cam of data.cameras){
     const p=photos[cam.asset]
     cams.add(new Option(p.title,String(cam.slot)))
    }
    const saved=(first&&state.asset)||key+'-hall'
    const pos=data.cameras.findIndex(cam=>cam.asset===saved)
    $('.camera-guide div').innerHTML=faq(n(data.n-data.active)+' of '+n(data.n)+' points lie outside the reference box.')
    plot=mountPlot(canvas,data,navigate,stop,first?state.view:null)
    for(const b of all('.camera-aside button, .camera-aside select, .camera-main button, .camera-main input'))b.disabled=false
    busy('')
    canvas.setAttribute('aria-busy','false')
    select(limit(pos,0,data.cameras.length-1),first?state.point??-1:-1)
    box.dataset.ready=key
    if(first&&state.scroll)box.scrollTop=state.scroll
   }catch(e){
     if(!closed&&request===version){
       canvas.setAttribute('aria-busy','false')
       busy('Could not open the camera records.',true)
       console.error(e)
     }
   }
 }
 status.querySelector('button').onclick=()=>plot&&fig.classList.contains('absent')?imageFor(active):load(!data&&state.room===room.value)
 room.onchange=()=>{mode='orbit';load()}
 cams.onchange=()=>select(+cams.value)
 for(const k of ['prev','next'])btn(k).onclick=()=>select(active.slot+(k==='prev'?-1:1))
 for(const k of ['plus','minus','reset','fit'])btn(k).onclick=()=>{stop();plot?.action(k);if(k==='reset')note(-1)}
 for(const el of flags)el.onchange=restrict
 for(const b of all('[data-projection]'))b.onclick=()=>projection(b.dataset.projection)
 $('#save-room').onclick=()=>saveRoom(data)
 load(true)
 return ()=>{
   Object.assign(state,{mode,point:chosen,view:plot?.state(),show:show.checked,here:here.checked,outside:allPts.checked,dots:dots.checked,scroll:box.scrollTop,guide:guide.open})
   version++;generation++;closed=true
   plot?.dispose()
 }
}
