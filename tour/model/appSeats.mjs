import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
mat('apSeat',0xa5623b,'veneer',.762,{variation:1.188,matte:.619,metal:.099})
const wood='apSeat',dark='richOak'
function pew(x,z,h){
  group(x,-.147,z,PI,()=>{
   box(wood,0,.434,0,h,.053,.324,'',.369)
   box(wood,0,.787,-.156,h,.096,.053)
   box(wood,0,.705,-.156,h-.008,.064,.044)
   box(dark,0,.677,-.156,h-.007,.016,.047)
   for(let f of [-1,1]){
     let v=(h/2-.067)*f
     let l=[v,.043,-.147],k=[v,.861,-.179]
     rod(wood,l,k,.036,8,.034,true)
     rod(wood,[v,0,.134],[v,.424,.122],.031,8)
     box(wood,v,.269,0,.038,.039,.276)
     box(dark,v,.039,-.146,.051,.066,.051)
     box(wood,v,.623,.01,.057,.044,.392)
     rod(wood,[v,.456,.125],[v,.625,.164],.016,8)
   }
   box(dark,0,.216,-.154,h-.148,.041,.056)
  })
}
export function appSeats(){
 for(let i=0;i<6;i++){
   // Broad benches in the central bay with aisles on both sides.
   // A crossing at the eastern end gives access from the entrance.
   if(i!==0)pew(.018,3.215+.722*i,1.81)
   if(i!==0&&i<5)pew(2.542,3.215+.722*i,.918)
 }
 for(let i=0;i<2;i++)pew(-2.283,6.266+.717*i,1.016)
 group(-2.648,-.148,3.502,PI/2,()=>{
  for(let f of [-1,1])box(dark,f*1.038,.227,0,.086,.438,.314)
  box('organWalnut',0,.453,0,2.243,.056,.369)
 })
 group(2.863,-.152,3.491,-PI/2,()=>{
  for(let f of [-1,1])box(dark,f*.26,.224,0,.085,.448,.303)
  box(dark,0,.454,0,.742,.061,.35)
 })
}
