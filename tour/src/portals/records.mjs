import visibility from '../../bake/portals/sightlines.json' with {type:'json'}
import raw from '../../bake/portals/sources.json' with {type:'json'}
import summary from '../../bake/portals/release.json' with {type:'json'}
import depth from '../../bake/portals/depth.json' with {type:'json'}
import survey from '../../bake/portals/survey.json' with {type:'json'}
import cameras from '../../bake/portals/edges.json' with {type:'json'}
import {imagePoint} from '../landmarkData.mjs'
import {readCell,span} from '../landmarkSurface.mjs'
import {clamp,separation,sum} from '../surveyRoom/geometry.mjs'
import {spec,locations,world,local,decodeAddress,parseFace} from './fabric.mjs'
import {subjects,spots,fits,shot,nameOf} from './details.mjs'
import {camera} from './packets.mjs'
import {base,wall,active,compareKeys} from './wall.mjs'
export {survey,depth}
export const release={...summary,triangles:depth.sha}
export const ids=Object.keys(raw)
export const views=Object.fromEntries(ids.map((key,i)=>[key,{...raw[key],key,i,
 lighting:release.lighting?.[key],camera:camera(cameras[key].camera),valid:cameras[key].valid,rays:cameras[key].rays}]))
export const layers={model:'Stone',ivory:'Relief',depth:'Photo points',error:'Difference'}
export const displays={both:'Compare',photo:'Photo',surface:'Model'}
export const samples={surface:'Model surface',marks:'Landmarks',ties:'Photo features'}
export const labels={fit:'Triangulated mark',scale:'Scale control',alignment:'Camera alignment',check:'Check point',
 tie:'Photo feature',surface:'Model surface',model:'Façade triangle',cloud:'Photo point',ray:'Recorded hit'}
const titles=['Open lintel · west','Open lintel · east','Sealed lintel · west','Sealed lintel · east',
 'West sill','East sill','West window head','East window head','Centre capital','Centre capital above',
 'Open arch','Sealed arch','West window arch','East window arch','Open threshold','Sealed threshold']
export const intro={
 front191:['The court below','Look up from the parvis. The two pointed arches shelter the entrances. To the right, steps rise to the Chapel of the Franks.'],
 front165:['Reading the stone','Follow the change from paired doorways to paired windows. Sixteen points on this photograph link the reconstruction to the 1935 elevation.'],
 front91:['An independent view','This photograph was kept outside the reconstruction. Ten marks place the camera. Twenty more test the fit, with a median offset of 4.23 pixels.'],
 gate27:['The sealed entrance','Look for the carved bands that turn at the apex. The stone infill below the lintel closes one of the two openings into the church.'],
 front58:['Above the cornice','The ladder rests on a narrow ledge beneath the eastern window. Look at the different spacing of the columns below the arches.']
}
export const stories={
 front:'The two entrances face the parvis. Orbit the elevation or inspect a detail in raking light.',
 entry:'The western opening is still in use. Follow the lintel down the lines of the clustered shafts.',
 sealed:'The infill sits behind the line of the carved jambs. Compare its face to the depth of the open lintel.',
 join:'The two arches spring from this group of columns. Turn the light across the carving to distinguish the profiles.',
 shaft:'Small steps, bases, shafts and capitals carry the eye from the pavement to the west arch.',
 arches:'The alternating bands of moulding turn sharply at the crowns of the paired arches.',
 sill:'Look at the position of the ladder relative to the recessed window and the face of the string course.',
 windows:'The windows repeat the paired arrangement below but have rounded arches.',
 cut:'This horizontal cut looks down through the two doorways. Move the section to see how the recesses change.',
 cross:'A vertical slice through the shared pier. Move it across the front to compare the two bays.'
}
export const examples=[
 ['Lintel of the open door','a0','a10','entry','front91'],
 ['Lintel of the sealed door','a11','a1','sealed','front91'],
 ['Central shaft','a14','a15','join','front165'],
 ['Lower arches · crowns','a18','a19','arches','front165'],
 ['Window sills','a4','a5','windows','front58'],
 ['Upper arches · crowns','a20','a21','windows','front165'],
 ['Ladder · foot spacing','a26','a27','sill','front58'],
 ['1935 scale · open lintel','c0','c1','entry','front165'],
 ['1935 scale · sealed lintel','c2','c3','sealed','front165'],
 ['1935 scale · west bay','c14','c12','front','front165']
]
export const references=[
 ...survey.controls.map((q,i)=>({...q,code:'c'+i,kind:'scale',name:titles[i],view:'front165'})),
 ...survey.external.map((q,i)=>({...q,code:'a'+i,kind:q.set,name:q.name[0].toUpperCase()+q.name.slice(1),view:'front91'}))
]
const lookup=new Map(references.map(r=>[r.code,r]))
export const reference=code=>lookup.get(code)
export function feature(t){
 return {...t,kind:'tie',code:'t'+t.id,name:'Feature '+t.id}
}
export function cellPoint(id,grid,index){
 const point=readCell(grid,index)
 if(!point)return null
 return {...point,kind:'surface',view:id,xyz:local(point.xyz),
    name:views[id].name,code:'s'+ids.indexOf(id)+'.'+index}
}
export function position(p,key,observed=true){
 const camera=views[key]
 if(observed){
   if(p.view===key&&p.pixel)return p.pixel
   if(p.kind==='tie'){
     const v=p.views.find(t=>t[0]===camera.i)
     if(v)return [v[1],v[2]]
   }
 }
 return imagePoint(camera.camera,world(p.xyz))
}
export function pointName(p){
 if(p.kind==='cloud')return p.atlas
 if(p.kind==='ray')return 'Face '+p.triangle+' · '+p.area
 if(p.kind==='model')return nameOf(p.code)||'Face '+(p.ordinal-1)+' · '+p.material
 return p.name
}
export const asMark=p=>({...p,xyz:world(p.xyz),name:pointName(p),source:labels[p.kind]})
export function codeOK(s){
 return typeof s==='string'&&s.length<=27&&!!(Object.hasOwn(fits,s)||reference(s)||/^t\d{1,9}$/.test(s)||
    /^s[0-4]\.\d{1,6}$/.test(s)||decodeAddress(s)||parseFace(s)||s[0]==='r'&&decodeAddress(s.slice(1)))
}
export async function recover(s,resources){
 if(!codeOK(s))return null
 if(Object.hasOwn(fits,s))return fits[s]
 if(reference(s))return reference(s)
 if(s[0]==='s'){
   const key=ids[+s[1]]
   const {grid}=await resources.camera(key)
   return cellPoint(key,grid,+s.slice(3))
 }
 if(s[0]==='t'){
   const track=(await resources.tracks()).find(t=>t.id===Number(s.slice(1)))
   return track?feature(track):null
 }
 if(s[0]==='r')return (await resources.compare(s.slice(1)))?.ray
 return resources.resolve(s)
}
const select=(v,choices,fallback)=>Object.hasOwn(choices,v??'')?v:fallback
const between=(q,k,v,a,b)=>!q.has(k)||!Number.isFinite(+q.get(k))?v:clamp(+q.get(k),a,b)
const n=v=>Math.round(v*1e6)/1e6
const numbers=(s,limits)=>{
 const q=(s||'').split(',').map(Number)
 return q.length===limits.length&&q.every((v,i)=>Number.isFinite(v)&&Math.abs(v)<=limits[i])?q:null
}
export function portalRequest(q=new URLSearchParams()){
 const key=select(q.get('view'),views,'front191')
 const pose=select(q.get('pose'),locations,'front'),where=locations[pose]
 const marks=(q.get('pick')||'').split('~')
 const codes=marks.length<=2&&marks.every(codeOK)&&new Set(marks).size===marks.length?marks:[]
 const origin=numbers(q.get('center'),[35,45,35])||[...where.center]
 const crop=numbers(q.get('crop'),[1,1])
 const subject=select(q.get('subject'),subjects,'west')
 const align=subject==='ladder'&&q.get('align')==='1'
 const choices=align?compareKeys:spots(subject)
 const detail=choices.includes(q.get('detail'))?q.get('detail'):align?'front187':base
 const type=select(q.get('read'),samples,'surface')
 return {page:['stone','detail'].includes(q.get('page'))?q.get('page'):'photos',key,pose,origin,
   subject,detail,align,lift:q.get('lift')==='1',marks:Math.round(between(q,'marks',7,0,7)),rung:Math.round(between(q,'rung',2,0,6)),
   az:between(q,'az',where.az,-180,180),tilt:between(q,'tilt',where.tilt,-90,90),
   scale:between(q,'scale',1,.3,100),axis:Math.round(between(q,'axis',where.axis||0,0,3)),
   side:q.get('back')==='1'?-1:1,level:between(q,'level',where.level??4.35,-15,25),
   zoom:between(q,'zoom',1,1,30),crop:crop||[.5,.5],split:between(q,'split',.48,0,1),
   texture:select(q.get('finish'),layers,'model'),sun:Math.round(between(q,'sun',0,0,2)),
   display:select(q.get('show'),displays,'both'),render:q.get('light')==='rt'&&release.threeRT?'rt':'mesh',
   edges:q.get('edge')==='1',read:key==='front91'&&type==='ties'?'marks':type,
   empty:q.get('clear')==='1',move:q.get('pan')==='1',frame:q.get('frame')==='1',codes,launch:q.get('ruler')==='1'&&codes.length===2}
}
export function portalLink(s,points,launch=false){
 const q=new URLSearchParams({page:s.page,view:s.key})
 if(s.align)q.set('align','1')
 if(s.lift)q.set('lift','1')
 if(s.page==='detail'||s.detail!=='front165'||s.subject!=='west'||s.marks!==7){
   q.set('subject',s.subject);q.set('detail',s.detail);q.set('marks',s.marks)
   if(s.subject==='ladder')q.set('rung',s.rung)
 }
 if(s.page==='stone'){
   for(const [k,value]of Object.entries({pose:s.pose,center:s.origin.map(n).join(','),
     az:n(s.az),tilt:n(s.tilt),scale:n(s.scale),axis:s.axis,level:n(s.level),finish:s.texture,sun:s.sun}))
     q.set(k,value)
   if(s.side<0)q.set('back','1')
   if(s.move)q.set('pan','1')
 }else if(s.page==='detail'){
   if(!points.length)q.set('clear','1')
   if(active(s)&&s.split!==.48)q.set('split',n(s.split))
   if(s.zoom!==1){q.set('zoom',n(s.zoom));q.set('crop',s.crop.map(n).join(','))}
 }else{
   if(s.read!=='surface')q.set('read',s.read)
   if(s.zoom!==1){q.set('zoom',n(s.zoom));q.set('crop',s.crop.map(n).join(','))}
   if(s.split!==.48)q.set('split',n(s.split))
   if(s.display!=='both')q.set('show',s.display)
   if(s.render==='rt')q.set('light','rt')
   if(s.edges)q.set('edge','1')
 }
 if(points.length)q.set('pick',points.map(p=>p.code).join('~'))
 if(launch&&points.length===2)q.set('ruler','1')
 return '#portals-study?'+q
}
export function atlasLink(points){
 if(!points.length||!points.every(p=>p.kind==='cloud'))return ''
 const [a,b=a]=points.map(p=>p.xyz)
 const center=world(sum(a,b).map(x=>x*.5))
 const q=new URLSearchParams({mode:'cloud',plate:'south',active:'portico',study:'portico',full:1,
   colour:'natural',yaw:0,tilt:0,focus:center.map(n).join(','),span:n(Math.max(.33,separation(a,b)*1.7)),
   measure:points.map(p=>p.atlas).join('|')})
 return '#atlas?'+q
}
export function record(s,points){
 const camera=views[s.key]
 const detail=s.page==='detail'?shot(s):null
 const types=new Set(points.map(p=>labels[p.kind]))
 return {site:'Church of the Holy Sepulchre, Jerusalem',study:'South façade',link:portalLink(s,points),
   method:types.size===1?[...types][0]:'Mixed sources',units:'metres unless labelled',
   origin:spec.origin,axes:'Church frame. X east, Y above the main floor, Z south.',
   notice:'Reconstruction at an estimated scale. Related sources share scale and geometry. No site tolerance is implied.',
   frame:detail?s.detail:s.page==='photos'?s.key:s.pose,source:detail?detail.photo.source:s.page==='photos'?camera.href:null,
   ...(detail?{detail:{subject:s.subject,photo:detail.photo,role:detail.fit?'fit':'date comparison',
      liftShadows:s.lift,
      ...(detail.reference?{alignment:{left:detail.reference,right:detail.photo,wall:wall.plane,
        bounds:wall.bounds,split:s.split,
        baseline:wall.views[base],compared:detail.comparison,
        note:'Align the wall with Z = a*(X−2.5) + b*(Y−11.3) + c in local metres. Vectors in mm compare observed and reprojected rung ends at this plane in X and Y. Projecting objects at different depths causes parallax. These are not physical measurements of movement.'}}:{}),
      crop:detail.record.crop,observedPixels:detail.record.observation,fitPixels:detail.record.fit,modelPixels:detail.record.model}}:{}),
   lighting:s.page==='photos'&&s.render==='rt'&&s.display!=='photo'?camera.lighting:null,
   render:s.page==='photos'&&s.display!=='photo'?s.render:null,eye:detail?world(detail.photo.centre):camera.camera.eye,
   near:detail?visibility[s.detail].near:.045,
   measurement:span(points),points:points.map(p=>({...asMark(p),local:p.xyz})),
   glossary:'The signed shift is in mm along Z. Surface spacing and jump are in m. Feature observations are camera index, u, v, reprojection in pixels, change on omission in mm. Scale-control error is XY metres. Alignment and check errors are pixels. Global face IDs start at zero. Near is the foreground clipping distance in metres in the 3D ruler view.'}
}
export function tourPair(state,points){
 if(points.length!==2||separation(points[0].xyz,points[1].xyz)<.0005)return null
 const data=record(state,points)
 return {portals:true,points:data.points,eye:data.eye,data,state:{...state,codes:points.map(p=>p.code),launch:false}}
}
