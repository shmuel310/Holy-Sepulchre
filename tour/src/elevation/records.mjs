// A point is stored as a reference to its source. Reopening a link
// resolves against a checked depth grid, track or triangle.
import raw from '../../bake/elevation/sources.json' with {type:'json'}
import release from '../../bake/elevation/release.json' with {type:'json'}
import edges from '../../bake/elevation/edges.json' with {type:'json'}
import {imagePoint} from '../landmarkData.mjs'
import {readCell,span} from '../landmarkSurface.mjs'
import {clamp,separation,sum} from '../surveyRoom/geometry.mjs'
import {camera} from '../portals/packets.mjs'
import {parseFace} from '../portals/fabric.mjs'
import {spec,fit,local,world,church,indexAt,atlas} from './field.mjs'
import {parseMetal} from './galleryData.mjs'
import {orient} from './observations.mjs'

export {release,fit,spec}
export const ids=Object.keys(raw)
export const views=Object.fromEntries(ids.map((key,i)=>[key,{...raw[key],key,i,
 lighting:release.lighting?.[key],camera:camera(edges[key].camera),rays:edges[key].rays,valid:edges[key].valid}]))
export const labels={model:'Stone surface',high:'Fine point',low:'Coarse point',
 track:'Photographic feature',surface:'Tour depth cell',ray:'Model on the same ray'}
export const angles={
 fac161:'The two rows of lamps frame a dark opening below the canopy. Follow the pale band of stone along the top and compare its level on either side.',
 fac46:'Viewed from the south, the tall candlesticks stand clear of the wall. Follow the plinth along the floor to see their depth.',
 fac43:'The oval paintings sit between a silver relief and a line of lamps. The metalwork study uses a larger crop of this photograph.',
 fac31:'Look along the top of the canopy toward the balustrade. The corners cast deep shadows onto the marble underneath.',
 fac109:'This photograph predates the 2016–2017 restoration. Compare the arrangement of the hanging fittings with the later close-up.',
 fac50:'The view from the north separates the projecting shafts from the backing. The edge of a column can obscure the wall in one image and reveal it in another.',
 fac163:'A view from 2008, before the 2016–2017 restoration. This camera belongs to the coarser reconstruction. A mismatch alone cannot date a change to the masonry.'
}
const scenes=[
 ['Whole entrance',[.08,3.38,0],7.38,6.8],
 ['Left inscription',[-.08,4.39,1.92],.83,1.36],
 ['Right inscription',[.01,4.37,-1.81],.83,1.33],
 ['Left shaft',[.13,2.57,1.33],3.53,2.1],
 ['Right shaft',[.13,2.57,-1.27],3.53,2.1],
 ['Canopy',[.11,4.29,-.02],1.8,2.64],
 ['Silver relief',[.18,3.3,.01],1.36,2.25],
 ['Arch of lamps',[.17,2.66,.04],1.42,2.46],
 ['Threshold',[-.23,1.42,.02],3.24,2.42],
 ['Right recess',[-.17,1.77,-.66],1.65,1.23],
 ['Left cornice',[.2,5.11,1.68],1.42,2.03],
 ['Right cornice',[.21,5.1,-1.49],1.42,2.09],
 ['Balustrade',[.61,5.96,.04],1.79,5.27],
 ['Upper painting',[.62,5.76,.06],2.16,2.28]
]
export const regions=scenes.map(([title,center,height,width],j)=>({
 ...fit.regions[j],title,center,height,width,j,code:atlas(fit.regions[j].pick)}))
export const extent=[-1.28,-.22,-3.29,3.52,7.31,3.29]
export const shapeNames={model:'Stone',ivory:'Plaster',high:'Fine points',low:'Coarse points'}
export const paintNames={stone:'Photograph colour',depth:'Distance to model',pair:'Grid separation'}
// A world point can be behind something nearer the camera. Never label
// a projection as a feature the photographer observed.
export function feature(side,t){
 const seen={}
 for(const p of t.pairs){
   const v=views[p.key]
   if(v&&v.fit===side)seen[p.key]=orient(p.xy,v)
 }
 return {kind:'track',name:'Feature '+t.id,id:t.id,side,xyz:church(t.point),
    code:(side==='high'?'h':'l')+t.id,seen,observations:t.pairs,error:t.error,colour:t.colour}
}
export function cellPoint(key,grid,index){
 const p=readCell(grid,index)
 if(!p)return null
 return {...p,kind:'surface',view:key,xyz:local(p.xyz),code:'s'+ids.indexOf(key)+'.'+index}
}
// The wipe is a fraction of the visible photograph. The same function
// positions the handle, clips the display and marks the exported PNG.
export function wipeRange(pose,w,h){
 if(pose.page!=='photos')return [0,w]
 const {width,height}=views[pose.key]
 const size=width*Math.min(w/width,h/height)*pose.scale
 const x=.5*w-size*pose.photo[0]
 const a=Math.max(0,x),b=Math.min(w,x+size)
 return [a,Math.max(1,b-a)]
}
export function divider(pose,w,h){
 const [left,width]=wipeRange(pose,w,h)
 return left+width*pose.split*.01
}
export function centreCrop(pixel,pose,w,h){
 const size=views[pose.key].camera.size
 const unit=Math.min(w/size[0],h/size[1])*pose.scale
 return pixel.map((u,i)=>{
    const inset=Math.min(.5,(i?h:w)/(2*Math.max(1,size[i]*unit)))
    return clamp(u/size[i],inset,1-inset)
 })
}
export function position(p,key,observed=true){
 if(observed){
    if(p.kind==='surface'&&p.view===key)return p.pixel
    if(p.kind==='track'&&p.seen[key])return p.seen[key]
 }
 return imagePoint(views[key].camera,world(p.xyz))
}
export const pointName=p=>p.kind==='model'?'Face '+(p.ordinal+fit.offset-1):
 p.kind==='surface'?'Cell '+p.index:p.kind==='ray'?'Face '+p.triangle:
 p.kind==='track'?p.name:p.atlas
export const asMark=p=>({...p,xyz:world(p.xyz),local:p.xyz,source:labels[p.kind],name:pointName(p)})
export const survey=p=>p?.kind==='high'||p?.kind==='low'
export function codeOK(code){
 if(typeof code!=='string'||code.length>28)return false
 const tri=parseFace(code)
 return tri?tri.id<=spec.faces:/^(?:s[0-6]\.\d{1,7}|[hl]\d{1,10})$/.test(code)||
    indexAt(code)>=0||['b','r'].includes(code[0])&&indexAt(code.slice(1))>=0
}
export async function recover(code,files){
 if(!codeOK(code))return null
 if(code[0]==='s'){
    const key=ids[+code[1]]
    return cellPoint(key,(await files.camera(key)).grid,+code.slice(3))
 }
 if(code[0]==='h'||code[0]==='l'){
    const side=code[0]==='h'?'high':'low'
    const t=(await files.tracks(side)).tracks.find(t=>t.id===Number(code.slice(1)))
    return t?feature(side,t):null
 }
 if(code[0]==='r'){
    const ray=(await files.compare(code.slice(1)))?.ray
    return ray?{...ray,kind:'ray',code}:null
 }
 return files.resolve(code)
}

const choose=(s,keys,d)=>keys.includes(s)?s:d
const num=(q,k,x,a,b)=>!q.get(k)||!Number.isFinite(+q.get(k))?x:clamp(+q.get(k),a,b)
const n=x=>+x.toFixed(6)
function vector(q,k,d,a,b){
 const v=q.get(k)?.split(',')
 return v?.length===d.length&&v.every((x,i)=>x!==''&&+x>=a[i]&&+x<=b[i])?v.map(Number):[...d]
}
export const cutAxes={none:0,depth:1,height:2,side:3}
export const lines={none:'No cut',depth:'By depth',height:'By height',side:'Across the door'}
export const cuts={none:[0,0,0],depth:[-1.2,3,.26],height:[0,7,2.78],side:[-3,3,0]}
export const pairModes=['high','low','source','hit','nearest']
export function eastRequest(q=new URLSearchParams()){
 const key=choose(q.get('view'),ids,ids[0])
 const page=choose(q.get('page'),['photos','stone','survey','metal'],'photos')
 const j=Math.round(num(q,'area',0,0,regions.length-1))
 const region=regions[j]
 const style=choose(q.get('style'),Object.keys(paintNames),'stone')
 const list=q.get('pick')?.split('~')||[]
 const codes=list.length<=2&&list.every(codeOK)&&new Set(list).size===list.length?list:[]
 const cut=choose(q.get('cut'),Object.keys(lines),'none')
 const [a,b,d]=cuts[cut]
 const sample=q.get('sample')
 const layer=choose(q.get('layer'),['both','photo','model'],'both')
 return {page,key,j,metal:page==='metal'?parseMetal(q):null,layer,render:release.threeRT&&q.get('render')==='threert'?'threert':'surface',
   read:q.get('read')==='ties'?'ties':'surface',edges:q.get('edges')==='1',
   style,backdrop:q.get('back')!=='0',
   points:style==='depth'?'high':choose(q.get('points'),['high','low','split'],'split'),
   mode:choose(q.get('mode'),['model','ivory'],'model'),
   center:vector(q,'center',region.center,[-8,-4,-7],[8,10,7]),
   az:num(q,'az',90,-180,180),tilt:num(q,'tilt',0,-89,89),zoom:num(q,'zoom',1,.48,38),
   split:num(q,'wipe',50,0,100),sun:Math.round(num(q,'light',0,0,2)),move:q.get('pan')==='1',
   cut,level:num(q,'level',d,a,b),flip:q.get('reverse')==='1',band:Number(choose(q.get('band'),['0','5','20','60','150'],'0')),
   photo:vector(q,'crop',[.5,.5],[0,0],[1,1]),scale:num(q,'scale',1,1,24),
   sample:indexAt(sample)>=0?sample:region.code,
   codes,launch:codes.length===2&&q.get('ruler')==='1'}
}
export function eastLink(s,points=[],launch=false){
 const q=new URLSearchParams({page:s.page,view:s.key})
 const flag=(k,yes)=>{if(yes)q.set(k,'1')}
 const put=(k,x,d)=>{if(x!==d)q.set(k,typeof x==='number'?n(x):x)}
 put('area',s.j,0)
 const region=regions[s.j]
 put('sample',s.sample,region.code)
 put('mode',s.mode,'model');put('points',s.points,'split')
 put('layer',s.layer,'both');put('render',s.render,'surface')
 put('read',s.read,'surface');put('style',s.style,'stone')
 flag('edges',s.edges)
 if(!s.backdrop)q.set('back','0')
 put('az',s.az,90);put('tilt',s.tilt,0);put('zoom',s.zoom,1)
 if(separation(s.center,region.center)>1e-6)q.set('center',s.center.map(n).join(','))
 put('scale',s.scale,1)
 if(s.photo.some(v=>v!==.5))q.set('crop',s.photo.map(n).join(','))
 put('light',s.sun,0);put('wipe',s.split,50);flag('pan',s.move)
 if(s.cut!=='none'){
    q.set('cut',s.cut)
    put('level',s.level,cuts[s.cut][2]);flag('reverse',s.flip)
    put('band',s.band,0)
 }
 if(points.length)q.set('pick',points.map(p=>p.code).join('~'))
 flag('ruler',launch&&points.length===2)
 return '#east-study?'+q
}
export function atlasLink(points){
 if(!points.length||!points.every(p=>p.kind==='high'))return ''
 const [a,b=a]=points.map(p=>p.xyz)
 const center=world(sum(a,b).map(x=>x*.5))
 const q=new URLSearchParams({mode:'cloud',plate:'face',active:'eastface',study:'eastface',full:1,
   colour:'natural',yaw:90,tilt:0,focus:center.map(n).join(','),span:n(Math.max(.33,separation(a,b)*1.75)),
   measure:points.map(p=>p.atlas).join('|')})
 return '#atlas?'+q
}
export function record(s,points,comparison){
 const view=views[s.key],region=regions[s.j]
 return {title:'Church of the Holy Sepulchre · Eastern face of the Edicule',
   link:eastLink(s,points),method:points.map(p=>labels[p.kind]).join(' / '),
   notice:'Shared photographs, scale and calibration. Model and photo estimates differ. No site tolerance is implied.',
   units:'metres, church axes east, up, south. Local axes have the same orientation and use the origin below.',
   origin:spec.origin,page:s.page,camera:view,eye:view.camera.eye,near:.043,
   render:s.page==='photos'&&s.layer!=='photo'?s.render:null,
   measurement:span(points),points:points.map(asMark),window:region,
   sourceViews:ids.map(id=>views[id]),
   ...(comparison?{crossCheck:{...comparison,origin:spec.origin,coordinates:'Local. Nearest is on the Edicule mesh. Ray uses the reference camera, not necessarily the displayed photograph.'}}:{}),
   glossary:'Distances and the high-to-low gap are in metres. Signed is model minus fine sample along the east axis in mm. A miss is null. Window shared is in pixels at 1280 px width. Window model, signed and gap are in mm. Arrays list the 25th, 50th, 75th and 95th percentiles and maximum. Track error is in original pixels. Cell spacing and jump are local estimates. Triangle and grid IDs start at zero.'}
}
export function tourPair(state,points,comparison){
 if(points.length!==2||separation(points[0].xyz,points[1].xyz)<.0005)return null
 const data=record(state,points,comparison)
 return {east:true,points:data.points,eye:data.eye,data,state:{...state,codes:points.map(p=>p.code),launch:false}}
}
