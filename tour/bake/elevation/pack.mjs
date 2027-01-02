// A photograph, full-mesh surface and optional light plate share one lens.
// Use --draft with an explicit output directory while waiting for renders.
// A public build requires a complete set of checked ThreeRT exposures.
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {gunzipSync,gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {imagePoint} from '../../src/landmarkData.mjs'
import {loadSurface,readCell,cellAt} from '../../src/landmarkSurface.mjs'
import {photoPacket} from '../../src/doorway/packets.mjs'
import {camera} from '../../src/portals/packets.mjs'
import {metalFiles} from './metal-pack.mjs'
import {siteFolder,spec} from '../../src/elevation/field.mjs'
import {observations} from '../../src/elevation/observations.mjs'
import {separation} from '../../src/surveyRoom/geometry.mjs'

const here=fileURLToPath(new URL('.',import.meta.url)),tour=join(here,'../..')
const [source,where]=process.argv.slice(2).filter(s=>!s.startsWith('--'))
const check=process.argv.includes('--check'),draft=process.argv.includes('--draft')
const dest=resolve(where||join(tour,'dist',siteFolder))
if(!check&&!source)throw Error('Specify a directory with registered photographs, surfaces and renders')
if(draft&&(!where||check||dest===resolve(tour,'dist',siteFolder)))throw Error('Draft output must be separate')
const read=(dir,name)=>readFileSync(join(dir,name))
const json=(name,dir=here)=>JSON.parse(read(dir,name+'.json'))
const sha=b=>createHash('sha256').update(b).digest('hex')
const index={}
function put(name,bytes,dir=dest){
 const target=join(dir,name)
 if(check)assert.equal(sha(readFileSync(target)),sha(bytes),name)
 else{
   mkdirSync(dir,{recursive:true})
   writeFileSync(target+'.pending',bytes)
   renameSync(target+'.pending',target)
 }
 if(dir===dest)index[name]={bytes:bytes.length,sha:sha(bytes)}
}
function packet(tag,...parts){
 const head=Buffer.alloc(4+4*parts.length)
 head.write(tag,'ascii')
 parts.forEach((p,i)=>head.writeUInt32LE(p.length,4+i*4))
 return Buffer.concat([head,...parts])
}
const sources=json('sources'),edges=json('edges'),witness=json('witness')
const record=draft?null:json('record',check?here:source)
const poses=new Map(json('rt-cameras').map(([id,mood,,,pose])=>[id,{...pose,id,mood}]))
const lighting={}
const rtWorker=sha(gunzipSync(read(tour,'dist/data/rt/architecture.bin')))
const names=Object.keys(sources)
assert.deepEqual(names,['fac161','fac46','fac43','fac31','fac109','fac50','fac163'])
const cameras={},images={}
let rays=0,valid=0,samples=0,worst=0
let canvas,strip,ctx
if(!check){
 canvas=createRequire(join(tour,'rt/plates/package.json'))('@napi-rs/canvas')
 strip=canvas.createCanvas(names.length*164,118);ctx=strip.getContext('2d')
 ctx.imageSmoothingQuality='high'
}
for(const [i,id]of names.entries()){
 const cal=edges[id],cam=camera(cal.camera)
 const [w,h]=cam.size
 cameras[id]=cam
 const spec=sources[id],name=id+'.bin'
 assert.deepEqual([spec.width,spec.height],cam.size)
 let bytes
 if(check)bytes=read(dest,name)
 else{
   const jpeg=read(source,id+'.jpg'),grid=read(source,'surfaces/'+cal.file)
   const model=read(source,id+'.webp')
   const rt=draft?model:read(source,id+'-rt.webp')
   bytes=packet('CAM1',jpeg,packet('SGH1',grid,model),rt)
   for(const file of [jpeg,model,...draft?[]:[rt]]){
     const photo=await canvas.loadImage(file)
     assert.deepEqual([photo.width,photo.height],cam.size)
     if(file!==jpeg)continue
     const width=Math.min(w,h*164/118),height=width*118/164
     const x=(w-width)/2,y=(h-height)*[.49,.47,.43,.50,.5,.5,.53][i]
     ctx.drawImage(photo,x,y,width,height,164*i,0,164,118)
   }
 }
 const {photo,surface,light}=photoPacket(bytes)
 if(!spec.clockwise&&spec.divisor===1)assert.equal(sha(photo),spec.original)
 else assert.equal(spec.clockwise?spec.sourceHeight:spec.sourceWidth,spec.divisor*w)
 const grid=await loadSurface(surface,cam)
 const n=new DataView(surface.buffer,surface.byteOffset,12).getUint32(4,true)
 assert.equal(sha(surface.subarray(12,n+12)),cal.sha)
 assert.equal(sha(grid.depth),cal.depth)
 assert.equal(sha(grid.edges),cal.edges)
 assert.equal(grid.depth.length,cal.rays)
 assert.equal(grid.depth.reduce((a,d)=>a+(d>0),0),cal.valid)
 if(!draft){
   const p=record[id]
   assert.equal(p.id,id)
   assert.equal(p.script,rtWorker)
   assert.ok(p.level.architecture&&p.level.reflected)
   assert.deepEqual(p.camera.eye,cam.eye)
   assert.equal(p.result.phase,'complete')
   assert.deepEqual(p.camera,poses.get(id))
   assert.equal(p.mode,'gallery')
   assert.equal(p.result.frames,4)
   assert.deepEqual([p.level.long,p.level.pixels,p.level.tilePixels],[1920,2116800,2250000])
   assert.equal(p.level.count,p.result.frames)
   assert.equal(p.result.faces,720000)
   assert.equal(p.level.lights,84)
   assert.equal(p.level.budget,720000)
   assert.equal(p.level.packets,3)
   assert.ok(p.dimensions.every(v=>Number.isInteger(v)&&v>0))
   lighting[id]={passes:p.result.frames,pixels:p.dimensions,faces:p.result.faces}
   assert.deepEqual(p.outputDimensions,cam.size)
   assert.equal(sha(light),p.output)
   assert.ok(p.maxError<.000001&&p.margin>.5)
 }
 assert.equal(witness[id].length,cal.checked)
 for(const [cell,mm,...xyz]of witness[id]){
   const p=readCell(grid,cell)
   samples++
   if(!mm){assert.equal(p,null);continue}
   assert.equal(grid.depth[cell],mm)
   assert.equal(cellAt(grid,...imagePoint(cam,p.xyz)),cell)
   worst=Math.max(worst,separation(xyz,p.xyz))
 }
 rays+=cal.rays
 valid+=cal.valid
 images[id]={photo:sha(photo),surface:sha(surface),full:sha(surface.subarray(12+n)),light:sha(light)}
 put(name,bytes)
}
assert.ok(worst<.000501)
assert.equal(rays,3781880)
assert.equal(valid,3781880)
assert.equal(samples,672)
put('views.webp',check?read(dest,'views.webp'):strip.toBuffer('image/webp',90))
let count=0
for(const key of ['high','low']){
 const src=read(here,key+'.gz')
 const points=observations(gunzipSync(src))
 assert.equal(points.total,key==='high'?5515:7323)
 count+=points.tracks.length
 put(key+'.bin',src)
}
assert.equal(count,3684)
const worker=await build({entryPoints:[join(tour,'src/elevation/worker.js')],
 bundle:true,write:false,format:'iife',minify:true,target:'es2020'})

const cells=read(here,'cells.gz')
assert.equal(sha(cells),json('cells').sha)
assert.equal(gunzipSync(cells).length,spec.stats.count*22)
put('reader.bin',packet('EEF2',gzipSync(worker.outputFiles[0].contents,{level:9}),cells))
for(const [path,b] of Object.entries(await metalFiles(check?dest:source,check)))put(path,b)
const meta=where?dest:here
const publish=(file,q)=>put(file,Buffer.from(JSON.stringify(q,null,1)+'\n'),meta)
if(!draft)publish('record.json',record)
publish('release.json',{rays,valid,samples,worst,images,index,lighting,threeRT:!draft})
console.log({rays,valid,samples,worst,count,bytes:Object.values(index).reduce((a,v)=>a+v.bytes,0),draft})
