// Verify every guided segment in both directions, at both visitor heights.
// From tour, run node bake/chapelRoute.mjs | bake/clearance > bake/chapel.clearance
import {westernPaths} from '../src/westernGuide.mjs'
import {guidedPath,stopView,wrap} from '../src/studio.js'
import {chapelUV} from '../model/westernFrame.mjs'
import {eyeAt,ease} from '../src/navigation.mjs'
import {strict as assert} from 'node:assert'
const {abs,hypot,ceil,PI,max}=Math
globalThis.innerHeight=840
globalThis.innerWidth=1280
let total=0,failures=0,maxSpeed=0,maxTurn=0,peak=0,turn='',peakLabel=''
for(let [a,b,ms] of westernPaths)for(let height of [1.67,1.22]){
 const start=stopView(a,height),end=stopView(b,height)
 const path=guidedPath(a,b,start,end,height),back=guidedPath(b,a,end,start,height)
 const n=ceil(ms*.06)
 let prev,errors=[]
 let speed=0,angular=0,angleAt=0,vy=0
 for(let i=0;i<=n;i++){
   const p=i/n,t=p*.52+ease(p)*.48
   let v=path.at(t),r=back.at(1-t)
   const {x,y,z}=v.eye
   const [u,w]=chapelUV(x,z)
   const ground=eyeAt(x,z,y,height)
   if(ground==null||abs(ground-y)>.003){
     errors.push([p,u,w,y,ground])
     failures++
   }
   if(prev){
     const s=1000*n/ms,deg=180/PI
     speed=max(speed,v.eye.distanceTo(prev.eye)*s)
     vy=max(vy,abs(y-prev.eye.y)*s)
     const a=deg*s*hypot(wrap(v.yaw-prev.yaw)*Math.cos(v.pitch),v.pitch-prev.pitch)
     if(a>angular){angular=a;angleAt=p}
   }
   assert(v.eye.distanceTo(r.eye)<.0001&&abs(wrap(v.yaw-r.yaw))<.0001&&abs(v.pitch-r.pitch)<.0001&&abs(v.fov-r.fov)<.0001,'reverse '+a+' to '+b+' '+p)
   if(i===0||i===n){
     const stop=i===0?start:end
     assert(v.eye.distanceTo(stop.eye)<.0001&&abs(wrap(v.yaw-stop.yaw))<.0001&&abs(v.pitch-stop.pitch)<.0001,'endpoint '+b)
   }
   console.log([b,height,i].join('.'),x,y,z,.18)
   prev=v;total++
 }
 if(errors.length)console.error(b,height,errors.length,JSON.stringify([errors[0],errors.at(-1)]))
 if(height>1.5&&process.env.VERBOSE)console.error(b,speed.toFixed(2),angular.toFixed(1),angleAt.toFixed(2),vy.toFixed(3))
 if(angular>maxTurn){maxTurn=angular;turn=b}
 if(peak<vy){peak=vy;peakLabel=b}
 maxSpeed=max(maxSpeed,speed)
}
console.error(total,'pairs;',failures,'outside floor. Max',maxSpeed.toFixed(3),'m/s',maxTurn.toFixed(2),'deg/s at',turn,'peak vertical',peak.toFixed(3),'m/s at',peakLabel)
assert.equal(failures,0,'disconnected path')
assert(maxSpeed<1.35&&maxTurn<56&&peak<.3,'check camera comfort')
