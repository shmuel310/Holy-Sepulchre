// Position/UV/normal and baked lighting are shared between both detail
// levels. Restore the order in which the high-resolution index was encoded.
import {MeshoptDecoder as D} from 'meshoptimizer'
export const ready=D.ready
export function openMesh(bytes){
 const size=new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+size)))
 if(meta.version!==2)throw Error('Unsupported mesh version')
 return {...meta,body:bytes.subarray(size+4)}
}
const indices=(count,f,source)=>{
 let a=count>65534?new Uint32Array(f):new Uint16Array(f)
 if(f)D.decodeIndexBuffer(new Uint8Array(a.buffer),f,a.BYTES_PER_ELEMENT,source)
 return a
}
export function firstLevel(entry,source){
 const {initial,start,split,end,lc}=entry
 let packed=new Uint8Array(initial*16)
 if(initial)D.decodeVertexBuffer(packed,initial,16,source.subarray(start,split))
 let index=indices(initial,lc,source.subarray(split,end))
 return {packed,index}
}
// Optional motion buffer follows the ordinary high-resolution mesh.
// It shares its vertex addresses. Decode offsets without an alignment
// assumption, since compressed meshoptimizer streams are byte-packed.
export function roomIndex(entry,source){
 const {count,stop,stroll,ic}=entry
 if(!stroll)return
 if(stroll>source.byteLength||stroll<=stop+8)throw Error('Short room packet')
 const data=new DataView(source.buffer,source.byteOffset+stop,stroll-stop)
 const n=data.getUint32(0,true),size=data.getUint32(4,true)
 if(n>ic||!n||n%3||!size||size%2||8+4*size>=data.byteLength)throw Error('Invalid room index length')
 let total=0
 const vis=new Uint32Array(size)
 for(let i=0;i<size;i++){
  const x=data.getUint32(8+4*i,true)
  vis[i]=x
  if(i&1){if(x%3)throw Error('Invalid region length');total+=x}
  else if(x>=(1<<19))throw Error('Unknown room mask')
 }
 if(total!==n)throw Error('Broken room index')
 return {vis,index:indices(count,n,source.subarray(stop+8+4*size,stroll))}
}
export function fineLevel(entry,source,base){
 const {initial,count,ic,offset,faces,stop}=entry
 const nv=count-initial
 const packed=new Uint8Array(count*16),dst=new Uint32Array(packed.buffer)
 let t=new Uint8Array(nv*16)
 const fine=new Uint32Array(t.buffer),coarse=new Uint32Array(base.buffer,base.byteOffset,initial*4)
 if(nv)D.decodeVertexBuffer(t,nv,16,source.subarray(offset+Math.ceil(count/8),faces))
 let a=0,b=0
 for(let i=0,j=0;i<count;i++,j+=4){
   let sourceLevel=source[offset+(i>>3)]&(1<<(i&7))
   let buf=sourceLevel?coarse:fine,q=sourceLevel?a:b
   dst[j]=buf[q];dst[j+1]=buf[q+1];dst[j+2]=buf[q+2];dst[j+3]=buf[q+3]
   if(sourceLevel)a+=4
   else b+=4
 }
 if(a!==4*initial||b!==4*nv)throw Error('Detail data out of sync for '+entry.packet)
 return {packed,index:indices(count,ic,source.subarray(faces,stop))}
}
