import {bookmark,savePlace,stopFragment,timeAt,lightAt} from './visitMemory.js'
import {paintIcons,icon} from './icons.js'
import {resource,bytes} from './engine.js'
import {lampViews} from './lamps.mjs'
import {createController} from './controller.js'
import {createGuide,toggle,durations} from './guide.js'
import {createPanels} from './panels.js'
import {fromAddress,sites} from './landmarkData.mjs'
import {sectionRequest} from './planReadings.mjs'
import {roomRequest} from './surveyRoom/views.mjs'
import {parseMetal} from './elevation/galleryData.mjs'
import {eastRequest} from './elevation/records.mjs'
import {portalRequest} from './portals/records.mjs'
import {doorRequest} from './doorway/records.mjs'
import {paintCard} from './appbar.js'
import {stops,tours,byTour,byId} from './stops.mjs'
import {station,sectionLevel,cuts,cutLabel,levelFor} from './studio.js'
import {clamp} from './navigation.mjs'

const $=s=>document.querySelector(s)
const body=document.body
const urlFlags=new URLSearchParams(location.search)
const settings={fittings:urlFlags.get('fittings')==='1',journeys:urlFlags.get('journeys')!=='0',drum:urlFlags.get('drum')==='1',trace:false,reflected:false,fineSurfaces:false,mood:0,adjust:0,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches||urlFlags.has('reduced'),cc:false,auto:false,muted:false,details:true,labels:true,height:1.67,context:true,quality:urlFlags.has('hq')?'full':urlFlags.has('eco')||navigator.connection?.saveData?'eco':'auto'}
const context={tour:null,active:null,free:false,minimized:false,saved:null}
let toastTimer=0,ctrl,panels,guide,returnToGuide=false
function notify(message,delay=2350){
 const z=$('#toast')
 clearTimeout(toastTimer)
 z.textContent=message;z.hidden=false
 toastTimer=setTimeout(()=>{z.hidden=true},delay)
}
function updateText(t){$('#reader').textContent=t}
function refresh(){paintCard(ctrl,guide,context,settings)}
function next(d=1,automatic=false){
 const t=byTour[context.tour]
 if(!t||!context.active){
  if(automatic){guide.pause();return}
  if(context.active&&byId[context.active]){
    let i=clamp(byId[context.active].index+d,0,stops.length-1)
    visit(stops[i].id,null,{speak:false})
  }
  return
 }
 let idx=t.stops.indexOf(context.active)+d
 if(idx<0)return
 if(idx>=t.stops.length){guide.pause();panels.finish();return}
 visit(t.stops[idx],t.id,{travel:true,speak:true})
}
function sound(){
 settings.muted=!settings.muted;guide.sound()
 if(!panels?.isOpen)notify(settings.muted?'Narration muted':'Narration on')
}
function saveTour(){
 if(context.tour&&context.active){
   context.saved={tour:context.tour,id:context.active,...ctrl.lightState,time:guide.position,play:guide.playing||panels?.playing,ended:guide.ended}
 }
 context.tour=null
}
function leave(){
 saveTour();guide.stop()
 context.active=null;context.free=true;context.minimized=false
 $('#captions').hidden=true
}
function setHash(id,tour=null,time=0){
 const str=id?stopFragment(id,tour,time,ctrl.lightState):''
 if(location.hash===str)return
 try{history.replaceState(null,'',location.pathname+location.search+str)}
 catch{if(location.protocol==='file:')try{history.replaceState(null,'',location.href.split('#')[0]+str)}catch{}}
}
// Retain the original link time when changing a preset that came
// with a view. A plain stop remains a plain stop until Copy Link.
function setArchAddress(bay,estimate){
 const fragment=stopFragment('drum-'+bay,null,0,ctrl.lightState)
 const suffix=estimate?'':(fragment.includes('?')?'&':'?')+'profile=original'
 try{history.replaceState(null,'',fragment+suffix)}catch{}
}
function inspectArch(bay=18,estimate=true,options={}){
 if(!Number.isInteger(bay)||bay<1||bay>20)return
 if(body.classList.contains('static')){visit('rotunda');notify('The arch study needs the live 3D view.');return}
 leave();panels.close(false)
 if(!ctrl.world)ctrl.showStop('rotunda',{instant:true})
 ctrl.finishTravel()
 setArchAddress(bay,estimate)
 ctrl.showBay(bay,estimate,options)
}
function inspectLamp(index=1,estimate=true,options={}){
 if(!Number.isInteger(index)||!lampViews[index-1])return
 if(body.classList.contains('static')){panels.metalwork();notify('The inspection needs a live model.');return}
 leave();panels.close(false)
 if(!ctrl.world)ctrl.showStop('edicule',{instant:true})
 ctrl.finishTravel()
 ctrl.showLamp(index,estimate,options)
}
function lampAddress(state){
 const fragment=stopFragment('lamp-'+state.lamp,null,0,ctrl.lightState)
 const suffix=state.estimate?'':(fragment.includes('?')?'&':'?')+'profile=original'
 try{history.replaceState(null,'',fragment+suffix)}catch{}
}
function fitted(error){
 if(ctrl.state.lamp){
   refresh()
   arrived(ctrl.state)
 }else{
   const url=new URL(location.href)
   if(settings.fittings)url.searchParams.set('fittings','1')
   else url.searchParams.delete('fittings')
   try{history.replaceState(null,'',url.href)}catch{}
 }
 if(panels.isOpen&&panels.active==='settings'&&!ctrl.pendingFittings){
   const toggle=$('[data-toggle="lamps"]')
   if(toggle){
     toggle.setAttribute('aria-checked',ctrl.state.lamp?ctrl.state.estimate:settings.fittings)
     toggle.querySelector('small').textContent=error?'Unavailable. Select again to retry.':panels.lampHint()
   }
 }
}
function lightingChanged(){
 if(ctrl.state.lamp){lampAddress(ctrl.state);return}
 if(ctrl.state.bay){setArchAddress(ctrl.state.bay,ctrl.state.estimate);return}
 const [id,raw]=location.hash.slice(1).split('?')
 if(!raw||!(Object.hasOwn(byId,id)||id==='exterior'||id.startsWith('cutaway-')))return
 const args=new URLSearchParams(raw)
 if(!args.has('light')&&!args.has('ev'))return
 const route=args.get('tour')
 setHash(id,route===context.tour?route:null,timeAt(id,args))
}
function visit(k,tour=null,{travel=false,speak=false,time=0,initial=false,keep=false,light=null}={}){
 const s=station(k)
 if(!s)return
 if(!tour&&context.tour&&!keep)saveTour()
 panels.close(false);guide.stop()
 if(tour)context.saved=null
 if(!travel)context.minimized=false
 context.tour=byTour[tour]?.stops.includes(k)?tour:null
 context.active=k;context.free=false
 guide.prepare(k,time)
 if(light)ctrl.openLight(light)
 setHash(k,context.tour,time)
 ctrl.showStop(k,{travel,instant:initial,onDone:()=>{
   if(speak&&!panels.isOpen&&context.active===k&&!guide.playing&&!document.hidden)guide.play()
   const route=byTour[context.tour]?.stops
   if(route&&route.indexOf(k)<route.length-1)guide.preload(route[route.indexOf(k)+1])
 }})
}
function resume(){
 let info=context.saved
 if(!info)return
 visit(info.id,info.tour,{light:{mood:info.mood,adjust:info.adjust},time:info.ended?0:info.time,speak:info.play&&!info.ended,keep:true})
}
function home(intro=true){
 leave();panels.close(false);setHash(intro?'':'exterior')
 ctrl.overview(intro,{instant:settings.reduced})
}
function section(k,lengthwise=false,cleared=false,cut,reading=null){
 if(!Object.hasOwn(cuts,k))k='main'
 if(body.classList.contains('static')){panels.showPlan(k);return}
 leave();panels.close(false);setHash(lengthwise?'cutaway-lengthwise':'cutaway-'+k)
 ctrl.selectLevel(k,{instant:!!reading||ctrl.state.mode==='section',lengthwise,cleared,cut,saved:!!context.saved})
 if(reading)ctrl.ruler.start(reading)
}
function manual(){
 ctrl.finishTravel()
 leave();panels.close(false)
 refresh();ctrl.reframe();ctrl.mark()
 setHash(ctrl.state.mode==='interior'?ctrl.state.id:'exterior')
}
function arrived(state){
 if(state.lamp){
   updateText(lampViews[state.lamp-1].title+' · '+(ctrl.pendingFittings?'Opening lamp study':state.estimate?'2018 photographic estimate':'Original model'))
   lampAddress(state)
   return
 }
 if(state.bay){
   updateText('Rotunda · Bay '+state.bay+' of 20 · '+(state.estimate?'Photographic estimate':'Original model'))
   setArchAddress(state.bay,state.estimate)
   return
 }
 if(state.intro)guide.preload('courtyard')
 if(state.id)updateText((station(state.id)?.title||'')+(context.tour?' · Stop '+(byTour[context.tour].stops.indexOf(state.id)+1):''))
 if($('#place')&&state.mode==='interior')$('#place').textContent=ctrl.location
}
function choosePlace(k){
 if(context.tour&&byTour[context.tour].stops.includes(k)){
   const t=byTour[context.tour],i=t.stops.indexOf(context.active)
   visit(k,t.id,{speak:true,travel:Math.abs(t.stops.indexOf(k)-i)===1})
 }else visit(k,null,{travel:!!station(context.active)?.nearby?.includes(k)})
}
function start(tour){const t=byTour[tour];if(t)visit(t.stops[0],t.id,{speak:true})}
function routeFromLink(first=false){
 ctrl.ruler.stop(false)
 const [id,query]=location.hash.slice(1).split('?')
 const args=new URLSearchParams(query),tour=args.get('tour')
 if(/^lamp-[1-5]$/.test(id)){
   const light=lightAt(args)
   if(light)ctrl.openLight(light)
   inspectLamp(Number(id.slice(5)),args.get('profile')!=='original',{instant:true})
   return
 }
 if(/^drum-(?:[1-9]|1[0-9]|20)$/.test(id)){
   const light=lightAt(args)
   if(light)ctrl.openLight(light)
   inspectArch(Number(id.slice(5)),args.get('profile')!=='original',{instant:true})
   return
 }
 const target=Object.hasOwn(byId,id)||id==='exterior'||id.startsWith('cutaway-')
 const light=target?lightAt(args):null
 if(light&&!Object.hasOwn(byId,id))ctrl.openLight(light)
 if(Object.hasOwn(byId,id))visit(id,tour,{initial:true,time:timeAt(id,args),light})
 else if(id==='exterior')home(false)
 else if(id==='cutaway-lengthwise'||id==='cutaway-edicule'){
   const along=id==='cutaway-lengthwise',h=args.get('height')
   const cut=!along&&['120','130'].includes(h)?cuts.edicule.offset+Number(h)/100:undefined
   section('edicule',along,args.get('clear')==='1',cut)
 }
 else if(id.startsWith('cutaway-'))section(Object.hasOwn(cuts,id.slice(8))?id.slice(8):'main')
 else if(id==='roof-plan')panels.showPlan('roofs')
 else if(id==='chapel-plan')panels.showPlan('western')
 else if(id==='places')panels.viewList('browse',{query:new URLSearchParams(query).get('q')||''})
 else if(id==='tours')panels.routes()
 else if(id==='panoramas'||id.startsWith('panorama-'))panels.panoramas(id.slice(9),tour)
 else if(id==='photos')panels.archive()
 else if(id==='studies')panels.studyIndex()
 else if(id==='dimensions')panels.dimensions()
 else if(id==='measurements'){
   const pair=fromAddress(query)
   const auto=args.get('ruler')==='1'
   panels.measurements(pair,auto&&pair.cells?.length===2)
   if(auto&&!pair.cells)showMeasurement(pair)
 }
 else if(id==='survey'){
   const view=sectionRequest(args)
   if(view&&args.get('ruler')==='1')view.launch=true
   panels.survey(view)
 }
 else if(id==='vault')panels.vault()
 else if(id==='carvings'||id==='timber-door'||id==='stone-crosses'||id==='marble-relief')panels.carvings(({'timber-door':'door','stone-crosses':'crosses','marble-relief':'relief'})[id])
 else if(id==='traces'||id==='shaft-traces')panels.traces(id==='shaft-traces'?'shaft':'flight')
 else if(id==='helena')panels.helena()
 else if(id==='st-helena')panels.roomStudy(roomRequest(args))
 else if(['excavation','ship','drum','quarry-plan'].includes(id))panels.excavation(id)
 else if(id==='drawings'||id.startsWith('drawing-'))panels.drawings(id.slice(8))
 else if(id==='chapel-points'||id==='points-john'||id==='points-james')panels.network(id==='points-james'?'james':'john')
 else if(id==='chapel-views'||id.startsWith('chapel-views-'))panels.epochs(id==='chapel-views'?'john-hall':id.slice(13),false,true)
 else if(id==='skyline'||id.startsWith('skyline-'))panels.epochs(id==='skyline'?'ribs':id.slice(8),true)
 else if(id==='then-and-now'||id.startsWith('archive-'))panels.epochs(id==='then-and-now'?'lintels':id.slice(8))
 else if(id==='arcade')panels.arcade()
 else if(id==='parvis-night')panels.parvis()
 else if(id==='lighting')panels.lighting()
 else if(id==='threert'||id.startsWith('threert-'))panels.proofs(id.slice(8),args)
 else if(id==='facade'||id==='façade')panels.facade()
 else if(id==='shrine')panels.facade(true)
 else if(id==='east-study')panels.eastStudy(eastRequest(args))
 else if(id==='metalwork')panels.metalwork(parseMetal(args))
 else if(id==='portals-study')panels.portalStudy(portalRequest(args))
 else if(id==='doorway')panels.doorway(doorRequest(args))
 else if(id==='lowdoor')panels.facade('lowdoor')
 else if(!first)home()
}
function labels(){
 settings.labels=!settings.labels
 toggle($('[data-go="labels"]'),settings.labels?'Hide landmarks':'Show landmarks',settings.labels?'focus':'hide',settings.labels)
 ctrl.mark()
}
function setting(k){
 switch(k){
  case 'labels':labels();break
  case 'details':settings.details=!settings.details;ctrl.mark();break
  case 'seated':settings.height=settings.height<1.5?1.67:1.22;ctrl.changeEye();break
  case 'lamps':ctrl.fittingChange(!(ctrl.state.lamp?ctrl.state.estimate:settings.fittings));break
  case 'drum':{
    if(ctrl.world&&!ctrl.world.hasDrum){notify('The original arches are in use. The study file could not be loaded.');break}
    if(ctrl.state.bay){ctrl.showBay(ctrl.state.bay,!ctrl.state.estimate,{keep:true});break}
    settings.drum=!settings.drum
    ctrl.refinement.reset()
    ctrl.ruler.stop(false)
    const url=new URL(location.href)
    if(settings.drum)url.searchParams.set('drum','1')
    else url.searchParams.delete('drum')
    try{history.replaceState(null,'',url.href)}catch{}
    ctrl.draw(false,true)
    notify(settings.drum?'Estimated arches · Look up in the Rotunda':'Original Rotunda arches')
    break
  }
  case 'context':settings.context=!settings.context;ctrl.draw(false,true);break
  case 'journeys':{
    settings.journeys=!settings.journeys
    if(panels.refreshTravel())return
    break
  }
  case 'reduced':settings.reduced=!settings.reduced;body.classList.toggle('reduce',settings.reduced);break
  case 'cc':guide.caption();break
  case 'auto':guide.auto();break
  case 'muted':sound();break
 }
 panels.settingsPanel('[data-toggle="'+k+'"]')
}
function fullUI(){
 let fs=document.fullscreenElement||document.webkitFullscreenElement||body.classList.contains('max-view')
 toggle($('[data-go=fullscreen]'),fs?'Exit full screen':'Full screen',fs?'shrink':'full')
}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen()
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
  else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen()
  else throw Error('Unsupported')
 }catch{
  body.classList.toggle('max-view')
  notify(body.classList.contains('max-view')?'Focus view · Press Esc to return':'Controls restored')
 }finally{fullUI()}
}
function keepPlace(){
 const {active:id,tour}=context
 if(!id)return
 const stored=savePlace({id,tour,time:guide.ended?0:guide.position,...ctrl.lightState})
 const b=$('[data-go="bookmark-save"] span'),status=$('.bookmark-feedback')
 if(b)b.textContent='Update saved place'
 if(status)status.textContent=stored?'Saved on this device. Open the menu to return.':'Saved for this visit. This browser has disabled storage.'
}
function forgetPlace(){
 const panel=panels.active
 const cleared=savePlace(null)
 if(panel==='menu')panels.menu()
 else if(panel==='routes')panels.routes()
 const focus=panel==='menu'?$('#modal [data-go="routes"]'):$('#modal .route-card')
 focus?.focus({preventScroll:true})
 if(!cleared)notify('Local storage is unavailable. Removed for this visit only.')
}
function openPlace(){
 const place=bookmark()
 if(place){
   const light=place.mood!==undefined?{mood:place.mood,adjust:place.adjust}:null
   visit(place.id,place.tour,{time:place.time,light})
 }
 else{
   if(panels.active==='routes')panels.routes()
   else if(panels.active==='menu')panels.menu()
   notify('This saved place is no longer available.')
 }
}
async function copyLink(){
 const at=guide.ended||guide.position<=.25?0:guide.position
 const hash=stopFragment(context.active,context.tour,at,ctrl.lightState)
 const s=location.protocol==='file:'?hash:location.href.split('#')[0]+hash
 let ok=false
 try{await navigator.clipboard.writeText(s);ok=true}catch{
  let area=document.createElement('textarea');area.style.cssText='position:fixed;opacity:0;inset:0;width:1px;height:1px'
  $('#modal').append(area);area.value=s;area.select();ok=document.execCommand('copy');area.remove()
 }
 if(ok){
  panels.close()
  notify(location.protocol==='file:'?'Stop address copied · Append it to this file’s address':'Stop link copied')
 }else{
  const input=document.createElement('input');input.value=s;input.readOnly=true;input.className='manual-link'
  $('.linkrow').after(input);input.select()
 }
}
async function downloadDatabase(){
 let blob=URL.createObjectURL(new Blob([await bytes('data/quarter.json')],{type:'application/json'}))
 let a=document.createElement('a');a.download='jerusalem-footprints-ODbL.json';a.href=blob;a.click();setTimeout(()=>URL.revokeObjectURL(blob),45000)
}
function showMeasurement(pair){
 const stop=pair.east?'edicule':pair.portals?'portals':pair.chapel?pair.stop:pair.doorway?(pair.state.key==='fac152'?'edicule':'myrrh-bearers'):sites[pair.k].stop
 if(body.classList.contains('static')){choosePlace(stop);return}
 if(!ctrl.world){
   const button=$('.lm-launch')
   if(button){
     button.querySelector('span').textContent='Opening 3D…'
     button.disabled=true
     const observer=new MutationObserver(()=>{
       if(!button.isConnected){observer.disconnect();return}
       if(ctrl.waiting)return
       observer.disconnect()
       button.disabled=false
       button.querySelector('span').textContent=ctrl.world?'See in 3D':'Visit this stop'
       if(panels.active==='measurements')button.click()
     })
     observer.observe(body,{attributes:true,attributeFilter:['class'],subtree:false})
     observer.observe($('#modal'),{childList:true,subtree:true})
   }
   return
 }
 const here=context.active===stop&&ctrl.state.id===stop
 const running=guide.playing||guide.pending||panels.playing
 ctrl.finishTravel()
 if(!here)visit(stop,null,{initial:true})
 else{
   panels.close(false)
   guide.pause()
   ctrl.showStop(stop,{instant:true})
 }
 returnToGuide=here&&!!running
 $('#toast').hidden=true
 ctrl.ruler.start(pair)
}
function handle(key){
 switch(key){
  case 'arrive':ctrl.finishTravel();break
  case 'lamp-study':inspectLamp();break
  case 'lamp-return':if(context.saved)resume();else visit('edicule');break
  case 'lamp-prev':case 'lamp-next':
   if(ctrl.state.lamp){
     const n=lampViews.length
     inspectLamp(1+(ctrl.state.lamp+(key==='lamp-prev'?n-2:0))%n,ctrl.state.estimate,{instant:true})
   }
   break
  case 'lamp-estimate':case 'lamp-original':
   if(ctrl.state.lamp&&ctrl.state.estimate!==(key==='lamp-estimate'))ctrl.fittingChange(key==='lamp-estimate')
   break
  case 'arch-study':inspectArch();break
  case 'arch-return':if(context.saved)resume();else visit('rotunda');break
  case 'arch-prev':case 'arch-next':
   if(ctrl.state.bay)inspectArch(1+(ctrl.state.bay+(key==='arch-prev'?18:0))%20,ctrl.state.estimate)
   break
  case 'arch-estimate':case 'arch-original':
   if(ctrl.state.bay&&ctrl.state.estimate!==(key==='arch-estimate'))
     inspectArch(ctrl.state.bay,key==='arch-estimate',{keep:true})
   break
  case 'home':home();break
  case 'exterior':home(false);break
  case 'interior':visit('stone-of-unction');break
  case 'rooftop':visit('deir-es-sultan');break
  case 'section':section(ctrl.state.mode==='interior'&&ctrl.view.eye.y>8&&ctrl.view.eye.x<18?'balcony':ctrl.state.mode==='interior'&&station(ctrl.state.id)?.roof?'terrace':['edicule','tomb','chapel-of-the-angel'].includes(context.active)?'edicule':levelFor(context.active));break
  case 'lengthwise':case 'horizontal':{
    const matching=ctrl.state.level==='edicule'&&!!ctrl.state.lengthwise===(key==='lengthwise')
    if(!matching)section('edicule',key==='lengthwise',!!ctrl.state.cleared)
    document.querySelector('#cut [data-go="'+key+'"]')?.focus({preventScroll:true})
    break
  }
  case 'fittings':{
    ctrl.furnishings()
    const clear=ctrl.state.cleared
    $('#cut [data-go="fittings"]').setAttribute('aria-pressed',!clear)
    notify(clear?'Movable objects hidden · Lighting stays the same':'Movable objects visible')
    break
  }
  case 'begin':start('guide');break
  case 'routes':panels.routes();break
  case 'browse':panels.viewList();break
  case 'stops':panels.viewList(context.tour||'browse');break
  case 'ruler':{
    if(ctrl.ruler.active){ctrl.ruler.stop();break}
    if(!ctrl.world){
     if(body.classList.contains('static')){panels.showPlan();break}
     panels.close();notify('The ruler will be available when 3D finishes loading.');break
    }
    returnToGuide=!!(guide.playing||guide.pending||panels.playing)
    panels.close(false);ctrl.finishTravel();guide.pause()
    $('#toast').hidden=true
    ctrl.ruler.start()
    break
  }
  case 'plan':panels.showPlan();break
  case 'studies':panels.studyIndex();break
  case 'dimensions':panels.dimensions();break
  case 'measurements':panels.measurements();break
  case 'survey':panels.survey();break
  case 'vault':panels.vault();break
  case 'carvings':panels.carvings();break
  case 'timber-door':panels.carvings('door');break
  case 'stone-crosses':panels.carvings('crosses');break
  case 'helena':panels.helena();break
  case 'st-helena':panels.roomStudy();break
  case 'traces':panels.traces();break
  case 'shaft-traces':panels.traces('shaft');break
  case 'dig-detail':panels.digDetail();break
  case 'ship':case 'quarry-plan':case 'drum':case 'excavation':panels.excavation(key);break
  case 'drawings':panels.drawings();break
  case 'drawing-parvis':panels.drawings('parvis');break
  case 'chapel-points':panels.network();break
  case 'match-room':panels.matchRoom();break
  case 'resume-room':panels.network('resume');break
  case 'back-to-pair':panels.previousPair();break
  case 'chapel-views':panels.epochs(undefined,false,true);break
  case 'skyline':panels.epochs(undefined,true);break
  case 'then-and-now':panels.epochs();break
  case 'arcade':panels.arcade();break
  case 'parvis-night':panels.parvis();break
  case 'facade':panels.facade();break
  case 'shrine':panels.facade(true);break
  case 'east-study':panels.eastStudy();break
  case 'metalwork':panels.metalwork();break
  case 'portals-study':panels.portalStudy();break
  case 'doorway':panels.doorway();break
  case 'lowdoor':panels.facade('lowdoor');break
  case 'plus':ctrl.zoom(-.187);break
  case 'minus':ctrl.zoom(.187);break
  case 'north':ctrl.north();break
  case 'reset':ctrl.reset();break
  case 'labels':labels();break
  case 'menu':panels.menu();break
  case 'fullscreen':fullscreen();break
  case 'sound':sound();break
  case 'next':next();break
  case 'back':next(-1);break
  case 'auto':guide.auto();notify(settings.auto?'Autoplay on':'Autoplay off');break
  case 'cc':if(guide.reading)notify('This stop has timed text');else{guide.caption();if(!settings.cc)notify('Captions off')}break
  case 'play':if(context.active&&!durations[context.active])panels.script();else guide.toggle();break
  case 'restart':guide.restart();break
  case 'listen':panels.close(false);guide.restart();break
  case 'script':panels.script();break
  case 'detail':if(!panels.detail())notify('Details are available at guided stops');break
  case 'minimize':context.minimized=!context.minimized;refresh();ctrl.reframe();ctrl.mark();break
  case 'resume':resume();break
  case 'explore':manual();break
  case 'to-courtyard':visit('courtyard');break
  case 'close':panels.close();break
  case 'about':case 'sources':case 'credits':case 'licenses':panels.doc(key);break
  case 'photo':panels.photo(station(context.active)?.photo);break
  case 'panoramas':panels.panoramas();break
  case 'gallery':panels.archive();break
  case 'photo-next':panels.photoStep(1);break
  case 'photo-prev':panels.photoStep(-1);break
  case 'proofs':panels.proofs();break
  case 'lighting':ctrl.finishTravel();panels.lighting();break
  case 'settings':panels.settingsPanel();break
  case 'help':panels.help();break
  case 'copy':copyLink();break
  case 'bookmark-save':keepPlace();break
  case 'bookmark-open':openPlace();break
  case 'bookmark-delete':forgetPlace();break
  case 'database':downloadDatabase();break
 }
}
function bind(){
 document.addEventListener('click',e=>{
  const line=e.target.closest('.transcript a[data-line]')
  if(line){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return
    e.preventDefault()
    panels.close(false)
    guide.seek(Number(line.dataset.line))
    guide.play()
    return
  }
  const el=e.target.closest('button')
  if(!el||el.disabled)return
  let {go,place,tour,start:chosen,visit:k,route,quality,toggle,layer,slice,image}=el.dataset
  if(ctrl.locked&&!panels.isOpen&&!['sound','auto','cc','fullscreen','arrive','next','back','home','exterior','interior','rooftop'].includes(go)&&!place)ctrl.finishTravel()
  if(go)handle(go)
  if(place)choosePlace(place)
  if(tour)panels.viewList(tour)
  if(chosen)start(chosen)
  if(el.dataset.sphereView)panels.panoramas(el.dataset.sphereView)
  else if(k)visit(k,route,{speak:!!route})
  if(toggle)setting(toggle)
  if(quality){
    settings.quality=quality
    panels.settingsPanel('[data-quality="'+quality+'"]')
    ctrl.draw(false,true)
  }
  if(layer)panels.showPlan(layer)
  if(slice)section(slice,el.dataset.axis==='length',el.hasAttribute('data-clear'),+el.dataset.height||undefined)
  if(image)panels.photo(image)
  if(el.dataset.detail!==undefined&&!el.closest('.study-foci'))panels.detail(+el.dataset.detail)
  if(el.dataset.fromline!==undefined){panels.close(false);guide.seek(+el.dataset.fromline);guide.play()}
 })
 document.addEventListener('input',e=>{
   if(e.target.id==='cut-height'){
    let h=Number(e.target.value)
    $('#height').textContent=cutLabel(h,ctrl.state.lengthwise)
    e.target.setAttribute('aria-valuetext',$('#height').textContent)
    e.target.style.setProperty('--time',(100*(h-e.target.min)/(e.target.max-e.target.min))+'%')
    ctrl.sectionCut(h+(ctrl.state.lengthwise?0:cuts[ctrl.state.level]?.offset||0),false)
    for(let b of document.querySelectorAll('#levels button'))b.setAttribute('aria-pressed',String(b.dataset.slice===ctrl.state.level))
   }
   if(e.target.id==='scrub'){ctrl.finishTravel();guide.seek((+e.target.value/1000)*guide.duration||0)}
 })
 document.addEventListener('change',e=>{if(e.target.id==='cut-height')ctrl.sectionCut(+e.target.value+(ctrl.state.lengthwise?0:cuts[ctrl.state.level]?.offset||0))})
 document.addEventListener('fullscreenchange',fullUI)
 document.addEventListener('webkitfullscreenchange',fullUI)
 addEventListener('hashchange',()=>routeFromLink())
 addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented)return
   if(panels.isOpen){
     if(panels.active==='detail'&&(e.code==='ArrowRight'||e.code==='ArrowLeft')){
       e.preventDefault()
       panels.detailStep(e.code==='ArrowLeft'?-1:1)
     }
     if(panels.active==='photo'){
      if(e.code==='ArrowLeft')panels.photoStep(-1)
      if(e.code==='ArrowRight')panels.photoStep(1)
     }
     return
   }
   if(ctrl.ruler.active){
     if(ctrl.ruler.key(e)||ctrl.keyDown(e))e.preventDefault()
     return
   }
   if(e.target.matches('input,select,textarea')&&e.code!=='Escape')return
   if(e.code==='Escape'){
    if(body.classList.contains('max-view')){body.classList.remove('max-view');fullUI();return}
    if(ctrl.state.lamp){handle('lamp-return');return}
    if(ctrl.state.bay){handle('arch-return');return}
    if(context.tour||context.active)manual()
    else if(!ctrl.state.intro)home()
    return
   }
   if(e.code==='Space'&&e.target.matches('button,a')&&e.target.matches(':focus-visible'))return
   if(e.key==='/'&&!e.repeat){
     e.preventDefault()
     if(ctrl.locked)ctrl.finishTravel()
     panels.viewList('browse',{focus:true})
     return
   }
   if(ctrl.state.lamp&&['BracketLeft','BracketRight'].includes(e.code)){
     e.preventDefault();if(!e.repeat)handle(e.code==='BracketLeft'?'lamp-prev':'lamp-next');return
   }
   if(ctrl.state.bay&&['BracketLeft','BracketRight'].includes(e.code)){
     e.preventDefault();if(!e.repeat)handle(e.code==='BracketLeft'?'arch-prev':'arch-next');return
   }
   if(ctrl.keyDown(e)){e.preventDefault();return}
   if(e.repeat)return
   const action={KeyG:'lighting',KeyV:'panoramas',KeyI:'detail',KeyT:'ruler',KeyM:'sound',KeyH:'help',KeyF:'fullscreen',KeyC:'cc',KeyP:'plan',KeyR:'reset',Equal:'plus',Minus:'minus',NumpadAdd:'plus',NumpadSubtract:'minus',KeyL:'labels',BracketLeft:'back',BracketRight:'next',Space:context.active?'play':context.saved?'resume':'begin'}[e.code]
   if(action){e.preventDefault();handle(action)}
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden){ctrl.freeze();if(guide.playing)guide.pause()}})
}
function main(){
 paintIcons()
 body.classList.toggle('reduce',settings.reduced)
 guide=createGuide(settings,{notify,highlight:(id,line)=>ctrl?.annotate(id,line),goNext(){if(context.tour&&!panels.isOpen)next(1,true)}})
 ctrl=createController(settings,{
   place(n){if($('#place')&&$('#place').textContent!==n)$('#place').textContent=n},
   notify,arrived,lightingChanged,fitted,update:refresh,
   photos(pair){
     const playing=returnToGuide
     ctrl.ruler.stop(false)
     ctrl.draw(false,true)
     if(pair.east)panels.eastStudy(pair.state)
     else if(pair.portals)panels.portalStudy(pair.state)
     else if(pair.chapel)panels.roomStudy(pair.state)
     else if(pair.doorway)panels.doorway(pair.state)
     else if(pair.section)panels.survey(pair.state)
     else panels.measurements(pair)
     if(playing)panels.resumeOnClose()
   },
   measured(restore){
     if(restore&&returnToGuide&&!document.hidden&&!guide.ended)guide.play()
     returnToGuide=false
   },
   wall(){notify('Path ends here · Try the floor plan',1750)},
   moved(){if(context.active&&!context.free&&ctrl.state.mode==='interior'&&matchMedia('(max-width:760px)').matches&&!context.minimized){context.minimized=true;refresh()}},
   fallback(){
     if(location.hash.startsWith('#drum-'))setHash('rotunda')
     notify('Fixed views · Choose a stop to continue',4200)}
 })
 panels=createPanels(settings,ctrl,guide,()=>context,(k,id,light)=>{
   const apply=()=>{if(light)ctrl.openLight(light)}
   if(k==='advance')next()
   if(k==='visit'){visit(id,null,{light})}
   if(k==='measurements')showMeasurement(id)
   if(k==='section-pair')section('edicule',false,true,id.data.heightAboveRotundaM,id)
   if(k==='home'){home();apply()}
   if(k==='cutaway'){apply();section('edicule',true)}
 })
 bind()
 window.atlas={ctrl,panels,guide,context,settings,visit,section,start,handle}
 ctrl.boot()
 performance.mark('controls-ready')
 routeFromLink(true)
 // Warm only the first stop when the landing page is visible. A direct
 // link or a low-data session should not download an unrelated image.
 if(!location.hash&&!window.book&&settings.quality!=='eco'&&!navigator.connection?.saveData){
   const first=new Image()
   first.fetchPriority='high'
   first.src=resource('data/views/courtyard.webp')
   first.decode().catch(()=>{})
 }
}
try{main()}catch(e){console.error(e.stack);body.classList.add('fail')}
