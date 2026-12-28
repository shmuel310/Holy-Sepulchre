import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'


import {withSeed} from './geom.mjs'
// The inscribed slab on the north wall has three rounded lobes,
// two concentric bands below the cross and a large wheel at its foot.
// Work in pixels of the full view, then project to a second close view.
const w=1.003,h=2.204,y0=.215
const side=(x,k)=>clamp(.5+x/k)
const fringe=(d,w)=>1-side(abs(d)-w*.5,w*.51)
function crux(u,v){
 const x=abs(u-298.5),y=v-407
 const r=hypot(x,v-778.5)
 const a=atan2(x,v-778.5)
 let d=-.0061*fringe(r-87,10)+.009*fringe(r-79,6)
 if(v>=678){
    let petal=cos(a*24)
    d+=.013*fringe(r-57,5)+.009*fringe(r-66+2.5*petal,5)
    if(r<62)d+=.006*cos(r*.51-1.03*cos(21*a))+.0065
 }
 const d0=min(hypot(x,v-278)-43,hypot(x-70,v-350)-29,
      max(x-43,abs(v-317)-37),max(x-99,abs(v-475)-125),hypot(x-53,v-596)-45)
 let depth=.031*side(-d0,5)
 const bars=min(max(x-14,abs(y-62)-160), max(x-67,abs(y)-15.3))
 let flower=min(hypot(x-22,v-288)-15.6,hypot(x-72,abs(y)-20)-13.7,hypot(x-26,v-642)-17)
 let stem=max(.84*side(-flower,6),side(-bars,5))
 let stem2=fringe(hypot(x,y)-12,6)
 let disc=min(hypot(x-57,v-504),hypot(x-57,v-551),hypot(x-57,v-599))
 let twist=fringe(disc-21.3,5.3)*.75+fringe(disc-18.9,2.9)*.37
 let bow=.63*fringe(hypot(x-42,v-634)-49.5,6.3)*side(v-595,9)
 let relief=max(stem,stem2,twist,bow)
 if(d0<6)d+=depth*(relief*.951-1)
 return d
}
function carved(){
 const p=(s,t)=>[144+(306+12*t)*s,881-t*(696-5*s)]
 const z=(s,t)=>crux(...p(s,t))
 tint(.988,()=>grid('crossStone',100,210,(s,t)=>{
   let n=unit([(z(s-.011,t)-z(s+.011,t))/(w*.022),(z(s,t-.005)-z(s,t+.005))/(h*.01),1])
   return [[w*(s-.5),y0+h*t,z(s,t)],n,s,t]
 }))
}
export function khachkar(){
 withSeed(3554,()=>group(-.032,0,-6.419,0,()=>{
    box('dressed',0,.027,-.035,1.368,.054,.622,'B')
    box('tufa',0,.105,-.029,1.343,.122,.583,'BT')
    box('dressing',0,.188,-.029,1.321,.049,.554)
    block('aspen',-w/2,w/2,y0-.02,y0+h+.016,-.449,-.009,'BF')
    box('grout',0,y0+h*.5,-.127,w-.011,h,.147,'BTLRK')
    carved()
    const y=y0+h
    box('dressing',0,y+.023,-.182,1.021,.051,.39)
    box('aspen',0,y+.084,-.173,1.075,.075,.491)
    for(let j=0;j<20;j++){
      let x=.052*(j-9.5)
      const pt=b=>[x+.016*cos(b),y+.069+.017*sin(b),.074]
      for(let k=0;k<5;k++)rod('carving',pt(PI*.25+k*1.131),pt(PI*.25+(k+1)*1.131),.0061,5)
      rod('dressed',[x-.014,y+.082,.076],[x+.021,y+.049,.08],.006,5)
      sphere('carving',x+.021,y+.048,.082,.008,6,4)
    }
    box('dressed',0,y+.128,-.169,1.073,.014,.487)
 }))
}
