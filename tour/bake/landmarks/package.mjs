// A separate lazy packet per camera keeps the study's initial transfer small.
import {existsSync,readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {strict as assert} from 'node:assert'
import {groups,study,imagePoint,length} from '../../src/landmarkData.mjs'
import {loadSurface,readCell,cellAt} from '../../src/landmarkSurface.mjs'

const base=dirname(fileURLToPath(import.meta.url))
const source=join(base,'grids'),published=join(base,'../../dist/data/sight')
const dest=resolve(process.argv.slice(2).find(a=>a!=='--check')||published)
const test=process.argv.includes('--check')
const report=JSON.parse(readFileSync(join(source,'grid.json'))),index={}
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const write=(p,bytes)=>{
 if(test){assert.deepEqual(readFileSync(p),Buffer.from(bytes));return}
 const tmp=p+'.pending'
 writeFileSync(tmp,bytes)
 renameSync(tmp,p)
}
if(!test)mkdirSync(dest,{recursive:true})
let points=0,samples=0,error=0,volume=0,edgeCells=0
for(const k of groups)for(const cam of study(k).views){
 const id=study(k).sources[cam.id].key
 const rec=report.views[id]
 // A checkout contains the finished packets. When raw bake products are absent,
 // recover both parts from that packet and check them against the ray-pass record.
 const path=join(dest,id+'.bin')
 const raw=join(source,id+'.bin'),picture=join(source,id+'.webp')
 let data,colour
 if(existsSync(raw)||existsSync(picture)){
   data=readFileSync(raw)
   colour=readFileSync(picture)
 }else{
   const whole=readFileSync(join(published,id+'.bin'))
   assert.equal(whole.toString('ascii',0,4),'SGH1')
   const start=12+whole.readUInt32LE(4)
   assert.equal(whole.readUInt32LE(8),whole.length-start)
   data=whole.subarray(12,start)
   colour=whole.subarray(start)
 }
 assert.equal(sha(colour),rec.renderSha)
 assert.equal(sha(data),rec.packetSha)
 const header=Buffer.alloc(12)
 header.write('SGH1')
 header.writeUInt32LE(data.length,4)
 header.writeUInt32LE(colour.length,8)
 const packet=Buffer.concat([header,data,colour])
 const grid=await loadSurface(packet,cam)
 assert.equal(sha(Buffer.from(grid.depth.buffer)),rec.depthSha)
 assert.equal(sha(grid.edges),rec.edgesSha)
 assert.equal(sha(Buffer.from(await grid.image.arrayBuffer())),rec.renderSha)
 assert.equal(grid.depth.length,rec.count)
 assert.equal(grid.depth.filter(Boolean).length,rec.valid)
 for(const [index,mm,...p]of rec.witness){
   assert.equal(mm,grid.depth[index])
   const sample=readCell(grid,index)
   if(!mm){assert.equal(sample,null);continue}
   const xy=imagePoint(cam,sample.xyz)
   assert.equal(cellAt(grid,...xy),index)
   assert.ok(Math.hypot(...xy.map((a,i)=>a-sample.pixel[i]))<.001)
   error=Math.max(error,length(sample.xyz,p))
   samples++;edgeCells+=Number(sample.edge)
 }
 points+=grid.depth.length;volume+=packet.length
 write(path,packet)
 index[id]={sha:sha(packet),bytes:packet.length,render:rec.renderSha,count:rec.count}
}
assert.equal(points,3106560)
assert.ok(samples===864&&error<.00053&&edgeCells>0)
console.log({points,samples,edgeCells,error,volume})
write(join(base,'surfaces.json'),JSON.stringify(index,null,1)+'\n')
