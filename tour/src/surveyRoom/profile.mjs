// A thin transverse band is centred on a free part of the shaft.
// Keep off-surface returns for context, including the sanctuary screen.
// A search box describes where points fall. It does not identify masonry.
import {release,shaft,clamp,sum,subtract,point,vertex,cloudStart} from './geometry.mjs'
export const minY=810,maxY=2380
export const search=.68,limit=.13,close=.045,rays=36,minimum=6
export const halfBand=60
const tau=2*Math.PI
const wrap=t=>t-Math.floor(t)
const mix=(a,b,t)=>sum(a,subtract(b,a),t)
const quantile=(a,q)=>{
 if(!a.length)return null
 const i=(a.length-1)*q,j=Math.floor(i)
 return a[j]+(a[Math.ceil(i)]-a[j])*(i-j)
}
function table(){
 return {polygons:[],stereo:[],lidar:[]}
}
export function profileStore(){
 const pillars=release.columns.map(table)
 function addGeometry({e,packed,index,first,center},flags){
   if(e.m!=='helShaft')return
   const v=Array.from({length:e.count},(_,i)=>vertex(packed,i,center,e.scale))
   for(let i=0;i<e.ic;i+=3){
     const id=first+i/3,j=flags[id-1]-1
     if(j<0)throw Error('Missing column surface')
     const corners=[v[index[i]],v[index[i+1]],v[index[i+2]]]
     pillars[j].polygons.push({id,corners})
   }
 }
 function addCloud({q,n,k,start}){
   for(let j=0;j<n;j++){
     const y=q[j+n]
     if(y<minY-halfBand||y>maxY+halfBand)continue
     const x=q[j]*.001,z=q[j+2*n]*.001
     const i=(x<0?0:2)+(z<0?0:1)
     const [a,b]=release.columns[i]
     if(Math.abs(x-a)>=search||Math.abs(z-b)>=search)continue
     const sample=point(q,n,j,k,start+j-cloudStart[k])
     const [cx,cz,r]=shaft(i,y*.001)
     const angle=wrap(Math.atan2(x-cx,cz-z)/tau)
     const delta=Math.hypot(x-cx,z-cz)-r
     pillars[i][k].push({y,x,z,angle,delta,ordinal:sample.ordinal})
   }
 }
 function read(i,mm,k){
   const data=pillars[i],rows=data[k],y=mm/1000
   const [x,z,r]=shaft(i,y)
   const segments=section(data.polygons,y)
   if(!segments.length)throw Error('No shaft at this height')
   const cut=rows.filter(t=>Math.abs(t.y-mm)<=halfBand)
   return {
     i,mm,k,x,z,r,
     segments,
     eastWest:diameter(segments,x,z,1,0),
     northSouth:diameter(segments,x,z,0,1),
     band:radialSummary(cut),
     body:radialSummary(rows.filter(t=>t.y>=minY&&t.y<=maxY)),
     dots:cut.map(t=>[t.x,t.z,t.y,t.ordinal,t.delta])
   }
 }
 return {pillars,addGeometry,addCloud,read}
}
export function radialSummary(rows){
 const candidate=rows.filter(t=>Math.abs(t.delta)<=limit)
 const values=candidate.map(t=>t.delta*1000).sort((a,b)=>a-b)
 const counts=Array(rays).fill(0)
 for(const t of candidate)if(Math.abs(t.delta)<=close)counts[Math.floor(t.angle*rays)%rays]++
 const present=counts.filter(n=>n>=minimum).length
 return {count:rows.length,candidates:values.length,counts,present,
   near:counts.reduce((a,b)=>a+b,0),q:[.05,.5,.95].map(p=>quantile(values,p))}
}
// Use a half-open vertical interval. Eliminate double hits where the
// horizontal plane just touches a vertex or coincides with an edge.
export function section(polygons,y){
 const lines=[]
 for(const {id,corners} of polygons){
   const ends=[]
   for(let j=0;j<3;j++){
     const a=corners[j],b=corners[(j+1)%3]
     if((a[1]>y)===(b[1]>y))continue
     const t=(y-a[1])/(b[1]-a[1])
     ends.push(mix(a,b,t))
   }
   if(ends.length===2&&Math.hypot(ends[0][0]-ends[1][0],ends[0][2]-ends[1][2])>1.e-10)
     lines.push({id,a:ends[0],b:ends[1]})
 }
 return lines
}
export function diameter(segments,x,z,dx,dz){
 let lo=Infinity,hi=-Infinity,first,last
 for(const {a,b,id} of segments){
   const u=(a[0]-x)*dz-(a[2]-z)*dx,v=(b[0]-x)*dz-(b[2]-z)*dx
   if((u>0)===(v>0))continue
   const p=mix(a,b,u/(u-v)),t=(p[0]-x)*dx+(p[2]-z)*dz
   if(t<lo){lo=t;first={id,xyz:p}}
   if(t>hi){hi=t;last={id,xyz:p}}
 }
 if(!(hi>0&&lo<0))throw Error('Incomplete shaft section')
 return {length:hi-lo,first,last}
}
export function bandLevel(mm){
 return Math.round(clamp(mm,minY,maxY))
}
