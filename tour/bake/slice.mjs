// Reuse the viewer's closed section primitives. Fill only known masonry.
// For a vertical cutting plane intersect triangles of each horizontal slice,
// then union row spans. This avoids treating open shells as solid volumes.
import {readFileSync,writeFileSync} from 'node:fs'
import {cutTriangles} from '../src/caps.js'
const dir=process.argv[2]
const sections=JSON.parse(readFileSync('bake/scene.json')).sections
const {ceil,abs,max,min,round}=Math
for(const {name,w,h,p,x,y,d} of JSON.parse(readFileSync(dir+'/cameras.json'))){
 const start=performance.now()
 const bitmap=Buffer.alloc(4*w*h),W=w*2,H=h*2
 const norm=x[0]**2+x[2]**2, step=2/norm
 const project=(u,v)=>((u-p[0])*x[0]+(v-p[2])*x[2])*step
 const interval=(j,left,right)=>{
   const l=max(0,ceil(min(left,right)-.5)),r=min(W,ceil(max(left,right)-.5))
   if(r>l)bitmap.fill(1,j*W+l,j*W+r)
 }
 let row=-1
 const projectV=abs(d[1])>.5?
    (u,v)=>((u-p[0])*y[0]+(v-p[2])*y[2])*step :
    (u,v)=>(u-p[0])*d[0]+(v-p[2])*d[2]
 const line=(a,b,c,e,f,g)=>{
   let b1=projectV(a,b),b2=projectV(c,e),b3=projectV(f,g)
   const u=min(b1,b2,b3),v=max(b1,b2,b3)
   let top=row<0?max(0,ceil(u-.5)):row,bottom=row<0?min(H,ceil(v-.5)):row+1
   if(top>=bottom||row>=0&&(u>0||v<0))return
   const a1=project(a,b),a2=project(c,e),a3=project(f,g)
   for(let j=top;j<bottom;j++){
     const t=row<0?j+.5:0
     const m1=t<b1,m2=t<b2,m3=t<b3
     const U=(a,b,c,d)=>a+(t-b)*(c-a)/(d-b)
     if(m1!==m2)interval(j,U(a1,b1,a2,b2),m2!==m3?U(a2,b2,a3,b3):U(a3,b3,a1,b1))
     else if(m2!==m3)interval(j,U(a2,b2,a3,b3),U(a3,b3,a1,b1))
   }
 }
 if(abs(d[1])>.5)cutTriangles(sections,p[1],false,line)
 else{
   const subset=sections.filter(r=>{
     const v=projectV(r[3],r[5])
     if(![0,1,2,3,4].includes(r[2]))return true
     if(abs(v)<max(abs(r[9]),abs(r[10]),abs(r[11]||0))*2+1)return true
     return false
   })
   const chunks=new Map()
   for(let j=0;j<H;j++){
     const height=p[1]+y[1]*(j+.5)*.5,band=Math.floor(height*5)
     if(!chunks.has(band))chunks.set(band,subset.filter(r=>r[4]<(band+1)/5&&r[6]>=band/5))
     row=j
     cutTriangles(chunks.get(band),height,false,line)
   }
 }
 writeFileSync(dir+'/'+name+'.mask',bitmap)
 console.log('Section',name,round(performance.now()-start),'ms')
}