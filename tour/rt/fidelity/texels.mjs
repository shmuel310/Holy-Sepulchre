// Audit the texel allocation separately from geometry. Use the optional
// density records from capture.mjs so that several print sizes can be
// checked against exactly the same first-hit samples.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {openMesh,ready} from '../../src/mesh.mjs'
import dimensions from '../../src/mapSizes.json' with {type:'json'}
import palette from '../../src/ray/palette.json' with {type:'json'}
import {collectDensity,texturePlan} from '../../src/ray/texels.mjs'
import {printLevel} from '../../src/ray/print.mjs'
const root=fileURLToPath(new URL('../../dist/data/',import.meta.url))
const file=name=>fs.readFileSync(path.join(root,name))
const digest=b=>createHash('sha256').update(b).digest('hex')
await ready
const stone=file('stone.bin')
const model=openMesh(stone[0]===31?gunzipSync(stone):stone)
const {names,tile,details,textures}=model
const {min,max,round}=Math
const profiles={
 desktop:['desktop',2048,2320000,12800000],
 cpu:['desktop',1600,1760000,8300000],
 compact:['desktop',1536,1382400,8300000],
 print:['print',printLevel.long,printLevel.pixels,printLevel.texels],
 large:['large',3840,11059200,16900000]
}

function extent(k,size){
 const [w,h]=dimensions[k],s=min(1,size/max(w,h))
 return [max(1,round(w*s)),max(1,round(h*s))]
}
function area(k,size){
 const [w,h]=extent(k,size)
 return w*h
}
// Reproduce the standard loader independently. Tiles cost memory too.
function standard(sorted,limit){
 const result=[]
 let available=limit.texels
 for(const {key,mat,pixels} of sorted){
   const target=min(limit.side,pixels>10000?1024:pixels>1600?512:pixels>225?256:128)
   let normal=0,side=0
   if(target>128&&target*target<=available){
     side=target
     available-=area(key,side)
     if(limit.normals&&available>=target*target*.5&&(palette[key]||mat.relief)&&names.includes(key+'N')){
       normal=min(512,target)
       available-=area(key+'N',normal)
     }
   }
   result.push({key,side,normal})
 }
 return result
}
function one(d,limit){
 const rank=new Map()
 let shown=0
 for(const [id,weight,density]of d.rows){
   const mat=textures[details[id].m],key=mat.chart||mat.texture
   assert.equal(weight,density?density.reduce((a,b)=>a+b,0):0)
   if(key==='plain')continue
   assert.ok(names.includes(key))
   const e=rank.get(key)||{mat,key,pixels:0}
   e.pixels+=weight
   collectDensity(e,{weight,density})
   rank.set(key,e)
   shown+=weight
 }
 const sorted=[...rank.values()].sort((a,b)=>b.pixels-a.pixels)
 const chosen={model,width:d.w,height:d.h}
 const previous=standard(sorted,limit)
 const next=texturePlan(sorted,chosen,palette,limit)
 let initial=0,final=0,pixels=0
 const changed=[]
 const charge=({key,side,normal})=>(side?area(key,side):tile**2)+(normal?area(key+'N',normal):0)
 for(let i=0;i<next.length;i++){
   const a=previous[i],b=next[i]
   assert.equal(a.key,b.key)
   assert.equal(a.normal,b.normal)
   assert.equal(!!a.side,!!b.side)
   assert.ok(a.side<=b.side)
   initial+=charge(a)
   final+=charge(b)
   if(a.side<b.side){
     assert.ok(b.side<=max(...dimensions[b.key]))
     pixels+=b.pixels
     changed.push([b.key,a.side,b.side,b.pixels])
   }
 }
 assert.ok(final>=initial&&final<=max(initial,limit.texels))
 return {id:d.id,shown,pixels,initial,final,changed}
}
function run(key){
 const [file,long,pixels,texels]=profiles[key]
 const frames=fs.readFileSync(path.join(folder,file+'-density.jsonl'),'utf8').trim().split('\n').map(row=>JSON.parse(row))
 const limit={long,pixels,texels,side:1024,normals:true}
 assert.equal(frames.length,156)
 assert.equal(new Set(frames.map(d=>d.id)).size,156)
 for(const [i,d] of frames.entries()){
   assert.equal(d.slot,i)
   assert.equal(d.w,Math.ceil(d.h*d.aspect))
   assert.ok(d.faces>0&&d.faces<={desktop:400000,print:460000,large:720000}[file])
 }
 return frames.map(d=>one(d,limit))
}
const [, ,folder,output]=process.argv
if(!folder)throw Error('Supply the directory of recorded density files')
for(const key of names){
 const bytes=file(key+'.webp')
 // The standard release contains VP8, VP8L and extended WebP headers.
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 const tag=bytes.toString('ascii',12,16)
 let w,h
 if(tag==='VP8 '){w=bytes.readUInt16LE(26)&16383;h=bytes.readUInt16LE(28)&16383}
 else if(tag==='VP8L'){const size=bytes.readUInt32LE(21);w=1+(size&16383);h=1+((size>>>14)&16383)}
 else if(tag==='VP8X'){w=1+bytes.readUIntLE(24,3);h=1+bytes.readUIntLE(27,3)}
 else throw Error('Unexpected WebP header for '+key)
 assert.deepEqual([w,h],dimensions[key],key)
}
const report={worker:digest(gunzipSync(file('rt/architecture.bin'))),sources:names.length,profiles:{}}
for(const [key,[profile,long,pixels,texels]]of Object.entries(profiles)){
 const rows=run(key)
 const changed=rows.filter(r=>r.changed.length)
 const columns=['camera','charged before','charged after','visible samples on all maps','samples on expanded maps','maps expanded']
 const summary=rows.map(r=>[r.id,r.initial,r.final,r.shown,r.pixels,r.changed.length])
 const examples=rows.filter(r=>['myrrh-bearers','tomb','courtyard','roofscape','portals','stone-of-unction','edicule','calvary'].includes(r.id))
 const detail=Object.fromEntries(examples.map(r=>[r.id,r.changed]))
 report.profiles[key]={profile,long,pixels,texels,columns,summary,detail}
 console.log(key,changed.length,'views',new Set(rows.flatMap(r=>r.changed.map(c=>c[0]))).size,'maps',
  rows.reduce((n,r)=>n+r.changed.length,0),'upgrades',round(1000*rows.reduce((n,r)=>n+r.pixels,0)/rows.reduce((n,r)=>n+r.shown,0))/10+'% on larger images')
 if(process.env.EXAMPLES)for(const r of examples)console.log(r.id,r.initial,r.final,r.changed.slice(0,5).map(([k,a,b])=>k+':'+a+'->'+b).join(' '))
}
if(output)fs.writeFileSync(output,JSON.stringify(report,null,1)+'\n')
