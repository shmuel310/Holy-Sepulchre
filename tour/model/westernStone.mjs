import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {churchXZ,chapelUV,bapt,james,forty,gateV,gateU,wellU,wellV,jamesDoor,fortyDoor,divergence,wingYaw,intoForty} from './westernFrame.mjs'

// Crop one of nine different blocks, adjusted to the cut width.
// Texture reference w0-01. The dimensions of each individual
// block and the breaks of the courses are an interpretation.
export const stoneFace='westQuoin',dressed='chLime',bonds='chJoint'
export function ashlar(x0,x1,y0,y1,z,gain=1,wear=.013,m=stoneFace){
 let w=x1-x0,h=y1-y0,s=min(w*.14,h*.13,wear)
 if(s<.00015)return
 let p=floor(rand(0,9)),ix=p%3,iy=floor(p/3)
 let a=rand(.017,.155),b=rand(.801,.973),d=rand(.024,.129),e=rand(.814,.967)
 let u=(ix+a)/3,v=1-(iy+d)/3,U=(ix+b)/3,V=1-(iy+e)/3
 if(rand()<.52)[U,u]=[u,U]
 if(rand()<.6)[v,V]=[V,v]
 function corners(r,Z){
    let a=x0+r,b=x1-r,d=y0+r,e=y1-r
    let pt=(x,y)=>[x+rand(-.41,.41)*r,y+rand(-.41,.41)*r,Z+rand(-.334,.334)*r]
    return [pt(a,d),pt(b,d),pt(b,e),pt(a,e)]
 }
 const A=corners(0,z-s*.99-.0068)
 const B=corners(s,z)
 tint(gain,()=>{
    quad(m,...B,max(.27,min(.546,w*.72)),[u,V,U,v])
    for(let i=0;i<4;i++){
      let j=(i+1)%4
      quad(dressed,A[i],A[j],B[j],B[i],.91)
    }
 })
}
// Limit the relief to the visible side. The supporting wall remains
// part of the horizontal section even when the dressings are hidden.
export function stones(x0,x1,y0,y1,z=0,w=.56,h=.354,settings={}){
 let {padding=.0071,gain=1,wear=.013,omit=()=>false,spread=.141,back=true}=settings
 if(x1-x0<.016||y1-y0<.016)return
 if(back)panel(bonds,(x0+x1)*.5,(y0+y1)*.5,z-.006,x1-x0,y1-y0,.522)
 let y=y0,r=0
 while(y<y1-.025){
   let Y=min(y1,y+rand(.824,1.156)*h)
   if(y1-Y<h*.543)Y=y1
   let x=x0
   while(x<x1-.026){
      let X=min(x1,x+rand(.595,(x===x0&&r%2===0)?.947:1.453)*w)
      if(x1-X<w*.431)X=x1
      if(!omit(x,X,y,Y))ashlar(x+padding,X-padding,y+padding,Y-padding,z+rand(-.005,.008),gain*rand(1-spread,1+spread),wear*rand(.612,1.42))
      x=X
   }
   y=Y;r++
 }
}
export function frieze(x,y,z,r,w,d,q=0,n=15,m=dressed,gain=1){
 let gap=.0017/(r+.36)
 for(let i=0;i<n;i++){
   let t=(i+.5)/n,R=i*2+1===n?w*1.15:w
   let a=max(0,i/n+gap),b=min(1,(i+1)/n-gap)
   let l=rand(.953,1.054)*R
   let front=z+rand(-.004,.007)+(i*2+1===n?.012:0)
   tint(rand(.848,1.145)*gain,()=>archBand(m,x,y,front-d/2,r+rand(-.007,.004),l,d,q,2,a,b,'K'))
 }
}
