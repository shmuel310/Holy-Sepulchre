import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {pierLine} from './choirFrame.mjs'
import {patera,leafScroll} from './ornament.mjs'
// The lower screen. Measure to the centre of the paired pink shafts,
// independently from the gilded panels standing in the second plane.
const rose='breccia',br='peach',o='crema',ink='green'
function pedestal(x,kind,sign){
  group(x,0,0,0,()=>{
   // Facetted pear-shaped bases with square plinth & abacus.
   let base=kind>1?-.012:.27
   box('rosa',0,(.704+base)*.5,0,.468,.704-base,.481,'B')
   box(rose,0,.798,0,.422,.19,.419,'B')
   box('honey',0,.709,0,.45,.056,.456)
   box('peach',0,.924,0,.405,.076,.406)
   let n=kind===2?16:kind===0?18:18
   profile(rose,0,0,0,[[.903,.218],[.976,.228],[1.002,.206],[1.034,.171],[1.082,.168],[1.095,.192],[1.143,.212],[1.163,.196],[1.181,.189],[1.262,.22],[1.371,.25],[1.439,.251],[1.556,.225],[1.676,.175],[1.718,.156],[1.752,.153],[1.80,.171],[1.811,.195]],n,PI/n)
   box(br,0,1.834,0,.355,.074,.372)
   profile(o,0,0,0,[[1.87,.179],[1.887,.194],[1.918,.174],[1.928,.132]],12)
   if(kind===0){
    // One full revolution along the shaft. The pair turn in opposite hands.
    const at=(s,t)=>{
      let a=tau*(s-sign*.921*t)
      let r=.124+.0067*cos(tau*s*12)+.0036*cos(tau*s*24)+.004*(1-t)
      return [sin(a)*r,1.918+2.884*t,cos(a)*r]
    }
    grid('peach',48,45,(s,t)=>{
     let u=minus(at(s+.001,t),at(s-.001,t)),v=minus(at(s,t+.001),at(s,t-.001))
     return [at(s,t),unit(crossP(u,v)),s*.79,t*2.908]
    })
    ring(0,4.712,0,.113,10,()=>{
      leafScroll(o,0,0,0,.114,.078,.13,.004)
    })
   }else{
    box('breccia',0,3.364,0,.236,2.901,.294)
    // Highlight the four bevels on the long shafts.
    for(let f of [-1,1])for(let k of [-1,1]){
      cyl('honey',f*.113,1.932,k*.143,.009,2.881,5,'')
    }
   }
   profile(o,0,0,0,[[4.775,.128],[4.804,.148],[4.841,.168],[4.878,.173]],16)
   for(let [a,b,w,m] of [[4.843,.061,.325,br],[4.901,.049,.284,o],[5.024,.209,.246,rose],[5.149,.052,.275,o],[5.193,.039,.312,br],[5.245,.065,.337,o],[5.304,.064,.362,rose],[5.36,.065,.397,br]]){
    box(m,0,a,0,w,b,w+.023)
   }
   // Slim tie from every capital to the second screen.
   if(kind<3){
    box(br,0,5.275,-.746,.325,.188,1.245)
   }
  })
}
function fillet(x,r,offset,width,depth,m,z,wt){
 // Nested archivolts meet at the centre line of each capital.
 // Trim the edge angle on both sides to avoid crossing mouldings.
 const end=R=>Math.acos(min(1,wt/R))
 const p=(s,t,back=0)=>{
   let R=r+offset+t*width
   let a=mix(end(R),PI-end(R),s)
   return [x+cos(a)*R,5.38+sin(a)*R,z-back]
 }
 grid(m,28,2,(s,t)=>{
   let pt=p(1-s,t)
   return [pt,[0,0,1],pt[0],pt[1]]
 })
 if(depth>0){
   grid(m,28,1,(s,t)=>{
     let a=p(s,0,depth*t)
     return [a,unit([x-a[0],5.38-a[1],0]),s*PI*r,depth*t]
   },true)
   grid(m,28,1,(s,t)=>{
     let a=p(s,1,depth*t)
     return [a,unit([a[0]-x,a[1]-5.38,0]),s*PI*(r+offset+width),depth*t]
   })
 }
}
function arcade(){
   const line=[0,...pierLine]
   for(let f of [-1,1])for(let j=0;j<4;j++)pedestal(line[j+1]*f,j,f)
   for(let j=-3;j<=3;j++){
     let a=abs(j),L=line[a],R=line[a+1]
     let x=j?Math.sign(j)*(L+R)/2:0, w=j?R-L:R*2
     let r=w/2-(a===3?.158:.169)
     archWall('crema',x,5.37,-.603,w,1.941,1.557,r,.01,0,28,'B')
     // Distinct rose voussoirs on the front and a dark green outer course.
     for(let i=0;i<7;i++){
       tint(rand(.914,1.081),()=>archBand(i%2?'breccia':'peach',x,5.38,.193,r,.116,.061,0,4,i/7,(i+1)/7,'KLR'))
     }
     for(let [a,b,d,z,m] of [[.116,.057,.107,.266,br],[.173,.041,.144,.309,o],[.214,.041,.094,.267,br],[.255,.039,.139,.311,o],[.294,.064,.066,.238,'green']]){
       fillet(x,r,a,b,d,m,z,w/2)
     }
     // A thin dark joint, and soffit trim behind.
     archBand(ink,x,5.382,-1.392,r,.088,.029,0,20)
     rod('iron',[x-w/2,5.151,-.086],[x+w/2,5.151,-.086],.012,6)
     for(let f of [-1,1]){
       box('peach',x+f*(r+.08),5.37,-.626,.16,.078,1.671)
     }
   }
}
function parapetRail(){
  // Continuous bed of the gallery with narrow marble string courses.
  for(let [a,b,z,d,m] of [[7.092,.054,.017,.438,ink],[7.14,.057,.081,.402,br],[7.196,.063,.09,.477,ink],[7.261,.092,.119,.538,o],[7.39,.174,-.369,1.145,'crema'],[7.537,.177,-.397,1.003,o],[7.696,.157,-.395,.997,'crema'],[7.825,.095,.02,.436,br],[7.886,.038,.051,.412,ink],[7.942,.068,.047,.441,o],[8.007,.074,.011,.381,ink]]){
    box(m,0,a,z,10.596,b,d)
  }
  // The central balcony projects in a semi-circle on a ribbed corbel.
  const meridian=[[6.608,.059],[6.658,.283],[6.719,.411],[6.803,.501],[6.924,.604],[7.078,.703],[7.102,.727],[7.15,.731],[7.226,.701],[7.268,.724],[7.299,.74]]
  profile(o,0,0,.168,meridian,28,-PI/2,PI)
  profile(ink,0,0,.168,[[7.296,.749],[7.343,.744],[7.385,.706],[7.398,.708]],28,-PI/2,PI)
  disk(o,0,7.402,.168,.708,28,true,0,-PI/2,PI)
  for(let i=1;i<22;i++){
    let a=PI*i/22-PI/2
    let pts=meridian.slice(0,6).map(([y,r])=>[sin(a)*r,y,.168+cos(a)*r])
    coil('peach',pts,.018,4)
  }
  for(let x of pierLine.slice(0,3))for(let f of [-1,1]){
    group(f*x,0,0,0,()=>{
      for(let k of [-1,1]){
        let x=k*.127
        // Pairs of small stepped consoles.
        for(let [y,b,d,m] of [[6.886,.076,.106,br],[6.969,.091,.155,o],[7.038,.062,.211,rose],[7.117,.099,.197,ink],[7.207,.09,.228,br],[7.287,.05,.259,ink]]){
          box(m,x,y,.175+d/2,.105,b,d)
        }
        patera('gilt',x,6.986,.342,.049,5)
      }
      box('breccia',0,7.624,.013,.314,.741,.391)
      box(ink,0,7.298,.088,.454,.063,.565)
      box('honey',0,7.369,.107,.424,.066,.49)
      box(ink,0,7.876,.085,.42,.084,.531)
      box('crema',0,7.964,.061,.376,.099,.481)
      box(ink,0,8.031,.076,.369,.052,.427)
      box(o,0,8.881,-.058,.259,1.731,.361)
      box('breccia',0,8.891,.129,.139,1.735,.115)
      box('honey',0,8.451,.185,.101,.841,.039)
      for(let s of [-1,1]){
        cyl('peach',s*.101,8.032,.157,.022,1.718,7,'')
        for(let j=0;j<5;j++){
          let b=8.942+.158*j
          rod(ink,[s*.04,b,.195],[s*.072,b+.136,.198],.006,5)
        }
      }
      box('charcoal',0,9.759,-.013,.293,.103,.441)
      box('peach',0,9.838,-.006,.338,.068,.479)
    })
  }
  // Steel tie frame visible behind the marble gallery in modern views.
  for(let [h,t] of [[9.075,.075],[9.132,.019],[9.636,.097]]){
    box('blued',0,h,-.35,11.681,t,.462)
  }
  box('slate',0,9.351,-.311,11.724,.525,.098)
  for(let f of [-1,1])for(let i=0;i<4;i++){
    let x=[.875,2.335,3.781,5.18][i]*f
    box('iron',x,8.316,-.386,.112,2.695,.382)
    box('blued',x,9.306,-.187,.396,.669,.139)
    let a=[x+.079*f,9.104,-.171],b=[x+1.226*f,9.591,-.171]
    if(i<3)rod('rail',a,b,.05,4)
    for(let s of [-1,1])for(let j=0;j<3;j++)sphere('silver',x+.111*s,9.162+j*.169,-.103,.021,6,3)
  }
}
export function marbleArcade(){
 arcade()
 parapetRail()
}
