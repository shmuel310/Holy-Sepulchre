import {sectionLayout,prepareSections} from './sectionStudy.js'
import {link,references} from './library.js'
import {resource,bytes} from './engine.js'
import {icon} from './icons.js'
import {shrineCut,chapelDatum,register120,register130,rock120,rock130,fabric120} from '../model/measures.mjs'

const paper={ref:'sections',title:'Papadopoulou et al., 2022 · Fig. 5',terms:'4.0'}
const drawings={
 floor:{...paper,file:'openrooms',width:544,height:290,label:'Paving',
   alt:'Floor view with the stone case at the centre of four pale petals. The burial chamber sits at an angle to the chapel.',
   text:'Follow the dark inlay around the four white petals. The arms of the cross taper toward the passage. The burial bench lies at an angle to the paving.',
   detail:'We aligned the two rooms together using 31 points on the plans. The typical difference is about six pixels in the printed image. The floor pattern also uses this image as a reference.'},
 vault:{...paper,file:'openroof',width:319,height:310,label:'Vaults',
   alt:'Lengthwise view into both chambers. An octagonal drum rises above the Tomb. A separate domed vault covers the Chapel of the Angel.',
   text:'Look above the two doorways. The Tomb widens into an octagon above the carved frieze. Compare its columns with the much taller shafts of the chapel.',
   detail:'We estimated the viewing angle from 24 points on the printed image. The two cuts differ at the edges. The upper openings and decoration are partly inferred from other views.'},
 120:{reg:register120,rock:rock120,early:fabric120,ref:'shrine',title:'Lampropoulos et al., 2022 · Fig. 2',terms:'4.0',text:'Notice the tilt of the burial bench. Three areas of surviving rock appear in amber. Green marks what the authors suggest may survive of the 10th–12th century shrine.'},
 130:{reg:register130,rock:rock130,early:[],ref:'ntua',title:'Georgopoulos et al., 2017 · Fig. 14',terms:'3.0',text:'The section passes just above our estimate for the low doorway, separating the two rooms. The published plan shows their connection and the radar study identifies two rock blocks. In the published plan, blue marks masonry and yellow marks the mortar behind the facing stones.'}
}
function roomFile(h,furnished){
 return resource('data/plans/'+drawings[h].file+(furnished?'-lit':'')+'.webp')
}
function plate(h,furnished=false){
 const room=drawings[h]
 if(room.file)return `<div class="plate" style="aspect-ratio:${room.width}/${room.height}">
    <img class="plan-render" alt="Reconstruction. ${room.alt}" src="${roomFile(h,furnished)}">
    <img class="plan-print" alt="Published NTUA model. ${room.alt}" src="${resource('data/plans/ntua-'+h+'.webp')}">
  </div>`
 const {reg,rock,early}=drawings[h]
 const {x,z,width:w,height:d,ppm:s}=reg
 const unit=s/233.5
 const path=arr=>'M'+arr.map(a=>a.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z'
 const trace=pts=>path(pts.map(([a,b])=>[x+a*s,z+b*s]))
 const [outline,voids]=shrineCut(h/100+chapelDatum)
 const wall=trace(outline)+voids.map(trace).join('')
 const toPath=pts=>pts.map(path).join(' ')
 // Surface geometry comes from a vertical orthographic view of our model.
 // The cut fill is a separate, clearly keyed vector drawing above that view.
 return `<div class="plate" style="aspect-ratio:${w}/${d}">
    <img class="plan-render" alt="Model from above, showing the angled chamber on the left and the Chapel of the Angel on the right." src="${resource('data/plans/study'+h+'.webp')}">
    <svg class="foil" viewBox="0 0 ${w} ${d}" aria-hidden="true">
     <defs>
      <pattern id="hatch" width="${11*unit}" height="${11*unit}" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
       <rect width="100%" height="100%" fill="#d3c1a4"/>
       <path d="M0 0 V${11*unit}" stroke="#90754d" opacity=".39" stroke-width="${unit*2.8}"/>
      </pattern>
      <clipPath id="stone-mask"><path clip-rule="evenodd" d="${wall}"/></clipPath>
     </defs>
     <path d="${wall}" fill-rule="evenodd" fill="url(#hatch)" stroke="#594432" stroke-width="${3*unit}"/>
     <g class="plate-keys" clip-path="url(#stone-mask)" stroke-width="${2*unit}">
      <path d="${toPath(rock)}" fill="#efae36" stroke="#784103"/>
      ${early.length?`<path d="${toPath(early)}" fill="#91a87d" stroke="#465030"/>`:''}
     </g>
    </svg>
    <div class="metric-scale" style="width:${100*s/w}%" role="img" aria-label="Scale bar representing one metre"><i></i><span>1 m</span></div>
    <img class="plan-print" alt="Published diagram of the masonry and the radar interpretation of the surviving rock." src="${resource('data/plans/survey'+h+'.webp')}">
  </div>`
}
const views=[120,130,'floor','vault']
const source=h=>{
 const {title,ref,terms}=drawings[h]
 return `${link(title+' '+icon('leave'),references[ref][3])} <span>·</span> ${link('CC BY '+terms,'https://creativecommons.org/licenses/by/'+terms+'/')}`
}
const key=h=>`<span><i></i>Surviving rock</span>${h===120?'<span><i class="olive"></i>Possible earlier masonry</span>':''}`
export const comparison=()=>`<div class="modal-scroll study">
 <div class="study-pair">
  <div class="study-visual">
   <div class="study-tool">
     <button data-reveal="100">3D model</button>
     <button data-reveal="50">${icon('compare')}Compare</button>
     <button data-reveal="0">Survey plan</button>
   </div>
   <figure class="study-window">
    <div class="study-clip">${plate(120)}</div>
    <div class="seam">${icon('split')}</div>
    <input type="range" id="reveal" min="0" max="100" value="50" step="1" aria-label="Fraction of the model visible">
   </figure>
   <div class="study-foot">
    <button id="magnify" aria-pressed="false">${icon('zoom')}<span>Enlarge</span></button>
    <button id="sc-open">${icon('ruler')}<span>Plan ruler</span></button>
    <span class="study-hint" hidden>Drag the divider or use the arrow keys</span>
    <button id="layer-key" aria-pressed="true">${icon('focus')}<span>Colours</span></button>
   </div>
  </div>
  <div class="study-side">
    <div class="subtext">Compare sections</div>
    <div class="quality">${views.map(h=>`<button data-survey="${h}" aria-pressed="${h===120}">${drawings[h].label||((h/100).toFixed(2)+' m')}</button>`).join('')}</div>
    <p class="study-intro"></p>
    <p class="study-story" aria-live="polite">${drawings[120].text}</p>
    <div class="study-key">${key(120)}</div>
    <div class="study-links">
     <button data-place="chapel-of-the-angel">${icon('walk')}Visit the chapel ${icon('next')}</button>
     <button data-slice="edicule" class="show-shrine">${icon('layers')}Explore in cutaway ${icon('next')}</button>
     <button data-place="tomb">${icon('walk')}Enter the Tomb ${icon('next')}</button>
    </div>
  </div>
 </div>
 <div class="study-credit">
   <div><b>Published plan</b><div id="study-source">${source(120)}</div></div>
   <p class="study-method"></p>
 </div>
 ${sectionLayout()}
</div>`
// The two oblique halves need separate vertical centres when enlarged.
// Anchors are percentages of the full plate, prior to the 2.16× zoom.
const targets={
 plan:[['Tomb',7.2,50],['Passage',40.3,50],['Chapel',83.2,50]],
 floor:[['Tomb',0,50],['Passage',26,50],['Chapel',82,50]],
 vault:[['Tomb',0,83],['Passage',35,93],['Chapel',94,97],['Drum',0,0],['Dome',90,16]]
}
export function prepareStudy(modal,section,initial,launch){
 const $=s=>modal.querySelector(s)
 const $$=s=>Array.from(modal.querySelectorAll(s))
 const input=$('#reveal'),view=$('.study-window'),lens=$('#magnify'),layers=$('#layer-key')
 const zoom=document.createElement('div'),cut=$('.show-shrine')
 let current=120,focus=0,colours=true,furnished=section?!section.cleared:false
 zoom.className='study-foci'
 zoom.hidden=true
 $('.study-foot').after(zoom)
 function centre(i){
   const foci=targets[current]||targets.plan
   focus=i
   if(!foci[i])focus=0
   for(let b of $$('[data-target]'))b.setAttribute('aria-pressed',+b.dataset.target===focus)
   view.style.setProperty('--cx',foci[focus][1]+'%')
   view.style.setProperty('--cy',foci[focus][2]+'%')
 }
 lens.onclick=()=>{
   const on=view.classList.toggle('detail')
   lens.setAttribute('aria-pressed',on)
   lens.innerHTML=icon(on?'shrink':'zoom')+'<span>'+(on?'Fit view':'Enlarge')+'</span>'
   zoom.hidden=!on
 }
 function layer(){
   const room=!!drawings[current].file
   if(room)$('.plan-render').src=roomFile(current,furnished)
   view.classList.toggle('no-overlay',!room&&!colours)
   cut.toggleAttribute('data-clear',room&&!furnished)
   layers.setAttribute('aria-pressed',room?furnished:colours)
   layers.querySelector('span').textContent=room?'Furnishings':'Colours'
 }
 layers.onclick=()=>{
   if(drawings[current].file)furnished=!furnished
   else colours=!colours
   layer()
   if(+input.value===0)split(50)
 }
 function split(n){
   input.value=n
   const ref=drawings[current].file?'NTUA view':'published plan'
   input.setAttribute('aria-valuetext',n+'% model, '+(100-n)+'% '+ref)
   view.style.setProperty('--split',n+'%')
   $('.seam').hidden=n===0||n===100
   for(let b of $$('[data-reveal]'))b.setAttribute('aria-pressed',b.dataset.reveal===(n===0?'0':n===100?'100':'50'))
 }
 input.oninput=()=>split(+input.value)
 for(let b of $$('[data-reveal]'))b.onclick=()=>split(+b.dataset.reveal)
 function choose(h){
   const d=drawings[h],vault=h==='vault'
   if(current!==h)$('.study-clip').innerHTML=plate(h,furnished)
   current=h
   $('#sc-open').hidden=!!d.file
   $('.study-hint').hidden=!d.file
   for(let q of $$('[data-survey]'))q.setAttribute('aria-pressed',q.dataset.survey===String(h))
   $('.study-visual').classList.toggle('vaults',vault)
   $('.study-key').innerHTML=d.file?'':key(h)
   $('.study-intro').textContent=d.file
      ?'These views from the National Technical University of Athens (NTUA) show the rooms without movable fittings. Add the furnishings to see how they change the space.'
      :'The cut is '+(h/100).toFixed(2)+' m above the chapel floor. A short passage connects the chapel on the right to the Tomb on the left.'
   $('.study-story').textContent=d.text
   $('.study-credit b').textContent=d.file?'Published view · NTUA':'Published plan'
   $('.study-method').textContent=d.detail||'Each plan uses its own scale bar. The model follows the lower plan. The hatched cut and coloured areas are traced interpretations. The drawings and the reconstruction differ in places.'
   $('#study-source').innerHTML=source(h)
   $('[data-reveal="0"]').textContent=d.file?'NTUA view':'Survey plan'
   cut.dataset.axis=vault?'length':'horizontal'
   cut.dataset.height=d.file?'':String(h/100+chapelDatum)
   const foci=targets[h]||targets.plan
   zoom.innerHTML=foci.map(([k],i)=>`<button data-target="${i}">${k}</button>`).join('')
   for(let b of $$('[data-target]'))b.onclick=()=>centre(+b.dataset.target)
   centre(focus)
   layer()
   split(+input.value)
 }
 for(let b of $$('[data-survey]'))b.onclick=()=>choose(+b.dataset.survey||b.dataset.survey)
 choose(section?.lengthwise?'vault':section?.cleared?'floor':section?.cut>1.361?130:120)
 split(50)
 const comparison=$('.study-pair'),credits=$('.study-credit')
 const sc=prepareSections(modal,drawings,launch,h=>{
   comparison.hidden=credits.hidden=false
   choose(h)
   $('.modal-scroll').scrollTop=0
   $('#sc-open').focus({preventScroll:true})
 },{resource,bytes})
 function enter(start){
   comparison.hidden=credits.hidden=true
   sc.open(start)
 }
 $('#sc-open').onclick=()=>enter({h:current})
 if(initial)enter(initial)
 return sc.destroy
}
