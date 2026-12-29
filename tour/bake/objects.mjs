// Preserve every triangle from the three licensed scans, as well as their
// connectivity, UVs and colours. A lighter subset is for interaction.
import {MeshoptEncoder as E,MeshoptDecoder as D,MeshoptSimplifier as S} from 'meshoptimizer'
import {readFileSync as get,writeFileSync as put,mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
await Promise.all([E.ready,D.ready,S.ready])
const [base='../scratch/objects',out='assets/plans']=process.argv.slice(2)
mkdirSync(out,{recursive:true})
function read(name){return get(base+'/'+name)}
function arrays(name,T){
 const bytes=read(name)
 return new T(bytes.buffer,bytes.byteOffset,bytes.length/T.BYTES_PER_ELEMENT)
}
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const side=x=>x<0?-1:1
// Octahedral unit normal. Sum oriented face areas, welding coincident
// vertices across UV and group boundaries before normalization.
function normals(coords,F,num){
 const unique=new Map()
 const key=new Uint32Array(num)
 for(let j=0;j<num;j++){
  let p=coords[j*5]+','+coords[j*5+1]+','+coords[j*5+2]
  let id=unique.get(p)
  if(id===undefined){id=j;unique.set(p,id)}
  key[j]=id
 }
 const sum=new Float32Array(3*num)
 for(let i=0;i<F.length;i+=3){
  let a=5*F[i],b=5*F[i+1],c=5*F[i+2]
  const x=coords[b]-coords[a],y=coords[b+1]-coords[a+1],z=coords[b+2]-coords[a+2]
  const u=coords[c]-coords[a],v=coords[c+1]-coords[a+1],w=coords[c+2]-coords[a+2]
  const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
  for(let k=0;k<3;k++){
   const s=3*key[F[i+k]]
   sum[s]+=nx;sum[s+1]+=ny;sum[s+2]+=nz
  }
 }
 const target=new Uint16Array(num)
 let backward=0
 for(let i=0;i<num;i++){
  const j=3*key[i]
  let x=sum[j],y=sum[j+1],z=sum[j+2]
  if(z<0)backward++
  const d=1/(Math.abs(x)+Math.abs(y)+Math.abs(z)||1)
  x*=d;y*=d
  if(z<0)[x,y]=[(1-Math.abs(y))*side(x),(1-Math.abs(x))*side(y)]
  target[i]=Math.round((x+1)*127.5)|(Math.round((y+1)*127.5)<<8)
 }
 console.log(' Unique',unique.size,'of',num,'back',backward)
 return target
}
function compile(name){
 let meta=JSON.parse(read(name+'.json'))
 const {low,high,groups}=meta,N=groups.reduce((s,g)=>s+g.count,0)
 const faces=groups.reduce((s,g)=>s+g.triangles,0)
 const pos=new Float32Array(N*5),all=new Uint32Array(faces*3)
 const ext=low.map((v,j)=>high[j]-v),unit=Math.max(...ext)
 let baseVertex=0,baseIndex=0
 for(const g of groups){
  const V=arrays(g.stem+'.v',Float32Array),I=arrays(g.stem+'.i',Uint32Array)
  if(V.length!==g.count*5||I.length!==g.triangles*3)throw Error(g.stem)
  pos.set(V,baseVertex*5)
  for(let i=0;i<I.length;i++)all[i+baseIndex]=I[i]+baseVertex
  baseVertex+=g.count;baseIndex+=I.length
 }
 const norm=normals(pos,all,N)
 const chunks=[]
 let size=0
 function add(x){
  let a=Buffer.from(x.buffer,x.byteOffset,x.byteLength)
  const start=size
  size+=x.byteLength
  chunks.push(a)
  return [start,size]
 }
 baseVertex=0
 for(const g of groups){
  const V=arrays(g.stem+'.v',Float32Array),I=arrays(g.stem+'.i',Uint32Array)
  const [moving,error]=S.simplify(I,V,5,3*Math.floor(g.triangles*.122),.0013)
  const [mapping,count]=E.reorderMesh(I,true,true)
  g.compact=count
  const packed=new Uint16Array(count*6)
  for(let i=0;i<g.count;i++){
   const j=mapping[i]
   if(j>=count)continue
   for(let axis=0;axis<3;axis++)packed[6*j+axis]=Math.round((V[5*i+axis]-low[axis])*65535/ext[axis])
   packed[6*j+3]=Math.round(V[5*i+3]*65535)
   packed[6*j+4]=Math.round(V[5*i+4]*65535)
   packed[6*j+5]=norm[baseVertex+i]
  }
  for(let i=0;i<moving.length;i++)moving[i]=mapping[moving[i]]
  g.moving=moving.length/3
  g.error=error
  g.texture=add(read(g.stem+'.texture'))
  const buf=x=>new Uint8Array(x.buffer,x.byteOffset,x.byteLength)
  g.vertices=add(E.encodeVertexBuffer(buf(packed),count,12))
  g.faces=add(E.encodeIndexBuffer(buf(I),I.length,4))
  g.coarse=add(E.encodeIndexBuffer(buf(moving),moving.length,4))
  // Verify the browser codec can recover every packed vertex. The index
  // codec permits cyclic shifts within a face to improve compression.
  const target=Buffer.alloc(packed.byteLength)
  D.decodeVertexBuffer(target,count,12,chunks.at(-3))
  if(!target.equals(buf(packed)))throw Error('Vertex decode mismatch')
  for(const [f,data] of [[I,chunks.at(-2)],[moving,chunks.at(-1)]]){
   const result=new Uint32Array(f.length)
   D.decodeIndexBuffer(buf(result),f.length,4,data)
   for(let j=0;j<f.length;j+=3){
    let ok=false
    for(let k=0;k<3;k++)if(result[j]===f[j+k]&&result[j+1]===f[j+(k+1)%3]&&result[j+2]===f[j+(k+2)%3])ok=true
    if(!ok)throw Error('Face decode mismatch')
   }
  }
  baseVertex+=g.count
 }
 const body=Buffer.concat(chunks)
 const file=gzipSync(body,{level:7,mtime:0})
 const pkg={...meta,N,faces,size,bytes:file.byteLength,packetHash:createHash('sha256').update(file).digest('hex')}
 put(base+'/'+name+'-packed.json',JSON.stringify(pkg,null,1)+'\n')
 put(base+'/'+name+'.packed',body)
 put(out+'/carving-'+name+'.bin',file)
 console.log(name,N,faces,groups.reduce((s,g)=>s+g.moving,0),size,file.length)
 return pkg
}
const result={}
for(const name of ['door','crosses','relief'])result[name]=compile(name)
put('src/carvings.json',JSON.stringify(result,null,1)+'\n')
