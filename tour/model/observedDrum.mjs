// Optional reconstruction of the inner drum, calibrated in atlas/drum.
// Keep these as separate packets. Version 5.1 and its measurements remain usable.
import {PI,sin,cos,mix,rand,tau,group,grid,keepGrid,tint,profile,disk,mat,
        zone,tag,withSeed,box,cyl,rod,uv} from './geom.mjs'

export const profileData={
  bays:20,face:10.51,depth:.146,inner:.793,outer:1.172,offset:.178,
  stem:19.16,floor:16.108,top:21.19,gate:17,
  lintel:{depth:.66,width:.96,drop:1.16},rail:{depth:.067,drop:2.74}
}
const {bays,face,depth,inner,outer,offset,stem,floor,top,gate,lintel,rail}=profileData
const pitch=tau/bays, step=face*pitch, tooth=9, segments=36
const rise=w=>Math.sqrt(w*(w+2*offset)),apex=stem+rise(inner)
const xyz=(x,y,d=0)=>[(face+d)*sin(x/face),y,(face+d)*cos(x/face)]
const normal=x=>[-sin(x/face),0,-cos(x/face)]
const tangent=(x,f=1)=>[f*cos(x/face),0,-f*sin(x/face)]
const reveal=.027
const course='drumCourse',ring='drumRing',shade='drumShade'
export const indices=['keyed','dressed']

// One half of a two-centred arch. Each half has a vertical tangent at
// the spring and meets its partner at the crown with a change of normal.
export function stone(w,t){
 const side=t<.5?-1:1,a=(1-Math.abs(2*t-1))*Math.acos(offset/(offset+w))
 const c=cos(a),s=sin(a),x=side*((w+offset)*c-offset)
 return {x,y:stem+(w+offset)*s,n:[-side*c*cos(x/face),-s,side*c*sin(x/face)]}
}
function faceWall(i){
 // Keep the arc boundary common to both detail levels.
 const base=i*step
 const wall=(a,b,y0,y1,n,m)=>keepGrid(5,3,()=>grid(course,n,m,(s,t)=>{
    const x=mix(a,b,s),y=mix(y0,y1,t)
    return [xyz(x,y),normal(x),base+x,y]
 },true))
 for(let f of [-1,1]){
   const a=f===1?inner:-outer,b=f===1?outer:-inner
   wall(a,b,floor,stem,3,11)
 }
 wall(outer,step-outer,floor,stem,7,11)
 wall(outer,step-outer,stem,top,7,8)
 keepGrid(segments,3,()=>grid(course,segments,8,(u,v)=>{
   const {x,y}=stone(outer,u),h=mix(y,top,v)
   return [xyz(x,h),normal(x),base+x,h]
 },true))
}
function ringStone(i){
 // Each stone has a small setback from the wall. The joints and their
 // variations are interpretive.
 const n=2*tooth
 let previous
 for(let j=0;j<n;j++){
   const d=reveal+Math.round(rand(-4,5))*.001,a=j/n,b=(j+1)/n
   const pos=(u,t,z)=>{
     const {x,y}=stone(mix(inner,outer,t),u)
     return [xyz(x,y,z),normal(x)]
   }
   tint(rand(.945,1.055),()=>uv(.317*i+.127*j,.533*j,()=>{
     keepGrid(2,1,()=>grid(ring,2,3,(s,t)=>{
       const u=mix(a,b,s),p=pos(u,t,d)
       return [...p,s*.212,t*.378]
     },true))
   }))
   for(let w of [inner,outer]){
     keepGrid(2,1,()=>grid(ring,2,1,(s,t)=>{
       const {x,y,n}=stone(w,mix(a,b,s))
       const z=w===outer?mix(0,d,t):mix(d,reveal+.011,t)
       return [xyz(x,y,z),w===outer?n.map(v=>-v):n,s*.2,z]
     },w===outer))
   }
   // The narrow return bridges two neighbouring stones at each joint.
   // The same samples as the ring faces keep the stone joint closed.
   if(j&&Math.abs(d-previous)>.0005){
     const l=stone(inner,a),h=stone(outer,a)
     const dx=h.x-l.x,dy=h.y-l.y,L=Math.hypot(dx,dy)
     const n=[dy/L*cos(l.x/face),-dx/L,-dy/L*sin(l.x/face)]
     keepGrid(1,1,()=>grid(shade,1,3,(s,t)=>{
       const p=pos(a,t,mix(previous,d,s))
       return [p[0],d>previous?n:n.map(v=>-v),s*Math.abs(d-previous),t*L]
     },true))
   }
   previous=d
 }
}
function sides(isGate){
 const rear=isGate?lintel.depth:depth
 for(let f of [-1,1]){
   const x=inner*f
   keepGrid(1,5,()=>grid('drumJamb',isGate?5:2,13,(u,t)=>{
      const y=mix(floor-.006,stem,t),z=mix(0,rear,u)
      return [xyz(x,y,z),tangent(x,-f),z,y]
   },f<0))
 }
 for(let side=0;side<2;side++){
   keepGrid(segments/2,1,()=>grid('drumJamb',segments/2,isGate?5:2,(t,u)=>{
     const a=(side+t)*.5,z=mix(reveal+.011,rear,u)
     const {x,y,n}=stone(inner,a)
     if(t===1&&side===0)n[0]*=-1
     return [xyz(x,y,z),n,a*PI*inner,z]
   }))
 }
 // Close the two exposed ledges at the feet of the arch ring.
 for(let f of [-1,1]){
   keepGrid(1,1,()=>grid(ring,3,1,(u,t)=>{
      const x=f*mix(inner,outer,u)
      return [xyz(x,stem,(reveal+.011)*t),[0,1,0],x,reveal*t]
   },f>0))
 }
}
function back(i,gate){
 const rear=gate?lintel.depth:depth, base=step*i, m=gate?shade:course
 const top=gate?apex-lintel.drop:floor
 const point=(x,y)=>[xyz(x,y,rear),normal(x),base+x,y]
 keepGrid(segments,4,()=>grid(m,segments,gate?2:10,(s,t)=>{
    const {x}=stone(inner,s),y=mix(top,stem,t)
    return point(x,y)
 },true))
 // Runs of arches are capped by a fan mesh. End sections at the two
 // springs taper to a point. Omit collapsed faces when encoding.
 keepGrid(segments,2,()=>grid(m,segments,5,(s,t)=>{
   const {x,y}=stone(inner,s)
   return point(x,mix(stem,y,t))
 },true))
}
function door(){
 const Y=apex-lintel.drop,X=lintel.width*.5,Z=face+lintel.depth
 const bottom=16.165
 // The lintel is behind the arch. Leave a stepped return before the
 // recessed metal door. No interior space is implied beyond its back.
 for(let f of [-1,1]){
   const x=f*(inner+X+.051)*.5
   box(shade,x,(Y+floor)*.5,Z+.06,inner+.084-X,Y-floor,.20,'FK',.26)
   const a=f===1?X:-inner,b=f===1?inner:-X
   keepGrid(2,3,()=>grid(shade,4,10,(u,t)=>{
      const s=mix(a,b,u),y=mix(floor,Y,t)
      return [xyz(s,y,lintel.depth),normal(s),s,y]
   },true))
   box('drumSurround',f*(X+.077),(Y+bottom)*.5,Z-.032,.156,Y-bottom,.162,'F',.244)
   box('blackiron',f*(X-.018),(Y+floor)/2,Z+.045,.044,Y-floor,.135,'F')
 }
 box('drumSurround',0,Y+.083,Z-.029,1.285,.166,.163,'F',.234)
 box('drumSurround',0,Y+.184,Z-.018,1.381,.054,.181,'F')
 box('night',0,(Y+floor)/2,Z+.158,1.08,Y-floor+.04,.117,'F',.31)
 box('drumDoor',0,(Y+bottom)*.5,Z+.081,2*X-.033,Y-bottom,.061,'F',.24)
 const head=Y-.466
 box('night',0,Y-.239,Z+.043,2*X-.068,.423,.039,'F')
 for(let f of [-1,1]){
   const x=f*(X-.043)*.5
   box('drumDoor',x,(bottom+head)*.5,Z+.04,X-.086,head-bottom-.02,.032,'F',.26)
   for(let edge of [-1,1])box('hatch',x+edge*.18,(bottom+head)*.5,Z+.013,.041,head-bottom,.023,'F')
   for(let y of [bottom+.175,bottom+1.043,head-.12])box('hatch',x,y,Z+.013,.365,.065,.024,'F')
 }
 box('blackiron',0,head,Z+.03,2*X,.04,.04)
 box('hatch',0,(head+bottom)*.5,Z+.015,.034,head-bottom,.031)
 // A hint of wear on the threshold and only the rail visible in the views.
 box('drumSurround',0,bottom-.047,face+.42,1.68,.094,.849,'B',.18)
 const level=apex-rail.drop
 for(let i=0;i<=8;i++){
   const x=mix(-inner+.053,inner-.053,i/8),r=i%4?.012:.022
   const p=xyz(x,bottom-.02,rail.depth)
   keepGrid(5,1,()=>cyl('blackiron',p[0],p[1],p[2],r,level-bottom+.02,10,''))
   if(i%4===0)cyl('iron',p[0],bottom,p[2],.039,.079,12)
 }
 for(let [y,r] of [[level,.026],[level-.127,.018],[bottom+.107,.014]]){
   for(let j=0;j<8;j++){
     const a=xyz(mix(-inner,inner,j/8),y,rail.depth)
     const b=xyz(mix(-inner,inner,(j+1)/8),y,rail.depth)
     keepGrid(5,1,()=>rod('blackiron',a,b,r,10))
   }
 }
}
export function makeInnerDrum(){
 // 13 repeats of the Jerusalem stone texture, meeting across the seam.
 mat(course,0xd1cfc9,'jerusalemStone',step*bays/13,{matte:.62,variation:.86})
 mat(ring,0xd6d1c9,'wash',2.27,{matte:.59})
 mat('drumJamb',0xb9ad9e,'wash',2.44,{matte:.69})
 mat(shade,0x94877a,'wash',2.16,{matte:.69})
 mat('drumSurround',0xcbc5bb,'wash',1.8,{matte:.68})
 mat('drumDoor',0x4d514f,'metal',.78,{metal:.18,variation:1.26})
 zone('rotunda',()=>tag('roof',()=>withSeed(137,()=>{
   for(let i=0;i<bays;i++)group(0,0,0,pitch*i,()=>{
     faceWall(i)
     ringStone(i)
     sides(i===gate)
     back(i,i===gate)
     if(i===gate)door()
   })
   // Same profiles as drum() in anastasis.mjs. Check against the raw scene.
   profile('dressed',0,0,0,[[15.481,10.511],[15.49,10.217],[15.562,9.99],[15.93,9.99],[16.11,10.113],[16.137,10.113],[16.168,10.522]],160,0,tau,true)
   profile('dressed',0,0,0,[[21.138,10.53],[21.169,10.335],[21.267,10.335],[21.329,10.171],[21.517,10.158],[21.62,10.251],[21.695,10.251],[21.709,10.135],[21.806,10.135],[21.882,10.202],[21.886,10.782]],160,0,tau,true)
   disk('dressed',0,15.48,0,11.852,120,false,10.43)
 })))
}
