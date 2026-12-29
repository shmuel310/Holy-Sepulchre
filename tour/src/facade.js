import entrance from './portico.json'
import edicule from './eastface.json'
import door from './lowdoor.json'
import {photos,link,references} from './library.js'
import {icon} from './icons.js'
import {resource} from './engine.js'
import {dataset,inspector} from './cloud.js'
import {chart,readout,setupFit} from './agreement.js'
const areas=east=>east==='lowdoor'?[
 ['All',1,.5,.5,'all'],['Women',3.75,.087,.674,'jamb'],['Palms',1.812,.572,.07,'palms'],['Scroll',3.168,.318,.609,'scroll']
]:east?[
 ['All',1,.5,.5,'all'],['Doorway',2.43,.513,.679,'opening'],['Relief',3.13,.507,.373,'band'],['Icon',2.74,.508,.058,'upper']
]:[
 ['All',1,.5,.5,'all'],['Portals',1.98,.48,1,'portal'],['Carving',3.03,.512,.608,'carving'],['Windows',1.9,.52,.139,'windows']
]
const num=n=>n.toLocaleString('en-GB')
const comparison=east=>`
   <figure class="study-window paired">
    <div class="study-clip">
     <div class="render-pair">
      <img alt="${east==='lowdoor'?'Model of the low doorway from inside the Chapel of the Angel.':east?'Model of the Edicule from the 2022 camera position.':'Model of the south façade from the position of Zairon’s camera.'}" src="${resource(east==='lowdoor'?'data/plans/lowdoor.webp':east?'data/plans/shrine.webp':'data/plans/facade.webp')}">
      <div class="paired-over"><img alt="${east==='lowdoor'?'Pilgrims entering the burial chamber in 2009.':east?'2022 photograph of the Edicule entrance.':'2014 photograph of the same entrance, two arches and upper windows.'}" src="${resource(east==='lowdoor'?'data/plans/door-photo.webp':east?'data/portalicon.webp':'data/southface.webp')}"></div>
     </div>
     <div class="study-badges" aria-hidden="true"><span>Model</span><span>${east==='lowdoor'?'2009':east?'2022':'2014'}</span></div>
    </div>
    <div class="seam">${icon('split')}</div>
    <input type="range" id="facade-divider" min="0" max="100" value="50" step="1" aria-label="Fraction of the 3D rendering visible">
   </figure>
`
const control=(k,i,name)=>`<button aria-label="${name}" title="${name}" data-cloud="${k}">${icon(i)}</button>`
const cloud=east=>`
 <figure class="study-window particles" hidden>
  <canvas tabindex="0" aria-label="Point cloud of the entrance. Use the arrows to rotate, Shift and the arrows to pan, plus and minus to zoom, and Home to reset."></canvas>
  <div id="cloud-state" role="status">Loading points…</div>
  <div class="cloud-controls">${control('in','plus','Zoom in')}${control('out','minus','Zoom out')}${control('home','reset','Reset view')}</div>
  <button id="depth" aria-pressed="false">${icon('layers')}Depth</button>
  <div class="palette" hidden><div></div><span>${east==='lowdoor'?'−0.03':east?'−0.42':'−1.4'} m</span><span>${east==='lowdoor'?'+0.31':east?'+0.75':'+0.5'} m</span></div>
 </figure>
`
const modes=['Compare','3D points','Depth check']
export const facadePage=(east=false)=>{
 const low=east==='lowdoor'
 const study=low?door:east?edicule:entrance,focus=areas(east)
 const credit=low?link('Stebunik · 2009 '+icon('leave'),study.sources[0][4]):link((east?'Yousef Odeh Photos · 2022 ':'Zairon · 5 March 2014 ')+icon('leave'),east?photos.treasury.href:photos.front.href)
 const licence=low?link(study.sources[0][5],study.sources[0][6]):link('CC BY-SA 4.0',study.license)
 return `<div class="modal-scroll facade-body${east?' shrine-body':''}">
 <div class="facade-layout">
  <div class="paired-pane">
   <div class="study-tool" role="group" aria-label="Entrance study mode">${modes.map((m,j)=>`<button aria-pressed="${!j}" data-mode-index="${j}">${icon(['compare','cloud','ruler'][j])}${m}</button>`).join('')}</div>
   ${comparison(east)}${cloud(east)}${chart(east)}
   <div class="study-foci" role="group" aria-label="Focus on a feature">${focus.map(([title],j)=>`<button data-detail="${j}" aria-pressed="${!j}">${title}</button>`).join('')}</div>
  </div>
  <div class="facade-side study-side">
   ${readout(east)}
   <div id="paired-info">
    <div class="subtext">${low?'Edicule · Chapel of the Angel':east?'Edicule · East face':'South façade · Jerusalem'}</div>
    <h3>From the same viewpoint</h3>
    <p>Drag the divider across the entrance. The model on the left uses the camera position and lens estimated for the photograph on the right.</p>
    <p>${low?'Trace the folded scroll past the red cross. To the left, three women carry spices to the tomb. Look for a bird perched on the spray of leaves above them.':east?'Watch the gilded band of thirteen medallions and the two stone shafts. The lamps, ropes and barriers change between photographs.':'Follow the arch over the blocked door. The carved bands project from the wall, while the infill sits about 1.25 m behind it.'}</p>
    <div class="study-tool" aria-label="Divider position">${['Model','Compare','Photo'].map((v,i)=>`<button data-amount="${100-i*50}">${v}</button>`).join('')}</div>
    <p class="facade-byline">${credit} &nbsp;·&nbsp; ${licence}</p>
   </div>
   <div id="sample-info" hidden>
    <div class="subtext">Photogrammetry · ${num(study.chosen)} points</div>
    <h3>${low?'The carved marble':east?'In front of the shrine':'The depth of the stone'}</h3>
    <p>Drag to turn the ${low?'carving':'façade'}. Pinch or scroll to zoom. Use two fingers or Shift and drag to move across it. Choose Depth to see how far each point lies in front of or behind the wall.</p>
    <p>${low?'The scroll and the women are well covered. Visitors obscured much of the right side in the source views. The angel below the right vase is an interpretation.':east?'Most matches are above the door. The dark opening and reflective metal yield few points. The measured plan sets the width of the passage.':'This sample shows where several photographs agree. Gaps appear behind obstructions and on surfaces with too little detail to match.'}</p>
    <button id="save-points" disabled>${icon('save')}Download sample · PLY</button>
    <p class="facade-byline">3D data &nbsp;·&nbsp; ${link('CC BY-SA 4.0',study.license)}</p>
   </div>
   <div class="study-links">
    ${low?`<button data-place="chapel-of-the-angel">${icon('walk')}Chapel of the Angel${icon('next')}</button>
    <button data-go="survey">${icon('compare')}Survey plans${icon('next')}</button>`:east?`<button data-place="edicule">${icon('walk')}Visit the Edicule${icon('next')}</button>
    <button data-go="survey">${icon('compare')}Survey plans${icon('next')}</button>`:`<button data-place="portals">${icon('walk')}Visit the portals${icon('next')}</button>
    <button data-place="ladder">${icon('zoom')}See the ladder${icon('next')}</button>`}
   </div>
   <details id="study-method">
    <summary>How the points were made</summary>
    ${low?`<p>We aligned five photographs from 2006 to 2016 using ${num(study.sparse)} matched features. A sixth view helped place the pedestal. The jambs, pedestal and supports link the views to a ${link('published plan',references.shrine[3])}.</p>
    <p>We masked out visitors and compared patches at different depths. Two or more views had to agree within 11.5 mm. We kept one sample per 2 mm square. That spacing and tolerance describe how the samples were selected.</p>
    <p>${num(study.retained)} of ${num(study.total)} samples helped shape the relief. The rest remain visible here. The outline of the southern shaft, the return of the scroll and several projecting leaves required interpretation.</p>`:east?`<p>Two overlapping sets of photographs cover the east side of the shrine. COLMAP registered ${study.registered} and ${study.otherRegistered} views. Separate depth estimates came from ${study.sweepViews} and ${study.otherSweep} views. We kept points where the two results agree within 6.5 cm.</p>
    <p>The scale comes from the column positions, the ${link('published plan',references.shrine[3])} and estimated heights. Both passes share source images. Agreement between them cannot establish accuracy at the site.</p>`:`<p>COLMAP aligned ${study.registered} photographs using ${num(study.sparse)} triangulated points. A second pass compared patches in ${study.sweepViews} views at two resolutions, retaining ${num(study.total)} points. Colour comes from Zairon’s photograph.</p>
    <p>We scaled the result to ${link('Harvey’s 1935 south elevation',references.harvey[3])}. Sixteen selected landmarks differed by ${Math.round(study.scaleError*100)} cm on average in that fit. The alignment and model share reference material. Neither has independent site control.</p>`}
    <p>For the depth check, we followed the camera rays through the full set of photo points. We compared the nearest model surface between 1.1 m in front of the reference plane and 2.4 m behind it. The figures measure distance along the axis perpendicular to this plane. A ray can strike a different feature at an edge or in a doorway. We exclude rays with no hit from the statistics.</p>
    <p>The model uses these depth profiles, parts of the original photos and interpreted geometry. Lighting, movable objects and neighbouring buildings can differ from the photograph.</p>
    <button class="inline-action" data-go="credits">Image sources and licences ${icon('arrow')}</button>
   </details>
  </div>
 </div>
</div>`
}
export function pairTools(modal,focus,onSelect){
 const $=selector=>modal.querySelector(selector)
 const $$=selector=>Array.from(modal.querySelectorAll(selector))
 const split=$('#facade-divider'),plate=$('.paired'),cloud=$('.particles'),depth=$('#depth')
 let index=0
 const press=(nodes,k,i)=>nodes.forEach(b=>b.setAttribute('aria-pressed',+b.dataset[k]===i))
 const change=value=>{
  split.value=value
  split.setAttribute('aria-valuetext',value+'% model, '+(100-value)+'% photograph')
  plate.style.setProperty('--split',value+'%')
  plate.querySelector('.seam').hidden=value===0||value===100
  const badge=plate.querySelectorAll('.study-badges span')
  badge[0].hidden=value<25;badge[1].hidden=value>77
  press($$('[data-amount]'),'amount',value===0||value===100?value:50)
 }
 function choose(i){
  index=i
  press($$('[data-detail]'),'detail',i)
  let [,scale,u,v,k]=focus[i]
  plate.style.setProperty('--zoom',scale)
  plate.style.setProperty('--ux',u*100+'%')
  plate.style.setProperty('--uy',v*100+'%')
  onSelect?.(k)
 }
 split.oninput=()=>change(+split.value)
 for(let b of $$('[data-amount]'))b.onclick=()=>change(+b.dataset.amount)
 for(let b of $$('[data-detail]'))b.onclick=()=>choose(+b.dataset.detail)
 $('#study-method').ontoggle=e=>{
  if(e.target.open)e.target.scrollIntoView({block:'nearest'})
 }
 change(50);choose(0)
 return {$,$$,split,plate,cloud,depth,press,choose,change,get index(){return index},refocus:next=>{focus=next;choose(index)}}
}
export function prepareFacade(modal,east=false){
 const focus=areas(east)
 let camera=null,dead=false
 const tools=pairTools(modal,focus,k=>camera?.select(k))
 const {$,$$,plate,cloud,depth,press,choose}=tools
 const cleanupFit=setupFit(modal,east)
 let loading=false
 async function activate(i){
  press($$('[data-mode-index]'),'modeIndex',i)
  plate.hidden=i!==0;cloud.hidden=i!==1
  $('.fit-plot').hidden=i!==2
  $('#paired-info').hidden=i!==0;$('#sample-info').hidden=i!==1
  $('#fit-info').hidden=i!==2
  $('.study-foci').hidden=i===2
  $('.fit-label').hidden=i!==2
  if(i!==1)return
  if(camera){camera.update();return}
  if(loading)return
  loading=true
  try{
   const points=await dataset(east)
   if(dead)return
   camera=inspector(cloud.querySelector('canvas'),points)
   if(tools.index)camera.select(focus[tools.index][4])
   $('#cloud-state').hidden=true
   $('#save-points').disabled=false
   $('#save-points').onclick=camera.save
   depth.onclick=()=>{
    const on=depth.getAttribute('aria-pressed')==='false'
    camera.depth(on)
    depth.setAttribute('aria-pressed',on);$('.palette').hidden=!on
   }
   for(let b of $$('[data-cloud]'))b.onclick=()=>b.dataset.cloud==='home'?choose(0):camera.magnify(b.dataset.cloud==='in'?1.27:1/1.27)
  }catch(e){if(!dead)$('#cloud-state').textContent='3D points unavailable in this browser.'}
  finally{loading=false}
 }
 for(let b of $$('[data-mode-index]'))b.onclick=()=>activate(+b.dataset.modeIndex)
 return ()=>{dead=true;cleanupFit();camera?.dispose()}
}
