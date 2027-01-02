// Describe only textures, the Edicule geometry range and the dense
// acquisition already shipped with the tour and the atlas.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {areaBase} from '../../src/surveyRoom/prefix.mjs'
import {openMesh,ready,firstLevel,fineLevel} from '../../src/mesh.mjs'
const tour=fileURLToPath(new URL('../../',import.meta.url)),dir=join(tour,'dist')
const digest=b=>createHash('sha256').update(b).digest('hex')
const read=k=>readFileSync(join(dir,k))
const get=k=>JSON.parse(readFileSync(join(tour,'..',k)))
const {eastface}=get('atlas/packed/register.json')
const meta=get('studies/entrances/eastface/metadata.json')
assert.equal(eastface.count,meta.total)
assert.equal(eastface.count,64712)
assert.deepEqual(eastface.origin,meta.frameOriginInChurch)
const clouds=eastface.blocks.map(([k,n,rest,size])=>{
 const path='atlas/b_'+k+'.bin'
 const raw=read(path)
 assert.equal(size,raw.length)
 assert.equal(gunzipSync(raw).length,12*n)
 return {path,k,n,sha:digest(raw)}
})
const stone=read('data/stone.bin')
const model=openMesh(gunzipSync(stone))
const prefix=areaBase(model,'edicule')
const packet=read('data/zones/shrine.bin')
const detail=gunzipSync(packet)
const area=openMesh(prefix)
let faces=0,vertices=0,clear=0
const textures={}
await ready
for(const e of area.details){
 const t=area.textures[e.m]
 assert.equal(e.area,'edicule')
 assert.equal(e.packet,'shrine')
 const key=t.chart||(t.texture==='plain'?'grain':t.texture)
 textures[key]=digest(read('data/'+key+'.webp'))
 const start=firstLevel(e,area.body).packed
 const {index,packed}=fineLevel(e,detail,start)
 assert.equal(index.length,e.ic)
 assert.equal(packed.length,e.count*16)
 vertices+=e.count
 faces+=e.ic/3
 if(t.clear)clear+=e.ic/3
}
assert.equal(faces,456727)
assert.equal(vertices,430224)
assert.deepEqual(meta.studyToChurch,[[0,0,1],[0,1,0],[-1,0,0]])
assert.deepEqual(eastface.origin,[3.258,0,0])
assert.deepEqual(meta.high.calibrations.fac161,meta.ref)
const target=join(tour,'src/elevation/site.json')
const body=JSON.stringify({origin:meta.frameOriginInChurch,ref:meta.ref,clouds,
  stats:{count:meta.total,registered:meta.registered,other:meta.otherRegistered,agreement:meta.agreementMedian},
  faces,vertices,clear,textures,prefix:digest(prefix),zone:digest(packet)},null,1)+'\n'
if(process.argv.includes('--check'))assert.equal(readFileSync(target,'utf8'),body)
else writeFileSync(target,body)
console.log(area.details.length,faces,vertices,clear,Object.keys(textures).length,prefix.length)
