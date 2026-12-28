import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing} from './geom.mjs'

// Section through the inner lining of the modern vault. The independent
// network of photographs gives a family of possible profiles. This one
// follows the section and the visible line of the rim at about 34 m.
export const lining={Y:20.638,R:10.622,H:13.063,O:2.168,base:21.836}
const {Y,R,H,O,base}=lining, archCrown=25.308
const phi=y=>Math.asin((y-Y)/H)
const f=(a,b,d=0)=>[(R-d)*sin(a)*cos(b),Y+(H-d)*sin(b),(R-d)*cos(a)*cos(b)]
const n=(a,b)=>unit([-sin(a)*H*cos(b),-R*sin(b),-cos(a)*H*cos(b)])
const tan=a=>[cos(a),0,-sin(a)]
const end=Math.acos(O/R)
const p=(a,y,d=0)=>f(a,phi(y),d)
const norm=(a,y)=>n(a,phi(y))
function rim(){
 // Serrated gilded annulus and forty-eight folded darts.
 const degree=tau/48, top=end-.002
 for(let i=0;i<48;i++){
   let a=i*degree
   const edge=s=>mix(58.67,66.76,s**.548)*rad
   for(let side of [-1,1]){
    grid('burst',10,15,(s,t)=>{
     const b=mix(edge(s),top,t),a0=a+side*s*degree*.5
     return [f(a0,b,.294),n(a0,b),clamp(s*.5*side+.5),(b-58.67*rad)/(top-58.67*rad)]
    },side>0)
    const q=(s,d)=>f(a+side*s*degree*.5,edge(s),d)
    grid('bronzeshade',10,1,(s,t)=>{
     const u=q(s,.294),v=q(s,.005),w=q(Math.min(s,.9999)+.0001,.294)
     return [interp(v,u,t),unit(mul(crossP(minus(w,q(min(s,.9999),.294)),minus(u,v)),side)),s*.463,.29*t]
    },side<0)
    const fold=(s,t)=>f(a+side*s*.031*t,mix(71.3*rad,top,t),.308+(.149-.143*s)*t)
    grid(side<0?'facet':'silkshadow',1,4,(s,t)=>{
     let A=a+side*s*.031*t,b=mix(71.3*rad,top,t)
     return [fold(s,t),unit(plus(n(A,b),mul(tan(A),side*.87))),s*.13,t*1.101]
    },side>0)
   }
 }
 profile('lead',0,0,0,[[33.062,O-.072],[33.23,O-.031],[33.289,O-.026],[33.326,O+.053],[33.397,O+.053]],96,0,tau,true)
}
// A folded plate has a lighter and a darker leaf on either side
// of the central rib. The plane normals follow the curved intrados.
function ray(angle){
 for(let side of [-1,1]){
  const sweep=[0,3.72*rad,7.92*rad],heights=[.206,.105,.149],low=[37.04,40.64,39.82]
  for(let i=0;i<2;i++){
    const a0=s=>angle+side*mix(sweep[i],sweep[i+1],s)
    const begin=s=>mix(low[i],low[i+1],s)*rad
    const depth=s=>mix(heights[i],heights[i+1],s)
    const face=(s,b)=>f(a0(s),b,depth(s))
    const lean=(i==0?.296:-.163)*side
    tint(i==0?(side<0?.701:.995):(side<0?1.025:.844),()=>grid('goldray',3,20,(s,t)=>{
      let b=mix(begin(s),67.43*rad,t),A=a0(s),N=unit(plus(n(A,b),mul(tan(A),lean)))
      return [face(s,b),N,(side*(s+i)*.363+1)*.5,(b-36*rad)/(32*rad)]
    },side>0))
    grid('bronzeshade',3,1,(s,t)=>{
      let q=face(s,begin(s)),u=f(a0(s),begin(s),-.01)
      let normal=unit(mul(crossP(minus(face(s+.001,begin(s+.001)),q),minus(q,u)),side))
      return [interp(u,q,t),normal,s*.58,t*.19]
    },side<0)
    if(i==1)grid('bronzeshade',1,18,(s,t)=>{
      let A=a0(1),b=mix(begin(1),67.18*rad,t)
      return [f(A,b,mix(-.01,heights[2],s)),mul(tan(A),side),s*.151,t*5.6]
    },side<0)
  }
 }
}
function star(a,b,size,material='radiant'){
 // A gilt inlay, a raised eight-pointed setting and a small stalk.
 let u=tan(a),v=unit(crossP(u,n(a,b))),P=f(a,b,.117),w=n(a,b)
 const q=(i,k,d)=>{
  let r=(i%2?.421:1)*k*size
  return plus(plus(P,mul(w,d)),plus(mul(u,sin(i*PI/8)*r),mul(v,cos(i*PI/8)*r)))
 }
 for(let i=0;i<16;i++){
   let p0=q(i,1,0),p1=q(i+1,1,0)
   let q0=q(i,.676,.023),q1=q(i+1,.676,.023)
   tri(material,plus(P,mul(w,.074)),q0,q1)
   tri('pearl',p0,p1,q1)
   tri('pearl',p0,q1,q0)
   let a0=q(i,1,-.053),a1=q(i+1,1,-.053)
   tri('bronzeshade',p0,a0,p1)
   tri('bronzeshade',a0,a1,p1)
 }
 rod('lead',f(a,b,0),P,size*.32,6)
}
function constellation(){
 for(let i=0;i<12;i++){
  let a=i*30*rad
  ray(a)
  for(let s of [-12,-6,0,6,12])star(a+s*rad,22.95*rad,.201)
  for(let s of [-7.24,0,7.24])star(a+s*rad,28.52*rad,.233)
  for(let s of [-5.74,5.74])star(a+s*rad,34.16*rad,.275)
 }
}

function votives(){
 // On each of the black-backed openings a brass yoke, five suspended
 // vessels on chains and a five by two band of filigree.
 const y=24.113,z=-.292
 box('chasedbrass',0,y,z,1.324,.081,.063)
 for(let j=-4;j<=4;j++){
   const x=j*.149
   if(j%2===0){
    let outer=abs(j)===4,mid=j===0,dy=outer?.728:mid?.796:.643
    let w=outer?.056:mid?.117:.086,b=y-dy
    if(outer||mid)rod('iron',[x,y+1.13,z],[x,y+.007,z],.012,4)
    for(let s of [-1,1])rod('rail',[x,y-.029,z],[x+s*.82*w,b+.052,z],.0072,4)
    rod('pearl',[x,y,z],[x,y,z+.054],.035,6,.017,true)
    profile(mid?'chasedbrass':'bronze',x,b,z,[[-.112,w*.312],[-.07,w*.678],[-.021,w*.969],[.043,w],[.077,w*1.077],[.091,w*.688]],10)
    cyl('chasedbrass',x,b+.069,z,w*1.045,.037,10,'T')
    if(!outer)sphere('chasedbrass',x,b-.108,z,.037,6,4)
   }else{
    box('iron',x,y,z+.034,.109,.047,.027,'K')
   }
 }
}
function lunettes(){
 // Intrados at the bottom of the cap. Each reveal has its own curved
 // sides, ceiling and rear lining. The vertical lamp screens are set
 // just behind the curvature of the vault.
 const pitch=tau/20,half=4.91*rad,A=archCrown-.881,Y1=archCrown+.249,offset=.72
 const ret=(a,y,d)=>[sin(a)*(R*cos(phi(y))+d),y,cos(a)*(R*cos(phi(y))+d)]
 for(let j=0;j<20;j++){
  group(0,0,0,j*pitch,()=>{
   const x=t=>-cos(PI*t)*half,y=t=>A+.881*sin(PI*t)
   const side=(t,d)=>ret(x(t),y(t),d)
   const q=tan
   grid('shroud',26,3,(s,t)=>{
     let a=x(s),v=mix(y(s),Y1,t)
     return [p(a,v),norm(a,v),clamp(.5+a/pitch),(v-base)*.0398]
   },true)
   grid('pitch',26,2,(s,t)=>{
     const h=side(s,offset*t),u=side(s+.0001,offset*t),v=side(s,offset*t+.001)
     return [h,unit(crossP(minus(u,h),minus(v,h))),s*2.73,t*offset]
   })
   for(let sign of [-1,1]){
     const a=sign*half
     grid('char',2,7,(s,t)=>{
       let v=mix(base,A,t),P=ret(a,v,s*offset)
       return [P,mul(q(a),-sign),s*offset,v]
     },sign<0)
   }
   grid('louvre',26,7,(s,t)=>{
     let a=x(s),v=mix(base,y(s),t)
     return [ret(a,v,offset),norm(a,v),R*a,v]
   },true)
   // Return the sides of the small horizontal slot next to the screen.
   const l=pitch*.5-.046,r=pitch*.5+.046
   const fill=(m,a,b,ya,yb,out=0,nx=5)=>{
     grid(m,nx,ceil((yb-ya)/.54),(s,t)=>{
       const A=mix(a,b,s),v=mix(ya,yb,t)
       return [ret(A,v,out),norm(A,v),A/pitch,(v-base)*.0398]
     },true)
   }
   const yl=base+.21,yu=base+.48
   fill('shroud',half,l,base,Y1)
   fill('shroud',r,pitch-half,base,Y1)
   fill('shroud',l,r,base,yl)
   fill('shroud',l,r,yu,Y1+.001)
   fill('night',l,r,yl,yu,.125)
   for(let a of [l,r]){
    quad('grout',ret(a,yl,0),ret(a,yu,0),ret(a,yu,.127),ret(a,yl,.127))
   }
   for(let v of [yl,yu])grid('char',5,1,(s,t)=>{
      let a=mix(l,r,s)
      return [ret(a,v,t*.126),[0,v===yl?1:-1,0],R*a,t]
   },v===yl)
   // The bottom is flush with the cornice.
   group(0,0,R-.082,PI,()=>{
     let h=.781,a=base+h
     panel('lattice',0,base+h*.5,-.026,1.726,h,.28)
     for(let v of [base,a]){
      box('chasedbrass',0,v,-.055,1.819,.038,.115)
      box('chasedbrass',0,v+.028,.004,1.819,.02,.023)
     }
     for(let k=-5;k<=5;k+=2)box('chasedbrass',k*.173,base+h*.5,-.041,.017,h,.059)
     votives()
   })
  })
 }
 // Gradient from warm silver leaf to the cold blue of the upper ring.
 for(let i=0;i<24;i++){
  let L=i*PI/12
  grid('shroud',20,40,(s,t)=>{
    let a=L+s*PI/12,b=mix(phi(Y1),end,t)
    return [f(a,b),n(a,b),s,mix((Y1-base)*.0398,1,t)]
  },true)
 }
}


export function oculus(){
 // 24 spokes over an outer glazing ring, 12 over the inner,
 // with the small shade in the middle and a collar of gold stars.
 ring(0,33.818,0,2.134,24,()=>{
  group(0,0,0,PI,()=>{
   for(let s=0;s<4;s++){
    let a=s*PI/4
    rod('bronzeshade',[-sin(a)*.144,-cos(a)*.144,0],[sin(a)*.144,cos(a)*.144,0],.017,4)
   }
   rod('chasedbrass',[0,0,-.021],[0,0,.027],.078,8,.061,true)
  })
 })
 profile('opal',0,0,0,[[33.182,2.182],[34.481,2.182],[34.537,2.107],[34.611,2.158],[34.666,2.13],[34.707,2.113],[34.91,2.113],[34.921,2.081],[35.831,2.064]],96,0,tau,true)
 for(let [y,r] of [[34.511,2.105],[34.867,2.091],[35.76,2.04]]){
  profile('smoke',0,0,0,[[y-.01,r+.057],[y,r],[y+.025,r],[y+.036,r+.033]],72,0,tau,true)
 }
 disk('glazed',0,35.834,0,2.234,96,false)
 ring(0,0,0,0,24,(i)=>{
  rod('iron',[0,35.738,i%2?1.17:.36],[0,35.738,2.144],.0137,5)
  box('lead',0,35.719,1.172,.071,.042,.06)
 })
 disk('lead',0,35.733,0,1.185,48,false,1.16)
 profile('iron',0,0,0,[[35.584,.052],[35.629,.251],[35.681,.281],[35.696,.472],[35.783,.493]],48,0,tau,true)
 disk('lead',0,35.683,0,.511,36,false,.079)
 sphere('glazed',0,35.617,0,.059,10,6)
}
function blindArcade(){
 // Niche jambs, backs and voussoirs follow a cylinder at full depth.
 const stem=19.428,face=10.51,back=10.867,h=stem-16.102,c=2*PI/20
 let xyz=(a,y,r)=>[sin(a)*r,y,cos(a)*r]
 const normal=a=>[-sin(a),0,-cos(a)]
 const skin=(lo,hi,m,a0,a1,r=face,nu=7)=>{
   grid(m,nu,max(1,ceil((hi-lo)/.483)),(s,t)=>{
    let a=mix(a0,a1,s),y=mix(lo,hi,t)
    return [xyz(a,y,r),normal(a),face*a,y]
   },true)
 }
 const W=.856,B=1.289,n=24
 for(let i=0;i<20;i++)group(0,0,0,i*c,()=>uv(.438*i,.047*i,()=>{
   tint(1.026,()=>skin(16.108,stem,'keyed',W/face,c-W/face,face))
   skin(16.108,stem,'dressed',-W/face,W/face,back)
   for(let s of [-1,1]){
     let a=s*W/face
     grid('dressed',1,9,(u,t)=>{
       let y=stem-h+h*t,r=mix(face,back,u)
       return [xyz(a,y,r),mul(tan(a),-s),u*.37,y]
     },s<0)
   }
   const arc=(t,w,r=face,d=0)=>xyz(-cos(t*PI)*w/face,stem+sin(t*PI)*w+d,r)
   grid('dressed',n,1,(s,t)=>{
      let a=-cos(s*PI)*W/face
      const N=plus(mul(tan(a),cos(s*PI)),[0,-sin(PI*s),0])
      return [arc(s,W,mix(face,back,t)),N,s*W*PI,t*(back-face)]
   })
   grid('dressed',n,3,(s,t)=>{
      let a=-cos(s*PI)*W/face,y=stem+sin(s*PI)*W*t
      return [xyz(a,y,back),normal(a),face*a,y]
   },true)
   grid('keyed',n,5,(s,t)=>{
      let a=-cos(s*PI)*B/face,y=mix(stem+sin(s*PI)*B,21.19,t)
      return [xyz(a,y,face),normal(a),face*a,y]
   },true)
   skin(stem,21.19,'keyed',B/face,c-B/face,face)
   // Individual joints emphasise the voussoirs without exaggerating them.
   for(let k=0;k<18;k++){
    let r=face-rand(.037,.058)
    tint(rand(.958,1.079),()=>grid('keyed',2,2,(s,t)=>{
      const w=mix(W,B,t),a=(k+s)/18
      return [arc(a,w,r),normal(-cos(a*PI)*w/face),s*.215+k*.631,t*.424+.672*i]
    },true))
    for(let w of [W,B]){
     grid('dressed',2,1,(s,t)=>{
      const a=(k+s)/18
      return [arc(a,w,mix(face+.002,r,t)),[cos(PI*a),-sin(PI*a),0],s*.224,t*.036]
     },w===W)
    }
   }
 }))
}
export function drum(){
 cutRing(0,15.715,0,6.243,10.531,11.759,120)
 cutRing(0,15.501,0,.667,10.017,10.577,120)
 blindArcade()
 profile('dressed',0,0,0,[[15.481,10.511],[15.49,10.217],[15.562,9.99],[15.93,9.99],[16.11,10.113],[16.137,10.113],[16.168,10.522]],160,0,tau,true)
 profile('dressed',0,0,0,[[21.138,10.53],[21.169,10.335],[21.267,10.335],[21.329,10.171],[21.517,10.158],[21.62,10.251],[21.695,10.251],[21.709,10.135],[21.806,10.135],[21.882,10.202],[21.886,10.782]],160,0,tau,true)
 disk('dressed',0,15.48,0,11.852,120,false,10.43)
 disk('inner',0,21.846,0,11.754,120,true,10.398)
}
export function liningWork(){
 lunettes()
 constellation()
 rim()
 oculus()
}

