import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {lights} from './clerestory.mjs'
import {ribVault} from './ribbed.mjs'
import {domeX,domeZ} from './crossPhotos.mjs'
import {crossSpring as H} from './pendentives.mjs'
import {carving} from './crossSupports.mjs'
// The barrel above the bema steps inward at the two broad eastern
// archivolts. The piers below them stand behind the iconostasis.
// Along +Z go east from the centre of the fitted Catholicon dome.
const L=-5.491,R=5.638,z0=6.383,z1=14.233
const lo=10.192
const deck=22.329
function sideGallery(f) {
  const x=f>0?R:L,d=f>0?1.727:1.758
  let U=(z0+z1)*.5,W=z1-z0
  group(x,0,U,f*PI*.5,()=>{
    // The high embrasure stands rather to the east of centre.
    lights({start:-W*.5-.342,end:W*.5+.142,bottom:15.725,top:deck,inside:0,outside:d,
            at:[-.548*f],low:16.372,height:2.868,width:1.383,n:5,q:.092,material:'rubblebed'})
    const r=1.436,s=2.875,q=.094
    for(let j of [-1,1]){
      let u=j*W*.25
      archWall('rubblebed',u,lo,d*.5,W*.5,15.739-lo,d,r,s,q,28,'TB')
      archBand('aspen',u,lo+s,-.018,r-.116,.221,.327,q,28)
      mould('fossil',u,lo+s,-.212,r+.111,q,.033,28)
      // Light in the secondary chamber and the blind opening behind it.
      group(u,0,d+1.102,PI,()=>{
        block('dressed',-W*.251,W*.251,lo,15.722,-.251,.004)
        windowArch(0,lo+.369,.018,1.432,2.941,{m:'honey',glass:'walnut',nx:0,q:.125})
        lamp(0,lo+2.545,.354,.868,.885,[1,.888,.742])
      })
      for(let side of [-1,1]){
         let V=u+side*(r+.121)
         let y=lo+s-.581
         cyl('aspen',V,lo,-.097,.208,y-lo+.023,14,'')
         box('fossil',V,lo+.078,-.102,.544,.169,.524)
         profile('aspen',V,lo+.16,-.097,[[0,.254],[.076,.258],[.125,.233],[.185,.207]],16)
         carving(V,-.097,.212,y,.581,true)
      }
      let c=W*.5*j
      box('aspen',c,12.089,-.153,.713,2.068,.384)
      box('dressed',c,15.084,-.081,.545,3.583,.267)
    }
    block('basilica',-W*.5,W*.5,lo-.271,lo,-.281,d+1.274,'B')
    block('aspen',-W*.5,W*.5,lo-.087,lo+.06,-.333,.114)
        block('rubblebed',-W*.5,W*.5,15.214,15.771,d-.124,d+1.178,'T')
    for(let k=0;k<2;k++){
      let u=(k-.5)*.677
      box('wash',u,16.11,-.051,.089,.771,.162)
    }
    // Rectangular bearing below the return steps all the way to the
    // edge of the terrace, where the pointed walls end.
    block('sunstone',W*.5-.342,W*.5+.578,10.115,22.37,d-.911,d+.06)
    // Exterior drip, parapet stones and two small buttresses.
    parapet('sunstone',0,deck-.032,d-.112,W+.398,.413,.457)
    for(let j of [-1,1]){
      box('sunstone',j*(W*.5-.105),18.86,d+.018,.51,6.935,.319,'B')
      box('wash',j*(W*.5-.105),deck-.07,d+.036,.613,.178,.494)
    }
  })
}
function piers(f){
 let c=13.162,z=13.958,x=f>0?4.993:-4.868
 let a=f>0?4.672:4.536,b=f>0?R:-L
 // The square east return and the underlying shaft with leaf capital.
 const stone=(l,r,y,h,u,v,m='dressed')=>block(m,f<0?-r:l,f<0?-l:r,y,h,u,v,'B')
 stone(a,7.241,1.204,c,14.137,17.682)
 stone(b-.115,7.241,1.063,10.021,11.011,14.492,'inner')
 stone(b-.31,7.241,H-.28,21.958,13.935,17.62)
 stone(a,7.165,H-.024,21.969,14.787,17.355)
 stone(b-.215,7.115,13.792,20.03,14.049,14.813)
 cyl('fossil',x,1.278,z,.325,11.321,18,'')
 for(let i=0;i<17;i++){
   let y=1.479+i*.665
   tube('pool',x,y,z,.3258,.3258,.012,18)
 }
 carving(x,z,.338,12.484,.672)
 profile('aspen',x,1.245,z,[[0,.428],[.122,.41],[.201,.462],[.252,.377],[.321,.378],[.394,.326]],18)
 for(let [y,h,e,m] of [[-.434,.104,.013,'palechalk'],[-.331,.12,.072,'aspen'],[-.212,.109,.112,'dressed'],[-.102,.128,.177,'fossil']]){
   stone(a-e,5.651,H+y,H+y+h,13.755-e,16.61,m)
 }
 for(let j=0;j<2;j++){
    let z1=14.97+j*.602,u=f>0?4.552:-4.417
    cyl('basilica',u,1.251,z1,.294,11.334,16)
    carving(u,z1,.286,12.573,.594,true)
 }
}
function doubled(){
 // Traces through the two soffits at 14.23 and 15.58 m east of the
 // dome axis. The second opening is narrower and slightly lower.
 let c=.081
 for(let [r,top,a,b,key] of [[4.583,18.912,14.173,15.615,0],[4.269,18.445,15.588,17.246,1]]){
    let q=.5*(((top-H)/r)**2-1)
    archWall('rubblebed',c,H-.026,(a+b)*.5,13.953,(key?21.627:22.121)-H,b-a,r+.021,.026,q,52,'BT')
    // Individual stones with a thin bed joint where successive rings meet.
    const n=27,kN=key?3:4
    let ds=b-a
    for(let k=0;k<kN;k++){
       let z0=a+ds*k/kN,z1=a+ds*(k+1)/kN
       for(let i=0;i<n;i++){
          let t0=(i+.003)/n,t1=(i+.997)/n
          let g=rand(.872,1.079)
          tint(g,()=>uv(rand(),rand(),()=>grid('aspen',2,2,(u,v)=>{
             let [x,y,X,Y]=arc(r-.002,q,mix(t0,t1,u))
             return [[c+x,H+y,mix(z0,z1,v)],[-X,-Y,0],u*.498,v*.403]
          },true)))
       }
    }
    archBand('aspen',c,H,a-.019,r-.021,.166,.085,q,56)
    mould('fossil',c,H,a-.066,r+.112,q,.023,56)
    for(let f of [-1,1]){
      block('aspen',c+f*(r+.344)-.315,c+f*(r+.344)+.315,10.126,H,a,b)
    }
 }
 for(let j of [-1,0,1]){
    let x=c+j*.887,y=19.438-.13*abs(j),r=j?.213:.326
    rod('shellstone',[x,y,14.111],[x,y,14.175],r+.04,22,r+.051,true)
    rod('night',[x,y,14.077],[x,y,14.121],r,22,r,true)
 }
 // Paired lamp supports and the suspended gold disc above the screen.
 for(let f of [-1,1]){
    rod('iron',[f*2.291,18.631,14.118],[f*2.291,9.974,14.116],.012,5)
    rod('iron',[f*2.291,11.361,14.116],[f*1.946,10.052,12.119],.016,5)
 }
}
export function highChoir(){
 group(domeX,0,domeZ,PI/2,()=>{
    for(let f of [-1,1]){
       sideGallery(f)
       piers(f)
    }
    doubled()
    tint(.945,()=>ribVault([[L,z0],[R,z0],[R,z1],[L,z1]],H,
      [19.882,19.673,20.004,19.626],20.354,
      {rad:.172,depth:.208,center:[.071,10.394],boss:.186,material:'rubblebed',rise:.108}))
    // Small solid between the last soffit and the eastern half-dome.
    archWall('rubblebed',.066,13.366,17.353,13.385,8.993,.441,4.409,1.628,.002,46,'B')
    block('terrace',-7.217,7.365,21.837,deck,6.321,16.918)
    // The last metre at the two returns projects on either side of the
    // apse. The lower abutments disappear behind the ambulatory vault.
    for(let f of [-1,1]){
       let x=f===1?6.494:-6.391
       box('sunstone',x,16.076,15.928,1.702,12.39,3.369,'B')
       box('terrace',x,deck-.236,16.029,1.706,.489,3.259)
       parapet('sunstone',x,deck,17.465,1.812,.432,.409)
       parapet('sunstone',x+f*.665,deck,15.893,.396,.409,3.419)
    }
    parapet('sunstone',.058,deck-.016,16.762,11.961,.413,.4)
    lamp(.124,15.324,10.775,16.916,3.121,[1,.935,.841])
 })
}
