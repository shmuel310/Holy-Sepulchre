import assert from 'node:assert/strict'
import {makeRelief} from '../../src/elevation/relief.mjs'
import {minus,cross,dot,unit,keys,palette,photoUV,cropPlane,dist} from '../../src/elevation/casting.mjs'

import {screenPoint,sourceLens,cameraFor} from '../../src/elevation/metal.mjs'
import {parseMetal,encodeMetal,ids,subject} from '../../src/elevation/galleryData.mjs'

let reprojection=0,rayOffset=0
for(const view of [{w:4210,h:1910},{w:440,h:832},{w:975,h:532}]){
 const {w,h}=view
 for(const zoom of [1,4.18,18]){
   for(const id of [0,...ids]){
      const s=parseMetal(new URLSearchParams({part:id,finish:'compare',scale:zoom}))
      const q=encodeMetal(s)
      assert.equal(encodeMetal(parseMetal(q)).toString(),q.toString())
      const pt=subject(id).center
      const cam=cameraFor({photo:sourceLens,position:photoUV(pt),zoom},w,h)
      const [x,y]=screenPoint(cam,pt)
      reprojection=Math.max(reprojection,Math.hypot(x+.5-w*.5,y+.5-h*.5))
      rayOffset=Math.max(rayOffset,dist(cropPlane(photoUV(pt),pt[2]),pt))
   }
 }
}
for(let x=0;x<=80;x++)for(let y=0;y<=46;y++)for(const z of [-.1,0,.05,.32]){
 const u=x/80,v=y/46
 const [a,b]=photoUV(cropPlane([u,v],z))
 reprojection=Math.max(reprojection,Math.hypot(4210*(a-u),1910*(b-v)))
}
assert.ok(reprojection<.0001&&rayOffset<1e-7)
console.log({reprojection,rayOffset})
for(const simple of [true,false]){
 const {vertices,faces,groups,positions:p,indices:ix}=makeRelief({simple})
 assert.ok(vertices*8===p.length&&faces*3===ix.length&&p.every(Number.isFinite))
 let zero=0,flat=0,back=0,maxError=0,zeroNormals=0,out=0
 const tags=new Map(),details={},textures=new Set()
 const min=[1e3,1e3,1e3],max=[-1e3,-1e3,-1e3]
 const vec=(i,j=0)=>[p[i*8+j],p[i*8+j+1],p[i*8+j+2]]
 const tested=new Set()
 let cursor=0
 for(const g of groups){
   assert.equal(g.start,cursor)
   assert.ok(g.material>=0&&g.material<keys.length)
   cursor+=g.count
   const bucket=tags.get(g.tag)||{label:g.label,triangles:0}
   tags.set(g.tag,bucket)
   bucket.triangles+=g.count/3
   const name=keys[g.material]
   const count=details[name]??=[0,0,0,0]
   for(let i=g.start;i<cursor;i+=3){
      const a=ix[i],b=ix[i+1],c=ix[i+2]
      const A=vec(a),B=vec(b),C=vec(c)
      const n=cross(minus(B,A),minus(C,A))
      const h=dot(n,n)
      count[0]++
      if(h<1e-25){zero++;count[1]++}
      else {
        const d=dot(unit(n),vec(a,3))+dot(unit(n),vec(b,3))+dot(unit(n),vec(c,3))
        if(d<-.1){back++;count[2]++}
        if(Math.abs(d)<.5)flat++
      }
      for(const j of [a,b,c]){
        if(tested.has(j))continue
        tested.add(j)
        assert.ok(j<vertices)
        for(let t=0;t<3;t++){
          min[t]=Math.min(min[t],p[j*8+t])
          max[t]=Math.max(max[t],p[j*8+t])
        }
        const norm=vec(j,3)
        if(dot(norm,norm)<.9)zeroNormals++
        if(palette[name][5]>0){
          textures.add(name)
          const [x,y]=photoUV(vec(j))
          if(x<0||y<0||x>1||y>1){out++;count[3]++}
          maxError=Math.max(maxError,Math.hypot(x-p[j*8+6],y-p[j*8+7]))
        }
      }
   }
 }
 assert.equal(cursor,ix.length)
 assert.equal(tags.size,36)
 assert.equal(zero+back+out+flat+zeroNormals,0)
 assert.ok(maxError<.000001)
 assert.deepEqual([...textures].sort(),['art','chasing','cloth'])
 assert.ok(faces>=(simple?190000:530000))
 console.log({vertices,faces,out,maxError,zeroNormals,back,flat,zero,min,max})
 console.log(Object.entries(details).filter(([k,v])=>v[1]||v[2]||v[3]))
}
