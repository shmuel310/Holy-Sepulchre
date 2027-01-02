// Build metre coordinates and painting directions in the stationary
// church frame, grouped by physical finish for the tour.
import {writeFileSync as save,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {hardEdges} from './crease.mjs'
import {banner,attachPanels} from './folds.mjs'
import {mount} from './spacer.mjs'
import assert from 'node:assert/strict'
const [tour,dir,quality]=process.argv.slice(2)
const load=name=>import(pathToFileURL(join(tour,'src/elevation',name)).href)
const {makeRelief}=await load('relief.mjs')
const helpers=await load('casting.mjs')
const {keys,palette,toChurch,guides}=helpers
const simple=quality==='motion'
const {positions,indices,groups,vertices,faces}=attachPanels(makeRelief({simple}),banner(helpers,simple))
const vert=new Float32Array(vertices*12)
const tri=new Uint32Array(indices.length),tags=new Uint8Array(faces)
const names=[],batches=[],textures={}
const type=new Int8Array(vertices).fill(-1)
let cursor=0
for(const [index,key]of keys.entries()){
 const [r,g,b,metal,roughness,art,emit=0]=palette[key]
 const m='lampStudy_'+key
 const rgb=art?[1,1,1]:[r,g,b].map(c=>c/255)
 const colour=art?1.14:1
 const texture=art?'elevation/metalwork':metal>.7?'metal':'plain'
 const mat={rgb,texture,art:!!art,metal,glow:Math.min(1,emit),size:1}
 textures[m]=mat
 const begin=cursor,ranges=[]
 for(const group of groups){
   if(group.material!==index)continue
   const {tag,label,start,count}=group
   names[tag]=label
   ranges.push({tag,start:cursor,count})
   tags.fill(tag,cursor/3,(cursor+count)/3)
   for(let a=start;a<start+count;a++){
     const k=indices[a]
     tri[cursor++]=k
     if(type[k]===index)continue
     assert.equal(type[k],-1)
     type[k]=index
     const off=k*8,j=k*12
     const v=Array.from(positions.subarray(off,off+3))
     const N=Array.from(positions.subarray(off+3,off+6))
     const q=tag>=80?{p:v,n:N}:mount(v,N,guides.eye,tag)
     const p=toChurch(q.p)
     const n=[q.n[2],q.n[1],-q.n[0]]
     const uv=art?[positions[off+6],1-positions[off+7]]:
        [(p[0]-3.258)*1.3+p[2]*1.1,p[1]*1.3+p[2]*.23]
     vert.set([...p,...n,...uv,...rgb.map(v=>v*colour),0],j)
   }
 }
 if(cursor>begin)batches.push({m,i:begin,ic:cursor-begin,area:'edicule',part:'furnish',colour,ranges})
}
assert.ok(vert.every(Number.isFinite))
assert.equal(cursor,indices.length)
mkdirSync(dir,{recursive:true})
const file=key=>join(dir,'lamps.'+key)
// lit pendant, identical to the emissive centre in relief.mjs
const candle=helpers.at(guides.metal[4],0,.074,.035)
save(file('centre'),new Float32Array(toChurch(candle)))
const clean=hardEdges(vert,tri)
const count=clean.length/12
save(file('vert'),clean)
save(file('tri'),tri)
save(file('tags'),tags)
save(file('json'),JSON.stringify({simple,vertices:count,faces,names,groups:batches,textures},null,1)+'\n')
console.log({count,faces,batches:batches.length,creases:(count-vertices)/3})
