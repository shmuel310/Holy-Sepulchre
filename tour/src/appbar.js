import {lampViews} from './lamps.mjs'
import {atlasHere,drumDetail} from './studyLinks.js'
import {spheres} from './sphereStops.mjs'
import {resource} from './engine.js'
import {icon} from './icons.js'
import {button,padded} from './guide.js'
import {byId,byTour} from './stops.mjs'
import {cuts,levelFor,sectionLevel,station,cutLabel} from './studio.js'
const $=s=>document.querySelector(s)
export function paintCard(ctrl,guide,{active,tour,saved,minimized,free},settings){
 const state=ctrl.state
 const now=$('#now'),section=$('#cut'),itinerary=byTour[tour],s=station(active)
 // The card is replaced on arrival. Keep keyboard users on the same action
 // even when moving between a voiced stop and a timed reading.
 const focused=now.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')?document.activeElement:null
 const action=focused?.dataset.go
 $('#open-sphere').hidden=!state.intro&&!spheres.includes(active)
 const i=itinerary?.stops.indexOf(active)
 const intro=state.intro,walk=state.mode==='interior'
 document.body.classList.toggle('guided',!!itinerary)
 document.body.classList.toggle('free',free)
 document.body.classList.toggle('tiny-card',minimized)
 document.body.classList.toggle('bay-view',!!(state.bay||state.lamp))
 section.hidden=state.mode!=='section'
 if(!section.hidden){
   const key=state.level,special=key==='edicule',long=!!state.lengthwise
   const h=long?state.depth:state.cut-(cuts[key]?.offset||0),lo=long?-1.8:special?.2:-10.5,hi=long?1.8:special?13.3:39.6
   const title=long?'Offset from centre':special?'Above chapel floor':'Height from main floor'
   const label=long?'Cut position in metres, north to south across the Edicule':'Horizontal cut height in metres from the '+(special?'chapel':'main')+' floor'
   const modes=special?`<div class="cut-modes">
     <div role="group" aria-label="Cut direction"><button data-go="horizontal" aria-pressed="${!long}">Horizontal</button>
     <button data-go="lengthwise" aria-pressed="${long}">Lengthwise</button></div>
     <button data-go="fittings" aria-pressed="${!state.cleared}" title="Show movable objects inside the two rooms">${icon('focus')}Furnishings</button>
    </div>`:''
   section.innerHTML=`<div class="section-info"><span>${title}</span>${special?button('survey','Compare with survey','compare'):''}<output for="cut-height" id="height">${cutLabel(h,long)}</output></div>
    <input id="cut-height" type="range" aria-label="${label}" aria-valuetext="${cutLabel(h,long)}" min="${lo}" max="${hi}" step="${long?'.05':'.1'}" style="--time:${100*(h-lo)/(hi-lo)}%" value="${h.toFixed(long?2:1)}">
    ${modes}
    <div id="levels">${Object.entries(cuts).map(([k,s])=>`<button data-slice="${k}" aria-pressed="${k===key}">${s.title}</button>`).join('')}</div>`
 }
 const compare=s?.type==='orbit'?button('skyline','Compare the roof photographs','compare'):s?.excavation?button('excavation','Study the excavation','layers'):active==='rotunda'||active==='gallery-vault'?button('vault','Compare the dome','compare'):s?.arcade?button('arcade','Compare the arcades','compare'):active==='edicule'?button('shrine','Compare the Edicule entrance','compare'):['chapel-of-the-angel','myrrh-bearers'].includes(active)?button('lowdoor','Compare the low door','compare'):(active==='tomb'||s?.shrine)?button('survey','Compare survey plans','compare'):['courtyard','portals','ladder'].includes(active)?button('facade','Compare the entrance','compare'):''
 const resume=saved?`<button class="pill resume" data-go="resume">${icon('play')}Return to tour</button>`:''
 now.hidden=true
 now.className=''
 if(state.lamp){
   now.hidden=false
   now.className='bay-bar lamp-bar glass'
   const label=ctrl.pendingFittings?'Loading…':'2018 estimate'
   now.innerHTML=`<div class="bay-nav">
     ${button('lamp-prev','Previous detail · [','prev')}
     <div class="bay-title"><span>Edicule · ${padded(state.lamp)} / ${padded(lampViews.length)}</span>
       <strong>${lampViews[state.lamp-1].title}</strong></div>
     ${button('lamp-next','Next detail · ]','next')}
   </div>
   <div class="bay-options" role="group" aria-label="Metalwork study">
     <button data-go="lamp-original" aria-pressed="${!state.estimate}">5.1</button>
     <button data-go="lamp-estimate" aria-pressed="${state.estimate}" aria-busy="${!!ctrl.pendingFittings}">${label}</button>
   </div>
   <div class="bay-tools">
     ${button('metalwork','Compare with the photograph','compare')}
     ${button('lighting','Light study · G','daylight')}
     ${button('lamp-return',saved?'Return to tour · Esc':'Return to the Edicule · Esc','close')}
   </div>`
 }else if(state.bay){
   now.hidden=false
   now.className='bay-bar glass'
   const title=state.bay===18?'South-west doorway':'Rotunda arches'
   const study=atlasHere()
   const label='<span>'+(study?'Virtual bay '+padded(state.bay)+'/20 · Photos '+icon('leave'):'Bay '+padded(state.bay)+' / 20 · Virtual view')+'</span><strong>'+title+'</strong>'
   const heading=study?`<a href="${drumDetail(state.bay,state.estimate)}" aria-label="Compare bay ${state.bay} with the photographs in a new tab" title="Open the cutaway and photographs" target="_blank" rel="noopener">${label}</a>`:label
   now.innerHTML=`<div class="bay-nav">
     ${button('arch-prev','Previous bay · [','prev')}
     <div class="bay-title">${heading}</div>
     ${button('arch-next','Next bay · ]','next')}
   </div>
   <div class="bay-options" role="group" aria-label="Arch profile">
    <button data-go="arch-original" aria-pressed="${!state.estimate}">5.1</button>
    <button data-go="arch-estimate" aria-pressed="${state.estimate}"${ctrl.world?.hasDrum?'':' disabled'}>Photo estimate</button>
   </div>
   <div class="bay-tools">
     ${button('lighting','Light study · G','daylight')}
     ${button('arch-return',saved?'Return to tour · Esc':'Return to the Rotunda floor · Esc','close')}
   </div>`
 }else if(itinerary&&s&&!free){
   let last=i===itinerary.stops.length-1
   now.hidden=false
   now.className='card glass'+(minimized?' compact':'')
   now.innerHTML=`
    <div class="card-actions">
     <button class="step-pill" data-go="stops">${icon('list')}<span>Stop ${padded(i+1)} <em>/</em> ${padded(itinerary.stops.length)}</span></button>
     <div>
      ${compare}${s.photo?button('photo','Photograph','photo'):''}
      ${button('script',s.reading?'Reading and sources':'Transcript and sources','script')}
      ${button('minimize',minimized?'Expand guide':'Minimise guide',minimized?'up':'down')}
      ${button('explore','Leave tour to explore','close')}
     </div>
    </div>
    <h2>${s.title}</h2>
    <div class="readingroom">${s.reading?'Timed reading · ':''}${s.side}</div>
    ${guide.markup(s.id)}
    <div class="card-nav">
     <button data-go="back" ${i===0?'disabled':''}>${icon('prev')}Previous</button>
     <button class="arrive" data-go="arrive" aria-label="Skip movement and arrive at this stop" title="Skip movement">Skip</button>
     <button class="next" data-go="next">${last?'Finish tour':'Next stop'}${icon('next')}</button>
    </div>`
 }else if(!intro&&section.hidden){
   now.hidden=false
   if(s&&!free){
    now.className='card glass solo'+(minimized?' compact':'')
    now.innerHTML=`
     <div class="card-actions">
      <button data-go="browse" class="step-pill">${icon('marker')}${s.type?'Virtual viewpoint':'Explore'}</button>
      <div>
       ${compare}${s.photo?button('photo','Photograph','photo'):''}${button('script','About this stop','script')}
       ${button('minimize',minimized?'Expand details':'Minimise details',minimized?'up':'down')}
       ${button('explore','Close details','close')}
      </div>
     </div>
     <h2>${s.title}</h2><div class="readingroom">${s.reading?'Timed reading · ':''}${s.side}</div>
     ${s.summary&&!s.speech?`<button class="view-note" data-go="script"><span>${s.summary}</span><b>Read more ${icon('arrow')}</b></button>`:guide.markup(s.id)}
     ${resume?'<div class="solo-actions">'+resume+'</div>':`<div class="solo-actions"><button data-go="routes">${icon('headphones')}Guided tours</button><button data-go="browse">All stops ${icon('next')}</button></div>`}
    `
   }else{
    now.className='floatbar'
    now.innerHTML=`<div class="position glass"><button data-go="browse">${icon(walk?'marker':'orbit')}<span id="place">${walk?ctrl.location:'Exterior view'}</span>${icon('down')}</button></div>
    ${resume||'<button class="pill glass" data-go="routes">'+icon('headphones')+'Guided tours</button>'}`
   }
 }else if(!section.hidden&&resume){
   now.replaceChildren()
   section.insertAdjacentHTML('beforeend','<div class="floatbar slice-resume">'+resume+'</div>')
 }
 if(intro){
   $('#hero [data-main]')?.removeAttribute('data-main')
   const action=$('#hero .gold')
   action.dataset.go=saved?'resume':'begin'
   action.setAttribute('data-main','')
   action.innerHTML=icon('play')+(saved?'Return to tour':'Start guided tour')
 }
 guide.update()
 if(focused&&!focused.isConnected&&!now.hidden){
   const selector=focused.id==='scrub'?'#scrub':action&&'[data-go="'+action+'"]:enabled'
   const control=selector&&now.querySelector(selector)
   const fallback=now.querySelector('[data-go="next"],[data-go="stops"],[data-go="script"],[data-go="browse"]')
   if(!control?.getClientRects().length&&fallback?.getClientRects().length)fallback.focus({preventScroll:true})
   else control?.focus?.({preventScroll:true})
 }
}
