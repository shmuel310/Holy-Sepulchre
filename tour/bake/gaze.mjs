// Test the sightlines of the entire guided walk, including close-up views.
// Run from the project folder as node bake/gaze.mjs | ./bake/sight | python bake/gaze.py
import {paths,flights,stopView,guidedPath} from '../src/studio.js'
import {stops} from '../src/stops.mjs'
import {Vector3} from 'three'
globalThis.innerWidth=1400;globalThis.innerHeight=880
const point=(r,name)=>{
 const d=r.focus.clone().sub(r.eye).normalize(),h=new Vector3().crossVectors(d,new Vector3(0,1,0)).normalize()
 const g=new Vector3().crossVectors(h,d).normalize()
 const w=Math.tan(r.fov*Math.PI/360)
 for(let [i,j] of [[0,0],[.57,.48],[.57,-.48],[-.57,-.48],[-.57,.48],[0,.48],[0,-.48],[.57,0],[-.57,0]]){
   const q=d.clone().addScaledVector(h,w*i).addScaledVector(g,w*j).add(r.eye)
   console.log(name,...r.eye.toArray(),...q.toArray(),0)
 }
}
for(let seat of [0,1]){
 const y=seat?1.22:1.67
 for(let s of stops)point(stopView(s.id,y),s.id+':'+seat+':0')
 for(let [a,b] of [...paths,...flights]){
   if(process.argv[2]&&!(a+'>'+b).match(process.argv[2]))continue
   let from=stopView(a,y),to=stopView(b,y)
   const path=guidedPath(a,b,from,to,y)
   for(let j=1;j<200;j++)point(path.at(j/200),a+'>'+b+':'+seat+':'+j)
 }
}
