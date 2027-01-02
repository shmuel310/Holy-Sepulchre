import {openMount,fittedFile,backFile,backSource} from '../tour/src/mount.mjs'
import {openMesh,firstLevel,fineLevel,roomIndex,ready} from '../tour/src/mesh.mjs'
import {drumPackage,replaceDrum} from '../tour/src/innerDrum.mjs'
import {detailedZones,selectedFaces} from '../tour/src/movingDetails.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {get,digest} from '../tour/bake/fittings/base.mjs'

const [packet='tour/dist/data/elevation/mounted.bin',out]=process.argv.slice(2)
await ready
const originalBack='data/'+backSource+'.webp'
assert.equal(fittedFile(originalBack),backFile)
assert.equal(fittedFile(backFile),backFile)
assert.equal(digest(readFileSync(join('tour/dist',originalBack))),'3a5e71cdde7bf7be6bf5798c9b139e80bd84a8049bdd78e1714082e0be386142')
assert.equal(digest(readFileSync(join('tour/dist',backFile))),'83ed6fcf36503ce87a33f877d24342429888862ed9c483f264ee247233fd1d6f')
for(const name of ['data/materials.webp','data/surface/gatepainting.webp','data/rt/lamps.bin'])
  assert.equal(fittedFile(name),name)
const src=readFileSync(packet)
console.log('mount',src.length,digest(src))
const optional=await openMount(gunzipSync(src))
const stone=get('stone'),zone=get('zones/shrine'),light=get('rt/lighting')
const model=openMesh(stone),drum=drumPackage(model,get('inner-drum'))
const lamps=readFileSync('tour/dist/data/rt/lamps.bin')
const original=[stone,zone,light,lamps].map(digest)
const glows=structuredClone(model.glows)
optional.checkHalo(glows)
glows[optional.halo].splice(1,3,...optional.candle)
await assert.rejects(openMount(gunzipSync(src).slice(0,-1)))
if(globalThis.crypto?.subtle){
 const damaged=gunzipSync(src)
 damaged[damaged.length-3]^=32
 await assert.rejects(openMount(damaged))
}
class Attribute{constructor(array){this.array=array;this.count=array.length}}
function strip(f,input,coarse=false){
 return optional.clean(f,new Attribute(input),coarse,Attribute).array
}
function same(a,b){
 // Index compression preserves cyclic winding.
 assert.equal(a.length,b.length)
 for(let j=0;j<a.length;j+=3){
   const [x,y,z]=[a[j],a[j+1],a[j+2]]
   const [r,s,t]=[b[j],b[j+1],b[j+2]]
   if(!(x===r&&y===s&&z===t||x===s&&y===t&&z===r||x===t&&y===r&&z===s))
      assert.fail('Wrong retained triangle '+j/3)
 }
}
for(const use of [false,true]){
 const variant=use?optional.fine:optional.draft
 const swap=(k,x)=>optional.replace(k,replaceDrum(k,x,use?drum:null),use)
 const z=swap('data/zones/shrine.bin',zone)
 const b=openMesh(swap('data/stone.bin',stone))
 assert.deepEqual(b.glows,glows)
 const changed=swap('data/rt/lamps.bin',lamps)
 const expected=Buffer.from(lamps)
 optional.candle.forEach((x,k)=>expected.writeFloatLE(x,585*28+4*k))
 assert.deepEqual(Buffer.from(changed),expected)
 assert.notDeepEqual(lamps,expected)
 const l=swap('data/rt/lighting.bin',light)
 let place=4,old=0,recent=0,moving=0
 for(const [k,e]of b.details.entries()){
   const n=e.initial+(e.initial===e.count?0:e.count)
   const extra=l[place]
   assert.ok(extra<=1)
   place+=1+n*(extra?3:1)
   if(k>=model.details.length)continue
   const prior=model.details[k]
   if(!optional.keep.has(prior.m)||prior.area!=='edicule'||prior.part!=='furnish'){
      if(prior.area==='edicule')assert.deepEqual(e,prior)
      continue
   }
   const mesh={entry:prior},low=firstLevel(prior,model.body),reduced=firstLevel(e,b.body)
   const high=fineLevel(prior,zone,low.packed),fine=fineLevel(e,z,reduced.packed)
   optional.verify(prior,low.index,true)
   optional.verify(prior,high.index,false)
   assert.throws(()=>optional.verify(prior,new Uint32Array(3),true))
   same(strip(mesh,low.index,true),reduced.index)
   same(strip(mesh,high.index),fine.index)
   assert.deepEqual(fine.packed,high.packed)
   assert.equal(e.vis.filter((_,i)=>i%2).reduce((s,x)=>s+x,0),e.lc)
   const motion=roomIndex(prior,zone)
   if(motion)moving+=motion.index.length-strip(mesh,motion.index).length
   const name=[e.area,e.part,e.m].join('.')
   if(detailedZones(name,high.index)){
      const mask=optional.keep.get(prior.m).high
      const subset=strip(mesh,selectedFaces(name,6,high.index))
      assert.ok(subset.every(q=>!(mask[q>>3]&(1<<(q&7)))))
   }
   old+=prior.ic-e.ic;recent+=prior.lc-e.lc
 }
 assert.equal(place,l.byteLength)
 assert.deepEqual([old,recent,moving],[31022*3,2708*3,9528*3])
 let vertices=0,faces=0
 const a=new Float32Array(variant.vertices*12)
 const tri=new Uint32Array(variant.faces*3)
 const tags=new Uint8Array(variant.faces)
 for(const [i,e]of b.details.filter(e=>e.fittings).entries()){
    const {index,packed}=firstLevel(e,b.body)
    const s=new Int16Array(packed.buffer)
    for(let j=0;j<e.count;j++){
       const m=12*(vertices+j)
       for(let k=0;k<3;k++)a[m+k]=e.center[k]+s[8*j+k]*e.scale[k]
       let x=packed[16*j+6]/127-1,y=packed[16*j+7]/127-1,r=1-Math.abs(x)-Math.abs(y)
       if(r<0){const u=(1-Math.abs(y))*(x<0?-1:1);y=(1-Math.abs(x))*(y<0?-1:1);x=u}
       const q=Math.hypot(x,y,r)
       a[m+3]=x/q;a[m+4]=y/q;a[m+5]=r/q
       a[m+6]=s[j*8+4]/e.us;a[m+7]=s[j*8+5]/e.us
    }
    for(let j=0;j<index.length;j++)tri[3*faces+j]=vertices+index[j]
    tags.fill(i+1,faces,faces+index.length/3)
    faces+=index.length/3;vertices+=e.count
 }
 assert.equal(faces,variant.faces);assert.equal(vertices,variant.vertices)
 console.log(use?'with drum':'original drum',{vertices,faces,old:old/3,low:recent/3,moving:moving/3})
 if(out){
   const file=join(out,use?'fine':'draft')
   writeFileSync(file+'.vert',a);writeFileSync(file+'.tri',tri);writeFileSync(file+'.tags',tags)
 }
}
assert.deepEqual(original,[stone,zone,light,lamps].map(digest))
console.log('Release preserved')
