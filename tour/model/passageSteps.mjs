import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {low,high,entranceX,entranceZ,exitX,exitZ,exitSlope,exitLevel,stairZ,stairWidth,turnX,turnWidth,footX,lastX,rises,rise,tread,footY,treadX} from './passageFrame.mjs'
import {fabric,smooth,hammerStone} from './courtKit.mjs'
import {wall} from './passageVaults.mjs'
const plaster='angelPlaster',stone='angelTread',pock='angelWear'
function slab(x0,x1,y,z0,z1,k){
 let w=x1-x0,d=z1-z0,tilt=rand(-.004,.007)
 block('angelStain',x0+.036,x1+.051,y-rise-.045,y-.014,z0,z1,'KFBT')
 const F=(s,t)=>{
   let x=mix(x0,x1,t),z=mix(z1,z0,s),a=s*.88+.092
   let bowl=.022*(1-(a*2-1)**2)*(.59+.38*cos(PI*t))
   let chips=1-smooth(t,-.013,.144)
   let p=.003*cos(s*34+t*4)+.004*sin(15*s+2.487*k)*sin(28*s+k)
   return [x+chips*(.012-p+.018*bowl),y-bowl+.002*cos(s*7+3*k)+p*.32+tilt*(t-.5),z]
 }
 let m=k%4===1?'angelWorn':stone
 tint(rand(.846,1.059),()=>{
   fabric(m,21,7,F,([x,y,z])=>[-z,.31*k+x-x0],true)
   fabric(m,21,5,(s,t)=>{
     let [x,Y,z]=F(s,0)
     return [x+.013*(1-t)-sin(PI*t)*.013,mix(y-.127,Y,t),z]
   },([x,Y,z])=>[-z,Y],true)
   fabric(pock,21,3,(s,t)=>{
     let [x,Y,z]=F(s,0)
     return [mix(x+.013,x0+.041,t),y-.127,z]
   },([x,Y,z])=>[-z,x],true)
 })
}
export function steps(){
 const y=high.level,z0=stairZ-stairWidth*.5,z1=z0+stairWidth
 const l=turnX-turnWidth*.5,r=l+turnWidth
 // A shallow solid partition runs alongside the open part of the stair.
 // A steep arch through the east wall gives onto a short dogleg.
 block(plaster,low.west-.09,l,-.11,6.142,z0-.363,z0,'B')
 block('angelStain',footX-.006,low.east+.001,-.19,.144,z0-.087,z1+.106,'B')
 for(let k=0;k<rises;k++){
   let x=treadX(k),y=footY(k+1)
   slab(x,x+tread,y,z0-.019,z1+.017,k)
   block('rough',x+.054,x+tread+.066,-.071,y-.054,z0,z1,'B')
 }
 let X0=footX-.315,X1=low.east+.078
 {
   let a=X0,b=X1,y0=.855,y1=.882+rise*((X1-footX)/tread)
   let z=z1+.026
   const surface=(w,z)=>[mix(a,b,w),mix(y0,y1,w)+.075-bell(w),z]
   function bell(w){return .006*Math.sin(w*17)+.008*Math.cos(w*27)}
   const M='angelOld',n=ceil((b-a)/.118)
   for(let s of [-1,1]){
     fabric(M,n,8,(u,v)=>{
       let [x,y,k]=surface(u,z+s*.094)
       return [x,mix(low.level-.045,y,v),k]
     },([x,y])=>[x,y],s<0)
   }
   fabric(plaster,n,3,(u,v)=>surface(u,z+(.5-v)*.188),([x,y,z])=>[x,-z])
   box(M,a+.023,(low.level+.934)*.5,z,.064,.819,.191,'B')
   for(let s of [-1,1])rod('angelRib',surface(0,z+s*.09),surface(1,z+s*.09),.016,6,.015,true)
 }
 // Extra treads stop just short of the turn. A floor behind the return
 // maintains the landing under both arches.
 block('angelWorn',lastX+tread-.02,r+.014,y-.367,y,z0-.017,z1+.017)
 block('angelWorn',l-.019,r+.015,y-.373,y-.002,high.south-.095,z0)
 block('angelOld',low.east-.078,r+.351,-.094,5.858,z1,z1+.31,'B')
 block('angelOld',r,r+.398,-.23,5.894,high.south-.07,z1+.213,'B')
 block('angelOld',l-.447,l,-.086,5.928,high.south-.017,z0,'B')
 // North wall is divided at the corner. The soffit at the outer arch
 // follows the lower wall to its spring on both sides.
 block('angelOld',low.east-.142,r+.31,5.421,5.876,z0-.189,z1+.305)
 block('angelOld',l-.231,r+.096,5.549,5.971,high.south-.104,z0)
 group(low.east,0,stairZ,-PI/2,()=>{
    let w=stairWidth*.5
    archWall('angelOld',0,2.213,-.159,stairWidth+.222,3.262,.317,w,2.429,-.193,25,'KBT')
    archBand('angelRib',0,4.642,.005,w,.085,.046,-.193,22,0,1,'K')
    block('angelOld',-w-.1,w+.138,5.459,5.653,-.379,.008,'BT')
 })
 group(turnX,0,high.south+.026,PI,()=>{
   archWall(plaster,0,y-.045,-.142,turnWidth+.226,2.412,.339,.51,1.569,.029,28,'B')
   archBand('angelRib',0,y+1.524,.051,.516,.111,.047,.029,22,0,1,'K')
 })
 lamp(37.22,3.375,stairZ,.573,.631,[1,.833,.581])
 lamp(40.794,4.701,stairZ,1.048,.473,[1,.757,.464])
 lamp(turnX,4.962,23.225,.518,.394,[1,.853,.647])
}
