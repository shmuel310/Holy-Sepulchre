// Read-only byte comparison for a fresh model build against the input files
// of the lighting pass. "node --max-old-space-size=8192 model/build.mjs --verify"
import fs from 'node:fs'
import assert from 'node:assert/strict'
export function verifier(){
 const buf=Buffer.allocUnsafe(1024*1024)
 function openSync(file){
  const fd=fs.openSync(file,'r')
  return {fd,file,size:fs.fstatSync(fd).size,pos:0}
 }
 function writeSync(f,bytes){
  for(let o=0;o<bytes.length;o+=buf.length){
   const n=Math.min(bytes.length-o,buf.length)
   assert.equal(fs.readSync(f.fd,buf,0,n,null),n,f.file+' is shorter than the new output')
   if(!buf.subarray(0,n).equals(bytes.subarray(o,o+n))){
    let i=0
    while(i<n&&buf[i]===bytes[i+o])++i
    throw Error(f.file+' differs at byte '+(f.pos+i))
   }
   f.pos+=n
  }
 }
 function closeSync(f){
  fs.closeSync(f.fd)
  assert.equal(f.pos,f.size,f.file+' is longer than the new output')
  console.log('Identical',f.file,f.size)
 }
 function writeFileSync(file,data){
  const f=openSync(file)
  writeSync(f,typeof data==='string'?Buffer.from(data):data)
  closeSync(f)
 }
 return {openSync,writeSync,closeSync,writeFileSync}
}
