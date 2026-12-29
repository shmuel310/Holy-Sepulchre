import {preparePanorama,spherePage} from './sphere.js'
import {spheres} from './sphereStops.mjs'
import {resource} from './engine.js'
import {detailLinks,detailPage,guideDetail} from './details.js'
import {dimensionPage,prepareDimensions,hasDimension} from './dimensions.js'
import {icon} from './icons.js'
import {paper,controls} from './paper.js'
import {albumOrder as gallery,links,indexPage,prepareAlbum} from './photographs.js'
import {byId,byTour,stops,tours,previewLayout} from './stops.mjs'
import {button,total,durations,padded,clock,toggle} from './guide.js'
import {cuts,levelFor,sectionLevel,station} from './studio.js'
import {about,credits,sources,reference,link,photos,photoInfo} from './library.js'
import {activeLevel,plan,preparePlan} from './plan.js'
import {comparison,prepareStudy} from './survey.js'
import {dimensionButton,studyButton,facadeButton,eastButton,doorButton,vaultButton,arcadeButton,helenaButton,carvingButton} from './library.js'
import {carvingPage,prepareCarving} from './carvings.js'
import {helenaPage,prepareHelena} from './helena.js'
import {arcadePage,prepareArcade} from './arcades.js'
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
// Use the existing postcard sheet so opening the index never starts downloads
// of the scan datasets, plan drawings or full-size gallery images.
const studies=[
 ['dimensions','twin-shafts','Published dimensions','Compare six parts of the model with published measurements.'],
 ['helena','saint-helena','St Helena scans','Move through two scans and slice the chapel to compare profiles.'],
 ['carvings','west-leaf','Wood and stone','Turn the timber door, carved crosses and marble relief in 3D.'],
 ['facade','portals','The south entrance','See where the twin arches align with the photographic record.'],
 ['vault','rotunda','The Rotunda dome','Compare the ribs and rays from two points on the floor.'],
 ['arcade','arch-bays','Rotunda arcades','Match the columns and carved capitals to seven photographs.'],
 ['shrine','edicule','The Edicule entrance','Inspect the front of the shrine in a cloud of measured points.'],
 ['survey','above-edicule','Inside the Edicule','Look through the roof and compare the chambers with published plans.'],
 ['lowdoor','chapel-of-the-angel','The low doorway','Trace the marble surround of the passage into the Tomb.']
]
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
   ${document.body.classList.contains('static')?'':row('ruler','Measure in 3D','ruler','<small>T</small>')}
   ${row('browse','All viewpoints','marker','<small>'+stops.length+'</small>')}
   ${row('panoramas','360° views','panorama','<small>'+spheres.length+'</small>')}
   ${row('gallery','Photographs','photo','<small>'+gallery.length+'</small>')}
   ${row('studies','Architectural studies','compare','<small>'+studies.length+'</small>')}
   <hr>
   ${row('settings','Viewing options','settings')}
   ${row('help','How to explore','help')}
   ${row('about','About the model','info')}
   ${row('sources','Measurements and sources','script')}
   ${row('credits','Credits and licences','list')}
   ${row('home','Return to overview','home')}
  </div>`)
 }
 let lastStudy=''
 function studyIndex(){
   const focus=selected&&selected!=='menu'&&lastStudy
   const cards=studies.map(([id,image,title,copy])=>`
    <button class="research-link" data-go="${id}">
     <span class="study-print">${thumbnail(image)}</span>
     <span><strong>${title}</strong><span>${copy}</span></span>
     ${icon('next')}
    </button>`).join('')
   display('studies',top('studies','Architectural studies','Menu','menu')+
     '<div class="modal-scroll"><div class="study-index">'+cards+'</div></div>')
   if(focus){
    const b=modal.querySelector('.research-link[data-go="'+lastStudy+'"]')
    b?.focus({preventScroll:true})
    b?.scrollIntoView({block:'nearest'})
   }
   modal.querySelector('.study-index').onclick=e=>{
    const item=e.target.closest('.research-link')
    if(item)lastStudy=item.dataset.go
   }
 }
 function routes(){
  const {saved,tour}=getContext()
  const cards=tours.map(t=>`<button class="route-card" data-tour="${t.id}">
     ${thumbnail(t.cover)}
     <div><div class="subtext">${t.stops.length} stops <b>·</b> ${t.readings?'Audio and text':clock(Math.round(total(t)))+' audio'}</div>
     <h3>${t.title}</h3><p>${t.detail}</p></div>${icon('next')}
  </button>`).join('')
  display('routes',top('routes','Guided tours','Jerusalem · Old City')+`<div class="modal-scroll">
    ${saved&&!tour?row('resume','Continue '+byTour[saved.tour].title.toLowerCase(),'play'):''}
    <div class="all-routes">${cards}</div>
    <div class="route-note">${icon('headphones')}English narration with captions. “Read” marks stops with timed text.</div>
   </div>`)
 }
 function viewList(key='browse'){
  const {active,tour}=getContext(),itinerary=byTour[key],current=itinerary?.stops||stops.map(s=>s.id)
  const html=current.map((id,i)=>{
    let s=station(id)
    return `<button class="row itinerary" data-visit="${id}" data-route="${itinerary?.id||''}" aria-pressed="${active===id}">
       <small>${padded(i+1)}</small>${thumbnail(id)}
       <div><strong>${s.title}</strong><span>${s.side}</span></div>
       <small class="duration">${s.reading?'Read':durations[id]?clock(durations[id]):'Notes'}</small>${icon('next')}
     </button>`
  }).join('')
  display('list',top('list',itinerary?.title||'All viewpoints',itinerary?'Guided tours':'Sacred Atlas',itinerary?'routes':'menu')+`
   <div class="modal-scroll">
    ${itinerary?`<div class="startline"><span>${itinerary.stops.length} stops · ${itinerary.readings?'Audio and text':clock(Math.round(total(itinerary)))+' audio'}</span><button class="pill gold" data-start="${itinerary.id}">${icon('play')}${tour===key?'Restart':'Start tour'}</button></div>`:''}
    <div class="itinerary-list">${html}</div>
   </div>`)
  if(tour===key||!itinerary&&active)modal.querySelector('.itinerary[aria-pressed=true]')?.scrollIntoView({block:'center'})
 }
 function showPlan(k){
   const tabbing=modal.open&&document.activeElement.matches('[data-layer]:focus-visible')
   level=k&&cuts[k]?k:activeLevel(ctrl)
   display('plan',top('plan','Floor plan','Explore the church')+plan(ctrl,level,getContext().active),
     tabbing?{autofocus:'.map-tabs [aria-pressed=true]'}:{})
   release=preparePlan(modal)
   if(!k)modal.querySelector('.stop-row[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 function dimensions(){
   const from={studies:'Studies',sources:'Measurements',about:'About the model',script:'Stop notes',text:'Stop notes'}
   const back=Object.hasOwn(from,selected)?selected==='text'?'script':selected:'menu'
   display('dimensions',top('dimensions','Published dimensions',from[selected]||'Menu',back)+dimensionPage(getContext().active))
   prepareDimensions(modal)
 }
 function survey(){
   let back=['sources','about','script','menu','studies'].includes(selected)?selected:selected==='text'?'script':'menu'
   let over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model'}[back]
   display('survey',top('survey','Inside the Edicule',over,back)+comparison())
   const s=ctrl.state
   prepareStudy(modal,s?.mode==='section'&&s.level==='edicule'?s:null)
 }
 function facade(east=false){
   const back=['sources','about','script','menu','studies','credits'].includes(selected)?selected:selected==='text'?'script':'menu'
   const over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',credits:'Credits'}[back]
   display('facade',top('facade',east==='lowdoor'?'The low doorway':east?'The Edicule entrance':'The south entrance',over,back)+facadePage(east))
   release=prepareFacade(modal,east)
 }
 let lastCarving=''
 function carvings(which){
   const from=selected==='photo'&&lastCarving
   const back=['sources','about','script','menu','studies','credits','helena'].includes(selected)?selected:selected==='text'?'script':'menu'
   const over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',credits:'Credits',helena:'St Helena'}[back]
   const place=getContext().active
   display('carvings',top('carvings','Wood and stone',over,back)+carvingPage())
   release=prepareCarving(modal,place,which||from)
 }
 function helena(){
   const back=['sources','about','script','menu','studies','credits'].includes(selected)?selected:selected==='text'?'script':'menu'
   const over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',credits:'Credits'}[back]
   const place=getContext().active
   display('helena',top('helena','St Helena scans',over,back)+helenaPage())
   release=prepareHelena(modal,place)
 }
 function arcade(){
   const back=['sources','about','script','menu','studies','credits'].includes(selected)?selected:selected==='text'?'script':'menu'
   const over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',credits:'Credits'}[back]
   const place=getContext().active
   display('facade',top('facade','Rotunda arcades',over,back)+arcadePage(place))
   prepareArcade(modal,place)
 }
 function vault(){
   const back=['sources','about','script','menu','studies','credits'].includes(selected)?selected:selected==='text'?'script':'menu'
   const over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',credits:'Credits'}[back]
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
 let detailIndex=0,photoOrigin=null
 function detail(index){
   const id=getContext().active
   const i=index??guideDetail(id,guide.position)
   const page=detailPage(id,i,(modal.open?playing:guide.playing)&&!guide.ended,station(id)?.reading)
   if(!page)return false
   detailIndex=i
   display('detail',top('detail',page.title,station(id).title,'script')+page.html)
   release=page.prepare(modal)
   return true
 }
 function detailStep(by){if(selected==='detail')detail(detailIndex+by)}
 function panoramas(id){
   const active=getContext().active
   display('panorama',spherePage(),{autofocus:'.pan-frame'})
   release=preparePanorama(modal,id||active,{
     active,thumb:thumbnail,quiet:settings.muted,reduced:settings.reduced,
     asset:async path=>{if(window.book)await window.book.wait(path);return resource(path)}
   })
 }
 function photo(k){
  if(selected==='detail')photoOrigin=detailIndex
  else if(selected!=='photo')photoOrigin=null
  if(selected==='carvings')lastCarving=modal.querySelector('.hl-cycle select').value
  else if(selected!=='photo')lastCarving=''
  const key=photos[k]&&gallery.includes(k)?k:gallery[0]
  photoIndex=gallery.indexOf(key)
  const p=photos[key]
  const caption=photoInfo(p)
  const refKey=byId[links[key]]?.id
  display('photo',`<div class="lightbox">
    <div class="photo-bar"><div class="eyebrow">${photoOrigin!==null?`<button data-detail="${photoOrigin}">${icon('back')} Back to detail</button>`:lastCarving?`<button data-go="carvings">${icon('back')} Wood and stone</button>`:`<button data-go="gallery">${icon('grid')} Photographs</button>`}<b>${padded(photoIndex+1)} / ${padded(gallery.length)}</b></div>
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
    <div class="linkrow">${!durations[s.id]?'':`<button data-go="listen">${icon(s.reading?'play':'headphones')}${s.reading?'Start reading':'Play from start'}</button>`}${row('copy','Copy stop link','link')}</div>
    ${spheres.includes(id)?row('panoramas','Look around in 360°','panorama'):''}
    ${detailLinks(id)}
    ${s.speech?`<h3 class="blocktitle">A closer look</h3><p>${s.text}</p>`:''}
    ${hasDimension(s.id)?dimensionButton():''}
    ${s.id==='west-leaf'?carvingButton('door')+facadeButton():s.descent?helenaButton()+(['incised-crosses','saint-helena','north-altar'].includes(s.id)?carvingButton('crosses'):''):s.id==='rotunda'?vaultButton()+arcadeButton():s.arcade?arcadeButton()+(s.id==='gallery-vault'?vaultButton():''):s.id==='coptic-chapel'?vaultButton()+studyButton():s.id==='edicule'?eastButton()+studyButton():['chapel-of-the-angel','myrrh-bearers','tomb'].includes(s.id)?doorButton()+studyButton():s.shrine?studyButton():['portals','courtyard','ladder'].includes(s.id)?facadeButton()+(s.id==='portals'?carvingButton('door'):''):''}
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
   ['I','Inspect a detail at this guided stop'],
   ['V','Open a 360° view'],
   ['T','Measure between two points in 3D'],
   ['P / H','Floor plan or help'],
   ['Esc','Close a panel or leave the guide']
  ]
  display('help',top('help','How to explore','Visitor guide')+`<div class="modal-scroll prose">
    <p class="lede">Select a gold point to visit that place.</p>
    <p>During a tour, select a magnifying glass to pause the guide and see the detail up close. Open the transcript or reading for the full list at that stop.</p>
    <p>On touch screens, drag to look and pinch to zoom. Use the thumbstick to walk. Drag with two fingers to pan the cutaway.</p>
    <p>A guide waits at each stop unless autoplay is on. Three tours combine narration with timed readings. Look for “Read” in the stop list. Pause to read at your own pace or open the full text at any time. To explore on your own, close the guide. Choose <b>Return to tour</b> to restore the view and narration.</p>
    <p>Choose Rooftop for the monastery court above the chapel of St Helena. Use the floor plan to move between them. Pinch or scroll on a plan to see a room in detail. Choose the ruler and select two points to estimate their horizontal separation in the model. Open <b>Architectural studies</b> in the menu to compare dimensions, photographs, plans and 3D scans. Cutaway is a virtual viewpoint. Drag the height slider to see sections relative to the main floor. The Edicule preset uses the floor of its outer chamber. Dark hatching shows a cut through the model. Unexplored spaces can appear solid.</p>
    <p><b>360° views</b> lets you look all around, including straight up at the domes. Each panorama is rendered from the model. Open Details and select a feature to face it. Use the arrows to change rooms, or All views to jump to another part of the church. Tap the image to hide the controls and double-tap it to reset the view. Close the panorama to return to your guide.</p>
    <p><b>Measure in 3D</b> in the menu lets you select two surfaces in the current view. Drag to turn between selections. With a keyboard, move the crosshair with the arrows, hold Shift for small adjustments and press Enter to place each point. Backspace removes the last point. Escape returns to the tour.</p>
    <p>The distance is a straight line, even through a wall. The two markers stay visible through other surfaces as you turn. In a cutaway, you can select the new face of a sliced wall. Transparent glass and foliage are ignored. Save records the model coordinates in metres from the centre of the Rotunda. Measurements are estimates. A preview mesh can omit small details.</p>
    <section class="keys">${shortcuts.map(([k,s])=>`<div><kbd>${k}</kbd><span>${s}</span></div>`).join('')}</section>
    ${row('settings','Viewing options','settings')}
   </div>`)
 }
 function settingsPanel(autofocus){
  display('settings',top('settings','Viewing options','Visitor guide')+`<div class="modal-scroll options">
    <div class="subtext">Guide</div>
    ${option('muted','Mute narration',settings.muted)}
    ${option('cc','Captions',settings.cc,'Read each sentence as it is spoken.')}
    ${option('auto','Autoplay',settings.auto,'Move on after the narration or timed reading.')}
    <div class="subtext">Navigation</div>
    ${option('labels','Landmarks',settings.labels,'Show interactive markers in the model.')}
    ${option('details','Guide markers',settings.details,'With landmarks on, point out details as the guide describes them.')}
    ${option('reduced','Reduce motion',settings.reduced,'Jump directly between fixed views.')}
    ${option('seated','Seated view',settings.height<1.5,'Lower the camera to about 1.2 m above the floor.')}
    <div class="subtext">Rendering</div>
    ${option('context','Show the Old City',settings.context,'Surrounding streets and buildings are approximate.')}
    <label for="quality">Model detail</label>
    <div class="quality" id="quality">${Object.entries({eco:'Low power',auto:'Adaptive',full:'Full detail'}).map(([k,v])=>`<button data-quality="${k}" aria-pressed="${k===settings.quality}">${v}</button>`).join('')}</div>
    <p>Low power keeps a lighter 3D model and loads nearby surfaces. Adaptive restores fine detail when you stop. On touch devices it releases distant rooms as you move. Full detail can be slow on older devices.${ctrl.world?.software?' This browser uses software rendering. It displays fine geometry with simplified materials.':''}</p>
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
 return {menu,panoramas,studyIndex,routes,viewList,showPlan,dimensions,survey,facade,vault,arcade,helena,carvings,archive,photo,photoStep,script,detail,detailStep,help,settingsPanel,doc,finish,close,
  get active(){return selected},get isOpen(){return modal.open},get level(){return level},get back(){return lastPage},
  get playing(){return playing}}
}
