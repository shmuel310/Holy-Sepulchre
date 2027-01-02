export function decodeStudy(bytes){
 const h=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 if(bytes.length<12||h.getUint32(0)!==0x50415231)throw Error('Unknown entrance study')
 const n=h.getUint32(4,true),k=h.getUint32(8,true)
 if(12+k+n!==bytes.length||n<64||k<100||bytes[12]!==31||bytes[12+n]!==31)
   throw Error('Incomplete entrance record')
 return {script:bytes.subarray(12,12+n),triangles:bytes.subarray(12+n)}
}
export function camera(record){
 const [w,h,eye,r,lens]=record
 return {size:[w,h],eye,R:[r.slice(0,3),r.slice(3,6),r.slice(6)],lens}
}
