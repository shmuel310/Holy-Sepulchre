import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRecord} from './geom.mjs'
import {projectArt,seasonedFrame,altarCandle} from './ornament.mjs'

// The chamber off the south side of the west apse. The direction of the
// face and the triangular space follow Harvey I and the older plan on
// p. 322 in The Survey of Western Palestine, Jerusalem. On p. 323 the
// two open niches are given as approximately five feet deep. Positions,
// headroom, irregular edges and buried parts are necessarily estimates.
// The later floor and only the visible part of the chamber are shown.
import {nicheDepth as deep} from './observations.mjs'
function strata(x,y,z){
  return .0198*cos(x*7.33+z*3.6+y*3.884)+.0141*cos(y*12.689-z*8.396+6*x)+
    .0081*sin(y*38.986+z*25.706+x*14.29)+.0039*sin(75.46*x+50*y-34*z)
}
function move(P,k=1){
 let [x,y,z]=P
 return [x+strata(x,y,z)*k,y+.828*strata(y+1,z,x)*k,z+strata(z,x,y+1)*k]
}
// Match the fracture pattern at joined edges and compute true normals
// of the irregular wall. Keep the larger planes in the moving model.
function crag(m,F,nu,nv,flip=false,scale=.9,us=1,vs=1){
 const evalP=(s,t)=>move(F(s,t),scale)
 let A=rand(),B=rand()
 grid(m,nu,nv,(s,t)=>{
   let p=evalP(s,t)
   const D=(x,y)=>minus(evalP(clamp(s+x),clamp(t+y)),evalP(clamp(s-x),clamp(t-y)))
   let u=unit(crossP(D(.006,0),D(0,.006)))
   let N=mul(u,flip?-1:1)
   if(!Number.isFinite(N[0])||hypot(...N)<.77)N=[0,0,flip?-1:1]
   return [p,N,A+us*s+.027*sin(s*17+t*7),B+vs*t+.028*cos(t*22+s*12)]
 },flip)
}
function cleft(x0,z0,x1,z1,m='chisel',h=1.96,a=.213){
 let w=hypot(x1-x0,z1-z0)
 if(!w)return
 link(x0,z0,x1,z1,w=>cutRecord(0,0,.011,-a*.5,h-.011,(w+.048)/2,a*.5))
 crag(m,(s,t)=>{
   let d=-.058+.061*sin(3*PI*s+1.275)*sin(t*PI)
   return [mix(x0,x1,s)-(z1-z0)*d/w,h*t,mix(z0,z1,s)+(x1-x0)*d/w]
 },max(4,ceil(w/.056)),24,false,1.172,w,h)
 // A second, inset wall closes against the outer rock and the infill.
 link(x0,z0,x1,z1,w=>box(m,0,h*.5,-.233,w+.036,h+.19,.229,'BT'))
}
function throat(){
 group(-17.321,.078,2.842,PI,()=>{
  const w=.978,r=.396,h=1.518
  // The square outer entrance is followed by a smaller irregular aperture.
  for(let f of [-1,1]){
   block('calcite',f<0?-.847:r,f<0?-r:.833,-.154,h,-.161,.031)
   for(let j=0;j<4;j++){
     let lo=j*.375
     let a=j===2?.308:r
     let x=f*(a+.119)
     tint(rand(.926,1.161),()=>box(j===1?'channel':'bedrock',x,lo+.196,.05,.25,.407,.161))
     crag('chisel',(s,t)=>[x+.261*(s-.5),lo+.412*t,.122+.048*sin(t*PI)*sin(PI*s)],5,8,false,.661,.301,.477)
   }
  }
  block('calcite',-.893,.902,h,2.61,-.337,.098)
  block('bedrock',-.628,.622,h-.006,1.637,-.342,.132)
  for(let i=-4;i<5;i++){
   let y=1.677+.022*sin(i*.883),z=.101
   rod('scorch',[i*.133,y,z-.013],[i*.133,y,z+.002],rand(.012,.021),7,.019,true)
  }
  // Thickness and chipped arris taken from the silhouette of the inner door.
  let profile=[[-.387,-.049],[-.37,.289],[-.331,.554],[-.364,.957],[-.326,1.066],[-.233,1.231],[-.163,1.413],[-.14,1.504],[.082,1.515],[.172,1.433],[.207,1.255],[.293,1.119],[.411,.988],[.383,.698],[.352,.485],[.432,.118],[.413,-.059]]
  for(let i=1;i<profile.length;i++){
    let [x0,y0]=profile[i-1],[x1,y1]=profile[i],u=hypot(x1-x0,y1-y0)
    const at=s=>[mix(x0,x1,s),mix(y0,y1,s)]
    let wall=(s,t)=>{
      let [x,y]=at(s)
      if(i===8)y+=t*.24
      else x+=(i<8?-1:1)*.352*t
      return [x,y,-.101+.078*sin(PI*t)]
    }
    crag(i%4?'chisel':'channel',wall,5,6,true,.726,u,.327)
    crag('channel',(s,t)=>{
       let [x,y]=at(s)
       return [x-.025*t,y,-.101-t*.459]
    },6,7,true,.726,u,.552)
  }
  // The dark register over the opening is a separate panel. The image
  // sampled from Summers includes the crack across the glazing.
  box('stain',.052,2.108,.183,1.206,1.008,.08)
  projectArt('syrpanel',.052,2.108,.239,1.173,.993,[[248,106],[902,208],[864,722],[241,693]],1.756,.007)
  seasonedFrame(.052,2.108,.239,1.177,.996,'bronzeshade',.031)
  // Jamb scars and chipped mortar either side of the inscription.
  for(let f of [-1,1]){
    for(let j=0;j<5;j++)for(let k=0;k<2;k++){
      let x=(.61+k*.083)*f+rand(-.022,.017)
      rod('scorch',[x,1.331+j*.092,.051],[x,1.331+j*.092,.139],.013,6,rand(.008,.024),true)
    }
  }
  box('bedrock',0,-.058,-.297,.87,.187,.905)
  lamp(-.626,1.942,.958,.511,.486,[.967,.793,.641])
 })
}
// Rock-cut openings shaped across their own intrados. The mapping
// follows each irregular boundary from one jamb to the opposite foot.
function recess(x,w,lower,h,z,depth,deepEnd=false){
 let r=w*.5,hh=h-lower,dy=hh-r*.909,N=deepEnd?21:32
 let arc=(t,dist)=>{
   let c=PI*clamp((t-.238)/.524)
   if(t<.238)return [x+r,lower+dy*t/.238,z-dist]
   if(t>.762)return [x-r,lower+dy*(1-t)/.238,z-dist]
   let p=cos(c),q=sin(c)
   return [x+r*p*pow(abs(p)+.002,-.141),lower+dy+(hh-dy)*q*pow(abs(q)+.002,-.208),z-dist]
 }
 // This surface runs around the inside of the opening toward its back.
 crag(deepEnd?'honeyrock':'chisel',(s,t)=>arc(s,t*depth),N,deepEnd?26:10,false,deepEnd?.478:.731,w+hh,depth)
 crag(deepEnd?'honeyrock':'channel',(s,t)=>[x+w*(s-.5),lower+.002,z-depth*t],9,21,false,.42,w,depth)
 if(deepEnd){
  // Close with the irregular back face and a deeper plug of stone.
  crag('honeyrock',(s,t)=>[x+w*(s-.5),lower+t*hh,z-depth],14,15,false,.547,w,hh)
  block('bedrock',x-r-.11,x+r+.11,lower-.085,h+.12,z-depth-.224,z-depth-.054)
 }
 let end=deepEnd?1.331:2.055
 let wid=deepEnd?r+.111:r+.465
 crag(deepEnd?'honeyrock':'chisel',(s,t)=>{
   let [u,v,d]=arc(s,0)
   // Match the arched opening to a roughly rectangular outer face.
   let U=x+wid*clamp((.5-s)/.272,-1,1),V=lower+(end-lower)*min(1,s/.222,(1-s)/.222)
   return [mix(u,U,t),mix(v,V,t),d+.029*sin(t*PI)+.026*t]
 },N,deepEnd?6:8,true,deepEnd?.478:.731,w+hh,.559)
 // Solid sections for plan and horizontal section cuts
 let w0=deepEnd?.084:.425
 for(let f of [-1,1])cutRecord(0,x+f*(r+w0*.5),lower,z-depth*.5,end-lower,w0*.5,depth*.5)
 cutRecord(2,x,lower+dy,z-depth*.5,end-lower-dy,r,0,depth*.5)
}
function niches(){
 group(-17.865,.138,4.091,PI-.215,()=>{
   recess(0,1.436,.009,1.247,.047,.382)
   recess(-.324,.514,.032,.708,-.302,deep,true)
   recess(.319,.487,.025,.738,-.302,deep,true)
   // Partial striations left on the pier and the inner edge of the cut.
   for(let i of [-1,1]){
    block('honeyrock',i<0?-.94:.594,i<0?-.612:.94,-.054,1.627,-2.059,-.395)
    block('channel',i<0?-1.073:.761,i<0?-.75:1.073,-.087,2.189,-.511,-.002)
   }
   block('honeyrock',-.038,.04,-.024,1.137,-1.972,-.388)
   block('bedrock',-.855,.858,.712,1.638,-2.07,-.342)
   block('chisel',-1.094,1.129,1.253,2.153,-1.021,.022)
   block('channel',-1.126,1.117,-.193,-.031,-2.169,.119)
   lamp(-.126,.681,.281,.093,.452,[.753,.798,.919])
 })
}
export function cave(){
 throat()
 niches()
 // Closed triangular end of the small chamber. The old trench is now
 // covered. Only the visible niches have interiors.
 let boundary=[[-16.911,3.039],[-16.845,3.416],[-16.906,3.812],[-16.973,4.554]]
 let tail=[[-18.834,3.974],[-18.974,4.213],[-19.522,4.439],[-20.165,4.287],[-20.344,4.021],[-20.988,3.504],[-21.223,3.021],[-20.476,2.199],[-19.715,2.712],[-18.857,3.098],[-17.719,3.114],[-17.657,2.938]]
 for(let points of [boundary,tail])for(let i=1;i<points.length;i++){
   cleft(...points[i-1],...points[i],points===boundary?'calcite':'chisel',2.158)
 }
 // A thin stone behind the irregular silhouette seals the low doorway
 // without taking away depth from the visible passage.
 block('bedrock',-18.478,-16.251,1.633,2.664,2.842,3.621)
 block('chisel',-17.069,-16.414,-.105,1.798,3.338,3.487)
 group(-17.321,.138,3.481,PI,()=>{
   for(let f of [-1,1])box('channel',f*.571,.92,.17,.366,2.05,.395)
 })
 let shell=[[-18.235,2.913],[-16.405,2.901],[-16.336,4.389],[-16.756,6.765],[-19.383,6.322],[-20.926,5.156],[-21.667,2.88],[-20.599,1.789]]
 poly('channel',shell,-.16,.12)
 poly('bedrock',shell,2.065,2.429,'T')
 crag('chisel',(s,t)=>{
    let x=-21.613+5.242*s,z=2.931+1.983*t
    return [x,1.917+.108*sin(x*4.8+z*2.71)-.046*cos(z*6),z]
 },47,24,false,1.046,5.242,1.983)
 crag('honeyrock',(s,t)=>{
   let x=-21.64+5.231*s,z=4.292-1.403*t
   return [x,.156+.011*sin(6.241*x-2.843*z),z]
 },52,17,false,.218,5.231,1.403)
 // Low ledges, blackened cut, and votive light near the left jamb.
 group(-17.075,.135,3.772,-.123,()=>{
   block('scorch',-.083,.106,-.059,.148,-.352,.539)
   box('lead',.019,.159,.067,.166,.033,.824)
   for(let f of [-1,1])box('lead',.023+f*.081,.17,.067,.012,.035,.831)
   altarCandle(-.023,.18,.047,.249,.016,1,'bronzeshade')
   lamp(-.094,.506,.094,.122,.222,[1,.457,.162])
 })
 group(-17.32,.163,3.283,PI,()=>{
   projectArt('syrstone',-.427,.537,.249,.26,1.087,[[355,302],[496,301],[481,747],[366,752]],.81)
 })
 // Loose chips on the covered part of the floor
 for(let i=0;i<57;i++){
   let x=rand(-19.297,-17.154),z=rand(3.244,4.231)
   ellipsoid(i%4?'bedrock':'channel',x,.151+.019*cos(x*6-z*3),z,rand(.005,.03),rand(.007,.014),rand(.01,.029),5,3)
 }
 lamp(-17.926,1.074,3.619,.183,.539,[.721,.788,.894])
 lamp(-19.429,.979,3.511,.076,.856,[.882,.801,.717])
}
