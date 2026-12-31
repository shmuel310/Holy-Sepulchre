import fs from 'node:fs'
import {floorAt,eyeAt,headroom} from '../src/navigation.mjs'
import {onSite} from '../model/vartanFrame.mjs'
import {stops} from '../src/stops.mjs'
const step=.097
const locations=[],checked=new Set()
const scale=(x,z,y)=>Math.round(x/step)+Math.round(z/step)*2048+(y>3.074?1:y< -6.4?2:0)*2**23
let add=(x,z,hint)=>{
 const key0=scale(x,z,hint)
 if(checked.has(key0))return
 const Y=eyeAt(x,z,hint)
 if(Y==null||Math.abs(hint-Y)>.23)return
 let key=scale(x,z,Y)
 if(checked.has(key))return
 checked.add(key)
 locations.push([x,Y,z])
}
add(20.176,43.65,1.682)
// Reach the monastery roof by walking through the two chapels.
// No extra seed on the rooftop. A disconnected doorway must fail.
// Separate upper level with a virtual entrance.
add(6.326,11.72,10.71)
// St Vartan has no open connection to the chapel. The central trench
// and the eastern face of wall 2 have separate viewing positions.
for(const p of [[2.866,1.672,2.312],[3.887,-2.23,2.383],[7.85,-2.26,2.184]]){
 const [x,y,z]=onSite(...p);add(x,z,y)
}
for(let j=0;j<locations.length;j++){
 const [x,y,z]=locations[j]
 add(x+step,z,y);add(x-step,z,y)
 add(x,z+step,y);add(x,z-step,y)
}
console.log('Reachable points',locations.length)
let missing=[]
for(let s of stops.filter(x=>!x.type)){
 let [x,y,z]=s.pos
 let d=locations.reduce((f,[X,Y,Z])=>Math.min(f,(x-X)**2+(z-Z)**2+(y-Y)**2),Infinity)
 if(Math.sqrt(d)>.111)missing.push(s.id+' '+Math.sqrt(d).toFixed(3))
}
console.log('Disconnected',missing)
const seated=locations.map(([x,y,z])=>[x,eyeAt(x,z,y,1.22),z])
if(seated.some(p=>p[1]===null))throw Error('Missing point for seated view')
fs.writeFileSync('bake/seated.p',Buffer.from(Float32Array.from(seated.flat()).buffer))
fs.writeFileSync('bake/route.p',Buffer.from(Float32Array.from(locations.flat()).buffer))
fs.writeFileSync('bake/route.json',JSON.stringify({step,missing,destinations:stops.filter(s=>!s.type).map(s=>s.pos)}))
