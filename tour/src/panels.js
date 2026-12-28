import {resource} from './engine.js'
import {icon} from './icons.js'
import {paper,controls} from './paper.js'
import {albumOrder as gallery,links,indexPage,prepareAlbum} from './photographs.js'
import {byId,byTour,stops,tours,previewLayout} from './stops.mjs'
import {button,total,durations,padded,clock,toggle} from './guide.js'
import {cuts,levelFor,sectionLevel,station} from './studio.js'
import {about,credits,sources,reference,link,photos,photoInfo} from './library.js'
import {activeLevel,plan,preparePlan} from './plan.js'
import {comparison,prepareStudy} from './survey.js'
import {studyButton,facadeButton,eastButton,vaultButton} from './library.js'
import {vaultPage,prepareVault} from './vault.js'
import {facadePage,prepareFacade} from './facade.js'
import licenses from './licenses.json'
const $=s=>document.querySelector(s)
const row=(k,t,svg,extra='')=>`<button class="row" data-go="${k}">${icon(svg)}<span>${t}</span>${extra}${icon('next')}</button>`
const photoSrc=key=>resource('data/'+(photos[key]?.asset||('photos/'+key))+'.webp')
function thumbnail(id){
 const {columns,rows}=previewLayout,i=byId[id].index
 const x=100*(i%columns+.5)/columns,y=100*Math.floor(i/columns)
 return `<span class="thumb" aria-hidden="true"><img alt="" src="${resource('data/postcards.webp')}" style="height:${100*rows}%;top:-${y}%;transform:translateX(-${x}%)"></span>`
}
const option=(k,label,value,detail)=>`<button class="setting" data-toggle="${k}" role="switch" aria-checked="${!!value}"><span>${label}${detail?'<small>'+detail+'</small>':''}</span><i></i></button>`
export function createPanels(settings,ctrl,guide,getContext,onClose){
 const modal=$('#modal')
 let release=null
 let selected='',level='main',photoIndex=0,origin=null,lastPage='',playing=false
 const top=(key,title,over='',back='')=>`
  <div class="modal-bar">
  <div class="bar-text">
   ${over?`<div class="eyebrow">${back?`<button data-go="${back}">${icon('back')}${over}</button>`:over}</div>`:''}
   <h2 id="modal-title">${title}</h2>
  </div>
  ${button('close','Close','close','round modal-close')}
 </div>`
 const foot=(label,go)=>`<button class="pill gold" data-go="${go}">${icon('play')}${label}</button>`
 function display(key,html,opts={}){
  release?.();release=null
  const scroll=$('.modal-scroll')?.scrollTop||0
  if(!modal.open){
    playing=guide.playing||guide.pending
    guide.pause()
    ctrl.freeze()
    origin=document.activeElement
  }
  if(key!==selected)lastPage=selected
  selected=key
  modal.dataset.page=key
  modal.innerHTML='<div class="sheet">'+html+'</div>'
  if(!modal.open)modal.showModal()
  if(opts.stay&&$('.modal-scroll'))$('.modal-scroll').scrollTop=scroll
  const target=opts.autofocus?modal.querySelector(opts.autofocus):modal.querySelector('.modal-close')
  target?.focus({preventScroll:true})
 }
 function close(resume=true){
  if(!modal.open)return
  release?.();release=null
  const resumePlaying=resume&&playing
  playing=false;selected='';lastPage='';modal.close()
  modal.innerHTML=''
  if(origin?.isConnected)origin.focus?.({preventScroll:true})
  if(resumePlaying&&!guide.ended)guide.play()
  else if(resumePlaying&&guide.ended&&settings.auto)onClose('advance')
 }
 function menu(){
  let {active,tour,saved}=getContext()
  display('menu',top('menu','Menu','Sacred Atlas')+`<div class="modal-scroll menu-links">
   ${saved?row('resume','Return to tour','play'):''}
   ${row('routes','Guided tours','headphones','<small>'+tours.length+'</small>')}
   ${row('plan','Floor plan','map')}
   ${row('facade','South entrance in 3D','cloud')}
   ${row('shrine','Edicule entrance in 3D','cloud')}
   ${row('survey','Edicule survey','compare')}
   ${row('vault','The Rotunda dome','compare')}
   ${row('browse','All viewpoints','marker','<small>'+stops.length+'</small>')}
   ${row('gallery','Photographs','photo','<small>'+gallery.length+'</small>')}
   <hr>
   ${row('settings','Viewing options','settings')}
   ${row('help','How to explore','help')}
   ${row('about','About the model','info')}
   ${row('sources','Measurements and sources','script')}
   ${row('credits','Credits and licences','list')}
   ${row('home','Return to overview','home')}
  </div>`)
 }
 function routes(){
  const {saved,tour}=getContext()
  const cards=tours.map(t=>`<button class="route-card" data-tour="${t.id}">
     ${thumbnail(t.cover)}
     <div><div class="subtext">${t.stops.length} stops <b>·</b> ${clock(Math.round(total(t)))} audio</div>
     <h3>${t.title}</h3><p>${t.detail}</p></div>${icon('next')}
  </button>`).join('')
  display('routes',top('routes','Guided tours','Jerusalem · Old City')+`<div class="modal-scroll">
    ${saved&&!tour?row('resume','Continue '+byTour[saved.tour].title.toLowerCase(),'play'):''}
    <div class="all-routes">${cards}</div>
    <div class="route-note">${icon('headphones')}English narration with captions and transcripts</div>
   </div>`)
 }
 function viewList(key='browse'){
  const {active,tour}=getContext(),itinerary=byTour[key],current=itinerary?.stops||stops.map(s=>s.id)
  const html=current.map((id,i)=>{
    let s=station(id)
    return `<button class="row itinerary" data-visit="${id}" data-route="${itinerary?.id||''}" aria-pressed="${active===id}">
       <small>${padded(i+1)}</small>${thumbnail(id)}
       <div><strong>${s.title}</strong><span>${s.side}</span></div>
       <small class="duration">${durations[id]?clock(durations[id]):'Notes'}</small>${icon('next')}
     </button>`
  }).join('')
  display('list',top('list',itinerary?.title||'All viewpoints',itinerary?'Guided tours':'Sacred Atlas',itinerary?'routes':'menu')+`
   <div class="modal-scroll">
    ${itinerary?`<div class="startline"><span>${itinerary.stops.length} stops · ${clock(Math.round(total(itinerary)))} audio</span><button class="pill gold" data-start="${itinerary.id}">${icon('play')}${tour===key?'Restart':'Start tour'}</button></div>`:''}
    <div class="itinerary-list">${html}</div>
   </div>`)
  if(tour===key||!itinerary&&active)modal.querySelector('.itinerary[aria-pressed=true]')?.scrollIntoView({block:'center'})
 }
 function showPlan(k){
   level=k&&k!=='edicule'&&cuts[k]?k:activeLevel(ctrl)
   display('plan',top('plan','Floor plan','Explore the church')+plan(ctrl,level,getContext().active))
   release=preparePlan(modal)
   if(!k)modal.querySelector('.stop-row[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 function survey(){
   let back=['sources','about','script','menu'].includes(selected)?selected:selected==='text'?'script':'menu'
   let over={script:'Stop notes',menu:'Menu',sources:'Measurements',about:'About the model'}[back]
   display('survey',top('survey','Inside the Edicule',over,back)+comparison())
   prepareStudy(modal)
 }
 function facade(east=false){
   const back=['sources','about','script','menu','credits'].includes(selected)?selected:selected==='text'?'script':'menu'
   const over={script:'Stop notes',menu:'Menu',sources:'Measurements',about:'About the model',credits:'Credits'}[back]
   display('facade',top('facade',east?'The Edicule entrance':'The south entrance',over,back)+facadePage(east))
   release=prepareFacade(modal,east)
 }
 function vault(){
   const back=['sources','about','script','menu','credits'].includes(selected)?selected:selected==='text'?'script':'menu'
   const over={script:'Stop notes',menu:'Menu',sources:'Measurements',about:'About the model',credits:'Credits'}[back]
   display('facade',top('facade','The Rotunda dome',over,back)+vaultPage())
   prepareVault(modal)
 }
 const archiveState={}
 function archive(){
  const k=selected==='photo'?gallery[photoIndex]:null
  if(!k)archiveState.search=archiveState.location=''
  display('gallery',top('gallery','Photographs','Menu','menu')+indexPage(k))
  prepareAlbum(modal,archiveState,k)
 }
 function photo(k){
  const key=photos[k]&&gallery.includes(k)?k:gallery[0]
  photoIndex=gallery.indexOf(key)
  const p=photos[key]
  const caption=photoInfo(p)
  const refKey=byId[links[key]]?.id
  display('photo',`<div class="lightbox">
    <div class="photo-bar"><div class="eyebrow"><button data-go="gallery">${icon('grid')} Photographs</button><b>${padded(photoIndex+1)} / ${padded(gallery.length)}</b></div>
      ${button('close','Close','close','round modal-close')}</div>
    <figure><div class="imageWrap" tabindex="0" aria-label="Photograph. Zoom with plus and minus or pinch. Use left and right arrows to change image.">
     <img alt="${p.title}" draggable="false" src="${photoSrc(key)}">
     ${controls('photograph')}
    </div>
    <figcaption>
     <div class="captionTitle"><h2 id="modal-title">${p.title}</h2>${caption}</div>
     <div class="photoControl">
      ${refKey?`<button data-place="${refKey}" class="photo-visit">${icon('orbit')}<span>3D view</span></button>`:''}
      ${button('photo-prev','Previous photograph','prev','round')}
      ${button('photo-next','Next photograph','next','round')}
     </div>
    </figcaption>
    </figure></div>`)
  const holder=$('.imageWrap'),img=$('.imageWrap img')
  release=paper(holder,img,{swipe:photoStep,limit:6}).release
 }
 function photoStep(d){photo(gallery[(photoIndex+d+gallery.length)%gallery.length])}
 function script(){
  const id=getContext().active
  const s=station(id)
  if(!s)return
  const p=photos[s.photo]
  let att=p?`<button class="study-photo" data-image="${s.photo}"><img alt="${p.title}" src="${photoSrc(s.photo)}"><span>${icon('photo')}View photograph</span></button>${photoInfo(p)}`:''
  if(s.id==='cupola'||s.compare){
    att=(s.compare||['cupola-screen','cupola-open']).map(k=>{
      const p=photos[k]
      return `<button class="study-photo" data-image="${k}"><img alt="${p.title}" src="${photoSrc(k)}"><span>${icon('photo')}${s.compare?p.title:'View '+p.date+' photograph'}</span></button>${photoInfo(p)}`
    }).join('')
  }
  const text=`<div class="modal-scroll prose"><div class="transcript">${s.speech||s.text}</div>
    <div class="linkrow">${!durations[s.id]?'':`<button data-go="listen">${icon('headphones')}Play from start</button>`}${row('copy','Copy stop link','link')}</div>
    ${s.speech?`<h3 class="blocktitle">A closer look</h3><p>${s.text}</p>`:''}
    ${s.id==='rotunda'?vaultButton():s.id==='coptic-chapel'?vaultButton()+studyButton():['edicule','chapel-of-the-angel','tomb'].includes(s.id)?eastButton()+studyButton():['portals','courtyard','ladder'].includes(s.id)?facadeButton():''}
    ${s.nearby?.length?`<div class="nearby"><h3 class="blocktitle">Explore nearby</h3>${s.nearby.map(k=>{let q=station(k);return `<button data-place="${k}" class="row itinerary">${thumbnail(k)}<div><strong>${q.title}</strong><span>${q.side}</span></div>${icon('next')}</button>`}).join('')}</div>`:''}
    ${att}
    <h3 class="blocktitle">Further reading</h3>${reference(s.ref)}
    ${s.id==='portals'?reference('doorstudy')+reference('columnstudy'):''}
    ${s.more?s.more.map(reference).join(''):s.ref!=='guide'?reference('guide'):''}
    <button class="inline-action" data-go="sources">How we reconstructed the church ${icon('arrow')}</button>
   </div>`
  display('text',top('text',s.title,s.side)+text)
 }
 function help(){
  let shortcuts=[
   ['Drag','Rotate the building or look around a room'],
   ['Scroll / pinch','Zoom in and out'],
   ['Right drag','Pan an exterior or cutaway view'],
   ['W A S D','Walk forward, left, back and right'],
   ['↑ ↓ / ← →','Walk or turn'],
   ['Q / E','Look down or up'],
   ['Space','Play or pause narration'],
   ['[ / ]','Previous or next stop'],
   ['M / C','Mute the guide or show captions'],
   ['F / R','Full screen or reset the view'],
   ['P / H','Floor plan or help'],
   ['Esc','Close a panel or leave the guide']
  ]
  display('help',top('help','How to explore','Visitor guide')+`<div class="modal-scroll prose">
    <p class="lede">Select a gold point to visit that place.</p>
    <p>On touch screens, drag to look and pinch to zoom. Use the thumbstick to walk. Drag with two fingers to pan the cutaway.</p>
    <p>A guide waits at each stop unless autoplay is on. To explore on your own, close the guide. Choose <b>Return to tour</b> to restore the view and narration.</p>
    <p>Choose Rooftop for the monastery court above the chapel of St Helena. Use the floor plan to move between them. Pinch or scroll on a plan to see a room in detail. Choose the ruler and select two points to estimate their horizontal separation in the model. Published dimensions are in the measurements and sources panel. Cutaway is a virtual viewpoint. Drag the height slider to see sections relative to the main floor. The Edicule preset uses the floor of its outer chamber. Dark hatching shows a cut through the model. Unexplored spaces can appear solid.</p>
    <section class="keys">${shortcuts.map(([k,s])=>`<div><kbd>${k}</kbd><span>${s}</span></div>`).join('')}</section>
    ${row('settings','Viewing options','settings')}
   </div>`)
 }
 function settingsPanel(autofocus){
  display('settings',top('settings','Viewing options','Visitor guide')+`<div class="modal-scroll options">
    <div class="subtext">Guide</div>
    ${option('muted','Mute narration',settings.muted)}
    ${option('cc','Captions',settings.cc,'Read each sentence as it is spoken.')}
    ${option('auto','Autoplay',settings.auto,'Move to the next stop after each narration.')}
    <div class="subtext">Navigation</div>
    ${option('labels','Landmarks',settings.labels,'Show interactive markers in the model.')}
    ${option('reduced','Reduce motion',settings.reduced,'Jump directly between fixed views.')}
    ${option('seated','Seated view',settings.height<1.5,'Lower the camera to about 1.2 m above the floor.')}
    <div class="subtext">Rendering</div>
    ${option('context','Show the Old City',settings.context,'Surrounding streets and buildings are approximate.')}
    <label for="quality">Model detail</label>
    <div class="quality" id="quality">${Object.entries({eco:'Low power',auto:'Adaptive',full:'Full detail'}).map(([k,v])=>`<button data-quality="${k}" aria-pressed="${k===settings.quality}">${v}</button>`).join('')}</div>
    <p>Adaptive quality reduces detail during movement. Full detail can be slow on older devices and software graphics.</p>
   </div>`,{stay:!!autofocus,autofocus})
 }
 function doc(key){
  const title={sources:'Measurements and sources',about:'About the model',credits:'Credits and licences',licenses:'Software licences'}[key]
  const copy=key==='about'?about():key==='sources'?sources():key==='credits'?credits():`<section class="prose legal">${Object.entries(licenses).map(([k,t])=>`<h3>${k}</h3><pre>${t.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre>`).join('')}</section>`
  display(key,top(key,title,key==='licenses'?'Credits':'Sacred Atlas',key==='licenses'?'credits':'menu')+'<div class="modal-scroll">'+copy+'</div>')
 }
 function finish(){
   const {tour}=getContext(),t=byTour[tour]
   display('finish',top('finish','Tour complete',t?.title||'Sacred Atlas')+`<div class="modal-scroll prose">
   <p class="lede">You’ve reached the last stop.</p><p>Stay here to look around, return to the courtyard, or choose a different route.</p>
   <div class="menu-links">${row('explore','Explore this space','walk')}${row('to-courtyard','South courtyard','door')}${row('routes','Choose another tour','headphones')}${row('home','Return to overview','home')}</div></div>`)
 }
 modal.addEventListener('cancel',e=>{e.preventDefault();close()})
 modal.addEventListener('click',e=>{if(e.target===modal)close()})
 return {menu,routes,viewList,showPlan,survey,facade,vault,archive,photo,photoStep,script,help,settingsPanel,doc,finish,close,
  get active(){return selected},get isOpen(){return modal.open},get level(){return level},get back(){return lastPage},
  get playing(){return playing}}
}
