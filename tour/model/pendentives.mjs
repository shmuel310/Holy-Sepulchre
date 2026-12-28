import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'


import {wideCrossing,highCrossing,domeX,domeZ} from './crossPhotos.mjs'
import {cutRing,cutRecord} from './geom.mjs'
// Local +Z is out through each arm in turn, starting with the south.
// d is the depth coordinate of each return. The nearly parallel courses
// in the two transepts step back twice before the main mosaic soffit.
const H=13.554,seg=68
const xd=[5.171,4.911,5.229,5.177]
const profiles=[
 [[5.171,5.044,19.619],[5.558,5.044,19.619],[5.558,4.746,19.174],[6.038,4.746,19.174],[6.038,4.318,18.645],[7.037,4.318,18.645]],
 [[4.911,5.2,19.66],[5.306,5.2,19.66],[5.306,4.689,19.132],[6.397,4.689,19.132]],
 [[5.229,5.044,19.81],[5.643,5.044,19.81],[5.643,4.713,19.369],[6.137,4.713,19.369],[6.137,4.272,18.859],[7.117,4.272,18.859]],
 [[5.177,5.2,19.81],[5.508,5.2,19.81],[5.508,4.759,19.386],[6.111,4.759,19.386]]
]
export const crossSpring=H
export const archCourses=profiles
export function archAxes(j){
 let right=xd[(j+1)%4],left=xd[(j+3)%4]
 return [(right-left)*.5,(right+left)*.5]
}
function section(j,k){
 let [z,r,y]=profiles[j][k],x=archAxes(j)[0]
 // The eastern opening is slightly north of the centreline.
 if(j===1&&k>=2)x+=.151
 const q=(((y-H)/r)**2-1)*.5
 const point=s=>{let [u,v]=arc(r,q,s);return [x+u,H+v,z]}
 return {x,z,r,y,q,point}
}
const inCrossing=(j,[x,y,z])=>[[x,y,z],[z,y,-x],[-x,y,-z],[-z,y,x]][j]
function inwardSurface(pos,s,t,flip=true){
 let delta=.00012
 let A=minus(pos(min(s+delta,1),t),pos(max(0,s-delta),t))
 let B=minus(pos(s,min(t+delta,1)),pos(s,max(0,t-delta)))
 return flip?unit(crossP(B,A)):unit(crossP(A,B))
}
function corner(j,P){
 // Sweeping from each moulding to the gallery. A shallow quadratic
 // haunch approximates the radial sections through the fitted corners.
 const pos=(s,t)=>{
   let [x,y,z]=P(s),r=hypot(x,z),q=1-t
   let f=clamp((r-5.262)/1.94)
   let rho=mix(r,4.989,t)+(r-4.997)*.512*f*t*q
   return [x*rho/r,mix(y,20.965,t),z*rho/r]
 }
 // Shared positions on either side of the corners.
 tint(1.258,()=>grid('pendant',seg,19,(s,t)=>{
   let p=pos(s,t),n=inwardSurface(pos,s,t,false)
   let [U,V]=wideCrossing(inCrossing(j,p))
   // Clamp the rim of the registration to the gold edge of the field.
   let X=U*1280-631,Y=(1.-V)*848-421
   let f=max(1,276/hypot(X,Y))
   U=(631+X*f)/1280;V=1-(421+Y*f)/848
   return [p,n,clamp(U,.0007,.9993),clamp(V,.0007,.9993)]
 }))
}
function archStone(j){
 const prof=profiles[j]
 const k=prof.length-1
 const {x,z,r,q}=section(j,k)
 // Masonry on the far side, behind the final intrados.
 archWall('wash',x,H-.065,z-.168,j%2?14.47:12.922,8.798,.335,r+.024,.065,q,seg,'BTIK')
 for(let i=0;i<k;i+=2){
    const {x,z,r,q}=section(j,i)
    const d=prof[i+1][0]-z
    cutRecord(2,x,H,z+d*.5,22.396-H,r,q,d*.5)
 }
 // Flat cover under the base of the drum, including a slight slope to
 // carry water away from the projecting window sills.
 grid('terrace',28,6,(s,t)=>{
   let a=(s-.5)*PI/2,R=mix((j%2?6.884:7.319)/cos(a),5.679,t)
   return [[sin(a)*R,22.57-.967*t,cos(a)*R],UP,s*9.836,t*1.865]
 })
}
function bands(j){
 const prof=profiles[j]
 for(let k=0;k<prof.length-1;k++){
   const A=section(j,k),B=section(j,k+1)
   let pos=(s,t)=>interp(A.point(s),B.point(s),t)
   let south=j===0,trans=!(j%2),fine=!trans
   const bright=[[1.434,1.29,1.744,1.438,1.657],[1.531,1.284,1.33],[1.533,1.332,1.75,1.514,1.814],[1.423,1.191,1.533]][j][k]
   tint(bright,()=>grid(fine?'christ':'pendant',seg,k>1?7:4,(s,t)=>{
     let p=pos(s,t),n=inwardSurface(pos,s,t)
     let pc=inCrossing(j,p)
     let [u,v]=fine?highCrossing(pc):wideCrossing(pc)
     return [p,n,clamp(u,.001,.999),clamp(v,.001,.999)]
   },true))
   if(k%2===0){
      let {x,y,z,r,q}=B
      mould('wine',x,H,z-.008,r+.008,q,.021,seg)
      mould('braid',x,H,z-.028,r-.006,q,.014,seg)
   }
 }
 const {x,z,r,q}=section(j,prof.length-1)
 mould('wine',x,H,z-.026,r+.018,q,.024,seg)
}
export function pendentives(){
 group(domeX,0,domeZ,0,()=>{
   for(let j=0;j<4;j++)group(0,0,0,j*PI*.5,()=>{
     corner(j,section(j,0).point)
     bands(j)
     archStone(j)
   })
   cutRing(0,20.984,0,.461,4.96,5.846,64)
   profile('pearl',0,20.841,0,[[0,5.16],[.036,5.123],[.091,5.073],[.123,4.978],[.158,4.921],[.182,4.906],[.217,4.916]],96,0,tau,true)
   tube('braid',0,20.631,0,5.276,5.12,.383,104,'',0,tau,true)
   disk('braid',0,21.116,0,5.713,104,false,4.942)
   lamp(0,17.192,0,28.9,4.641,[1,.944,.858])
 })
}
