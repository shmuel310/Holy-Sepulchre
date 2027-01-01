// Retain the package's encoded coordinates, UVs and vertex normals exactly.
// Discard complete triangles outside the surround. The smaller bounding box
// used when viewing the result cuts the masonry at the edge of the detail.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {MeshoptEncoder as encoder,MeshoptDecoder as decoder} from 'meshoptimizer'
import {openMesh,firstLevel,fineLevel,ready} from '../../src/mesh.mjs'
import {shrineWest,chapelDatum} from '../../model/measures.mjs'
import path from 'node:path'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../../',import.meta.url))
const dest=process.argv[2]
if(!dest)throw Error('Supply an output directory')
fs.mkdirSync(dest,{recursive:true})
const {min,max,abs}=Math
const digest=b=>createHash('sha256').update(b).digest('hex')
const sources={}
function asset(name){
 const bytes=fs.readFileSync(root+'dist/data/'+name+'.bin')
 sources[name]=digest(bytes)
 return bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes
}
await Promise.all([ready,encoder.ready])
const model=openMesh(asset('stone')),packet=asset('zones/shrine')
const groups=[],parts=[]
let bytes=0
function add(array){
 const offset=bytes
 parts.push(Buffer.from(array))
 bytes+=array.byteLength
 return [offset,bytes]
}
// Include the shallow paving joints in the slightly lower tomb floor.
const bound=[[-.8,.72],[chapelDatum-.01,2.349],[-1.12,.327]]
for(const e of model.details){
 if(e.packet!=='shrine'||e.area!=='chamber'||model.textures[e.m].clear||e.part!=='furnish')continue
 const low=firstLevel(e,model.body)
 const detail=fineLevel(e,packet,low.packed)
 const {center:c,scale:s}=e
 const remap=new Int32Array(e.count)
 const flags=new Uint8Array(e.count),outside=new Uint8Array(e.count)
 const data=new Int16Array(detail.packed.buffer)
 for(let i=0;i<e.count;i++){
  const x=-c[2]-s[2]*data[i*8+2],y=c[1]+s[1]*data[i*8+1],z=c[0]+s[0]*data[i*8]+shrineWest
  let f=(x<bound[0][0]?1:0)|(x>bound[0][1]?2:0)|(y<bound[1][0]?4:0)|(y>bound[1][1]?8:0)|
      (z<bound[2][0]?16:0)|(z>bound[2][1]?32:0)
  flags[i]=f
  outside[i]=Number(z<-.24&&y>1.43)
 }
 const take=[]
 for(let j=0;j<detail.index.length;j+=3){
   const a=detail.index[j],b=detail.index[j+1],d=detail.index[j+2]
   if(flags[a]&flags[b]&flags[d])continue
   if(outside[a]&outside[b]&outside[d])continue
   take.push(a,b,d)
   remap[a]=remap[b]=remap[d]=1
 }
 if(!take.length)continue
 let count=0
 const packed=new Uint8Array(e.count*16)
 for(let i=0;i<e.count;i++)if(remap[i]){
   packed.set(detail.packed.subarray(i*16,i*16+16),count*16)
   remap[i]=count++
 }
 const selected=packed.subarray(0,count*16)
 const index=Uint32Array.from(take,i=>remap[i])
 const raw=new Uint8Array(index.buffer)
 const v=encoder.encodeVertexBuffer(selected,count,16)
 const f=encoder.encodeIndexBuffer(raw,index.length,4)
 const vertex=new Uint8Array(count*16),faces=new Uint32Array(index.length)
 decoder.decodeVertexBuffer(vertex,count,16,v)
 decoder.decodeIndexBuffer(new Uint8Array(faces.buffer),index.length,4,f)
 assert.deepEqual(vertex,selected)
 for(let j=0;j<faces.length;j+=3){
   let ok=false
   for(let r=0;r<3;r++){
    if(faces[j]===index[j+r]&&faces[j+1]===index[j+(r+1)%3]&&faces[j+2]===index[j+(r+2)%3])ok=true
   }
   assert.ok(ok)
 }
 const mat=model.textures[e.m]
 groups.push({id:e.m,count,faces:index.length/3,center:c,scale:s,us:e.us,tint:mat.rgb,
    map:mat.chart||mat.texture,art:!!mat.art,vertices:add(v),indices:add(f)})
}
const maps=[...new Set(groups.map(g=>g.map))]
const vertices=groups.reduce((n,g)=>n+g.count,0),triangles=groups.reduce((n,g)=>n+g.faces,0)
const meta={sources,groups,shrineWest,chapelDatum,bound,maps,bytes,vertices,triangles}
console.log(maps,groups.map(g=>g.id+' '+g.faces).join(' '),{bytes,vertices,triangles})
fs.writeFileSync(path.join(dest,'detail.bin'),Buffer.concat(parts))
fs.writeFileSync(path.join(dest,'detail.json'),JSON.stringify(meta,null,1)+'\n')
