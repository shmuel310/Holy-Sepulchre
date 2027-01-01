// Numerical and packet checks. The longer generate.mjs --check also
// decodes the original mesh, intersects all the sections and checks hashes.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readSections,sectionPath,readings,closest,sectionRequest,span,example,examples,
  registrations,within,imagePoint,measurement,location3D} from '../../src/planReadings.mjs'
import {asMetres,chapelDatum,shrineWest,passageCut} from '../../model/measures.mjs'
const read=path=>fs.readFileSync(new URL(path,import.meta.url))
const raw=read('../../dist/'+sectionPath)
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const report=JSON.parse(read('catalogue.json'))
assert.equal(raw.length,report.bytes)
assert.equal(digest(raw),report.sha256)
for(const [file,hash]of Object.entries(report.sources))assert.equal(digest(read('../../dist/data/'+file+'.bin')),hash)
const data=await readSections(raw)
for(const end of [3,4,raw.length-1])await assert.rejects(()=>readSections(raw.subarray(0,end)))
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<=t,a+' disagrees with '+b)
const bounds=(x,a,b)=>assert.ok(Number.isFinite(x)&&x>=a&&x<=b,x+' outside '+a+' … '+b)
assert.equal(new Set(examples.map(e=>e.id)).size,19)
let pairs=0,positions=0
for(const [i,cm]of [120,130].entries()){
 const c=data[cm],section=report.cuts[i]
 assert.equal(c.lines.length,4*section.lines)
 assert.ok(c.lines.every(x=>Math.abs(x)<6))
 for(const [k,v] of Object.entries(section))if(k!=='lines')assert.deepEqual(c[k],v)
 near(c.y,cm/100+chapelDatum)
 const r=registrations[cm]
 for(const test of [[0,0],[r.width,r.height],[r.x,r.z],[141,222],[r.x+r.ppm*.5,r.z-r.ppm*.5]]){
   const point=asMetres(test,r)
   assert.ok(within(point,cm))
   near(span([imagePoint(point,cm),test]),0,1e-10)
   const xyz=location3D(point,cm)
   near(xyz[0],point[0]-shrineWest)
   near(xyz[1],c.y)
   near(xyz[2],point[1])
 }
 for(const e of examples){
   const v=readings(data,cm,e.id)
   for(const key of ['model','plan']){
     const p=v[key]
     if(!p)continue
     assert.ok(p.every(q=>within(q,cm)))
     bounds(span(p),.1,6)
     const state={h:cm,id:e.id,layer:'both',source:key}
     const m=measurement(state,key,p,{title:'Test'})
     near(m.data.metres,span(p))
     assert.deepEqual(sectionRequest(new URLSearchParams(m.data.link.split('?')[1])),state)
     for(const pick of m.data.points){
       const [x,y,z]=pick.xyz
       near(y,c.y)
       near(x,pick.localXZ[0]-shrineWest)
       near(z,pick.localXZ[1])
       positions++
     }
     pairs++
     if(key==='model'&&['tomb','middle','chapel'].includes(e.id)){
       for(const point of p)assert.ok(closest(c.lines,point,.00025))
     }
   }
 }
 near(span(readings(data,cm,'scale').plan),1,1e-10)
 near(span(c.chapel),3.403,.0001)
 const diff=span(readings(data,cm,'door').plan)-span(readings(data,cm,'door').model)
 bounds(diff,.073,.11)
 for(const [index,p] of c.axes.entries()){
   // The backing intersects each engaged shaft. Test the cut of the
   // cylinder around its full circumference, including the hidden arc.
   const radius=[0,11].includes(index) ? .053 : .061
   const angles=new Set()
   for(let j=0;j<c.lines.length;j+=4){
     const [x,z,u,v]=c.lines.subarray(j,j+4)
     if([[x,z],[u,v]].every(q=>Math.abs(span([q,p])-radius)<.001)){
       const a=Math.atan2(z-p[1],x-p[0])
       angles.add((Math.round(a*12/Math.PI)+24)%24)
     }
   }
   assert.equal(angles.size,24)
 }
 assert.equal(passageCut(c.y).open,cm===120)
}
near(span(data[120].middle),.473519)
near(span(data[120].lip.map(z=>[0,z])),.152032)
near(span(data[120].through.map(z=>[0,z])),.108924)
for(const key of ['middle','lip','through'])assert.equal(data[130][key],null)
near(span(data[120].tomb),1.887617)
near(span(data[130].tomb),1.844304)
for(const [i,v] of data.profile.entries()){
 assert.equal(v.mm,960+i*5)
 assert.equal(!!v.lip,v.mm<=1240)
 if(v.through){
   assert.ok(v.lip)
   bounds(v.through[0],v.lip[0],v.lip[1])
   bounds(v.through[1],v.through[0],v.lip[1])
 }
}
assert.deepEqual(data.profile,report.profile)
assert.equal(readings(data,130,'fake'),null)
assert.equal(example('__proto__'),undefined)
const req=q=>sectionRequest(new URLSearchParams(q))
for(const p of ['x','1,-2,3','0,0,0,0','0,,1,3','0,0,1,1,2','0,0,20,1','1,1,1,NaN','1,1,1,1e0'])
 assert.equal(req('span=custom&points='+p),null)
assert.equal(req('span=constructor'),null)
assert.deepEqual(req('span=custom&source=plan&layer=both&height=130&points=-1,2.22,.2,1'),null)
assert.deepEqual(req('span=custom&source=plan&layer=both&height=130&points=-1,2.22,0.2,1'),
 {id:'custom',source:'plan',layer:'both',h:130,pts:[[-1,2.22],[.2,1]]})
console.log('Checked',examples.length,'examples,',pairs,'readings,',positions,'endpoints and',data.profile.length,'doorway sections')
