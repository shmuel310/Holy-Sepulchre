// Reopen every retained ray on the shipped 456,727-triangle Edicule.
// Independent of the rendering scene, texture filtering and zoom.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {openMesh} from '../../src/mesh.mjs'
import {spec,atlas,indexAt,readerFor,mesh,readField,world,local,church,fit,front} from '../../src/elevation/field.mjs'
import {areaBase} from '../../src/surveyRoom/prefix.mjs'
import {separation} from '../../src/surveyRoom/geometry.mjs'
import {decodeReader} from '../../src/surveyRoom/bundle.mjs'
const here=fileURLToPath(new URL('.',import.meta.url)),tour=join(here,'../..')
const read=path=>readFileSync(join(tour,'dist',path))
const program=process.argv[2]?readFileSync(process.argv[2]):decodeReader(read('data/helena-reader.bin')).binary
const meshBytes=areaBase(openMesh(gunzipSync(read('data/stone.bin'))),'edicule')
const loader=await readerFor(program)
const field=await readField(readFileSync(join(here,'cells.gz')),spec.clouds.map(c=>read(c.path)))
field.load(loader)
await mesh(loader,meshBytes,read('data/zones/shrine.bin'))
assert.equal(field.originals.length,fit.unique)
const file=readFileSync(join(tour,'../studies/entrances/eastface/edicule.ply'))
const raw=file.subarray(file.indexOf('end_header\n')+11)
const failures=[],faces=new Set(),lows=new Set(),fine=new Set()
const results=new Float64Array(fit.valid)
let missing=0,m=0,apron=0,registration=0
for(let i=0;i<spec.stats.count;i++){
 const p=field.decode(i)
 assert.equal(p.ordinal,i)
 assert.equal(indexAt(p.atlas),i)
 assert.equal(atlas(i),p.code)
 assert.equal(field.reverse[p.index],i)
 assert.equal(p.triangle,field.triangles[i])
 assert.ok(p.gap<.065001)
 const original=church([0,1,2].map(j=>raw.readFloatLE(19*p.index+4*j)))
 registration=Math.max(registration,separation(original,p.xyz))
 const observed=field.identify(loader.resolve(1000000+i))
 assert.equal(observed.code,p.code)
 assert.deepEqual(church(front(p.high)),p.high)
 assert.ok(separation(p.high,local(world(p.high)))<1e-14)
 const match=field.locate(loader,i)
 fine.add(p.fine)
 if(p.signed===null){
   assert.equal(p.triangle,-1)
   assert.equal(p.ray,undefined)
   assert.equal(match,undefined)
   missing++
   continue
 }
 const {code,part,xyz,ordinal,weights,rounding}=match
 faces.add(p.triangle)
 assert.equal(ordinal,p.triangle-fit.offset+1)
 assert.equal(part==='apron'||part==='furnish',true)
 if(part==='apron')apron++
 assert.ok(code.startsWith('m'))
 assert.ok(weights[0]+weights[1]<=1e6)
 assert.ok(Math.abs(p.ray[0]-p.high[0]-p.signed*.001)<1.e-10)
 results[m++]=separation(xyz,p.ray)
 if(roundedError(rounding,results[m-1]))failures.push([p.index,p.triangle,rounding])
}
function roundedError(a,b){return !Number.isFinite(a)||Math.abs(a-b)>1e-12||a>.0001}
assert.equal(fine.size,fit.count)
for(let j=0;j<field.originals.length;j++){
 const p=field.identify(loader.resolve(2000000+j))
 assert.equal(p.kind,'low')
 assert.deepEqual(p.xyz,p.low)
 assert.equal(indexAt(p.code.slice(1)),field.originals[j])
 lows.add(p.coarse)
}
assert.equal(lows.size,fit.unique)
assert.equal(m,fit.valid)
assert.equal(missing,fit.count-fit.valid)
assert.equal(faces.size,fit.faces)
assert.equal(apron,fit.apron)
results.sort()
console.log('PLY difference',registration,'m, incidence (median, 95%, max) mm',
 [results[m>>1],results[Math.floor(.95*m)],results[m-1]].map(v=>v*1000))
assert.ok(registration<.000001)
assert.equal(failures.length,0,JSON.stringify(failures.slice(0,4)))
for(const key of ['eastface2.27','eastface0.00','eastface1.34770','eastface0.29942','eastface1.1x'])assert.equal(indexAt(key),-1)
console.log(m,'hits',missing,'misses',faces.size,'distinct triangles',lows.size,'unique lower samples')
