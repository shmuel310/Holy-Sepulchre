import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

// Lutheran Church of the Redeemer, for the skyline from Deir es-Sultan.
// Dimensions are approximate. The closer tower bearing is taken from the
// terrace plates. The base position also allows for the adjoining OSM
// roof. Only the upper north elevation has photo-derived control points.
const pale='citylime',stone='citywall',dark='citydark',recess='cityglass',white='dressing'
const X=68.711,Z=82.08,az=-.1443
function bellLevel(){
 for(let j=0;j<4;j++)group(0,0,0,j*PI/2,()=>{
    // A pair of arches recessed within a blind arcade of seven lancets.
    for(let i=-3;i<=3;i++){
      let u=i*.639
      windowArch(u,31.164,3.168,.587,.845,{q:.75,nx:0,n:8,trim:.05,m:stone,glass:'cityash'})
      box(pale,u-.306,31.301,3.251,.092,.35,.198,'K')
    }
    for(let s of [-1,1]){
       archWall(pale,s*.853,27.581,2.557,1.706,3.641,.899,.677,2.313,0,14,'LRBT')
       archBand(stone,s*.853,29.894,3.009,.686,.22,.084,0,12,0,1,'KB')
       box(stone,1.672*s,28.679,3.014,.298,2.235,.123,'K')
       box(white,1.706*s,29.856,3.049,.417,.169,.183)
       box(pale,2.487*s,29.908,2.61,1.607,4.838,1.328)
       box(stone,2.451*s,29.96,3.304,1.195,4.587,.091)
       box(white,1.834*s,27.492,3.148,.399,.223,.458)
       rod('cityblue',[s*.37,27.693,2.382],[s*1.278,29.939,2.401],.049,4)
    }
    profile(white,0,27.518,3.038,[[0,.271],[.19,.239],[.22,.176],[.27,.211],[.326,.157],[1.985,.143],[2.031,.173],[2.075,.153],[2.293,.252]],9)
    box(pale,0,29.886,3.061,.537,.2,.526)
    for(let d of [28.014,28.656])box('cityblue',0,d,2.671,3.021,.062,.05)
    box(pale,0,27.426,3.069,3.96,.251,.674)
    box(white,0,27.532,3.193,3.867,.105,.527)
    // The observation gallery is divided into four narrow lights.
    for(let n=0;n<4;n++){
       let x=(n-1.5)*1.064
       archWall(stone,x,32.963,2.741,1.064,2.139,.615,.424,1.282,0,9,'LRBT')
       for(let k=-2;k<=2;k++){
          let h=1.641-.044*k*k
          box('cityblue',x+k*.155,32.954+h/2,2.891,.024,h,.028,'BT')
       }
       for(let y of [33.18,33.952])box('citydark',x,y,3.041,.981,.045,.051)
       if(n===0)continue
       cyl(white,x-.532,32.871,3.055,.104,1.36,8,'')
       cyl(white,x-.532,34.145,3.054,.159,.164,8)
    }
    for(let s of [-1,1])box(stone,s*2.621,34.021,2.746,1.012,2.187,.778)
    for(let i=-5;i<=5;i++)box(white,i*.572,35.221,3.167,.239,.312,.442)
 })
 for(let h of [25.676,32.478,35.448]){
   let w=h===35.448?6.974:6.761
   box(pale,0,h,0,w,.237,w)
   box(stone,0,h+.117,0,w+.267,.131,w+.267)
 }
 box(pale,0,26.507,0,6.548,1.591,6.548)
 box(stone,0,32.712,0,6.478,.541,6.478)
 box(recess,0,32.326,0,5.36,.13,5.36)
 box(recess,0,34.948,0,5.212,.116,5.212)
}
function spire(){
 // Flat faces, fine stone courses, pronounced kick at the eaves.
 const rings=[[35.614,3.587],[36.259,3.171],[36.996,2.891],[43.238,.06]]
 for(let side=0;side<4;side++)group(0,0,0,side*PI/2,()=>{
   for(let q=0;q<3;q++){
     let [y,r]=rings[q],[Y,R]=rings[q+1],normal=unit([0,r-R,Y-y])
     tint([.794,.836,.916],()=>grid('cityash',3,q===2?5:1,(s,t)=>{
       let x=(2*s-1)*mix(r,R,t),v=mix(y,Y,t)
       return [[x,v,mix(r,R,t)],normal,x,v]
     }))
     rod('cityash',[r,y,r],[R,Y,R],.064,5)
   }
 })
 sphere(pale,0,43.464,0,.25,10,6)
 group(0,43.604,0,PI*.5,()=>cruciform('cityblue',0,0,0,1.469,.909,.095,true))
}
function crossing(){
 group(96.596,0,76.741,-.117,()=>{
    cyl(pale,0,13.147,0,6.241,6.214,16)
    ring(0,14.313,0,6.119,12,()=>{
       windowArch(0,.215,.155,1.143,3.604,{q:0,nx:0,glass:recess,m:pale})
       box(stone,1.476,2.22,-.048,.292,4.669,.519)
    })
    cyl(stone,0,18.719,0,6.483,.338,24)
    cyl(pale,0,19.057,0,6.551,.291,24)
    ellipsoid('citydark',0,19.321,0,6.497,5.569,6.497,36,12,0,PI/2)
    sphere(white,0,24.917,0,.207,9,7)
    cruciform('cityblue',0,25.061,0,1.243)
 })
}
export function redeemer(){
 group(X,0,Z,az,()=>{
    box(pale,0,12.921,0,6.513,25.952,6.517)
    ring(0,0,0,0,4,()=>{
      for(let k=-2;k<=2;k++)windowArch(k*.971,22.876,3.265,.656,1.866,{q:0,trim:.092,m:stone,glass:recess,nx:0,n:9})
      for(let k of [12.948,19.941])box(stone,0,k,3.23,6.736,.239,.332)
      windowArch(0,16.268,3.266,.831,2.09,{q:.164,m:stone,glass:recess,nx:0,n:10})
    })
    bellLevel()
    spire()
    box(stone,3.263,6.974,-4.048,7.423,14.297,6.822)
 })
 crossing()
}
