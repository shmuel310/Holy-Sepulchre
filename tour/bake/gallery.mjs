// Re-encode only the plate archive for the compact edition. Do not
// shrink a 3D surface even if it also serves as a reference photograph.
import {readFileSync,writeFileSync,mkdirSync,existsSync,renameSync,statSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {join,dirname} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const source=process.env.BUILD_DIR||'dist'
const root=process.argv[2]
if(!root)throw new Error('Choose a separate output directory')
const edge=Number(process.env.LONG_EDGE||1280),q=Number(process.env.Q||74)
const bytes=gunzipSync(readFileSync(join(source,'data/stone.bin')))
const meta=JSON.parse(bytes.toString('utf8',4,4+bytes.readUInt32LE(0)))
const required=new Set(meta.names)
const photos=JSON.parse(readFileSync('src/photos.json','utf8'))
const targets=new Set()
for(const [id,p] of Object.entries(photos)){
  if(!p.asset&&!p.terms)continue
  const file=p.asset||('photos/'+id)
  if(required.has(file))continue
  targets.add('data/'+file+'.webp')
}
const cacheFile=join(root,'files.json')
const cache=existsSync(cacheFile)?JSON.parse(readFileSync(cacheFile)):{}
mkdirSync(root,{recursive:true})
function save(){
  writeFileSync(cacheFile+'.tmp',JSON.stringify(cache))
  renameSync(cacheFile+'.tmp',cacheFile)
}
let n=0,old=0,now=0,t=Date.now()
for(const path of targets){
   if(process.env.SAMPLE&&[...targets].indexOf(path)%Number(process.env.SAMPLE)!==0)continue
   const file=join(source,path),out=join(root,path)
   const src=readFileSync(file)
   const fingerprint=createHash('sha256').update(src).digest('hex')+'_'+edge+'_'+q
   if(!existsSync(out)||cache[path]!==fingerprint){
     const small=execFileSync('magick',[file,'-filter','Lanczos','-resize',edge+'x'+edge+'>','-strip','-quality',q+'','-define','webp:method=5','webp:-'],{maxBuffer:48*1024*1024,env:{...process.env,MAGICK_THREAD_LIMIT:'1'}})
     const final=small.length<src.length?small:src
     mkdirSync(dirname(out),{recursive:true})
     writeFileSync(out+'.tmp',final)
     renameSync(out+'.tmp',out)
     cache[path]=fingerprint
   }
   old+=src.length
   now+=statSync(out).size
   if(++n%25===0){console.log(n,targets.size,Math.round(old/1048576),Math.round(now/1048576),Math.round((Date.now()-t)/1000)+'s');save()}
}
save()
console.log(n,'images', (old/1048576).toFixed(2), 'to',(now/1048576).toFixed(2),'MiB')
