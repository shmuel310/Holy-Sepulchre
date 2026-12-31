// Check the publication camera set before touching the editable copies.
// Only the single-frame VP8 WebP files created by bake/plates and
// bake/spherical are valid here. Study images follow their own registration.
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {stops} from '../src/stops.mjs'
import {spheres} from '../src/sphereStops.mjs'

const [cards,panoramas,action]=process.argv.slice(2)
if(!cards||!panoramas||process.argv.length>5||action&&action!=='--install'){
 throw Error('Use node bake/install-views.mjs prints-directory spheres-directory [--install]')
}
const install=action==='--install'
const digest=data=>createHash('sha256').update(data).digest('hex')
const seen=new Map(),records=[]
assert.equal(new Set(spheres).size,spheres.length)
assert.deepEqual(new Set(stops.map(s=>s.id)),new Set(spheres))
function parse(source,key,width,height,destination){
 if(!/^[a-z0-9-]+$/.test(key))throw Error('Invalid camera name '+key)
 const p=path.join(source,key+'.webp')
 if(!fs.lstatSync(p).isFile())throw Error('Expected a regular file at '+p)
 const buf=fs.readFileSync(p)
 const head=(a,b)=>buf.toString('ascii',a,b)
 if(buf.length<1024||head(0,4)!=='RIFF'||head(8,16)!=='WEBPVP8 '||
    buf.readUInt32LE(4)+8!==buf.length||20+buf.readUInt32LE(16)+(buf[16]&1)!==buf.length||
    (buf[20]&1)||buf.readUIntLE(23,3)!==0x2a019d)throw Error('Truncated or wrong format for '+p)
 const actual=[buf.readUInt16LE(26)&16383,buf.readUInt16LE(28)&16383]
 assert.deepEqual(actual,[width,height],'Check dimensions for '+p+' ('+actual.join(' × ')+')')
 const hash=digest(buf)
 if(seen.has(hash))throw Error('Identical frames at '+p+' and '+seen.get(hash))
 seen.set(hash,p)
 records.push({p,target:path.join('assets',destination,key+'.webp'),hash})
}
parse(cards,'jerusalem',3270,1500,'')
parse(cards,'vertical',1472,1600,'')
for(const {id} of stops)parse(cards,id,1500,1000,'views')
for(const id of spheres)parse(panoramas,id,5120,2560,'panoramas')
console.log('Checked',stops.length+2,'fixed views and',spheres.length,'full panoramas')
if(install){
 // Replace by name. Never edit through a shared inode in an older release.
 let changed=0
 for(const {p,target,hash} of records){
  const old=fs.lstatSync(target,{throwIfNoEntry:false})
  if(old?.isFile()&&digest(fs.readFileSync(target))===hash)continue
  fs.mkdirSync(path.dirname(target),{recursive:true})
  const tmp=target+'.install-'+process.pid
  fs.copyFileSync(p,tmp,fs.constants.COPYFILE_EXCL)
  try{
   if(digest(fs.readFileSync(tmp))!==hash)throw Error('File changed after validation '+p)
   fs.renameSync(tmp,target)
   changed++
  }catch(e){fs.unlinkSync(tmp);throw e}
 }
 console.log('Changed',changed,'editable files. Run npm run build to publish.')
}
