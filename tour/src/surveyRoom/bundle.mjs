// The two acquisitions, the geometry and all materials are shared with
// the existing tour. Only the renderer and face assignment are added.
export const roomFile='data/helena-reader.bin'
export function decodeReader(bytes){
 const head=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 if(head.getUint32(0)!==0x48534c31)throw Error('Unknown St Helena reader')
 let cursor=16
 const read=i=>{
   const n=head.getUint32(i*4,true),end=cursor+n
   if(n<8||end>bytes.length)throw Error('Incomplete St Helena reader')
   const out=bytes.subarray(cursor,end)
   cursor=end
   return out
 }
 const binary=read(1),mask=read(2),worker=read(3)
 if(cursor!==bytes.length||binary[0]||binary[1]!==97||mask[0]!==31||worker[0]!==31)
   throw Error('Damaged St Helena reader')
 return {binary,mask,worker}
}
