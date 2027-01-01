// Exercise the shipped decoder and renderer, including all picking paths.
// If given the directory from rt/fidelity/capture.mjs, also export a set
// of witness rays to check independently with rays.cpp.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {published,sha,dir,json} from './pack.mjs'
import {hatched} from '../../src/doorway/cutaway.mjs'
import {detailPacket} from '../../src/doorway/packets.mjs'
import {createMarble,localFromWorld,unproject,worldFromLocal,basis,inspectSurface,pick} from '../../src/doorway/marble.mjs'

const packet=readFileSync(join(published,'detail.bin'))
const input=detailPacket(packet)
assert.throws(()=>detailPacket(packet.subarray(0,-1)))
const metadata=json(join(dir,'detail.json'))
assert.equal(sha(packet),metadata.sha256)
// Colours have no effect on depth and are exercised by the browser test.
const stub=async()=>({w:2,h:2,data:new Uint8Array(16).fill(170)})
const api=await createMarble({...input,image:async()=>null,decode:stub})
const {grid}=api
const command=process.argv[2]
const rays=new Float32Array((304987+8*41000)*8)
let offset=0,seen=0,measured=0,edges=0,relief=0,fills=0
function witness(target,direction,cut){
 rays.set([...target,...direction,cut,0],offset)
 offset+=8
}
for(let i=0;i<grid.kind.length;i++)if(grid.kind[i]){
 const q=[-.716+i%681*.002,2.338-Math.floor(i/681)*.002,grid.front[i]*.0001]
 const result=inspectSurface(grid,q)
 assert.equal(result.row*681+result.column,i)
 assert.equal(result.support,grid.kind[i]>>3)
 assert.equal(inspectSurface(grid,[q[0],q[1],q[2]+.0062]),null)
 witness(worldFromLocal(q),[-1,0,0],-1)
}
assert.equal(offset,304987*8)
const cases=[
 [1,0,0,false,2.35],[1,-.53,.18,false,2.68],[2,.28,.07,false,2.5],[3,-.18,.04,false,2.14],
 [4,0,0,false,2.28],[1,-.28,1.04,true,2.1],[1,0,.04,false,.34],[1,.02,0,false,2.7]
]
for(const [i,[mode,az,tilt,cut,angle]]of cases.entries()){
 const view={w:820,h:792,az,tilt,scale:i===7?1264:cut?408:505,mode,angle,incidence:.571,
   center:i===7?[-.233,1.519,.187]:i===5?[-.039,1,-.34]:[-.039,1.544,.043],
   height:1.312,line:i===5||i===6,cut,shadowSize:i%2?1090:0}
 const frame=api.draw(view),depth=api.depth(),[x,y,z]=basis(az,tilt)[2]
 const look=[-z,-y,x]
 assert.equal(api.pick(-1,0),null)
 assert.equal(api.pick(view.w,0),null)
 assert.equal(api.pick(0,NaN),null)
 assert.equal(depth.length,view.w*view.h)
 for(let y=0;y<view.h;y+=4)for(let x=0;x<view.w;x+=4){
   const hit=api.pick(x,y)
   if(depth[y*view.w+x]===hatched){
     assert.ok(cut&&!hit&&frame[4*(y*view.w+x)+3])
     fills++
     continue
   }
   assert.equal(!!hit,!!frame[4*(y*view.w+x)+3])
   if(!hit)continue
   seen++
   const q=api.project(hit.local)
   const point=unproject(...q,view)
   assert.ok(Math.hypot(q[0]-x,q[1]-y)<.00001)
   assert.ok(Math.hypot(...point.map((n,i)=>n-hit.local[i]))<.000001)
   const local=localFromWorld(hit.xyz)
   assert.ok(Math.hypot(...local.map((n,i)=>n-hit.local[i]))<1e-10)
   assert.ok(hit.local[1]<=(cut?view.height:2.349)+.00001)
   if(hit.cell?.support)measured++
   if(hit.edge)edges++
   witness(hit.xyz,look,cut?view.height:0)
   if(seen%97===0){
     assert.deepEqual(pick(view,depth,grid,x,y),hit)
     relief++
   }
 }
}
assert.ok(seen>210000&&measured>84000&&edges>6000&&fills>5000)
console.log({seen,measured,edges,fills,readbacks:relief,rays:offset/8})
if(command){
 const groups=json(join(command,'groups.json')),keep=groups.map(([area,part,k,zone])=>
   Number(area==='chamber'&&part==='furnish'&&zone==='shrine'))
 writeFileSync(join(command,'doorway.mask'),Buffer.from(keep))
 writeFileSync(join(command,'doorway.rays'),rays.subarray(0,offset))
}
