// One packet per viewpoint. The photographs stay at the resolution of
// the retained study, with the exact original JPEG and no digital retouch.
import {readFileSync,mkdirSync} from 'node:fs'
import {createRequire} from 'node:module'
import {join,resolve} from 'node:path'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {sha,json,publish,packet,dir,tour,published,data} from './pack.mjs'
import {photoPacket} from '../../src/doorway/packets.mjs'
import {loadSurface,readCell,cellAt} from '../../src/landmarkSurface.mjs'
import {imagePoint,length} from '../../src/landmarkData.mjs'

const [source,destination]=process.argv.slice(2)
if(!source)throw Error('Give the render directory or --check')
const check=source==='--check'
const out=resolve(destination||published)
const {controls,views,tracks,features}=json(join(dir,'cameras.json'))
const grids=json(join(dir,'edges.json')),witness=json(join(dir,'witness.json'))
const record=json(join(check?dir:source,'record.json'))
const worker=sha(gunzipSync(readFileSync(join(data,'rt/architecture.bin'))))
const ids=Object.keys(views)
assert.deepEqual(ids,['angel23','angel14','angel25','angel17','angel21','fac152'])
assert.equal(controls.length,13)
assert.equal(tracks.length,497)
assert.equal(features.total,1478)
let manual=0
for(const mark of controls){
 const rays=Object.entries(mark.rays)
 assert.ok(rays.length>=3)
 for(const [k,r] of rays){
   const xy=imagePoint(views[k],mark.xyz)
   assert.ok(xy.every((t,i)=>Math.abs(t-r.uv[i]-r.residual[i])<.0002))
   assert.ok(length(mark.fit,r.without)<.103)
   manual++
 }
}
let strip,ctx,canvas
if(!check){
 mkdirSync(out,{recursive:true})
 canvas=createRequire(join(tour,'rt/plates/package.json'))('@napi-rs/canvas')
 strip=canvas.createCanvas(6*124,142)
 ctx=strip.getContext('2d')
 ctx.imageSmoothingQuality='high'
}
const hashes={}
let total=0,hits=0,samples=0,worst=0
const relative=path=>join(source,path)
for(const [i,id]of ids.entries()){
 const cam=views[id],cal=grids[id],rt=record[id]
 const [w,h]=cam.size
 const target=join(out,id+'.bin')
 const photo=readFileSync(join(tour,'../studies/edicule/study',id+'.jpg'))
 assert.equal(sha(photo),cam.sha256)
 assert.deepEqual(cal.camera,[w,h,cam.eye,cam.R.flat(),cam.lens])
 let surface,light
 if(check){
   const packed=photoPacket(readFileSync(target))
   assert.equal(sha(packed.photo),cam.sha256)
   ;({surface,light}=packed)
 }else{
   const frame=await canvas.loadImage(photo)
   assert.deepEqual([frame.width,frame.height],[w,h])
   const width=Math.min(w,h*124/142),height=width*142/124
   const x=Math.min(w-width,Math.max(0,(id==='angel25'?780:640)-width/2))
   const y=(h-height)*(id==='angel21'?.025:id==='fac152'?.58:.31)
   ctx.drawImage(frame,x,y,width,height,124*i,0,124,142)
   const depth=readFileSync(relative('surfaces/'+cal.file))
   const full=readFileSync(relative(id+'.webp'))
   surface=packet('SGH1',depth,full)
   light=readFileSync(relative(id+'-rt.webp'))
   for(const input of [full,light]){
     const picture=await canvas.loadImage(input)
     assert.deepEqual([picture.width,picture.height],[w,h])
   }
 }
 assert.equal(rt.id,id)
 assert.equal(rt.script,worker)
 assert.ok(rt.level.architecture&&rt.level.reflected)
 assert.deepEqual(rt.camera.eye,cam.eye)
 assert.equal(rt.result.phase,'complete')
 assert.equal(rt.result.frames,24)
 assert.deepEqual(rt.outputDimensions,cam.size)
 assert.equal(sha(light),rt.output)
 assert.ok(rt.maxError<.000001&&rt.margin>.5)
 const grid=await loadSurface(surface,cam)
 const n=new DataView(surface.buffer,surface.byteOffset,12).getUint32(4,true)
 assert.equal(sha(surface.subarray(12,12+n)),cal.sha)
 assert.equal(sha(grid.depth),cal.depth)
 assert.equal(sha(grid.edges),cal.edges)
 assert.equal(grid.depth.length,cal.rays)
 assert.ok(grid.depth.every(t=>t>0))
 assert.equal(witness[id].length,cal.checked)
 hits+=cal.rays
 for(const [index,mm,...xyz]of witness[id]){
   assert.equal(grid.depth[index],mm)
   const point=readCell(grid,index),xy=imagePoint(cam,point.xyz)
   assert.equal(cellAt(grid,...xy),index)
   assert.ok(Math.hypot(...xy.map((v,i)=>v-point.pixel[i]))<.00001)
   worst=Math.max(worst,length(point.xyz,xyz))
   samples++
 }
 const bytes=packet('CAM1',photo,surface,light)
 const recovered=photoPacket(bytes)
 assert.equal(sha(recovered.surface),sha(surface))
 hashes[id]={sha256:sha(bytes),bytes:bytes.length,model:sha(surface.subarray(12+n)),
             developed:rt.output,photo:sha(photo)}
 total+=bytes.length
 publish(target,bytes,check)
}
assert.equal(hits,2676480)
assert.equal(samples,576)
assert.ok(worst<.00051)
const nav=join(out,'views.webp')
const thumbnails=check?readFileSync(nav):strip.toBuffer('image/webp',85)
publish(nav,thumbnails,check)
const index={sha256:sha(thumbnails),total:total+thumbnails.length,hits,samples,manual,images:hashes}
const meta=check||!destination?dir:out
publish(join(meta,'record.json'),JSON.stringify(record,null,1)+'\n',check)
publish(join(meta,'pictures.json'),JSON.stringify(index,null,1)+'\n',check)
console.log({manual,total,hits,samples,worst,thumbnails:thumbnails.length})
