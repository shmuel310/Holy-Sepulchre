// The two drawings have different pixel origins and printed scales.
// Coordinates stay in Edicule-local metres until handoff to the 3D ruler.
import {register120,register130,asMetres,inShrine,chapelDatum} from '../model/measures.mjs'
export const sectionPath='data/slices.bin'
// Limits of the two sightlines measured in generate.mjs, metres east of
// the local origin. Both the plan and the isolated carving show these spans.
export const sightlines={lip:[-.07,.28],through:[-1.12,.28]}
export const registrations={120:register120,130:register130}
export const imagePoint=([x,z],h)=>{
 const r=registrations[h]
 return [r.x+x*r.ppm,r.z+z*r.ppm]
}
export function location3D([x,z],h){return inShrine([x,chapelDatum+h/100,z])}
const round=x=>Math.round(x*1e6)/1e6
export const span=pts=>pts?.length===2?Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]):null
export const format=n=>n==null?'Closed':n<.01?'< 1 cm':n.toFixed(2)+' m'
const pair=(a,b)=>[a,b]
const finitePoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
export const within=(p,h)=>{
 if(!finitePoint(p))return false
 const [u,v]=imagePoint(p,h)
 const {width,height}=registrations[h]
 // Allow round trips through six-decimal exported positions on the border.
 return u>=-.0002&&v>=-.0002&&u<=width+.0002&&v<=height+.0002
}
export function unpackSections(raw){
 const n=new DataView(raw.buffer,raw.byteOffset,raw.byteLength).getUint32(0,true)
 if(n<100||n>20000||n>=raw.length-4)throw Error('Invalid section index')
 const head=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+n)))
 const {version,precision,cuts,profile}=head
 if(version!==1||precision!==5000||cuts.length!==2||profile.length!==71)throw Error('Unknown sections')
 let offset=4+n
 const data=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 const result={profile}
 for(const [index,c] of cuts.entries()){
   if(c.cm!==120+index*10||c.axes.length!==12||!c.axes.every(finitePoint)||
      !Number.isInteger(c.lines)||c.lines<5000||offset+8*c.lines>raw.length)throw Error('Invalid section')
   const lines=new Float32Array(4*c.lines)
   for(let i=0;i<lines.length;i++,offset+=2)lines[i]=data.getInt16(offset,true)/precision
   result[c.cm]={...c,lines}
 }
 if(offset!==raw.length)throw Error('Unexpected section data')
 return result
}
export async function readSections(raw){
 if(raw?.length<8||new TextDecoder().decode(raw.subarray(0,4))!=='SEC1')throw Error('Invalid section packet')
 const stream=new Blob([raw.subarray(4)]).stream().pipeThrough(new DecompressionStream('gzip'))
 return unpackSections(new Uint8Array(await new Response(stream).arrayBuffer()))
}

// Approximate pixel centres, in the original raster at each height.
// Figures 2 and 14 are masonry diagrams. Do not warp either diagram to fit
// the 3D study. Several circles in the second figure are partly overdrawn.
export const ink={
 120:{
   pins:[[1049,609],[1105,435],[1282,407],[1498,410],[1688,428],[1722,615],
         [1716,969],[1684,1153],[1500,1185],[1286,1186],[1113,1150],[1052,974]],
   middle:[[952.6,727],[952.6,882]],
   bench:[[375,621],[744,560]],
   front:[[1036,705],[1033,882]],
   west:[[829,751],[864,885]],
   far:[[1998,161],[1982,1402]],near:[[2000,497],[1985,1095]],
   scale:[[1665.5,795],[1899,795]]
 },
 130:{
   pins:[[347,206],[365,148],[425,137],[496,138],[560,144],[570,207],
         [569,327],[558,389],[497,401],[426,401],[369,389],[349,330]],
   middle:[[314.8,246],[314.8,299]],
   bench:[[126,209],[247,188]],
   front:[[343,240],[342,299]],
   west:[[273,255],[286,300]],
   far:[[662,55],[658,473]],near:[[663,168],[658,369]],
   scale:[[417,230],[495,230]]
 }
}
const across=(x,range)=>range?range.map(z=>[x,z]):null
// A height where the model closes is represented by null. A study with
// no equivalent mark in one source has no property for that source.
export const examples=[
 {id:'middle',label:'Inside the low passage',feature:'Passage',close:4.15,origin:[-.43,.054],
  explain:'A north–south line through the passage, 40 cm west of the local origin. The arch curves down at the sides. The published outlines continue above our reconstructed opening.',
  build:(c,t)=>({model:c.middle,plan:t.middle})},
 {id:'lip',label:'Under the carving',feature:'Passage',close:5.4,origin:[-.06,.035],
  explain:'The widest straight band that passes beneath the carved lip, viewed from the chapel. The bracket is drawn at the front of that band. The carving is estimated from photographs.',
  build:c=>({model:across(sightlines.lip[1],c.lip),band:sightlines.lip})},
 {id:'through',label:'Line of sight through both ends',feature:'Passage',close:3.9,origin:[-.42,.04],
  explain:'Looking west along the passage, the angled far wall hides part of the opening. The band marks the widest unbroken view from the chapel into the Tomb. It does not describe a walking route.',
  build:c=>({model:across(sightlines.through[1],c.through),band:sightlines.through})},
 {id:'front',label:'Chapel end on the plan',feature:'Passage',close:4.1,origin:[-.39,.04],
  explain:'The two corners on the chapel side of the published plan. The drawing simplifies the carved face. Compare the orange line with the dark outline of the reconstructed carving.',
  build:(c,t)=>({plan:t.front})},
 {id:'west',label:'Tomb end on the plan',feature:'Passage',close:4.1,origin:[-.59,.04],
  explain:'This short edge runs at an angle across the passage on the Tomb side. The burial chamber and the chapel have different axes.',
  build:(c,t)=>({plan:t.west})},
 {id:'tomb',label:'Across the burial chamber',feature:'Tomb',close:2.12,origin:[-1.97,-.055],
  explain:'The closest surfaces north and south of a point 2 m west of the local origin. The relief over the burial bench projects farther into the room at the higher cut.',
  build:c=>({model:c.tomb})},
 {id:'bench',label:'Burial bench on the plan',feature:'Tomb',close:2.51,origin:[-2.06,-.5],
  explain:'Along the faint upper edge of the bench symbol. The slab lies below these cuts. The higher figure partly obscures the edge with hatching. This is an approximate reading of the drawing.',
  build:(c,t)=>({plan:t.bench})},
 {id:'chapel',label:'Across the chapel',feature:'Chapel',close:1.48,origin:[1.39,.05],
  explain:'North to south across the Chapel of the Angel. The line runs through the centre of the room, 1.39 m east of the local origin. The stone case below is visible in the model view.',
  build:c=>({model:c.chapel})},
 ...[
   ['door','Columns beside the low door',0,11,2.38,[.32,.04]],
   ['west-bay','West pair across the chapel',2,9,1.48,[1.26,.04]],
   ['east-bay','East pair across the chapel',3,8,1.48,[1.81,.04]],
   ['gate','Columns beside the entrance',5,6,2.12,[2.64,.04]],
   ['north','Columns along the north wall',2,3,3.12,[1.49,-1.56]],
   ['south','Columns along the south wall',9,8,3.12,[1.49,1.58]],
   ['diagonal','Diagonal across the chapel',1,7,1.41,[1.46,.03]],
   ['opposite','Opposite diagonal',10,4,1.41,[1.44,.03]]
 ].map(([id,label,i,j,close,origin])=>({
  id,label,origin,close,feature:'Columns',
  explain:'Compare the printed circles with the centres of the reconstructed column shafts. '+
    (i===0?'These two shafts stand forward of the wall marks in the model, following the photographic study of the doorway.':'Small differences can reflect the thickness of the ink, the scale and the position of each reconstruction.'),
  build:(c,t)=>({plan:pair(t.pins[i],t.pins[j]),model:pair(c.axes[i],c.axes[j])})
 })),
 {id:'near',label:'Inner columns at the entrance',feature:'Exterior',close:1.8,origin:[3.19,.02],
  explain:'Centres of the two inner supports on the outer face. The horizontal section cuts their twisted shafts. Use the overlay to follow the modelling of the stone.',
  build:(c,t)=>({plan:t.near})},
 {id:'far',label:'Outer columns at the entrance',feature:'Exterior',close:1.06,origin:[3.25,.01],
  explain:'Centres of the two outermost supports on the entrance front, across the width of the shrine. This distance excludes the outer edges of the shafts and plinths.',
  build:(c,t)=>({plan:t.far})},
 {id:'scale',label:'Check the metre bar',feature:'Scale',close:2.8,origin:[2.25,.01],
  explain:'The two drawings have separate scale bars. Their end marks define the conversion from pixels to metres. The result is a check of that conversion.',
  build:(c,t)=>({plan:t.scale})}
]
export const example=id=>examples.find(e=>e.id===id)
export function readings(cuts,h,id){
 const def=example(id)
 if(!def||!cuts?.[h])return null
 const {plan,...result}=def.build(cuts[h],ink[h])
 if(plan)result.plan=plan.map(p=>asMetres(p,registrations[h]))
 return result
}
export function closest(lines,[x,z],limit){
 let best=limit**2,hit=null
 for(let i=0;i<lines.length;i+=4){
   const x1=lines[i],z1=lines[i+1],dx=lines[i+2]-x1,dz=lines[i+3]-z1
   const l2=dx*dx+dz*dz
   if(!l2)continue
   const t=Math.max(0,Math.min(1,((x-x1)*dx+(z-z1)*dz)/l2))
   const a=x1+t*dx,b=z1+t*dz,d=(a-x)**2+(b-z)**2
   if(d<best){best=d;hit=[a,b]}
 }
 return hit
}
export function sectionRequest(args){
 const h=args?.get('height')==='130'?130:120
 const id=args?.get('span')
 const layer=['plan','model','both'].includes(args?.get('layer'))?args.get('layer'):'both'
 const source=args?.get('source')==='plan'?'plan':'model'
 const profile=Number(args?.get('profile'))
 const aperture=Number.isInteger(profile)&&profile>=960&&profile<=1310&&profile%5===0?{profile}:{}
 if(id==='custom'){
   const value=args.get('points')||''
   const valid=value.length<=64&&/^-?\d+(?:\.\d+)?(?:,-?\d+(?:\.\d+)?){3}$/.test(value)
   const q=valid?value.split(',').map(Number):[]
   const pts=[q.slice(0,2),q.slice(2)]
   if(q.length===4&&
      pts.every(p=>within(p,h))&&span(pts)>.0005)return {id,h,layer,source,pts,...aperture}
 }
 if(!example(id))return null
 return {id,h,layer,source,...aperture}
}
export function address(state){
 const {h,id,layer,source,pts}=state
 const args=new URLSearchParams({height:h,span:id,layer,source})
 if(id==='custom'&&pts?.length===2)args.set('points',pts.flat().map(round).join(','))
 return '#survey?'+args
}
export function measurement(state,source,pair,reference){
 const {id,h}=state
 if(!pair||pair.length!==2||!pair.every(p=>within(p,h))||span(pair)<=.0005)return null
 const spec=example(id)
 const name=spec?.label||'Custom measurement'
 const method=id==='custom'?'User coordinates in the selected section':source==='plan'?'Published drawing, approximate marks':
   spec?.feature==='Columns'?'Shaft centres from the model mesh':id==='through'||id==='lip'?'Projected opening in the model':'Section of the model mesh'
 const data={site:'Church of the Holy Sepulchre, Jerusalem',location:'Edicule',name,method,source,
   description:spec?.explain,reference,link:address({...state,source}),heightAboveChapelM:h/100,
   heightAboveRotundaM:round(h/100+chapelDatum),scalePxPerM:registrations[h].ppm,
   image:'Origin at top left, X right, Y down. Coordinates are in the raster of the credited plan.',
   frame:'Local X to the entrance, Z south. Church XYZ from the Rotunda centre with Y up.',
   notice:'Model and drawing estimates. Printed line widths, registration and inferred surfaces limit accuracy. These measurements do not establish physical clearance.',
   metres:round(span(pair)),
   points:pair.map((p,i)=>({label:i?'B':'A',localXZ:p.map(round),pixel:imagePoint(p,h).map(round),xyz:location3D(p,h).map(round)}))}
 return {section:true,data,state:{id,h,layer:state.layer,source,...(id==='custom'?{pts:pair.map(p=>p.slice())}:{})}}
}
