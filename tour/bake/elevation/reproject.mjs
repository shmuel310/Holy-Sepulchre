// Cross-check the original photo observations, the seven displayed lenses
// and the corresponding ThreeRT quaternions, including the EXIF rotation.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Vector3,Quaternion} from 'three'
import {observations,orient} from '../../src/elevation/observations.mjs'
import {world,church} from '../../src/elevation/field.mjs'
import {camera} from '../../src/portals/packets.mjs'
import {imagePoint} from '../../src/landmarkData.mjs'
import {lensRay} from '../../src/landmarkSurface.mjs'
const read=name=>readFileSync(new URL(name,import.meta.url))
const load=path=>JSON.parse(read(path))
const metadata=load('../../../studies/entrances/eastface/metadata.json')
const photos=load('sources.json')
const rt=Object.fromEntries(load('rt-cameras.json').map(v=>[v[0],v[4]]))
const radial=load('rt-radial.json')
const fields={}
for(const row of String(read('cameras.txt')).trim().split('\n')){
 const [name,...values]=row.split(' ')
 const [w,h,x,y,z,...q]=values.map(Number)
 fields[name]=camera([w,h,[x,y,z],q.slice(0,9),q.slice(9,13)])
}
const norm=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
const pct=(a,p)=>[...a].sort((a,b)=>a-b)[Math.floor(p*(a.length-1))]
let vector=0,uvError=0,reported=0,all=0,mapped=0
const errors=Object.fromEntries(Object.keys(photos).map(key=>[key,[]]))
for(const pass of ['high','low']){
 const raw=read(pass+'.gz')
 const {tracks,names,total}=observations(gunzipSync(raw))
 const info=metadata[pass],cams=info.calibrations
 assert.equal(total,info.observations)
 assert.equal(tracks.length,info.sparse)
 assert.deepEqual(names.sort(),Object.keys(cams).sort())
 for(const {point,error,pairs} of tracks){
   let sum=0
   for(const {key,xy} of pairs){
     const {R,centre,params}=cams[key]
     const uv=imagePoint({R,eye:centre,lens:params},point)
     sum+=norm(uv,xy)
     all++
     const p=photos[key]
     if(!p||p.fit!==pass)continue
     const place=world(church(point))
     const lens=fields[key]
     const display=imagePoint(lens,place)
     assert.deepEqual(lens.size,[p.width,p.height])
     uvError=Math.max(uvError,norm(orient(uv,p),display))
     const discrepancy=norm(orient(xy,p),display)
     errors[key].push(discrepancy)
     const direction=new Vector3(...place).sub(new Vector3(...lens.eye)).normalize()
     const inverted=new Vector3(...lensRay(lens,...display))
     const {f,cx,cy,k,scale}=radial[key]
     assert.deepEqual(lens.lens,[f,cx,cy,k])
     const {eye,quat,aspect,fov}=rt[key]
     assert.deepEqual(eye,lens.eye)
     const oriented=direction.clone().applyQuaternion(new Quaternion(...quat).invert())
     const distance=1/-oriented.z
     const x=oriented.x*distance,y=-oriented.y*distance
     const r=f*(1+k*(x*x+y*y))
     uvError=Math.max(uvError,norm(display,[cx+r*x,cy+r*y]))
     vector=Math.max(vector,direction.distanceTo(inverted))
     assert.ok(Math.abs(f*Math.tan(fov*Math.PI/360)-p.height*scale/2)<.00001)
     assert.ok(Math.abs(aspect-p.width/p.height)<.00001)
     mapped++
   }
   reported=Math.max(reported,Math.abs(sum/pairs.length-error))
 }
}
assert.equal(all,12838)
for(const [key,a]of Object.entries(errors)){
 assert.ok(a.length>0)
 console.log(key,a.length,...[.5,.95,1].map(t=>pct(a,t).toFixed(3)))
}
console.log({all,mapped,reported,uvError,vector})
assert.ok(reported<.00035)
assert.ok(uvError<.00001)
assert.ok(vector<.0000001)
