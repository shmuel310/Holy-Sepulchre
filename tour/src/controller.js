import {shrineWest,inShrine} from '../model/measures.mjs'
import {PerspectiveCamera,Vector3} from 'three'
import {lampViews,lampPose} from './lamps.mjs'
import {createWorld,resource,V,visibility} from './engine.js'
import {pose,frameIntro,station,stopView,exposure,cloneView,locate,setCamera,project,deg,rad,trueNorth,wrap,guidedPath,interpolate,sectionView,sectionLevel,cuts,exteriorView,landmarks,portrait,opening,upright} from './studio.js'
import {eyeAt,clamp,ease,lerp,moveFeet,levelName} from './navigation.mjs'
import {inPassage} from './passage.mjs'
import {inWestern} from './western.mjs'
import {westernStops} from './westernGuide.mjs'
import {chapelUV} from '../model/westernFrame.mjs'
import {passageStops} from './passageGuide.mjs'
import {vartanStops} from './vartanGuide.mjs'
import {trench,vy} from '../model/vartanFrame.mjs'
import {byId} from './stops.mjs'
import {icon} from './icons.js'
import {createRuler} from './ruler.js'
import {createMarker} from './details.js'
import {idleFrames} from './refine.js'
import {phoneLayout} from './framing.js'
const {cos,sin,min,max,pow,abs,exp,hypot,PI,tan,sqrt,round}=Math
const $=s=>document.querySelector(s)
const twoPi=Math.PI*2
const fields=['exterior','interior','rooftop','section']
export function createController(settings,hooks){
 const canvas=$('#scene'),cover=$('#still'),img=$('#rendered'),marks=$('#marks'),curtain=$('#veil'),body=document.body
 const layout=phoneLayout()
 let world,cam=new PerspectiveCamera(34,innerWidth/innerHeight,.075,520)
 let v=frameIntro(),state={mode:'exterior',id:null,intro:true,cut:200,exact:true},request=0,locked=false,pending=null
 let frame=0,finalTimer=0,activeScale=1,moving=false,finishTravel=null
 let currentTab
 const flush=()=>{
   // The entry court supports walking, as do the two rooms inside the
   // Edicule. Navigation reflects the visitor's location, independent
   // of whether the camera can walk or orbit.
   let tab=state.mode
   if(tab==='interior'){
    const {x,y,z}=v.eye
    if(station(state.id)?.roof)tab='rooftop'
    else if(levelName(x,y,z)==='Courtyard')tab='exterior'
   }
   if(tab===currentTab)return
   currentTab=tab
   for(let key of fields)$('#modes [data-go="'+key+'"]').setAttribute('aria-pressed',String(tab===key))
  }
 // Latch brief keystrokes so they still take a step if the key was
 // released between animation frames. Holds use ordinary elapsed time.
 let pressed=new Set(),held=new Set(),pointers=new Map(),turn=[0,0],pan=[0,0],dragged=false,pinched=false,scroll=0
 let lastMove=0,startKey=0,marching=false,stick=[0,0],stickId,border=0,frameCounter=0,cutSlider=false
 let rulerView=null
 const registeredPair=()=>ruler.pair?.portals||ruler.pair?.east
 // Frame the two 3D references in the space between the top and bottom
 // controls. Keep the actual stop position and seated/standing eye height.
 function fitPair(){
   const points=ruler.targets
   if(!points)return
   if(!rulerView)rulerView={view:cloneView(v),exact:state.exact}
   const w=innerWidth,h=innerHeight
   const top=$('#ruler .ru-bar').getBoundingClientRect().bottom+24
   const bottom=$('#ruler .ru-card').getBoundingClientRect().top-26
   const safeH=max(46,bottom-top),safeW=max(72,w-86)
   // One frustum for both readings. Switching the source must leave the
   // architecture still so their displacement remains visible.
   const eye=ruler.photoEye?points[0].clone().fromArray(ruler.photoEye):rulerView.view.eye
   // Bisect the angular extent for a surface pair at unequal ranges.
   const sum=points.reduce((s,p)=>s.add(p.clone().sub(eye).normalize()),points[0].clone().set(0,0,0))
   const mid=sum.normalize().add(eye)
   v=pose(eye,mid,58)
   setCamera(cam,v)
   const plane=points.map(p=>p.clone().applyMatrix4(cam.matrixWorldInverse))
   let scale=0
   for(const p of plane)scale=max(scale,2*abs(p.x)/safeW/-p.z,2*abs(p.y)/safeH/-p.z)
   // Small details can subtend less than one degree at the recorded
   // lens position. Keep both ends legible without moving the eye.
   v.fov=clamp(2*Math.atan(h*.5*scale*1.21)*deg,registeredPair()?3:18,119)
   v.lift=(h-top-bottom)/(2*h)
   state.exact=false
 }
 function clearPair(){
   if(!rulerView)return
   state.exact=rulerView.exact
   v=state.exact&&state.id?stopView(state.id,settings.height):rulerView.view
   rulerView=null
 }
 const ruler=createRuler(canvas,{
   state:()=>state,world:()=>world,zoom,
   begin(){freeze();moving=false;fitPair();draw(false,false,true)},
   photos:hooks.photos,
   clearPair(){clearPair();draw(false,false,true)},
   still(){if(moving){moving=false;clearTimeout(finalTimer);draw(false,false,true)}},
   end(restore){
     clearPair();freeze()
     if(restore){layout.recalculate();draw(false,true)}
     hooks.measured(restore)
   }
 })
 const marker=createMarker(settings,(id,item)=>{
    if(locked||moving||ruler.active||state.intro||!state.exact||state.id!==id)return
    if(!cover.hidden&&img.dataset.view===id){
      const r=img.getBoundingClientRect()
      return [r.left+r.width*item.x/450,r.top+r.height*item.y/300]
    }
    if(!world||fixedEye()||settings.height<1.5&&item.obscured)return
    const [x,y,depth]=project(cam,item.p)
    if(depth>=0&&depth<=1)return [x,y]
 })
 const fixedEye=()=>!!(state.bay||state.lamp)
 const walking=()=>state.mode==='interior'&&!fixedEye()
 const section=()=>state.mode==='section'
 const inFrame=()=>state.id&&station(state.id)?.type==='orbit'&&!section()
 const onFlight=()=>fixedEye()||inFrame()&&station(state.id)?.flight
 const markerData={
   ...Object.fromEntries([...vartanStops,...passageStops,...westernStops].map(s=>[s.id,s.focus.slice()])),
   'arch-bays':[5.019,4.684,8.769],'pier-cross':[-7.303,.803,-7.261],'leaf-capital':[-7.602,5.817,-7.201],'twin-shafts':[5.059,3.832,-9.119],
   'above-edicule':[9.196,10.424,6.787],'gallery-vault':[3.859,10.624,10.629],
   courtyard:[17.93,1.28,32.1],portals:[21.871,3.84,24.65],'west-leaf':[16.271,1.044,22.33],ladder:[22.536,11.46,24.469],
   'holy-women':[6.792,2.503,13.546],'winged-lamp':[6.019,.751,13.521],
   'stone-of-unction':[18.618,1.134,13.098],calvary:[35.19,6.376,14.174],crucifix:[37.135,7.792,14.32],prothesis:[35.875,6.479,12.225],'calvary-vault':[29.906,7.46,14.371],'silver-disc':[35.273,5.234,14.183],nailing:[35.657,6.136,19.244],'our-lady':[36.106,6.518,17.074],'exposed-rock':[35.757,5.254,15.698],
   'chapel-of-adam':[23.114,2.163,13.996],'calvary-stairs':[23.098,3.516,20.55],'rock-window':[35.657,1.733,15.395],rotunda:[-4.691,29.423,.733],edicule:[5.43,3.478,.238],
   'chapel-of-the-angel':[2.459,1.63,.07],tomb:[-.641,1.172,.023],'coptic-chapel':[-6.78,2.516,-.041],
   catholicon:[32.254,4.236,.647],'catholicon-dome':[22.559,31.514,-.846],apparition:[7.053,2.127,-21.671],
   magdalene:[6.798,.272,-16.686],'pipe-organ':[4.008,4.395,-20.176],'noli-me-tangere':[10.181,2.536,-14.797],
   'chapel-of-the-bonds':[34.061,2.297,-18.35],'carved-doorway':[38.194,1.704,-19.154],'eagle-inlay':[36.063,.097,-18.334],
   'prison-of-christ':[41.548,1.219,-18.389],'prison-grille':[43.29,1.036,-18.673],
   'arches-of-the-virgin':[21.986,5.921,-13.683],'basket-capital':[22.118,4.824,-15.541],'north-portico':[28.076,3.603,-19.798],'north-aisle':[29.188,2.716,-7.512],
   'bronze-stations':[6.855,3.006,-28.674],flagellation:[9.42,2.454,-23.965],'chapel-pavement':[6.662,.397,-26.171],
   omphalos:[18.75,1.275,-.014],icons:[20.969,3.45,-6.22],iconostasis:[32.214,4.055,.02],
   'syriac-chapel':[-11.841,2.791,-.253],'rock-tomb':[-17.295,1.841,2.723],panachranta:[9.44,3.683,7.264],
   derision:[45.216,2.083,7.866],division:[49.373,2.276,-.031],longinus:[45.173,2.084,-8.109],
   'deir-es-sultan':[74.337,5.388,10.541],'roof-light':[68.294,8.706,5.61],
   'north-gate':[62.014,6.123,-6.971],cloister:[56.172,6.985,7.35],
   cistern:[64.785,4.865,18.545],'monastery-bells':[65.418,9.591,34.223],
   'helena-dome':[68.248,5.109,5.542],khachkar:[68.291,-3.489,-.654],
   'floor-mosaic':[66.813,-4.791,5.552],'three-nails':[84.262,-7.993,11.754],
   'incised-crosses':[54.926,-.677,5.159],'grotto-stair':[69.24,-4.11,10.09],'north-altar':[74.792,-2.78,.593],
   'eastern-stair':[47.563,1.476,4.759],'saint-helena':[66.812,-3.324,5.556],'finding-of-the-cross':[80.128,-6.539,10.832]
 }
 for(let k of ['tomb','edicule','chapel-of-the-angel','coptic-chapel'])markerData[k]=inShrine(markerData[k])
 const internal=Object.entries(markerData).map(([key,p])=>[key,byId[key].title,p])
 // The full opening still uses the same lens and pixel proportions
 // as its small first frame. Never let a completed download replace
 // a guided stop or the other orientation after a resize.
 let arrival,arrivalId=0
 const fullCovers=new Set()
 function loadFrame(key,url){
   const ticket=++arrivalId
   const live=()=>ticket===arrivalId&&img.dataset.view===key
   const fail=()=>{
     if(!live())return
     cover.hidden=true
     if(world)draw(false,false,true)
   }
   img.onload=null
   img.onerror=fail
   delete img.dataset.arrival
   img.dataset.view=key
   const isCover=key==='intro'||key==='upright'
   if(!isCover||window.book||window.LOCAL||fullCovers.has(key)){
     img.src=url
     return
   }
   img.onerror=()=>{
     if(!live())return
     img.onerror=fail
     img.onload=null
     img.src=url
   }
   img.onload=()=>{
     if(!live())return
     img.onload=null
     img.onerror=fail
     if(navigator.connection?.saveData)return
     requestAnimationFrame(()=>requestAnimationFrame(async()=>{
       if(!live()||cover.hidden)return
       const high=arrival=new Image()
       high.decoding='async'
       high.fetchPriority='low'
       high.src=url
       try{
         await high.decode()
         if(!live()||arrival!==high)return
         fullCovers.add(key)
         img.src=url
         img.dataset.arrival='full'
       }catch{/* Keep the available image if the larger file fails. */}
       finally{if(arrival===high)arrival=null}
     }))
   }
   img.src=resource('data/arrival-'+(key==='intro'?'jerusalem':'vertical')+'.webp')
   img.dataset.arrival='preview'
 }
 function staticFrame(key,adjust=true){
   if(!key){cover.hidden=true;return}
   const url=resource('data/'+(key==='intro'?'jerusalem':key==='upright'?'vertical':'views/'+key)+'.webp')
   if(img.dataset.view!==key)loadFrame(key,url)
   const a=innerWidth/innerHeight
   const intro=key==='intro'?opening:key==='upright'?upright:null
   let base=intro?.frame??station(key)?.fov??v.fov,ratio=intro?.ratio??1.5
   if(layout.still(img,cover,intro?null:key,cam,base)){cover.hidden=false;return}
   let factor=Math.tan(base*rad*.5)/Math.tan(v.fov*rad*.5)
   let s=adjust?max(factor,(a+2*abs(v.shift))/ratio,1):1
   img.style.width=adjust?Math.ceil(innerHeight*s*ratio)+'px':'100%'
   img.style.height=adjust?Math.ceil(innerHeight*s)+'px':'100%'
   img.style.left='50%';img.style.top='50%'
   img.style.transform='translate(calc(-50% + '+(adjust?v.shift*innerHeight:0)+'px),-50%)'
   cover.hidden=false
 }
 function stillKey(){
  if(state.intro)return portrait()?'upright':'intro'
  if(fixedEye()||world?.fittings&&Math.hypot(v.eye.x-3.43,v.eye.z)<17.7)return null
  if(world?.drum&&Math.hypot(v.eye.x,v.eye.z)<17.7)return null
  if(state.exact&&state.id&&settings.height===1.67&&!section())return state.id
  return null
 }
 function displayStill(key){
   if(key==='intro'||key==='upright'||!world){staticFrame(key,true);return true}
   let a=innerWidth/innerHeight
   if((world.software||settings.quality==='eco')&&settings.quality!=='full'&&state.exact&&key&&(a>1.23&&a<1.9||layout.framing(key))){
     staticFrame(key,true);return true
   }
   return false
 }
 function updateUi(){
  flush()
  body.dataset.mode=state.mode;body.classList.toggle('intro',state.intro)
  $('#hero').hidden=!state.intro;$('#stick').hidden=!walking()||!world
  canvas.setAttribute('aria-label',walking()?'3D view. Drag to look. Use W, A, S, D or the arrow keys to walk. Press H for controls.':'3D view. Drag to rotate. Scroll to zoom. Press H for controls.')
  const info=$('#hints'),fine=matchMedia('(pointer:fine)').matches
  if(walking()){
    info.innerHTML='<button data-go="help"><span>'+icon('drag')+'Drag to look</span><i></i><span>'+icon('walk')+(fine?'WASD to walk':'Joystick to walk')+'</span></button>'
  }else{
    info.innerHTML='<button data-go="help"><span>'+icon('drag')+'Drag to rotate</span><i></i><span>'+icon('scroll')+(fine?'Scroll to zoom':'Pinch to zoom')+'</span></button>'
  }
  credit();hooks.update(state);layout.recalculate()
 }
 function credit(){
   let show=!section()&&!fixedEye()&&(!walking()||v.eye.z>17.36||v.eye.x>54&&v.eye.y>3.5)&&settings.context
   $('#credit').hidden=!show
 }
 function updateCompass(){
  if(!locked)flush()
  const theta=wrap(v.yaw-trueNorth)*deg
  $('#needle').setAttribute('transform','rotate('+theta+' 33 33)')
  let a=theta*rad
  $('#northlabel').setAttribute('x',33+25.4*sin(a))
  $('#northlabel').setAttribute('y',36.6-25.4*cos(a))
  credit()
 }
 function sectionLandmarks(){
   if(state.lengthwise)return [
    ['tomb','Burial chamber',inShrine([-1.934,2.65,-.907]),0],
    ['chapel-of-the-angel','Chapel of the Angel',inShrine([1.426,3.106,-1.01]),0]
   ].filter(q=>q[2][2]<state.depth)
   if(state.level==='edicule')return [
    ['tomb','Burial chamber',[-1.817,min(1.106,state.cut-.07),.12],0],
    ['chapel-of-the-angel','Chapel of the Angel',[1.604,min(1.106,state.cut-.07),-.303],0],
    ['edicule','Shrine entrance',[4.369,min(1.108,state.cut-.07),.001],0]
   ].map(([id,title,p,n])=>[id,title,inShrine(p),n])
   const set=state.level==='western'?'greek-door saint-john forty-martyrs well saint-james james-back james-cloth':state.level==='passage'?(state.cut<3.51?'michael-door saint-michael screen-crosses chapel-stair':'michael-door saint-michael chapel-stair cross-in-stone four-creatures queen-of-sheba carved-chair monastery-door'):state.level==='vartan'?'saint-vartan vartan-altar ship-stone cellar-stair masons-marks':state.level==='quarry'?'quarry-floor wall-two':state.level==='balcony'?'above-edicule gallery-vault edicule rotunda':state.level==='terrace'?'deir-es-sultan roof-light cloister north-gate cistern monastery-bells':state.cut< -5.83?'finding-of-the-cross three-nails':state.cut<-.49?'eastern-stair incised-crosses saint-helena khachkar floor-mosaic north-altar vartan-gate grotto-stair finding-of-the-cross':
     state.cut<5.22?'courtyard stone-of-unction holy-women chapel-of-adam rotunda edicule coptic-chapel catholicon apparition magdalene arches-of-the-virgin north-aisle chapel-of-the-bonds prison-of-christ eastern-stair division derision longinus syriac-chapel rock-tomb panachranta iconostasis':
     state.cut<11?'calvary nailing stone-of-unction rotunda edicule catholicon eastern-stair apparition':
        'roofscape courtyard calvary rotunda catholicon eastern-stair saint-helena'
   const anchors={'roof-light':[68.294,5.642,5.61],cloister:[55.868,5.388,7.215],'north-gate':[62.014,5.839,-6.461],cistern:[65.071,4.863,19.47],'monastery-bells':[65.265,6.216,32.252],edicule:inShrine([-.05,1,0]),rotunda:[-5.859,.27,-7.665],courtyard:[19.321,.2,30.165],
    roofscape:[7.31,3.67,-13],catholicon:[21.86,.76,.954],iconostasis:[32.473,2.248,.127],
    'holy-women':[5.959,1.213,13.563],'stone-of-unction':[18.417,.464,13.209],'saint-helena':[62.263,-4.834,5.721],khachkar:[68.291,-3.489,-.654],
    'floor-mosaic':[67.543,-4.791,5.552],'three-nails':[84.262,-7.993,11.754],panachranta:[9.956,1.247,7.23]}
   return set.split(' ').map(id=>{
     let s=byId[id],p=anchors[id]||[...s.pos]
     p[1]=min(p[1],state.cut-.14)
     return [s.id,s.title,p,0]
   })
 }
 // Use neighborhood limits and a conservative sight test against the simplified mesh.
 function permitted(k,p){
   let {x,y,z}=v.eye
   if(!walking())return true
   if(k===state.id){
     const o=station(k)?.pos
     if(state.exact||!o||hypot(o[0]-x,o[2]-z)<2.17)return false
   }
   if(y>5.39&&y<5.733&&x>35.253&&x<35.998&&abs(z-14.205)<.333)return k==='calvary'
   let d=v.eye.distanceTo(V(...p))
   if(inWestern(x,y,z)){
     if(!byId[k]?.western||d<.84)return false
     const [u,w]=chapelUV(x,z)
     if(w<31.038)return ['forty-martyrs','forty-caskets','tower-stair'].includes(k)
     if(u<2.53&&w>36.26)return ['james-back','james-cloth'].includes(k)&&d<5.78
     if(w>40.237)return k==='james-door'&&w<43.87||['saint-james','james-lights','james-chair','james-back','james-pulpit','james-screen'].includes(k)&&d<7.62
     if(k==='greek-door')return u>8.85&&w<32.576
     if(k==='well'||k==='james-door'||k==='stone-basin')return d<6.17
     if(k==='john-vault'||k==='john-lamp')return d<7.53
     return u<8.634?k==='saint-john':k==='john-icons'&&d<5.73
   }
   if(byId[k]?.western)return k==='greek-door'&&x>12.285&&z>25.854&&y<3.41&&d<14.371
   if(inPassage(x,y,z)){
     if(!byId[k]?.passage)return false
     if(k==='cross-in-stone')return d>.591&&d<3.617
     if(k==='michael-door')return x<36.572&&d>1.474
     if(k==='michael-vault')return x<38.689&&z>23.806
     if(k==='four-creatures')return x>40.638&&z<21.657&&d<11.48
     if(k==='screen-crosses'&&x<35.027)return false
     if(k==='saint-michael'&&x>=35.027)return false
     return d>1.241&&d<(k==='chapel-stair'?7.46:6.607)
   }
   if(byId[k]?.passage)return k==='michael-door'?x<31.402&&z>25.28&&d<14.367:k==='monastery-door'&&x>54&&y>3.5&&d<11.467
   if(k==='vartan-gate')return x>64.25&&x<73.454&&y< -1.9&&z<3.614&&z>-.68&&d>1.39
   if(trench(x,z)&&y<1.05){
     if(!byId[k]?.excavation)return false
     if(y<vy-.53)return k===(x<86.03?'quarry-floor':'wall-two')&&d>1.52
     if(k==='ship-inscription')return d>=.93&&d<2.15
     if(k==='ship-stone')return d>=2.15&&d<6.77
     if(k==='saint-vartan')return false
     return byId[k].level==='vartan'&&d>=1.311&&d<7.71
   }
   if(byId[k]?.excavation||d<1.27)return false
   if(x>54&&y>3.5){
     if(k==='monastery-bells')return z>9.35&&d<28
     if(k==='cistern')return z>3.119&&d<17
     if(k==='north-gate')return z<10.15&&d<21
     if(k==='roof-light')return z<15.66&&d<15
     if(k==='cloister')return z<15
     return k==='deir-es-sultan'&&z>5&&d<19
   }
   if(y>8&&x<18)return !!(byId[k]?.balcony||k==='edicule'||k==='rotunda')
   if(byId[k]?.roof||byId[k]?.balcony)return false
   if(byId[k]?.arcade)return d<7.64&&Math.hypot(x,z)<14.59
   if(k==='syriac-chapel'&&z>2.893&&x< -15)return true
   if(k==='syriac-chapel')return x< -6.285&&x> -11.598&&abs(z)<2.61
   if(k==='rock-tomb')return x< -14.685&&z<2.592&&z> -3.28
   if(k==='omphalos')return abs(z)<3.51&&x>14.849&&x<21.78
   if(k==='icons')return x>16.124&&x<25.226&&z>=-4&&z<5.91
   if(k==='iconostasis')return abs(z)<4.96&&x>=19.78&&x<29.1
   if(k==='panachranta')return x<8.953&&x>1.425&&abs(z-6.11)<2.92
   if(x< -12.077)return k==='coptic-chapel'&&x< -13.17&&abs(z)<3.006
   if(k==='rotunda')return x<10.31&&abs(z)<15.8&&y>-.24
   if(k==='catholicon-dome')return x>=12.04&&x<30&&abs(z)<6.39
   if(k==='west-leaf')return x>=16.524&&x<=18.44&&z>=20.954&&z<25.18
   if(k==='ladder'||k==='portals'||k==='courtyard')return z>25.3&&d<26
   if(k==='chapel-of-the-angel')return x+shrineWest>4.27&&x<12&&abs(z)<2.12
   if(k==='tomb')return x+shrineWest>.01&&x+shrineWest<4.37&&abs(z)<1.564
   if(k==='calvary-vault')return y>4.951&&x>26.238&&x<34.477&&z>12.412&&z<16.232
   if(k==='prothesis')return y>4.792&&x>29.273&&x<35.099&&z>12.373&&z<16.476
   if(k==='crucifix')return y>4.971&&x>26.173&&x<35.021&&z>12.068&&z<17.039
   if(k==='silver-disc')return y>4.52&&x>29.34&&x<35.24&&z>12.258&&z<17.179
   if(k==='exposed-rock')return y>4.229&&z>12&&x>29.763&&z<18.026&&x<34.932
   if(k==='our-lady')return y>4.441&&z>12&&x>29.73&&x<35.693&&x>33.482-Math.max(0,Math.abs(z-17.085)-2.31)*.412
   if(k==='nailing'||k==='calvary')return y>4.2&&z>12&&x>22.063
   if(k==='chapel-of-adam')return y<2.7&&x>15.3&&x<23.05&&abs(z-14.3)<3.152
   if(k==='calvary-stairs')return y<3.11&&x>12.7&&x<22.564&&z>12.993&&z<23.42
   if(k==='holy-women')return y<2.74&&x>=3.49&&x<17.51&&z>7.718&&z<15.737
   if(k==='winged-lamp')return y<2.74&&x>=3.19&&x<10.91&&z>9.282&&z<15.227
   if(k==='rock-window')return y<2.7&&x>26.2&&x<32.5&&abs(z-14.9)<2.1
   if(k==='incised-crosses')return x>48.149&&x<60.117&&y<1.74
   if(k==='north-altar')return x>62.83&&x<71&&z<4.662&&y< -2.346
   if(k==='grotto-stair')return x>62.349&&x<75.985&&z>7.273&&y< -2.34
   if(k==='saint-helena')return x>49&&y<1.1&&y> -5.45&&x<62.135
   if(k==='floor-mosaic')return x>=62.135&&x<70.13&&y< -2.4
   if(k==='helena-dome')return x>=61.441&&x<70.13&&y< -2.341
   if(k==='khachkar')return x>=63.22&&x<71&&z<4.22&&y< -2.36
   if(k==='three-nails')return x>76.422&&y< -5.4
   if(k==='finding-of-the-cross')return x>68&&y< -4.27
   if(k==='derision')return x>37.74&&z>1.84&&x<49
   if(k==='division')return x>43.431&&abs(z)<6.63
   if(k==='longinus')return x>37.74&&z> -13.847&&z< -1.85&&x<49
   if(k==='eastern-stair')return x>37.5&&z> -12.988&&y> -2.57
   if(k==='chapel-of-the-bonds')return z< -15.93&&x>22.038&&x<38.882
   if(k==='eagle-inlay')return z< -15.542&&x>33.012&&x<38.547
   if(k==='carved-doorway')return z< -15.572&&x>32.441&&x<38.522
   if(k==='prison-of-christ')return z< -15.541&&x>33.602&&x<43.677
   if(k==='prison-grille')return x>39.831&&z< -15.761
   if(k==='arches-of-the-virgin')return z< -7.41&&z> -16.438&&x>10.262&&x<30.736
   if(k==='basket-capital')return z< -8.681&&z> -19.737&&x>15.366&&x<28.758
   if(k==='north-portico')return z< -12.417&&x>18.682&&x<36.658
   if(k==='north-aisle')return z< -7.374&&z> -16.855&&x>18.82&&x<37.25
   if(k==='apparition')return z< -12.12&&x>2.72&&x<10.344
   if(k==='magdalene')return (z> -12.577&&z< -4.231&&x> -2.88&&x<12.924)||(x>10.344&&x<17&&z< -9)
   if(k==='noli-me-tangere')return x>2.84&&x<9.612&&z< -9.161&&z> -21.108
   if(k==='pipe-organ')return x>3.49&&x<12.891&&z< -11.564&&z> -21.371
   if(k==='bronze-stations'||k==='chapel-pavement'||k==='flagellation')return x<9.63&&z< -22.19
   if(k==='stone-of-unction')return x>8.396&&x<24&&z>=8.051&&z<29&&y<2.26
   if(k==='coptic-chapel')return x+shrineWest< -7.24&&abs(z)<6
   if(k==='catholicon')return abs(z)<4.71&&x>6.13&&x<19.78
   if(k==='edicule')return x+shrineWest>5.86&&abs(z)<12&&x<15
   return d<12
 }
 function mark(visible=true){
   marker.schedule()
   updateCompass()
   if(fixedEye()||ruler.active||!visible||!settings.labels||locked||moving||body.classList.contains('raw')||!world&&!state.intro){
     marks.hidden=true;return
   }
   const w=innerWidth,h=innerHeight
   let data=section()?sectionLandmarks():walking()?internal:landmarks
   const box=$('#now').hidden?null:$('#now').getBoundingClientRect()
   const compact=h<550||w<880,card=$('#hero').hidden?null:$('#hero').getBoundingClientRect()
   const placed=[]
   marks.hidden=false
   let result=[]
   const slab=section()?$('#cut').getBoundingClientRect():null
   function blocked(x,y){return [box,card,slab].some(r=>r&&x>=r.left-15&&x<r.right+23&&y>r.top-20&&y<r.bottom+19)}
   for(let [id,name,p,side=0] of data){
    if(walking()){
      if(id==='apparition'&&v.eye.z< -22.619)p=[10.862,2.753,-26.144]
      if(id==='calvary'&&v.eye.x>35.253&&v.eye.y<5.733&&v.eye.y>5.39&&abs(v.eye.z-14.205)<.333)p=[33.781,5.428,14.205]
      if(id==='syriac-chapel'&&v.eye.x< -15&&v.eye.z>2.893)p=[-17.34,.923,1.835]
      if(id==='coptic-chapel'&&v.eye.x< -12.077)p=[-11.68,1.931,v.eye.z>.35?1.833:-1.767]
    }
    if(!permitted(id,p))continue
    if(!walking()&&!section()){
      const {x,z}=v.eye
      if(id===state.id||state.intro&&landmarks.findIndex(a=>a[0]===id)>4)continue
      if(id==='calvary'&&(z<13||x<13))continue
      if(['courtyard','ladder'].includes(id)&&(z<26||x<7.8||x>67||v.pitch>1.095))continue
      if(id==='ladder'&&(v.range>89||v.eye.x>46))continue
      if(id==='bell'&&z<13&&v.pitch<.45)continue
      if(id==='lead-roofs'&&(z<11||x< -7||x>48||v.pitch<.182||v.range>89))continue
      if(id==='cupola'&&(x<23||z<9||v.range>114))continue
      if(id==='deir-es-sultan'&&x<41&&v.pitch<.74)continue
      if(id==='apparition'&&z>0)continue
      if(id==='north-roofs'&&(z> -12||x< -45||x>88))continue
      if(id==='catholicon-dome'&&x< -20&&v.pitch<.41)continue
      if(id==='rotunda'&&x>60&&v.pitch<.2)continue
      if(inFrame()&&(state.id==='ladder'||station(state.id)?.flight&&state.id!=='bell'))continue
    }
    let [x,y,d]=project(cam,p)
    if(d>1||d<0||x<24||x>w-28||y<(w<=720&&portrait()?140:86)||y>h-62||blocked(x,y))continue
    if(x>w-96&&(y>h*.25&&y<h*.77||y>h-135))continue
    if(placed.some(([X,Y])=>hypot(x-X,y-Y)<(compact?47:53)))continue
    // Keep other targets out of the entrance label on small screens.
    if(id==='calvary'&&state.intro&&portrait()&&placed.some(([X,Y,n])=>n==='courtyard'&&x>X&&x-X<181&&Math.abs(y-Y)<41))continue
    placed.push([x,y,id])
    if(!state.intro||w<850||h<530||blocked(x+side*139,y))side=0
    if(side&&(side===1?x>w-217:x<216))side=0
    if(portrait()&&state.intro&&id==='courtyard'&&x<w*.52&&w-x>162)side=1
    const cls='pin'+(side?' labeled':'')+(side<0?' flip':'')
    result.push(`<button type="button" class="${cls}" data-place="${id}" aria-label="Visit ${name}" style="--x:${round(x)}px;--y:${round(y)}px"><span style="--tx:${clamp(x,115,w-115)-x}px">${name}${icon('next')}</span></button>`)
   }
   const html=result.join('')
   if(html!==marks.dataset.last){marks.innerHTML=html;marks.dataset.last=html}
 }
 const refinement=idleFrames(settings,{
   notify:hooks.notify,
   restore(){if(world&&!locked&&!moving&&!ruler.active&&!observer)draw(false,true)}
 })
 // Use an unshifted lens for the light study and its registered
 // comparison. Returning to the guide restores the margins for captions.
 // Visiting a stored comparison or an address may happen before
 // the model is ready. One lighting request belongs to the whole visit.
 let pendingLight=null
 function cancelLight(){pendingLight=null}
 async function openLight(choice){
   if(!choice||body.classList.contains('static')||![0,1,2].includes(choice.mood)||!Number.isFinite(choice.adjust)||Math.abs(choice.adjust)>1.5)return
   if(settings.mood===choice.mood&&settings.adjust===choice.adjust){cancelLight();return}
   pendingLight=choice
   if(!world)return
   try{
     if(choice.mood&&!world.readyLight){
       hooks.notify('Opening the lighting for this view…',2600)
       await world.lightFields()
     }
     if(pendingLight!==choice)return
     settings.mood=choice.mood
     settings.adjust=choice.adjust
     pendingLight=null
     const used=!!(settings.mood||settings.adjust)
     $('#tools [data-go="lighting"]')?.classList.toggle('light-set',used)
     // During a movement the next frame will use the changed lighting.
     if(!locked&&!moving&&!body.classList.contains('raw'))draw(false,true)
   }catch{
     if(pendingLight!==choice)return
     pendingLight=null
     hooks.lightingChanged()
     hooks.notify('The requested lighting could not be loaded. The tour is still available.',4600)
   }
 }
 let observer
 function studyFrames(update){
   refinement.reset()
   observer=update
   if(world)draw(false,false,true)
   return ()=>{
     if(observer!==update)return
     observer=null
     if(world)draw(false,true)
   }
 }
 function lightingView(flags){
   const canvas=world.portable?.canvas
   const source=canvas&&canvas.style.display!=='none'?canvas:world.renderer?.domElement
   if(!source)return
   const {walk,cut,context,onlyShrine=false,cleared=false,crossCut=200}=flags
   const name=state.lamp?lampViews[state.lamp-1].title+' · Edicule':state.bay?'Rotunda · Bay '+String(state.bay).padStart(2,'0'):state.id?station(state.id).title:section()?cuts[state.level]?.title||'Cutaway':'Church of the Holy Sepulchre'
   const spec={eye:cam.position.toArray(),quat:cam.quaternion.toArray(),near:cam.near,far:cam.far,
    fov:cam.fov,region:visibility(cam.position,walk,cut<100),walk,cut,context,onlyShrine,cleared,crossCut,
    ev:exposure(v,walk,state.cut),mood:flags.mood,adjust:settings.adjust,aspect:cam.aspect,
    name:name+(world.drum?' · Estimated drum':'')+(world.fittings?' · 2018 lamp study':''),
    fittings:world.fittings||undefined,drum:world.drum||undefined,
    id:state.lamp?'lamp-'+state.lamp:state.id||(section()?'section-'+state.level:state.intro?'overview':'exterior')}
   if(observer)observer({source,spec})
   else{
     const p=cam.projectionMatrix.elements
     spec.offset=[p[8],p[9]]
     spec.overlay=true
     refinement.queue(spec)
   }
 }
 function draw(fast=false,rest=false,force=false){
   if(!world||body.classList.contains('raw'))return
   world.useDrum(state.bay?state.estimate:settings.drum)
   // Explicit survey transfers always read the unaltered entrance.
   world.useFittings(wantsFittings()&&!ruler.pair)
   setCamera(cam,observer?{...v,shift:0,lift:0}:v)
   observer?.frame?.(cam)
   const refine=refinement.active()
   if(fast||ruler.active||observer)refinement.reset()
   if(ruler.active||observer||refine||settings.mood||settings.adjust)force=true
   if(!ruler.active&&!observer&&!state.intro&&!section()&&!fixedEye())layout.applyCamera(cam,v,state.id,state.exact&&!locked)
   world.stream.detail(settings.quality)
   let still=stillKey(),walk=+(v.walk??(walking()||fixedEye())),cpu=world.software&&!!world.portable&&(!world.renderer||settings.quality!=='full')
   if(!force&&!fast&&rest&&still&&settings.context&&displayStill(still)){
     if(!state.intro)world.prepare({cut:state.cut,walk})
     mark(true);return
   }
   if(state.intro&&!force&&!fast&&settings.context&&still){
    displayStill(still);mark(true);return
   }
   let scale=settings.quality==='eco'?.69:1
   if(fast&&!world.software)scale*=settings.quality==='full'?.92:.719
   if(scale!==activeScale){world.resize(scale);activeScale=scale}
   let flags={cut:state.cut,archDetail:!!state.lamp,walk,fast,mood:settings.mood,exposure:exposure(v,walk,state.cut)*Math.pow(2,settings.adjust),cpu,scale,context:settings.context,
     enhanced:settings.quality==='full'||settings.quality==='auto'&&!world.software}
   if(section()&&state.level==='edicule'){
     flags.onlyShrine=true
     flags.cleared=state.cleared
     if(state.lengthwise){flags.cut=50;flags.crossCut=state.depth}
   }
   // A few archival positions lie just inside the approximated buildings
   // opposite the entrance. Keep the lens centre and clip only this view.
   if(ruler.pair?.portals)flags.rulerNear=ruler.pair.data.near
   world.render(flags)
   if(!fast&&(observer||refine&&!ruler.active&&!moving))lightingView(flags)
   if(ruler.active)ruler.show()
   cover.hidden=true
   if(fast){marks.hidden=true;updateCompass()}else mark(true)
 }
 function settled(delay){
   clearTimeout(finalTimer)
   finalTimer=setTimeout(()=>{
     if(!world||locked||pointers.size||marching||cutSlider||body.classList.contains('raw'))return
     moving=false;draw(false,true)
     if(walking())hooks.place(levelName(v.eye.x,v.eye.y,v.eye.z))
   },delay??(world?.software?210:145))
 }
 function dirty(){
  refinement.reset()
  if(!world)return
  marker.hide()
  moving=true;clearTimeout(finalTimer);marks.hidden=true
  if(!frame)frame=requestAnimationFrame(redraw)
 }
 function redraw(){
  frame=0
  if(locked||!world)return
  let didChange=false
  const {mode,id}=state
  if(marching){
    let t=performance.now(),dt=min(.115,(t-startKey)*.001);startKey=t
    if(pressed.size)dt=max(dt,.042)
    const on=k=>+(held.has(k)||pressed.has(k))
    let fw=on('KeyW')-on('KeyS')+on('ArrowUp')-on('ArrowDown')-stick[1]
    let right=on('KeyD')-on('KeyA')+stick[0],yaw=on('ArrowRight')-on('ArrowLeft')
    let pitch=on('KeyE')-on('KeyQ')
    if(walking()){
      let n=max(1,hypot(fw,right))
      const pace=trench(v.eye.x,v.eye.z)&&v.eye.y<1.05?(v.eye.y<vy-.53?.54:1.223):v.eye.x+shrineWest<5.76&&v.eye.x+shrineWest>-3.6&&abs(v.eye.z)<2.32?.94:2.38
      let d=pace*dt*(on('ShiftLeft')||on('ShiftRight')?1.65:1)/n
      if(fw||right){
       let ok=moveFeet(v.eye,(right*cos(v.yaw)-fw*sin(v.yaw))*d,(-right*sin(v.yaw)-fw*cos(v.yaw))*d,settings.height)
       if(!ok&&t>border){hooks.wall();border=t+4400}
       didChange=ok
      }
      if(yaw||pitch){v.yaw-=yaw*dt*1.39;v.pitch=clamp(v.pitch-pitch*dt*1.163,-1.541,1.454);didChange=true}
    }else{
      v.yaw-=dt*(yaw+right)*1.078
      v.pitch+=dt*(fw+pitch)*.73;didChange=true
    }
    pressed.clear()
    if(!stick[0]&&!stick[1]&&(!held.size||[...held].every(k=>k.startsWith('Shift'))))marching=false
  }
  if(turn[0]||turn[1]){
   let speed=walking()||onFlight()?clamp(v.fov*rad/innerHeight,registeredPair() ? .00005 : .00085,.00345):3.61/(innerWidth+innerHeight*.51)
   if(!walking()&&!onFlight())speed=max(.002,min(.006,speed*1.6))
   v.yaw+=turn[0]*speed*(walking()||onFlight()?1:-1);v.pitch+=turn[1]*speed*(walking()||onFlight()?-1:1)
   turn=[0,0];didChange=true
  }
  if(pan[0]||pan[1]){
   if(!walking()&&!onFlight()){
    const s=2*tan(v.fov*rad/2)*v.range/innerHeight
    v.focus.addScaledVector(V(cos(v.yaw),0,-sin(v.yaw)),-pan[0]*s)
    v.focus.addScaledVector(V(sin(v.yaw)*sin(v.pitch),-cos(v.pitch),cos(v.yaw)*sin(v.pitch)),-pan[1]*s)
   }
   pan=[0,0];didChange=true
  }
  if(scroll){
    if(registeredPair())v.fov=clamp(v.fov*exp(scroll),2,119)
    else if(walking())v.fov=clamp(v.fov*exp(scroll),id==='masons-marks'?9:22,103)
    else if(onFlight())v.fov=clamp(v.fov*exp(scroll),9,106)
    else if(inFrame()&&['ladder','bell','lead-roofs','cupola'].includes(id))v.fov=clamp(v.fov*exp(scroll),14,88)
    else{v.range*=exp(scroll);if(!section()&&v.range<55){v.fov=clamp(v.fov*exp(scroll*.5),15,63)}}
    scroll=0;didChange=true
  }
  if(didChange||cutSlider){
    limits()
    if(state.intro&&didChange){
      state.intro=false;updateUi()
    }
    if(state.exact&&didChange){state.exact=false;hooks.moved()}
    locate(v,walking()||onFlight());draw(true)
    if(walking())hooks.place(levelName(v.eye.x,v.eye.y,v.eye.z))
  }
  if(marching)dirty()
  else settled()
 }
 function limits(){
  if(walking()){
    v.pitch=clamp(v.pitch,-1.546,1.49)
  }else if(onFlight()){
    v.pitch=clamp(v.pitch,-1.55,1.55)
  }else if(section()&&state.lengthwise){
    v.pitch=clamp(v.pitch,-.34,1.28)
    v.yaw=clamp(wrap(v.yaw),-1.275,1.275)
    v.range=clamp(v.range,3.17,65)
    v.focus.y=clamp(v.focus.y,.149,12.241)
    v.focus.x=clamp(v.focus.x,-4.5,3.759)
    v.focus.z=clamp(v.focus.z,-1.63,1.69)
    v.focus.z=max(v.focus.z,state.depth+.23-v.range*cos(v.yaw)*cos(v.pitch))
  }else if(section()){
    v.range=clamp(v.range,state.level==='edicule'?3.01:4.27,state.level==='edicule'?49:220)
    v.pitch=clamp(v.pitch,.375,1.567)
    v.focus.x=clamp(v.focus.x,-20.2,91.16);v.focus.z=clamp(v.focus.z,-30.7,48)
    v.focus.y=clamp(v.focus.y,-10.5,32)
    v.focus.y=max(v.focus.y,state.cut+1.12-v.range*sin(v.pitch))
  }else if(inFrame()&&['ladder','bell','lead-roofs','cupola'].includes(state.id)){
    let s=stopView(state.id,settings.height)
    const [left,right,low,high]={
      'lead-roofs':[-.032,1.301,.325,1.369],cupola:[-.124,1.507,-.063,1.402],
      ladder:[-.964,.862,-.307,.876],bell:[-.315,.862,-.307,.876]
    }[state.id]
    v.yaw=clamp(wrap(v.yaw),left,right)
    v.pitch=clamp(v.pitch,low,high)
    v.focus.copy(s.focus)
  }else{
    v.pitch=clamp(v.pitch,.096,1.54)
    v.range=clamp(v.range,54,215)
    v.focus.x=clamp(v.focus.x,-8,37);v.focus.z=clamp(v.focus.z,-9,27);v.focus.y=clamp(v.focus.y,4,29.35)
    v.pitch=max(v.pitch,Math.asin(clamp((27.09-v.focus.y)/v.range,0,.9)))
  }
 }
 function cancel(){
   refinement.reset()
   cancelAnimationFrame(request);request=0
   clearTimeout(finalTimer);cancelAnimationFrame(frame);frame=0
   pointers.clear();held.clear();pressed.clear();marching=false;stick=[0,0];stickId=undefined
   turn=[0,0];pan=[0,0];scroll=0;cutSlider=false
   $('#stick div').style.transform=''
   $('#stage').classList.remove('dragging')
   curtain.style.opacity=0;locked=false;moving=false;finishTravel=null
   body.classList.remove('travelling','in-transit')
 }
 function navigate(next,target,options={}){
   ruler.stop(false)
   // Guided stops have real rendered frames and can be visited while
   // geometry is streaming or when the renderer is unavailable.
   pending=null
   if(!world){
     if(next.bay||next.lamp||next.mode==='section'||!next.exact){
       if(!body.classList.contains('static')){
         pending=()=>next.lamp?showLamp(next.lamp,next.estimate,{...options,instant:true}):next.bay?showBay(next.bay,next.estimate,{...options,instant:true}):navigate(next,target,{...options,instant:true})
         hooks.notify('Opening the 3D view when it’s ready')
       }
       return
     }
     cancel()
     state=next;v=target
     state.exact=true;setCamera(cam,v);updateUi()
     staticFrame(state.id||(portrait()?'upright':'intro'),true)
     if(!state.id&&!state.intro&&!body.classList.contains('static'))pending=()=>navigate(next,target,{...options,instant:true})
     mark()
     hooks.arrived(state);options.onDone?.();return
   }
   let interrupted=locked
   const from=cloneView(v),prior={...state}
   cancel()
   const route=options.travel&&!interrupted&&state.id&&next.id&&state.exact&&guidedPath(state.id,next.id,from,target,settings.height)
   const path=route?.approach&&!settings.journeys?null:route
   const smooth=options.glide&&prior.mode===next.mode&&!state.intro
   const ms=options.instant||settings.reduced?0:path?path.ms:smooth?510:420
   function apply(){
    state=next;v=cloneView(target);state.exact=state.exact??true
    ensureFittings()
    updateUi()
    if(ms&&!smooth&&!path)draw(false,true)
   }
   function complete(){
     locked=false;moving=false;request=0;finishTravel=null
     const refocus=document.activeElement?.matches('#now [data-go="arrive"]')
     body.classList.remove('travelling','in-transit')
     if(refocus)document.querySelector('#now .next')?.focus({preventScroll:true})
     curtain.style.opacity=0
     v=target
     if(!ms||path||smooth)draw(false,true)
     mark(true);hooks.arrived(state)
     options.onDone?.()
   }
   if(!ms){apply();complete();return}
   locked=true;marks.hidden=true;body.classList.add('travelling')
   if(path){
     body.style.setProperty('--journey-duration',ms+'ms')
     body.classList.add('in-transit')
   }
   let began=performance.now(),applied=false
   finishTravel=()=>{
     cancelAnimationFrame(request)
     if(!applied){apply();applied=true}
     complete()
   }
   function animate(t){
    let p=clamp((t-began)/ms)
    if(path||smooth){
      if(!applied){apply();applied=true}
      let u=path?p*.52+ease(p)*.48:ease(p)
      v=path?path.at(u):interpolate(from,target,u,walking()||onFlight())
      draw(true)
    }else{
     if(p>=.5&&!applied){
      apply();applied=true
      began=performance.now()-ms*.5;p=.5
     }
     curtain.style.opacity=ease(p<=.5?p*2:2-p*2)
    }
    if(p<1)request=requestAnimationFrame(animate)
    else complete()
   }
   request=requestAnimationFrame(animate)
 }
 function showStop(id,options={}){
  let s=station(id)
  if(!s)return
  navigate({mode:s.type?'exterior':'interior',id,intro:false,cut:200,exact:true},stopView(id,settings.height),options)
 }
 // The drum is well above the gallery. This is a virtual inspection
 // position with a fixed eye, so movement cannot walk through the wall.
 function bayView(index){
   const angle=(index-1)*twoPi/20,s=sin(angle),c=cos(angle)
   // Frame from the lip of the lower cornice to above the crown.
   // Keep both ends in view above the toolbar on compact displays.
   const narrow=innerWidth<=761,short=innerHeight<=510&&innerWidth>=527
   const head=short?59:narrow?122:88,foot=short?64:narrow?142:90
   const h=innerHeight
   const height=clamp(max(narrow?7.38:6.89,3.41*h/innerWidth,5.03*h/max(1,h-head-foot)),6.89,14.4)
   const y=18.36+.5*height*(head-foot)/h
   return pose([3.74*s,18.39,3.74*c],[10.54*s,y,10.54*c],2*Math.atan(height/13.6)*deg)
 }
 function showBay(bay,estimate=true,options={}){
   if(!Number.isInteger(bay)||bay<1||bay>20)return
   if(body.classList.contains('static'))return
   if(world&&!world.hasDrum&&estimate){
     estimate=false
     hooks.notify('Showing the original arches. The estimate could not be loaded.',4200)
   }
   const target=options.keep&&bay===state.bay?cloneView(v):bayView(bay)
   navigate({mode:'interior',bay,estimate,id:'rotunda',intro:false,cut:200,exact:options.keep?state.exact:true},
     target,{glide:!!state.bay,instant:!!options.keep,...options})
 }
 function wantsFittings(){return state.lamp?state.estimate:settings.fittings}
 let pendingFittings=false
 async function ensureFittings(){
   if(!world||!wantsFittings()||world.hasFittings||pendingFittings)return
   pendingFittings=true
   let error
   try{await world.loadFittings()}catch(e){error=e}
   pendingFittings=false
   if(!wantsFittings())return
   if(error){
     if(state.lamp)state.estimate=false
     else settings.fittings=false
     hooks.notify('The lamp study could not load. Version 5.1 is visible. Select the estimate to try again.',6000)
   }
   refinement.reset()
   if(!locked&&!moving)draw(false,true)
   hooks.fitted(error)
 }
 function fittingChange(on){
   if(state.lamp)state.estimate=on
   else settings.fittings=on
   refinement.reset()
   ruler.stop(false)
   ensureFittings()
   draw(false,true)
   hooks.fitted()
 }
 function lampView(index){return lampPose(index,innerWidth,innerHeight,pose)}
 function showLamp(lamp,estimate=true,options={}){
   if(!Number.isInteger(lamp)||!lampViews[lamp-1]||body.classList.contains('static'))return
   navigate({mode:'interior',lamp,estimate,id:'edicule',intro:false,cut:200,exact:true},
     lampView(lamp),options)
 }
 function reset(options={}){
  if(state.lamp)return showLamp(state.lamp,state.estimate,options)
  if(state.bay)return showBay(state.bay,state.estimate,options)
  const next={...state,exact:true}
  let target=state.intro?frameIntro():section()?sectionView(state.level||sectionLevel(state.cut),state.lengthwise,state.saved):state.id?stopView(state.id,settings.height):exteriorView()
  navigate(next,target,{glide:!state.intro,...options})
 }
 function sectionCut(value,done=true){
  if(!world||locked||!section())return
  if(state.lengthwise){
    state.depth=value;cutSlider=!done
    if(cutSlider)dirty()
    else{limits();locate(v);draw(true);settled(50)}
    return
  }
  const preset=state.level==='edicule'
  const dig=state.level==='vartan'||state.level==='quarry'
  const next=preset?'edicule':state.level==='western'&&value>=0?'western':state.level==='passage'&&value>=0?'passage':state.level==='balcony'&&value>=8.82?'balcony':state.level==='terrace'&&value>=3.3?'terrace':dig&&value<-.49?(value<vy-.18?'quarry':'vartan'):sectionLevel(value)
  const nowLow=['helena','grotto','vartan','quarry'].includes(next)
  const prevLow=['helena','grotto','vartan','quarry'].includes(state.level)
  const relocate=!preset&&(state.level==='balcony'&&next!=='balcony'||state.level==='terrace'&&next!=='terrace'||nowLow!==prevLow||nowLow&&state.level!==next||state.level==='calvary'&&next==='main'&&Math.abs(v.focus.x-28.896)<2)
  if(relocate)v=sectionView(next)
  state.level=next;state.cut=value;state.exact=false;cutSlider=!done
  if(v.eye.y<value+1.12){v.focus.y+=value+1.12-v.eye.y;locate(v)}
  if(cutSlider)dirty()
  else{draw(true);settled(50)}
 }
 function selectLevel(level,options={}){
   const {lengthwise=false,cleared=false,saved=false,cut=cuts[level].cut}=options
   navigate({mode:'section',intro:false,id:null,level,cut,depth:.25,lengthwise,cleared,saved,exact:true},sectionView(level,lengthwise,saved),options)
 }
 function furnishings(){
   if(!section()||state.level!=='edicule')return
   state.cleared=!state.cleared
   draw(true);settled(50)
 }
 function overview(intro=false,options={}){
   navigate({mode:'exterior',id:null,intro,cut:200,exact:true},intro?frameIntro():exteriorView(),options)
 }
 function north(){
   if(onFlight()){
     const next=cloneView(v);next.yaw=trueNorth;locate(next,true)
     navigate({...state,exact:false},next,{glide:true});hooks.moved();return
   }
   if(inFrame()&&['ladder','bell','lead-roofs','cupola'].includes(state.id)){
     let next=cloneView(v);next.yaw=trueNorth;locate(next);navigate({...state,exact:false},next,{glide:true});return
   }
   let next=cloneView(v);next.yaw=v.yaw-wrap(v.yaw-trueNorth);if(state.intro)next.focus.set(12,12.4,6)
   locate(next,walking())
   navigate({...state,intro:false,exact:false},next,{glide:true});hooks.moved()
 }
 function zoom(q){
   if(!world){if(!body.classList.contains('static'))hooks.notify('Zoom will be ready with the 3D view');return}
   finishTravel?.()
   scroll+=q;dirty()
 }
 function gesture(e){
  const a=[...pointers.values()]
  if(a.length>1)return {x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:hypot(a[0].x-a[1].x,a[0].y-a[1].y)}
  return a[0]
 }
 let last
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('pointerdown',e=>{
  if(!world||body.classList.contains('raw'))return
  finishTravel?.()
  e.preventDefault();canvas.setPointerCapture(e.pointerId)
  if(pointers.size===0){dragged=false;pinched=false}
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});last=gesture(e)
  if(pointers.size>1)pinched=true
  $('#stage').classList.add('dragging')
  clearTimeout(finalTimer)
 })
 canvas.addEventListener('pointermove',e=>{
   if(!pointers.has(e.pointerId)||locked)return
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   const cur=gesture(e),dx=cur.x-last.x,dy=cur.y-last.y
   if(!dragged&&hypot(dx,dy)<2.35&&!pinched)return
   dragged=true
   if(pointers.size>1&&last.d>0&&cur.d>0)scroll+=Math.log(last.d/cur.d)
   let arr=(pinched||e.buttons===2||e.shiftKey)&&!walking()?pan:turn
   arr[0]+=dx;arr[1]+=dy;last=cur;dirty()
 })
 function release(e){
   if(!pointers.delete(e.pointerId))return
   if(pointers.size){last=gesture(e);return}
   $('#stage').classList.remove('dragging')
   if(ruler.active&&!dragged&&!pinched&&e.type==='pointerup'&&e.button===0)ruler.place(e.clientX,e.clientY)
   if(dragged||moving)settled(170)
 }
 for(let key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,release)
 canvas.addEventListener('wheel',e=>{
   if(!world)return
   e.preventDefault()
   zoom(clamp((e.deltaMode===1?e.deltaY*26:e.deltaY)*(e.ctrlKey?.012:.00167),-.335,.335))
 },{passive:false})
 const stickEl=$('#stick')
 function pad(e){
   if(stickId!==e.pointerId||locked)return
   const rect=stickEl.getBoundingClientRect()
   let r=rect.width*.32,x=(e.clientX-rect.left-rect.width/2)/r,y=(e.clientY-rect.top-rect.height/2)/r
   let a=max(1,hypot(x,y))
   x/=a;y/=a;stick=[x,y];$('#stick div').style.transform='translate('+x*r+'px,'+y*r+'px)'
   if(!marching){startKey=performance.now()-16;marching=true;dirty()}
 }
 stickEl.addEventListener('pointerdown',e=>{
   e.preventDefault();stickId=e.pointerId;stickEl.setPointerCapture(stickId);pad(e)
 })
 stickEl.addEventListener('pointermove',pad)
 function unstick(e){
   if(e.pointerId===stickId){
    $('#stick div').style.transform='';stick=[0,0];stickId=null
   }
 }
 for(let k of ['pointerup','pointercancel','lostpointercapture'])stickEl.addEventListener(k,unstick)
 const accepted=new Set(['ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'])
 function keyDown(e){
  if(!world||!accepted.has(e.code))return false
  if(e.code.startsWith('Shift')){held.add(e.code);return false}
  finishTravel?.()
  if(!e.repeat&&!held.has(e.code))pressed.add(e.code)
  held.add(e.code)
  if(!marching){marching=true;startKey=performance.now()-16;dirty()}
  return true
 }
 window.addEventListener('keyup',e=>held.delete(e.code))
 function freeze(){
  held.clear();pressed.clear();pointers.clear();stick=[0,0];stickId=undefined
  $('#stage').classList.remove('dragging')
  $('#stick div').style.transform=''
  if(marching||moving){marching=false;settled()}
 }
 window.addEventListener('blur',freeze)
 let rAF=0
 function resized(){
   cancelAnimationFrame(rAF)
   rAF=requestAnimationFrame(()=>{
     layout.recalculate()
     if(!world){
      v=state.id?stopView(state.id,settings.height):frameIntro();setCamera(cam,v);staticFrame(state.id||(portrait()?'upright':'intro'),true);mark();return
     }
     if(body.classList.contains('raw'))return
     world.resize(activeScale)
     if(ruler.pair)fitPair()
     else if(state.exact){
       v=state.lamp?lampView(state.lamp):state.bay?bayView(state.bay):state.intro?frameIntro():section()?sectionView(state.level||sectionLevel(state.cut),state.lengthwise,state.saved):state.id?stopView(state.id,settings.height):exteriorView()
     }else if(section()&&state.level==='edicule'){
       const frame=sectionView('edicule',state.lengthwise,state.saved)
       v.shift=frame.shift
       v.lift=frame.lift
     }
     draw(false,true)
   })
 }
 function reframe(){
   layout.recalculate()
   if(!layout.small()||!state.id||section()||locked||moving||state.intro)return
   if(!world)staticFrame(state.id,true)
   else draw(false,true)
 }
 addEventListener('resize',resized)
 if(typeof ResizeObserver!=='undefined'){
   const watcher=new ResizeObserver(()=>reframe())
   watcher.observe($('#now'))
 }
 function prepare(){
   v=frameIntro()
   setCamera(cam,v)
   // routeFromLink requests an exact stop synchronously after boot().
   if(!station(location.hash.slice(1).split('?',1)[0]))staticFrame(portrait()?'upright':'intro',true)
   updateUi();mark()
 }
 async function boot(){
   prepare()
   try{
    if(location.search.includes('stills'))throw Error('Fixed views selected')
    // First paint and interaction get priority over mesh decoding.
    if(!document.hidden)await new Promise(resolve=>{
      let timer=setTimeout(resolve,1400)
      // A shared link can select another stop in the same microtask. Wait for
      // that frame, allowing a paint before the graphics driver starts.
      Promise.resolve().then(()=>img.decode?.()).catch(()=>{}).then(()=>{
        requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(timer);resolve()}))
      })
    })
    world=await createWorld(canvas,f=>{$('#loading b').style.width=(100*f)+'%'},()=>{
     if(!world||locked||moving||body.classList.contains('raw')||state.intro&&settings.context&&!ruler.active&&!observer&&!settings.mood&&!settings.adjust)return
     // Nothing underneath a fixed rendering needs to be redrawn.
     if(!observer&&!settings.mood&&!settings.adjust&&!ruler.active&&settings.context&&!cover.hidden&&img.dataset.view===stillKey()&&world.software&&settings.quality!=='full')return
     draw(false,true)
    })
    settings.drum=world.useDrum(settings.drum)
    cam=world.camera
    window.w=world
    if(!pending)ensureFittings()
    window.view=(p=[54,50,82],target=[11,11.5,6],fov=37,cut=200,walk=0,exposure=1,fast=false)=>{
      body.classList.add('raw');cancel()
      let q=pose(p,target,fov)
      setCamera(cam,q);world.render({cut,walk,exposure,fast})
    }
    if(state.intro)v=frameIntro()
    else if(state.id)v=stopView(state.id,settings.height)
    $('#stick').hidden=!walking()
    if(!pending)draw(false,true)
    if(pendingLight)openLight(pendingLight)
   }catch(e){
    console.warn('Using fixed views.',e.message)
    settings.drum=settings.fittings=false
    body.classList.add('static')
    cancelLight()
    hooks.fallback()
   }
   body.classList.remove('loading')
   body.classList.add('ready')
   if(pending&&world){let action=pending;pending=null;action()}
   else{hooks.arrived(state);mark(true)}
 }
 return {showLamp,fittingChange,get pendingFittings(){return pendingFittings&&wantsFittings()},openLight,cancelLight,lightingChanged:hooks.lightingChanged,get lightState(){const {mood,adjust}=pendingLight||settings;return {mood,adjust}},studyFrames,refinement,annotate:marker.annotate,ruler,boot,reframe,overview,showStop,showBay,selectLevel,reset,sectionCut,furnishings,north,zoom,keyDown,freeze,mark,draw,
 finishTravel(){finishTravel?.()},get view(){return v},get world(){return world},get state(){return state},get locked(){return locked},get waiting(){return !world&&!body.classList.contains('static')},get location(){return levelName(v.eye.x,v.eye.y,v.eye.z)},move(x,z){if(locked||!walking())return false;let ok=moveFeet(v.eye,x,z,settings.height);if(ok){state.exact=false;hooks.moved()};locate(v,true);draw();return ok},
 changeEye(){
   if(walking()){
     if(state.exact)v=stopView(state.id,settings.height)
     else{v.eye.y=eyeAt(v.eye.x,v.eye.z,v.eye.y,settings.height)??v.eye.y;locate(v,true)}
   }
   draw(false,true)
 }}
}
