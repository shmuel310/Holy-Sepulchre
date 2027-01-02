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
import {decodeStudy,camera} from '../../src/portals/packets.mjs'
import {siteFolder,spec,world} from '../../src/portals/fabric.mjs'
import {slices,splitDetails,report as fitData} from '../../src/portals/details.mjs'
import {dimensions,projectPixel,toWall,wall} from '../../src/portals/wall.mjs'
import {sourceFace} from '../../src/portals/sightline.mjs'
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
const data=json('survey'),depth=json('depth')
const tracks=JSON.parse(gunzipSync(read(here,'links.bin')))
const record=draft?null:json('record',check?here:source)
const poses=new Map(json('rt-cameras').map(([id,mood,,,pose])=>[id,{...pose,id,mood}]))
const lighting={}
const rtWorker=sha(gunzipSync(read(tour,'dist/data/rt/architecture.bin')))
const names=Object.keys(sources)
assert.deepEqual(names,['front165','front91','front191','gate27','front58'])
const cameras={},images={}
let rays=0,valid=0,samples=0,worst=0
let canvas,strip,ctx
if(!check){
 canvas=createRequire(join(tour,'rt/plates/package.json'))('@napi-rs/canvas')
 strip=canvas.createCanvas(5*164,118);ctx=strip.getContext('2d')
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
     const x=(w-width)/2,y=(h-height)*[.81,.56,.39,.62,.16][i]
     ctx.drawImage(photo,x,y,width,height,164*i,0,164,118)
   }
 }
 const {photo,surface,light}=photoPacket(bytes)
 if(id!=='front165')assert.equal(sha(photo),spec.original)
 else assert.equal(spec.sourceWidth,2*w)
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
   const gallery=id==='gate27'||id==='front58'
   assert.equal(p.mode,gallery?'gallery':'4k')
   assert.equal(p.result.frames,gallery?4:24)
   assert.deepEqual([p.level.long,p.level.pixels,p.level.tilePixels],
     gallery?[1920,2116800,2250000]:[3840,11059200,2250000])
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
assert.equal(rays,2034560)
assert.equal(valid,1939807)
assert.equal(samples,480)
assert.equal(data.external.filter(d=>d.set==='check').length,20)
assert.equal(data.controls.length,16)
for(const d of data.external){
 const [u,v]=imagePoint(cameras.front91,world(d.xyz))
 assert.ok(Math.hypot(u-d.projected[0],v-d.projected[1])<.0001)
}
assert.equal(tracks.length,data.counts.shared)
let count=0
for(const t of tracks)for(const [i,u,v,px]of t.views){
 assert.notEqual(i,1)
 const [a,b]=imagePoint(cameras[names[i]],world(t.xyz))
 assert.ok(Math.abs(Math.hypot(u-a,v-b)-px)<.001)
 count++
}
assert.equal(count,2821)
put('views.webp',check?read(dest,'views.webp'):strip.toBuffer('image/webp',88))
put('ties.bin',read(here,'links.bin'))
const closeups=check?read(dest,'details.bin'):Buffer.concat(slices.map(({subject,camera})=>
   read(source,'details/'+subject+'-'+camera+'.webp')))
const cropIndex=splitDetails(closeups)
assert.equal(slices.length,37)
assert.equal(wall.plane.retainedMm.n,2522)
const [x0,y0,x1,y1]=wall.bounds
assert.deepEqual(toWall([x0,y1]),[0,0])
assert.ok(separation(toWall([x1,y0]),dimensions)<1e-7)
for(const {subject,camera,crop,...rest} of slices){
 if(subject!=='ladder')continue
 const view=wall.views[camera]
 assert.equal(view.sampleCheck,4096)
 for(const field of ['observation','fit','model']){
   assert.equal(view[field].length,10)
   for(let i=0;i<10;i++){
     const p=projectPixel(view.camera,...toWall(view[field][i]))
     assert.ok(separation(p,rest[field][i])<.0001)
   }
 }
 const [w,h]=dimensions
 for(let j=0;j<=32;j++)for(let i=0;i<=32;i++){
   const [u,v]=projectPixel(view.camera,i*w/32,j*h/32)
   assert.ok(u>crop[0]+2&&v>crop[1]+2&&u<crop[0]+crop[2]-2&&v<crop[1]+crop[3]-2)
 }
}
assert.ok(!Object.hasOwn(fitData.capitals.images,'front91'))
for(const q of slices){
 const blob=cropIndex.get(q.subject+'-'+q.camera)
 assert.equal(sha(blob),q.sha)
 if(!check){
   const image=await canvas.loadImage(blob)
   assert.deepEqual([image.width,image.height],q.crop.slice(2))
 }
}
put('details.bin',closeups)
const worker=await build({entryPoints:[join(tour,'src/portals/worker.js')],
 bundle:true,write:false,format:'iife',minify:true,target:'es2020'})
const incidence=check?decodeStudy(read(dest,'reader.bin')).triangles:read(source,'incidence.bin')
assert.equal(sha(incidence),depth.sha)
const byArea={}
const b=gunzipSync(incidence)
assert.equal(b.length,4*spec.stats.count)
for(let j=0;j<b.length;j+=4){
 const name=sourceFace(b.readUInt32LE(j))
 byArea[name]=(byArea[name]||0)+1
}
assert.deepEqual(byArea,depth.areas)
put('reader.bin',packet('PAR1',gzipSync(worker.outputFiles[0].contents,{level:9}),incidence))
const meta=where?dest:here
const publish=(file,q)=>put(file,Buffer.from(JSON.stringify(q,null,1)+'\n'),meta)
if(!draft)publish('record.json',record)
publish('release.json',{rays,valid,samples,worst,images,index,lighting,threeRT:!draft})
console.log({rays,valid,samples,worst,count,bytes:Object.values(index).reduce((a,v)=>a+v.bytes,0),draft})
