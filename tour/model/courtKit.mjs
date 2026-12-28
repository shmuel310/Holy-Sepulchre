import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import fs from 'node:fs'
import {courtLevel} from './roofFrame.mjs'
export const smooth=(v,x,y)=>{let t=clamp((v-x)/(y-x));return t*t*(3-2*t)}
export function field(name,w,h,a,b,scale){
 const bytes=fs.readFileSync(new URL(name+'.bin',import.meta.url))
 const raw=new Int16Array(bytes.buffer,bytes.byteOffset,w*h)
 return (x,y)=>{
   let u=clamp((x-a)*scale,0,w-1.00001),v=clamp((y-b)*scale,0,h-1.00001)
   let i=floor(u),j=floor(v),q=i+j*w
   return .001*mix(mix(raw[q],raw[q+1],u-i),mix(raw[q+w],raw[q+w+1],u-i),v-j)
 }
}
// Parametric surface with weighted normal differences and no texture seam
// at separate sill and arch patches.
export function fabric(m,n,k,p,tex,flip=false,rate=.47){
 const U=rate/n,V=rate/k
 grid(m,n,k,(u,v)=>{
  let a=p(u,v),b=minus(p(u+U,v),p(u-U,v)),c=minus(p(u,v+V),p(u,v-V))
  let norm=unit(flip?crossP(c,b):crossP(b,c))
  return [a,norm,...tex(a,u,v)]
 },flip)
}
export function simple(v,points){
 if(v<=points[0][0])return points[0][1]
 for(let i=1;i<points.length;i++)if(v<points[i][0]){
   let [x,a]=points[i-1],[y,b]=points[i]
   return mix(a,b,smooth(v,x,y))
 }
 return points.at(-1)[1]
}
// Corrugations in the shallow metal sun shades above the windows.
export function shade(y,w,d,p=.064,m='tinshade',paint='pine',x=0){
 let num=Math.round(w/.067)
 fabric(m,num*5,4,(s,t)=>{
    let dx=w*(s-.5)
    return [x+dx,y-p*t+.009*sin(tau*num*s)+.005*cos(s*7.5+t*4),d*t]
 },p=>[p[0],p[2]],true)
 for(let j of [-1,1]){
   let u=x+w*.399*j
   rod(paint,[u,y-.025,-.032],[u,y-p-.021,d*.97],.027,4)
 }
}
export function hammerStone(x,y,z,w,h,d,m='carving'){
 let s=rand(0,tau)
 fabric(m,12,7,(a,b)=>{
   let t=tau*a,v=b*PI-.5*PI
   let squish=q=>Math.sign(q)*pow(abs(q),.41)
   let r=.472*(1+.073*cos(3*t-s+6*v)+.045*sin(5*t+s-v))
   return [x+w*r*squish(sin(t)*cos(v)),y+h*(.482*squish(sin(v))+.065*cos(t+s)*sin(3*v)*cos(v)),z+d*r*squish(cos(t)*cos(v))]
 },p=>[p[0]-p[2],p[1]-p[2]],false,.32)
}
