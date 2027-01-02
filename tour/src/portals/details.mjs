import report from '../../bake/portals/triangulated.json' with {type:'json'}
import register from '../../bake/portals/details.json' with {type:'json'}
import anchors from '../../bake/portals/anchors.json' with {type:'json'}
import {separation} from '../surveyRoom/geometry.mjs'
import {parseFace} from './fabric.mjs'
import {active,base,compareKeys,dimensions,overlay,wall} from './wall.mjs'

export {report,register,anchors}
export const subjects={west:'Open doorway',east:'Sealed doorway',ladder:'The ladder'}
export const spots=key=>Object.keys(register.groups[key])
export const menu=s=>active(s)?compareKeys:spots(s.subject)
export const fieldNames={observation:'Photo marks',fit:'Photo fit',model:'3D model'}
export const captions={west:'The visible opening',east:'The sealed opening',ladder:'Rungs and rails'}
export const slices=Object.entries(register.groups).flatMap(([subject,images])=>
 Object.entries(images).map(([camera,image])=>({subject,camera,...image})))
export function splitDetails(bytes){
 if(bytes.byteLength!==register.total)throw Error('Incomplete detail photographs')
 let offset=0
 const parts=new Map()
 for(const im of slices){
   const end=offset+im.bytes
   const b=bytes.subarray(offset,end)
   if(String.fromCharCode(...b.subarray(0,4))!=='RIFF'||String.fromCharCode(...b.subarray(8,12))!=='WEBP')
     throw Error('Invalid detail photograph')
   parts.set(im.subject+'-'+im.camera,b)
   offset=end
 }
 if(offset!==bytes.length)throw Error('Wrong number of detail photographs')
 return parts
}
const capNames=['Open door · left','Open door · right','Sealed door · left','Sealed door · right']
const sideName=j=>'Rung '+(1+(j>>1))+' · '+(j%2?'east':'west')
export const fits={}
for(const [key,name]of [['c','capitals'],['l','ladder']]){
 const d=report[name]
 d.points.forEach((xyz,i)=>{
   const code='f'+key+i
   const errors=Object.values(d.images).map(t=>t.errors[i])
   const omitted=Object.values(d.images).map(t=>t.delta[i])
   fits[code]={xyz,kind:'fit',code,name:key==='c'?capNames[i]:sideName(i),
     landmark:key+i,observations:errors.length,worstPx:Math.max(...errors),worstOmissionMm:Math.max(...omitted)}
 })
}
export function landmark(k){
 if(Object.hasOwn(fits,k))return fits[k]
 if(!Object.hasOwn(anchors,k))return
 const {xyz,code,material,part}=anchors[k]
 const {id,a,b}=parseFace(code)
 return {kind:'model',ordinal:id,weights:[a,b],code,xyz,material,part,pillar:0}
}
const names=Object.fromEntries(Object.values(anchors).map(({code,title})=>[code,title]))
export const nameOf=code=>names[code]
export function shot(s){
 const {subject,detail}=s
 const photo=register.cameras[detail],group=register.groups[subject]
 const record=group[detail],ladder=subject==='ladder'
 const data=ladder?report.ladder:report.capitals
 const list=menu(s)
 const stats=data.images[detail]||data.otherDates[detail]
 const fit=!!data.images[detail],prefix=ladder?'l':'c'
 const offset=subject==='east'?2:0
 const index=list.indexOf(detail)
 const [x,y,w,h]=record.crop
 const values=record.observation.map((pixel,i)=>{
   const j=offset+i,code=prefix+j
   const observation=[pixel[0]-x,pixel[1]-y]
   return {i,j,observation,model:[record.model[i][0]-x,record.model[i][1]-y],
     fit:[record.fit[i][0]-x,record.fit[i][1]-y],
     error:stats.errors[j],omitted:stats.delta?.[j]??null,
     name:ladder?sideName(i):capNames[j],point:landmark('f'+code),stone:landmark(code)}
 })
 const view={photo,record,data,ladder,index,values,list,fit,w,h,stats}
 if(active(s)){
   const grid=overlay(detail)
   const baseline=overlay(base)
   const [w,h]=dimensions
   Object.assign(view,{w,h,reference:register.cameras[base],comparison:wall.views[detail],
      baseline,values:values.map((p,i)=>({...p,...grid[i]}))})
 }
 return view
}
export function matchedPair(s,kind='fit'){
 const ladder=s.subject==='ladder',east=s.subject==='east'
 const pair=ladder?(s.rung===5?[0,8]:s.rung===6?[1,9]:[2*s.rung,2*s.rung+1]):east?[2,3]:[0,1]
 if(kind==='jamb')return (east?[1,3]:[0,2]).map(i=>landmark('j'+i))
 return pair.map(i=>landmark((kind==='fit'?'f':'')+(ladder?'l':'c')+i))
}
export function comparisons(s){
 const result=[]
 const {ladder,data,fit,stats,photo}=shot(s)
 const parts=matchedPair(s)
 const model=matchedPair(s,'model')
 const width=pair=>separation(...pair.map(p=>p.xyz))
 const offset=ladder?s.rung:s.subject==='east'?1:0
 const omission=offset>4?null:[data.minimum[offset],data.maximum[offset]]
 result.push({which:'fit',name:ladder?'Fit · March 2014':'Fit · 13 views',value:width(parts)},
   {which:'model',name:ladder?'Model at rungs':'Model at capitals',value:width(model)})
 if(!ladder){
   const jamb=matchedPair(s,'jamb')
   result.push({which:'jamb',name:'Model at jambs',value:width(jamb)})
 }
 return {result,omission,fit,stats,photo}
}
const pairCode=points=>points.map(p=>p.code).sort().join('~')
const pairs=new Map()
for(const subject of Object.keys(subjects)){
 const ladder=subject==='ladder'
 for(let rung=0;rung<(ladder?7:1);rung++){
   for(const kind of ladder?['fit','model']:['fit','model','jamb']){
     const code=pairCode(matchedPair({subject,rung},kind))
     pairs.set(code,{subject,rung,kind})
   }
 }
}
// Elevation controls, nominal door openings and ladder feet are related
// to, but distinct from, the corners that can be read in photographs.
for(const [subject,...codes]of [
 ['west','a0~a10','c0~c1'],['east','a1~a11','c2~c3'],['ladder','a26~a27']]){
 for(const code of codes)pairs.set(code,{subject,rung:2,kind:'related'})
}
export const comparisonFor=points=>points.length===2?pairs.get(pairCode(points)):null
export const selectedGroup=s=>comparisonFor(s.points)?.kind
