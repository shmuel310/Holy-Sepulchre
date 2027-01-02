// The per-point payload stores the original, zero-based global triangle
// number. Only a hit on this elevation can be replayed on the isolated mesh.
import {spec,projectedPoint} from './fabric.mjs'
import {dot,subtract,sum,separation,clamp} from '../surveyRoom/geometry.mjs'
import {basisWeights} from '../surveyRoom/renderer.mjs'

export function sourceFace(id){
 if(!Number.isInteger(id)||id<0)throw Error('Invalid source face')
 if(id<spec.faces)return 'façade'
 if(id>=607950&&id<608470)return 'bell tower'
 if((id>=14091303&&id<14092803)||(id>=14092827&&id<14093685))return 'abutments'
 throw Error('Unexpected entrance sightline')
}
// Project the rounded intersection back onto the recorded triangle. Near
// an edge, a plane projection can fall outside the triangle. Consider all
// three edges independently, including collapsed segments.
export function nearestOnTriangle(p,[a,b,c]){
 const toWeights=(i,j)=>[Math.round(i*1e6),Math.min(1e6-Math.round(i*1e6),Math.round(j*1e6))]
 const along=(s,t)=>{
   const d=subtract(t,s),l=dot(d,d)
   return l?clamp(dot(subtract(p,s),d)/l,0,1):0
 }
 const t=along(b,c)
 const options=[basisWeights(p,a,b,c),toWeights(along(a,b),0),
                toWeights(0,along(a,c)),toWeights(1-t,t)]
 let distance=Infinity,best
 for(const weights of options){
   if(!weights)continue
   const q=sum(sum(a,subtract(b,a),weights[0]/1e6),subtract(c,a),weights[1]/1e6)
   const d=separation(p,q)
   if(d<distance){distance=d;best={xyz:q,weights,distance}}
 }
 return best
}
export function target(reader,p){
 const {triangle}=p,area=sourceFace(triangle)
 const ray={...projectedPoint(p),triangle,area}
 if(area!=='façade')return {ray}
 const id=triangle+1
 const {weights,distance}=nearestOnTriangle(ray.xyz,reader.face(id).corners)
 return {ray,match:reader.resolve(id,null,weights),distance}
}
