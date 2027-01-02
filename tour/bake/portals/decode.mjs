// Decode the exact topology and single-precision positions supplied to
// the browser. This does not need the 3D author's original build files.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {openMesh,ready,firstLevel,fineLevel} from '../../src/mesh.mjs'

const dest=process.argv[2]
if(!dest)throw Error('Supply a scratch directory')
const dir=fileURLToPath(new URL('../../dist/data/',import.meta.url))
const read=k=>gunzipSync(fs.readFileSync(join(dir,k+'.bin')))
await ready
fs.mkdirSync(dest,{recursive:true})
const {body,details}=openMesh(read('stone'))
const packets=new Map(),faces=fs.openSync(join(dest,'visit.faces'),'w')
const xyz=fs.openSync(join(dest,'visit.xyz'),'w')
const a=createHash('sha256'),b=createHash('sha256')
function write(fd,arr,hash){
 const buf=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength)
 hash.update(buf)
 let p=0
 while(p<buf.byteLength)p+=fs.writeSync(fd,buf,p,buf.byteLength-p)
}
const manifest=[]
let base=0,count=0,local=1
for(const e of details){
 if(!packets.has(e.packet))packets.set(e.packet,read('zones/'+e.packet))
 const {index,packed}=fineLevel(e,packets.get(e.packet),firstLevel(e,body).packed)
 const src=new Int16Array(packed.buffer,packed.byteOffset,8*e.count)
 const dst=new Float32Array(e.count*3)
 for(let i=0;i<e.count;i++)for(let j=0;j<3;j++)
   dst[i*3+j]=e.center[j]+e.scale[j]*src[i*8+j]
 const indices=new Uint32Array(index.length)
 for(let i=0;i<index.length;i++)indices[i]=index[i]+base
 write(xyz,dst,a);write(faces,indices,b)
 manifest.push([e.area,e.part,e.m,count,index.length/3,e.area==='facade'?local:0])
 if(e.area==='facade')local+=index.length/3
 base+=e.count;count+=index.length/3
}
fs.closeSync(xyz)
fs.closeSync(faces)
assert.equal(base,13189409)
assert.equal(count,16110299)
const report={positions:a.digest('hex'),triangles:b.digest('hex'),vertices:base,count,groups:manifest}
fs.writeFileSync(join(dest,'visit.json'),JSON.stringify(report))
console.log(report.positions,report.triangles,base,count)
