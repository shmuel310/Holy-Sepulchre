// Read the actual full-detail triangle packets shipped with the HTML tour.
// Separate observed reference values from generator parameters.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {gunzipSync} from 'node:zlib'
import {parseArgs} from 'node:util'
import {createHash} from 'node:crypto'

const here=path.dirname(fileURLToPath(import.meta.url))
const {values:args}=parseArgs({options:{tour:{type:'string',default:path.join(here,'../../tour')},
 out:{type:'string',default:path.join(here,'profiles.json')},debug:{type:'boolean'}}})
const tour=path.resolve(args.tour)
const load=file=>import(pathToFileURL(path.join(tour,file)).href)
const {ready,openMesh,firstLevel,fineLevel}=await load('src/mesh.mjs')
const {pillarStep,ringStations,supportPlan,shafts}=await load('model/ring.mjs')
const {ringDatum,shaftFoot}=await load('model/observations.mjs')
await ready
const assets={},read=name=>{
 const bytes=fs.readFileSync(path.join(tour,'dist/data/'+name+'.bin'))
 assets[name]=createHash('sha256').update(bytes).digest('hex')
 return gunzipSync(bytes)
}
const {details,body}=openMesh(read('stone'))
const upper=read('zones/rotunda')
const found=[]
const indices=new Map()
for(const d of details.filter(v=>v.area==='rotunda'&&['rotundaRose','rotundaHoney'].includes(v.m))){
 assert.equal(d.packet,'rotunda')
 const {packed,index}=fineLevel(d,upper,firstLevel(d,body).packed)
 const words=new Int16Array(packed.buffer)
 const used=new Set(index)
 assert.equal(used.size,d.count)
 const owner=[]
 for(let i=0;i<d.count;i++){
  const [x,y,z]=d.center.map((v,j)=>Math.fround(v+d.scale[j]*words[i*8+j]))
  const match=ringStations.filter(q=>q.index&&Math.hypot(q.x-x,q.z-z)<.85)
  assert.equal(match.length,1)
  const q=match[0]
  if(!indices.has(q.index))indices.set(q.index,{material:d.m,faces:0,slices:new Map()})
  const {slices}=indices.get(q.index)
  const k=y.toFixed(6)
  if(!slices.has(k))slices.set(k,[])
  slices.get(k).push([x,z])
  owner.push(q.index)
 }
 for(let i=0;i<index.length;i+=3){
  const s=owner[index[i]]
  assert.equal(owner[index[i+1]],s)
  assert.equal(owner[index[i+2]],s)
  indices.get(s).faces++
 }
}
assert.equal(indices.size,10)
// Algebraic circle fit in the local plane. Deduplicate the UV seam and
// vertices repeated at changes of slope before computing the normal matrix.
function fit(points){
 const pts=[...new Map(points.map(a=>[a.join(','),a])).values()]
 const n=pts.length
 assert.equal(n,56)
 const a=pts.reduce((s,p)=>s+p[0],0)/n,b=pts.reduce((s,p)=>s+p[1],0)/n
 let xx=0,xz=0,zz=0,ux=0,uz=0
 for(const [x,z]of pts){
  const u=x-a,t=z-b,s=(u*u+t*t)/2
  xx+=u*u;xz+=u*t;zz+=t*t;ux+=u*s;uz+=t*s
 }
 const det=xx*zz-xz*xz
 assert.ok(det>1)
 const x=a+(zz*ux-xz*uz)/det,z=b+(xx*uz-xz*ux)/det
 const r=pts.map(p=>Math.hypot(p[0]-x,p[1]-z))
 const radius=r.reduce((s,v)=>s+v,0)/r.length
 return {x,z,diameter:2*radius,residual:Math.max(...r.map(d=>Math.abs(d-radius)))}
}
const round=x=>Number(x.toFixed(7))
const sample=(s)=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,round(v)]))
for(const q of ringStations){
 if(!q.index)continue
 const {material,faces,slices}=indices.get(q.index)
 let trace=[...slices].map(([y,points])=>({y:+y,...fit(points)})).sort((a,b)=>a.y-b.y)
 const lo=trace[0],hi=trace.at(-1)
 const lean=Math.hypot(hi.x-lo.x,hi.z-lo.z)
 const plane=Math.hypot(lo.x-q.x,lo.z-q.z)
 const residual=Math.max(...trace.map(t=>t.residual))
 if(args.debug)console.log(q.index,material,faces,trace.length,lo.y,hi.y,round(plane),round(residual),trace.map(v=>Math.round(v.diameter*1000)).join(' '))
 assert.ok(plane<.0002&&residual<.0003&&lean<.06)
 assert.equal(faces,(trace.length-1)*112)
 found.push({index:q.index,material,faces,trace:trace.map(sample),rise:round(hi.y-lo.y),lean:round(lean),plane:round(plane),residual:round(residual)})
}
const out={assets,supportPlan,pillarStep,shafts,shaftFoot,ringDatum,records:found}
fs.writeFileSync(path.resolve(args.out),JSON.stringify(out,null,1)+'\n')
