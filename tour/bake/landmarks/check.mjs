// Pure data and packet tests. Run with Node.js 22 or later.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {groups,sites,study,validPair,spanFrom,stats,snapshot,fromAddress,address,atlasAddress,imagePoint} from '../../src/landmarkData.mjs'
import {openArchive} from '../../src/landmarkView.js'
const read=name=>readFileSync(new URL(name,import.meta.url))
const load=name=>JSON.parse(read(name))
const sha=b=>createHash('sha256').update(b).digest('hex')
const close=(n,t,eps=1e-6)=>assert.ok(Math.abs(n-t)<eps,n+' != '+t)
const data=read('../../dist/data/landmarks.bin')
const manifest=load('./images.json')
const evidence=load('./evidence.json')
const optics=load('./rt-cameras.json')
const pictures=openArchive(data)
const worker=sha(gunzipSync(read('../../dist/data/rt/indirect.bin')))
assert.equal(sha(data),manifest.sha)
assert.equal(data.byteLength,manifest.bytes)
const full=manifest.size==='original'
assert.ok(data.byteLength<=(full?7500000:1500000))
if(full)assert.equal(manifest.quality,94)
assert.equal(pictures.size,9)
for(const cut of [1,4,300,data.length-1])assert.throws(()=>openArchive(data.subarray(0,cut)))
assert.throws(()=>openArchive(Buffer.concat([data,Buffer.of(1)])))
let examples=0,pairs=0,both=0,maxShift=0
for(const k of groups){
 const d=study(k),marks=d.marks
 const ids=marks.map((x,i)=>i).filter(i=>marks[i].support>=2)
 const raw=evidence[k]
 for(const cam of d.views){
   const id=d.sources[cam.id].key,rec=manifest.reports[id]
   assert.ok(['preview','study'].includes(rec.mode))
   if(full){
     assert.equal(rec.mode,'study')
     assert.equal(rec.output[0],rec.source)
     assert.equal(rec.level.budget,550000)
   }
   assert.equal(rec.source,raw.cameras[cam.id].sha)
   const view=optics.find(row=>row[0]===id)
   assert.deepEqual(rec.camera,{id,...view[4],mood:view[1]})
   assert.equal(rec.script,worker)
   assert.ok(rec.level.reflected&&rec.margin>0&&rec.maxError<1e-6)
   assert.equal(rec.result.phase,'complete')
   assert.equal(rec.result.frames,rec.mode==='preview'?4:24)
   for(const [i,b]of pictures.get(id).entries()){
     assert.equal(b.type,full&&i===0?'image/jpeg':'image/webp')
     assert.equal(sha(Buffer.from(await b.arrayBuffer())),rec.output[i])
   }
   for(const [i,uv]of Object.entries(cam.obs)){
     const p=imagePoint(cam,marks[i].p)
     const [j,observed,error]=raw.marks[i].observations.find(r=>r[0]===cam.id)
     assert.equal(cam.id,j)
     assert.deepEqual(uv,observed)
     for(let a=0;a<2;a++)close(p[a]-uv[a],error[a],.011)
   }
 }
 for(let i=0;i<sites[k].pairs.length;i++){
   const {a,b}=spanFrom(k,i)
   assert.ok(validPair(k,a,b))
   examples++
 }
 for(let a=0;a<marks.length;a++)for(let b=0;b<marks.length;b++){
   const usable=a!==b&&ids.includes(a)&&ids.includes(b)
   assert.equal(validPair(k,a,b),usable)
   if(!usable)continue
   assert.ok(d.views[0].obs[a]&&d.views[0].obs[b])
   const r=stats(k,a,b),reverse=stats(k,b,a)
   close(r.direct,Math.hypot(r.horizontal,r.rise))
   close(r.direct,reverse.direct)
   close(r.rise,-reverse.rise)
   close(Math.abs(r.largest.change),Math.max(...r.heldOut.map(x=>Math.abs(x.change))),1.01e-6)
   const atlas=new URLSearchParams(atlasAddress(k,a,b).split('?')[1])
   assert.equal(atlas.get('measure'),[a,b].map(i=>k+'0.'+marks[i].id).join('|'))
   for(const [view,cam]of d.views.entries()){
     const ctx={k,a,b,view}
     assert.deepEqual(fromAddress(address(ctx).split('?')[1]),ctx)
     const s=snapshot(ctx)
     assert.equal(s.camera,d.sources[cam.id].key)
     assert.equal(s.landmarks.length,2)
     assert.equal(s.sources.length,r.heldOut.length)
     assert.deepEqual(s.sensitivity.heldOut,r.heldOut)
     assert.equal(s.atlas,atlasAddress(k,a,b))
     close(s.measurements.distance,r.direct)
     assert.equal(new Set(s.sources.map(x=>x.url)).size,s.sources.length)
   }
   if(a<b){pairs++;if(r.model!==null)both++}
   maxShift=Math.max(maxShift,Math.abs(r.largest.change))
 }
}
for(const bad of ['site=__proto__','site=constructor','site=unction&a=-3&b=2','site=unction&a=4&b=5','a=2&b=2&view=12','a=3&b=foo&view=-4']){
 assert.deepEqual(fromAddress(bad),{k:'unction',a:0,b:1,view:0})
}
assert.deepEqual([examples,pairs,both],[23,330,139])
console.log({examples,pairs,both,maxShift,images:pictures.size,bytes:data.length,quality:manifest.quality})
