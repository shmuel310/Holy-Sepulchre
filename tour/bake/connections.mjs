// Validate the additional guided connections. With --clearance or --sight
// stdout is also input for the corresponding full-scene Embree test.
import assert from 'node:assert/strict'
import {paths,flights,guidedPath,stopView,wrap} from '../src/studio.js'
import {approaches,approachesByAir} from '../src/approaches.mjs'
import {tours} from '../src/stops.mjs'
import {eyeAt} from '../src/navigation.mjs'
const roads=[...paths,...flights],walks=paths.filter(e=>e[4]||e[5])
const key=(a,b)=>[a,b].sort().join('/')
assert.equal(new Set(roads.map(([a,b])=>key(a,b))).size,roads.length)
assert.equal(walks.length,approaches.length+2)
assert.equal(approachesByAir.length,8)
const links=new Set(roads.map(([a,b])=>key(a,b)))
const cuts=[],continuous=[]
let journeys=0
for(const tour of tours){
 const before=cuts.length
 tour.stops.slice(1).forEach((next,i)=>{
   const from=tour.stops[i]
   if(!links.has(key(next,from)))cuts.push(tour.id+' '+from+' '+next)
   else journeys++
 })
 if(before===cuts.length)continuous.push(tour.id)
}
assert.deepEqual(cuts,[
 'architecture twin-shafts above-edicule','architecture gallery-vault edicule',
 'excavations vartan-gate saint-vartan','excavations masons-marks quarry-floor','excavations quarry-floor wall-two'
])
console.error(journeys,'connected legs in',tours.length,'tours,',continuous.length,'continuous,',cuts.length,'dissolves')
const xyz=p=>p.toArray().map(x=>x.toFixed(6)).join(' ')
const same=(v,u)=>v.eye.distanceTo(u.eye)<1e-6&&v.focus.distanceTo(u.focus)<1e-6&&Math.abs(u.fov-v.fov)<1e-6
const query=process.argv.includes('--sight')?'sight':process.argv.includes('--clearance')?'clearance':''
const rows=[],n=1200
for(const air of [false,true]){
 let count=0,speed=0,turn=0
 const entries=air?approachesByAir:walks
 for(const [width,h] of [[1380,870],[390,844],[820,820]]){
   globalThis.innerWidth=width;globalThis.innerHeight=h
   for(const [j,[a,b,ms,,landing]] of entries.entries()){
     for(const height of air&&!landing?[1.67]:[1.67,1.22]){
       const v=stopView(a,height),w=stopView(b,height)
       const path=guidedPath(a,b,v,w,height),back=guidedPath(b,a,w,v,height)
       assert(path.approach&&back.approach&&ms===path.ms&&ms===back.ms)
       let prev=v
       for(let i=0;i<=n;i++){
         const u=i/n,t=.52*u+.48*u*u*(3-2*u),s=path.at(t),r=back.at(1-t),p=s.eye
         assert(same(s,r)&&s.walk===r.walk,a+' '+b+' reversal at '+i)
         if(!i||i===n)assert(same(s,i?w:v),a+' '+b+' endpoints')
         if(air&&landing&&(!i||i===n))assert.equal(s.walk,i===n)
         if(!air)assert(eyeAt(p.x,p.z,p.y,height)!=null)
         const rate=n*1000/ms
         speed=Math.max(speed,rate*p.distanceTo(prev.eye))
         turn=Math.max(turn,rate*180/Math.PI*Math.hypot(wrap(s.yaw-prev.yaw)*Math.cos((prev.pitch+s.pitch)/2),s.pitch-prev.pitch))
         prev=s;count++
         // Field of view changes with aspect, the walking eye and
         // optical axis do not. The aerial spline depends on both.
         if(!query||!air&&width!==1380)continue
         const id=[air?'air':'walk',j,width,height,i].join('-')
         rows.push([id,xyz(p),query==='sight'?xyz(s.focus)+' 0.40':'0.20'].join(' '))
       }
     }
   }
 }
 console.error(entries.length,air?'flights':'walks',count,'frames, peak',speed.toFixed(2),'m/s and',turn.toFixed(2),'degrees/s')
 assert(speed<(air?11:2.6)&&turn<46)
}
if(rows.length)process.stdout.write(rows.join('\n')+'\n')
