// Each comparator uses the same camera parameters as the source study.
// Image coordinates below keep landmarks centred in the zoomed frame.
import {icon} from './icons.js'
import {photos,link,references} from './library.js'
import {pairTools} from './facade.js'
import {resource} from './engine.js'
const views=[
 {name:'South-east arcade',shot:'dome15',photo:'ring-portico',visit:'arch-bays',
  title:'Two levels of arches',
  note:'Begin at the gold screen. Two slender shafts stand to its left. Trace the underside of the lower arch across to the first broad column, then look up for the thin gallery rail.',
  why:'The floor and the first row of columns helped place the camera. The upper arcade offers another check. Its proportions are less certain than the positions of the bases.',
  details:[['Bases',2.47,.58,1],['Leaves',2.88,.63,.262],['Rail',3.43,.213,.018]]},
 {name:'Cross on the plinth',shot:'dome14',photo:'ring-shaft',visit:'pier-cross',
  title:'Four flared arms',
  note:'Look just above the lowest step. A cross stands out from the square face. The long shadow below the moulding changes the apparent depth of the carving.',
  why:'The survey plan fixes the centre of the column. We traced the steps, the outline of the cross and the two doors from photographs. The depth of the relief is estimated.',
  details:[['Cross',4.41,.507,.963],['Steps',3.24,.505,1],['Neck',2.46,.5,.216]]},
 {name:'Carved capital',shot:'dome10',photo:'ring-carving',visit:'leaf-capital',ratio:1280/855,
  title:'A corner in relief',
  note:'Start at the rounded neck. Watch the leaves fan out from narrow stalks below the paired scrolls. On the right the scroll nearly disappears behind the crest of the leaf.',
  why:'The round collar and three visible corners guide this camera. We modelled a repeating design from several photographs. We cannot identify the exact column in this close-up, so we show a comparable north-west capital.',
  details:[['Folds',2.81,.456,.418],['Scroll',3.36,.363,.14],['Neck',2.31,.444,.809]]},
 {name:'North-west aisle',shot:'dome16',photo:'ring-lit',visit:'pier-cross',
  title:'The light over the door',
  note:'A small opening lights the door between the shafts. The doorway sits below a second, shallower relieving arch. Look for a red cable that bends upwards at the opening.',
  why:'Small doors, lamp fittings and cables belong to different repairs. Details behind the columns are partly hidden, and the brightness of the lights varies between visits.',
  details:[['Door',2.66,.523,.83],['Opening',3.77,.524,.478],['Shaft',2.35,.313,.51]]},
 {name:'Beside the north pier',shot:'dome17',photo:'ring-pier',visit:'pier-cross',
  title:'Where the rhythm changes',
  note:'Compare the round shaft with the broad pier on its right. The supporting face changes shape, but the ledge above continues around the Rotunda.',
  why:'The positions of the supports follow the ground plan. The arrangement of equipment behind the parapet is less certain. The model draws on photographs made at different times.',
  details:[['Pier',2.26,.944,.382],['Cross',4.02,.268,.983],['Head',2.61,.299,.187]]},
 {name:'From the gallery',shot:'onion38',photo:'above',visit:'above-edicule',ratio:2/3,
  title:'Before the restoration',
  note:'The 2010 photograph shows the roof before the restoration of 2016–17. Look at the metal cap of the lantern, then find the round opening above the Chapel of the Angel.',
  why:'The camera is estimated from the lantern and the parapet. In the model the lantern has its later painted finish and an enclosure surrounds the roof opening. The virtual gallery walk starts at a slightly different position.',
  details:[['Lantern',2.56,.283,.009],['Roof',2.44,.429,.4],['Gallery',3.94,.88,.012]]},
 {name:'Across to the organ',shot:'northBay9',photo:'ring-west',visit:'above-edicule',ratio:1280/853,
  title:'Beyond the shrine',
  note:'The upper arches at the right frame pale organ pipes. Find the curve of the cornice beneath them. The people in the photograph help to show the scale of the room.',
  why:'The shrine walls and the line of the arches guided this match. We can see part of the case and the front rows of pipes. The hidden ranks and their spacing are interpretations.',
  details:[['Pipes',3.22,.915,.046],['Cornice',3.11,.902,.305],['Parapet',2.01,.383,.056]]}
]
const startAt=place=>Math.max(0,views.findIndex(q=>q.visit===place))
const plateURL=k=>resource('data/plans/arcade-'+k+'.webp')
const photoURL=k=>resource('data/photos/'+k+'.webp')
const details=v=>[['Full view',1,.5,.5],...v.details]
function annotation(v,i){
 const p=photos[v.photo]
 return `<div class="subtext">Rotunda · View ${i+1} of ${views.length}</div>
    <h3>${v.title}</h3><p>${v.note}</p>
    <p class="facade-byline">${link(p.author+' · '+p.date+' '+icon('leave'),p.href)} &nbsp;·&nbsp; ${link(p.license,p.terms)}</p>`
}
export function arcadePage(place){
 const i=startAt(place),v=views[i],photo=photos[v.photo]
 return `<div class="modal-scroll facade-body arcade-body">
 <div class="facade-layout">
   <div class="paired-pane" style="--proportion:${v.ratio||1280/1707}">
    <div class="arcade-cameras">
     <button data-step="-1" aria-label="Previous photograph">${icon('prev')}</button>
     <label><select aria-label="Choose an arcade view">${views.map((q,j)=>`<option value="${j}"${j===i?' selected':''}>${q.name}</option>`).join('')}</select>${icon('down')}</label>
     <button data-step="1" aria-label="Next photograph">${icon('next')}</button>
    </div>
    <figure class="study-window paired">
     <div class="study-clip">
      <div class="render-pair">
       <img alt="Model · ${v.name}" src="${plateURL(v.shot)}">
       <div class="paired-over"><img alt="${photo.title}" src="${photoURL(v.photo)}"></div>
      </div>
      <div class="study-badges" aria-hidden="true"><span>Model</span><span>${photo.date}</span></div>
     </div>
     <div class="seam">${icon('split')}</div>
     <input type="range" id="facade-divider" min="0" max="100" value="50" step="1" aria-label="Fraction of the 3D rendering visible">
    </figure>
    <div class="study-foci" role="group" aria-label="Focus on a feature">${details(v).map(([title],j)=>`<button data-detail="${j}" aria-pressed="${!j}">${title}</button>`).join('')}</div>
   </div>
   <div class="facade-side study-side">
    <div class="arcade-note" aria-live="polite">${annotation(v,i)}</div>
    <div class="study-tool" role="group" aria-label="Divider position">${['Model','Compare','Photo'].map((m,i)=>`<button data-amount="${100-i*50}">${m}</button>`).join('')}</div>
    <p>Drag the divider or use the arrow keys to compare. Choose a detail to move closer.</p>
    <div class="study-links">
      <button data-place="${v.visit}">${icon('walk')}Visit in 3D${icon('next')}</button>
      <button data-image="${v.photo}">${icon('photo')}Open photo${icon('next')}</button>
    </div>
    <details id="study-method">
     <summary>How we matched the view</summary>
     <p id="arcade-view-info">${v.why}</p>
     <p>We located the supports on ${link('Harvey’s 1935 plan',references.harvey[3])}. The recorded diameters and lengths of two north-east shafts come from ${link('Coüasnon’s study',references.couasnon[3])}.</p>
     <p>We fitted camera positions and a common lens to 138 landmarks in four photographs by Fallaner. The fit helped us draw the arches. There are larger differences at their crowns. These comparisons use photographs that also informed the model.</p>
     <button class="inline-action" data-go="sources">Measurements and sources ${icon('arrow')}</button>
    </details>
   </div>
 </div></div>`
}
export function prepareArcade(modal,place){
 const get=s=>modal.querySelector(s),all=s=>Array.from(modal.querySelectorAll(s))
 let i=startAt(place)
 const tools=pairTools(modal,details(views[i]))
 const pane=get('.paired-pane'),select=get('.arcade-cameras select'),side=get('.facade-side')
 const [a,b]=all('.render-pair img')
 function choose(j){
   i=(j+views.length)%views.length
   const v=views[i],photo=photos[v.photo]
   select.value=String(i)
   pane.style.setProperty('--proportion',v.ratio||1280/1707)
   const next=details(v)
   all('[data-detail]').forEach((button,n)=>button.textContent=next[n][0])
   tools.choose(0);tools.refocus(next)
   // Do not leave the previous plate at the new aspect during a slow load.
   for(let [im,alt,src] of [[a,'Model · '+v.name,plateURL(v.shot)],[b,photo.title,photoURL(v.photo)]]){
      im.style.visibility='hidden'
      im.onload=im.onerror=()=>{im.style.visibility=''}
      im.alt=alt;im.src=src
   }
   get('.study-badges span+span').textContent=photo.date
   side.querySelector('[data-image]').dataset.image=v.photo
   side.querySelector('[data-place]').dataset.place=v.visit
   get('.arcade-note').innerHTML=annotation(v,i)
   get('#arcade-view-info').textContent=v.why
 }
 select.onchange=()=>choose(+select.value)
 for(const b of all('.arcade-cameras button'))b.onclick=()=>choose(i+Number(b.dataset.step))
}
