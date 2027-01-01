import {analysis as data,guides,plus,mul,minus,unit,dot,hypot,cos,sin,tau,dist,photoUV,toChurch} from './casting.mjs'
import {themes,labelOf,plane} from './relief.mjs'
import {initialCentre,sourceLens} from './metal.mjs'
import credit from '../../bake/elevation/sources.json' with {type:'json'}

export {data,sourceLens,labelOf}
export const source=credit.fac43
export const ids=themes.flatMap(([lo,hi])=>Array.from({length:hi-lo+1},(_,j)=>lo+j))
export const order=[0,20,21,7,4,2,1,31,43,55,53,59,13]
export const rows=data.frames
export const span=dist(rows[0].xyz,rows[12].xyz)
export const names=['Paintings','Metalwork','Fitted centres','2018 view']
export const bound=(x,a,b)=>Math.max(a,Math.min(x,b))
export function circle(row,original=false){
 const axes=original?(row.id===7?[.073,.09]:[.058,.074]):row.axes
 const {p}=plane(original?{...row,angle:row.nominal,xyz:row.original}:row)
 return Array.from({length:81},(_,i)=>p(axes[0]*cos(i*tau/80),axes[1]*sin(i*tau/80)))
}
export function subject(id){
 if(id===0)return {id,name:'Whole arch',center:initialCentre,k:1,info:'Photographic estimate'}
 let center,k,info
 if(id<=13){
    center=rows[id-1].xyz;k=id===7?4.18:4.9;info='Fitted to photographs'
 }else if(id===20){
    center=guides.arch[5];k=3.8;info='Interpretation'
 }else if(id===21){
    center=guides.pelmet[3];k=1.94;info='Interpretation'
 }else if(id>=51){
    const p=guides.metal[id-51]
    center=plus(p,[0,.117,0]);k=1.86;info='July 2018 arrangement'
 }else if(id>=41){
    center=guides.candles[id-41];k=5.65;info='July 2018 arrangement'
 }else{
    center=plus(guides.glass[id-31],[0,-.048,0]);k=4.5;info='July 2018 arrangement'
 }
 return {id,name:labelOf(id),center,k,info}
}
export const mm=value=>Math.round(value*1000)+' mm'
const number=(q,a,b,d)=>q!==null&&q!==''&&Number.isFinite(+q)?bound(+q,a,b):d
const n=v=>+v.toFixed(6)
export const reset=()=>({turn:-9,tilt:4,center:initialCentre,zoom:1,lamp:-48,
   mode:'colour',split:48,select:0,isolate:false,pins:false,photo:[.5,.5],scale:1})
export const flat=s=>s.mode==='compare'||s.mode==='source'
export function parseMetal(q){
 const s=reset()
 if(ids.includes(+q.get('part')))s.select=+q.get('part')
 const mode=q.get('finish')
 if(['colour','plaster','compare','source'].includes(mode))s.mode=mode
 s.isolate=s.mode!=='source'&&!!s.select&&q.get('solo')==='1'
 s.pins=q.get('marks')==='1'
 const arr=(key,a,b,d)=>{
   const str=q.get(key),v=str?.split(',')
   return v?.length===d.length&&v.every(x=>x!==''&&Number.isFinite(+x))?v.map((x,i)=>bound(+x,a[i],b[i])):d
 }
 const focus=subject(s.select)
 const [u,v]=photoUV(focus.center)
 s.turn=number(q.get('az'),-180,180,s.turn)
 s.tilt=number(q.get('tilt'),-83,83,s.tilt)
 s.lamp=number(q.get('lamp'),-156,156,s.lamp)
 s.split=Math.round(number(q.get('wipe'),0,100,s.split))
 s.center=arr('target',[-2,1.4,-1],[2,4.2,1.5],focus.center)
 s.zoom=number(q.get('zoom'),.68,18,focus.k)
 s.photo=arr('uv',[0,0],[1,1],s.select?[u,v]:[.5,.5])
 s.scale=number(q.get('scale'),1,18,focus.k)
 return s
}
export function encodeMetal(s){
 const q=new URLSearchParams({page:'metal',finish:s.mode})
 if(s.select)q.set('part',s.select)
 if(s.isolate)q.set('solo',1)
 if(s.pins)q.set('marks',1)
 if(s.lamp!==-48)q.set('lamp',n(s.lamp))
 if(s.split!==48)q.set('wipe',n(s.split))
 const {center,k}=subject(s.select)
 if(s.turn!==-9)q.set('az',n(s.turn))
 if(s.tilt!==4)q.set('tilt',n(s.tilt))
 if(dist(center,s.center)>1e-6)q.set('target',s.center.map(n).join(','))
 if(s.zoom!==k)q.set('zoom',n(s.zoom))
 const [u,v]=s.select?photoUV(center):[.5,.5]
 if(hypot(u-s.photo[0],v-s.photo[1])>1e-6)q.set('uv',s.photo.map(n).join(','))
 if(s.scale!==k)q.set('scale',n(s.scale))
 return q
}
export function evidence(s){
 const item=subject(s.select)
 const row=s.select>0&&s.select<=13?rows[s.select-1]:null
 return {title:'Church of the Holy Sepulchre · Edicule metalwork',subject:item.name,view:s,
   units:'metres. Coordinates of the study run north, up and east. Church coordinates run east, up and south.',
   churchOrigin:toChurch([0,0,0]),firstToLast:span,fit:data.summary,
   note:'Shared calibration and assumed scale. Medallion depth is weakly constrained. Hardware and ornament are interpretations. Reflectance and mounting are illustrative.',
   definitions:'Residual is the distance to the template observation in native source pixels. Excluded removes observations by one photographer at a time, keeping camera calibrations and source template. The three summary values are the median, 95th percentile and maximum. Lamp depths are estimates.',
   period:'2017–2019 photographs for the ellipse centres. Lamp layout after fac43, 9 July 2018.',
   photo:{...source,crop:guides.crop,changes:'Crop and texture projection'},
   cameras:data.views,frames:row?[row]:data.frames,selectedChurchPoint:row?toChurch(row.xyz):null}
}
