// Calibrated stills use the same rectilinear perspective as capture.js.
// Use the full, unsimplified triangles. The measurement sheets which use
// special shaders or clipping in WebGL continue to use the print harness.
import {PerspectiveCamera,Vector3} from 'three'
import {opening,upright,stopView,pose,setCamera,exposure} from '../src/studio.js'
import {stops,byId} from '../src/stops.mjs'
import {inPassage} from '../src/passage.mjs'
import assert from 'node:assert/strict'

const covers={jerusalem:[opening,3270,1500],vertical:[upright,1472,1600]}
let keys=process.argv.slice(2).flatMap(k=>k==='--tour'?stops.map(t=>t.id):k==='--covers'?Object.keys(covers):[k])
if(!keys.length)keys=stops.map(s=>s.id)
const camera=new PerspectiveCamera()
const axis=(x,y,z)=>new Vector3(x,y,z).applyQuaternion(camera.quaternion)
for(const key of new Set(keys)){
 const [s,w,h]=covers[key]||[byId[key],1500,1000]
 assert(s,key)
 globalThis.innerWidth=w;globalThis.innerHeight=h
 const u=byId[key]?stopView(key):pose(s.pos,s.look,s.frame)
 setCamera(camera,u,w,h)
 const [x,y,z]=u.eye.toArray()
 const walk=!!byId[key]&&!s.type
 const interior=walk&&!(x>54&&y>3.5&&!inPassage(x,y,z))
 const ev=exposure(u,+walk)
 const m=camera.projectionMatrix.elements
 const f=.5*h*m[5],cx=.5*w*(1-m[8]),cy=.5*h*(1+m[9])
 const r=axis(1,0,0),d=axis(0,-1,0),a=axis(0,0,-1)
 for(let [p,q] of [[0,0],[w,h],[w*.46,h*.62],[w*.3,h*.8]]){
   const dir=r.clone().multiplyScalar((p-cx)/f).addScaledVector(d,(q-cy)/f).add(a).normalize()
   const check=new Vector3(2*p/w-1,1-2*q/h,.95).unproject(camera).sub(u.eye).normalize()
   assert(check.distanceTo(dir)<1e-9,'Camera mismatch '+key)
 }
 const row=[w,h,0,0,w,h,f,cx,cy,0,x,y,z,...r.toArray(),...d.toArray(),...a.toArray(),ev,0]
 assert(row.every(Number.isFinite),'Invalid camera '+key)
 console.log((interior?'inside:':'sky:')+key,row.join(' '))
}
