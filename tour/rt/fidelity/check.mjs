// Fast, deterministic checks of the saved comparisons and worker. The full
// ray test in the README also runs the real selector at each camera.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {canRefine,renderingLevel,automaticLevel} from '../../src/ray/detail.mjs'
import {printLevel} from '../../src/ray/print.mjs'
import {stops} from '../../src/stops.mjs'

const file=path=>readFileSync(new URL(path,import.meta.url))
const load=path=>JSON.parse(file(path))
const sha=data=>createHash('sha256').update(data).digest('hex')
const code=gunzipSync(file('../../dist/data/rt/architecture.bin'))
const manifest=load('images.json')
const worker=sha(code),module=sha(file('../../dist/data/rt/studio.bin'))
assert.equal(worker,manifest.worker)
assert.equal(module,manifest.module)
assert.ok(code.includes('P.eye.w>.5')&&code.includes('data/rt/studio.bin')&&code.includes('fn secondary('))
const ids=stops.map(s=>s.id)
for(const directory of ['../../bake/landmarks','../../../atlas/rotunda']){
 for(const [key] of load(directory+'/rt-cameras.json'))ids.push('photo-'+key)
}
assert.equal(ids.length,156)
assert.equal(new Set(ids).size,156)
for(const [name,budget] of [['desktop',400000],['print',460000],['large',720000]]){
 const d=load(name+'.json')
 assert.equal(d.referenceSHA256,'f8eaff942cef6b013396a4caad445e51f1a8a3320d5afba381e1da3617a834b5')
 assert.equal(d.budget,budget)
 assert.equal(d.profile,name)
 assert.equal(d.cameras,156)
 assert.deepEqual(d.views.map(r=>r.id),ids)
 assert.equal(d.rays,13415852)
 const total=(list,fn)=>list.reduce((n,v)=>n+fn(v),0)
 assert.equal(total(d.views,r=>r.rays),d.rays)
 assert.equal(d.regular.visible,13047465)
 assert.equal(d.churchRegular.visible,12852008)
 for(const key of ['regular','fine','churchRegular','churchFine']){
   const columns=key.startsWith('church')?d.churchColumns:d.columns
   assert.deepEqual([...(columns)],Object.keys(d[key]))
   columns.forEach((k,i)=>assert.equal(total(d.views,r=>r[key][i]),d[key][k]))
   for(const r of d.views){
     assert.equal(r[key].length,columns.length)
     assert.ok(r[key].every(n=>Number.isInteger(n)&&n>=0))
     assert.equal(r[key][2],r[key][3]+r[key][6]+r[key][7])
     assert.ok(r[key][2]<=r[key][1]&&r[key][1]<=r[key][0]&&r[key][0]<=r.rays)
   }
 }
 for(const k of ['detailFaces','used'])for(const i of [0,1])assert.equal(total(d.views,r=>r[k][i]),d[k][i])
 for(const r of d.views){
   assert.ok(r.used.every((n,i)=>n>0&&n<=budget&&r.detailFaces[i]<=n))
   assert.equal(r.regular[0],r.fine[0])
   assert.equal(r.churchRegular[0],r.churchFine[0])
   assert.ok(r.zones.length<=(name==='desktop'?4:5))
 }
 for(const [i,k] of ['improved','tied','worse'].entries()){
   assert.equal(d.views.filter(r=>Math.sign(r.fine[2]-r.regular[2])===i-1).length,d[k])
 }
 assert.ok(d.fine.beyond100mm<d.regular.beyond100mm*.4)
 assert.ok(d.churchFine.beyond100mm<d.churchRegular.beyond100mm*.15)
 console.log(name,d.rays,'rays',d.improved,'improved',d.tied,'tied',d.worse,'worse')
}
const test={key:'studio',level:printLevel}
assert.deepEqual(renderingLevel(test,false,true),{...printLevel,reflected:true})
assert.deepEqual(renderingLevel(test,true,false),{...printLevel,reflected:false,architecture:true})
assert.ok(!canRefine({key:'local',level:{budget:110000}})&&!canRefine({key:'quick',level:{budget:165000}}))
const settings={fineSurfaces:true,reflected:true}
for(const n of [110000,128000,280000,400000]){
 const level={budget:n,extra:320000,packets:2,live:true}
 const active=automaticLevel(level,settings)
 assert.equal(!!active.architecture,n===400000)
 assert.equal(active.budget,n)
 assert.equal(active.live,true)
 assert.equal(active.reflected,true)
 assert.equal(level.architecture,undefined)
}
assert.equal(manifest.pairs.length,6)
for(const id of ['courtyard','tomb','roofscape']){
 const pair=manifest.pairs.filter(r=>r.id===id)
 assert.equal(pair.length,2)
 assert.deepEqual(pair.map(r=>r.reflected),[false,true])
 for(const r of pair){
   assert.equal(r.cpu,worker)
   assert.equal(r.gpu,worker)
   assert.equal(r.triangles,400000)
   assert.equal(r.passes,4)
   assert.deepEqual(r.dimensions,[450,300])
   assert.ok(r.mean_absolute<.15)
   for(const k of ['cpu_png','gpu_png'])assert.match(r[k],/^[a-f0-9]{64}$/)
 }
 assert.notEqual(pair[0].cpu_png,pair[1].cpu_png)
 assert.notEqual(pair[0].gpu_png,pair[1].gpu_png)
}
const bands=manifest.pairs.find(r=>r.id==='courtyard'&&r.reflected)
assert.deepEqual(manifest.strips,{bands:5,cpu:bands.cpu_png,gpu:bands.gpu_png})
console.log('Verified the detail modes, three paired CPU and GPU views, both lighting options and tiled output')
