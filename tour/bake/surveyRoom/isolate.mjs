// Recover the exact face IDs of the four columns. Build the eleven source
// materials with their original procedural profiles, then match quantised
// XYZ in the detailed release. UVs, colours and topology come from that release.
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import {ready,openMesh,firstLevel,fineLevel} from '../../src/mesh.mjs'
import {rows,flanks} from '../../model/helenaFrame.mjs'
import {helenaSupports} from '../../model/helenaShaft.mjs'
import {helenaX,helenaZ} from '../../model/ambulatoryFrame.mjs'
import {chapelY} from '../../model/belowFrame.mjs'
import {textures,zone,group,writeRaw} from '../../model/geom.mjs'
const data=fileURLToPath(new URL('../../dist/data/',import.meta.url))
const dest=process.argv[2]
if(!dest)throw Error('Supply an empty workspace')
fs.mkdirSync(dest,{recursive:true})
const sha=b=>createHash('sha256').update(b).digest('hex')
const digests={}
function asset(path){
 const b=fs.readFileSync(join(data,path))
 digests[path]=sha(b)
 return b[0]===31&&b[1]===139?gunzipSync(b):b
}
const origin=[helenaX,chapelY,helenaZ]
await ready
const model=openMesh(asset('stone.bin')),detail=asset('zones/chapel.bin')
const entries=model.details.filter(e=>e.area==='helena')
for(const e of entries)textures[e.m]=model.textures[e.m]
const prefix=join(dest,'pillars')
zone('helena',()=>group(...origin,0,helenaSupports))
writeRaw(prefix)
const input=JSON.parse(fs.readFileSync(prefix+'.json'))
const array=(key,C)=>{const b=fs.readFileSync(prefix+key);return new C(b.buffer,b.byteOffset,b.byteLength/C.BYTES_PER_ELEMENT)}
const points=array('.vert',Float32Array),corners=array('.tri',Uint32Array)
const runs={},shafts=[0,0,0,0],targets=rows.flat()
const indexKey=(a,b,c)=>[a,b,c].sort().join('/')
const mask=new Uint8Array(entries.reduce((s,e)=>s+e.ic/3,0))
let offset=0,nv=0,largest=0
const {min,abs,round,hypot}=Math
for(const e of entries){
 const fi=input.groups.find(g=>g.m===e.m&&g.part===e.part)
 nv+=e.count
 if(!fi){offset+=e.ic/3;continue}
 const map=new Map()
 const {center:c,scale:s}=e
 const {packed,index}=fineLevel(e,detail,firstLevel(e,model.body).packed)
 const xyz=new Int16Array(packed.buffer)
 const keys=Array.from({length:e.count},(_,i)=>[xyz[8*i],xyz[8*i+1],xyz[8*i+2]].join(','))
 for(let i=0;i<fi.ic;i+=3){
   const ids=[]
   let x=0,z=0
   for(let k=0;k<3;k++){
     const v=corners[fi.i+i+k]*12
     ids.push([0,1,2].map(j=>round((points[v+j]-c[j])/s[j])).join(','))
     x+=(points[v]-helenaX)/3;z+=(points[v+2]-helenaZ)/3
   }
   const h=indexKey(...ids),r=targets.map(([a,b])=>hypot(x-a,z-b))
   const best=min(...r)
   largest=Math.max(largest,best)
   const id=r.indexOf(best)+1
   if(map.has(h)){
     const old=map.get(h)
     assert.equal(old.id,id)
     old.count++
   }else map.set(h,{id,count:1})
 }
 let total=0
 for(let k=0;k<index.length;k+=3){
   const key=indexKey(keys[index[k]],keys[index[k+1]],keys[index[k+2]])
   const face=map.get(key)
   if(!face?.count)continue
   mask[offset+k/3]=face.id;shafts[face.id-1]++
   face.count--;total++
 }
 assert.equal(total,fi.ic/3,'Missing '+e.m)
 if(total<e.ic/3||e.m==='helShaft')console.log(e.m,total,'/',e.ic/3)
 runs[e.m]=total
 offset+=e.ic/3
}
assert.equal(offset,1204011)
assert.equal(nv,985146)
assert.equal(shafts.reduce((a,b)=>a+b,0),204176)
assert.ok(largest<1.1)
const charts=[...new Set(entries.map(e=>textures[e.m]).map(t=>t.chart||(t.texture==='plain'?'grain':t.texture)))]
for(const key of charts){
 const path=key+'.webp'
 digests[path]=sha(fs.readFileSync(join(data,path)))
}
const manifest={origin,columns:targets,flanks,materialCounts:runs,shafts,faces:offset,vertices:nv,mask:sha(mask),digests}
fs.writeFileSync(join(dest,'mask.bin'),mask)
fs.writeFileSync(join(dest,'release.json'),JSON.stringify(manifest,null,1)+'\n')
console.log(shafts,'max radius',largest,'mesh',offset,'vertices',nv,'colour maps',charts.length)
