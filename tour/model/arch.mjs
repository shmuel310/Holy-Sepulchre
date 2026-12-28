import {cutRecord,PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly} from './geom.mjs'
// An archivolt is made of two circular arcs. q = horizontal centre offset / opening radius.
export function arc(r,q,t){
 // A depressed opening needs a continuous crown. Negative centre
 // offsets on the pointed formula make the two arcs intersect twice.
 if(q<0){
  const h=sqrt(1+2*q),a=PI*t,X=cos(a),Y=sin(a),k=1/hypot(h*X,Y)
  return [r*X,r*h*Y,h*X*k,Y*k]
 }
 const ang=Math.acos(q/(1+q)),a=ang*(1-abs(2*t-1)),s=t>.5?-1:1
 return [s*(cos(a)*(1+q)-q)*r,sin(a)*(1+q)*r,s*cos(a),sin(a)]
}
export function archRise(r,q=0){return r*sqrt(1+2*q)}
export function archPt(x,y,z,r,q,t){const p=arc(r,q,t);return [x+p[0],y+p[1],z]}
export function archBand(m,x,y,z,r,w,d,q=0,n=24,from=0,to=1,omit=''){
 let R=r+w,z0=z-d/2,z1=z+d/2
 for(let i=0;i<n;i++){
  let a=mix(from,to,i/n),b=mix(from,to,(i+1)/n)
  const p=(rad,t,h)=>archPt(x,y,h,rad,q,t)
  if(!omit.includes('F'))quad(m,p(r,a,z1),p(R,a,z1),p(R,b,z1),p(r,b,z1),2)
  if(!omit.includes('K'))quad(m,p(r,b,z0),p(R,b,z0),p(R,a,z0),p(r,a,z0),2)
  if(!omit.includes('B'))quad(m,p(r,a,z0),p(r,a,z1),p(r,b,z1),p(r,b,z0),1)
  if(!omit.includes('T'))quad(m,p(R,b,z0),p(R,b,z1),p(R,a,z1),p(R,a,z0),1)
  if(!i&&!omit.includes('L'))quad(m,p(r,a,z0),p(R,a,z0),p(R,a,z1),p(r,a,z1))
  if(i==n-1&&!omit.includes('R'))quad(m,p(r,b,z1),p(R,b,z1),p(R,b,z0),p(r,b,z0))
 }
}
export function mould(m,x,y,z,r,q,bead,n=28,k=6){
 grid(m,n,k,(s,t)=>{
  const [X,Y,u,v]=arc(r,q,s)
  return [[x+X+u*bead*cos(tau*t),y+Y+v*bead*cos(tau*t),z+bead*sin(tau*t)],[u*cos(tau*t),v*cos(tau*t),sin(tau*t)],s*PI*r,t*tau*bead]
 })
}
export function scallop(m,x,y,z,r,q,teeth,depth=.12,width=.115,style=0){
 for(let i=0;i<teeth;i++){
  const a=(i+.05)/teeth,b=(i+.95)/teeth,c=(a+b)/2
  let A=archPt(x,y,z,r,q,a),B=archPt(x,y,z,r,q,b),C=archPt(x,y,z+depth,r+width,q,c)
  let D=archPt(x,y,z,r+width*2,q,a),E=archPt(x,y,z,r+width*2,q,b)
  if(style){tri(m,A,D,C);tri(m,C,D,E);tri(m,C,E,B);tri(m,C,B,A)}
  else{rod(m,A,C,width*.24,5);rod(m,C,B,width*.24,5)}
 }
}
// Wall in the XY plane containing a full-depth arched opening.
export function archWall(m,x,y,z,w,h,d,r,spring,q=0,n=22,omit=''){
 if(d>.032&&r>.079)cutRecord(2,x,y+spring,z,h-spring,r,q,d*.5)
 const a=x-w/2,b=x+w/2,c=x-r,e=x+r,k=z-d/2,l=z+d/2,Y=y+spring,H=y+h
 block(m,a,c,y,H,k,l,omit+'R');block(m,e,b,y,H,k,l,omit+'L')
 if(!omit.includes('I')){
  quad(m,[c,y,l],[c,y,k],[c,Y,k],[c,Y,l])
  quad(m,[e,y,k],[e,y,l],[e,Y,l],[e,Y,k])
 }
 let L=ceil(d/.7)
 for(let z0 of [k,l]){
  let f=z0==l
  if(omit.includes(f?'F':'K'))continue
  grid(m,n,max(1,ceil((H-Y)/.78)),(s,t)=>{
    let [xx,yy]=arc(r,q,s),p=mix(yy+Y,H,t)
    return [[x+xx,p,z0],[0,0,f?1:-1],(x+xx)*(f?1:-1),p]
  },f)
 }
 if(!omit.includes('I'))grid(m,n,max(L,1),(s,t)=>{
  let [xx,yy,u,v]=arc(r,q,s)
  return [[x+xx,Y+yy,mix(k,l,t)],[-u,-v,0],s*r*PI,t*d]
 },true)
 if(!omit.includes('T'))plane(m,x,H,z,2*r,d)
}
export function tympanum(m,x,y,z,r,q=0,n=20){
 grid(m,n,max(1,ceil(r/.5)),(s,t)=>{
  let [xx,yy]=arc(r,q,s)
  return [[x+xx,y+t*yy,z],[0,0,1],x+xx,y+t*yy]
 },true)
}
export function frame(m,x,y,z,r,h,w=.13,d=.125,q=0,n=18){
 archBand(m,x,y+h,z,r,w,d,q,n,0,1,'KLR')
 for(let f of [-1,1])box(m,x+f*(r+w/2),y+h/2,z,w,h,d,'KT')
}
export function windowArch(x,y,z,w,h,options={}){
 const {m='lime',glass='glass',trim=w*.085,q=.14,gridMat='iron',nx=4,n=18,inner=false,fancy=false}=options
 let r=w/2,s=h-archRise(r,q)
 if(glass){
  quad(glass,[x-r,y,z],[x+r,y,z],[x+r,y+s,z],[x-r,y+s,z])
  tympanum(glass,x,y+s,z,r,q,n)
 }
 if(m&&trim){
  frame(m,x,y,z+.022,r,s,trim,trim*1.2,q,n)
  box(m,x,y-trim*.4,z+.04,w+trim*2.8,trim*.9,trim*1.75,'K')
  if(fancy){
   mould(m,x,y+s,z+.082,r+trim,q,trim*.25,n)
   for(let f of [-1,1]){
    let u=x+f*(r+trim*.66)
    cyl(m,u,y,z+.085,trim*.46,s,10,'')
    box(m,u,y+s,z+.086,trim*1.5,trim*.76,trim*1.18)
   }
  }
 }
 if(nx>0){
  let step=w/nx,g=min(.048,step*.12)
  for(let i=1;i<nx;i++){
   let u=i*step-r,H=s+(q<0?sqrt((r*r-u*u)*(1+2*q)):sqrt(max(0,r*r*(1+q)**2-(abs(u)+q*r)**2)))
   box(gridMat,x+u,y+H/2,z+.024,g,H,g*.9,'KBT')
  }
  for(let j=0;j<h-step*.28;j+=step){
   let a=j-s,rx=(a<=0?r:q<0?sqrt(max(0,r*r-a*a/(1+2*q))):sqrt(max(0,r*r*(1+q)**2-a*a))-q*r)
   box(gridMat,x,y+j,z+.024,rx*2,g,g,'KRL')
  }
 }
}
export function column(x,y,z,r,h,m='column',cap='lime',detail=1,n=20){
 // Bell capital, echinus, astragal, torus base and abacus
 let a=min(r*1.4,h*.19),b=min(r*1.45,h*.18),R=r*1.52
 box(cap,x,y+a*.14,z,R*1.95,a*.28,R*1.95,'B')
 profile(cap,x,y,z,[[.28*a,1.36*r],[.53*a,1.36*r],[.6*a,1.17*r],[.77*a,1.08*r],[.85*a,1.19*r],[a,r]],n)
 tube(m,x,y+a,z,r,.9*r,h-a-b,n)
 let sy=y+h-b
 profile(cap,x,sy,z,[[0,.9*r],[.06*b,1.005*r],[.13*b,.94*r],[.36*b,r],[.7*b,1.31*r],[.82*b,1.52*r],[.9*b,1.52*r]],n)
 box(cap,x,y+h-b*.06,z,R*2,b*.18,R*2,'T')
 if(detail){
  ring(x,sy,z,r*1.16,detail==2?12:8,()=>{
   // split leaves
   const A=[0,.1*b,-.25*r],B=[0,.52*b,r*.18],C=[0,.65*b,.2*r]
   const L=[-.22*r,.4*b,.015*r],D=[.22*r,.4*b,.015*r]
   tri(cap,A,B,L);tri(cap,A,D,B);tri(cap,B,C,L);tri(cap,B,D,C)
   if(detail==2){
    rod(cap,A,B,r*.047,5)
    rod(cap,C,[-.13*r,.53*b,.28*r],r*.1,6)
   }
  })
  for(let s of [-1,1])for(let t of [-1,1]){
   let l=x+s*r*1.15,k=z+t*r*1.15
   ellipsoid(cap,l,sy+b*.73,k,r*.28,b*.18,r*.28,8,4)
  }
 }
}
export function baluster(m,x,y,z,h=.82,w=.13,n=8){
 profile(m,x,y,z,[[0,w],[.09*h,w],[.19*h,w*.61],[.36*h,w],[.48*h,w],[.74*h,w*.49],[.88*h,w*.52],[.94*h,w],[h,w]],n)
}
export function parapet(m,x,y,z,w,h,d,steps=true){
 box(m,x,y+h/2,z,w,h,d,'B')
 box(m,x,y+h+.043,z,w+.08,.1,d+.12)
 if(steps)box('lime',x,y+h+.12,z,w+.16,.06,d+.21)
}
export function railing(m,x,y,z,w,h=1,n=12){
 box(m,x,y+h,z,w,.053,.052)
 box(m,x,y+h*.18,z,w,.029,.035)
 for(let i=0;i<=n;i++){
  let q=(i==n||i%6==0)?.05:.021
  box(m,x-w/2+i*w/n,y+h/2,z,q,h,q,'TB')
 }
}
export function cruciform(m,x,y,z,h,w=h*.6,t=h*.095,ends=false){
 let yy=y+h*.64
 box(m,x,y+h*.5,z,t,h,t)
 box(m,x,yy,z,w,t,t*1.11)
 if(ends){
  for(let f of [-1,1])box(m,x+f*w*.48,yy,z,.72*t,t*1.88,t*1.23)
  box(m,x,y+h-t*.24,z,t*1.94,t*.67,t*1.23)
 }
}
export function lintel(m,x,y,z,w,h,depth,lip=true){
 box(m,x,y,z,w,h,depth)
 if(lip){box(m,x,y+h*.52,z,w+.12,h*.18,depth+.13);box(m,x,y-h*.44,z,w+.05,h*.2,depth+.065)}
}
export function barrel(m,x,y,z,r,d,n=24,rise=r){
 grid(m,n,max(1,ceil(d/.65)),(s,t)=>{
  let a=s*PI
  return [[x+r*cos(a),y+rise*sin(a),z+(t-.5)*d],unit([-cos(a)*rise,-sin(a)*r,0]),s*PI*r,t*d]
 },true)
}
export function groin(m,x,y,z,w,d,rise,steps=16){
 // Four webs meet along diagonal ribs.
 for(let i=0;i<4;i++){
  let u=(i%2?d:w)*.5,v=(i%2?w:d)*.5
  group(x,y,z,i*PI/2,()=>grid(m,steps,ceil(v/.6),(s,t)=>{
   let a=PI*s,X=u*cos(a)
   return [[X,rise*sin(a),v*mix(abs(cos(a)),1,t)],unit([-rise*cos(a),-u*sin(a),0]),s*PI*u,v*mix(abs(cos(a)),1,t)]
  },true))
 }
}
export function cornice(x,z,y,w,d,m='lime'){
 box(m,x,y-.24,z,w+.05,.18,d+.05,'B')
 box(m,x,y-.11,z,w+.21,.14,d+.21)
 box(m,x,y-.005,z,w+.34,.12,d+.34)
}
