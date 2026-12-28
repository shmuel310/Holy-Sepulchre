import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {fabric,smooth} from './courtKit.mjs'
import {courtLevel as elevation} from './roofFrame.mjs'

// These origins and bearings are also used to rectify the two source
// photographs onto the fitted court surface in bake/flags.cpp.
function plate(x,z,a,w,h){
 return [.5+(x*cos(a)+z*sin(a))/w,.5-(z*cos(a)-x*sin(a))/h]
}
export function laneUV([x,y,z]){
 let dx=x+4.679,dz=z-12.386
 return plate(dx,dz,-.05,2.604,1.863)
}
function stoneUV([x,y,z]){
 let dx=x+10.213,dz=z+.622
 return plate(dx,dz,.148,2.752,4.141)
}
// Iron bars, lapped on the downhill side. Constrain both slope and
// orientation by the corners of the frame in six different photographs.
function grate(){
 group(-5.3828,-.3934,-6.6066,-.145,()=>{
   function bar(m,x,z,y,w,d,h){
     let p=(s,t,r)=>{
       let u=x+w*(s-.5),v=z+d*(t-.5)
       return [u,y-.126*u-.035*v+h*r,v]
     }
     let a=p(0,0,1),b=p(1,0,1),c=p(1,1,1),d0=p(0,1,1)
     quad(m,a,d0,c,b)
     let f=p(0,0,0),g=p(1,0,0),k=p(1,1,0),l=p(0,1,0)
     quad(m,f,l,d0,a);quad(m,l,k,c,d0);quad(m,k,g,b,c);quad(m,g,f,a,b)
   }
   bar('lead',0,0,-.055,.414,.454,.063)
   bar('night',0,0,.007,.365,.402,.003)
   for(let i of [-1,1]){
     bar('iron',i*.182,0,-.017,.025,.438,.045)
     bar('iron',0,i*.207,-.014,.34,.024,.042)
   }
   for(let i=1;i<7;i++)bar('iron',0,(i-3.5)*.055,.009,.352,.016,.018)
   for(let i=1;i<5;i++)bar('iron',(i-2.5)*.068,0,.01,.021,.411,.021)
 })
}
// Two low rectangular stones along the west range. Wear at the long
// edges of the northern stone leaves a nearly semicircular section.
function pier(x,y,z,a,w,d,h,arched){
 let s=rand(3,8),k=rand(9,35)
 group(x,y,z,a,()=>{
   const segment=(u,v)=>{
     let q=u*2-1,r=v*2-1
     let cut=pow(abs(q),16),corner=pow(abs(r),18)
     let px=w*.5*q*(1-.059*corner+.014*cos(r*21+s)+.018*sin(r*7-k))
     let pz=d*.5*r*(1-.034*cut+.006*cos(q*14-k)+.009*sin(q*22+s))
     let pits=.0027*cos(22*q+s+13*r)*sin(k+44*r)+.002*sin(k*q+17*r)
     let py=pits-.012*corner-.009*cut-.010*q-(arched?.008:.004)*r
     if(arched)py-=.047*pow(abs(q),5)+.017*(1-r*r)*cos(2*q+1.4)
     return [px,py,pz]
   }
   let uv=p=>[p[0]-p[1]-.261,p[1]-p[2]+1.593]
   fabric('carving',18,38,segment,uv,true)
   for(let j=0;j<4;j++){
     function side(u,t){
       let p=[()=>segment(1-u,0),()=>segment(1,1-u),()=>segment(u,1),()=>segment(0,u)][j]()
       let a=1-t,bulge=1+.043*a+.02*cos(u*17+k)*a+.009*cos(32*u-11*t)*a
       return [p[0]*bulge,mix(-h,p[1],t),p[2]*bulge]
     }
     tint(.887,()=>fabric('oldcut',j%2?38:18,5,side,uv))
   }
   if(!arched){
     for(let d of [-.128,.046]){
       let p=segment(.5,.5+d/.572)
       for(let r of [.022,.018,.012]){
         let c=1-.014/r
         disk(r===.022?'char':'pitch',.007*c,p[1]+.003+.002*c,d,r,16)
       }
     }
   }
 })
}
export function paving(){
 // Eight connected panels. The inner edge follows the open light well,
 // the two square boundaries are the lane mouth and the edge of the roof.
 for(let j=0;j<4;j++){
   let r=PI*.5*j
   function at(u,t,outer){
     let b=(u-.5)*PI*.5,a=r+b
     let R=outer?mix(8.644,16.232,t)/cos(b):mix(3.093,8.644/cos(b),t)
     let x=R*sin(a),z=R*cos(a)
     // Locally bed the ironwork in a shallow recess. This also keeps
     // the high edge clear of the slope on the coarse walking surface.
     let d=max(abs(x+5.3828),abs(z+6.6066))
     return [x,elevation(x,z)-.022*smooth(d,.463,.212),z]
   }
   for(let outer of [false,true]){
     let lane=j===0&&outer
     grid(lane?'wornFlags':'terrace',128,outer?56:64,(u,t)=>{
       let p=at(u,t,outer),[x,y,z]=p,d=.079
       let n=unit([elevation(x-d,z)-elevation(x+d,z),2*d,elevation(x,z-d)-elevation(x,z+d)])
       return [p,n,...(lane?laneUV:stoneUV)(p)]
     },true)
   }
   grid('rough',128,2,(u,t)=>{
     let a=at(u,1,true);a[1]=mix(-.617,a[1],t)
     return [a,[sin(r),0,cos(r)],u*32.46,a[1]]
   })
 }
 withSeed(298,()=>{
   grate()
   pier(-8.667,-.015,-3.001,-.088,.347,.686,.184,true)
   pier(-9.056,.068,1.943,-.137,.335,.572,.186,false)
 })
}
