import {join} from 'node:path'
import '../../model/materials.mjs'
import {medallions,spandrelBlocks} from '../../model/shrine.mjs'
import {zone,tag,group,writeRaw} from '../../model/geom.mjs'
import {shrineWest} from '../../model/measures.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {openMesh,ready,firstLevel,fineLevel} from '../../src/mesh.mjs'

const folder=process.argv[2]
assert.ok(folder,'Provide a working directory')
zone('edicule',()=>tag('furnish',()=>group(4.048-shrineWest,0,0,Math.PI/2,()=>{spandrelBlocks();medallions()})))
const raw={}
const writer={
 openSync:p=>{raw[p]=[];return p},
 writeSync:(p,b)=>raw[p].push(b),
 closeSync:p=>raw[p]=Buffer.concat(raw[p]),
 writeFileSync:(p,value)=>raw[p]=value}
writeRaw('',writer)
const parts=JSON.parse(raw['.json']).groups
const xyz=new Float32Array(raw['.vert'].buffer,raw['.vert'].byteOffset,raw['.vert'].byteLength/4)
const triangles=new Uint32Array(raw['.tri'].buffer,raw['.tri'].byteOffset,raw['.tri'].byteLength/4)
const get=p=>gunzipSync(readFileSync('tour/dist/data/'+p+'.bin'))
const model=openMesh(get('stone')),zoneData=get('zones/shrine')
const groups=model.details.filter(e=>e.area==='edicule')
const total=groups.reduce((n,e)=>n+e.ic/3,0)
const masks=new Uint8Array(total)
const pack=(face,k)=>[k(face[0]),k(face[1]),k(face[2])].sort().join('/')
await ready
let base=0,n=0,miss=0,found=0
for(const e of groups){
 const part=parts.find(p=>p.m===e.m&&p.part===e.part)
 if(part){
   n+=part.ic/3
   const {packed,index}=fineLevel(e,zoneData,firstLevel(e,model.body).packed)
   const vertices=new Int16Array(packed.buffer)
   const getKey=i=>vertices[8*i]+','+vertices[8*i+1]+','+vertices[8*i+2]
   const project=i=>e.center.map((v,j)=>Math.round((xyz[i*12+j]-v)/e.scale[j])).join(',')
   const want=new Map(),all=new Set()
   for(let j=part.i;j<part.i+part.ic;j+=3){
      const key=pack(triangles.subarray(j,j+3),project)
      want.set(key,(want.get(key)||0)+1)
      for(let i=0;i<3;i++)all.add(project(triangles[j+i]))
   }
   let matches=0,extra=0
   for(let j=0;j<index.length;j+=3){
      const a=index.subarray(j,j+3)
      if(!all.has(getKey(a[0])))continue
      const key=pack(a,getKey)
      if(want.get(key)){
        masks[base+j/3]=1
        want.set(key,want.get(key)-1)
        matches++
      }else extra++
   }
   console.log(e.m,matches,'/',part.ic/3,'nearby',extra)
   found+=matches
   miss+=part.ic/3-matches
 }
 base+=e.ic/3
}
console.log({n,found,miss,base,total,count:parts.length,raw:triangles.length/3})
assert.equal(found,31022)
assert.equal(miss,0)
writeFileSync(join(folder,'original.mask'),masks)
for(const k of ['.vert','.tri','.json'])writeFileSync(join(folder,'original'+k),raw[k])
