// Match the separate outer drum to the *published* Rotunda fine packet.
// A replay of the generating function is used solely to select triangles.
// Each matched vertex, normal, UV and colour then comes from the packet.
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
export async function selectOutside(tour,base,zone){
 const load=f=>import(pathToFileURL(path.resolve(tour,f)))
 const {firstLevel,fineLevel}=await load('src/mesh.mjs')
 await load('model/materials.mjs')
 const {zone:area,tag,disk,tau,writeRaw}=await load('model/geom.mjs')
 const {upperDrum}=await load('model/dome.mjs')
 area('rotunda',()=>tag('roof',()=>{
   upperDrum()
   // Top return, the adjacent disc in drum() in anastasis.mjs.
   disk('inner',0,21.846,0,11.754,120,true,10.398)
 }))
 const files={}
 writeRaw('wall',{
   openSync(f){files[f]=[];return f},closeSync(){},
   writeSync(f,s){files[f].push(s)},writeFileSync(f,s){files[f]=s}
 })
 const {groups}=JSON.parse(files['wall.json'])
 const pts=new Float32Array(Uint8Array.from(Buffer.concat(files['wall.vert'])).buffer)
 const tris=new Uint32Array(Uint8Array.from(Buffer.concat(files['wall.tri'])).buffer)
 const key=(a,b,c)=>{
   const x=a+'-'+b+'-'+c,y=b+'-'+c+'-'+a,z=c+'-'+a+'-'+b
   return x<y?x<z?x:z:y<z?y:z
 }
 const results=[]
 for(const g of groups){
   const source=base.details.find(d=>d.m===g.m&&d.area==='rotunda'&&d.part==='roof')
   assert(source,g.m)
   const {center,scale}=source
   const {packed,index}=fineLevel(source,zone,firstLevel(source,base.body).packed)
   const shorts=new Int16Array(packed.buffer,packed.byteOffset,packed.length/2)
   const match=new Map()
   const quantize=i=>center.map((c,j)=>Math.round((pts[12*i+j]-c)/scale[j])).join(',')
   for(let i=g.i;i<g.i+g.ic;i+=3){
      const id=key(quantize(tris[i]),quantize(tris[i+1]),quantize(tris[i+2]))
      match.set(id,(match.get(id)||0)+1)
   }
   const point=i=>[shorts[8*i],shorts[8*i+1],shorts[8*i+2]].join(',')
   const selected=[]
   for(let i=0;i<index.length;i+=3){
      const id=key(point(index[i]),point(index[i+1]),point(index[i+2]))
      if(!match.has(id))continue
      let n=match.get(id)
      if(n===1)match.delete(id);else match.set(id,n-1)
      selected.push(index[i],index[i+1],index[i+2])
   }
   console.log(g.m,selected.length/3,'/',g.ic/3,'matched')
   if(match.size){console.log('first missing',Array.from(match)[0]);continue}
   const used=new Map()
   const sequence=new Uint32Array(selected.map(i=>{
      if(!used.has(i))used.set(i,used.size)
      return used.get(i)
   }))
   const encoded=new Uint8Array(used.size*16)
   for(const [src,dst]of used)encoded.set(packed.subarray(src*16,src*16+16),16*dst)
   results.push({m:g.m,count:used.size,center,scale,us:source.us,ic:g.ic,
                 packed:encoded,index:sequence})
 }
 assert.equal(results.length,groups.length)
 return results
}

export async function outerPacket(tour,base,zone,folder){
 const [{MeshoptEncoder:E},{gzipSync,gunzipSync},{createHash},{writeFileSync,renameSync}]=await Promise.all([
   import('node:module').then(({createRequire})=>createRequire(path.resolve(tour,'package.json'))('meshoptimizer')),
   import('node:zlib'),import('node:crypto'),import('node:fs')])
 const {firstLevel,openMesh}=await import(pathToFileURL(path.resolve(tour,'src/mesh.mjs')))
 await E.ready
 const rows=await selectOutside(tour,base,zone)
 const blocks=[]
 let size=0
 const put=s=>{let t=size;size+=s.length;blocks.push(s);return t}
 const details=rows.map(({packed,index,...r})=>{
   const start=put(E.encodeVertexBuffer(packed,r.count,16))
   const split=put(E.encodeIndexBuffer(new Uint8Array(index.buffer),index.length,4))
   return {...r,initial:r.count,lc:r.ic,start,split,end:size}
 })
 const vertices=details.reduce((n,q)=>n+q.count,0)
 const faces=details.reduce((n,q)=>n+q.ic/3,0)
 assert.equal(vertices,7022)
 assert.equal(faces,7720)
 const textures=Object.fromEntries(details.map(q=>[q.m,base.textures[q.m]]))
 const header=Buffer.from(JSON.stringify({type:'outside-drum',version:2,vertices,faces,details,textures,offset:size}))
 const prefix=Buffer.alloc(4);prefix.writeUInt32LE(header.length)
 const data=gzipSync(Buffer.concat([prefix,header,...blocks]),{level:9})
 const verify=openMesh(gunzipSync(data))
 for(const [n,d]of verify.details.entries()){
   const {index,packed}=firstLevel(d,verify.body)
   assert.deepEqual(packed,rows[n].packed)
   const f=rows[n].index
   for(let j=0;j<index.length;j+=3){
     const a=f[j],b=f[j+1],c=f[j+2],x=index[j],y=index[j+1],z=index[j+2]
     assert((a===x&&b===y&&c===z)||(b===x&&c===y&&a===z)||(c===x&&a===y&&b===z))
   }
 }
 const dest=path.join(folder,'outside.bin')
 writeFileSync(dest+'.tmp',data);renameSync(dest+'.tmp',dest)
 return {vertices,faces,bytes:data.length,hash:createHash('sha256').update(data).digest('hex')}
}
