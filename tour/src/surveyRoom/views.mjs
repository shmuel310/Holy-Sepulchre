import {release,clamp,separation,absolute,subtract,methods} from './geometry.mjs'
import {readToken,tokenOf} from './renderer.mjs'
import {bandLevel} from './profile.mjs'

const main='saint-helena'
export const presets={
 room:{title:'The four supports',stop:main,center:[1,1.55,0],az:-56,tilt:32,span:17.1,breadth:24.3,
   axis:2,level:4.16,caption:'The four shafts frame the floor mosaic. The eastern pair stand beyond the screen, which hides the lower stonework in many views.'},
 front:{title:'Looking east',stop:main,center:[.5,6.16,0],az:-90,tilt:0,span:14.94,breadth:15.8,
   axis:1,level:-4.55,side:-1,caption:'From the foot of the long stair the three eastern arches line up behind the columns. Raise the cut to follow the structure of the dome.'},
 plan:{title:'Floor plan',stop:'floor-mosaic',center:[1.46,1.41,-.07],az:0,tilt:90,span:14.94,breadth:19.21,
   axis:2,level:1.41,caption:'North is up. The mosaic fills the centre of the room. The steps to the east lead to higher paving at the altar.'},
 ceiling:{title:'Vaults from below',stop:'helena-dome',center:[.1,5,0],az:-90,tilt:-90,span:13.99,breadth:15.74,
   axis:2,level:4.21,side:-1,caption:'Follow the pointed arches up to the drum. The painted dome appears in the photographic cloud. Mobile LiDAR misses much of the high vault.'},
 section:{title:'Across the dome',stop:'helena-dome',center:[1.01,6.17,0],az:0,tilt:0,span:14.74,breadth:19.56,
   axis:3,level:.028,caption:'A northward view cuts across the centre of the dome. The stair arrives at the left. The altar is on the right.'},
 north:{title:'Northern capitals',stop:'north-altar',center:[0,3.41,-2.84],az:0,tilt:-4,span:4.83,breadth:8.83,
   axis:3,level:-1.9,caption:'The leaves and the mouldings above the two northern shafts follow photographs and interpreted profiles. Their carving is approximate.'},
 stairs:{title:'Long stair',stop:'incised-crosses',center:[-12.83,2.64,.856],az:0,tilt:0,span:7.63,breadth:16.06,
   axis:3,level:.856,region:'all',caption:'Count the 28 steps down into St Helena. Two longer treads interrupt the rhythm. The mobile scan records overlapping edges on parts of the stair.'},
 flight:{title:'Lower stair',stop:'grotto-stair',center:[4.88,-.76,4.51],az:0,tilt:0,span:6.82,breadth:12.1,
   axis:3,level:4.512,region:'all',caption:'A second flight of 22 reconstructed steps descends from the chapel. The changing vault above the stair follows the turn towards the grotto.'},
 grotto:{title:'Chapel of the Finding',stop:'finding-of-the-cross',center:[13,.44,2.99],az:0,tilt:0,span:8.04,breadth:13.45,
   axis:3,level:2.991,region:'cross',caption:'The photographic cloud continues farther into the grotto than the mobile scan. The rough rock is simplified in the model.'},
 descent:{title:'The entire descent',stop:main,center:[-1.34,4.36,.09],az:0,tilt:0,span:18.89,breadth:43.26,
   axis:3,level:3.08,region:'all',caption:'Follow the levels from the main church on the left to the underground spaces on the right. Heights use the paving in St Helena as zero.'}
}
export const supportIds=['nw','sw','ne','se']
export const supports=['Northwest','Southwest','Northeast','Southeast']
export const locations=['shaft','capital','foot']
export const layers={model:'Model',ivory:'Relief',stereo:'Photogrammetry',lidar:'iPad LiDAR'}
export const media=['model','stereo','lidar','compare']
export const sections=['No cut','East / west','Height','North / south']
export const digest=items=>items.map(tokenOf).join('~')
export const wrapped=a=>((a+180)%360+360)%360-180
export const mm=v=>Math.round(v*1000)
export const metric=v=>Math.abs(v)<1?mm(v)+' mm':v.toFixed(3)+' m'
export function preset(k='room',detail='shaft'){
 const i=supportIds.indexOf(k)
 if(i<0)return presets[k]||presets.room
 const [x,z,,,top]=release.columns[i]
 const j=Math.max(0,locations.indexOf(detail))
 return {title:supports[i]+' column',stop:i%2?'floor-mosaic':'north-altar',
   center:[x,[1.95,top-.45,.39][j],z],az:i%2? -126:-47,tilt:[5,-10,10][j],span:[4.28,1.38,1.2][j],breadth:[1.52,1.54,1.48][j],
   axis:0,level:0,pillar:i+1,caption:[
   'Turn the column to follow its changing profile. The model isolates this support by face ID. Scan points include the surrounding floor and nearby objects.',
   'The shape and depth of the curling leaves come from interpreted details. Compare the scan coverage before measuring individual carvings.',
   i>1?'The sanctuary screen obscures part of this base. Its reconstructed profile is approximate.':'The base spreads below the shaft. Points on adjacent paving and fittings are left visible.'
   ][j]}
}
export function resetCamera(state){
 const {center,az,tilt,axis,level,region='chapel',side=1,pillar=0}=preset(state.place,state.detail)
 return Object.assign(state,{center:[...center],az,tilt,region,pillar,axis,level,side,slab:0,zoom:1,frameSpan:0,crop:null})
}
export function viewOf(state,width,height){
 const {span,breadth}=preset(state.place,state.detail)
 const v=(state.frameSpan||Math.max(span/height,breadth/width)*Math.min(width,height))/state.zoom
 const {center,az,tilt,axis,level,side,slab,pillar,region,mark,light}=state
 return {center:[...center],az,tilt,axis,level,side,slab,pillar,region,mark,light,span:v,crop:state.crop}
}
export function visibleLayers(s){
 const mesh=s.ivory?'ivory':'model'
 if(s.mode==='compare'){
   const list=[s.both?(s.source==='lidar'?'stereo':'lidar'):mesh,s.source]
   return s.reverse?list.reverse():list
 }
 return [s.mode==='model'?mesh:s.mode]
}
export function limits(s){
 if(s.pillar){
   const [x,z]=release.columns[s.pillar-1]
   return [[0,0],[x-.75,x+.75],[-.2,4.13],[z-.75,z+.75]][s.axis]
 }
 return [[0,0],[-21.51,19.5],[-3.75,13.32],[-8.2,12.3]][s.axis]
}
function valid(source,k,allowed,fallback){
 const str=source.get(k)
 return allowed.includes(str)?str:fallback
}
const value=(params,k,low,high,defaultValue)=>{
 const v=params.get(k)
 return /^-?\d{1,8}(\.\d{1,8})?$/.test(v)?clamp(Number(v),low,high):defaultValue
}
export function roomRequest(args=new URLSearchParams()){
 const name=valid(args,'at',[...Object.keys(presets),...supportIds],'room')
 const mode=valid(args,'layer',media,'model')
 const source=methods.includes(mode)?mode:valid(args,'scan',methods,'stereo')
 const page=valid(args,'page',['space','section'],'space')
 const s=resetCamera({place:name,page,mode,source,
   detail:valid(args,'detail',locations,'shaft'),
   column:Math.max(0,supportIds.indexOf(valid(args,'column',supportIds,name))),
   mm:bandLevel(value(args,'mm',810,2380,1400)),full:args.get('all')==='1',
   split:value(args,'split',.04,.96,.59),both:args.get('both')==='1',
   reverse:args.get('swap')==='1',mark:args.get('trace')==='1',ivory:args.get('tone')==='relief',
   light:Math.round(value(args,'sun',0,2,0)),paint:args.get('distance')==='1',
   density:value(args,'dot',.4,2.6,1),pan:args.get('move')==='pan',
   beam:args.get('beam')==='ns'?'ns':'ew',launch:args.get('open')==='1',
   pending:(args.get('pick')||'').split('~').filter(v=>readToken(v)).slice(0,2)})
 s.frame=args.get('frame')==='1'
 if(args.has('crop')){
   const a=args.get('crop').split(',').map(Number)
   if(a.length===6&&a.every(n=>Number.isFinite(n)&&Math.abs(n)<=35)&&a.slice(0,3).every((v,j)=>v+.01<a[j+3])&&!s.pillar)s.crop=a
 }
 s.frameSpan=value(args,'framed',.12,80,0)
 s.az=value(args,'az',-180,180,s.az)
 s.tilt=value(args,'tilt',-90,90,s.tilt)
 s.zoom=value(args,'zoom',.36,65,s.zoom)
 s.axis=Math.round(value(args,'cut',0,3,s.axis))
 s.side=valid(args,'keep',['+','-'],s.side===1?'-':'+')==='-'?1:-1
 s.level=value(args,'level',...limits(s),s.level)
 s.slab=value(args,'band',0,.86,0)
 s.center=['x','y','z'].map((key,i)=>value(args,key,-32,32,s.center[i]))
 return s
}
const short=n=>Number(n.toFixed(6))
export function roomLink(s,marks=[],open=false){
 const pairs={at:s.place,layer:s.mode,scan:s.source}
 if(s.page==='section'||s.column||s.pillar||s.mm!==1400||s.beam==='ns'){
   pairs.page=s.page;pairs.column=supportIds[s.column];pairs.mm=s.mm;pairs.beam=s.beam
 }
 const initial=resetCamera({place:s.place,detail:s.detail})
 const set=(k,v,on)=>{if(on)pairs[k]=v}
 for(const [k,v] of Object.entries({all:s.full,trace:s.mark,distance:s.paint,both:s.both,swap:s.reverse,open}))set(k,1,v)
 set('detail',s.detail,s.detail!=='shaft')
 set('move','pan',s.pan)
 set('tone','relief',s.ivory)
 set('framed',short(s.frameSpan),s.frameSpan)
 if(s.crop)pairs.crop=s.crop.map(short).join(',')
 set('split',short(s.split),s.mode==='compare'&&s.split!==.59)
 set('dot',short(s.density),s.density!==1)
 set('sun',s.light,s.light)
 set('keep',s.side===1?'-':'+',initial.side!==s.side)
 for(const k of ['az','tilt','zoom','axis','level','slab']){
   set(({axis:'cut',slab:'band'})[k]||k,short(s[k]),s[k]!==initial[k])
 }
 s.center.forEach((v,i)=>set('xyz'[i],short(v),v!==initial.center[i]))
 if(marks.length)pairs.pick=digest(marks)
 return '#st-helena?'+new URLSearchParams(pairs)
}
export function spanOf(points){
 if(points.length!==2)return
 const [a,b]=points.map(p=>p.xyz)
 const diff=subtract(b,a)
 return {metres:separation(a,b),east:diff[0],up:diff[1],south:diff[2],horizontal:Math.hypot(diff[0],diff[2])}
}
export const attribution='Moshe Caine, Saint Helena Chapel Jerusalem - Lidar iPad (2021) and Saint Helena Chapel - Photogrammetry Point cloud (2022), CC BY 4.0. The scans were registered to the chapel floor and column positions, resampled in colour and rounded to millimetres. The photographic cloud was enlarged by about 2.7%.'
export const sources={stereo:'https://doi.org/10.5281/zenodo.10308131',lidar:'https://doi.org/10.5281/zenodo.10368580'}
export function reading(s,marks){
 const keys=[...new Set(marks.map(p=>p.kind))]
 const type=keys.length>1?'Mixed sources':layers[keys[0]]||'No reading'
 return {study:'Church of the Holy Sepulchre · St Helena',method:type,
   link:roomLink(s,marks),units:'m unless indicated',originMetres:release.origin,axes:'east, up, south',
   note:'Straight distance between registered positions. Observation spacing, scale, registration and reconstruction all affect the result. No survey tolerance is implied.',
   attribution,licence:'https://creativecommons.org/licenses/by/4.0/',sources,
   ids:'Model faces start at 1 in the released chapel groups. Cloud ordinals start at 0 in preview then remainder order. Model weights are barycentric millionths on vertices 2 and 3.',
   points:marks.map(p=>({...p,key:tokenOf(p),church:absolute(p.xyz)})),span:spanOf(marks)}
}
