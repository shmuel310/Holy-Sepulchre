import {photos,link,references} from './library.js'
import {icon} from './icons.js'
import {resource} from './engine.js'
import {pairTools} from './facade.js'
import {atlasHere,drumDetail} from './studyLinks.js'
const names=['vault-west','vault-south']
// The two dome views include the first photographs of bays 8 and 11.
const details=[8,11]
const shots=['onion23','onion18']
const focus=[
 ['Whole view',[1,.5,.5],[1,.5,.5]],
 ['Oculus',[2.87,.53,0],[3.02,.547,0]],
 ['Stars',[3.7,.808,.337],[3.352,.654,.368]],
 ['Lamps',[4.034,.166,.461],[3.912,.62,.43]]
]
export const vaultPage=()=>`
 <div class="modal-scroll facade-body vault-body">
 <div class="facade-layout">
  <div class="paired-pane">
   <div class="study-tool" role="group" aria-label="Choose a camera">${['From the west','From the south'].map((m,j)=>`<button aria-pressed="${!j}" data-lens="${j}">${m}</button>`).join('')}</div>
   <figure class="study-window paired">
    <div class="study-clip">
     <div class="render-pair">
      <img alt="Model of the Rotunda seen from below the dome" src="${resource('data/plans/vault-'+shots[0]+'.webp')}">
      <div class="paired-over"><img alt="${photos[names[0]].title}" src="${resource('data/photos/'+names[0]+'.webp')}"></div>
     </div>
     <div class="study-badges" aria-hidden="true"><span>Model</span><span>2019</span></div>
    </div>
    <div class="seam">${icon('split')}</div>
    <input type="range" id="facade-divider" min="0" max="100" value="50" step="1" aria-label="Fraction of the 3D rendering visible">
   </figure>
   <div class="study-foci" role="group" aria-label="Focus on a feature">${focus.map(([title],j)=>`<button data-detail="${j}" aria-pressed="${!j}">${title}</button>`).join('')}</div>
  </div>
  <div class="facade-side study-side">
    <div class="subtext">Anastasis · Jerusalem</div>
    <h3>Counting the stars</h3>
    <p>Drag the divider across the dome. The model is on the left. On the right is a photograph from April 2019.</p>
    <p>Find a golden ray and look just underneath its tip. Two stars sit above a row of three, then five. This pattern repeats twelve times around the dome.</p>
    <div class="study-tool" role="group" aria-label="Divider position">${['Model','Compare','Photo'].map((v,i)=>`<button data-amount="${100-i*50}">${v}</button>`).join('')}</div>
    <p class="facade-byline">${link('Bahnfrend · 2019 '+icon('leave'),photos[names[0]].href)} &nbsp;·&nbsp; ${link('CC BY-SA 4.0',photos[names[0]].terms)}</p>
    <div class="study-links">
     ${atlasHere()?'<a class="vault-register" href="rotunda.html#view?camera='+shots[0]+'" target="_blank" rel="noopener">'+icon('cloud')+'Compare 13 photographs '+icon('leave')+'</a>':''}
     ${atlasHere()?'<a class="arcade-study" href="supports.html" target="_blank" rel="noopener">'+icon('ruler')+'Measure the arcade '+icon('leave')+'</a>':''}
     ${atlasHere()?'<a class="drum-study" href="'+drumDetail(details[0])+'" target="_blank" rel="noopener">'+icon('compare')+'Compare an arch in this photo '+icon('leave')+'</a>':''}
     ${document.body.classList.contains('static')?'':'<button data-go="arch-study">'+icon('orbit')+'Inspect the twenty arches'+icon('next')+'</button>'}
     <button data-place="rotunda">${icon('walk')}Visit the Rotunda${icon('next')}</button>
     <button data-image="vault-eye">${icon('photo')}Look at the skylight${icon('next')}</button>
    </div>
    <details id="study-method">
     <summary>How we matched the dome</summary>
     <p>We aligned 21 photographs with COLMAP. The positions of shared features suggest the curve of the inner vault and the spacing of the lamp openings.</p>
     <p>A ${link('published estimate',references.chapels[3])} puts the dome at about 20.5 m across and 34 m high. Our model spans roughly 21 m inside and reaches the skylight at about 34 m.</p>
     <p>For this comparison we adjusted the virtual lenses against the model. Look for small differences at the arches and the lantern above the shrine. The photographs also show how exposure changes the appearance of the gilding.</p>
     <button class="inline-action" data-go="credits">Image sources and licences ${icon('arrow')}</button>
    </details>
  </div>
 </div>
 </div>`
export function prepareVault(modal){
 const images=modal.querySelectorAll('.render-pair img')
 const doors=modal.querySelectorAll('[data-lens]')
 const at=i=>focus.map(([title,...poses])=>[title,...poses[i]])
 const tools=pairTools(modal,at(0))
 for(let b of doors)b.onclick=()=>{
   const k=+b.dataset.lens,photo=photos[names[k]]
   if(b.getAttribute('aria-pressed')==='true')return
   for(let d of doors)d.setAttribute('aria-pressed',b===d)
   images[0].src=resource('data/plans/vault-'+shots[k]+'.webp')
   images[1].src=resource('data/photos/'+names[k]+'.webp')
   images[1].alt=photo.title
   modal.querySelector('.facade-byline a').href=photo.href
   const link=modal.querySelector('.vault-register')
   if(link)link.href='rotunda.html#view?camera='+shots[k]
   const detail=modal.querySelector('.drum-study')
   if(detail)detail.href=drumDetail(details[k])
   tools.refocus(at(k))
 }
}
