// Independently re-open both packets for each acquisition, test the full
// range of shaft sections, record support by bearing and camera witnesses.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {sampleData,meta,release,labels,shaft,methods,project,separation} from '../../src/surveyRoom/geometry.mjs'
import {maxY,minY,diameter,section} from '../../src/surveyRoom/profile.mjs'
import {renderer,readToken,tokenOf} from '../../src/surveyRoom/renderer.mjs'

const root=fileURLToPath(new URL('../../dist/data/',import.meta.url))
const work=process.argv[2]
if(!work)throw Error('Specify the temporary directory used for isolate.mjs and build.sh')
const hash=b=>createHash('sha256').update(b).digest('hex')
const asset=(file,digest=release.digests[file])=>{
 const b=fs.readFileSync(path.join(root,file))
 assert.equal(hash(b),digest,file)
 return gunzipSync(b)
}
const local=k=>fs.readFileSync(path.join(work,k))
const reader=await renderer(local('inspect.wasm'))
const flags=local('mask.bin')
assert.equal(hash(flags),release.mask)
assert.deepEqual(JSON.parse(local('release.json')),release)
await reader.mesh(asset('stone.bin'),asset('zones/chapel.bin'),flags)
for(const k of methods)for(const part of ['preview','rest']){
 const entry=meta[k][part]
 reader.scan(sampleData(asset('plans/'+entry.key+'.bin',entry.sha256),k,part))
}
const round=(a,n=3)=>a==null?null:Number(a.toFixed(n))
const band=({count,candidates,near,present,q})=>({count,candidates,near,present,q:q.map(a=>round(a,2))})
const readings=[],check={heights:0,diameters:0,probes:0},tolerance={largestModelDifferenceMm:0,maxChordReprojectionMm:0}
for(const [j,id] of labels.entries()){
 const {polygons}=reader.profile.pillars[j]
 assert.equal(polygons.length,2944)
 const checks=[],points=new Set()
 for(let mm=minY;mm<=maxY;mm++){
   const y=mm/1000,[x,z,r]=shaft(j,y)
   const edges=section(polygons,y)
   check.heights++
   assert.ok(edges.length>=64&&edges.length<=128,edges.length)
   for(let n=0;n<8;n++){
     const d=diameter(edges,x,z,Math.cos(n*Math.PI/8),Math.sin(n*Math.PI/8))
     check.diameters++
     const diff=1000*Math.abs(d.length-2*r)
     tolerance.largestModelDifferenceMm=Math.max(tolerance.largestModelDifferenceMm,diff)
     assert.ok(diff<1)
     for(const p of [d.first,d.last]){
       const a=reader.resolve(p.id,p.xyz)
       const b=reader.restore(tokenOf(a))
       assert.deepEqual(a,b)
       assert.equal(a.pillar,j+1)
       assert.equal(a.material,'helShaft')
       const gap=1000*separation(p.xyz,a.xyz)
       tolerance.maxChordReprojectionMm=Math.max(tolerance.maxChordReprojectionMm,gap)
       assert.ok(gap<.0002)
       points.add(a.ordinal)
       check.probes++
     }
   }
   if(!(mm%50)||mm===minY||mm===maxY){
     const a=reader.profile.read(j,mm,'stereo'),b=reader.profile.read(j,mm,'lidar')
     checks.push({mm,center:[round(x,6),round(z,6)],design:round(2000*r),
       eastWest:round(a.eastWest.length*1000),northSouth:round(a.northSouth.length*1000),
       stereo:band(a.band),lidar:band(b.band)})
   }
 }
 const summary=Object.fromEntries(methods.map(k=>[k,band(reader.profile.read(j,1450,k).body)]))
 console.log(id,summary.stereo.present,summary.lidar.present,summary.stereo.count,summary.lidar.count)
 readings.push({id,selectedFaces:points.size,summary,checks})
}
const tests=[
 {center:[.5,6.2,0],az:-90,tilt:0,axis:1,side:-1,level:-5.3,span:14.4,mark:true},
 {center:[1,1.28,0],az:0,tilt:90,axis:2,level:1.24,span:15.6,mark:true},
 {center:[.5,2.9,0],az:-58,tilt:32,axis:2,level:4.02,span:16.7,mark:true},
 {center:[-.034,7,0],az:-82,tilt:-90,axis:2,level:4.75,side:-1,span:13.35},
 ...release.columns.map(([x,z],i)=>({center:[x,3.46,z],az:-37,tilt:-8,pillar:i+1,span:1.42}))]
const cameras=[]
for(const [v,view] of tests.entries()){
 const w=640,h=505
 for(const layer of ['model','stereo','lidar']){
   const f=reader.draw(view,w,h,layer,{shadow:0,points:1})
   let n=0,maximum=0
   for(let j=0;j<w*h;j+=109){
     const x=j%w,y=Math.floor(j/w),p=reader.pick(f,x,y)
     if(!p){assert.ok(!f.ids[j]);continue}
     assert.equal(p.kind,layer)
     if(view.pillar&&layer==='model')assert.equal(p.pillar,view.pillar)
     const key=tokenOf(p)
     assert.deepEqual(reader.restore(key),p)
     assert.equal(readToken(key).ordinal,p.ordinal)
     const [u,l]=project(p.xyz,f)
     const d=Math.hypot(u-x,l-y)
     maximum=Math.max(maximum,d)
     assert.ok(d<(layer==='model'?.002:6.001))
     n++
   }
   assert.ok(n>0)
   cameras.push({v,layer,n,maxPixelRadius:round(maximum,6)})
 }
}
const expected={check,tolerance:Object.fromEntries(Object.entries(tolerance).map(([k,v])=>[k,round(v,8)])),readings,cameras}
const record=fileURLToPath(new URL('profiles.json',import.meta.url))
if(process.argv.includes('--write'))fs.writeFileSync(record,JSON.stringify(expected)+'\n')
else assert.deepEqual(JSON.parse(fs.readFileSync(record)),expected)
console.log(check,expected.tolerance,cameras.reduce((n,r)=>n+r.n,0),'frame witnesses')
