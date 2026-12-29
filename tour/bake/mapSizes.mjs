// The portable renderer allocates its array before any mesh is transferred.
// Record only source dimensions here. Resolution is chosen on the device.
import {dim} from './charts.mjs'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'

export function saveSizes(names,files){
 const sizes=Object.fromEntries(names.map((key,i)=>{
    const fd=fs.openSync(files[i],'r'),header=Buffer.alloc(32)
    try{fs.readSync(fd,header)}finally{fs.closeSync(fd)}
    return [key,dim(header)]
 }))
 fs.writeFileSync('src/mapSizes.json',JSON.stringify(sizes)+'\n')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const root=(process.env.BUILD_DIR||'dist')+'/data/'
 const buf=gunzipSync(fs.readFileSync(root+'stone.bin'))
 const {names}=JSON.parse(buf.toString('utf8',4,buf.readUInt32LE(0)+4))
 saveSizes(names,names.map(k=>root+k+'.webp'))
}
