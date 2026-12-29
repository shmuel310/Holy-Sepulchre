// Independent area integral over the plan drawings, including near the
// cusps of the two vaults. Obtain widths at 2 mm steps from the winding
// at each probe, then compare with the area of vertical triangles.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Scene} from 'three'
import {shrineCut,shrineWest,ventExit,ventSection,chapelTop,terraceY,throat,sepulchreHead,sepulchreTop,lantern} from '../model/measures.mjs'
import {lengthwise,lanternAt} from '../src/lengthwise.js'
import {createCuts} from '../src/caps.js'
const records=JSON.parse(fs.readFileSync('bake/scene.json')).sections.filter(r=>r[0]===2)
assert(records.length>500)
assert(records.every(r=>[0,1,2,3].includes(r[2])))
assert(records.filter(r=>r[2]===3).every(r=>Math.abs(2*Math.PI-r[13])<.0001))
const offsets=Array.from({length:73},(_,i)=>(i-36)*.05)
const area=offsets.map(()=>0)
const step=.002
function width(loop,z){
 let t=0
 let [a,b]=loop.at(-1)
 for(const [x,y] of loop){
  if(b<=z&&z<y)t+=(a*(y-z)+x*(z-b))/(y-b)
  if(b>z&&z>=y)t-=(a*(y-z)+x*(z-b))/(y-b)
  a=x;b=y
 }
 return Math.abs(t)
}
for(let i=0;i<6000;i++){
 const y=(i+.5)*step,profile=shrineCut(y),cap=lanternAt(y)
 if(!profile&&!cap)continue
 offsets.forEach((z,k)=>{
  if(profile){
    const [perimeter,rooms]=profile
    area[k]+=step*(width(perimeter,z)-rooms.reduce((s,p)=>s+width(p,z),0))
  }else{
    const half=r=>Math.sqrt(Math.max(0,r*r-(z-lantern[1])**2))
    area[k]+=2*step*(half(cap[0])-half(cap[1]))
  }
 })
}
const sections=createCuts(new Scene(),records)
const cross=(a,b,c,d,e,f)=>(c-a)*(f-b)-(d-b)*(e-a)
let worst=0,total=0
function check(height,z=200,cleared=false){
 const q=sections.update(height,true,cleared,z)
 const i=z===200?1:2,h=z===200?height:z
 assert.equal(q.length,sections.mesh.geometry.drawRange.count*3)
 assert(q.length>0&&q.length%9===0)
 for(let j=0;j<q.length;j+=3){
  assert(Number.isFinite(q[j]+q[j+1]+q[j+2]))
  assert(Math.abs(q[j+i]-h)<.000002)
 }
 return q
}
for(let [k,z] of offsets.entries()){
 let surface=0
 lengthwise([],z,true,(...v)=>{
   assert(v.every(Number.isFinite))
   const a=.5*cross(...v)
   assert(a>=-1e-8)
   surface+=a
 })
 const e=Math.abs(surface-area[k])
 worst=Math.max(worst,e)
 assert(e<.105,'Offset '+z+' m, surface '+surface+' m² versus '+area[k])
 const q=check(50,z),n=q.length
 const store=q.slice()
 const repeated=check(50,z)
 assert(repeated.every((x,j)=>x===store[j]))
 const count=check(50,z,true).length
 total+=n-count
 assert(n>=count)
 check(1.312)
}
assert(total>0)
function clear(x,y,z){
 const q=check(y),r=checkCross(x-shrineWest,z,q,2)
 assert(!r,'Plan obstruction at '+[x,y,z])
 const view=check(50,z)
 assert(!checkCross(x-shrineWest,y,view,1),'Vertical obstruction at '+[x,y,z])
}
function checkCross(x,p,q,t){
 for(let i=0;i<q.length;i+=9){
   const a=q[i],b=q[i+t],c=q[i+3],d=q[i+3+t],e=q[i+6],f=q[i+6+t]
   if(Math.abs(cross(a,b,c,d,e,f))<1e-9)continue
   const s=[cross(a,b,c,d,x,p),cross(c,d,e,f,x,p),cross(e,f,a,b,x,p)]
   if(Math.max(...s)<=0||Math.min(...s)>=0)return true
 }
 return false
}
for(let i=0;i<24;i++){
 const t=i/24
 const [x,z]=ventSection(t)
 clear(x,chapelTop+(terraceY-chapelTop)*t,z)
 const h=sepulchreHead+(sepulchreTop-sepulchreHead)*t,[u,v]=throat(h)
 clear(u,h,v)
}
clear(ventExit[0],terraceY+.01,ventExit[1])
clear(lantern[0],6.169,lantern[1])
clear(lantern[0],9.5,lantern[1])
clear(lantern[0],11,lantern[1])
assert.equal(sections.update(200),null)
assert.equal(sections.mesh.visible,false)
check(1.412)
assert(sections.mesh.visible)
console.log('Verified',offsets.length,'longitudinal offsets, live cut toggles, sleeves and hollow upper lantern. Greatest area difference',worst.toFixed(5),'m².')
