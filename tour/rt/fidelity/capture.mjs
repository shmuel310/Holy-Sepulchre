// Generate the complete decoded mesh and the active ray-tracer runs in their
// original order. Exclude glass and foliage from this opaque depth comparison.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import * as fine from '../../src/ray/architecture.mjs'
import {gunzipSync} from 'node:zlib'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {openMesh,firstLevel,fineLevel,ready} from '../../src/mesh.mjs'
import {stopView,setCamera,exposure} from '../../src/studio.js'
import {visibility} from '../../src/engine.js'
import {stops} from '../../src/stops.mjs'
import {frameCamera,nearby,unpack} from '../../src/ray/choose.js'
import {selectBatches} from '../../src/ray/batches.js'
const root=fileURLToPath(new URL('../../',import.meta.url))
const [, ,directory,key,mode,pattern='.']=process.argv
if(!directory)throw Error('Supply the work directory and profile')
const out=path.resolve(directory)
fs.mkdirSync(out,{recursive:true})
const controls={
 desktop:{budget:400000,extra:320000,packets:2},
 large:{budget:720000,extra:640000,packets:3},
 print:{budget:460000,extra:385000,packets:3},
 study:{budget:550000,extra:460000,packets:3}
}
const current=controls[key]
const height=244
if(key!=='generate'&&(!current||!['regular','fine'].includes(mode)))throw Error('Use generate or a profile and regular|fine')
globalThis.innerWidth=1350;globalThis.innerHeight=900
const cameras=[]
for(const s of stops){
 const v=stopView(s.id),cam=new T.PerspectiveCamera(37,1.5,.075,520)
 setCamera(cam,v)
 const walk=!s.type
 cameras.push({id:s.id,eye:v.eye.toArray(),quat:cam.quaternion.toArray(),aspect:1.5,fov:cam.fov,
  walk,near:cam.near,far:cam.far,context:true,onlyShrine:false,cleared:false,ev:exposure(v,walk),
  cut:200,crossCut:200,region:visibility(v.eye,walk,false)})
}
const read=name=>fs.readFileSync(path.join(root,'dist',name))
for(const dir of ['tour/bake/landmarks','atlas/rotunda']){
 const list=JSON.parse(fs.readFileSync(path.join(root,'..',dir,'rt-cameras.json')))
 for(const [id,mood,,,camera]of list)cameras.push({...camera,id:'photo-'+id,mood})
}
const cache=new Map()
const asset=(path)=>{
 if(!cache.has(path)){
   const data=read(path)
   cache.set(path,data[0]===31&&data[1]===139?gunzipSync(data):data)
 }
 return cache.get(path)
}
await ready
const mesh=asset('data/stone.bin')
const model=openMesh(mesh)
const raw=v=>Buffer.from(v.buffer,v.byteOffset,v.byteLength)
const words=(...v)=>raw(Uint32Array.from(v))
const floats=(...v)=>raw(Float32Array.from(v))
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const skip=(m)=>m.clear||m.plant
if(key==='generate'){
 let count=0,verts=0,active=0
 const f=fs.openSync(out+'/reference.bin','w')
 fs.writeSync(f,words(model.details.length))
 for(const [id,e]of model.details.entries()){
  const mat=model.textures[e.m]
  const level=firstLevel(e,model.body)
  const full=fineLevel(e,asset('data/zones/'+e.packet+'.bin'),level.packed)
  const geometry=unpack(e,full.packed)
  const keep=!skip(mat)
  fs.writeSync(f,words(keep?e.count:0,keep?e.ic:0))
  if(keep){
    fs.writeSync(f,raw(geometry.pos))
    fs.writeSync(f,raw(Uint32Array.from(full.index)))
    active+=full.index.length/3
  }
  count+=full.index.length/3;verts+=e.count
 }
 fs.closeSync(f)
 if(count!==16110299||verts!==13189409)throw Error('Incomplete model')
 fs.writeFileSync(out+'/groups.json',JSON.stringify(model.details.map(e=>[e.area,e.part,e.m,e.packet,e.ic/3,e.lc/3])))
 fs.writeFileSync(out+'/specs.json',JSON.stringify(cameras,null,1))
 console.error({count,active,verts,cameras:cameras.length,mesh:digest(mesh)})
 process.exit()
}
const output=process.stdout
async function emit(bytes){
 if(!output.write(bytes))await once(output,'drain')
}
const m=mode==='fine'?fine:{nearby,selectBatches}
const caption=path.join(out,key+'-'+mode+'.jsonl')
fs.writeFileSync(caption,'')
const densityFile=mode==='fine'&&process.env.RECORD_TEXTURES==='1'?path.join(out,key+'-density.jsonl'):null
if(densityFile)fs.writeFileSync(densityFile,'')
if(cameras.length!==156||new Set(cameras.map(v=>v.id)).size!==cameras.length)throw Error('Incomplete camera list')
let serial=0
for(const [slot,spec]of cameras.entries()){
 if(!(new RegExp(pattern)).test(spec.id))continue
 const begin=performance.now()
 const cam=frameCamera(spec,spec.aspect)
 const loaded=new Set(),pool=async path=>{loaded.add(path);return asset(path)}
 const target=(...args)=>m.nearby(...args,pool,current)
 const choice=await m.selectBatches(mesh,cam,spec,current.budget,target,()=>asset('data/rt/lighting.bin'))
 if(!choice.faces||choice.faces>current.budget||choice.shown>choice.seen)throw Error('Invalid geometry budget')
 const chosen=choice.selected.filter(it=>!skip(it.mat))
 const id=new Map(choice.model.details.map((e,i)=>[e,i]))
 if(densityFile){
   const rows=choice.selected.map(item=>[
     id.get(item.entry),item.weight,
     ...(item.density&&item.weight>0?[Array.from(item.density)]:[])
   ])
   const record={slot,id:spec.id,faces:choice.faces,aspect:spec.aspect,w:choice.width,h:choice.height,rows}
   fs.appendFileSync(densityFile,JSON.stringify(record)+'\n')
 }
 const dir=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion)
 const size=Math.tan(cam.fov*Math.PI/360)
 const x=new T.Vector3(size*spec.aspect,0,0).applyQuaternion(cam.quaternion)
 const y=new T.Vector3(0,-size,0).applyQuaternion(cam.quaternion)
 const w=Math.round(spec.aspect*height)
 const head=[words(slot,w,height,chosen.length),floats(...spec.eye,...dir.toArray(),...x.toArray(),...y.toArray(),cam.near)]
 const info=[]
 let sent=0,high=0
 for(const it of chosen){
   if(!it.fields||it.fields.length!==it.pos.length/3||it.norm.length!==it.pos.length||it.index.length%3)throw Error('Invalid selected faces')
   if(it.density&&it.density.reduce((a,b)=>a+b,0)!==it.weight)throw Error('Unassigned samples')
   const n=it.take.reduce((a,b)=>a+b.last-b.first,0)
   sent+=n/3
   if(it.detail)high+=n/3
   const tag=id.get(it.entry)
   const index=new Uint32Array(n)
   let k=0
   for(const {first,last}of it.take){
     index.set(it.index.subarray(first,last),k)
     k+=last-first
   }
   info.push([tag,it.detail?1:0,n/3,it.weight])
   head.push(words(tag,it.pos.length/3,n),raw(it.pos),raw(index))
 }
 const elapsed=Math.round(performance.now()-begin)
 const report={index:slot,name:spec.id,shown:choice.shown,seen:choice.seen,faces:choice.faces,total:choice.total,inputs:choice.inputs,packets:[...loaded],high,sent,elapsed,info}
 fs.appendFileSync(caption,JSON.stringify(report)+'\n')
 await emit(Buffer.concat(head))
 console.error(++serial,slot,spec.id,choice.faces,choice.seen-choice.shown,high,elapsed)
}
