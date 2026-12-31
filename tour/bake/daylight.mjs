// Run after pack.mjs, with the same movement packets. The optional
// lighting file is independent so it need not delay the opening view.
// Usage: node bake/daylight.mjs bake/daylight.raw dist/data assets/rt bake/parvis.raw
import {MeshoptEncoder as E} from 'meshoptimizer'
import {openMesh,firstLevel,ready} from '../src/mesh.mjs'
import {readFileSync as read,writeFileSync as write,mkdirSync,renameSync,unlinkSync} from 'node:fs'
import {join} from 'node:path'
import {gunzipSync as gunzip,gzipSync as gzip} from 'node:zlib'
import assert from 'node:assert/strict'
const [raw='bake/daylight.raw',data='dist/data',out='assets/rt',court='bake/parvis.raw']=process.argv.slice(2)
const light=read(raw),ir=read('bake/scene.irr'),direct=read('bake/scene.sun')
const n=light.length
const pools=read(court)
assert.equal(n*2,pools.length)
assert.equal(n,direct.length)
assert.equal(n*12,ir.length)
const {details,body}=openMesh(gunzip(read(join(data,'stone.bin'))))
const {groups}=JSON.parse(read('bake/scene.json'))
assert.equal(groups.length,details.length)
const idx=read('bake/scene.tri'),tri=new Uint32Array(idx.buffer,idx.byteOffset,idx.byteLength/4)
await Promise.all([E.ready,ready])
const address=new Map()
let packet,bytes
const parts=[Buffer.from('VLT2')]
let vertices=0,initial=0,facades=0,pairs=0
for(let j=0;j<details.length;j++){
 const e=details[j],g=groups[j]
 const {v,i,ic,m,part,area,vc}=g
 assert.deepEqual([m,area,ic,part],[e.m,e.area,e.ic,e.part])
 let sorted=tri.slice(i,i+ic)
 for(let k=0;k<ic;k++)sorted[k]-=v
 const [map,count]=E.reorderMesh(sorted,true,true)
 assert.equal(count,e.count)
 if(packet!==e.packet){
  packet=e.packet
  if(!address.has(packet))address.set(packet,gunzip(read(join(data,'zones',packet+'.bin'))))
  bytes=address.get(packet)
 }
 const extra=Buffer.alloc(count),preview=Buffer.alloc(e.initial)
 const pair=Buffer.alloc(count*2),early=Buffer.alloc(e.initial*2)
 let lit=false
 const expected=firstLevel(e,body).packed
 let w=0
 const sign=new Uint8Array(count)
 for(let k=0;k<vc;k++){
   const dst=map[k]
   if(dst>=count)continue
   extra[dst]=light[v+k]
   sign[dst]=direct[v+k]
   const src=2*(v+k),p=pools[src],q=pools[src+1]
   if(p||q)lit=true
   pair[dst*2]=p
   pair[dst*2+1]=q
 }
 for(let k=0;k<count;k++){
  if(bytes[e.offset+(k>>3)]&(1<<(k&7))){
    assert.equal(sign[k],expected[16*w+15]>>7,'Lighting order mismatch '+m)
    early[w*2]=pair[k*2]
    early[w*2+1]=pair[k*2+1]
    preview[w++]=extra[k]
  }
 }
 assert.equal(e.initial,w)
 parts.push(Buffer.from([lit?1:0]),preview)
 if(count>e.initial)parts.push(extra)
 else assert.ok(preview.equals(extra))
 if(lit){
   pairs+=w
   parts.push(early)
   if(count>e.initial){parts.push(pair);pairs+=count}
   else assert.ok(pair.equals(early))
   facades++
 }
 initial+=w;vertices+=count
}
const packed=gzip(Buffer.concat(parts),{level:9})
mkdirSync(out,{recursive:true})
// The prepared site may share unchanged media with older snapshots.
// Publish new inodes rather than truncating a file in the archive.
function publish(filename,bytes){
 const dest=join(out,filename),tmp=dest+'.'+process.pid+'.pending'
 write(tmp,bytes,{flag:'wx'})
 try{renameSync(tmp,dest)}
 catch(error){unlinkSync(tmp);throw error}
}
const lamps=read('bake/scene.light')
assert.equal(lamps.length%28,0,'Incomplete lamp record')
publish('lamps.bin',lamps)
publish('lighting.bin',packed)
console.log({vertices,initial,facades,pairs,detail:details.length,zones:address.size,bytes:packed.length})
