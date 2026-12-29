import fs from 'node:fs'
import {indexedSurface,unit} from './geom.mjs'
// The front of the west leaf is recorded on the lower three registers.
// Source scan by Moshe Caine, CC BY 4.0, doi:10.5281/zenodo.10317639.
// The fitted size is a model estimate. See bake/doorLeaf.mjs for the fit.
export function westLeaf(){
 const data=fs.readFileSync(new URL('doorLeaf.bin',import.meta.url))
 const [count,n,m]=new Uint32Array(data.buffer,data.byteOffset,3)
 const v=new Float32Array(data.buffer,data.byteOffset+12,5*count)
 const index=new Uint32Array(data.buffer,v.byteOffset+v.byteLength,3*n)
 const move=new Uint32Array(data.buffer,index.byteOffset+index.byteLength,3*m)
 // Average the normals across the original photographic seams. The
 // source has no back. The solid leaf and hinges are modelled separately.
 const keys=new Map(),root=new Uint32Array(count)
 for(let j=0;j<count;j++){
  const i=j*5,k=v[i]+','+v[i+1]+','+v[i+2]
  let value=keys.get(k)
  if(value===undefined){value=j;keys.set(k,value)}
  root[j]=value
 }
 const sums=new Float64Array(count*3)
 for(let j=0;j<index.length;j+=3){
  const a=5*index[j],b=5*index[j+1],c=5*index[j+2]
  const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
  const X=v[c]-v[a],Y=v[c+1]-v[a+1],Z=v[c+2]-v[a+2]
  for(let s=0;s<3;s++){
   const i=3*root[index[j+s]]
   sums[i]+=y*Z-z*Y;sums[i+1]+=z*X-x*Z;sums[i+2]+=x*Y-y*X
  }
 }
 function* records(){
  for(let j=0;j<count;j++){
   const i=j*5,b=root[j]*3
   let n=[sums[b],sums[b+1],sums[b+2]]
   if(Math.hypot(...n)<1e-10)n=[0,0,1]
   yield [[v[i],v[i+1],v[i+2]],unit(n),v[i+3],v[i+4]]
  }
 }
 indexedSurface('doorLeaf',records(),index,move)
}
