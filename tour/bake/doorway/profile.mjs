// Front projection of the actual mesh in the five-camera coordinate grid.
// Do not use the renderer’s triangle selection or the working height field.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {openMesh,firstLevel,fineLevel,ready} from '../../src/mesh.mjs'
import {unpack} from '../../src/ray/choose.js'
import {shrineWest,chapelDatum} from '../../model/measures.mjs'
import path from 'node:path'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../../',import.meta.url))
const dest=process.argv[2]
if(!dest)throw Error('Supply a working directory')
const {min,max,round,ceil,floor,abs}=Math
const digest=b=>createHash('sha256').update(b).digest('hex')
const sources={}
function asset(name){
 const bytes=fs.readFileSync(root+'dist/data/'+name+'.bin')
 sources[name]=digest(bytes)
 return bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes
}
const W=681,H=831,u0=-.716,top=2.338,ppm=500
const count=W*H
const relief=new Float32Array(count),full=new Float32Array(count)
const tag=new Uint16Array(count)
const material=['']
const surfaces=[]
relief.fill(-1)
full.fill(-1)
await ready
const model=openMesh(asset('stone')),packet=asset('zones/shrine')
const crop=[-.073,.325]
// Full-model rays and mesh positions use IEEE single precision. Match
// these sample locations exactly at shelf edges lying on a grid row.
// Bounds expand by less than one micrometre for the candidate search.
const xp=Array.from({length:W},(_,i)=>(Math.fround(u0+i/ppm)-u0)*ppm)
const yp=Array.from({length:H},(_,i)=>(top-Math.fround(top-i/ppm))*ppm)
let triangles=0
for(const e of model.details){
 if(e.packet!=='shrine'||e.area!=='chamber'||model.textures[e.m].clear||e.part!=='furnish')continue
 if(e.lo[0]+shrineWest>crop[1]||e.hi[0]+shrineWest<crop[0]||e.hi[1]<top-(H-1)/ppm||e.lo[1]>top||
    e.lo[2]>-u0||e.hi[2]<-u0-(W-1)/ppm)continue
 const id=material.length
 material.push(e.m)
 const low=firstLevel(e,model.body)
 const detail=fineLevel(e,packet,low.packed)
 const pos=unpack(e,detail.packed).pos,ix=detail.index
 const art=e.m==='angelDoor'
 if(art){
   assert.equal(e.count,82940)
   assert.equal(ix.length,484362)
 }
 surfaces.push([e.m,e.count,ix.length/3])
 triangles+=ix.length/3
 for(let i=0;i<ix.length;i+=3){
   const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3
   const s=pos[a]+shrineWest,t=pos[b]+shrineWest,u=pos[c]+shrineWest
   if(max(s,t,u)<crop[0]||min(s,t,u)>crop[1])continue
   const x=(-pos[a+2]-u0)*ppm,y=(top-pos[a+1])*ppm
   const bx=(-pos[b+2]-u0)*ppm,by=(top-pos[b+1])*ppm
   const cx=(-pos[c+2]-u0)*ppm,cy=(top-pos[c+1])*ppm
   const left=max(0,ceil(-.0001+min(x,bx,cx))),right=min(W-1,floor(.0001+max(x,bx,cx)))
   const up=max(0,ceil(-.0001+min(y,by,cy))),down=min(H-1,floor(.0001+max(y,by,cy)))
   if(left>right||up>down)continue
   const det=(bx-x)*(cy-y)-(cx-x)*(by-y)
   if(abs(det)<1e-10)continue
   for(let Y=up;Y<=down;Y++)for(let X=left;X<=right;X++){
     const l=((xp[X]-x)*(cy-y)-(yp[Y]-y)*(cx-x))/det
     const m=((yp[Y]-y)*(bx-x)-(xp[X]-x)*(by-y))/det
     if(l< -1e-9||m< -1e-9||l+m>1+1e-9)continue
     const depth=s+l*(t-s)+m*(u-s)
     if(depth<crop[0]||depth>crop[1])continue
     const at=Y*W+X
     if(art&&relief[at]<depth)relief[at]=depth
     if(full[at]<depth){
       tag[at]=id
       full[at]=depth
     }
   }
 }
}
assert.equal(surfaces.filter(r=>r[0]==='angelDoor').length,1)
const seen=tag.filter(x=>x).length
const valid=relief.filter(d=>d>-1).length
console.log({triangles,seen,valid,chapelDatum})
const meta={W,H,u0,top,ppm,chapelDatum,shrineWest,crop,material,surfaces,triangles,seen,valid,sources}
fs.mkdirSync(dest,{recursive:true})
for(const [key,data]of Object.entries({full,tag,relief}))fs.writeFileSync(path.join(dest,key+'.raw'),data)
fs.writeFileSync(path.join(dest,'meta.json'),JSON.stringify(meta,null,1)+'\n')
