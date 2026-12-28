import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {capital} from './capital.mjs'
import {withSeed} from './geom.mjs'
const X=20.627,Z=16.391
function pier(){
 group(X,0,Z,0,()=>{
    for(let f of [-1,1]){
       const z=f*.502
       group(.006*f,0,z,0,()=>{
          box('calPillar',0,.155,0,1.066,.308,1.012,'B')
          box('calPillar',0,.083,0,1.081,.155,1.026,'B')
          box('calPillar',0,.483,0,.941,.478,.987,'BT')
          box('calPaper',0,.718,0,.99,.081,1.011)
          box('calPillar',0,.855,0,1.063,.25,1.014)
          profile('calPaper',0,.935,0,[[0,.449],[.1,.449],[.136,.422],[.159,.383],[.193,.363],[.207,.327],[.217,.311],[.252,.292]],28)
          tube('calPillar',0,1.136,0,.302,.289,3.642,42,'TB')
          profile('calPaper',0,4.686,0,[[0,.291],[.027,.298],[.041,.313],[.052,.313],[.063,.289],[.086,.287]],36)
          capital(4.751,.284,.858,.911,'calPaper',true)
          // The abacus bears two rows of closely spaced leaves with
          // a continuous square cornice above both capitals.
          box('calPaper',0,5.691,0,.988,.19,.997)
          ring(0,5.607,0,0,4,()=>{
             for(let j=0;j<7;j++){
               let x=(j-3)*.139
               let A=(a,k)=>[x+.062*cos(a)*k,.013+.15*sin(a)*k,.506+.01*sin(a)]
               grid('calPillar',8,6,(u,v)=>[A(u*PI,v),[0,0,1],u*.11,v*.157],true)
               coil('white',Array.from({length:12},(_,i)=>A(i*PI/11,.968)),.008,5)
               for(let h of [-1,0,1])ellipsoid('calPaper',x+h*.026,.054,.517,.012,h?.041:.069,.009,6,6)
             }
          })
       })
    }
    box('calPaper',0,5.831,0,1.122,.104,2.107)
    box('calPillar',0,5.89,0,1.148,.045,2.146)
 })
}
export function calvarySupport(){withSeed(90376,()=>grain(.439,pier))}
