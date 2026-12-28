import fs from 'node:fs'
import {mix,clamp,grid,tint} from './geom.mjs'
// Camera origins, rotation rows and lens parameters are in the common
// coordinate system of the entrance survey. Image plane in reference pixels.
let cameras=new Map()
const rows=fs.readFileSync(new URL('../bake/entrance.cameras',import.meta.url),'utf8').trim().split('\n')
for(let row of rows){
  let [id,...data]=row.split(' ')
  let [w,h,a,b,c,...p]=data.map(Number)
  cameras.set(id,([x,y,z])=>{
    let q=i=>(x-a)*p[i]+(y-b)*p[i+1]+(z-c)*p[i+2]
    let k=q(6),u=q(0)/k,v=q(3)/k,f=p[9]*(1+p[12]*(u*u+v*v))
    return [(u*f+p[10])/w,1-(v*f+p[11])/h]
  })
}
export const relief=(tex,pt)=>cameras.get(tex)(pt)
export const X=i=>16.292+i*1.0207
export const Z=8.665
export function projected(tex,cols,rows,gain,pos,source=(p,s,t)=>p,flip=false){
 const camera=cameras.get(tex)
 tint(gain,()=>grid(tex,cols,rows,(s,t)=>{
   let [p,n]=pos(s,t)
   let [u,v]=camera(source(p,s,t))
   return [p,n,clamp(u,.003,.997),clamp(v,.003,.997)]
 },flip))
}
export function fitted(tex,a,b,c,d,gain,p,normal=[0,0,1],nu=6,nv=5,flip=false){
 const [w,h]=tex==='galleryCanopy'?[1280,1920]:tex==='galleryFront'?[1280,1017]:tex==='shellFront'?[1280,952]:tex==='groupWall'?[1280,850]:tex==='groupFront'?[1280,854]:[1280,853]
 tint(gain,()=>grid(tex,nu,nv,(s,t)=>{
   let f=i=>mix(mix(d[i],c[i],s),mix(a[i],b[i],s),t)
   return [p(s,t),typeof normal==='function'?normal(s,t):normal,f(0)/w,1-f(1)/h]
 },flip))
}
