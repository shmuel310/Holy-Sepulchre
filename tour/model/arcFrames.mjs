import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {northPiers as P} from './arcColumns.mjs'
import {carving} from './crossSupports.mjs'
import {facing} from './magRoom.mjs'
const cast='ntLight',core='ntSkin',dust='ntDark',chip='ntBlock',pale='ntBand'
// Module carries round shafts grouped around piers (Harvey's ground plan)
// and two rows of arches of different height behind the high north vault.
function stem(x,z,r,y0,y1,cap=.562){
 box(chip,x,y0*.5,z,2.87*r,y0,r*2.88,'B')
 profile('ntLight',x,y0-.126,z,[[-.02,1.42*r],[.036,1.43*r],[.069,1.35*r],[.092,1.33*r],[.124,1.1*r],[.152,r*1.11],[.193,1.185*r],[.208,r]],21)
 let H=y1-cap-y0-.058,N=ceil(H/.64)
 for(let i=0;i<N;i++){
   let h=H/N,Y=y0+.061+i*h
   uv(rand(),rand(),()=>tint(rand(.88,1.043),()=>{
    tube(i%4?cast:chip,x,Y,z,r,r-.002,h-.006,24,'BT')
   }))
   if(i)cyl(core,x,Y-.006,z,r-.009,.014,18,'')
 }
 carving(x,z,r,y1-cap,cap,r<.311)
}
function stoneMass(x0,x1,z0,z1,top,h,y0=0,mix=[chip,'ntSkin','ntLight','ligature']){
 let t
 for(let y=y0;y<top-.001;y+=t){
   t=rand(.369,.571)
   if(y+t+.232>top)t=top-y
   let d=rand(.001,.009),mat=pick(mix)
   uv(rand(),rand(),()=>tint(rand(.914,1.093),()=>{
     block(mat,x0-d,x1+d,y+.002,y+t-.002,z0-d,z1+d,'',.42)
   }))
 }
 block(core,x0+.013,x1-.013,y0,top,z0+.013,z1-.013,'TB')
 if(h)cornice((x0+x1)/2,(z0+z1)/2,top,x1-x0,z1-z0,cast)
}
function gathered(west){
 let [x,z]=west?P.west:P.large
 let dir=west?1:-1
 // Different rectilinear cores. The bases project under the colonnettes.
 stoneMass(x-.781,x+.745,z-.811,z+.871,5.589,false,.596,[chip,'ntDark',core,chip])
 stoneMass(x-.482,x+.492,z-1.144,z+1.054,5.446,false,.599,[chip,cast,chip])
 stoneMass(x-.962,x+.941,z-.389,z+.534,5.583,false,.618,[chip,dust,chip])
 for(let [w,d] of [[1.741,1.967],[1.29,2.484],[2.197,1.469]]){
   let e=rand(0,.011)
   box(core,x,.287+e,z,w,.574,d,'B')
   box(cast,x,.602+e,z,w+.028,.096,d+.079)
   box(chip,x,.661+e,z,w-.061,.051,d+.049)
 }
 // The slender south and lateral faces follow the higher vault.
 const b=west?-.089:.051
 for(let [u,v,w,top,cap] of [[.402,1.028,.196,13.931,.514],[.765,.672,.224,13.931,.612],[-.394,.982,.235,5.478,.611],[-.908,.224,.293,5.539,.637],[-.75,-.649,.248,5.835,.617]]){
   let x0=x+dir*u,z0=z+v+b
   stem(x0,z0,w,.625,top,cap)
 }
 let [a,c]=west?P.westSpur:P.eastSpur
 stem(a,c,west?.332:.391,.592,6.155,west?.919:.955)
 if(!west){
   let [l,d]=P.eastBack
   stem(l,d,.294,.618,5.223,.582)
 }
 for(let [w,d,t] of [[1.628,1.86,5.392],[1.805,1.557,5.501],[1.218,2.19,5.452]]){
   box(cast,x,t-.103,z,w,.173,d)
   box('ntBand',x,t-.035,z,w+.124,.059,d+.108)
 }
 block('dressed',x-.816,x+.803,5.271,6.378,z-.808,z+.863,'BT')
 let u=west?15.109:25.455,v=west?16.619:27.557
 block('basilica',u,v,5.398,14.217,-14.017,-13.068)
 if(!west)block('basilica',27.321,28.519,5.447,9.680,-15.64,-13.235)
}
export function archRun(x0,z0,x1,z1,{y=5.203,m=chip,s=.278,q=.084,rise=0,top=9.344,width=.782,trim=.29,joints=true,num=17,face=core,hood=false}={}){
 link(x0,z0,x1,z1,w=>{
    let r=w/2-s
    if(rise)q=max(-.417,.5*((rise/r)**2-1))
    archWall(m,0,y-.031,0,w+.01,top-y+.034,width,r,.031,q,24,'BTRL')
    archBand(face,0,y,0,r-.019,trim,width+.037,q,32,0,1,'T')
    if(joints)for(let j=0;j<num;j++){
       let a=(j+.021)/num,b=(j+.981)/num
       let mat=pick([face,cast,m,m,chip])
       uv(rand(),rand(),()=>tint(rand(.911,1.049),()=>{
         archBand(mat,0,y,.003,r-rand(.021,.032),trim+rand(-.004,.027),width+rand(.045,.073),q,2,a,b)
       }))
    }
    if(hood){
      archBand(cast,0,y,width*.5+.055,r+trim-.056,.116,.074,q,34,0,1,'K')
      mould('fossil',0,y,width*.5+.091,r+trim+.016,q,.046,38,7)
    }
 })
}
function lower(){
 // Lower family. The skew is visible from below in the change of
 // alignment between the gallery and the two great archivolts.
 const stations=[[12.014,-14.504],P.westBack,P.square,P.basket,P.east,P.eastBack,P.short,[33.507,-15.971]]
 let ys=[4.963,5.21,5.548,5.622,5.391,5.207,5.058]
 for(let i=0;i<stations.length-1;i++){
   let A=stations[i],B=stations[i+1],g=i===0||i>=5
   let y=ys[i]
   archRun(...A,...B,{m:core,y,s:i===0?.436:.274,face:chip,trim:g?.377:.314,width:i===0?.905:.817,rise:[2.162,1.251,1.261,1.221,1.212,1.671,1.671][i]})
 }
 // Tall square pier interrupts the inner arcade only.
 let [x,z]=P.square
 stoneMass(x-.452,x+.449,z-.638,z+.634,4.959,true,0,[core,chip,dust])
 for(let [h,w,t]of [[4.564,.952,.097],[4.658,1.047,.094],[4.754,1.004,.061],[4.933,1.064,.051]]){
   box(cast,x,h,z,w,t,w+.296)
 }
 stoneMass(x-.327,x+.381,z-.499,z+.596,5.561,false,4.917,[core,chip])
 // Tail blocks at the high and low springings.
 for(let [i,y0,hw]of [[1,5.039,.287],[3,5.165,.292],[4,5.043,.28],[5,5.205,.311],[6,5.021,.276]]){
   let [a,b]=stations[i],h=max(ys[i-1],ys[i])+.027
   group(a,0,b,.078,()=>{
     block(chip,-hw-.009,hw+.008,y0,h,-.452,.455)
     box(core,0,y0+.046,.002,2*hw+.102,.083,.928,'T')
     box(cast,0,y0+.013,.003,2*hw+.141,.039,.955)
     box(chip,0,y0+.088,.002,2*hw+.041,.022,.903)
   })
 }
 // A single stone stands at the hood of the west square pier.
 block(core,12.011,12.347,.031,5.247,-15.79,-13.924)
 stoneMass(32.99,33.732,-16.439,-15.341,5.25,true)
 stoneMass(33.463,34.118,-16.604,-15.813,5.26,false)
}
function higher(){
 const [x,z]=P.acanthus
 // The broad leaf capital supports two independent, slightly pointed
 // openings, their roll and voussoirs oversailing the earlier row.
 archRun(16.918,-14.101,x,z,{s:.443,m:'basilica',face:'ntLight',width:.927,y:6.143,top:9.216,rise:2.322,hood:true,trim:.283,num:23})
 archRun(x,z,26.424,-14.267,{s:.457,m:'basilica',face:'ntLight',width:.957,y:6.143,top:9.227,rise:2.384,hood:true,trim:.285,num:25})
 // Narrower side-aisle supports at the ends of the transept.
 for(let [x,A,B] of [[16.358,-13.166,-7.384],[25.826,-13.164,-7.396]])for(let z of [A,B]){
   if(z< -9){
      let east=x>21,t=east?.502:-.231
      stoneMass(x-.371,x+.415,z-.372,z+.272,5.464,false,.216,[core,chip,cast])
      stoneMass(x+t-.471,x+t+.475,z-.505,z+.122,5.607,false,.211,[chip,cast])
      box(chip,x+t*.541,.223,z-.081,east?1.642:1.337,.443,1.027,'B')
      box(cast,x+t*.54,5.263,z-.061,east?1.638:1.376,.28,1.111)
      box(pale,x+t*.54,5.404,z-.061,east?1.753:1.421,.13,1.187)
      if(east)stem(25.942,-13.016,.255,.642,5.411,.48)
      continue
   }
   stoneMass(x-.344,x+.35,z-.187,z+.676,5.607,false,0,[core,chip])
   box(cast,x,5.346,z,.859,.188,1.228)
   box(pale,x,5.421,z,.929,.068,1.246)
   box(chip,x,.169,z,.899,.334,1.112,'B')
 }
}
export function transeptPiers(){
 gathered(true)
 gathered(false)
 lower()
 higher()
}
