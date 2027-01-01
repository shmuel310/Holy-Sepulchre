// Extract the original two full-detail groups with their packed data intact.
// The other version is already published as the optional inner-drum packet.
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import path from 'node:path'
import {gunzipSync,gzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {outerPacket} from './outer.mjs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'

const [project,folder]=process.argv.slice(2)
if(!project||!folder)throw Error('Usage: node release.mjs TOUR OUTPUT')
const tour=path.resolve(project)
const load=f=>import(pathToFileURL(path.join(tour,f)))
const {ready,openMesh,firstLevel,fineLevel}=await load('src/mesh.mjs')
const {isOriginal,drumPackage}=await load('src/innerDrum.mjs')
const {MeshoptEncoder:E}=createRequire(path.join(tour,'package.json'))('meshoptimizer')
await Promise.all([ready,E.ready])
const hash=b=>createHash('sha256').update(b).digest('hex')
const sources={}
const get=name=>{
 const b=readFileSync(path.join(tour,'dist/data',name+'.bin'))
 sources[name]=hash(b)
 return gunzipSync(b)
}
const base=openMesh(get('stone')),zone=get('zones/rotunda'),next=get('inner-drum')
const alt=drumPackage(base,next)
const selected=base.details.filter(isOriginal)
const materials={...base.textures,...alt.textures}
assert.deepEqual(selected.map(e=>e.m),['keyed','dressed'])
const textures=Object.fromEntries([...selected,...alt.details].map(e=>[e.m,materials[e.m]]))
let cursor=0
const body=[]
const add=x=>{const o=cursor;cursor+=x.byteLength;body.push(x);return o}
const mesh=selected.map(entry=>{
 const {m,count,center,scale,us,ic}=entry
 const {packed,index}=fineLevel(entry,zone,firstLevel(entry,base.body).packed)
 assert.equal(packed.length,count*16)
 assert.equal(index.length,ic)
 assert([...index].every(i=>i<count))
 const start=add(E.encodeVertexBuffer(packed,count,16))
 const split=add(E.encodeIndexBuffer(new Uint8Array(index.buffer,index.byteOffset,index.byteLength),ic,index.BYTES_PER_ELEMENT))
 return {m,count,center,scale,us,ic,initial:count,lc:ic,start,split,end:cursor}
})
const vertices=mesh.reduce((s,e)=>s+e.count,0)
const faces=mesh.reduce((s,e)=>s+e.ic/3,0)
assert.equal(vertices,23235)
assert.equal(faces,25760)
const header=Buffer.from(JSON.stringify({type:'original-drum',version:2,details:mesh,textures,vertices,faces,offset:cursor}))
const u=Buffer.alloc(4)
u.writeUInt32LE(header.byteLength)
const blob=gzipSync(Buffer.concat([u,header,...body]),{level:9})
const result=openMesh(gunzipSync(blob))
const compare=[]
for(let i=0;i<2;i++){
 const e=selected[i]
 const before=fineLevel(e,zone,firstLevel(e,base.body).packed)
 const after=firstLevel(result.details[i],result.body)
 assert.deepEqual(before.packed,after.packed)
 const {index:f}=before,{index:g}=after
 for(let j=0;j<f.length;j+=3){
  const a=f[j],b=f[j+1],c=f[j+2],x=g[j],y=g[j+1],z=g[j+2]
  assert((x===a&&y===b&&z===c)||(x===b&&y===c&&z===a)||(x===c&&y===a&&z===b))
 }
 compare.push({material:e.m,count:e.count,faces:e.ic/3,vertices:hash(after.packed),
                indices:hash(new Uint8Array(g.buffer,g.byteOffset,g.byteLength))})
}
mkdirSync(folder,{recursive:true})
const dest=path.join(folder,'original.bin')
writeFileSync(dest+'.partial',blob)
renameSync(dest+'.partial',dest)
const outside=await outerPacket(tour,base,zone,folder)
const report={sources,outside,compressed:blob.length,hash:hash(blob),vertices,faces,compare}
writeFileSync('release.json',JSON.stringify(report,null,1)+'\n')
console.log('Release verified',vertices,'vertices',faces,'triangles',blob.length,'bytes')
