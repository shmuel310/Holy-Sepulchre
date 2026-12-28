import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRecord} from './geom.mjs'
// The underside is visible from close below. Each plume of the bell is
// cut in a separate swept patch, with a ridged blade and turned-down tip.
// The lateral profile is from photographs of today's Anastasis capitals.
// Dimensions are normalised to a bell height, not restoration drawings.
function patch(m,U,V,at,flip=false){
 const e=.00017
 grid(m,U,V,(s,t)=>{
   let ds=minus(at(min(1,s+e),t),at(max(0,s-e),t))
   let dt=minus(at(s,min(1,t+e)),at(s,max(0,t-e)))
   return [at(s,t),unit(flip?crossP(dt,ds):crossP(ds,dt)),s*.38,t*.59]
 },flip)
}
// On this bell each fan is a continuous sheet of corrugations. Valleys
// gather at the root, then spread and turn out under the rolled tips.
// The outer borders return into the bell, including the underside.
function spray(m,neck,a,h,corner,low,rich){
 const W=low?.391:.397,peak=low?.453:corner?.801:.704
 const basal=neck*(low?1.068:1.009)
 const core=low?neck*1.097:corner?1.298*a:a*.983
 const off=h*(low?.103:corner?.112:.097)
 const lo=low?.125:.176
 const curves=rich?32:24
 function pos(s,t){
   let u=s*2-1,q=abs(u),k=sin(t*PI*.5)
   let hang=max(0,(t-.755)/.245)
   let A=W*u*(.812+.171*t+.016*sin(PI*t)-.044*hang)
   let r0=basal-(low?.072:.046)*h*(1-k),r1=core+off
   if(corner)r1*=1-.191*pow(q,1.66)
   let z=mix(r0,r1,t**(low?1.312:1.661))+.034*h*k
   let phase=(q*3.82+.317*sin(q*PI)*(1-t))*PI
   // A broad recurved central vein, with serrations either side.
   let ridges=(.5+.5*cos(phase*2))**.581
   let main=max(0,cos(min(PI,q*3.588*PI)))
   let edge=1-max(0,q-.853)/.147
   let valley=(1-ridges)**2
   z+=h*(.023*ridges+.021*main-.016*valley)*k*edge
   z-=h*(low?.031:.048)*q*q*hang
   let H=peak-(.022*valley+.016*(1-main))*k-.037*q**2
   let y=h*(lo+(H-lo)*(t+.125*sin(t*PI))-(low?.065:.088)*hang*hang)
   y-=h*.009*valley*k
   return [z*sin(A),y,z*cos(A)]
 }
 const n=rich?12:9
 patch(m,curves,n,pos)
 patch(m,curves,3,(s,t)=>{
    let [x,y,z]=pos(s,1),F=1-t
    let r=mix(hypot(x,z),neck*.985,t),A=Math.atan2(x,z)
    return [r*sin(A),y+h*.122*sin(.72*PI*t),r*cos(A)]
 })
 for(let f of [0,1])patch(m,2,n,(s,t)=>{
   let [x,y,z]=pos(f,t),r=mix(hypot(x,z),neck*.96,s),A=Math.atan2(x,z)
   return [r*sin(A),y+.031*h*s*t,r*cos(A)]
 },f===0)
}
function volute(m,rad,z,x,y,sgn){
 function at(s,t){
   let a=t*2.53*PI-.553
   let w=rad*(1.045-.766*t),dy=cos(a),dx=sin(a)*sgn
   const rt=w+rad*.158*cos(PI*s)
   return [x+dx*rt,y+dy*rt,z+.347*rad*sin(PI*s)+rad*(.22*t+.12)]
 }
 patch(m,6,24,at,sgn<0)
 rod(m,[x,y,z-.178*rad],[x,y,z+.469*rad],rad*.752,13,rad*.852,true)
 rod(m,[x,y,z+.396*rad],[x,y,z+.677*rad],rad*.291,10,rad*.181,true)
}
export function capital(y,neck,h=1.353,width=1.56,m='alabaster',rich=true){
 const a=width*.5,scale=h/1.353
 group(0,y,0,0,()=>{
   let v=neck,k=scale
   // Compound torus and its narrow lower fillet
   profile(m,0,0,0,[[0,v*.99],[.013*k,1.068*v],[.035*k,1.112*v],[.078*k,1.173*v],[.127*k,1.176*v],[.162*k,1.133*v],[.177*k,1.067*v],[.208*k,1.063*v]],32)
   // Bell broadens from a cylinder into four rounded corners.
   grid('fossil',48,9,(s,t)=>{
     let A=s*tau,x=sin(A),z=cos(A)
     let R0=mix(v*1.036,a*.911*min(1.223,1/max(abs(x),abs(z))),t*t)
     return [[R0*x,h*(.121+.792*t),R0*z],unit([x,-.407*t,z]),3.5*s,t]
   })
   // Smooth bell is also the core of the section.
   cutRecord(1,0,h*.13,0,h*.777,v*1.073,a*.963,24,0)
   ring(0,0,0,0,8,(i,A)=>{
     spray(m,v,a,h,i%2===1,false,rich)
     group(0,0,0,PI/8,()=>spray(m,v,a,h,false,true,rich))
   })
   ring(0,h*.162,0,0,4,()=>{
     // Broad upper corner curves avoid a visible joint below the scrolls.
     patch(m,12,7,(s,t)=>{
        let u=s*2-1,Y=t*.323+.516
        let q=mix(v*.858,a*.966,t**1.85)
        return [u*q,h*(Y-.162),q*(1-.127*(1-u*u))]
     })
     for(let s of [-1,1]){
       // The paired spirals pass up behind the upper corner leaves.
       let x=s*a*.75,z=a*.977
       volute(m,.124*k,z,x,h*.579,s)
       patch(m,3,6,(u,t)=>{
          let A=(1-t)*PI*.5,Y=h*(.318+.339*cos(A))
          return [x+s*(-.117*sin(A)-.132*(1-u))*k,Y+.048*u*k,z+k*t*.035-.065*u*k+.015*sin(PI*u)*k]
       },s<0)
     }
     // Curved sides of the abacus, with recessed beads and an angled edge.
     const P=[[.837,.965],[.858,1.019],[.899,1.019],[.911,.979],[.936,1.037],[.961,1.034],[.972,1.081],[1,1.081]]
     for(let i=0;i<P.length-1;i++){
      let [B,A]=P[i],[T,C]=P[i+1]
      patch(m,8,1,(s,t)=>{
        let u=2*s-1,d=a*mix(A,C,t)
        return [u*d,h*mix(B-.162,T-.162,t),d-a*(1-u*u)*.157]
      })
     }
     for(let j=-2;j<=2;j++){
       let x=j*.053*k
       ellipsoid(m,x,h*(.736-.009*j*j),a*.946,.053*k,h*.102,a*(.137-.011*abs(j)),7,5)
     }
   })
   box(m,0,.982*h,0,width*1.061,h*.036,width*1.061,'FBKLR')
   disk('fossil',0,.849*h,0,.859*a,24,false,v*.91)
 })
}
