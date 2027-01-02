// Independent compression for the two optional display levels. The
// coordinates in the released surfaces and the zone file stay untouched.
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import {MeshoptEncoder as E} from 'meshoptimizer'
import {firstLevel,ready} from '../../src/mesh.mjs'
import {finish,cupHeight} from './finish.mjs'
import {cutout,digest} from './base.mjs'
import assert from 'node:assert/strict'
const [folder,output]=process.argv.slice(2)
assert.ok(folder&&output)
const {min,max,abs,sqrt,round,log2,floor}=Math
const files=dir=>key=>readFileSync(join(dir,'lamps.'+key))
const as=(T,x)=>new T(x.buffer,x.byteOffset,x.byteLength/T.BYTES_PER_ELEMENT)
const blocks=[]
let length=0
function put(b){
 const index=[length,b.length]
 blocks.push(Buffer.from(b))
 length+=b.length
 return index
}
await Promise.all([ready,E.ready])
const base=await cutout(put,files(folder))
function compress(source){
 const read=files(source),meta=JSON.parse(read('json'))
 const vs=as(Float32Array,read('vert')),idx=as(Uint32Array,read('tri'))
 const ir=as(Float32Array,read('irr')),sun=read('sun'),day=read('day')
 assert.equal(vs.length,ir.length*4)
 assert.equal(sun.length,day.length)
 assert.equal(day.length*12,vs.length)
 assert.equal(meta.faces,idx.length/3)
 const light=[],details=[],geometry=[]
 let bytes=0,flat=0,discarded=0,worst=0,total=0
 function add(b){
   const a=bytes;bytes+=b.length;geometry.push(b)
   return a
 }
 for(const {i,ic,m,area,part}of meta.groups){
    const mat=meta.textures[m]
    const ids=Uint32Array.from(new Set(idx.subarray(i,i+ic)))
    const remap=new Uint32Array(day.length)
    const lo=[1e3,1e3,1e3],hi=lo.map(()=>-1e3)
    let maxUV=0
    for(let v=0;v<ids.length;v++){
       const h=ids[v],k=h*12
       remap[h]=v
       for(let j=0;j<3;j++){lo[j]=min(lo[j],vs[k+j]);hi[j]=max(hi[j],vs[k+j])}
       maxUV=max(maxUV,abs(vs[k+6]),abs(vs[k+7]))
    }
    const center=lo.map((v,j)=>(v+hi[j])*.5)
    const scale=center.map((v,j)=>max(.00000002,(hi[j]-v)/32765))
    const us=2**min(15,floor(log2(32760/(maxUV+.00001))))
    const b=new Uint8Array(ids.length*16),s=new Int16Array(b.buffer)
    for(let v=0;v<ids.length;v++){
       const h=ids[v],k=h*12,p=v*8
       let err=0
       for(let j=0;j<3;j++){
          const component=vs[k+j]
          const q=s[p+j]=round((component-center[j])/scale[j])
          err+=(center[j]+scale[j]*q-component)**2
       }
       worst=max(worst,sqrt(err))
       let x=vs[k+3],y=vs[k+4],z=vs[k+5]
       const l=abs(x)+abs(y)+abs(z)
       assert.ok(l>.99)
       x/=l;y/=l
       if(z<0)[x,y]=[(1-abs(y))*(x<0?-1:1),(1-abs(x))*(y<0?-1:1)]
       b[2*p+6]=127+round(x*127);b[2*p+7]=127+round(y*127)
       s[p+4]=round(vs[k+6]*us);s[p+5]=round(cupHeight(m,vs[k+1],vs[k+7],candle)*us)
       for(let j=0;j<3;j++){
          const v=118*sqrt(ir[h*3+j])
          assert.ok(Number.isFinite(v))
          b[p*2+12+j]=min(255,round(v))
       }
       b[p*2+15]=min(127,round(vs[k+8]/mat.rgb[0]*(mat.art?100/1.86:100)))+sun[h]*128
    }
    const take=[]
    for(let j=i;j<i+ic;j+=3){
       const a=remap[idx[j]],b0=remap[idx[j+1]],c=remap[idx[j+2]]
       const u=scale.map((x,k)=>x*(s[a*8+k]-s[c*8+k]))
       const v=scale.map((x,k)=>x*(s[b0*8+k]-s[c*8+k]))
       const n=u.map((_,k)=>u[(k+1)%3]*v[(k+2)%3]-u[(k+2)%3]*v[(k+1)%3])
       const len=Math.hypot(...n)
       if(len<3e-13){discarded++;continue}
       let align=0
       for(const v of [a,b0,c])for(let k=0;k<3;k++)align+=vs[ids[v]*12+3+k]*n[k]
       if(align<-.1*len){flat++;continue}
       take.push(a,b0,c)
    }
    const faces=new Uint32Array(take)
    const [order,count]=E.reorderMesh(faces,true,true)
    const raw=new Uint8Array(count*16),field=new Uint8Array(count+1)
    for(let v=0;v<ids.length;v++){
        const dest=order[v]
        if(dest>=count)continue
        raw.set(b.subarray(v*16,v*16+16),dest*16)
        field[1+dest]=day[ids[v]]
    }
    light.push(field)
    const start=add(E.encodeVertexBuffer(raw,count,16))
    const split=add(E.encodeIndexBuffer(new Uint8Array(faces.buffer),faces.length,4))
    const entry={area,part,m,packet:'shrine',lo,hi,center,scale,us,count,initial:count,
       start,split,end:bytes,lc:faces.length,ic:faces.length,vis:[524287,faces.length],fittings:1}
    const decoded=firstLevel(entry,Buffer.concat(geometry))
    assert.deepEqual(decoded.packed,raw)
    for(let j=0;j<faces.length;j+=3){
       const a=decoded.index[j],b=decoded.index[j+1],c=decoded.index[j+2]
       const f=faces[j],g=faces[j+1],h=faces[j+2]
       assert.ok(a===f&&b===g&&c===h||a===g&&b===h&&c===f||a===h&&b===f&&c===g)
    }
    total+=count
    details.push(entry)
 }
 const faces=details.reduce((n,g)=>n+g.ic/3,0)
 const level={vertices:total,faces,discarded,flat,worst}
 console.log({bytes,...level})
 assert.equal(faces+discarded+flat,meta.faces)
 assert.ok(worst<.000021&&flat+discarded<.003*faces)
 finish(meta.textures)
 return {...level,details,textures:meta.textures,geometry:put(Buffer.concat(geometry)),lighting:put(Buffer.concat(light))}
}
const candle=Array.from(as(Float32Array,files(folder)('centre')))
assert.equal(candle.length,3)
assert.deepEqual(files(folder)('centre'),files(join(folder,'motion'))('centre'))
const motion=compress(join(folder,'motion')),full=compress(folder)
const header=Buffer.from(JSON.stringify({type:'East arch · 2018',version:2,...base,candle,motion,full}))
const size=Buffer.alloc(4)
size.writeUInt32LE(header.length)
const raw=Buffer.concat([size,header,...blocks])
const zip=gzipSync(raw,{level:9})
writeFileSync(output+'.pending',zip)
renameSync(output+'.pending',output)
console.log('compression',raw.length,zip.length,'hash',digest(zip))
