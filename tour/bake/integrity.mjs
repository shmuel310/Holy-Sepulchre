// For a packing change, pass the original unsplit stone.bin as argument.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {MeshoptDecoder as D} from 'meshoptimizer'
import assert from 'node:assert/strict'
import {openMesh,ready,firstLevel,fineLevel,roomIndex} from '../src/mesh.mjs'
await ready
const read=file=>gunzipSync(fs.readFileSync(file))
const old=process.argv[2]&&read(process.argv[2]),size=old&&old.readUInt32LE(0)
const orig=old&&JSON.parse(old.subarray(4,size+4))
const base=old&&old.subarray(size+4)
const {details,body,textures}=openMesh(read('dist/data/stone.bin'))
let zones={},vertices=0,faceCount=0,low=0,changed=0,enhanced=0,streams=0
const ends={}
for(let [j,d] of details.entries()){
  const src=zones[d.packet]??=read('dist/data/zones/'+d.packet+'.bin')
  const small=firstLevel(d,body),full=fineLevel(d,src,small.packed)
  const move=roomIndex(d,src)
  assert.equal(d.offset,ends[d.packet]||0)
  ends[d.packet]=d.stroll||d.stop
  if(move){
    streams++
    for(let n of move.index)if(n>=d.count)throw Error(d.m+' bad intermediate index')
    if(move.index.length<small.index.length)throw Error('fewer than motion faces')
  }
  enhanced+=(move?.index||small.index).length/3
  let map=new Uint32Array(d.initial),i=0
  for(let k=0;k<d.count;k++)if(src[d.offset+(k>>3)]&(1<<(k&7)))map[i++]=k
  assert.equal(d.initial,i)
  for(let n of full.index)if(n>=d.count)throw Error(d.m+' bad index')
  for(let n of small.index)if(n>=d.initial)throw Error(d.m+' bad coarse index')
  if(old){
    let {start,split,end,count,ic,lc,low:stop}=orig.details[j]
    assert.equal(d.count,count);assert.equal(d.ic,ic);assert.equal(d.lc,lc)
    const raw=new Uint8Array(count*16)
    D.decodeVertexBuffer(raw,count,16,base.subarray(start,split))
    assert(Buffer.from(raw).equals(full.packed))
    const idx=new Uint32Array(ic)
    D.decodeIndexBuffer(new Uint8Array(idx.buffer),ic,4,base.subarray(split,end))
    for(let k=0;k<ic;k++)if(idx[k]!==full.index[k])throw Error('high '+j+' '+k)
    // Triangle compression can cycle corners, but must preserve winding.
    if(lc){
      const before=new Uint32Array(lc)
      D.decodeIndexBuffer(new Uint8Array(before.buffer),lc,4,base.subarray(end,stop))
      for(let k=0;k<lc;k+=3){
       let first=map[small.index[k]]
       const z=before[k]===first?0:before[k+1]===first?1:2
       if(z)changed++
       for(let c=0;c<3;c++)if(before[k+(c+z)%3]!==map[small.index[k+c]])throw Error('low '+j+' '+k)
      }
    }
  }
  vertices+=d.count;faceCount+=d.ic/3;low+=d.lc/3
}
for(const [k,end] of Object.entries(ends))assert.equal(end,zones[k].length)
console.log('Checked',streams,'room indices with',enhanced,'motion faces after loading')
console.log('Checked',Object.keys(zones).length,'zones,',details.length,'draw groups,',vertices,'vertices,',faceCount,'faces and',low,'motion faces.')
if(old)console.log('High buffers byte-identical. Motion winding preserved.',changed,'cyclic permutations.')
