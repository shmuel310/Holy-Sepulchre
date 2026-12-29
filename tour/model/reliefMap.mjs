import fs from 'node:fs'
import {clamp,floor,mix,keepGrid} from './geom.mjs'
import {sheet} from './shrineKit.mjs'
// Small authored fields in 0.01mm storage units. This precision keeps
// gradients smooth. It does not describe the accuracy of a source.
export function heights(id,n,k){
 const f=fs.readFileSync(new URL(id+'.bin',import.meta.url))
 const data=new Int16Array(f.buffer,f.byteOffset,f.byteLength/2)
 if(n*k!==data.length)throw Error('invalid height map '+id)
 return (s,t)=>{
    const x=clamp(s,0,.999999)*(n-1),y=clamp(1-t,0,.999999)*(k-1)
    const i=floor(x),j=floor(y),q=j*n+i
    return .00001*mix(mix(data[q],data[q+1],x-i),mix(data[q+n],data[q+n+1],x-i),y-j)
 }
}
export const fullUV=(p,s,t)=>[s,t]
export function mapped(id,n,k,x,y,z,w,h,scale=1,field=heights(id,n,k)){
 const point=(s,t)=>[x+w*(s-.5),y+h*(t-.5),z+scale*field(s,t)]
 keepGrid(Math.round(n*.34),Math.round(k*.34),()=>sheet(id,n-1,k-1,point,false,fullUV,.66/n,.66/k))
}
