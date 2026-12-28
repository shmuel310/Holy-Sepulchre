import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {readFileSync} from 'node:fs'
import cameras from './adamCameras.json' with {type:'json'}

// Local coordinates in metres. The origin lies on the floor near the
// centre of curvature. The photos share one registration with the gate.
export function adamUV(key,[x,y,z]){
 const {e,r,q,w,h}=cameras[key], v=[x-e[0],y-e[1],z-e[2]]
 const [a,b,d]=r.map(([i,j,k])=>v[0]*i+v[1]*j+v[2]*k)
 const scale=q[0]*(1+q[3]*(a*a+b*b)/(d*d))/d
 return [(q[1]+a*scale)/w,1-(q[2]+b*scale)/h]
}
export function photograph(k,[x0,y0,x1,y1]){
 const {w,h}=cameras[k]
 return [x0/w,1-y1/h,x1/w,1-y0/h]
}
const file=readFileSync(new URL('./adamRock.bin',import.meta.url))
const height=new Int16Array(file.buffer,file.byteOffset,file.byteLength/2)
const depth=(i,j)=>.001*height[clamp(i,0,154)+155*clamp(j,0,136)]
function surface(i,j){
 return [depth(i,j),1.053+1.12*j/136,-.093+1.245*i/154]
}
export const pane=(z,y,lift=0)=>[1.543-.353*z-.031*y-lift,y,z]
export function rockWindow(){
 // One sample every ~8mm in the camera frame. The concealed outer
 // edges are extrapolated. This does not describe the unexposed bedrock.
 grid('adamStone',154,136,(u,v,i,j)=>{
   let gradY=(depth(i,j+1)-depth(i,j-1))*68/1.12
   let gradZ=(depth(i+1,j)-depth(i-1,j))*77/1.245
   return [surface(i,j),unit([-1,gradY,gradZ]),.0005+.999*u,.0005+.999*v]
 })
 // Splay of the rock opening between ashlar and exposed cleft
 const p=(s,t,lift=0)=>pane(mix(.004,.856,s),mix(1.19,2.05,t),lift)
 for(let f of [0,1]){
   for(let vertical of [false,true]){
     const count=vertical?136:154
     grid('rock',count,4,(u,v,i)=>{
       let a=vertical?p(f,u,-.012):p(u,f,-.012), b=vertical?surface(154*f,i):surface(i,136*f)
       let N=vertical?[0,0,1-2*f]:[0,1-2*f,0]
       let q=interp(a,b,v)
       q=plus(q,mul(N,-sin(PI*v)*(.036+.018*cos(27*u))))
       return [q,N,2*u,v]
     },vertical?!f:!!f)
   }
 }
 function strip(a,b,y,h,front=.034,back=-.029,m='blackiron'){
   const rect=l=>[pane(a,y,l),pane(b,y,l),pane(b,h,l),pane(a,h,l)]
   let F=rect(front),B=rect(back)
   quad(m,...F,.105)
   for(let k=0;k<4;k++)quad(m,F[k],B[k],B[(k+1)%4],F[(k+1)%4],.15)
 }
 quad('plateGlass',pane(.035,1.221,.008),pane(.825,1.221,.008),pane(.825,2.016,.008),pane(.035,2.016,.008),.18)
 for(let [a,b] of [[.001,.049],[.814,.861]])strip(a,b,1.186,2.056)
 for(let h of [1.186,2.008])strip(.046,.815,h,h+.048)
 for(let a of [.047,.814])strip(a-.004,a+.004,1.229,2.012,.037,.031,'iron')
 for(let h of [1.232,2.009])strip(.045,.819,h-.004,h+.004,.037,.031,'iron')
 // Swing catch, round head and brass keyhole in the north stile
 strip(.043,.103,1.559,1.696,.049,.004)
 for(let k=0;k<5;k++){
   let h=1.562+.0261*k
   strip(.102,.103+.014*sin(.559*(k+.318)),h,h+.0261,.049,.005)
 }
 rod('iron',pane(.078,1.625,.043),pane(.078,1.625,.069),.018,12,.016,true)
 rod('night',pane(.078,1.625,.07),pane(.078,1.625,.072),.006,8,.006,true)
 for(let y of [1.211,2.032])for(let z of [.025,.837])sphere('iron',...pane(z,y,.034),.0065)
 for(let h of [1.339,1.925])cyl('blackiron',...pane(.861,h-.059,.029),.0122,.118,9)
 lamp(1.799,1.251,.597,1.42,.647,[1,.767,.465])
 lamp(1.67,1.879,.424,.551,.499,[1,.843,.691])
}
