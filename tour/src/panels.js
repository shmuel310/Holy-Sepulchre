import {bookmark,stopFragment} from './visitMemory.js'
import {cues} from './cues.mjs'
import {preparePanorama,spherePage} from './sphere.js'
import {spheres} from './sphereStops.mjs'
import {atlasHere} from './studyLinks.js'
import {surfacePath} from './landmarkSurface.mjs'
import {areaFor,fromAddress} from './landmarkData.mjs'
import {measureLayout,prepareMeasurements} from './landmarkView.js'
import {resource,bytes,roomStreams,portalStreams,ediculeStreams} from './engine.js'
import {eastLayout,prepareEast} from './elevation/study.js'
import {metalLayout,prepareMetal,parseMetal} from './elevation/gallery.js'
import {roomLayout,prepareRoom} from './surveyRoom/study.js'
import {detailLinks,detailPage,guideDetail} from './details.js'
import {dimensionPage,prepareDimensions,hasDimension} from './dimensions.js'
import {icon} from './icons.js'
import {paper,controls} from './paper.js'
import {albumOrder as gallery,links,indexPage,prepareAlbum} from './photographs.js'
import {byId,byTour,stops,tours,previewLayout} from './stops.mjs'
import {button,total,durations,padded,clock,toggle} from './guide.js'
import {cuts,levelFor,sectionLevel,station,travelTime} from './studio.js'
import {about,credits,sources,reference,link,photos,photoInfo} from './library.js'
import {activeLevel,plan,preparePlan,maps} from './plan.js'
import {comparison,prepareStudy} from './survey.js'
import {dimensionButton,measurementsButton,studyButton,facadeButton,eastButton,doorButton,vaultButton,arcadeButton,helenaButton,carvingButton} from './library.js'
import {carvingPage,prepareCarving} from './carvings.js'
import {tracePage,prepareTraces} from './traces.js'
import {helenaPage,prepareHelena} from './helena.js'
import {networkPage,prepareNetwork} from './roomViewer.js'
import {epochPage,prepareEpoch,hasEpoch,roofs,chapels} from './epochs.js'
import {placeSearch,wirePlaceSearch} from './placeSearch.js'
import {drawingPage,prepareDrawing} from './drawings.js'
import {excavationPage,prepareExcavation,digState} from './excavation.js'
import {excavationButton,epochButton,skylineButton,chapelButton} from './library.js'
import {arcadePage,prepareArcade} from './arcades.js'
import {vaultPage,prepareVault} from './vault.js'
import {portalLayout,preparePortals} from './portals/study.js'
import {doorLayout,prepareDoorway,doorRequest} from './doorway/study.js'
import {facadePage,prepareFacade,parvisPage,prepareParvis} from './facade.js'
import licenses from './licenses.json'
const $=s=>document.querySelector(s)
const row=(k,t,svg,extra='')=>`<button class="row" data-go="${k}">${icon(svg)}<span>${t}</span>${extra}${icon('next')}</button>`
// The downloadable tour and plate book have no neighbouring atlas files.
const atlasRow=id=>{
 if(!atlasHere())return ''
 const link='atlas.html#atlas'+(id&&Object.hasOwn(byId,id)?'?at='+encodeURIComponent(id):'')
 return `<a class="row atlas-entry" rel="noopener" target="_blank" href="${link}">${icon('cloud')}<span>Evidence atlas</span><small>16 studies</small>${icon('arrow')}</a>`
}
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
 ['skyline','lead-ribs','Two domes over Jerusalem','Trace the outlines of the lead roofs in eight photographs from around the city.'],
 ['chapel-views','john-axis','The west chapels','Look through the cistern canopy and line up the lamps in St James.'],
 ['chapel-points','james-hall','Chapel point clouds','Turn the points recovered from 42 photographs of St John and St James.'],
 ['then-and-now','era-lintels','Then and now','Move between nine historic photographs and the same views in 3D.'],
 ['drawings','roofscape','The measured church','Compare eight drawings from 1914 with matching cuts through the model.'],
 ['excavation','ship-stone','Beneath St Vartan','Lift the paving, follow six walls and read the ship drawing.'],
 ['dimensions','twin-shafts','Published dimensions','Compare six parts of the model with published measurements.'],
 ['measurements','stone-of-unction','Measured in photographs','Compare the marble setting, chapel gate and canopy in nine photographs and matching ThreeRT views.'],
 ['helena','saint-helena','St Helena scans','Move through two scans and slice the chapel to compare profiles.'],
 ['st-helena','floor-mosaic','Inside St Helena','Turn the chapel and its four columns, reveal the registered scans and measure the stone.'],
 ['traces','grotto-stair','Two scans, one stair','Isolate the overlapping stair and shaft profiles in the mobile record.'],
 ['carvings','west-leaf','Wood and stone','Turn the timber door, carved crosses and marble relief in 3D.'],
 ['portals-study','courtyard','The south façade','Compare five photographs, turn the stonework and measure the twin portals.'],
 ['facade','portals','The south entrance','See where the twin arches align with the photographic record.'],
 ['parvis-night','courtyard','The parvis at night','Compare the colour of the arches with a 2006 photograph of the closed doors.'],
 ['vault','rotunda','The Rotunda dome','Compare the ribs and rays from two points on the floor.'],
 ['arch-study','gallery-vault','Twenty arches below the dome','See the south-west doorway and compare two reconstructions at arch height.'],
 ['arcade','arch-bays','Rotunda arcades','Match the columns and carved capitals to seven photographs.'],
 ['east-study','edicule','The Edicule entrance','Compare seven views, measure the canopy and cut through the entrance in 3D.'],
 ['metalwork','edicule','The arch of lamps','Turn the gilded frames and silver lamps above the door to the Edicule.'],
 ['shrine','edicule','The Edicule entrance','Inspect the front of the shrine in a cloud of measured points.'],
 ['survey','above-edicule','Inside the Edicule','Look through the roof and compare the chambers with published plans.'],
 ['lowdoor','chapel-of-the-angel','The low doorway','Trace the marble surround of the passage into the Tomb.'],
 ['doorway','myrrh-bearers','The carved doorway','Turn the marble, compare six photographs and measure the opening beneath the cross.']
]
import {comparisonPage,startComparison} from './comparison.js'
import plates from './proofs.json'
import {saveComparison} from './postcard.js'
import {studyPage,lightStudy} from './lighting.js'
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
    ctrl.refinement.reset()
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
  if(ctrl.refinement.active())queueMicrotask(ctrl.refinement.restart)
  modal.innerHTML=''
  if(origin?.isConnected)origin.focus?.({preventScroll:true})
  if(resumePlaying&&!guide.ended)guide.play()
  else if(resumePlaying&&guide.ended&&settings.auto)onClose('advance')
 }
 function savedPlace(){
   const mark=bookmark()
   if(!mark)return ''
   const v=station(mark.id),t=byTour[mark.tour]
   const where=t?'Stop '+(t.stops.indexOf(mark.id)+1)+' of '+t.stops.length+' · '+t.title:v.side
   return `<div class="saved-visit">
    <button class="saved-go" data-go="bookmark-open">
     ${thumbnail(mark.id)}
     <span><small>${icon('bookmark')} Saved place${mark.time?' · '+clock(mark.time):''}</small>
     <strong>${v.title}</strong><span>${where}${mark.mood||mark.adjust?' · '+['Daylight','Low sun','Lamplight'][mark.mood]+(mark.adjust?' '+(mark.adjust>0?'+':'')+mark.adjust+' EV':''):''}</span></span>
    </button>
    <button class="saved-forget" data-go="bookmark-delete" aria-label="Remove saved place" title="Remove saved place">${icon('close')}</button>
   </div>`
 }
 function menu(){
  let {active,tour,saved}=getContext()
  display('menu',top('menu','Menu','Sacred Atlas')+`<div class="modal-scroll menu-links">
   ${saved?row('resume','Return to tour','play'):''}
   ${savedPlace()}
   ${row('routes','Guided tours','headphones','<small>'+tours.length+'</small>')}
   ${row('plan','Floor plan','map')}
   ${document.body.classList.contains('static')?'':row('ruler','Measure in 3D','ruler','<small>T</small>')}
   ${row('browse','All viewpoints','marker','<small>'+stops.length+'</small>')}
   ${row('panoramas','360° views','panorama','<small>'+spheres.length+'</small>')}
   ${row('gallery','Photographs','photo','<small>'+gallery.length+'</small>')}
   ${row('studies','Architectural studies','compare','<small>'+studies.length+'</small>')}
   ${atlasRow(active)}
   ${row('proofs','ThreeRT comparisons','rays','<small>'+plates.length+'</small>')}
   <hr>
   ${document.body.classList.contains('static')?'':row('lighting','Light study','daylight','<small>G</small>')}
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
   const cards=studies.filter(([id])=>id!=='arch-study'||!document.body.classList.contains('static')).map(([id,image,title,copy])=>`
    <button class="research-link" data-go="${id}">
     <span class="study-print">${!byId[image]?`<img alt="" src="${resource('data/thumb/'+image+'.webp')}">`:thumbnail(image)}</span>
     <span><strong>${title}</strong><span>${copy}</span></span>
     ${icon('next')}
    </button>`).join('')
   display('studies',top('studies','Architectural studies','Menu','menu')+
     '<div class="modal-scroll"><div class="study-index">'+cards+'</div>'+atlasRow(getContext().active)+'</div>')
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
     <div><div class="subtext">${t.stops.length} stops <b>·</b> ${t.textOnly?clock(Math.round(total(t)))+' reading':t.readings?'Audio and text':clock(Math.round(total(t)))+' audio'}</div>
     <h3>${t.title}</h3><p>${t.detail}</p></div>${icon('next')}
  </button>`).join('')
  display('routes',top('routes','Guided tours','Jerusalem · Old City')+`<div class="modal-scroll">
    ${saved&&!tour?row('resume','Continue '+byTour[saved.tour].title.toLowerCase(),'play'):''}
    ${savedPlace()}
    <div class="all-routes">${cards}</div>
    <div class="route-note">${icon('headphones')}English narration with captions. “Read” marks stops with timed text.</div>
   </div>`)
 }
 function travelSummary(itinerary){
   if(settings.reduced||document.body.classList.contains('static'))return ''
   const {ms,extended}=travelTime(itinerary.stops,settings.journeys)
   const time=clock(Math.round(ms/1000))+' travel · '+clock(Math.round(total(itinerary)+ms/1000))+' total'
   if(!extended)return '<p class="travel-time">'+time+'</p>'
   return option('journeys','Extended routes',settings.journeys,time)
 }
 function refreshTravel(){
   const box=modal.querySelector('[data-travel]')
   if(!box)return false
   box.innerHTML=travelSummary(byTour[box.dataset.travel])
   box.querySelector('button')?.focus({preventScroll:true})
   return true
 }
 function viewList(key='browse',options={}){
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
   ${itinerary?'':placeSearch()}
   <div class="modal-scroll">
    ${itinerary?`<div class="startline"><span>${itinerary.stops.length} stops · ${itinerary.textOnly?clock(Math.round(total(itinerary)))+' reading':itinerary.readings?'Audio and text':clock(Math.round(total(itinerary)))+' audio'}</span><button class="pill gold" data-start="${itinerary.id}">${icon('play')}${tour===key?'Restart':'Start tour'}</button></div>`:''}
    ${itinerary?`<div class="travel-summary" data-travel="${key}">${travelSummary(itinerary)}</div>`:''}
    <div class="itinerary-list" ${itinerary?'':'id="all-places"'}>${html}</div>
    ${itinerary?'':'<p class="empty-places" hidden>No matching viewpoints. Try a shorter name or clear the filters.</p>'}
   </div>`)
  if(!itinerary)wirePlaceSearch(modal,options)
  if(tour===key||!itinerary&&active&&!options.query&&!options.focus)modal.querySelector('.itinerary[aria-pressed=true]')?.scrollIntoView({block:'center'})
 }
 function showPlan(k){
   const tabbing=modal.open&&document.activeElement.matches('[data-layer]:focus-visible')
   level=k&&Object.hasOwn(maps,k)?k:activeLevel(ctrl)
   display('plan',top('plan','Floor plan','Explore the church')+plan(ctrl,level,getContext().active),
     tabbing?{autofocus:'.map-tabs [aria-pressed=true]'}:{})
   release=preparePlan(modal)
   const tabs=modal.querySelector('.map-tabs'),tab=tabs.querySelector('[aria-pressed=true]')
   if(tab)tabs.scrollLeft=tab.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-tab.offsetWidth)/2
   if(!k)modal.querySelector('.stop-row[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 function measurements(initial,auto=false){
   const from={studies:'Studies',sources:'Measurements',credits:'Credits',script:'Stop notes',text:'Stop notes',dimensions:'Published dimensions'}
   const back=Object.hasOwn(from,selected)?selected==='text'?'script':selected:'studies'
   const spec=initial||fromAddress('',getContext().active)
   display('measurements',top('measurements','Measured in photographs',from[selected]||'Studies',back)+measureLayout())
   release=prepareMeasurements(modal,spec,{
     images:()=>bytes('data/landmarks.bin'),full:true,auto,surface:state=>bytes(surfacePath(state)),
     local:!!window.book,atlas:atlasHere()?'atlas.html':'',
     launch:pair=>onClose('measurements',pair)
   })
 }
 function metalwork(initial=null){
   const back=selected==='facade'?'shrine':['script','text'].includes(selected)?'script':'studies'
   const from={shrine:'The Edicule entrance',script:'Stop notes',studies:'Studies'}
   display('metalwork',top('metalwork','The arch of lamps',from[back],back)+
     '<div class="modal-scroll">'+metalLayout()+'</div>')
   release=prepareMetal(modal,initial||parseMetal(new URLSearchParams()),{
     files:(name,signal)=>bytes('data/elevation/'+name,signal),
     url:q=>location.href.split('#')[0]+'#metalwork?'+q
   })
   if(!document.body.classList.contains('static')&&!ctrl.state.lamp)
     modal.querySelector('.mt-nav').insertAdjacentHTML('beforebegin',
       `<div class="mt-nav"><button data-go="lamp-study">${icon('lamplight')} Inspect in the church</button></div>`)
 }
 function portalStudy(initial=null){
   const back=selected==='script'||selected==='text'?'script':selected==='facade'?'facade':'studies'
   if(!initial&&back==='script'&&getContext().active==='ladder'){
     initial={page:'detail',subject:'ladder',detail:'front165',key:'front58'}
   }
   const title={facade:'The south entrance',script:'Stop notes',studies:'Studies'}[back]
   display('portals-study',top('portals-study','The south façade',title,back)+portalLayout())
   registeredStudy(preparePortals,portalStreams,initial,'.pv [data-pv=launch]')
 }
 function eastStudy(initial=null){
   const back=selected==='facade'?'shrine':['script','text'].includes(selected)?'script':'studies'
   const from={shrine:'The Edicule entrance',script:'Stop notes',studies:'Studies'}
   display('east-study',top('east-study','The Edicule entrance',from[back],back)+
     '<div class="modal-scroll">'+eastLayout()+'</div>')
   registeredStudy(prepareEast,ediculeStreams,initial,'.ee [data-ee=launch]')
 }
 function registeredStudy(prepare,base,initial,button){
   let observer
   const launch=(pair,notice)=>{
     if(ctrl.waiting){
       notice('Opening the 3D tour…')
       observer?.disconnect()
       observer=new MutationObserver(()=>{
         if(ctrl.waiting)return
         observer.disconnect()
         const open=modal.querySelector(button)
         if(open?.dataset.reading===pair.data.link)open.click()
         else notice('The points changed. Open the current reading again.')
       })
       observer.observe(document.body,{attributes:true,attributeFilter:['class']})
       return
     }
     if(!ctrl.world){notice('The tour is unavailable. You can still save this reading.');return}
     onClose('measurements',pair)
   }
   const leave=prepare(modal,initial,{
     bytes,base,atlas:atlasHere()?'atlas.html':null,visit:id=>onClose('visit',id),launch
   })
   release=()=>{observer?.disconnect();leave()}
 }
 function doorway(initial=null){
   const returning=selected==='survey'&&modal.querySelector('.bar-text [data-go=doorway]')
   if(!initial&&returning)initial={...doorRequest(),page:'section',cut:true,mm:+modal.querySelector('#sc-range').value}
   const back=selected==='facade'?'lowdoor':selected==='script'||selected==='text'?'script':selected==='survey'&&!returning?'survey':'studies'
   const from={lowdoor:'The low doorway',script:'Stop notes',survey:'Inside the Edicule',studies:'Studies'}
   display('doorway',top('doorway','The carved doorway',from[back],back)+doorLayout())
   let observer
   const open=(pair,notice)=>{
     if(ctrl.waiting){
       const launch=modal.querySelector('[data-d-action=launch]')
       notice('Opening the 3D tour…')
       observer?.disconnect()
       observer=new MutationObserver(()=>{
         if(ctrl.waiting)return
         observer.disconnect()
         if(!launch.isConnected||launch.disabled)return
         if(pair.data.link===launch.dataset.reading)launch.click()
         else notice('The points changed. Choose See in 3D to open this reading.')
       })
       observer.observe(document.body,{attributes:true,attributeFilter:['class']})
       return
     }
     if(!ctrl.world){notice('The 3D tour is unavailable. Save the reading or keep exploring this study.');return}
     onClose('measurements',pair)
   }
   const leave=prepareDoorway(modal,initial,{
     bytes,launch:open,visit:()=>onClose('visit','myrrh-bearers'),
     plan:mm=>survey({id:'lip',h:mm>=1250?130:120,layer:'both',source:'model',profile:mm})
   })
   release=()=>{observer?.disconnect();leave()}
 }
 function dimensions(){
   const from={studies:'Studies',sources:'Measurements',about:'About the model',script:'Stop notes',text:'Stop notes'}
   const back=Object.hasOwn(from,selected)?selected==='text'?'script':selected:'menu'
   display('dimensions',top('dimensions','Published dimensions',from[selected]||'Menu',back)+dimensionPage(getContext().active))
   prepareDimensions(modal)
 }
 function survey(initial=null){
   let back=['sources','about','script','menu','studies','doorway'].includes(selected)?selected:selected==='text'?'script':'menu'
   let over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',doorway:'The carved doorway'}[back]
   display('survey',top('survey','Inside the Edicule',over,back)+comparison())
   const s=ctrl.state
   let observer=null
   const open=(pair,notice)=>{
     const button=modal.querySelector('[data-sc=launch]')
     if(ctrl.waiting){
       notice('Opening the 3D cutaway…')
       observer?.disconnect()
       const requested=pair.data.link
       observer=new MutationObserver(()=>{
         if(ctrl.waiting)return
         observer.disconnect()
         observer=null
         if(button.isConnected&&!button.closest('[hidden]')&&!button.disabled&&button.dataset.reading===requested)button.click()
       })
       observer.observe(document.body,{attributes:true,attributeFilter:['class']})
       return
     }
     if(!ctrl.world){notice('The live cutaway is unavailable. Save the reading or use the plan.');return}
     onClose('section-pair',pair)
   }
   const leaveStudy=prepareStudy(modal,s?.mode==='section'&&s.level==='edicule'?s:null,initial,open)
   modal.querySelector('[data-sc=carving]').onclick=()=>doorway({...doorRequest(),page:'section',cut:true,mm:+modal.querySelector('#sc-range').value})
   release=()=>{observer?.disconnect();leaveStudy()}
 }
 function parvis(){
   const links={studies:'Studies',lighting:'Light study',facade:'The south entrance',credits:'Credits'}
   const back=Object.hasOwn(links,selected)?selected:'studies'
   display('facade',top('facade','The parvis at night',links[back],back)+parvisPage())
   prepareParvis(modal)
 }
 function facade(east=false){
   const back=selected==='metalwork'||modal.querySelector('.parvis-body')?'studies':['sources','about','script','menu','studies','credits'].includes(selected)?selected:selected==='text'?'script':'menu'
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
 function traces(which){
   const back=selected==='helena'?'helena':selected==='script'?'script':'studies'
   const title={helena:'St Helena scans',script:'Stop notes',studies:'Studies'}[back]
   const shaft=which==='shaft'||(!which&&getContext().active==='north-altar')
   display('traces',top('traces','Two scans of St Helena',title,back)+tracePage())
   release=prepareTraces(modal,shaft?'shaft':'flight')
 }
 function roomStudy(initial=null){
   const back=selected==='script'||selected==='text'?'script':selected==='helena'?'helena':'studies'
   const title={helena:'St Helena scans',script:'Stop notes',studies:'Studies'}[back]
   display('st-helena',top('st-helena','Inside St Helena',title,back)+roomLayout())
   let observer
   const launch=(pair,notice)=>{
     const open=modal.querySelector('[data-hr=launch]')
     if(ctrl.waiting){
       notice('Opening the 3D tour…')
       observer?.disconnect()
       observer=new MutationObserver(()=>{
         if(ctrl.waiting)return
         observer.disconnect()
         if(!open.isConnected||open.disabled)return
         if(open.dataset.reading===pair.data.link)open.click()
         else notice('The reading changed. Choose Open in 3D tour to continue.')
       })
       observer.observe(document.body,{attributes:true,attributeFilter:['class']})
       return
     }
     if(!ctrl.world){notice('The 3D tour is unavailable. You can still explore and save the reading.');return}
     onClose('measurements',pair)
   }
   const leave=prepareRoom(modal,initial,{
     bytes,base:roomStreams,atlas:atlasHere()?'atlas.html':'',visit:id=>onClose('visit',id),launch,retry:roomStudy
   })
   release=()=>{observer?.disconnect();leave()}
 }
 function helena(){
   const back=['sources','about','script','menu','studies','credits'].includes(selected)?selected:selected==='text'?'script':selected==='traces'?'studies':'menu'
   const over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',credits:'Credits'}[back]
   const place=getContext().active
   display('helena',top('helena','St Helena scans',over,back)+helenaPage())
   release=prepareHelena(modal,place)
 }
 function drawings(name){
   const back=selected==='networks'?'resume-room':['sources','about','script','menu','credits'].includes(selected)?selected:'studies'
   const over={'resume-room':'Chapel point clouds',script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',credits:'Credits'}[back]
   display('facade',top('facade','The measured church',over,back)+drawingPage(name))
   release=prepareDrawing(modal,name)
 }
 let dig=null,returnDig=false
 function excavation(name){
   const fromPhoto=selected==='photo'&&returnDig
   if(!fromPhoto){
     const back=['sources','about','script','menu','studies','credits','detail'].includes(selected)?selected:selected==='text'?'script':'studies'
     const here=['script','detail'].includes(back)||!selected?getContext().active:null
     dig=digState(name,here,back)
   }
   const {back}=dig
   const over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',credits:'Credits',detail:'Back to detail'}[back]
   display('facade',top('facade','Beneath St Vartan',over,back==='detail'?'dig-detail':back)+excavationPage(dig))
   release=prepareExcavation(modal,dig)
   if(fromPhoto)modal.querySelector('.dig-body [data-image]')?.focus()
 }
 let roomState,returnRoom=false
 function network(which,asset){
   const from=selected==='photo'&&returnRoom
   const viaComparison=selected==='facade'&&!!modal.querySelector('.chapel-body')
   const fromNotes=['text','script'].includes(selected)
   const visit=getContext().active
   if(!from&&which!=='resume'){
     const use=asset||(!which&&viaComparison?modal.querySelector('.paired-pane')?.dataset.key:'')
     const source=which||use||visit||''
     const room=source==='james'||source==='saint-james'||source.startsWith('james-')?'james':'john'
     const back=viaComparison?'back-to-pair':fromNotes?'script':selected==='credits'?'credits':'studies'
     roomState={room,back,asset:use||room+'-hall'}
   }
   if(!roomState)roomState={room:'john',back:'studies'}
   const {back}=roomState
   const where={'back-to-pair':'West chapels',credits:'Credits',script:'Stop notes',studies:'Studies'}[back]
   display('networks',top('networks','Chapel point clouds',where,back)+networkPage(),from?{autofocus:'.camera-photo'}:{})
   release=prepareNetwork(modal,roomState)
 }
 function matchRoom(){
   if(roomState?.pair)epochs(roomState.pair,false,true,true)
 }
 function previousPair(){
   epochs(undefined,false,true,true,true)
 }
 let epochState=null,returnEpoch=false,previousStudy=null
 function epochs(name,sky=false,chapel=false,viaRoom=false,restore=false){
   const fromPhoto=selected==='photo'&&returnEpoch
   if(restore&&previousStudy)epochState=previousStudy
   if(!fromPhoto&&!restore){
     const back=['sources','about','script','menu','studies','credits','helena'].includes(selected)?selected:selected==='text'?'script':'studies'
     const place=chapel&&getContext().active==='james-lights'?'james-windows':sky||chapel?getContext().active:back==='helena'?'columns':back==='script'?getContext().active:'lintels'
     if(!viaRoom)previousStudy=null
     epochState={name:name||place,back:viaRoom?'resume-room':back,sky,chapel}
   }
   const {back}=epochState
   const study=epochState.sky?roofs:epochState.chapel?chapels:{epochPage,prepareEpoch}
   const over={script:'Stop notes',menu:'Menu',studies:'Studies',sources:'Measurements',about:'About the model',credits:'Credits',helena:'St Helena','resume-room':'Chapel point clouds'}[back]
   display('facade',top('facade',epochState.sky?'Two domes over Jerusalem':epochState.chapel?'The west chapels':'Then and now',over,back)+study.epochPage(epochState.name),fromPhoto?{autofocus:'.epoch-body [data-image]'}:{})
   if(epochState.chapel&&back!=='resume-room')previousStudy=epochState
   release=study.prepareEpoch(modal,epochState)
   if(restore)modal.querySelector('[data-go="chapel-points"]')?.focus({preventScroll:true})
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
 function panoramas(id,routeId){
   const {active,tour}=getContext()
   display('panorama',spherePage(),{autofocus:'.pan-frame'})
   release=preparePanorama(modal,id||active,{
     active,routeId:routeId||(!id&&tour),thumb:thumbnail,quiet:settings.muted,reduced:settings.reduced,
     asset:async path=>{if(window.book)await window.book.wait(path);return resource(path)}
   })
 }
 function photo(k){
  if(selected!=='photo')returnRoom=selected==='networks'
  if(selected!=='photo')returnDig=selected==='facade'&&!!modal.querySelector('.dig-body')
  if(selected!=='photo')returnEpoch=selected==='facade'&&!!modal.querySelector('.epoch-body')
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
    <div class="photo-bar"><div class="eyebrow">${returnRoom?`<button data-go="resume-room">${icon('back')} Chapel points</button>`:returnDig?`<button data-go="excavation">${icon('back')} Beneath St Vartan</button>`:returnEpoch?`<button data-go="${epochState.sky?'skyline':epochState.chapel?'chapel-views':'then-and-now'}">${icon('back')} ${epochState.sky?'Two domes':epochState.chapel?'West chapels':'Then and now'}</button>`:photoOrigin!==null?`<button data-detail="${photoOrigin}">${icon('back')} Back to detail</button>`:lastCarving?`<button data-go="carvings">${icon('back')} Wood and stone</button>`:`<button data-go="gallery">${icon('grid')} Photographs</button>`}<b>${padded(photoIndex+1)} / ${padded(gallery.length)}</b></div>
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
  const fragments=cues[id],now=guide.position,route=getContext().tour
  const transcript=fragments?fragments.map(({time,line},i)=>{
    const current=now>=time&&now<(fragments[i+1]?.time??Infinity)
    const href=stopFragment(id,route,time,ctrl.lightState).replaceAll('&','&amp;')
    return `<a href="${href}" data-line="${time}" ${current?'aria-current="true"':''} aria-label="${line} · ${s.reading?'Read':'Play'} from ${clock(time)}">${line}</a>`
  }).join(' '):s.speech||s.text
  const tip=fragments?`<div class="speech-guide">${icon(s.reading?'script':'headphones')} Select a line to ${s.reading?'read':'listen'} from there</div>`:''
  const saved=bookmark()
  const repeat=saved?.id===id&&saved.tour===route
  const text=`<div class="modal-scroll prose">${tip}<div class="transcript">${transcript}</div>
    <div class="linkrow">${!durations[s.id]?'':`<button data-go="listen">${icon(s.reading?'play':'headphones')}${s.reading?'Start reading':'Play from start'}</button>`}${row('copy',fragments&&now>.25&&!guide.ended?'Copy link at '+clock(now):'Copy stop link','link')}
       <button data-go="bookmark-save">${icon('bookmark')}<span>${repeat?'Update saved place':'Save this place'}</span></button>
    </div>
    <p class="bookmark-feedback" role="status" aria-live="polite"></p>
    ${spheres.includes(id)?row('panoramas','Look around in 360°','panorama'):''}
    ${detailLinks(id)}
    ${s.speech?`<h3 class="blocktitle">A closer look</h3><p>${s.text}</p>`:''}
    ${hasDimension(s.id)?dimensionButton():''}
    ${areaFor(s.id)?measurementsButton():''}
    ${['edicule','chapel-of-the-angel','myrrh-bearers'].includes(s.id)?`<button class="survey-link" data-go="east-study">${icon('ruler')}<span>The Edicule entrance<small>Measure the stonework in seven photographs</small></span>${icon('next')}</button>`:''}
    ${s.id==='edicule'?`<button class="survey-link" data-go="metalwork">${icon('focus')}<span>The arch of lamps<small>Turn the metalwork above the entrance</small></span>${icon('next')}</button>`:''}
    ${['portals','courtyard','ladder'].includes(s.id)?`<button class="survey-link" data-go="portals-study">${icon('ruler')}<span>${s.id==='ladder'?'The Immovable Ladder<small>Compare eleven views across four dates</small>':'The south façade<small>Explore the entrance and compare five photographs</small>'}</span>${icon('next')}</button>`:''}
    ${['chapel-of-the-angel','myrrh-bearers'].includes(s.id)?`<button class="survey-link" data-go="doorway">${icon('ruler')}<span>The carved doorway<small>Inspect the marble and six photographs</small></span>${icon('next')}</button>`:''}
    ${s.id==='west-leaf'?carvingButton('door')+facadeButton():s.descent?helenaButton()+(['incised-crosses','saint-helena','north-altar'].includes(s.id)?carvingButton('crosses'):''):s.id==='rotunda'?vaultButton()+arcadeButton():s.arcade?arcadeButton()+(s.id==='gallery-vault'?vaultButton():''):s.id==='coptic-chapel'?vaultButton()+studyButton():s.id==='edicule'?eastButton()+studyButton():['chapel-of-the-angel','myrrh-bearers','tomb'].includes(s.id)?doorButton()+studyButton():s.shrine?studyButton():['portals','courtyard','ladder'].includes(s.id)?facadeButton()+(s.id==='portals'?carvingButton('door'):''):''}
    ${hasEpoch(s.id)?epochButton():''}
    ${chapels.hasEpoch(s.id)?chapelButton():''}
    ${/^(?:saint-john|saint-james|james-|john-|well$)/.test(s.id)?`<button class="survey-link" data-go="chapel-points">${icon('cloud')}<span>Chapel point clouds<small>Trace the camera positions</small></span>${icon('next')}</button>`:''}
    ${s.type==='orbit'?skylineButton():''}
    ${s.excavation?excavationButton():''}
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
   ['/','Find a viewpoint by place, area or format'],
   ['I','Inspect a detail at this guided stop'],
   ['V','Open a 360° view'],
   ['G','Change the lighting and save a view'],
   ['T','Measure between two points in 3D'],
   ['P / H','Floor plan or help'],
   ['Esc','Close a panel or leave the guide']
  ]
  display('help',top('help','How to explore','Visitor guide')+`<div class="modal-scroll prose">
    <p class="lede">Select a gold point to visit that place.</p>
    <p>In the stop notes, choose a line to play or read from that point. Use <strong>Save this place</strong> to keep a single bookmark in this browser. Return from the menu or Guided tours. The × beside a saved place removes it.</p>
    <p>During a tour, select a magnifying glass to pause the guide and see the detail up close. Open the transcript or reading for the full list at that stop.</p>
    <p>On touch screens, drag to look and pinch to zoom. Use the thumbstick to walk. Drag with two fingers to pan the cutaway.</p>
    <p>A guide waits at each stop unless autoplay is on. Tours marked “Audio and text” combine recordings with timed readings. A reading time beside a tour means it uses text throughout. Look for “Read” beside individual stops. Pause to read at your own pace or open the full text at any time. To explore on your own, close the guide. Choose <b>Return to tour</b> to restore the view and narration.</p>
    <p>Choose Roof plan for a view from above and the flight through the belfry. Select Dome centres to measure the separation of the two crosses in plan. Choose Rooftop for the monastery court above the chapel of St Helena. Use the floor plan to move between them. Pinch or scroll on a plan to see a room in detail. Choose the ruler and select two points to estimate their horizontal separation in the model. Open <b>Architectural studies</b> in the menu to compare dimensions, photographs, plans and 3D scans. Cutaway is a virtual viewpoint. Drag the height slider to see sections relative to the main floor. The Edicule preset uses the floor of its outer chamber. Dark hatching shows a cut through the model. Unexplored spaces can appear solid.</p>
    <p><b>360° views</b> lets you look all around, including straight up at the domes. Each panorama is rendered from the model. Open Details and select a feature to face it. Use the arrows to change rooms, or All views to jump to another part of the church. Tap the image to hide the controls and double-tap it to reset the view. Close the panorama to return to your guide.</p>
    <p><b>ThreeRT comparisons</b> shows nine views with a movable divider. Magnify a detail and compare the lighting even without WebGPU.</p>
    <p><b>Light study</b> changes the lighting across the 3D tour. Render a still with your processor or with hardware WebGPU. On a compatible desktop you can also turn on <b>Refine the tour when I stop</b>. This uses extra data and battery. The renderer pauses as soon as you move. Reopen Light study to switch it off.</p>
    ${atlasHere()?'<p><b>Evidence atlas</b> opens a separate tab at your current stop. Explore the point data, inspect a pair of landmarks or compare lighting at one of nine cameras.</p>':''}
    <p><b>Measure in 3D</b> in the menu lets you select two surfaces in the current view. Drag to turn between selections. With a keyboard, move the crosshair with the arrows, hold Shift for small adjustments and press Enter to place each point. Backspace removes the last point. Escape returns to the tour.</p>
    <p>The distance is a straight line, even through a wall. The two markers stay visible through other surfaces as you turn. In a cutaway, you can select the new face of a sliced wall. Transparent glass and foliage are ignored. Save records the model coordinates in metres from the centre of the Rotunda. Measurements are estimates. A preview mesh can omit small details.</p>
    <section class="keys">${shortcuts.map(([k,s])=>`<div><kbd>${k}</kbd><span>${s}</span></div>`).join('')}</section>
    ${document.body.classList.contains('static')?'':row('lighting','Light study','daylight','<small>G</small>')}
   ${row('settings','Viewing options','settings')}
   </div>`)
 }
 function proofs(id,args){
   const from=selected==='lighting'&&!document.body.classList.contains('static')
   const index=plates.findIndex(p=>p[0]===(id||ctrl.state.id))
   display('proofs',top('proofs','ThreeRT comparisons',from?'Light study':'Menu',from?'lighting':'menu')+comparisonPage())
   release=startComparison(modal,{
    index:index<0?0:index,args,atlas:atlasHere(),
    image:async (id,kind)=>{
      const path='data/rt/views/'+id+'-'+kind+'.webp'
      if(window.book)await window.book.wait(path)
      return resource(path)
    },
    save:saveComparison,
    visit:(id,mood)=>{
      const light={mood,adjust:0}
      if(id==='cutaway-lengthwise')onClose('cutaway',null,light)
      else if(id==='intro')onClose('home',null,light)
      else if(Object.hasOwn(byId,id))onClose('visit',id,light)
    },
    staticOnly:document.body.classList.contains('static')
   })
 }
 function lighting(){
   if(document.body.classList.contains('static')){proofs();return}
   display('lighting',top('lighting','Light study','Sacred Atlas')+studyPage(settings))
   release=lightStudy(modal,ctrl,settings)
 }
 function lampHint(){
   return ctrl.pendingFittings?'Opening the 2018 lamp study…':
     'Estimate from photographs of the east entrance. The original model stays in panoramas and survey comparisons.'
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
    ${option('journeys','Extended routes',settings.journeys,'Follow longer walks and rooftop flights. Select Skip to arrive at any stop.')}
    ${option('reduced','Reduce motion',settings.reduced,'Jump directly between fixed views.')}
    ${option('seated','Seated view',settings.height<1.5,'Lower the camera to about 1.2 m above the floor.')}
    <div class="subtext">Rendering</div>
    ${document.body.classList.contains('static')?'':`<button class="study-setting" data-go="lighting">${icon('daylight')}Light study <small>${settings.trace?'ThreeRT · ':''}${['Daylight','Low sun','Lamplight'][settings.mood]}</small>${icon('next')}</button>`}
    ${document.body.classList.contains('static')?'':option('drum','Rotunda arch study',ctrl.state.bay?ctrl.state.estimate:settings.drum,ctrl.world&&!ctrl.world.hasDrum?'The study file is unavailable. The original arches remain visible.':'Try a shallower, pointed profile and the south-west door in the live 3D view. Based on photographs. Panoramas retain the original model.')}
    ${document.body.classList.contains('static')?'':`<button class="study-setting" data-go="arch-study">${icon('orbit')}View the arches <small>20 bays</small>${icon('next')}</button>`}
    ${document.body.classList.contains('static')?'':option('lamps','Edicule lamps · 2018',ctrl.state.lamp?ctrl.state.estimate:settings.fittings,lampHint())}
    ${document.body.classList.contains('static')?'':`<button class="study-setting" data-go="lamp-study">${icon('lamplight')}Inspect the arch <small>5 views</small>${icon('next')}</button>`}
    ${option('context','Show the Old City',settings.context,'Surrounding streets and buildings are approximate.')}
    <label for="quality">Model detail</label>
    <div class="quality" id="quality">${Object.entries({eco:'Low power',auto:'Adaptive',full:'Full detail'}).map(([k,v])=>`<button data-quality="${k}" aria-pressed="${k===settings.quality}">${v}</button>`).join('')}</div>
    <p>Low power keeps a lighter 3D model and loads nearby surfaces. Adaptive keeps nearby stonework and railings in view as you move. Stop to see the full surfaces. On touch devices it releases distant rooms as you move. Full detail can be slow on older devices.${ctrl.world?.software?' This browser uses software rendering. It displays fine geometry with simplified materials.':''}</p>
   </div>`,{stay:!!autofocus,autofocus})
 }
 function doc(key){
  const title={sources:'Measurements and sources',about:'About the model',credits:'Credits and licences',licenses:'Software licences'}[key]
  const copy=key==='about'?about():key==='sources'?sources():key==='credits'?credits():`<section class="prose legal">${Object.entries(licenses).map(([k,t])=>`<h3>${k}</h3><pre>${t.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre>`).join('')}</section>`
  display(key,top(key,title,key==='licenses'?'Credits':'Sacred Atlas',key==='licenses'?'credits':'menu')+'<div class="modal-scroll">'+copy+'</div>')
  if(key==='licenses'){
    const s=modal.querySelector('.legal')
    const title=document.createElement('h3'),terms=document.createElement('pre')
    title.textContent='ThreeRT and dependencies'
    terms.textContent='Loading notices…'
    s.prepend(title,terms)
    bytes('data/rt/notices.json').then(buffer=>{
      if(terms.isConnected)terms.textContent=JSON.parse(new TextDecoder().decode(buffer)).text
    }).catch(()=>{terms.textContent='The ThreeRT notices could not be opened. They are also included in the project under rt/THIRD-PARTY-RT.txt.'})
  }
 }
 function finish(){
   const {tour}=getContext(),t=byTour[tour]
   display('finish',top('finish','Tour complete',t?.title||'Sacred Atlas')+`<div class="modal-scroll prose">
   <p class="lede">You’ve reached the last stop.</p><p>Stay here to look around, return to the courtyard, or choose a different route.</p>
   <div class="menu-links">${row('explore','Explore this space','walk')}${row('to-courtyard','South courtyard','door')}${row('routes','Choose another tour','headphones')}${row('home','Return to overview','home')}</div></div>`)
 }
 modal.addEventListener('cancel',e=>{e.preventDefault();close()})
 modal.addEventListener('click',e=>{if(e.target===modal)close()})
 return {lampHint,menu,proofs,lighting,parvis,panoramas,studyIndex,routes,viewList,refreshTravel,showPlan,dimensions,metalwork,measurements,survey,doorway,eastStudy,portalStudy,roomStudy,facade,vault,arcade,epochs,network,matchRoom,previousPair,drawings,excavation,digDetail:()=>detail(detailIndex),helena,traces,carvings,archive,photo,photoStep,script,detail,detailStep,help,settingsPanel,doc,finish,close,
  get active(){return selected},get isOpen(){return modal.open},get level(){return level},get back(){return lastPage},
  resumeOnClose(){playing=true},get playing(){return playing}}
}
