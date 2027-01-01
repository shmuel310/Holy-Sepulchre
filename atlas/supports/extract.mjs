// Retain original positions, normals, colours and UVs. Repack selected triangles
// into independent lossless bundles. No need to ship another copy of the tour.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {gunzipSync,gzipSync} from 'node:zlib'
import {parseArgs} from 'node:util'
import {createHash} from 'node:crypto'
const here=path.dirname(fileURLToPath(import.meta.url))
const {values:args}=parseArgs({options:{tour:{type:'string',default:path.join(here,'../../tour')},
 out:{type:'string',default:path.join(here,'data')},debug:{type:'boolean'}}})
const tour=path.resolve(args.tour)
const load=file=>import(pathToFileURL(path.join(tour,file)).href)
const {ready,openMesh,firstLevel,fineLevel}=await load('src/mesh.mjs')
const {ringStations}=await load('model/ring.mjs')
const require=createRequire(path.join(tour,'package.json'))
const {MeshoptEncoder:E,MeshoptDecoder:D}=require('meshoptimizer')
await Promise.all([E.ready,D.ready,ready])
const spec=JSON.parse(fs.readFileSync(path.join(here,'profiles.json')))
const hash=b=>createHash('sha256').update(b).digest('hex')
const read=name=>{
 const bytes=fs.readFileSync(path.join(tour,'dist/data/'+name+'.bin'))
 assert.equal(hash(bytes),spec.assets[name])
 return gunzipSync(bytes)
}
const {details,body,textures}=openMesh(read('stone')),upper=read('zones/rotunda')
const set=(...values)=>new Set(values)
const shaft=set('rotundaRose','rotundaHoney')
const crown=set('capitalBell','bellBacking','bellFlutes')
const foot=set('baseMarble','baseSalt','baseShadow','baseCarving')
const stub=set('pitch','night')
const pillar=set('beamJoint','galleryStone')
const slots=ringStations.map((q,i)=>({key:q.index?'c'+q.index:'p'+i,records:[],segments:[],faces:0}))
const materials={},metrics=[]
let total=0
function triangleIds(indices,map){
 const keys=[]
 for(let i=0;i<indices.length;i+=3){
  const [a,b,c]=[indices[i],indices[i+1],indices[i+2]].map(x=>map?map[x]:x)
  // Lexicographically smallest cyclic rotation, preserving winding and multiplicity.
  keys.push([a+'/'+b+'/'+c,b+'/'+c+'/'+a,c+'/'+a+'/'+b].sort()[0])
 }
 return keys.sort()
}
function verify(index,raw,n,original,inverse){
 const decoded=new Uint32Array(index.length)
 D.decodeIndexBuffer(new Uint8Array(decoded.buffer),index.length,4,raw)
 assert.ok(decoded.every(i=>i<n))
 assert.deepEqual(triangleIds(original),triangleIds(decoded,inverse))
}
for(const d of details){
 const mat=d.m
 if(d.area!=='rotunda'||![shaft,crown,foot,stub,pillar].some(s=>s.has(mat)))continue
 assert.equal(d.packet,'rotunda')
 const {packed,index}=fineLevel(d,upper,firstLevel(d,body).packed)
 const words=new Int16Array(packed.buffer)
 const matches=slots.map(()=>[])
 const assignment=new Int16Array(d.count).fill(-1)
 let shared=0
 for(let i=0;i<d.count;i++){
  const [x,y,z]=d.center.map((v,j)=>Math.fround(v+d.scale[j]*words[i*8+j]))
  if(y>6.481||y<-.021||mat==='baseSalt'&&y<.82)continue
  for(const q of ringStations){
   if(pillar.has(mat)!==!q.index)continue
   const dx=x-q.x,dz=z-q.z
   let within=false
   if(!q.index){
    const tangent=dx*Math.cos(q.a)-dz*Math.sin(q.a),r=dx*Math.sin(q.a)+dz*Math.cos(q.a)+q.r
    within=Math.abs(tangent)<.929&&r>10.268&&r<12.005
   }else if(stub.has(mat)){
    const top=spec.records.find(k=>k.index===q.index).trace.at(-1)
    within=[2,5,7].includes(q.index)&&y>top.y-.12&&y<top.y&&Math.hypot(dx,dz)<.77
   }else{
    within=dx*dx+dz*dz<1.25*1.25
   }
   if(within){
    assert.equal(assignment[i],-1)
    assignment[i]=q.i
   }
  }
 }
 for(let i=0;i<index.length;i+=3){
  const a=assignment[index[i]],b=assignment[index[i+1]],c=assignment[index[i+2]]
  if(a!==b||a!==c){shared++;continue}
  if(a>=0)matches[a].push(index[i],index[i+1],index[i+2])
 }
 const counts=matches.map(a=>a.length/3)
 if(args.debug)console.log(mat,'total',index.length/3,'mixed',shared,'kept',counts.reduce((s,t)=>s+t,0),counts.join(','))
 if(!pillar.has(mat))assert.equal(shared,0)
 materials[mat]=textures[mat]
 metrics.push({mat,faces:index.length/3,shared,counts})
 for(const [s,chosen]of matches.entries()){
  if(!chosen.length)continue
  const slot=slots[s]
  const idx=Uint32Array.from(chosen)
  const [remap,n]=E.reorderMesh(idx,true,true)
  // reorderMesh has already rewritten idx in place.
  const bytes=new Uint8Array(16*n),inverse=new Int32Array(n).fill(-1)
  for(let i=0;i<remap.length;i++){
   if(remap[i]>=n)continue
   assert.equal(inverse[remap[i]],-1)
   inverse[remap[i]]=i
   bytes.set(packed.subarray(16*i,16*i+16),16*remap[i])
  }
  assert.ok(inverse.every(i=>i>=0))
  const vb=E.encodeVertexBuffer(bytes,n,16)
  const ib=E.encodeIndexBuffer(new Uint8Array(idx.buffer),idx.length,4)
  const test=new Uint8Array(n*16)
  D.decodeVertexBuffer(test,n,16,vb)
  assert.ok(Buffer.from(bytes).equals(Buffer.from(test)))
  verify(idx,ib,n,chosen,inverse)
  const r={m:mat,center:d.center,scale:d.scale,us:d.us,count:n,faces:idx.length/3,vertices:vb.length,indices:ib.length}
  slot.faces+=r.faces
  slot.records.push(r);slot.segments.push(vb,ib)
  total+=r.faces
 }
}
fs.mkdirSync(args.out,{recursive:true})
const emit=(name,b)=>{
 const dest=path.join(args.out,name)
 if(fs.existsSync(dest)&&fs.readFileSync(dest).equals(b))return
 fs.writeFileSync(dest+'.temp',b)
 fs.renameSync(dest+'.temp',dest)
}
const payload={}
for(const [i,s]of slots.entries()){
 assert.ok(s.faces>100)
 if(ringStations[i].index){
   const item=spec.records.find(p=>p.index===ringStations[i].index)
   assert.equal(s.records.find(p=>shaft.has(p.m)).faces,item.faces)
 }
 const source=Buffer.concat(s.segments)
 const coded=gzipSync(source,{level:9})
 const name=s.key+'.bin'
 payload[s.key]={name,records:s.records,faces:s.faces,bytes:coded.length,hash:hash(coded)}
 emit(name,coded)
}
const module=fs.readFileSync(path.join(tour,'node_modules/meshoptimizer/meshopt_decoder.js'))
emit('reader.bin',gzipSync(module,{level:9}))
const aggregate={version:1,materials,metrics,items:payload,reader:hash(module),total}
fs.writeFileSync(path.join(here,'parts.json'),JSON.stringify(aggregate,null,1)+'\n')
console.log('mesh decoder',hash(module),'triangles',total,'size',Object.values(payload).reduce((s,t)=>s+t.bytes,0))
