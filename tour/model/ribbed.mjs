import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

// Four domical webs. A diagonal rib and a wall arch may have quite
// different radii, rise and offsets. Their common springing remains fixed.
const step=t=>1.-cos(PI*.5*t)
const up=(u,w,h)=>{
 const q=.5*((h/w)**2-1)
 return sqrt(max(0,u*(2*(1+q)-u)))*w
}
export function spring(A,B,H,C) {
 let w=hypot(A[0]-B[0],A[1]-B[1]),h=C-H
 return t=>{
   let u=step(t)
   return [mix(A[0],B[0],u),H+up(u,w,h),mix(A[1],B[1],u)]
 }
}
function deriv(P,u){
 return unit(minus(P(min(1,u+.00013)),P(max(0,u-.00013))))
}
// Sweep the chamfer and the lower roll through the changing plane of
// the soffit. The projecting edge points towards the floor at the crown.
export function rib(P,w=.193,n=25,deep=.229,m='aspen'){
 let tangent=deriv(P,.5)
 const V=unit([tangent[2],0,-tangent[0]])
 const pos=(u,r,d)=>{
    let T=deriv(P,u),N=crossP(V,T)
    return plus(P(u),plus(mul(V,w*r),mul(N,d*deep)))
 }
 const verts=[[-1.11,-.222],[-1.11,.162],[-.719,.504],[-.49,.53],[-.468,.777],[-.333,.94],[0,1],[.333,.94],[.468,.777],[.49,.53],[.719,.504],[1.11,.162],[1.11,-.222]]
 // T × V points into the haunch.
 for(let j=1;j<verts.length;j++){
   let [a,b]=verts[j-1],[c,d]=verts[j]
   let length=hypot(w*(c-a),deep*(d-b))
   let l=hypot(...minus(P(1),P(0)))*1.183
   grid(j>3&&j<10?m:'fossil',n,1,(u,t)=>{
      let Q=pos(u,mix(a,c,t),mix(b,d,t))
      let D=minus(pos(u,c,d),pos(u,a,b))
      return [Q,unit(crossP(D,deriv(P,u))),u*l,(a+b)*w+length*t]
   },true)
 }
}
function web(L,R,k,m,n,camber){
 const pos=(s,t)=>{
    let p=interp(L(s),R(s),t)
    p[1]+=camber*sin(t*PI)*step(s)
    return p
 }
 let down=k>0
 grid(m,n,11,(s,t)=>{
   let p=pos(s,t)
   let T=deriv(u=>pos(u,t),s)
   let D=deriv(v=>pos(max(s,.002),v),t)
   let N=unit(down?crossP(T,D):crossP(D,T))
   // Cylindrical bed joints span the web with limited distortion.
   let arcLength=hypot(...minus(p,L(0)))*(1+.068*s)
   let width=hypot(...minus(L(s),R(s)))
   return [p,N,k*arcLength,t*width]
 },!down)
}
// Plan vertices in increasing x then increasing z. Optional eccentric boss.
export function ribVault(corners,base,ridge,peak,options={}){
 const {material='wash',rise=.122,boss=.285,rad=.169,depth=.245,n=26,center=null}=options
 const N=corners.length
 const C=center||[0,1].map(j=>corners.reduce((v,p)=>v+p[j],0)/N)
 let ribs=corners.map(P=>spring(P,C,base,peak))
 for(let i=0;i<N;i++){
   let A=corners[i],B=corners[(i+1)%N],M=[.5*(A[0]+B[0]),.5*(A[1]+B[1])]
   let L=spring(A,M,base,ridge[i]),R=spring(B,M,base,ridge[i])
   const P=ribs[i],Q=ribs[(i+1)%N]
   web(L,P,1,material,n,rise)
   web(R,Q,-1,material,n,rise)
   rib(P,rad,n,depth)
 }
 if(boss){
  group(C[0],peak-depth,C[1],0,()=>{
    profile('fossil',0,-boss*.27,0,[[0,boss*.65],[boss*.09,boss],[boss*.24,boss],[boss*.37,boss*.94],[boss*.58,boss*.946],[depth*2.368,boss*.81]],18)
    disk('aspen',0,-boss*.27,0,boss*.65,18,false)
    ellipsoid('aspen',0,-boss*.263,0,boss*.466,boss*.137,boss*.466,13,5)
  })
 }
}
