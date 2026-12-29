import fs from 'node:fs'
import {floorAt,eyeAt,headroom} from '../src/navigation.mjs'
import {stops} from '../src/stops.mjs'
const step=.097
const locations=[],checked=new Set()
const scale=(x,z,y)=>Math.round(x/step)+Math.round(z/step)*2048+Number(y>3.074)*2**23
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
// The roof has its own entry from the monastic quarter.
add(62.294,5.61,5.60)
// Separate upper level with a virtual entrance.
add(6.326,11.72,10.71)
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
