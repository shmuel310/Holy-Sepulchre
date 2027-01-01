// Encode an independent 16-byte packet for the tour, ThreeRT and drum viewer.
// The packet is small enough to keep the fitted outline in motion and at rest.
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const [project,root,output]=process.argv.slice(2)
const tour=path.resolve(project)
const load=file=>import(pathToFileURL(path.join(tour,file)).href)
const {ready,openMesh,firstLevel}=await load('src/mesh.mjs')
const {profileData}=await load('model/observedDrum.mjs')
const {MeshoptEncoder:E}=createRequire(path.join(tour,'package.json'))('meshoptimizer')
await Promise.all([ready,E.ready])
const hash=b=>createHash('sha256').update(b).digest('hex')
const read=k=>readFileSync(path.join(root,'drum.'+k))
const array=(s,type)=>{let b=read(s);return new type(b.buffer,b.byteOffset,b.length/type.BYTES_PER_ELEMENT)}
const {groups,textures}=JSON.parse(read('json'))
const vs=array('vert',Float32Array),idx=array('tri',Uint32Array),ir=array('irr',Float32Array)
const sun=read('sun'),day=read('day')
assert.equal(vs.length,ir.length*4)
assert.equal(sun.length,day.length)
assert.equal(day.length*12,vs.length)
const base=openMesh(gunzipSync(readFileSync(path.join(tour,'dist/data/stone.bin'))))
const {abs,min,max,round,log2,sqrt,floor}=Math
const blocks=[],light=[],materials={},details=[]
let off=0,total=0,discarded=0
function add(x){let start=off;blocks.push(Buffer.from(x));off+=x.byteLength;return start}
for(const g of groups){
 const {v,m,i,vc,area,part}=g,mat=textures[m]
 assert.equal(area,'rotunda')
 assert.equal(part,'roof')
 const target=mat.texture==='plain'?'grain':mat.texture
 for(const k of [target,target+'N'])assert(base.names.includes(k),k)
 // The published packs may include chart coordinates. The new mesh uses
 // only existing tileable materials with their original scales.
 if(base.textures[m])assert.equal(base.textures[m].texture,mat.texture)
 else materials[m]=mat
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity),maxUV=0
 for(let h=v;h<v+vc;h++){
   const k=h*12
   for(let a=0;a<3;a++){lo[a]=min(lo[a],vs[k+a]);hi[a]=max(hi[a],vs[k+a])}
   maxUV=max(maxUV,abs(vs[k+6]),abs(vs[k+7]))
 }
 const center=lo.map((x,j)=>(x+hi[j])*.5)
 const scale=center.map((x,j)=>max(.000001,(hi[j]-x)/32765))
 const us=2**min(15,floor(log2(32760/(maxUV+.00001))))
 function pack(b,s,n,h){
   const k=h*12,p=n*8
   for(let a=0;a<3;a++)s[p+a]=round((vs[k+a]-center[a])/scale[a])
   let x=vs[k+3],y=vs[k+4],z=vs[k+5],l=abs(x)+abs(y)+abs(z)||1
   x/=l;y/=l
   if(z<0)[x,y]=[(1-abs(y))*(x<0?-1:1),(1-abs(x))*(y<0?-1:1)]
   b[2*p+6]=127+round(x*127);b[2*p+7]=127+round(y*127)
   s[p+4]=round(vs[k+6]*us);s[p+5]=round(vs[k+7]*us)
   for(let a=0;a<3;a++)b[p*2+12+a]=min(255,round(118*sqrt(ir[h*3+a])))
   b[p*2+15]=min(127,round(vs[k+8]/mat.rgb[0]*100))+sun[h]*128
 }
 const packed=new Uint8Array(vc*16),coords=new Int16Array(packed.buffer)
 for(let j=0;j<vc;j++)pack(packed,coords,j,v+j)
 const kept=[]
 for(let k=i;k<i+g.ic;k+=3){
   const [a,b,c]=[idx[k]-v,idx[k+1]-v,idx[k+2]-v]
   assert(min(a,b,c)>=0&&max(a,b,c)<vc)
   // Discard zero-area triangles at the two spring points and at cylinder caps.
   const u=scale.map((_,j)=>coords[8*a+j]-coords[8*c+j])
   const w=scale.map((_,j)=>coords[8*b+j]-coords[8*c+j])
   if(u.some((p,j)=>p*w[(j+1)%3]!==w[j]*u[(j+1)%3]))kept.push(a,b,c)
   else discarded++
 }
 const faces=new Uint32Array(kept)
 const [order,count]=E.reorderMesh(faces,true,true)
 const active=new Set(kept)
 assert.equal(count,active.size)
 const b=new Uint8Array(count*16),field=new Uint8Array(count+1)
 for(const j of active){
   let n=order[j]
   assert(n<count&&day[v+j]<=127)
   b.set(packed.subarray(j*16,j*16+16),n*16)
   field[n+1]=day[v+j]
 }
 light.push(field)
 const start=add(E.encodeVertexBuffer(b,count,16))
 const split=add(E.encodeIndexBuffer(new Uint8Array(faces.buffer),faces.length,4))
 const entry={area,part,m,packet:'rotunda',lo,hi,center,scale,us,count,initial:count,
    start,split,end:off,lc:faces.length,ic:faces.length,vis:[524287,faces.length],drum:1}
 const decoded=firstLevel(entry,Buffer.concat(blocks))
 assert.deepEqual(decoded.packed,b)
 // Meshoptimizer may rotate a triangle while preserving its winding.
 for(let j=0;j<faces.length;j+=3){
   const a=decoded.index[j],b=decoded.index[j+1],c=decoded.index[j+2]
   const f=faces[j],g=faces[j+1],h=faces[j+2]
   assert(a===f&&b===g&&c===h||a===g&&b===h&&c===f||a===h&&b===f&&c===g)
 }
 details.push(entry)
 total+=count
}
const geometry=Buffer.concat(blocks),lighting=Buffer.concat(light)
const records={version:2,type:'inner-drum',details,textures:materials,profile:profileData,
  vertices:total,faces:details.reduce((n,g)=>n+g.ic/3,0),offset:geometry.length,
  base:base.body.length,slots:base.details.length,discarded}
const header=Buffer.from(JSON.stringify(records))
const len=Buffer.alloc(4)
len.writeUInt32LE(header.length)
const stream=Buffer.concat([len,header,geometry,lighting])
const zip=gzipSync(stream,{level:9})
assert.deepEqual(gunzipSync(zip),stream)
mkdirSync(path.dirname(output),{recursive:true})
writeFileSync(output+'.pending',zip)
renameSync(output+'.pending',output)
console.log('Draft mesh',total,'vertices,',records.faces,'triangles,',discarded,'zero area triangles discarded.')
console.log('Geometry',geometry.length,'lighting',lighting.length,'compressed',zip.length,hash(zip))
