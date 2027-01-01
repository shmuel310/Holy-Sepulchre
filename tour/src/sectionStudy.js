import {icon} from './icons.js'
import {link,references} from './library.js'
import {planCanvas} from './sectionCanvas.js'
import {sectionPath,registrations,readSections,examples,example,readings,span,format,measurement} from './planReadings.mjs'

const choose=(key,value,text)=>`<button data-sc-${key}="${value}" aria-pressed="false">${text}</button>`
const groups=Array.from(new Set(examples.map(d=>d.feature)))
const choices=groups.map(name=>`<optgroup label="${name}">${examples.filter(e=>e.feature===name)
 .map(e=>`<option value="${e.id}">${e.label}</option>`).join('')}</optgroup>`).join('')
const name=h=>(h/100).toFixed(2)+' m'
const centimetres=a=>!a?'Closed':format(a[1]-a[0])
const scButton=(key,svg,text)=>`<button data-sc="${key}">${svg?icon(svg):''}${text}</button>`

export function sectionLayout(){
 return `<section class="sc-room" hidden aria-label="Edicule plan ruler">
  <div class="sc-heading">
    ${scButton('back','back','Compare sections')}
    <div class="sc-tabs sc-heights" role="group" aria-label="Height above the chapel floor">
      ${[120,130].map(h=>choose('height',h,name(h))).join('')}
    </div>
  </div>
  <div class="sc-grid">
   <div class="sc-graphic">
    <div class="sc-tabs" role="group" aria-label="Drawing layers">
     ${choose('layer','plan','Plan')}${choose('layer','both',icon('layers')+' Overlay')}${choose('layer','model','Model')}
    </div>
    <div class="sc-frame">
     <canvas tabindex="0" role="application" aria-label="Edicule section. Place two points to measure." aria-describedby="sc-keys"></canvas>
     <div class="sc-loading" role="status"><span>Opening the plan…</span>${scButton('retry','reset','Retry')}</div>
     <div class="sc-bar"><div class="sc-distance"><span></span><i></i></div>
     <b class="sc-badge" aria-hidden="true"></b>
     <div class="sc-zoom">
      <button data-sc="minus" aria-label="Zoom out">−</button>
      <button data-sc="full" aria-label="Fit plan">1×</button>
      <button data-sc="plus" aria-label="Zoom in">+</button>
      <button data-sc="centre" title="Frame the selected distance" aria-label="Frame the selected distance">${icon('focus')}</button>
     </div></div>
    </div>
    <div class="sc-tools">
      ${scButton('new','ruler','New span')}
      ${scButton('undo','back','Undo')}
      <button data-sc="snap" aria-pressed="false">${icon('focus')} Snap to edge</button>
    </div>
    <p id="sc-keys">Tap two points or drag to pan. Use the arrows and Enter for keyboard placement. Hold Shift for finer steps.</p>
   </div>
   <div class="sc-side">
    <div class="subtext">Plan ruler</div>
    <label class="sc-menu">
     <select aria-label="Suggested measurement">${choices}<option value="custom">My measurement</option></select>
     ${icon('next')}
    </label>
    <div class="sc-cells" aria-label="Readings from the published plan and model">
     <div class="sc-thead"><span>Height</span><b><i></i>Plan</b><b><i></i>Model</b></div>
     ${[120,130].map(h=>`<div data-sc-row="${h}"><button data-sc-to="${h}" aria-label="Choose ${name(h)}">${name(h)}</button><button data-sc-value="plan"></button><button data-sc-value="model"></button></div>`).join('')}
    </div>
    <p class="sc-live" aria-live="polite"></p>
    <p class="sc-note"></p>
    <div class="sc-actions">
     ${scButton('launch','layers','See in cutaway')}
     ${scButton('save','save','Save data')}
     ${scButton('link','link','Link')}
    </div>
    <input class="sc-link" aria-label="Measurement link" type="text" readonly hidden>
    <p class="sc-status" role="status" hidden></p>
   </div>
  </div>
  <details class="sc-door">
   <summary>${icon('layers')} Trace the opening under the carving ${icon('next')}</summary>
   <div class="sc-profile">
    <div class="sc-diagram"></div>
    <div class="sc-height">
     <div><label for="sc-range">Above the chapel floor</label><output for="sc-range"></output></div>
     <input type="range" min="960" max="1310" step="5" id="sc-range">
     <div><span>0.96 m</span><span>1.31 m</span></div>
     <div class="sc-aperture"><span>Under the lip <b></b></span><span>Straight through <b></b></span></div>
     <p>Face west from the chapel. The pale band shows the opening under the carved lip. The darker band shows the part still visible through the far end. Each row samples the model at a different height.</p>
     ${scButton('carving','door','See the cut at this height')}
    </div>
   </div>
  </details>
  <div class="study-credit">
    <div><b>Published plan</b><div class="sc-paper"></div></div>
    <p class="sc-limits"></p>
  </div>
 </section>`
}

function drawProfile(room,report){
 const line=room.querySelector('#sc-range')
 const svg=room.querySelector('.sc-diagram')
 const data=report.profile
 const row=v=>38+(1310-v)*.61
 // Facing west from the chapel, north is on the right of the page.
 const px=z=>174-z*350
 const bands=(k,ink)=>data.map(d=>d[k]?`<path d="M${px(d[k][1])} ${row(d.mm)}H${px(d[k][0])}" stroke="${ink}" stroke-width="3.4"/>`:'').join('')
 const lines=[1000,1100,1200,1300].map(y=>`<path stroke="#52635e" opacity=".34" d="M24 ${row(y)}H322"/><text x="326" y="${row(y)+4}">${(y/1000).toFixed(2)}</text>`).join('')
 svg.innerHTML=`<svg viewBox="0 0 364 276" role="img" aria-label="Horizontal openings at 71 heights, viewed from the chapel. Numbers on the right give the height in metres.">
   <g font-size="12" fill="#544837"><text x="24" y="21">South</text><text x="322" y="21" text-anchor="end">North</text>
    <rect x="24" y="36" width="298" height="218" rx="3" fill="#ebe3d5"/>
    ${bands('lip','#83c8b4')}${bands('through','#145c54')}${lines}
    <g class="sc-pointer"><path stroke="#fff" stroke-width="4" d="M24 0H322"/><path stroke="#9a400d" stroke-width="2" d="M24 0H322"/><circle fill="#9a400d" cx="24" r="4"/></g>
    <path d="M24 261v5h70v-5" stroke="#544837" stroke-width="1.5" fill="none"/><text x="100" y="269">20 cm</text>
   </g>
 </svg>`
 line.oninput=()=>{
   const d=data[(+line.value-960)/5]
   const h=(d.mm/1000).toFixed(3)+' m'
   svg.querySelector('.sc-pointer').setAttribute('transform','translate(0 '+row(d.mm)+')')
   room.querySelector('output').value=h
   room.querySelectorAll('.sc-aperture b').forEach((b,i)=>b.textContent=centimetres(d[i?'through':'lip']))
   line.setAttribute('aria-valuetext',h+', lip '+centimetres(d.lip)+', through '+centimetres(d.through))
 }
}

let cache
async function sectionData(bytes){
 if(!cache)cache=bytes(sectionPath).then(readSections).catch(e=>{cache=null;throw e})
 return cache
}

export function prepareSections(modal,drawings,launch,back,{resource,bytes}){
 const room=modal.querySelector('.sc-room')
 const $=s=>room.querySelector(s)
 const all=s=>Array.from(room.querySelectorAll(s))
 const button=k=>$('[data-sc="'+k+'"]')
 const menu=$('select')
 let data=null,state=null,token=0,live=false,active=null
 let reference=null,snap=false,sourceMarks
 const announce=message=>{
   $('.sc-status').hidden=!message
   $('.sc-status').textContent=message
 }
 const plot=planCanvas($('canvas'),{
   change:(points,snapped)=>{
     if(!live)return
     const source=state.id==='custom'&&state.pts?.length?state.source:snap||state.layer==='model'?'model':'plan'
     state={...state,id:'custom',pts:points,source}
     if(source==='model'&&state.layer==='plan')state.layer='both'
     if(source==='plan'&&state.layer==='model')state.layer='both'
     update()
     if(snapped)announce('Snapped to a model edge.')
   },
   announce,
   scaleText:(z,px,metres,clipped)=>{
     button('centre').classList.toggle('sc-clipped',clipped)
     button('centre').title=clipped?'Show both endpoints':'Frame the selected distance'
     $('.sc-distance span').textContent=metres>=1?metres+' m':Math.round(metres*100)+' cm'
     $('.sc-distance i').style.width=px+'px'
     button('full').textContent=(Math.round(z*10)/10)+'×'
     button('plus').disabled=z>=13.99
     button('minus').disabled=z<=1.001
   }
 })
 const pictures={}
 async function load(key){
   if(!pictures[key]){
     const path='data/plans/'+key+'.webp'
     if(window.book)await window.book.wait(path)
     const img=new Image()
     img.src=resource(path)
     await img.decode()
     pictures[key]=img
   }
   return pictures[key]
 }
 function setHeight(h){
   const {title,ref,terms}=drawings[h]
   const url=references[ref][3],licence='https://creativecommons.org/licenses/by/'+terms+'/'
   reference={title,url,licence,height:name(h)}
   $('.sc-paper').innerHTML=link(title+' '+icon('leave'),url)+' · '+link('CC BY '+terms,licence)
   const {ppm}=registrations[h]
   $('.sc-limits').textContent='Each metre spans '+ppm+' pixels here. One pixel is about '+(1000/ppm).toFixed(1)+' mm. Ink, alignment and reconstructed detail add uncertainty. The lines show where fixed surfaces meet the cut. Hidden faces and overlapping parts can appear. Measurements are estimates.'
   const range=$('#sc-range')
   range.value=h*10
   range.oninput()
 }
 function valueFor(h){
   if(state.id==='custom')return h===state.h?{[state.source]:state.pts||[]}:{}
   return readings(data,h,state.id)
 }
 function update(){
   if(!live)return
   const {h,id,layer}=state,raw=id==='custom'
   const def=example(id)
   const values=valueFor(h)
   if(!raw&&!values[state.source])state.source=values.model||!values.plan?'model':'plan'
   if(!raw&&layer!=='both'&&values[layer])state.source=layer
   const {source}=state
   const pair=values[source]
   active=measurement(state,source,pair,reference)
   button('launch').dataset.reading=active?.data.link||''
   menu.value=id
   announce('')
   $('.sc-link').hidden=true
   for(const b of all('[data-sc-height]'))b.setAttribute('aria-pressed',+b.dataset.scHeight===h)
   for(const b of all('[data-sc-layer]'))b.setAttribute('aria-pressed',b.dataset.scLayer===layer)
   for(const row of all('[data-sc-row]')){
     const y=+row.dataset.scRow
     row.classList.toggle('sc-current',y===h)
     const comparison=valueFor(y)
     for(const b of row.querySelectorAll('[data-sc-value]')){
       const key=b.dataset.scValue,v=comparison[key]
       const text=v===undefined?'—':v?.length<2?'…':format(span(v))
       b.textContent=text;b.disabled=!v||v.length<2
       b.setAttribute('aria-label',name(y)+' · '+(key==='model'?'Model':'Plan')+' · '+(v===undefined?'No reading':text))
       b.setAttribute('aria-pressed',!!v&&v.length===2&&y===h&&key===source)
     }
   }
   button('snap').setAttribute('aria-pressed',snap)
   button('undo').disabled=!raw||!pair?.length
   button('centre').disabled=raw&&!pair?.length
   for(const key of ['launch','link','save'])button(key).disabled=!active
   button('launch').hidden=document.body.classList.contains('static')
   const selected=source==='model'?'Model':'Plan'
   const gap=values.model===null
   $('.sc-badge').textContent=pair?.length===2?format(span(pair)):gap?'Closed':pair?.length?'Set B':'Set A'
   $('.sc-live').textContent=raw&&!active?(pair?.length?'Choose the second point.':'Choose the first point.') :
    gap&&pair?'Plan · '+format(span(pair))+' at '+name(h)+'. The model is closed at this height.':
    gap?'The model is closed at '+name(h)+'.':
    selected+' · '+format(span(pair))+' at '+name(h)
   $('.sc-note').textContent=raw?'Use the plan or model layer to set the source. Drag an endpoint to adjust it. Snapping uses fixed model edges in this cut.':
     def.explain
   const both=layer==='both'
   // A fixed reading remains measurable when looking at the opposite source.
   const shown=both?values:{[source]:values[source]}
   if(!raw&&!both&&source!==layer&&pair)announce('The marked distance comes from the '+source+'.')
   plot.show({...shown,band:values.band,h,layer,source,raw,snap,cut:data[h],photo:pictures['survey'+h],render:pictures['study'+h]})
 }
 function frame(){
   const selected=example(state.id)
   if(selected)plot.fit(selected.close,selected.origin,true)
   else if(state.pts?.length){
     const [a,b=a]=state.pts
     plot.fit(Math.min(9,3.9/Math.max(.22,span([a,b]))),a.map((x,i)=>(x+b[i])/2),true)
   }else plot.fit()
 }
 function clear(){
   state={...state,id:'custom',pts:[],source:snap||state.layer==='model'?'model':'plan'}
   update()
   $('canvas').focus({preventScroll:true})
 }
 function changeHeight(h,source){
   if(!live)return
   if(h!==state.h&&state.id==='custom'){
     // A point on one section can be in empty space on another. Keep the
     // visitor's original points on that level and restore them on return.
     sourceMarks[state.h]={pts:state.pts,source:state.source}
     const kept=sourceMarks[h]||{pts:[],source:snap||state.layer==='model'?'model':'plan'}
     state={...state,...kept}
     if(kept.pts.length&&kept.source==='plan')snap=false
   }
   state.h=h
   if(source)state.source=source
   if(source==='plan')snap=false
   if(source&&state.layer!=='both')state.layer=source
   setHeight(h)
   update()
 }
 function chooseReading(id){
   if(!live)return
   if(id==='custom'){clear();return}
   state={...state,id,source:'model',layer:'both'}
   snap=false;sourceMarks={}
   update();frame()
 }
 function setLayer(value){
   if(!live)return
   if(value==='plan')snap=false
   if(state.id==='custom'&&state.pts?.length&&value!=='both'&&state.source!==value){
     // Keep the measurement keyed to the source on which it was made.
     state.layer=value
     update()
     announce('The endpoints still refer to the '+state.source+'. Choose New span to measure this layer.')
     return
   }
   state.layer=value
   update()
 }
 function close(){
   token++
   live=false
   room.hidden=true
   active=null
   return state?.h
 }
 async function open(initial){
   state={id:'middle',h:120,layer:'both',source:'model',...initial}
   if(![120,130].includes(state.h))state.h=120
   if(!example(state.id)&&state.id!=='custom')state.id='middle'
   if(state.id==='custom'&&state.layer!=='both')state.layer=state.source
   const thisTime=++token
   sourceMarks=initial?.saved||{}
   snap=false
   live=false
   room.hidden=false
   room.classList.add('sc-pending')
   $('.sc-loading').hidden=false
   $('.sc-loading span').textContent='Opening the plan…'
   button('retry').hidden=true
   $('.sc-door').open=false
   button('back').focus({preventScroll:true})
   modal.querySelector('.modal-scroll').scrollTop=0
   try{
     const [report]=await Promise.all([sectionData(bytes),...['survey120','study120','survey130','study130'].map(load)])
     if(!room.isConnected||thisTime!==token)return
     data=report
     live=true
     $('.sc-loading').hidden=true
     room.classList.remove('sc-pending')
     drawProfile(room,report)
     setHeight(state.h);update()
     if(initial?.profile){
       $('.sc-door').open=true
       const slider=$('#sc-range')
       slider.value=initial.profile;slider.oninput()
     }
     if(initial?.frame)plot.fit(initial.frame.zoom,initial.frame.origin)
     else frame()
     if(initial?.launch&&active)button('launch').click()
   }catch(error){
     if(thisTime!==token||!room.isConnected)return
     live=false
     $('.sc-loading span').textContent='The section could not be opened.'
     button('retry').hidden=false
     console.warn('Edicule section',error.message)
   }
 }
 menu.onchange=()=>chooseReading(menu.value)
 for(const b of all('[data-sc-height]'))b.onclick=()=>changeHeight(+b.dataset.scHeight)
 for(const b of all('[data-sc-to]'))b.onclick=()=>changeHeight(+b.dataset.scTo)
 for(const b of all('[data-sc-layer]'))b.onclick=()=>setLayer(b.dataset.scLayer)
 for(const b of all('[data-sc-value]'))b.onclick=()=>changeHeight(+b.parentElement.dataset.scRow,b.dataset.scValue)
 button('back').onclick=()=>back(close())
 button('retry').onclick=()=>open(state)
 button('new').onclick=clear
 button('undo').onclick=()=>{
   state.pts=state.pts.slice(0,-1);update()
 }
 button('snap').onclick=()=>{
   snap=!snap
   if(state.id==='custom'&&state.pts?.length&&snap&&state.source==='plan'){
     // Do not describe an arbitrary plan point as a snapped mesh point.
     snap=false
     announce('Choose New span before snapping a model measurement.')
     return
   }
   if(snap&&state.layer==='plan')state.layer='both'
   update()
 }
 button('centre').onclick=frame
 button('full').onclick=()=>plot.fit()
 button('plus').onclick=()=>plot.adjust(1.6)
 button('minus').onclick=()=>plot.adjust(1/1.6)
 button('launch').onclick=()=>{
   if(!active||!live)return
   active.state.frame=plot.frame
   active.state.profile=$('.sc-door').open?+$('#sc-range').value:null
   active.state.saved=sourceMarks
   launch(active,announce)
 }
 button('save').onclick=()=>{
   if(!active||!live)return
   const a=document.createElement('a')
   a.download='edicule-'+state.h+'-'+state.id+'.json'
   a.href=URL.createObjectURL(new Blob([JSON.stringify(active.data,null,2)+'\n'],{type:'application/json'}))
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),45000)
 }
 button('link').onclick=async()=>{
   if(!active||!live)return
   const file=location.protocol==='file:'
   const profile=$('.sc-door').open?'&profile='+$('#sc-range').value:''
   const value=(file?'':location.href.split('#')[0])+active.data.link+profile
   const message=file?'Append the link to this file’s address.':'Measurement link copied.'
   try{
     await navigator.clipboard.writeText(value);announce(message)
   }catch{
     const field=$('.sc-link')
     field.value=value;field.hidden=false;field.focus();field.select()
     announce(file?message:'Copy the selected link.')
   }
 }
 return {open,destroy(){close();plot.destroy()}}
}
