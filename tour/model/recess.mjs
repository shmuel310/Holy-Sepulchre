// Cut only the old, previously solid, abutting buildings. Do this while
// writing their render batches, before the light and visibility passes.
// Vertices on a cut edge are shared by all triangles on that edge. Each
// affected patch has the same boundary in the coarse and detailed meshes.
import {greekHollows,greekCutNear,cutGreek,chapelUV} from './westernFrame.mjs'
import {recesses,cutAway} from './passageFrame.mjs'
const {min,max,abs}=Math
const areas=new Set(['chapels','east','cloister','abutments','precinct','facade','calvary','court','grounds','tower'])
export const canMeet=a=>areas.has(a)
const touches=(q,a,b,c,d,e,f)=>q[0]<d&&q[1]<e&&q[2]<f&&q[3]>a&&q[4]>b&&q[5]>c
function overlap(P,start,end){
 let a=Infinity,b=a,c=a,d=-a,e=-a,f=-a
 for(let i=start*12;i<end*12;i+=12){
  a=min(a,P[i]);b=min(b,P[i+1]);c=min(c,P[i+2])
  d=max(d,P[i]);e=max(e,P[i+1]);f=max(f,P[i+2])
 }
 if(greekCutNear(a,b,c,d,e,f)){
   const [,z]=chapelUV(d,c),[,Z]=chapelUV(a,f)
   const [l]=chapelUV(a,c),[h]=chapelUV(d,f)
   if(greekHollows.some(q=>touches(q,l,b,z,h,e,Z)))return 2
 }
 if(d<31.46||a>57.01||b>8.77||e<-.02||f<16.89||c>30.08)return false
 return recesses.some(q=>touches(q,a,b,c,d,e,f))
}
export function openPassage(b){
 if(!areas.has(b.area))return true
 const {i:ids,p:P,coarse:low,ranges:R}=b,N=P.length/12
 if(!overlap(P,0,N))return true
 // No patch crosses another patch's vertex interval, and charts use the
 // initial triangle's first index to delimit vertex ranges.
 const p=[],i=[],coarse=[],ranges=[]
 for(let r=0;r<R.length;r+=2){
   const a=R[r]*3,A=R[r+1]*3,k=r+2<R.length?R[r+2]*3:ids.length,K=r+3<R.length?R[r+3]*3:low.length
   let start=ids[a],end=k<ids.length?ids[k]:N
   if(end<=start)throw Error('Bad patch '+[b.area,b.m,r,start,end])
   let offset=p.length/12-start,L=i.length
   const target=overlap(P,start,end)
   if(!target){
     ranges.push(L/3,coarse.length/3)
     for(let x=start*12;x<end*12;x++)p.push(P[x])
     for(let j=a;j<k;j++)i.push(ids[j]+offset)
     for(let j=A;j<K;j++)coarse.push(low[j]+offset)
     continue
   }
   let lookup=new Map(),original=new Map()
   function point(x){
     if(!original.has(x))original.set(x,P.slice(12*x,12*x+12))
     return original.get(x)
   }
   const number=v=>{
     if(lookup.has(v))return lookup.get(v)
     let j=p.length/12;lookup.set(v,j)
     let m=Math.hypot(v[3],v[4],v[5])||1
     p.push(v[0],v[1],v[2],v[3]/m,v[4]/m,v[5]/m,v[6],v[7],v[8],v[9],v[10],v[11])
     return j
   }
   const emit=(x,y,z)=>{
     let u=y[0]-x[0],v=y[1]-x[1],w=y[2]-x[2],s=z[0]-x[0],t=z[1]-x[1],h=z[2]-x[2]
     if(abs(v*h-w*t)+abs(w*s-u*h)+abs(u*t-v*s)<1.e-10)return
     i.push(number(x),number(y),number(z))
   }
   for(let j=a;j<k;j+=3){
     const tri=[point(ids[j]),point(ids[j+1]),point(ids[j+2])]
     if(target===2)cutGreek(tri,greekHollows,3,emit,cutAway)
     else cutAway(tri,recesses,3,emit)
   }
   if(i.length>L){
     ranges.push(L/3,coarse.length/3)
     if(K>A)for(let j=L;j<i.length;j++)coarse.push(i[j])
   }
 }
 Object.assign(b,{i,p,coarse,ranges})
 return i.length>0
}
