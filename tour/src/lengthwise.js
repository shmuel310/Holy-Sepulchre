// Derive the longitudinal section from the same two room profiles as the
// horizontal plans. Intersect the outlines and subtract all voids using
// the even/odd crossing rule. Guides move in the local shrine Z direction.
import {shrineWest,shrineCut,lantern,chapelDatum,atticProfile,sepulchreCap,footProfile} from '../model/measures.mjs'
import {baseCollar,upperCollar,lanternBand,lanternRoof,innerOnion,upperSpring} from '../model/onion.mjs'
const {abs,max,min,sqrt,ceil}=Math
const radial=[baseCollar,upperCollar,lanternBand,lanternRoof]
export function lanternAt(h){
 for(let j=0;j<radial.length;j++){
   const profile=radial[j]
   if(h<profile[0][0]||h>profile.at(-1)[0])continue
   let i=1
   while(profile[i][0]<h)i++
   const [y,r]=profile[i-1],[y1,r1]=profile[i]
   const a=r+(r1-r)*(h-y)/(y1-y)
   // The sections show the hollow crown. The back of the metal leaf
   // cannot be measured here. Indicate the displaced lining as a band.
   const inner=j===0||h<upperSpring?0:j<3?min(innerOnion(h),a-.11):a-.047
   return [a,max(0,inner)]
 }
}
function chords(z,poly,points){
 let [x0,z0]=poly[poly.length-1]
 for(let i=0;i<poly.length;i++){
   let [x1,z1]=poly[i]
   if((z0<=z)!==(z1<=z))points.push(x0+(x1-x0)*(z-z0)/(z1-z0)-shrineWest)
   x0=x1;z0=z1
 }
}
function courses(){
 const order=[.022,chapelDatum,upperSpring,.963,1.069,1.121,1.379,1.406,1.94,1.991,2.21,2.786,3.885,4.026,5.361,5.736,
  ...[atticProfile,sepulchreCap,footProfile,...radial].flatMap(l=>l.map(v=>v[0]))]
 const levels=[...new Set(order)].sort((a,b)=>a-b),rows=[]
 for(let i=1;i<levels.length;i++){
   const l=levels[i-1],r=levels[i],n=ceil((r-l)/.014)
   if(l>6.207&&r<7.94)continue
   for(let k=0;k<n;k++){
     const y0=l+(r-l)*k/n,y1=l+(r-l)*(k+1)/n,h=(y0+y1)*.5
     const cut=shrineCut(h)
     if(cut){
       const [face,voids]=cut
       rows.push([y0,y1,h<chapelDatum?[face]:[face,...voids],null])
     }else{
       const p=lanternAt(h)
       if(p)rows.push([y0,y1,null,p])
     }
   }
 }
 return rows
}
let bands
function clipVolume(r,z,emit){
 const [, ,type,x,y,cz,h,c,s,a,b,d]=r
 const g=z-cz
 const rect=(l,w,t=y,v=h,q=l,u=w)=>{
   if(v<=t||w<=l&&u<=q)return
   emit(l,t,w,t,u,v);emit(l,t,u,v,q,v)
 }
 // Intersection of a rotated rectangle with z=constant. Keep X in
 // world coordinates. A full range is kept for a parallel edge.
 if(type===0||type===2){
   const depth=type?d:b
   if(abs(g)>a*abs(s)+depth*abs(c))return
   const span=(l,q,offset,scale)=>{
     if(abs(scale)<1e-7)return [x-20,x+20]
     const u=x+(l-offset)/scale,v=x+(q-offset)/scale
     return [min(u,v),max(u,v)]
   }
   const [l,u]=span(-depth,depth,g*c,s)
   const face=(start,end)=>{
     let [p,q]=span(start,end,-g*s,c)
     if(abs(c)<1e-7&&(-g*s<start||-g*s>end))return []
     const L=max(p,l),R=min(q,u)
     if(L<R)return [L,R]
     return []
   }
   if(type===0){const w=face(-a,a);if(w.length)rect(...w);return}
   for(let t=y;t<h;t+=.011){
     const v=min(t+.011,h),rise=(t+v)*.5-y
     const m=b<0?sqrt(max(0,a*a-rise*rise/(1+2*b))):max(0,sqrt(max(0,((1+b)*a)**2-rise**2))-b*a)
     for(const side of [[-a,-m],[m,a]]){
       const w=face(...side);if(w.length)rect(...w,t,v)
     }
   }
 }else if(type===3&&abs(g)<b){
   // The two kerb rings and the ventilation sleeve are complete annuli.
   const p=sqrt(b*b-g*g),q=sqrt(max(0,a*a-g*g))
   rect(x-p,x-q);rect(x+q,x+p)
 }else if(type===1&&abs(g)<max(a,b)){
   let l=y,t=h
   if(abs(g)>a)l+=(abs(g)-a)*(h-y)/(b-a)
   if(abs(g)>b)t-=(abs(g)-b)*(h-y)/(a-b)
   const chord=u=>sqrt(max(0,u*u-g*g)),p=chord(a),q=chord(b)
   rect(x-p,x+p,l,t,x-q,x+q)
 }
}
export function lengthwise(records,z,cleared,emit){
 const points=[],X=lantern[0]-shrineWest,D=z-lantern[1]
 bands??=courses()
 // Only interpolate to the next course when the crossing count and
 // span agree, to preserve the abrupt changes at stepped arrises.
 let old=[],bottom=0,top=0
 const write=(next)=>{
   for(let i=0;i+1<old.length;i+=2){
     const l=old[i],r=old[i+1]
     if(r-l<.00001)continue
     const follow=next&&old.length===next.length&&abs(next[i]-l)<.061&&abs(next[i+1]-r)<.061
     const a=follow?(next[i]+l)/2:l,b=follow?(next[i+1]+r)/2:r
     const p=points[i]??l,q=points[i+1]??r
     emit(p,bottom,q,bottom,b,top);emit(p,bottom,b,top,a,top)
     points[i]=follow?a:undefined;points[i+1]=follow?b:undefined
   }
   points.length=next?.length||0
 }
 for(const [y0,y1,polys,onion] of bands){
   const ends=[]
   if(polys){
     for(const poly of polys)chords(z,poly,ends)
     ends.sort((a,b)=>a-b)
   }else if(abs(D)<onion[0]){
     const m=sqrt(onion[0]**2-D**2),n=sqrt(max(0,onion[1]**2-D**2))
     ends.push(X-m,X-n,X+n,X+m)
   }
   write(abs(y0-top)<1e-5?ends:null)
   old=ends;bottom=y0;top=y1
 }
 write(null)
 for(const r of records)if(!cleared||r[1]!==2)clipVolume(r,z,emit)
}
