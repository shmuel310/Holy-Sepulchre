// Raised components share the same perimeter in the two resolutions.
import {unit,plus,mul,interp,indexedSurface} from './geom.mjs'
export function reliefParts(bytes,uv=(x,y)=>[(x+.708)/1.344,1-(2.342-y)/1.36]){
 let k=0
 let next=()=>{let t=bytes.readUInt32LE(k);k+=4;return t}
 const result=[]
 const words=(n,sign=false)=>{
  let a=sign?new Int16Array(bytes.buffer,k+bytes.byteOffset,n):new Uint16Array(bytes.buffer,k+bytes.byteOffset,n)
  k+=2*n;return a
 }
 while(k<bytes.byteLength){
   const count=next(),nr=next(),nc=next(),ne=next()
   let values=words(count*7,true),faces=words(3*nr),movement=words(3*nc),edges=words(2*ne)
   const front=[],rear=[]
   for(let i=0;i<count;i++){
    let j=i*7,x=values[j]*.0001,y=values[j+1]*.0001,z=values[j+2]*.0001,backZ=values[j+3]*.0001
    let n=unit([values[j+4],values[j+5],values[j+6]])
    front.push([[x,y,z],n,...uv(x,y)])
    rear.push([[x,y,backZ],unit([n[0],n[1],-n[2]]),x,y])
   }
   const order=list=>{
    let first=list.indexOf(0)
    if(first<0)throw Error('unreferenced start vertex')
    let p=first-first%3
    return [...list.slice(first,p+3),...list.slice(p,first),...list.slice(p+3),...list.slice(0,p)]
   }
   result.push({front,rear,faces:order(faces),movement,edges})
 }
 return result
}
export function reliefSides(component,edgeMat,bevel=1){
 const {front,rear,faces,movement,edges}=component
 const invert=arr=>{const a=Array.from(arr);for(let j=0;j<a.length;j+=3)[a[j+1],a[j+2]]=[a[j+2],a[j+1]];return a}
  // Backs need the same boundary as the sides.
  let rearFaces=invert(faces),lo=invert(movement)
  indexedSurface(edgeMat,rear,rearFaces,lo)
  const border=[],side=[],coarse=[],dir=new Map(),index=new Map()
  for(let j=0;j<edges.length;j+=2){
   const a=edges[j],b=edges[j+1],p=front[a][0],q=front[b][0]
   const n=unit([q[1]-p[1],p[0]-q[0],0])
   for(let v of [a,b])dir.set(v,plus(n,dir.get(v)||[0,0,0]))
  }
  // Keep the top and underside seam vertices fixed. Rounded edges
  // share the same normals along consecutive segments of the perimeter.
  const strip=[[0,0,.55],[.143,.0019,.188],[.711,.0013,-.09],[1,0,-.48]]
  for(let [a,d] of dir){
   const n=unit(d),p=front[a][0],r=rear[a][0]
   index.set(a,border.length)
   for(let [t,h,f] of strip){
    let v=plus(interp(p,r,t),mul(n,h*bevel))
    border.push([v,unit([n[0],n[1],f]),v[0]+v[1]*.745,v[2]])
   }
  }
  for(let j=0;j<edges.length;j+=2){
   let a=index.get(edges[j]),b=index.get(edges[j+1])
   for(let u=0;u<3;u++)side.push(a+u,a+u+1,b+u,b+u,a+u+1,b+u+1)
   coarse.push(a,a+3,b,b,a+3,b+3)
  }
  indexedSurface(edgeMat,border,side,coarse)
}
