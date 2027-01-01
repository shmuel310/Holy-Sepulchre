// Test the two scan packets against the released chapel, including
// observations near both ends of each packet, openings and scan voids.
// An optional Embree executable checks the answers independently using
// single-precision triangles and the same quantised sample positions.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {renderer,tokenOf} from '../../src/surveyRoom/renderer.mjs'
import {meta,point,release,separation,sampleData,triangles,vertex,methods} from '../../src/surveyRoom/geometry.mjs'
const [dir,embree]=process.argv.slice(2)
if(!dir)throw Error('Pass the scratch directory with inspect.wasm and mask.bin')
const data=fileURLToPath(new URL('../../dist/data/',import.meta.url))
const load=path=>gunzipSync(readFileSync(join(data,path+'.bin')))
const read=key=>readFileSync(join(dir,key))
const mesh=await renderer(read('inspect.wasm'))
const mask=read('mask.bin'),stone=load('stone'),chapel=load('zones/chapel')
await mesh.mesh(stone,chapel,mask)
let count=0,maxReplay=0,maxArchive=0,far=0,glass=0
const sources={},endpoints=[],values=[]
const round=(n,places=6)=>Number(n.toFixed(places))
for(const k of methods){
 const stats=[]
 for(const part of ['preview','rest']){
   const cloud=sampleData(load('plans/'+meta[k][part].key),k,part)
   mesh.scan(cloud)
   const {n,q}=cloud
   const take=new Set([0,n-1])
   for(let i=0;i<112;i++)take.add(Math.floor(n*(i+.5)/112))
   let furthest=0
   for(let i=0;i<n;i++)if(q[i+5*n]>q[furthest+5*n])furthest=i
   take.add(furthest)
   if(k==='stereo'&&part==='preview')take.add(76748)
   if(k==='lidar'&&part==='rest')take.add(814241-meta.lidar.sample)
   for(const i of take){
     const ordinal=part==='preview'?i:i+meta[k].sample
     const sample=point(q,n,i,k,ordinal)
     const {hit,metres}=mesh.closest(sample)
     const p=mesh.restore(tokenOf(hit))
     assert.deepEqual(p,hit)
     const gap=separation(p.xyz,sample.xyz)*1000
     const error=Math.abs(metres*1000-sample.mm)
     maxReplay=Math.max(maxReplay,Math.abs(metres*1000-gap))
     maxArchive=Math.max(maxArchive,error)
     if(hit.material==='plateGlass')glass++
     if(metres>.20)far++
     stats.push(error)
     endpoints.push(...sample.xyz)
     values.push(metres)
     if(error>1.38)console.log('outlier',k,ordinal,sample.mm,gap,hit.material)
     count++
   }
 }
 stats.sort((a,b)=>a-b)
 sources[k]={count:stats.length,medianMm:round(stats[stats.length>>1]),maxMm:round(stats.at(-1))}
}
console.log(count,sources,'glass',glass,'>20 cm',far)
console.log('max archive deviation (mm)',maxArchive,'max mark error (mm)',maxReplay)
assert.ok(maxReplay<.05)
assert.ok(maxArchive<1.38)
const record={count,sources,far,glass,maxArchive:round(maxArchive),maxReplay:round(maxReplay)}
const recordFile=fileURLToPath(new URL('./nearest.json',import.meta.url))
if(embree){
 const xyz=new Float32Array(3*release.vertices),indices=new Uint32Array(3*release.faces)
 let v=0
 for await(const {first,center,e,index,packed}of triangles(stone,chapel,mask)){
   for(let i=0;i<e.count;i++)xyz.set(vertex(packed,i,center,e.scale),(v+i)*3)
   for(let i=0;i<index.length;i++)indices[(first-1)*3+i]=index[i]+v
   v+=e.count
 }
 const base=join(dir,'assert-nearest')
 writeFileSync(base+'.xyz',xyz)
 writeFileSync(base+'.faces',indices)
 writeFileSync(base+'.points',Float32Array.from(endpoints))
 execFileSync(embree,[base,base+'.points',base+'.hits'],{stdio:'inherit'})
 const results=readFileSync(base+'.hits')
 assert.equal(results.byteLength,count*20)
 let discrepancy=0
 for(let i=0;i<count;i++){
   const distance=results.readFloatLE(i*20+12)
   assert.ok(distance>=0)
   discrepancy=Math.max(discrepancy,1000*Math.abs(distance-values[i]))
 }
 console.log('Independent Embree, largest gap difference (mm)',discrepancy)
 assert.ok(discrepancy<.005)
 writeFileSync(recordFile,JSON.stringify({...record,checkedByEmbree:count,embreeMm:round(discrepancy)},null,1)+'\n')
}else{
 const {checkedByEmbree,embreeMm,...expected}=JSON.parse(readFileSync(recordFile))
 assert.deepEqual(record,expected)
}
