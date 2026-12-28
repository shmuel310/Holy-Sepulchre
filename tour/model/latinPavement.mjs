import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
// Black and white pavement beside the Franciscan chapel. Pattern
// estimated independently of the Harvey plan, fitting three photographs
// of the two disks, jambs, and Rotunda plinths no. 2 and 3 (nfloor.py).
// A count of 24 wedges is corroborated by the angular peak in both views.
mat('latinEbony',0x242126,'marble',.887,{metal:.146,matte:.236,variation:.611})
mat('latinBianco',0xe3ddd4,'marble',1.117,{metal:.173,matte:.273,variation:.788})
const W='latinBianco',B='latinEbony',S=.173,mid=13.75,l=9.04
function slab(m,fn){
 const light=m===W?rand(.905,1.034):rand(.826,1.057)
 tint(light,()=>uv(rand(-1,1),rand(-1,1),fn))
}
function rect(m,x0,x1,z0,z1,cols=1,rows=1,h=.022){
 let w=(x1-x0)*S/cols,d=(z1-z0)*S/rows
 for(let u=0;u<cols;u++)for(let v=0;v<rows;v++)
   slab(m,()=>plane(m,x0*S+(u+.5)*w,h,z0*S+(v+.5)*d,w-.003,d-.003,.349))
}
function band(m,a,b,segments,start){
 let r=a*S+.001,h=(b-a)*S-.002
 for(let i=0;i<segments;i++){
  let gap=.0028/(r+h/2),A=start+i*tau/segments+gap/2
  slab(m,()=>disk(m,0,.022,0,r+h,ceil(120/segments),true,r,A,tau/segments-gap,.266))
 }
}
function roundel(f){
 group(0,0,mid*S*f,0,()=>{
   // The framing strips are tangent to the outside of each roundel.
   // Each spandrel is cut on the arc of the last band.
   ring(0,0,0,0,4,()=>{
     let a=l*S-.001,b=(l-1.01)*S
     rect(B,1.01-l,l,l-1.01,l,6)
     slab(W,()=>grid(W,11,3,(s,t)=>{
       let u=mix(Math.acos((b-.001)/a),PI/4,s)
       let r=mix(a+.002,(b-.001)/cos(u),t)
       let x=r*sin(u),z=r*cos(u)
       return [[x,.022,z],UP,x,-z]
     },true))
     slab(W,()=>grid(W,11,3,(s,t)=>{
       let u=mix(Math.acos((b-.001)/a),PI/4,s)
       let r=mix(a+.002,(b-.001)/cos(u),t)
       let x=-r*sin(u),z=r*cos(u)
       return [[x,.022,z],UP,x,-z]
     }))
   })
   let radii=[3.866,4.844,6.202,7.186,8.12,l]
   for(let j=0;j<5;j++)band(j%2?W:B,radii[j],radii[j+1],j<2?12:16,.049+j*.034)
   if(f===1)slab(W,()=>disk(W,0,.022,0,3.858*S,88,true,0,0,tau,.262))
   else{
    band(W,3.389,3.866,8,.041)
    disk(W,0,.022,0,1.221*S,56,true,.548*S)
    disk(B,0,.022,0,.534*S,48)
    for(let i=0;i<24;i++){
      let a=(i-.5)*tau/24+.094,b=a+tau/24
      for(let j=0;j<2;j++){
        // The pale pieces widen towards the outside. Each dark piece
        // tapers almost to a point at the small white annulus.
        let m=j?W:B
        slab(m,()=>grid(m,4,3,(s,t)=>{
          let r=mix(3.381,1.234,t)*S,u=mix(.019,.028,t)
          let v=j?mix(b-u+.002,b+u-.002,s):mix(a+u+.002,b-u-.002,s)
          let x=sin(v)*r,z=cos(v)*r
          return [[x,.022,z],UP,x,-z]
        }))
      }
    }
   }
 })
}
export function latinPaving(){
 // atan2 estimate from image lines, clockwise from plan east
 group(6.881,0,-16.297,.019,()=>{
   plane('grey',0,.019,0,26.58*S,50.53*S,.291)
   for(let f of [-1,1])roundel(f)
   const g=mid-l,b=3.687,c=3.713
   for(let f of [-1,1])group(0,0,0,f===1?0:PI,()=>{
     // Framed Greek cross between the two commemorative circles
     rect(W,-l,l,b,g,6)
     rect(B,-c,c,b-1,b,2)
     rect(B,c-1,c,1-b,b-1,1,2)
     rect(B,-.496,.496,.501,b-1)
     rect(B,1-c,-.496,-.5,.5)
     rect(W,.496,c-1,.5,b-1)
     rect(W,1-c,-.496,.5,b-1)
     rect(W,c,c+.96,-b,b,1,2)
     rect(B,c+.96,l,b-1,b)
     rect(B,c+.96,l,-b,1-b)
     rect(B,l-1,l,1-b,b-1,1,2)
     rect(B,c+.96,c+1.96,1-b,b-1,1,2)
     rect(B,c+1.96,l-1,-.5,.5)
     rect(W,c+1.96,l-1,1-b,-.5)
     rect(W,c+1.96,l-1,.5,b-1)
     let p=mid+l
     rect(W,l,10.02,-p,p,1,13)
     rect(B,10.02,11.01,-p,p,1,13)
     rect(W,11.01,13.18,-p,p,1,11)
     rect(W,-13.18,13.18,p,p+1,8)
     rect(B,-13.18,13.18,p+1,p+2.01,8)
     rect(W,-13.18,13.18,p+2.01,25.25,7)
     if(f<0)rect(B,13.18,14.17,-24.8,24.8,1,11)
   })
   rect(W,-.496,.496,-.499,.499)
 })
}
