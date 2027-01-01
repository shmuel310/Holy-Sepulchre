import {PerspectiveCamera,Vector3,Matrix4} from 'three'
import {shrineWest,inShrine,chapelDatum} from '../model/measures.mjs'
import {V} from './engine.js'
import {westernExposure,inWestern} from './western.mjs'
import {passageExposure,inPassage} from './passage.mjs'
import {byId,stops} from './stops.mjs'
import {clamp,lerp,ease,eyeAt} from './navigation.mjs'
const {cos,sin,tan,atan,atan2,PI,asin,hypot,max,min,sqrt,abs}=Math
export const deg=180/PI,rad=1/deg
// The longitudinal drawing axis is offset from map east. The context
// transform of [0,-1] gives [+sin(7.36°),-cos(7.36°)] for map north.
// A forward camera ray has horizontal direction [-sin(yaw),-cos(yaw)].
export const trueNorth=-7.36*rad
export const wrap=t=>Math.atan2(sin(t),cos(t))
const vector=p=>Array.isArray(p)?V(...p):p.clone()
export const opening={pos:[38.988,39.292,120.058],look:[-4.661,16.16,9.8],fov:31.375,frame:38,ratio:2.18}
export const upright={pos:[60,56,98],look:[14,5.6,8],fov:57,frame:62,ratio:.92}
export function pose(p,t,fov=62){
 const eye=vector(p),focus=vector(t),q=eye.clone().sub(focus)
 return {eye,focus,fov,yaw:atan2(q.x,q.z),pitch:asin(clamp(q.y/q.length(),-1,1)),range:q.length(),shift:0}
}
export const landmarks=[
 ['rotunda','Rotunda',[1.719,32.853,6.527],-1],
 ['catholicon-dome','Catholicon',[23.21,29.91,5.655],1],
 ['courtyard','Main entrance',[17.421,3.615,24.64],1],
 ['bell','Bell tower',[9.076,22.19,32.218],0],
 ['calvary','Calvary',[33.207,11.342,24.186],0],
 ['ladder','Immovable Ladder',[22.652,12.421,24.358],0],
 ['deir-es-sultan','Deir es-Sultan',[68.348,8.883,5.652],0],
 ['cupola','Striped cupola',[40.531,19.958,20.615],0],
 ['lead-roofs','Lead roofs',[6.666,24.284,10.187],0],
 ['apparition','Chapel of the Apparition',[6.908,16.44,-26.142],0],
 ['north-roofs','North transept',[21.228,19.591,-15.114],0]
]
export const station=k=>Object.hasOwn(byId,k)?byId[k]:null
export const portrait=()=>innerWidth<=innerHeight
export function frameIntro(){
 const aspect=innerWidth/innerHeight
 let shape=portrait()?upright:opening
 let v=pose(shape.pos,shape.look,shape.fov)
 if(portrait()){
  // Leave room for the second row of controls on handheld screens.
  const headroom=innerWidth<=720?clamp(60.9-(innerHeight-660)*.047,46,62):45.5
  v.fov=clamp(shape.fov-(aspect-.48)*34,headroom,shape.frame)
  v.shift=0
 }else{
  v.shift=clamp(.121*(aspect-1.6),-.097,.092)
  v.fov=shape.fov+clamp((1.47-aspect)*6.3,0,3.2)
 }
 // Use the same pin projection for the full-detail opening and the live
 // canvas, including when a very wide window forces a horizontal crop.
 const factor=Math.max(1,(aspect+2*abs(v.shift))/shape.ratio)
 v.fov=min(v.fov,2*deg*atan(tan(rad*.5*shape.frame)/factor))
 return v
}
export function setCamera(cam,v,w=innerWidth,h=innerHeight){
 cam.fov=v.fov;cam.aspect=w/h;cam.position.copy(v.eye)
 cam.rotation.set(-v.pitch,v.yaw,0,'YXZ')
 if(v.shift||v.lift)cam.setViewOffset(w,h,-v.shift*h,(v.lift||0)*h,w,h)
 else if(cam.view?.enabled)cam.clearViewOffset()
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
export function project(cam,p,w=innerWidth,h=innerHeight){
 let v=vector(p).project(cam)
 return [(v.x+1)*.5*w,(1-v.y)*.5*h,v.z]
}
export function cloneView(v){
 return {...v,eye:v.eye.clone(),focus:v.focus.clone()}
}
export function locate(v,walk=false){
 let d=v.range,x=sin(v.yaw)*cos(v.pitch)*d,z=cos(v.yaw)*cos(v.pitch)*d,y=sin(v.pitch)*d
 if(walk)v.focus.set(v.eye.x-x,v.eye.y-y,v.eye.z-z)
 else v.eye.set(v.focus.x+x,v.focus.y+y,v.focus.z+z)
 return v
}
export function eyePosition(v,height){
 const p=v.eye,y=eyeAt(p.x,p.z,p.y,height)
 if(y!==null)p.y=y
 return locate(v,true)
}
import {flightPath,flights} from './flightGuide.mjs'
export {flights}
import {westernPaths,westernTurns} from './westernGuide.mjs'
import {passagePaths} from './passageGuide.mjs'
import {vartanPaths} from './vartanGuide.mjs'
import {trench,vy} from '../model/vartanFrame.mjs'
export const mainLevel=3.4
export function sectionLevel(h){
 return h< -8.23?'quarry':h< -5.83?'grotto':h< -.49?'helena':h>=5.01&&h<=11?'calvary':'main'
}
export const cuts={
 main:{title:'Main floor',cut:mainLevel,eye:[48,90,56],look:[20,2,9],fov:46},
 edicule:{title:'Edicule',cut:1.20+chapelDatum,eye:inShrine([2.47,10.64,7.172]),look:inShrine([.374,.378,.212]),fov:45,offset:chapelDatum},
 balcony:{title:'Gallery',cut:11.2,eye:[6.72,42.456,19.274],look:[.892,6.713,1.642],fov:46},
 calvary:{title:'Calvary',cut:7.4,eye:[31.56,29.47,31.144],look:[28.896,5.2,18.176],fov:43},
 helena:{title:'St Helena',cut:-3.183,eye:[66.98,20,22.56],look:[64.977,-4.217,6.267],fov:44},
 western:{title:'Greek chapels',cut:2.176,eye:[6.628,31.244,46.858],look:[5.654,.942,35.393],fov:51},
 passage:{title:'Ethiopian chapels',cut:5.063,eye:[46.515,31.045,33.882],look:[43.146,2.821,22.846],fov:45},
 terrace:{title:'Rooftop',cut:5.4,eye:[69.252,50.571,21.524],look:[66.452,4.515,13.902],fov:54},
 vartan:{title:'St Vartan',cut:-4.618,eye:[84.498,6.751,8.189],look:[84.751,-5.746,1.678],fov:44},
 quarry:{title:'Quarry',cut:-8.318,eye:[88.745,1.773,6.671],look:[85.782,-9.473,1.279],fov:43},
 grotto:{title:'Grotto',cut:-6.17,eye:[80.817,2.366,18.106],look:[77.387,-7.658,10.877],fov:45}
}
// Reserve the visible area above or beside the cut controls. Use the
// larger scale for the two rooms, including room for the lantern on
// upright screens. These bounds affect the initial view and Reset only.
function frameSection(v,vertical,saved){
 const w=innerWidth,h=innerHeight,lie=h<=525&&w>h
 const phone=w<=720&&w<=h,table=w>=721&&w<h
 const panel=phone?w-40:lie?330:clamp(.35*w,450,502)
 const pad=w<900?23:w<1210?30:47
 const top=phone?131:lie?68:98
 const margin=saved?49:0
 const under=phone?(w<=510?254:217)+margin:lie?231:282+margin
 const side=panel+pad+9
 // Normalise the projected span of the shrine to the width of the
 // drawing. Its plan is shallow in landscape and taller in portrait.
 const X=vertical?9.32:phone||table?7.07:9.94
 const Y=vertical?6.97:phone||table?8.83:6.04
 const diff=vertical?0:.17
 const across={x:phone?6:pad,y:top,a:w-(phone?34:pad*2),b:h-top-under}
 const beside={x:side,y:top-5,a:w-side-(lie?62:95),b:h-top-(lie?60:87)}
 const score=({a,b})=>min(a/X,b/Y)
 const q=score(across)>score(beside)||phone?across:beside
 if(q===across&&w>750)q.a-=28
 let ratio=max(15,score(q))
 // Keep the shrine centred above the card and leave the space above
 // it free for the dome. At small landscape widths shrink the model.
 const cenY=vertical&&phone?min(q.y+q.b*.64,q.y+q.b-Y*ratio*.5-5):q.y+q.b*.5
 const cx=q.x+q.a*.5
 v.range=clamp(h/(2*tan(rad*v.fov*.5)*ratio)+diff,vertical?14.66:11.21,vertical?62:43)
 v.shift=(cx-w*.5)/h
 v.lift=(h*.5-cenY)/h
 return locate(v)
}
export function sectionView(key='main',lengthwise=false,saved=false){
 if(key==='edicule'&&lengthwise){
   // The introductory perspective is concentrated on both occupied
   // chambers. Scroll back to take in the complete upper lantern.
   const focus=inShrine([.156,3.382,.012])
   const v=pose(inShrine([1.76,4.583,15.71]),focus,34)
   return frameSection(v,true,saved)
 }
 const s=cuts[key]
 let v=pose(s.eye,s.look,s.fov)
 if(innerWidth<innerHeight){
   v.range*=lerp(1.05,key==='main'?1.85:1.52,clamp((1-innerWidth/innerHeight)/.55))
   if(key==='main')v.yaw=.74
   if(key==='edicule'){v.yaw=1.334;v.range*=1.075}
   if(key==='helena'){v.yaw=1.244;v.range*=1.15}
   if(key==='grotto')v.yaw=.59
   if(key==='vartan'||key==='quarry'){v.yaw=1.13;v.pitch=1.29;v.range*=.857}
   if(key==='balcony'){v.pitch=1.339;v.yaw=.197;v.range*=.875}
   if(key==='western'){v.pitch=1.421;v.yaw=.076;v.range*=1.071}
   if(key==='passage'){v.yaw=1.213;v.pitch=1.318;v.range*=.793}
   if(key==='terrace'){v.pitch=1.426;v.yaw=.097;v.range*=.759}
   v.focus.x+=.048*v.range*sin(v.yaw);v.focus.z+=.048*v.range*cos(v.yaw)
   v.fov+=9
 }
 return key==='edicule'?frameSection(v,false,saved):locate(v)
}
export function cutLabel(h,lengthwise=false){
 if(lengthwise)return h===0?'Centre':Math.abs(h).toFixed(2)+' m '+(h<0?'N':'S')
 return (h>0?'+':h<0?'−':'')+Math.abs(h).toFixed(1)+' m'
}
export function stopView(id,height=1.67){
 let s=station(id),v=pose(s.pos,s.look,s.fov)
 let aspect=innerWidth/innerHeight
 if(aspect<1.27)v.fov=min(100,s.fov+clamp((1.27-aspect)/.78)*min(35,s.fov*.49))
 if(!s.type&&Math.abs(height-1.67)>.001){
  eyePosition(v,height)
  if(s.excavation||s.western||s.passage||s.shrine||s.arcade||s.descent||id==='west-leaf'||id==='tomb'||id==='chapel-of-the-angel'){
    // The near carving can move outside the frame when the eye is
    // lowered. Keep the same architectural target at both eye heights.
    v=pose(v.eye,s.look,v.fov)
  }
 }
 return v
}
export function exteriorView(){
 let aspect=innerWidth/innerHeight,v=pose([67,54,111],[14,11.8,6],38)
 v.fov+=clamp((1.21-aspect)*29,0,25)
 if(aspect<.75){v.range*=1.05;locate(v)}
 return v
}
export function exposure(v,walk,cut=200){
 if(cut<100)return 1.32
 const {x,y,z}=v.eye
 if(!walk){
   const d=min(x-1.502,11.851-x,z-22.159,31.397-z,y-21.417,28.065-y)
   return 1+1.06*ease(clamp((d+1.59)/3.36))
 }
 if(inWestern(x,y,z))return westernExposure(x,z)
 if(inPassage(x,y,z))return passageExposure(x,z)
 if(x>54&&y>3.5){
   // Follow the eye from the shaded doorway out into the courtyard.
   const end=ease(clamp((z-12.184)/2.666))*ease(clamp((17.539-z)/1.16))
   return 1.018+.437*end*ease(clamp((59.61-x)/2.829))
 }
 if(z>=24.8)return 1.03
 if(x>22&&x<38&&z>13&&y<3)return 1.58
 if(x>33&&z< -14.64)return lerp(1.334,1.178,ease(clamp((x-33.22)/2.1)))
 if(trench(x,z))return y<vy-.53?1.65:1.494
 if(x>36)return y<-6?1.58:1.48
 if(z>17.52)return lerp(1.42,1.03,ease(clamp((z-17.52)/7.12)))
 if(x+shrineWest<4.95&&x+shrineWest>-4&&abs(z)<2.5){
  const room=ease(clamp((4.61-x-shrineWest)/1.738))
  const inside=ease(clamp((-x-shrineWest-.378)/.874))
  return 1.21+room*(.081+.107*inside+.087*clamp(-v.pitch))
 }
 return 1.334
}
export function levelFor(k){
 if(byId[k]?.excavation||byId[k]?.western||byId[k]?.passage)return byId[k].level
 if(byId[k]?.roof)return 'terrace'
 if(byId[k]?.balcony)return 'balcony'
 if(byId[k]?.shrine||k==='chapel-of-the-angel'||k==='tomb')return 'edicule'
 if(k==='calvary'||k==='nailing'||k==='our-lady'||k==='exposed-rock'||k==='silver-disc'||k==='crucifix'||k==='prothesis'||k==='calvary-vault')return 'calvary'
 if(byId[k]?.descent&&k!=='eastern-stair'&&k!=='finding-of-the-cross'&&k!=='three-nails')return 'helena'
 if(k==='finding-of-the-cross'||k==='three-nails')return 'grotto'
 return 'main'
}
export function interpolate(v,to,t,walking=false){
 let u=cloneView(v)
 for(let k of ['range','pitch','shift','fov'])u[k]=lerp(v[k],to[k],t)
 u.lift=lerp(v.lift||0,to.lift||0,t)
 u.yaw=v.yaw+wrap(to.yaw-v.yaw)*t
 if(walking)u.eye.lerp(to.eye,t)
 else u.focus.lerp(to.focus,t)
 return locate(u,walking)
}
// Intermediate waypoints avoid columns and the central pedestal.
// Each flight is reversible. Other edges use a short dissolve.
export const paths=[
 ['north-portico','chapel-of-the-bonds',5140,[[31.899,-17.704],[32.908,-18.356],[33.83,-18.443]]],
 ['chapel-of-the-bonds','carved-doorway',3750,[[35.491,-18.458],[36.429,-18.554]]],
 ['chapel-of-the-bonds','eagle-inlay',1860,[]],
 ['eagle-inlay','carved-doorway',4220,[[35.761,-18.39],[36.398,-18.541]]],
 ['chapel-of-the-bonds','prison-of-christ',7760,[[35.828,-18.449],[37.119,-18.427],[38.667,-18.349],[39.545,-18.356]]],
 ['eagle-inlay','prison-of-christ',6910,[[35.952,-18.437],[37.584,-18.34],[38.738,-18.341],[39.474,-18.368]]],
 ['carved-doorway','prison-of-christ',5870,[[37.671,-18.598],[38.163,-18.424],[38.548,-18.359],[39.313,-18.358],[39.761,-18.391]]],
 ['prison-of-christ','prison-grille',2410,[[41.006,-18.445]]],
 ['chapel-of-the-bonds','prison-grille',8400,[[35.828,-18.449],[37.119,-18.427],[38.667,-18.349],[39.545,-18.356],[40.485,-18.384]]],
 ['arches-of-the-virgin','north-aisle',3330,[[24.581,-10.085],[25.149,-11.123]]],
 ['arches-of-the-virgin','basket-capital',6380,[[24.021,-11.681],[23.705,-13.692],[23.476,-15.323],[23.139,-16.313],[22.541,-16.829]]],
 ['basket-capital','north-portico',6780,[[22.486,-17.268],[25.748,-17.523],[27.607,-17.691],[30.532,-17.762]]],
 ['north-aisle','north-portico',7430,[[27.382,-11.871],[28.884,-12.131],[29.624,-13.412],[29.566,-14.939],[29.61,-16.293],[30.237,-16.946]]],
 ['noli-me-tangere','arches-of-the-virgin',9810,[[7.608,-12.625],[8.889,-11.479],[10.653,-11.135],[14.388,-11.138],[17.718,-10.471],[20.764,-10.023],[23.225,-9.541]]],
 ['magdalene','arches-of-the-virgin',10990,[[5.943,-12.144],[7.503,-11.556],[10.643,-10.951],[14.318,-11.248],[18.32,-10.653],[21.317,-10.32],[22.964,-9.817]]],
 ['pipe-organ','basket-capital',8860,[[8.881,-17.904],[9.342,-18.496],[9.764,-18.569],[10.36,-18.557],[10.816,-18.311],[12.712,-17.434],[16.179,-17.583],[18.711,-17.519],[20.862,-17.295]]],
 ['magdalene','noli-me-tangere',2710,[[5.226,-13.239],[6.333,-13.989]]],
 ['magdalene','pipe-organ',3980,[[5.421,-13.62],[6.646,-15.275],[7.798,-16.206]]],
 ['noli-me-tangere','pipe-organ',3160,[[7.681,-15.694]]],
 ['magdalene','apparition',7030,[[5.968,-14.677],[6.991,-17.844],[7.269,-20.277],[7.206,-21.777],[7.077,-22.837],[6.723,-24.241],[6.135,-25.399]]],
 ['pipe-organ','apparition',5780,[[7.604,-18.398],[7.303,-20.357],[7.167,-21.558],[7.078,-22.83],[6.68,-24.15],[6.155,-25.316]]],
 ['apparition','flagellation',3130,[[6.684,-25.304],[7.398,-24.424]]],
 ['apparition','bronze-stations',2260,[]],
 // Return through the open leaf and descend the two curved sanctuary
 // steps. Take the wider, southern opening beside the Magdalene altar.
 ['bronze-stations','arches-of-the-virgin',18960,[[6.194,-26.413],[6.321,-25.343],[6.693,-24.145],[7.078,-22.83],[7.167,-21.558],[7.24,-20.376],[7.223,-18.291],[6.758,-16.216],[6.722,-14.387],[7.469,-12.656],[8.802,-11.585],[10.61,-11.138],[14.542,-11.137],[17.891,-10.534],[20.717,-10.024],[23.016,-9.638]]],
 ['apparition','chapel-pavement',2290,[[6.63,-25.806]]],
 ['flagellation','bronze-stations',3730,[[7.357,-24.418],[6.5,-25.357],[6.191,-26.495]]],
 ['deir-es-sultan','roof-light',8840,[[73.616,12.051],[70.583,12.214],[67.553,11.984],[64.091,10.44],[60.866,8.176],[59.273,6.259]]],
 ['deir-es-sultan','cloister',6250,[[72.718,11.966],[69.119,11.963],[66.353,11.347]]],
 ['deir-es-sultan','north-gate',7540,[[76.141,8.041],[75.785,4.893],[74.287,1.717],[71.911,.528],[69.045,.324],[66.873,1.004],[65.621,1.981]]],
 ['cloister','roof-light',3640,[[62.187,9.117],[60.496,7.767],[59.491,6.219]]],
 ['cloister','north-gate',4170,[[63.367,7.557],[63.655,5.317],[64.453,3.378]]],
 ['roof-light','north-gate',4080,[[60.112,4.21],[61.806,3.085],[63.722,2.707]]],
 ['cloister','cistern',3760,[[63.339,11.319],[62.937,13.016]]],
 ['cistern','monastery-bells',5950,[[62.844,16.083],[62.805,17.682],[62.787,19.365],[63.528,21.315],[64.646,23.597]]],
 ['syriac-chapel','rock-tomb',4720,[[-18.487,-.743],[-17.583,.308],[-17.329,1.345],[-17.315,2.314],[-17.317,3.012],[-17.337,3.405],[-17.398,3.555]]],
 ['portals','west-leaf',6810,[[18.116,29.074],[17.623,26.831],[17.564,24.693],[17.688,23.466]]],
 ['west-leaf','stone-of-unction',4390,[[17.635,21.362],[17.639,19.804],[17.999,18.284]]],
 ['courtyard','portals',3050,[[19.78,38.4]]],
 ['portals','stone-of-unction',5760,[[18.16,29.28],[17.592,26.331],[17.486,24.326],[17.475,21.182],[17.851,19.087]]],
 ['chapel-of-adam','rock-window',3270,[[30.632,14.589],[31.761,14.526]]],
 ['stone-of-unction','chapel-of-adam',7540,[[18.866,15.318],[20.536,14.218],[22.138,14.074],[23.386,13.995],[24.583,13.989],[25.763,14.059],[27.572,14.307],[28.746,14.491]]],
 ['stone-of-unction','holy-women',6630,[[17.602,15.13],[15.883,13.842],[14.692,12.929],[13.117,12.017],[11.836,11.378]]],
 ['holy-women','winged-lamp',3980,[[9.479,11.619],[8.436,12.466],[7.883,13.084]]],
 ['holy-women','rotunda',6370,[[9.047,10.928],[7.451,10.581],[6.534,9.593],[6.285,8.924],[5.512,7.838]]],
 ['stone-of-unction','calvary-stairs',3240,[[18.264,18.142]]],
 ['calvary-stairs','calvary',12840,[[20.356,20.083],[21.262,20.379],[22.789,20.594],[23.362,20.611],[23.981,20.61],[24.446,20.389],[24.621,19.809],[24.614,18.712],[24.512,17.295],[24.788,15.675],[25.977,14.77],[27.639,14.747],[30.904,14.343]]],
 ['stone-of-unction','calvary',14750,[[18.233,18.148],[18.959,19.376],[20.356,20.083],[21.262,20.379],[22.789,20.594],[23.362,20.611],[23.981,20.61],[24.446,20.389],[24.621,19.809],[24.614,18.712],[24.512,17.295],[24.788,15.675],[25.977,14.77],[27.639,14.747],[30.904,14.343]]],
 ['calvary','calvary-vault',3170,[[31.264,14.336],[29.455,14.637]]],
 ['calvary','prothesis',2350,[[33.315,14.103],[33.922,13.816]]],
 ['crucifix','prothesis',2230,[[34.551,14.244]]],
 ['prothesis','silver-disc',3230,[[34.711,13.86],[34.906,14.174],[35.302,14.212]]],
 ['calvary','crucifix',2380,[[33.291,14.414],[33.944,14.715]]],
 ['crucifix','silver-disc',3490,[[34.577,14.619],[34.717,14.282],[35.073,14.205],[35.39,14.204]]],
 ['crucifix','exposed-rock',2030,[[34.739,15.538]]],
 ['calvary','silver-disc',4460,[[33.446,14.192],[34.508,14.191],[35.219,14.208]]],
 ['exposed-rock','silver-disc',3460,[[34.694,15.557],[34.439,14.775],[34.594,14.336],[34.877,14.217],[35.328,14.213]]],
 ['our-lady','exposed-rock',2250,[[34.468,16.413]]],
 ['calvary','exposed-rock',3120,[[33.307,14.409],[33.85,14.874],[34.369,15.563]]],
 ['nailing','our-lady',3940,[[31.535,19.439],[33.153,18.769],[33.877,18.365],[34.249,17.929]]],
 ['calvary','our-lady',3470,[[33.372,14.411],[33.892,14.987],[34.086,15.809],[34.191,16.354]]],
 ['calvary','nailing',4650,[[31.45,14.419],[30.782,15.248],[30.333,17.746]]],
 ['rotunda','edicule',5260,[[5.821,5.914],[7.527,4.611],[8.347,3.45],[9.942,2.897],[10.627,2.318]]],
 ['edicule','chapel-of-the-angel',4180,[[8.817,.46],[6.958,.039],[5.677,.03],[4.346,.016]]],
 ['chapel-of-the-angel','holy-light',2960,[[2.968,.01],[2.667,-.121]]],
 ['holy-light','stone-case',2970,[[2.21,.044],[2.142,.289]]],
 ['holy-light','chapel-lamps',3690,[[2.32,.14],[2.161,.512]]],
 ['stone-case','chapel-lamps',3080,[[2.031,.603]]],
 ['chapel-lamps','myrrh-bearers',4090,[[1.828,.781],[1.494,.764]]],
 ['myrrh-bearers','tomb',5010,[[.822,.675],[.612,.42],[.497,.135],[.252,.082],[-.362,.073],[-.863,.099],[-1.109,.188],[-1.309,.405]]],
 ['tomb','tomb-marble',3080,[[-1.638,.526]]],
 ['tomb-marble','three-images',2650,[[-1.578,.551]]],
 ['three-images','tomb-lamps',2920,[[-1.987,.588]]],
 ['tomb-lamps','surviving-rock',3760,[[-2.192,.331]]],
 ['surviving-rock','year-1810',3350,[[-2.319,.202]]],
 ['chapel-of-the-angel','tomb',5490,[[2.839,.099],[2.551,.328],[2.065,.742],[1.319,.76],[.722,.688],[.572,.273],[.48,.081],[-.182,.041],[-.817,.112],[-1.084,.218],[-1.238,.405]]],
 ['catholicon','omphalos',2940,[[15.473,-.135],[15.914,.785],[16.617,1.178],[17.44,1.171]]],
 ['omphalos','icons',2740,[[18.93,.921],[19.579,.487],[19.871,-.198]]],
 ['omphalos','iconostasis',3680,[[19.062,.967],[20.311,.65],[22.37,.287]]],
 ['icons','iconostasis',2940,[[20.795,-.436],[22.094,-.101]]],
 ['catholicon','catholicon-dome',4210,[[16.52,-1.234],[18.953,-1.035],[20.151,-.274]]],
 ['derision','eastern-stair',2760,[[44.023,5.162],[44.711,4.379]]],
 ['eastern-stair','division',3030,[[45.918,2.513],[46.471,1.086]]],
 ['division','longinus',3570,[[46.603,-1.052],[46.099,-2.504],[45.159,-4.01],[44.398,-4.91]]],
 ['division','derision',3540,[[46.63,1.063],[46.248,2.472],[45.024,4.086],[44.121,5.074]]],
 ['longinus','derision',5320,[[44.631,-4.932],[45.578,-3.747],[46.561,-1.876],[46.827,.13],[46.552,2.058],[45.678,3.69],[44.358,4.93]]],
 ['longinus','eastern-stair',4340,[[44.652,-4.991],[45.695,-3.537],[46.553,-1.025],[46.576,.925],[46.078,2.541]]],
 ['eastern-stair','saint-helena',6710,[[46.318,4.181],[47.535,4.721],[48.412,5.584],[49.36,6.434],[50.421,6.74],[51.883,6.886],[55.372,6.293],[57.641,5.896],[59.75,5.766],[61.504,5.71]]],
 ['saint-helena','floor-mosaic',2470,[[63.056,5.393]]],
 ['saint-helena','helena-dome',3890,[[63.219,4.528],[63.791,2.519],[64.628,1.495],[66.028,1.351]]],
 ['saint-helena','khachkar',3820,[[63.225,4.112],[63.644,2.252],[64.787,1.306],[66.24,1.291]]],
 ['floor-mosaic','helena-dome',3840,[[63.965,4.027],[63.849,2.561],[64.831,1.326],[66.191,1.297]]],
 ['floor-mosaic','khachkar',3740,[[63.918,4.192],[63.818,2.561],[64.831,1.326],[66.191,1.297]]],
 ['helena-dome','khachkar',2730,[[68.018,1.732]]],
 ['finding-of-the-cross','three-nails',2870,[[79.866,11.813],[81.197,12.616]]],
 ['saint-helena','finding-of-the-cross',8830,[[63.272,6.642],[63.875,9.381],[65.251,10.103],[67.308,10.189],[69.241,10.115],[72.733,10.117],[74.842,10.122],[76.718,10.14],[77.655,10.628]]]
]
for(let edge of paths)if(byId[edge[0]].shrine||['rotunda','edicule','chapel-of-the-angel','tomb'].includes(edge[0]))edge[3]=edge[3].map(inShrine)
// Permanent points and their control vertices use church coordinates.
// For the gallery we start a new path after the virtual change of floor.
paths.push(
 ['rotunda','arch-bays',5540,[[2.602,6.376],[.033,5.992],[-1.688,5.447]]],
 ['arch-bays','pier-cross',9460,[[-4.862,4.23],[-6.155,3.656],[-7.631,3.167],[-8.637,2.178],[-8.944,.857],[-8.936,-.896],[-8.497,-2.194],[-7.46,-3.14],[-6.144,-3.706]]],
 ['pier-cross','leaf-capital',3380,[[-5.844,-4.829],[-6.671,-5.227]]],
 ['leaf-capital','twin-shafts',7910,[[-6.138,-5.7],[-4.897,-5.864],[-2.453,-6.217],[-.324,-6.296],[1.749,-5.803]]],
 ['above-edicule','gallery-vault',9060,[[9.525,6.621],[9.676,6.763],[9.683,7.288],[9.621,7.989],[9.326,8.754],[8.872,9.333],[8.283,9.883],[7.358,10.654],[6.314,11.283],[5.461,11.781],[4.675,11.919],[4.135,11.58]]]
)
// Two stair flights, and a circuit outside the ropes around the central
// mosaic. Use the original approach for the direct narrated route too.
paths.push(
 ['eastern-stair','incised-crosses',5270,[[46.318,4.181],[47.535,4.721],[48.412,5.584],[49.36,6.434],[50.421,6.74],[51.883,6.886],[53.302,6.677]]],
 ['incised-crosses','saint-helena',4530,[[55.372,6.293],[57.641,5.896],[59.75,5.766],[61.504,5.71]]],
 ['khachkar','north-altar',2870,[[68.653,1.351],[69.124,1.337]]],
 ['north-altar','helena-dome',3380,[[68.914,1.108],[68.267,1.443]]],
 ['helena-dome','grotto-stair',7430,[[66.597,1.457],[65.243,1.321],[64.238,1.502],[63.915,2.526],[63.935,5.206],[63.881,8.743],[64.315,9.707],[65.508,10.081],[66.821,10.163]]],
 ['grotto-stair','finding-of-the-cross',5900,[[69.241,10.115],[72.733,10.117],[74.842,10.122],[76.718,10.14],[77.655,10.628]]]
)
import {approaches,approachesByAir} from './approaches.mjs'
paths.push(...vartanPaths,...passagePaths,...westernPaths,...approaches,
 ['catholicon','saint-helena',52500,[],null,[['eastern-stair',38500]]],
 ['catholicon-dome','saint-helena',59200,[],null,[['catholicon',6700],['eastern-stair',38500]]])
export function travelTime(stops,journeys=true){
 let ms=0,extended=false
 for(let j=1;j<stops.length;j++){
   const a=stops[j-1],b=stops[j]
   const match=e=>e[0]===a&&e[1]===b||e[0]===b&&e[1]===a
   const walk=paths.find(match),edge=walk||flights.find(match)
   const extra=walk?!!(walk[4]||walk[5]):approachesByAir.includes(edge)
   extended||=extra
   ms+=!edge||extra&&!journeys?420:edge[2]
 }
 return {ms,extended}
}
// Preserve the speed through intermediate key frames of a pan. A
// weighted harmonic mean gives zero tangent when the pan changes
// direction. Unwrap short yaw differences before finding the slopes.
function panValue(nodes,i,axis,t){
 const delta=j=>{
   const d=nodes[j][axis]-nodes[j-1][axis]
   return axis===1?wrap(d):d
 }
 const slope=j=>{
   if(j===0||j+1===nodes.length)return 0
   const l=nodes[j][0]-nodes[j-1][0],r=nodes[j+1][0]-nodes[j][0]
   const a=delta(j)/l,b=delta(j+1)/r
   return a*b<=0?0:3*(l+r)/((l+2*r)/a+(2*l+r)/b)
 }
 return nodes[i-1][axis]+delta(i)*ease(t)+(nodes[i][0]-nodes[i-1][0])*t*(1-t)*((1-t)*slope(i-1)-t*slope(i))
}
export function guidedPath(a,b,v,dest,height){
 if(byId[a]?.type||byId[b]?.type)return flightPath(a,b,v,dest,pose)
 let edge=paths.find(r=>r[0]===a&&r[1]===b||r[0]===b&&r[1]===a)
 if(!edge)return
 if(edge[5]){
   // Follow the same measured aisle and staircase without interrupting
   // the narration sequence. Slow briefly at each change of direction.
   const reverse=a!==edge[0],ms=edge[2],legs=[]
   let id=edge[0],start=reverse?dest:v,remaining=ms
   for(const [next,time] of [...edge[5],[edge[1]]]){
     const end=time?stopView(next,height):reverse?v:dest
     legs.push([guidedPath(id,next,start,end,height),time??remaining])
     remaining-=time??remaining
     start=end;id=next
   }
   return {ms,approach:true,at(t){
     let at=(reverse?1-t:t)*ms
     for(const [leg,duration] of legs){
       if(at<=duration){
         const u=clamp(at/duration),w=min(u,1-u),r=.13
         const f=(w<r?w*w/(2*r):w-r/2)/(1-r)
         return leg.at(u>.5?1-f:f)
       }
       at-=duration
     }
     return start
   }}
 }
 let mid=edge[0]===a?edge[3]:edge[3].slice().reverse()
 let p=[[v.eye.x,v.eye.z],...mid,[dest.eye.x,dest.eye.z]]
 let dist=[0]
 for(let j=1;j<p.length;j++)dist.push(dist[j-1]+hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]))
 function along(t){
   let d=t*dist.at(-1),i=0
   while(i<dist.length-2&&dist[i+1]<d)i++
   let h=clamp((d-dist[i])/(dist[i+1]-dist[i]))
   let out=[]
   for(let j=0;j<=1;j++){
    let a=p[i][j],b=p[i+1][j],u=p[max(i-1,0)][j],w=p[min(i+2,p.length-1)][j]
    let m=(b-u)*(dist[i+1]-dist[i])/(dist[i+1]-dist[max(i-1,0)]),n=(w-a)*(dist[i+1]-dist[i])/(dist[min(i+2,p.length-1)]-dist[i])
    out[j]=lerp(a,b,ease(h))+h*(1-h)*((1-h)*m-h*n)
   }
   return out
 }
 // Sample distance in the stairwell including the rise of the eye.
 // This avoids rushing through the turn as the camera clears the arch.
 const directed=edge[4],forward=edge[0]===a
 const descent=!!directed&&edge[1]==='chapel-of-adam'
 const departure=!!directed&&edge[0]==='tomb'
 const full=dist.at(-1)
 const first=forward?v:dest,last=forward?dest:v
 const keys=directed&&[[0,first.yaw,first.pitch],...directed,[full,last.yaw,last.pitch]]
 const calRoute=descent||edge[1]==='calvary'||edge[1]==='silver-disc'
 function travelEye(x,z,t){
    const level=descent?((edge[0]===a?t:1-t)<.52||z<12.6?6.319:1.67):
      calRoute&&x>23.868&&z<20.096?5.87:lerp(v.eye.y,dest.eye.y,t)
    const h=eyeAt(x,z,level,height)
    if(departure&&h!==null&&x<.184&&abs(z)<1.32){
      // Clear the low ivory trim as we leave the burial chamber.
      return h-.139*ease(clamp((x+1.464)/.612))*ease(clamp((.184-x)/.625))
    }
    if(directed&&h!==null&&x>=9.125&&x<10.636&&abs(z)>2.096&&abs(z)<3.536){
      // Smooth the rise at the threshold of the sanctuary.
      return height+.032+.207*ease(clamp((x-9.471)/.341))
    }
    return h
 }
 function direction(d){
   const i=keys.findIndex(k=>k[0]>=d&&k[0]>0)
   const t=clamp((d-keys[i-1][0])/(keys[i][0]-keys[i-1][0]))
   return [panValue(keys,i,1,t),panValue(keys,i,2,t)]
 }
 const n=directed?880:440
 const travel=[0]
 if(calRoute||directed){
   let prev=directed?travelEye(v.eye.x,v.eye.z,0)??v.eye.y:v.eye.y
   let yaw=v.yaw,pitch=v.pitch
   for(let i=1;i<=n;i++){
      const t=i/n,[x,z]=along(t)
      let y=travelEye(x,z,t)??prev
      let turn=0
      if(directed){
        const [a,b]=direction((forward?t:1-t)*full)
        turn=2.698*hypot(wrap(a-yaw)*cos((b+pitch)/2),b-pitch)
        yaw=a;pitch=b
      }
      travel.push(travel.at(-1)+(directed?hypot(full/n,1.587*(y-prev),turn):hypot(full/n,1.587*(y-prev))))
      prev=y
   }
 }
 let tour={ms:edge[2],approach:!!directed,at(t){
  if((calRoute||directed)&&t>0&&t<1){
    let u=t*travel[n],a=0,b=n
    while(a+1<b){let m=(a+b)>>1;if(travel[m]<u)a=m;else b=m}
    t=(a+(u-travel[a])/(travel[b]-travel[a]))/n
  }
  const [x,z]=along(t)
  let h=travelEye(x,z,t)
  if((edge[0]==='edicule'||departure)&&x+shrineWest<6.39&&x+shrineWest>3.5){
   let hd=0,w=0
   for(let j=-3;j<=3;j++){
    let q=eyeAt(x+j*.068,z,v.eye.y,height)
    if(q!==null){w+=4-abs(j);hd+=q*(4-abs(j))}
   }
   if(w)h=hd/w
  }
  let cur=interpolate(v,dest,t,true)
  const turns=westernTurns[edge[1]]
  if(directed){
    const d=(forward?t:1-t)*full
    const [yaw,pitch]=direction(d)
    cur.yaw=yaw
    cur.pitch=pitch
    const width=min(3.114,full*.32)
    const wide=ease(clamp(d/width))*ease(clamp((full-d)/width))
    cur.fov=lerp(cur.fov,max(cur.fov,departure?81:73),wide)
  }else if(turns||edge[0]==='cross-in-stone'||edge[0]==='carved-chair'||edge[0]==='chapel-stair'||edge[0]==='monastery-door'){
    // Look along both legs of the stair landing and into daylight
    // before looking back at the lintel. Run the same pans in reverse.
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const list=turns?turns:edge[0]==='cross-in-stone'?
      [[.086,-1.486,.07],[.259,-.094,.089],[.414,-.443,.051],[.665,-1.768,-.054],[.791,-1.902,-.039]]:
      edge[0]==='carved-chair'?
      [[.25,-1.588,.047],[.503,-1.528,.088],[.671,-.004,.16],[.756,.027,.048]]:
      edge[0]==='chapel-stair'?
      [[.241,-1.571,-.398],[.704,-1.556,-.312],[.869,-1.617,.013]]:
      [[.384,-.826,-.046],[.547,-.671,-.097]]
    const nodes=[[0,first.yaw,first.pitch],...list,[1,last.yaw,last.pitch]]
    const i=nodes.findIndex(n=>n[0]>=q&&n[0]>0)
    const [l,u,w]=nodes[i-1],[r,theta,tilt]=nodes[i]
    const t0=clamp((q-l)/(r-l))
    cur.yaw=turns?panValue(nodes,i,1,t0):u+wrap(theta-u)*ease(t0)
    cur.pitch=turns?panValue(nodes,i,2,t0):lerp(w,tilt,ease(t0))
    cur.fov=lerp(cur.fov,max(cur.fov,76),ease(clamp(q/.19))*ease(clamp((1-q)/.19)))
  }else if(edge[0]==='above-edicule'){
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const turn=ease(clamp(q/.218)),aisle=ease(clamp((q-.246)/.51)),raise=ease(clamp((q-.724)/.276))
    // Watch the passage ahead while skirting the piers. The dome
    // appears through the last arch as the camera reaches the parapet.
    cur.yaw=lerp(lerp(first.yaw,lerp(2.756,1.713,aisle),turn),last.yaw,raise)
    cur.pitch=lerp(lerp(first.pitch,-.051,ease(clamp(q/.268))),last.pitch,ease(clamp((q-.733)/.267)))
    const wide=ease(clamp(q/.192))*(1-ease(clamp((q-.809)/.191)))
    cur.fov=lerp(cur.fov,max(cur.fov,77),wide)
  }else if((edge[1]==='prison-of-christ'||edge[1]==='prison-grille')&&edge[0]!=='prison-of-christ'){
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const turn=ease(clamp(q/(edge[0]==='carved-doorway'?.368:.45)))
    const through=ease(clamp((x-39.198)/(last.eye.x-39.198)))
    const facing=-PI/2+atan2(z+18.363,max(1.12,39.413-x))
    const y=first.yaw+wrap(facing-first.yaw)*turn
    cur.yaw=y+wrap(last.yaw-y)*through
    cur.pitch=lerp(lerp(first.pitch,-.187,turn),last.pitch,through)
  }else if(edge[0]==='north-portico'&&edge[1]==='chapel-of-the-bonds'){
    // Turn towards the lamps, then pass between the rails.
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const turn=ease(clamp(q/.799))
    cur.yaw=first.yaw-wrap(first.yaw-last.yaw)*turn
    cur.pitch=lerp(first.pitch,last.pitch,turn)
  }else if(edge[0]==='bronze-stations'){
    // Follow the doorway and frame the medieval arcade from a distance.
    // Use the same shot in reverse to keep Back predictable.
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    let y=lerp(first.yaw,-2.996,ease(clamp(q/.126)))
    y=lerp(y,-3.355,ease(clamp((q-.137)/.144)))
    y=lerp(y,-1.749,ease(clamp((q-.308)/.222)))
    cur.yaw=lerp(y,last.yaw,ease(clamp((q-.612)/.388)))
    let pitch=lerp(first.pitch,.131,ease(clamp(q/.156)))
    pitch=lerp(pitch,-.046,ease(clamp((q-.296)/.182)))
    cur.pitch=lerp(pitch,last.pitch,ease(clamp((q-.664)/.336)))
    cur.fov+=9.77*ease(clamp(q/.211))*ease(clamp((1-q)/.24))
  }else if(edge[1]==='apparition'){
    // Both routes turn gently past the open eastern door.
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const face=atan2(x-7.106,max(.85,z+22.714))
    const y=first.yaw+wrap(face-first.yaw)*ease(clamp(q/.367))
    const t0=ease(clamp((-z-21.368)/4.183))
    cur.yaw=y+wrap(last.yaw-y)*t0
    cur.pitch=lerp(lerp(first.pitch,.028,ease(clamp(q/.369))),last.pitch,t0)
  }else if(edge[1]==='calvary-stairs'){
    // A short approach across the hall. Turn once towards the first
    // tread instead of briefly looking back towards the south door.
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const turn=ease(clamp(q/.947))
    cur.yaw=lerp(first.yaw,last.yaw,turn)
    cur.pitch=lerp(first.pitch,last.pitch,ease(q))
  }else if(edge[1]==='calvary'){
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    // Follow each turn just ahead of the eye. At the raised landing
    // the visitor turns east, from the balustrade toward the altar.
    const rev=a!==edge[0]
    const r=rev?-1:1
    const point=f=>along(clamp(t+r*f/dist.at(-1)))
    const [ax,az]=point(-.417),[bx,bz]=point(1.383)
    const aim=atan2(ax-bx,az-bz)
    const d=q*dist.at(-1)
    const approach=edge[0]==='stone-of-unction'?3.987:1.8
    let yaw=first.yaw+wrap(aim-first.yaw)*ease(clamp(d/approach))
    let out=ease(clamp(1-(dist.at(-1)-d)/2.681))
    cur.yaw=yaw+wrap(last.yaw-yaw)*out
    let climbing=ease(clamp((x-19.839)/2.198))*ease(clamp((z-16.845)/2.758))
    let duck=ease(clamp((x-22.09)/1.019))*(1-ease(clamp((x-23.357)/.694)))
    cur.pitch=lerp(lerp(first.pitch,-.056- .248*climbing+.296*duck,ease(clamp(d/Math.max(approach*.82,1.771)))),last.pitch,out)
    cur.fov+=climbing*14
  }else if(edge[1]==='rotunda'&&edge[0]==='holy-women'){
    // Turn into the colonnade before lifting the gaze to the oculus.
    let q=edge[0]===a?t:1-t
    let first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    let y=lerp(first.yaw,.676,ease(clamp((q-.142)/.48)))
    cur.yaw=lerp(y,last.yaw,ease(clamp((q-.621)/.379)))
    cur.pitch=lerp(lerp(first.pitch,.094,ease(clamp(q/.387))),last.pitch,ease(clamp((q-.573)/.427)))
  }else if(edge[0]==='deir-es-sultan'&&edge[1]==='roof-light'){
    // Hold the dome in the frame as we follow the south side around it.
    let q=edge[0]===a?t:1-t
    let first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    let aim=atan2(x-68.294,z-5.61)
    let k=first.yaw+wrap(aim-first.yaw)*ease(clamp(q/.28))
    cur.yaw=k+wrap(last.yaw-k)*ease(clamp((q-.7)/.3))
  }else if(edge[0]==='stone-of-unction'&&edge[1]==='chapel-of-adam'){
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const turn=ease(clamp(q/.28)),into=ease(clamp((q-.481)/.45))
    cur.yaw=lerp(lerp(first.yaw,-1.544,turn),last.yaw,into)
    cur.pitch=lerp(lerp(first.pitch,-.008,turn),last.pitch,into)
  }else if(edge.includes('west-leaf')){
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const entering=edge[1]==='west-leaf'
    const turn=entering?ease(clamp((q-.696)/.304)):ease(clamp(q/.414))
    const down=entering?ease(clamp((q-.661)/.339)):ease(clamp(q/.602))
    const straight=entering?ease(clamp(q/.414)):ease(clamp((q-.581)/.419))
    const face=entering?.054:-.109
    cur.yaw=entering?lerp(lerp(first.yaw,face,straight),last.yaw,turn):lerp(lerp(first.yaw,face,turn),last.yaw,straight)
    cur.pitch=entering?lerp(lerp(first.pitch,.003,straight),last.pitch,down):lerp(first.pitch,last.pitch,down)
  }else if(edge[0]==='portals'){
    const q=edge[0]===a?t:1-t
    let first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    cur.yaw=lerp(first.yaw,.003,ease(clamp(q/.36)))+.184*sin(PI*clamp(q/.354))
    cur.yaw=lerp(cur.yaw,last.yaw,ease(clamp((q-.644)/.356)))
    cur.pitch=lerp(first.pitch,-.046,ease(clamp(q/.396)))
    cur.pitch=lerp(cur.pitch,last.pitch,ease(clamp((q-.601)/.399)))
  }else if(edge.includes('incised-crosses')||edge.includes('grotto-stair')){
    const q=edge[0]===a?t:1-t,first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const cross=edge[0]==='helena-dome',start=edge[0]==='eastern-stair'
    const leave=ease(clamp(q/(cross?.287:start?.339:.291)))
    const face=ease(clamp((q-(cross?.726:.664))/(cross?.274:.336)))
    // At the west end, keep the central chandelier in view while
    // moving around the rope line. Approach the descent facing east.
    const heading=cross?atan2(x-68.33,z-5.622):start?-1.914+.41*ease(clamp((q-.347)/.432)):-1.519
    const tilt=cross?-.193:edge[0]==='grotto-stair'?.425:.312
    const aim=first.yaw+wrap(heading-first.yaw)*leave
    cur.yaw=aim+wrap(last.yaw-aim)*face
    cur.pitch=lerp(lerp(first.pitch,tilt,leave),last.pitch,face)
    cur.fov=lerp(lerp(first.fov,max(75,first.fov),leave),last.fov,face)
  }else if(edge[0]==='eastern-stair'&&edge[1]==='saint-helena'){
    const q=edge[0]===a?t:1-t
    let first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    cur.yaw=lerp(first.yaw,-1.503,ease(clamp((q-.134)/.281)))
    cur.yaw=lerp(cur.yaw,last.yaw,ease(clamp((q-.556)/.444)))
    cur.pitch=lerp(first.pitch,.303,ease(clamp(q/.34)))
    cur.pitch=lerp(cur.pitch,last.pitch,ease(clamp((q-.53)/.47)))
  }else if(edge[1]==='finding-of-the-cross'){
    const q=edge[0]===a?t:1-t
    let first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    cur.yaw=lerp(first.yaw,-2.464,ease(clamp(q/.134)))
    cur.yaw=lerp(cur.yaw,-1.553,ease(clamp((q-.15)/.15)))
    cur.yaw=lerp(cur.yaw,last.yaw,ease(clamp((q-.855)/.145)))
    cur.pitch=lerp(first.pitch,.017,ease(clamp(q/.206)))
    cur.pitch=lerp(cur.pitch,.383,ease(clamp((q-.286)/.255)))
    cur.pitch=lerp(cur.pitch,last.pitch,ease(clamp((q-.761)/.239)))
  }else if(edge[0]==='myrrh-bearers'&&edge[1]==='tomb'){
    const forward=edge[0]===a
    const q=forward?t:1-t
    const first=forward?v:dest,last=forward?dest:v
    // Step round the case, duck ahead of the draped hem, and turn
    // north only as the eye clears the wall inside the tomb.
    const u=x+shrineWest
    const enter=ease(clamp((q-.062)/.267))
    if(q<.55)h=min(h,lerp(first.eye.y,1.131,enter))
    const take=ease(clamp(q/.208)),face=ease(clamp((q-.696)/.304))
    const through=ease(clamp((q-.218)/.186))
    const reach=max(.72,u+lerp(.098,1.35,through))
    const axis=atan2(reach,z-.083)
    const yaw=first.yaw+wrap(axis-first.yaw)*take
    cur.yaw=yaw+wrap(last.yaw-yaw)*face
    const pitch=atan2(h-lerp(.96,1.048,through),hypot(reach,z-.083))
    cur.pitch=lerp(lerp(first.pitch,pitch,take),last.pitch,face)
    cur.fov=lerp(lerp(first.fov,max(first.fov,83),take),last.fov,face)
  }else if(edge[0]==='chapel-of-the-angel'&&edge[1]==='tomb'){
    const q=edge[0]===a?t:1-t
    // Bring the eye down before the turn and keep the 1.3 m doorway in
    // view as the route skirts the south side of the votive stand.
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    const entry=1-ease(clamp((q-.327)/.249))
    if(q<.676)h=min(h,1.131+entry*max(0,height-.994))
    const look=ease(clamp(q/.343))*(1-ease(clamp((q-.502)/.131)))
    const turn=ease(clamp((q-.731)/.269))
    cur.yaw=lerp(lerp(first.yaw,atan2(x+shrineWest+.384,z-.031),look),last.yaw,turn)
    let aim=atan2(h-.974,hypot(x+shrineWest+.652,z-.035))
    cur.pitch=lerp(lerp(first.pitch,aim,look),last.pitch,ease(clamp((q-.69)/.31)))
  }else if(edge[0]==='ship-inscription'||edge[1]==='masons-marks'){
    // Turn through the space at normal magnification, then tighten the
    // field of view as the camera settles on the inscription or the drum.
    const u=edge[0]===a?t:1-t
    const from=edge[0]===a?v:dest,to=edge[0]===a?dest:v
    const broad=edge[1]==='masons-marks'?57:68
    const take=ease(clamp(u/.246)),arrive=ease(clamp((u-.686)/.314))
    cur.fov=lerp(lerp(from.fov,broad,take),to.fov,arrive)
    const pan=ease(clamp((u-.089)/.805))
    cur.yaw=from.yaw+wrap(to.yaw-from.yaw)*pan
    const p=edge[0]==='ship-inscription'?.054:lerp(from.pitch,to.pitch,pan)
    cur.pitch=lerp(lerp(from.pitch,p,take),to.pitch,arrive)
  }else if(edge[1]==='floor-mosaic'){
    // Lower the camera after the rope standards have passed under the sightline.
    const q=edge[0]===a?t:1-t
    const first=edge[0]===a?v:dest,last=edge[0]===a?dest:v
    cur.pitch=lerp(first.pitch,last.pitch,ease(clamp((q-.204)/.796)))
  }
  // A few static shots place the lens slightly above the floor-derived
  // eye. Taper that small offset as we leave and arrive at the mark.
  if(h!=null&&(t<.1||t>.9)){
    const end=t<.1?v.eye:dest.eye
    const base=travelEye(end.x,end.z,t<.1?0:1)
    if(base!=null&&abs(end.y-base)<.05)h+=(end.y-base)*ease(clamp(1-min(t,1-t)/.1))
  }
  cur.eye.set(x,h??cur.eye.y,z)
  return locate(cur,true)
 }}
 return tour
}
