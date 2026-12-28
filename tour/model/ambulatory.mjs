import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing} from './geom.mjs'
import {apseX,apseZ,wallR as R,outsideR as D,supports,bays} from './ambulatoryFrame.mjs'
import {carving} from './crossSupports.mjs'
import {hemicycle} from './hemicycle.mjs'
import {chapel} from './apsidioles.mjs'
import {votive} from './fixtures.mjs'
import {rib} from './ribbed.mjs'
// Five trapezoidal bays. Three chapel mouths, the old doorway and
// the head of the eastern stair. Intrados taken from Plate III.
const V=[[.13,21],[21,53.4],[53.4,70.39],[70.39,109.32],[109.32,126.43],[126.43,159.7],[159.7,179.97]]
const h=6.202,H=8.537
const ray=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
function archBay(A,B,j){
  let a=A*rad,b=B*rad,c=(a+b)*.5
  let end=j===0||j===6
  // Groins run over wedge-shaped bays from the inside return to the
  // outer respond. The narrow bays retain their full radial span.
  let n=j%2?28:16,hh=H-.06*cos(a)
  const L=R-.204,T=D+.018
  const span=x=>Math.sqrt(max(0,1-x*x))
  const point=(s,t)=>{
     let u=cos(PI*s),v=cos(PI*t)
     let f=span(u),g=span(v)
     let z=clamp(.5-.5*v)
     let rise=hh-h
     let e=h+max((rise-.234)*f,(rise-.153)*g)+.159*f*g
     return ray(mix(a,b,.5-.5*u),mix(L,T,z),e)
  }
  grid('lightbrick',n,22,(s,t)=>{
    let p=point(s,t)
    let du=minus(point(min(1,s+.0001),t),point(max(0,s-.0001),t))
    let dv=minus(point(s,min(1,t+.0001)),point(s,max(0,t-.0001)))
    return [p,unit(crossP(du,dv)),(s-.5)*(b-a)*(L+(T-L)*t),t*6.53]
  })
  // Plain arrises without a large central boss.
  for(let k=0;k<2;k++)rib(t=>point(t,k?1-t:t),.034,22,.032,'rubblebed')
  group(0,0,0,a,()=>{
    group(0,0,(R+D)*.5,PI*.5,()=>{
       const r=(D-R)*.5-.129
       const q=.5*(((hh-.24-h)/r)**2-1)
       archBand('basilica',0,h,0,r,.383,.426,q,24)
       archBand('aspen',0,h,0,r-.095,.126,.313,q,24)
    })
  })
  if(!end){
    // The inner faces of the returns continue past the supporting arch.
    const d=R+.151
    group(...ray(a,d,0),a,()=>{
       box('dressed',0,3.331,-.127,.493,5.894,.391)
       cyl('aspen',0,1.181,.041,.153,h-1.582,14,'')
       cornice(0,0,h-.055,.458,.416,'basilica')
       block('inner',-.343,.343,.036,1.032,-.291,.355)
       box('aspen',0,1.072,.01,.798,.198,.721)
       box('fossil',0,1.177,.102,.659,.081,.489)
    })
  }
  if(j>0){
    group(...ray(a,D-.182,0),a,()=>{
      block('rubblebed',-.317,.317,0,h+1.921,-.178,.443)
      cyl('shellstone',0,1.08,-.163,.184,h-1.529,18,'')
      carving(0,-.155,.197,h-.471,.472,true)
      box('rubblebed',0,.452,-.135,.752,.912,.692)
      cornice(0,-.144,1.085,.585,.564,'dressed')
    })
  }
  if(!end){
     const r=j%2?8.25:9.115
     const y=j%2?4.243:4.918
     const d=j%2?2.347:1.445
     let pos=ray(c,r,y)
     votive(...pos,hh-y+.054,.107,j%2?'coronaLamp':'amber','chased',1)
     lamp(pos[0],y-.103,pos[2],d,j%2?.824:.617,[1,.777,.487],.231)
  }
}
const wall=(a,b,level=0,top=10.087,r=D)=>{
 const n=max(4,ceil((b-a)/2))
 a*=rad;b*=rad
 tube('rubblebed',0,level,0,r,r,top-level,n,'',a,b-a,true)
 tube('era',0,level,0,r+.977,r+.977,top-level,n,'',a,b-a)
 cutRing(0,level,0,top-level,r,r+.977,n,a,b-a)
 if(!level)profile('shellstone',0,0,0,[[0,r-.196],[.366,r-.182],[.402,r-.079],[.467,r-.071],[.52,r-.013]],n,a,b-a,true)
}

function approaches(){
 // The western ends of the aisle are lower than the central chapels.
 for(let f of [-1,1]){
   group(0,0,0,f>0?0:PI,()=>{
     // Stone return, access door and bull-nosed steps.
     let r=D-.11
     group(0,0,0,f>0?.274:-.194,()=>{
        box('dressed',0,2.513,r-.039,2.31,5.033,.171)
        group(0,0,r-.143,PI,()=>{
          const A=f>0?.952:.689
          windowArch(0,A,.009,1.049,2.242,{glass:'walnut',nx:0,m:'dressed',trim:.089})
          for(let i=-3;i<=3;i++){
             let h=1.474+sqrt(max(0,.516**2-(i*.143)**2))
             box('wood',i*.143,A+h/2,.019,.136,h,.039)
          }
          for(let h of [.17,1.414,1.587])box('iron',0,A+h,.046,1.005,.037,.039)
          sphere('bronze',.337,A+.952,.101,.062,8,5)
          for(let j=0;j<4;j++){
             let radius=1.52-.241*j
             tube('shellstone',0,j*A/4.,0,radius-.041,radius-.037,A/4.,27,'',-PI/2,PI)
             tube('sienna',0,(j+1)*A/4-.067,0,radius,radius-.011,.067,27,'T',-PI/2,PI)
             cutRing(0,j*A/4,0,A/4,0,radius,16,-PI/2,PI)
          }
        })
     })
   })
 }
 // The lower west returns open to the two side aisles.
 for(let f of [-1,1]){
  let Z=f===1?9.364:-9.408,L=6.577
  let r=1.884
  group(-1.563,0,Z,PI/2,()=>{
    barrel('dressed',0,3.292,0,2.033,L,23,.899)
    for(let j of [-1,1]){
       archBand('rubblebed',0,3.102,j*(L/2-.178),r,.314,.403,-.322,24)
       for(let k of [-1,1]){
          box('lightbrick',k*(r+.064),1.541,j*(L/2-.178),.245,3.138,.524)
          box('rubblebed',k*(r+.116),.506,j*(L/2-.178),.518,.965,.793)
          box('aspen',k*(r+.142),1.041,j*(L/2-.178),.54,.132,.796)
          box('basilica',k*(r+.064),3.072,j*(L/2-.178),.361,.172,.589)
       }
    }
    // Outer cheek of each passage.
    // Tuck the springing behind the marble above. The upper part
    // on the Calvary side is shared with the wall of the prothesis.
    box('rubblebed',-f*2.316,f>0?2.169:2.568,f>0?-.222:.016,.843,f>0?4.616:5.414,f>0?7.154:6.678)
    box('rubblebed',-f*2.249,1.992,2.391,1.099,4.211,1.607)
    box('fossil',-f*1.859,.219,-.232,.141,.461,6.478)
    box('dressed',-f*1.88,3.214,-.21,.148,.13,6.469)
    for(let j=0;j<2;j++){
       let v=-1.446+1.726*j
       votive(0,2.825,v,1.376,.081,'coronaLamp','bronze',1)
       lamp(0,2.627,v,.947,.452,[1,.761,.451],.152)
    }
  })
 }
}
function cloisterDoor(){
 group(0,0,0,117.718*rad,()=>{
   let r=D-.253,y=.427
   group(0,0,r,PI,()=>{
     archWall('rubblebed',0,.011,-.452,3.973,10.16,.949,.893,2.439,.148,23,'B')
     frame('shellstone',0,y,.041,.924,2.064,.112,.138,.153)
     block('dressed',-1.526,1.526,-.014,y,-1.119,.091)
     block('shellstone',-1.411,1.411,-.014,.213,-.241,.427)
     block('rubblebed',-1.641,1.641,y,5.137,-2.019,-1.518)
     windowArch(0,y,-1.487,1.437,2.171,{glass:'walnut',m:'aspen',nx:0})
     for(let f of [-1,1]){
       box('cedar',f*.365,1.368,-1.448,.701,1.876,.076)
       for(let j of [0,1]){
          let Y=.881+.879*j
          box('walnut',f*.37,Y,-1.406,.524,.729,.044)
          panel('wood',f*.37,Y,-1.381,.453,.657)
       }
       sphere('bronze',f*.123,1.465,-1.317,.052,8,5)
     }
     rod('iron',[-.728,1.283,-1.316],[.728,1.283,-1.316],.044,8)
     lintel('aspen',0,3.937,.133,2.212,.337,.134)
     cruciform('iron',0,3.773,.235,.32,.241,.033)
     lamp(0,2.687,.455,1.694,.631,[1,.81,.597])
   })
 })
}
// A low opening at the eastern end of the passage. Its skew is visible
// on the stair plan, which is drawn separately on the long section.
function stairReturn(){
 const a=62.21*rad,D=10.219
 group(...ray(a,D,0),a,()=>{
   archWall('rubblebed',0,-.033,.206,3.105,10.357,.578,1.178,2.844,.019,24,'B')
   for(let f of [-1,1]){
     box('shellstone',f*1.274,1.479,-.101,.207,3.019,.201)
     box('fossil',f*1.284,2.794,-.107,.285,.235,.257)
     box('basilica',f*1.313,.461,-.107,.355,.912,.252)
   }
   archBand('aspen',0,2.79,-.061,1.166,.189,.188,.036,25)
   mould('basilica',0,2.788,-.179,1.387,.034,.049,24)
   // Multi-lobed border framing a recessed tablet.
   block('dressed',-1.078,1.076,4.466,5.029,-.175,.078)
   block('aspen',-.986,.986,4.517,4.973,-.211,-.139)
   cruciform('bronze',0,4.541,-.243,.406,.264,.048)
   rod('iron',[-1.179,2.933,.049],[1.179,2.933,.049],.015,5)
   votive(.034,2.537,.026,.438,.094,'coronaLamp','chased',1)
   lamp(0,2.397,-.336,2.621,.446,[1,.818,.55],.206)
 })
 block('ash',8.731,14.731,4.446,7.762,3.389,7.121)
 block('terrace',8.769,14.792,7.742,7.947,3.382,7.185)
 // The angled head opens into a flight running in the east direction.
}


function passage(){
 wall(0,31)
 wall(49.2,56.42)
 wall(68.456,79.44)
 wall(100.837,112.316)
 wall(122.37,132.656)
 wall(150.83,180)
 for(let j=0;j<3;j++){
   let [a,r,w,d,y,n]=bays[j]
   group(...ray(a*rad,r,0),a*rad,()=>chapel(j,w,d,y,n))
 }
 V.forEach(([a,b],i)=>archBay(a,b,i))
 cloisterDoor()
 stairReturn()
 approaches()
 // The floor ends against the step at the stair mouth.
 disk('floor',0,.006,0,10.819,86,true,6.318,0,PI,.387)
 disk('base',0,-.258,0,11.404,86,false,6.2,0,PI)
 cutRing(0,-.308,0,.312,6.331,10.75,82,0,PI)
 for(let f of [-1,1]){
   box('floor',-2.506,-.206,9.381*f,5.264,.407,4.845)
   block('rubblebed',-2.721,.217,9.11,10.271,min(f*4.816,f*11.521),max(f*4.816,f*11.521))
 }
 // Enclosing ring over the vaults, with the exterior broken into the
 // three semicircular backs of the apsidioles.
 disk('wash',0,8.745,0,11.663,91,false,6.285,0,PI)
 disk('terrace',0,10.326,0,11.84,99,true,6.358,0,PI)
 cutRing(0,8.741,0,1.585,6.564,11.797,68,0,PI)
 tube('era',0,9.067,0,11.768,11.768,1.265,82,'',0,PI)
 tube('wash',0,10.167,0,11.896,11.896,.131,88,'',0,PI)
 block('ash',7.819,12.389,8.651,10.127,-9.126,-4.318)
 block('terrace',7.622,11.989,10.188,10.337,-8.664,-4.519)
}
export function ambulatory(){
 hemicycle()
 group(apseX,0,apseZ,0,passage)
}

