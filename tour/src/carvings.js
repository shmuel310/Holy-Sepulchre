import {scanControls} from './scanControls.js'
import {createCarving} from './carvingMesh.js'
import sets from './carvings.json'
import {bytes} from './engine.js'
import {icon} from './icons.js'
import {link} from './library.js'
const cc=link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
// Each detail has a centre in the upright local frame, a scale, camera
// rotation and a lighting azimuth. These are viewing aids, not survey ties.
const items={
 door:{
  title:'The timber door',head:'The west leaf',
  where:'South entrance',visit:'west-leaf',photo:'fissure',
  caption:'The scan covers the lower three rows of the door on the left as you face the church. Look across the wide middle board for small incised marks. Some run right up to the iron fittings.',
  evidence:'We matched 400 features in this scan to a photograph by Djampa of the door beside the split column. The two rings, the fracture and the grain fix the orientation. We used the mouldings to level the view. The scan ends above and below these three rows.',
  range:[.68,1],az:.126,tilt:.035,
  details:[
   ['Two rings',.011,-.046,-.019,2.43,-.072,.045,138,'The two iron rings are different sizes. Notice the vertical line of fixings inside the larger ring. A crack runs across the board behind both of them.'],
   ['Split plank',.129,.041,-.017,4.57,.19,-.124,187,'Follow the split to the worn upper edge. It cuts into the board between a row of incisions and the right fitting.'],
   ['Incisions',.219,-.027,-.018,6.1,-.187,.046,119,'Look just to the right of the smaller ring. The shallow strokes catch a low light. Some fine lines are visible only in the photographic texture.']
  ]
 },
 crosses:{
  title:'Crosses in stone',head:'A cluster of crosses',
  where:'St Helena · North apse',visit:'north-altar',photo:'north-altar',
  caption:'A larger cross occupies the middle of the stone. Around it, the small crosses flare towards their ends. Change the direction of the light to see how the cuts widen and deepen.',
  evidence:'Moshe Caine identifies the north apse of St Helena as the location. The photograph shows the setting. We have not established the exact position of the stone within the apse. The rectangular border belongs to the digital presentation of the scan.',
  range:[1,1],az:-.243,tilt:.089,
  details:[
   ['Centre',.046,.041,.008,2.57,-.279,.114,70,'The cuts change character towards the junction of the arms. Hard edges catch light on one side while the opposite face falls into shadow.'],
   ['Lower left',-.207,-.133,.01,3.89,.238,-.099,75,'A narrow cross reaches almost to the bottom of the block. The lower edge is chipped and the surrounding surface is pitted.'],
   ['Upper right',.218,.233,.004,3.91,-.242,.152,142,'Compare the short, broad side arms with the taller vertical stroke. Move the light across the V-shaped cuts.']
  ]
 },
 relief:{
  title:'Marble relief',head:'The Crucifixion',where:'Church of the Holy Sepulchre',
  caption:'Two figures flank the cross. The sculptor raised their hands and garment folds above a shallow background. A skull lies directly below the cross.',
  evidence:'Caine describes a marble relief from the church, approximately 80 by 88 cm. The record gives no precise location, so the relief is shown separately. The border belongs to the digital presentation of this scan.',
  range:[1,.932],az:.238,tilt:.075,
  details:[
   ['The cross',-.038,.241,.03,2.96,-.196,.14,156,'Look at the head, the halo and the shallow beam. The angle of the arms is easier to read when the light falls from above.'],
   ['The book',.195,.016,.033,3.6,.179,.047,118,'The figure on the right holds a book against the chest. Follow its straight edge down to the folds over the forearm.'],
   ['The skull',-.012,-.307,.025,4.55,-.165,.06,99,'The skull at the foot of the cross recalls Golgotha, the place of the skull. It rests between the hems of the two robes.']
  ]
 }
}
const choices=Object.keys(items)
const modes=['Original','Side light','Plain']
const initial=place=>['north-altar','incised-crosses','saint-helena','floor-mosaic','helena-dome','khachkar'].includes(place)?'crosses':'door'
export function carvingPage(){
 const tool=(v,text,svg)=>`<button data-cv="${v}" title="${text}" aria-label="${text}">${icon(svg)}</button>`
 return `<div class="modal-scroll hl-body cv-body">
 <div class="hl-studio">
  <div class="hl-panel">
   <div class="hl-cycle">
    ${tool('prev','Previous object','prev')}
    <label><select aria-label="Choose an object">${choices.map((k,j)=>`<option value="${k}">${j+1} / 3 · ${items[k].title}</option>`).join('')}</select>${icon('down')}</label>
    ${tool('next','Next object','next')}
   </div>
   <div class="hl-view cv-view">
    <canvas aria-describedby="cv-help" tabindex="0"></canvas>
    <span class="hl-message" role="status">Preparing surface…</span>
    <div class="hl-top"><span class="hl-status"></span><span class="cv-magnification"></span></div>
    <div class="hl-tools cv-pan">${tool('pan','Pan instead of rotating','drag')}${tool('orbit','Rotate the object','orbit')}</div>
    <div class="hl-tools">${tool('plus','Zoom in','plus')}${tool('minus','Zoom out','minus')}${tool('reset','Reset view','reset')}</div>
   </div>
   <div class="cv-actions">
    <div class="hl-pair" role="group" aria-label="Surface appearance">${modes.map((s,i)=>`<button data-cv="mode" value="${i}">${s}</button>`).join('')}</div>
    <label class="cv-ruler"><span class="cv-orient">${icon('arrow')}</span><span>Light</span><input type="range" aria-label="Light direction in degrees" min="0" max="359" value="137"><span class="cv-deg"></span></label>
   </div>
   <div class="hl-hint" id="cv-help">Drag to rotate · Shift-drag to pan · Pinch or scroll to zoom</div>
  </div>
  <div class="hl-side">
   <div class="hl-copy cv-copy"></div>
   <div class="hl-label">Look closer</div>
   <div class="cv-focus" role="group" aria-label="Pick a detail"></div>
   <p class="cv-note" aria-live="polite"></p>
   <div class="study-links cv-links"></div>
   <div class="cv-info"></div>
   <div class="cv-loading" role="status"></div>
   <button class="hl-load" data-cv="retry" hidden>Retry download</button>
  </div>
 </div>
 <details class="hl-notes"><summary>About these three scans</summary>
  <p>These surfaces come from three separate photogrammetric models by Moshe Caine. We retained the triangles and texture images, compressed the coordinates and added a lighter mesh for movement. The full surface returns when you stop dragging. The sizes in this viewer are relative to the original frames.</p>
  <p><b>Original</b> shows the colour recorded in the photographs, including existing shadows. <b>Side light</b> adds a movable light to the colour. <b>Plain</b> gives the same geometry an even material so that the light reveals its shape. Shading and shadows are simulated. A thin line in the photograph may have no corresponding groove in the mesh.</p>
  <p>With the object in focus, use the arrow keys to rotate, Shift with the arrows to pan, + and − to zoom, and 0 to reset. At the edges of each scan you can see where the recorded surface ends. The back is outside the capture.</p>
 </details>
 </div>`
}
async function unpack(data){
 if(data[0]===31&&data[1]===139){
  const s=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(s).arrayBuffer())
 }
 return data
}
async function texture(a,g){
 const blob=new Blob([a],{type:g.mime})
 const url=URL.createObjectURL(blob)
 try{
  const img=new Image()
  img.src=url
  await img.decode()
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0)
  return ctx.getImageData(0,0,1024,1024).data
 }finally{URL.revokeObjectURL(url)}
}

export function prepareCarving(root,place,requested){
 const $=s=>root.querySelector(s),panel=$('.cv-body'),selector=$('.hl-cycle select')
 const canvas=$('.cv-view canvas'),ctx=canvas.getContext('2d')
 const slider=$('.cv-ruler input'),message=$('.hl-message')
 let program
 let object,key,renderer,step=-1,az,tilt,zoom,dx,dy,angle,mode=1,panMode=false
 let dead=false,frame=0,timer,quick=false,version=0,cache
 function request(fast=false){
  if(!renderer||dead)return
  quick=fast
  clearTimeout(timer)
  if(fast)timer=setTimeout(()=>request(),124)
  if(!frame)frame=requestAnimationFrame(draw)
 }
 function fit(w,h){return Math.min(w*.912/object.range[0],h*(w/h<1.2?.852:.913)/object.range[1])}
 function draw(){
  frame=0
  if(!renderer||dead||!canvas.isConnected)return
  const start=performance.now()
  const width=canvas.clientWidth,height=canvas.clientHeight
  if(!width||!height)return
  const rate=quick?.91:Math.max(1.63,Math.min(2.45,devicePixelRatio||1))
  const r=Math.min(rate,Math.sqrt((quick?294000:2190000)/(width*height)))
  const w=Math.round(width*r),h=Math.round(height*r)
  const scale=fit(w,h)*zoom
  const pixels=renderer.draw({w,h,x:w*(.5+dx),y:h*(.5+dy),scale,az,tilt,
    mode,moving:quick,angle:angle*Math.PI/180,incidence:mode===2?.452:.559})
  if(canvas.width!==w||canvas.height!==h){
   canvas.width=w;canvas.height=h
   cache=ctx.createImageData(w,h)
  }
  cache.data.set(pixels)
  ctx.putImageData(cache,0,0)
  canvas.dataset.rendered=quick?'moving':'full'
  canvas.dataset.object=key
  canvas.dataset.ms=(performance.now()-start).toFixed(1)
  $('.cv-magnification').textContent=zoom.toFixed(1)+'×'
  $('.hl-status').textContent=modes[mode]
  message.hidden=true
 }
 function details(i){
  const a=object.details[i]
  step=i;zoom=1;az=object.az;tilt=object.tilt
  dx=dy=0
  if(a){
   const [,x,y,z,f,u,v,deg]=a
   zoom=f;az=u;tilt=v;angle=deg
   const w=canvas.clientWidth,h=canvas.clientHeight
   const sx=Math.cos(u)*x-Math.sin(u)*z
   const sy=Math.cos(v)*y-Math.sin(v)*(Math.sin(u)*x+Math.cos(u)*z)
   const s=fit(w,h)*zoom
   dx=-sx*s/w;dy=sy*s/h
  }else angle=137
  $('.cv-note').textContent=a?a[7]:object.evidence
  panel.querySelectorAll('[data-cv=focus]').forEach(b=>b.setAttribute('aria-pressed',Number(b.value)===i))
  sync()
 }
 function sync(fast=false){
  const stage=$('.cv-ruler')
  slider.value=angle
  slider.disabled=!mode
  stage.classList.toggle('inactive',!mode)
  $('.cv-deg').textContent=angle+'°'
  $('.cv-orient').style.transform='rotate('+(-angle+180)+'deg)'
  slider.setAttribute('aria-valuetext',angle+' degrees')
  panel.querySelectorAll('[data-cv=mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.value)===mode))
  $('[data-cv=pan]').setAttribute('aria-pressed',panMode)
  $('[data-cv=orbit]').setAttribute('aria-pressed',!panMode)
  $('#cv-help').textContent=(panMode?'Drag to pan':'Drag to rotate · Shift-drag to pan')+' · Pinch or scroll to zoom'
  request(fast)
 }
 function reset(){panMode=false;details(-1)}
 async function load(which){
  const n=++version
  key=which;object=items[key];selector.value=key;renderer=null;cache=null
  canvas.width=canvas.height=1;canvas.dataset.rendered='loading'
  const {title,head,where,caption,photo,visit}=object,data=sets[key]
  message.hidden=false;message.textContent='Loading '+(data.bytes/1e6).toFixed(1)+' MB…'
  canvas.setAttribute('aria-label',title+' · Photogrammetric surface')
  $('.cv-copy').innerHTML='<div class="hl-label">'+where+'</div><h3>'+head+'</h3><p>'+caption+'</p>'
  $('.cv-focus').innerHTML=[['Full view'],...object.details].map(([name],i)=>`<button data-cv="focus" value="${i-1}">${name}</button>`).join('')
  $('.cv-links').innerHTML=(photo?`<button data-image="${photo}">${icon('photo')} Reference photo ${icon('next')}</button>`:'')+
    (visit?`<button data-visit="${visit}">${icon('walk')} Visit in 3D ${icon('next')}</button>`:'')+
    (key==='crosses'?`<button data-go="helena">${icon('cloud')} St Helena scans ${icon('next')}</button>`:'')+
    (key==='door'?`<button data-go="facade">${icon('cloud')} South entrance ${icon('next')}</button>`:'')
  $('.cv-info').innerHTML=`<span>${data.faces.toLocaleString('en-US')} triangles</span><p>${link(data.object.title,data.object.source)} · Moshe Caine · ${cc} · ${link('Zenodo record',data.doi)}</p>`
  $('[data-cv=retry]').hidden=true
  reset()
  try{
   const [packet,wasm]=await Promise.all([bytes('data/plans/carving-'+which+'.bin'),program||bytes('data/plans/carving.wasm')])
   program=wasm
   if(n!==version||dead)return
   const unpacked=await unpack(packet)
   if(n!==version||dead)return
   const scene=await createCarving(unpacked,data,program,texture)
   if(n!==version||dead)return
   renderer=scene;request()
  }catch(err){
   if(n!==version||dead)return
   message.textContent='Surface unavailable. Use Retry below.'
   $('[data-cv=retry]').hidden=false
   console.warn('Carved surface',err)
  }
 }
 const pan=(x,y)=>{
  dx=clamp(dx+x/canvas.clientWidth,-zoom,zoom)
  dy=clamp(dy+y/canvas.clientHeight,-zoom,zoom)
  request(true)
 }
 function magnify(factor,x,y){
  const rect=canvas.getBoundingClientRect()
  const next=clamp(zoom*factor,.72,19),k=next/zoom
  dx=clamp(dx*k+(x===undefined?0:(x-rect.left)/rect.width-.5)*(1-k),-next,next)
  dy=clamp(dy*k+(y===undefined?0:(y-rect.top)/rect.height-.5)*(1-k),-next,next)
  zoom=next;request(true)
 }
 function spin(x,y){
  az=clamp(az-x*.008,-1.28,1.28)
  tilt=clamp(tilt+y*.008,-1.27,1.27)
  request(true)
 }
 scanControls(canvas,{pan,spin,magnify,reset,panFirst:()=>panMode})
 panel.addEventListener('click',e=>{
  const b=e.target.closest('[data-cv]')
  if(!b)return
  const v=Number(b.value)
  switch(b.dataset.cv){
   case 'focus':details(v);break
   case 'prev':load(choices[(choices.indexOf(key)+choices.length-1)%choices.length]);break
   case 'next':load(choices[(choices.indexOf(key)+1)%choices.length]);break
   case 'reset':reset();break
   case 'retry':load(key);break
   case 'mode':mode=v;sync();break
   case 'plus':magnify(1.46);break
   case 'minus':magnify(1/1.46);break
   case 'pan':panMode=true;sync();break
   case 'orbit':panMode=false;sync();break
  }
 })
 selector.addEventListener('change',()=>load(selector.value))
 slider.addEventListener('input',()=>{angle=+slider.value;sync(true)})
 slider.addEventListener('change',()=>request())
 const resize=new ResizeObserver(()=>request())
 resize.observe(canvas)
 load(choices.includes(requested)?requested:initial(place))
 return ()=>{dead=true;version++;resize.disconnect();clearTimeout(timer);cancelAnimationFrame(frame);canvas.width=canvas.height=0;cache=renderer=null}
}
