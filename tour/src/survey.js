import {link,references} from './library.js'
import {resource} from './engine.js'
import {icon} from './icons.js'
import {portCuts,chapelDatum,register120,register130,entranceSection,rock120,rock130,fabric120,boundary,passage,innerWall,tombWall} from '../model/measures.mjs'

const drawings={
 120:{reg:register120,rock:rock120,early:fabric120,ref:'shrine',title:'Lampropoulos et al., 2022 · Fig. 2',terms:'4.0',text:'Notice the tilt of the burial bench. Three areas of surviving rock appear in amber. Green marks what the authors suggest may survive of the 10th–12th century shrine.'},
 130:{reg:register130,rock:rock130,early:[],ref:'ntua',title:'Georgopoulos et al., 2017 · Fig. 14',terms:'3.0',text:'Follow the rock to either side of the chamber. The radar study shows two blocks. In the published plan, blue marks masonry and yellow marks the mortar behind the facing stones.'}
}
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
function outline(h){
 const u=h/100+chapelDatum, r=.258, H=1.173
 const t=.5-.5*Math.sqrt(1-clamp((u-H)/r,0,1)**2)
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const [a,b,c,d]=passage
 return [...boundary.slice(0,6),...entranceSection(u,0).reverse(),
  ...innerWall.slice(0,7).reverse(),mix(b,c,t),mix(a,d,t),...tombWall,
  mix(d,a,t),mix(c,b,t),...innerWall.slice(7).reverse(),...entranceSection(u,1),...boundary.slice(6)]
}
function plate(h){
 const {reg,rock,early}=drawings[h]
 const {x,z,width:w,height:d,ppm:s}=reg
 const unit=s/233.5
 const path=arr=>'M'+arr.map(a=>a.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z'
 const trace=pts=>path(pts.map(([a,b])=>[x+a*s,z+b*s]))
 const wall=trace(outline(h))+portCuts(h/100+chapelDatum).map(trace).join('')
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
     <g transform="translate(${46*unit} ${d-44*unit}) scale(${unit})" fill="#453722" font-family="Sans" font-size="36" font-weight="600">
       <path d="M0 -16V0H233.5V-16M116.75 -11V0" stroke="currentColor" stroke-width="4" fill="none"/>
       <text x="259" y="6">1 m</text>
     </g>
    </svg>
    <img class="plan-print" alt="Published diagram of the masonry and the radar interpretation of the surviving rock." src="${resource('data/plans/survey'+h+'.webp')}">
  </div>`
}
const heights=[120,130]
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
    <span class="study-hint">Drag the divider or use the arrow keys</span>
    <button id="layer-key" aria-pressed="true">${icon('focus')}<span>Colours</span></button>
   </div>
  </div>
  <div class="study-side">
    <div class="subtext">Height above chapel floor</div>
    <div class="quality">${heights.map(h=>`<button data-survey="${h}" aria-pressed="${h===120}">${(h/100).toFixed(2)} m</button>`).join('')}</div>
    <p>The short passage links the Chapel of the Angel on the right to the burial chamber on the left.</p>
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
   <p>Each plan uses its own scale bar. The model follows the lower plan. The hatched cut and coloured areas are traced interpretations. Imperfect alignment reflects differences between the drawings and the reconstruction.</p>
 </div>
</div>`
export function prepareStudy(modal){
 const $=s=>modal.querySelector(s)
 const $$=s=>Array.from(modal.querySelectorAll(s))
 const input=$('#reveal'),view=$('.study-window'),lens=$('#magnify'),layers=$('#layer-key')
 const zoomPositions=document.createElement('div')
 zoomPositions.className='study-foci'
 zoomPositions.innerHTML=['Tomb','Passage','Chapel'].map((k,i)=>`<button data-target="${i}" aria-pressed="${i===0}">${k}</button>`).join('')
 zoomPositions.hidden=true
 $('.study-foot').after(zoomPositions)
 for(let b of $$('[data-target]'))b.onclick=()=>{
   for(let q of $$('[data-target]'))q.setAttribute('aria-pressed',b===q)
   view.style.setProperty('--cx',['7.2%','40.3%','83.2%'][b.dataset.target])
 }
 lens.onclick=()=>{
   const on=view.classList.toggle('detail')
   lens.setAttribute('aria-pressed',on)
   lens.innerHTML=icon(on?'shrink':'zoom')+'<span>'+(on?'Fit plan':'Enlarge')+'</span>'
   zoomPositions.hidden=!on
 }
 layers.onclick=()=>{
   let on=!view.classList.toggle('no-overlay')
   layers.setAttribute('aria-pressed',on)
 }
 function split(n){
   input.value=n
   input.setAttribute('aria-valuetext',n+'% model, '+(100-n)+'% published plan')
   view.style.setProperty('--split',n+'%')
   $('.seam').hidden=n===0||n===100
   for(let b of $$('[data-reveal]'))b.setAttribute('aria-pressed',b.dataset.reveal===(n===0?'0':n===100?'100':'50'))
 }
 input.oninput=()=>split(+input.value)
 for(let b of $$('[data-reveal]'))b.onclick=()=>split(+b.dataset.reveal)
 for(let b of $$('[data-survey]'))b.onclick=()=>{
   const h=+b.dataset.survey
   for(let q of $$('[data-survey]'))q.setAttribute('aria-pressed',b===q)
   $('.study-clip').innerHTML=plate(h)
   $('.study-key').innerHTML=key(h)
   $('.study-story').textContent=drawings[h].text
   $('#study-source').innerHTML=source(h)
 }
 split(50)
}
