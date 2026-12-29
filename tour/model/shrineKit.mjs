// Tools for the small stone and metal work inside the Edicule.
// Coordinates in metres. Positive local Z towards the visitor.
import {PI,tau,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,
 plus,minus,mul,interp,unit,crossP,UP,group,grid,plane,quad,cutRecord} from './geom.mjs'

export const arrange=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
export const ease=(a,b,v)=>{let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
export function section(list,v){
 let t=clamp(v)*(list.length-1),i=min(floor(t),list.length-2)
 return list[i].map((x,j)=>mix(x,list[i+1][j],t-i))
}
export function cat(list,t){
 let u=clamp(t)*(list.length-1),i=min(floor(u),list.length-2)
 let a=list[max(0,i-1)],b=list[i],c=list[i+1],d=list[min(i+2,list.length-1)],w=u-i
 return b.map((q,j)=>q+.5*w*((c[j]-a[j])+w*((2*a[j]-5*q+4*c[j]-d[j])+w*(3*(q-c[j])+d[j]-a[j]))))
}
export const stoneUV=p=>[p[0]-.63*p[2],p[1]-.82*p[2]]
// Numeric differences that stay on the actual patch near an edge.
export function sheet(m,n,k,point,flip=false,tex=stoneUV,du=.192/n,dv=.192/k){
 grid(m,n,k,(s,t)=>{
   let a=point(s,t),x=minus(point(min(s+du,1),t),point(max(s-du,0),t)),
   y=minus(point(s,min(t+dv,1)),point(s,max(t-dv,0)))
   return [a,unit(flip?crossP(y,x):crossP(x,y)),...tex(a,s,t)]
 },flip)
}
// Sweep a bead along a spline. Keep its cross-section consistent through
// tight bends by parallel-transporting the radial vector.
export function bead(m,points,r,n=12,k=7,flat=1,axis=[0,0,1]){
 const p=typeof points==='function'?points:t=>cat(points,t)
 let prev=axis,last=p(0),length=0
 const path=arrange(n,t=>{
  let c=p(t),a=unit(minus(p(min(1,t+.017/n)),p(max(0,t-.017/n))))
  let b=crossP(a,prev)
  if(hypot(...b)<1e-6)b=crossP(a,abs(a[1])>.7?[1,0,0]:UP)
  b=unit(b);prev=unit(crossP(b,a))
  length+=hypot(...minus(last,c))
  last=c
  return [c,b,prev,length,typeof r==='function'?r(t):r]
 })
 grid(m,k,n,(u,v,i,j)=>{
  const [p,b,d,l,r]=path[j],co=cos(u*tau),si=sin(u*tau)
  return [plus(p,plus(mul(b,r*si),mul(d,r*co*flat))),unit(plus(mul(b,si),mul(d,co/flat))),r*tau*u,l]
 })
}
// One concentric course of a four-sided support. Half-width, half-depth
// and cut radii are given for each height. Vertex rings meet at a tangent.
export function course(m,rows,opt={}){
 let {radius=.004,cap='',cut=true,steps=3}=opt
 const per=steps+1,len=per*4
 const rings=rows.map(([y,w,d=w,rad=radius])=>arrange(len,(s,i)=>{
   let j=i%len,k=floor(j/per),u=j%per,a=(k+u/steps)*PI/2
   let b=sin(a),c=cos(a)
   return [b*rad+(k<2?w-rad:-w+rad),y,c*rad+(k===1||k===2?-d+rad:d-rad),b,c]
 }))
 grid(m,len,rows.length-1,(s,t,i,j)=>{
   const [x,y,z,b,c]=rings[j][i]
   const u=rings[max(0,j-1)][i],v=rings[min(rings.length-1,j+1)][i]
   const r=(u[0]-v[0])*b+(u[2]-v[2])*c,h=v[1]-u[1]
   return [[x,y,z],unit([h*b,r,h*c]),x-.887*z,y+z*.436+x*.519]
 })
 for(const [p,n] of [['T',rings.length-1],['B',0]])if(cap.includes(p)){
    const [y]=rows[n],l=rings[n]
    grid(m,len,1,(s,t,i)=>{
      const [x,_,z]=l[i],f=1-t
      return [[x*f,y,z*f],p==='B'?[0,-1,0]:UP,f*x,f*z]
    },p==='B')
 }
 if(cut){
   let [y]=rows[0],end=rows.at(-1)[0]
   let w=max(...rows.map(q=>q[1])),d=max(...rows.map(q=>q[2]??q[1]))
   if(w*d>.00086)cutRecord(0,0,y,0,end-y,w,d)
 }
}

// Square-to-quadrilateral homography. Use the specified pixel corners
// clockwise from the top left of the oriented original, independent of
// the cropped chart used by the delivered viewer.
export function project([w,h],[[a,b],[c,d],[e,f],[g,j]]){
 const X=c-e,Y=d-f,U=g-e,V=j-f,A=a-c+e-g,B=b-d+f-j,L=X*V-Y*U
 const G=(A*V-B*U)/L,H=(X*B-Y*A)/L
 return (s,t)=>{
   let u=1-t,scale=1+G*s+H*u
   return [(a*(1-s-u)+c*(1+G)*s+g*(1+H)*u)/(w*scale),
           1-(b*(1-s-u)+d*(1+G)*s+j*(1+H)*u)/(h*scale)]
 }
}
