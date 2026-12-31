import notes from './details.json'
import {cues} from './cues.mjs'
import {icon} from './icons.js'
import {clock,padded} from './guide.js'
import {resource} from './engine.js'
import {controls,paper} from './paper.js'

const $=s=>document.querySelector(s)
const timeAt=(id,e)=>cues[id][e.line].time
const forStop=id=>notes[id]||[]
export function guideDetail(id,position){
 const all=forStop(id)
 if(!all.length)return
 for(let i=all.length-1;i>0;i--)if(timeAt(id,all[i])<=position+.001)return i
 return 0
}

// Keep the point at its measured position on the surface. The magnifying
// glass can sit on either side. When neither fits, the transcript and I
// shortcut still open the same detail.
export function createMarker(settings,position){
 const point=$('#guide-point')
 const blockers=[...document.querySelectorAll('#now,#captions,#rail,#modes,.brand,#tools,#stick,#lower,#hints,#credit,#toast,#loading')]
 let active=null,sentence=-1,frame=0,covered=[]
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint)}
 function hide(){
   point.hidden=true
   for(let b of covered)b.classList.remove('behind-point')
   covered=[]
 }
 function paint(){
   frame=0
   hide()
   if(!active||!settings.details||!settings.labels||!$('#scrub'))return
   const list=forStop(active),i=list.findIndex(e=>e.line===sentence)
   if(i<0)return
   const item=list[i],xy=position(active,item)
   if(!xy)return
   const [x,y]=xy
   if(!(y>=24&&y<=innerHeight-24))return
   const rects=blockers.filter(b=>b.offsetWidth&&getComputedStyle(b).visibility!=='hidden').map(b=>b.getBoundingClientRect())
   const pins=[...document.querySelectorAll('#marks:not([hidden]) .pin')].map(b=>[b,b.getBoundingClientRect()])
   let best=null
   for(const left of [false,true]){
      const l=x-(left?73:24),r=x+(left?24:73)
      const touches=b=>b.right>l&&b.left<r&&b.bottom>y-25&&b.top<y+25
      if(l<2||r>innerWidth-2||rects.some(touches))continue
      const behind=pins.filter(([,b])=>touches(b)).map(([b])=>b)
      if(!best||best.behind.length>behind.length)best={left,behind}
   }
   if(!best)return
   covered=best.behind
   for(let b of covered)b.classList.add('behind-point')
   point.style.left=x+'px';point.style.top=y+'px'
   point.classList.toggle('left',best.left)
   point.classList.toggle('low',y<79)
   point.dataset.detail=i
   const name='Inspect '+item.name
   point.setAttribute('aria-label',name)
   point.querySelector('span').textContent=item.name
   point.style.setProperty('--tip-offset',Math.max(119-x,Math.min(0,innerWidth-x-119))+'px')
   point.hidden=false
 }
 const resize=new ResizeObserver(schedule)
 for(const b of blockers)resize.observe(b)
 document.fonts?.ready.then(schedule)
 return {hide,schedule,annotate(id,line){
   if(id===active&&sentence===line)return
   active=id;sentence=line
   hide();if(id)schedule()
 }}
}

export function detailLinks(id){
 const list=forStop(id)
 if(!list.length)return ''
 return `<section class="detail-links"><h3 class="blocktitle">Details in this view</h3>${list.map((e,i)=>
   `<button class="row" data-detail="${i}">${icon('zoom')}<span>${e.name}</span><small>${clock(timeAt(id,e))}</small>${icon('next')}</button>`).join('')}</section>`
}

const evidence={'@excavation':'Explore the excavation','@ship':'Read the ship stone','@survey':'Compare floor plans','@timber-door':'Turn the door in 3D','@stone-crosses':'Inspect the crosses in 3D'}
export function detailPage(id,i,resume,reading){
 const list=forStop(id),e=list[i]
 if(!e)return
 const link=evidence[e.source]
 const advance=(j,name,ico)=>`<button data-detail="${j}" class="round" aria-label="${name} detail" ${list[j]?'':'disabled'}>${icon(ico)}</button>`
 const html=`<div class="modal-scroll detail-body">
   <div class="detail-frame imageWrap" tabindex="0" role="group" aria-label="Detail in the model. Drag to pan, pinch or press plus and minus to zoom.">
     <img alt="${e.name} in the reconstruction" draggable="false" width="1500" height="1000" src="${resource('data/views/'+id+'.webp')}">
     <i class="detail-ring" aria-hidden="true"></i>
     ${controls('view')}
   </div>
   <section class="detail-note">
    <div class="detail-pagination">
     <span class="subtext">Detail ${padded(i+1)} of ${padded(list.length)}</span>
     ${advance(i-1,'Previous','prev')}${advance(i+1,'Next','next')}
    </div>
    <p>${e.text}</p>
    <button class="detail-source" ${link?'data-go="'+e.source.slice(1)+'"':'data-image="'+e.source+'"'}>${icon(link?'compare':'photo')}${link||'View photograph'}${icon('arrow')}</button>
    <div class="detail-foot">
     <button class="pill gold" data-go="close">${icon(resume?'play':'back')}${resume?'Resume guide':'Return to view'}</button>
     <button class="detail-seek" data-fromline="${timeAt(id,e)}">${icon(reading?'script':'headphones')}<span>${reading?'Read':'Play'} from </span>${clock(timeAt(id,e))}</button>
    </div>
   </section>
 </div>`
 return {title:e.name,html,prepare(modal){
   const frame=modal.querySelector('.detail-frame'),mount=frame.querySelector('img'),ring=frame.querySelector('.detail-ring')
   const u=e.x/450,v=e.y/300
   let first=true
   const {api,release}=paper(frame,mount,{paint({position,w,h,W,H}){
     if(first&&w&&h){
       first=false
       requestAnimationFrame(()=>{
          if(frame.isConnected)api.center(u,v,Math.max(e.scale,1.24*W/w,1.24*H/h))
       })
     }
     const [x,y]=position(u,v)
     ring.style.left=x+'px';ring.style.top=y+'px'
   },limit:7})
   return release
 }}
}
