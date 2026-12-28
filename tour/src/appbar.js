import {resource} from './engine.js'
import {icon} from './icons.js'
import {button,padded} from './guide.js'
import {byId,byTour} from './stops.mjs'
import {cuts,levelFor,sectionLevel,station,cutLabel} from './studio.js'
const $=s=>document.querySelector(s)
export function paintCard(ctrl,guide,{active,tour,saved,minimized,free},settings){
 const state=ctrl.state
 const now=$('#now'),section=$('#cut'),itinerary=byTour[tour],s=station(active)
 const i=itinerary?.stops.indexOf(active)
 const intro=state.intro,walk=state.mode==='interior'
 document.body.classList.toggle('guided',!!itinerary)
 document.body.classList.toggle('free',free)
 document.body.classList.toggle('tiny-card',minimized)
 section.hidden=state.mode!=='section'
 if(!section.hidden){
   const key=state.level,special=key==='edicule',h=state.cut-(cuts[key]?.offset||0),lo=special?.2:-8.7,hi=special?13.3:39.6
   section.innerHTML=`<div class="section-info"><span>Virtual section · ${special?'Chapel':'Main'} floor</span>${special?button('survey','Compare with survey','compare'):''}<output for="cut-height" id="height">${cutLabel(h)}</output></div>
    <input id="cut-height" type="range" aria-label="Horizontal cut height in metres from the ${special?'chapel':'main'} floor" min="${lo}" max="${hi}" step=".1" style="--time:${100*(h-lo)/(hi-lo)}%" value="${h.toFixed(1)}">
    <div id="levels">${Object.entries(cuts).map(([k,s])=>`<button data-slice="${k}" aria-pressed="${k===key}">${s.title}</button>`).join('')}</div>`
 }
 const compare=active==='rotunda'?button('vault','Compare the dome','compare'):active==='edicule'?button('shrine','Compare the Edicule entrance','compare'):['chapel-of-the-angel','tomb'].includes(active)?button('survey','Compare survey plans','compare'):['courtyard','portals','ladder'].includes(active)?button('facade','Compare the entrance','compare'):''
 const resume=saved?`<button class="pill resume" data-go="resume">${icon('play')}Return to tour</button>`:''
 now.hidden=true
 now.className=''
 if(itinerary&&s&&!free){
   let last=i===itinerary.stops.length-1
   now.hidden=false
   now.className='card glass'+(minimized?' compact':'')
   now.innerHTML=`
    <div class="card-actions">
     <button class="step-pill" data-go="stops">${icon('list')}<span>Stop ${padded(i+1)} <em>/</em> ${padded(itinerary.stops.length)}</span></button>
     <div>
      ${compare}${s.photo?button('photo','Photograph','photo'):''}
      ${button('script','Transcript and sources','script')}
      ${button('minimize',minimized?'Expand guide':'Minimise guide',minimized?'up':'down')}
      ${button('explore','Leave tour to explore','close')}
     </div>
    </div>
    <h2>${s.title}</h2>
    <div class="readingroom">${s.side}</div>
    ${guide.markup(s.id)}
    <div class="card-nav">
     <button data-go="back" ${i===0?'disabled':''}>${icon('prev')}Previous</button>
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
     <h2>${s.title}</h2><div class="readingroom">${s.side}</div>
     ${s.summary&&!s.speech?`<button class="view-note" data-go="script"><span>${s.summary}</span><b>Read more ${icon('arrow')}</b></button>`:guide.markup(s.id)}
     ${resume?'<div class="solo-actions">'+resume+'</div>':`<div class="solo-actions"><button data-go="routes">${icon('headphones')}Guided tours</button><button data-go="browse">All stops ${icon('next')}</button></div>`}
    `
   }else{
    now.className='floatbar'
    now.innerHTML=`<div class="position glass"><button data-go="browse">${icon(walk?'marker':'orbit')}<span id="place">${walk?ctrl.location:'Exterior view'}</span>${icon('down')}</button></div>
    ${resume||'<button class="pill glass" data-go="routes">'+icon('headphones')+'Guided tours</button>'}`
   }
 }else if(!section.hidden&&resume){
   now.className='floatbar slice-resume';now.hidden=false;now.innerHTML=resume
 }
 if(intro){
   $('#hero [data-main]')?.removeAttribute('data-main')
   const action=$('#hero .gold')
   action.dataset.go=saved?'resume':'begin'
   action.setAttribute('data-main','')
   action.innerHTML=icon('play')+(saved?'Return to tour':'Start guided tour')
 }
 guide.update()
}
