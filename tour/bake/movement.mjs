// Compare the actual packed movement indexes with the stationary meshes.
// This uses the shipped data only. With an output path, also prepare
// a binary file of regions for the optional Embree comparison.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {ready,openMesh,firstLevel,fineLevel,roomIndex} from '../src/mesh.mjs'
import {detailedZones,selectedFaces} from '../src/movingDetails.mjs'
await ready
const output=process.argv[2]
const read=path=>gunzipSync(fs.readFileSync('dist/data/'+path+'.bin'))
const {body,details,textures}=openMesh(read('stone'))
const data={},summary=Array.from({length:19},()=>[0,0,0,0,0])
const fd=output?fs.openSync(output,'wx'):null
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
function send(values){
 if(output){
   fs.writeSync(fd,bytes(Uint32Array.of(values.length)))
   if(values.length)fs.writeSync(fd,bytes(Uint32Array.from(values)))
 }
}
function visible(index,masks,zone){
 let from=0,n=0
 for(let k=0;k<masks.length;k+=2)if(masks[k]&(1<<zone))n+=masks[k+1]
 const result=new index.constructor(n)
 for(let k=0,to=0;k<masks.length;k+=2){
    const end=from+masks[k+1]
    if(masks[k]&(1<<zone)){
      result.set(index.subarray(from,end),to)
      to+=end-from
    }
    from=end
 }
 assert.equal(from,index.length)
 return result
}
let targets=0,parts=0,faces=0,vertices=0,bytesCached=0
let ordinary=0,enhanced=0
for(const d of details){
 const name=[d.area,d.part,d.m].join('.')
 const buf=data[d.packet]??=read('zones/'+d.packet)
 const small=firstLevel(d,body),fine=fineLevel(d,buf,small.packed)
 const room=roomIndex(d,buf)
 const map=new Uint32Array(d.initial)
 let i=0
 for(let k=0;k<d.count;k++)if(buf[d.offset+(k>>3)]&(1<<(k&7)))map[i++]=k
 assert.equal(i,d.initial)
 const basic=Uint32Array.from(small.index,v=>map[v]),full=fine.index
 const zones=detailedZones(name,full)
 if(zones){
    targets++
    const changed=full.slice()
    changed[0]^=1
    assert(!detailedZones(name,changed)&&!detailedZones(name,full.subarray(3)))
 }
 faces+=d.ic/3;vertices+=d.count
 ordinary+=basic.length/3;enhanced+=(room?.index||basic).length/3
 // Clear glass blends over the background and never writes depth.
 // Count it in each budget but omit it from both intersection meshes.
 const solid=!textures[d.m].clear
 if(output&&solid){
   const s=new Int16Array(fine.packed.buffer),points=new Float32Array(d.count*3)
   for(let i=0;i<d.count;i++)for(let j=0;j<3;j++)points[3*i+j]=d.center[j]+s[8*i+j]*d.scale[j]
   fs.writeSync(fd,bytes(Uint32Array.of(d.count)))
   fs.writeSync(fd,bytes(points))
   send(full)
 }
 for(let zone=0;zone<19;zone++){
    const soft=visible(basic,d.vis,zone)
    const rich=zone&&room?visible(room.index,room.vis,zone):soft
    const keep=zones&(1<<zone)
    const selected=keep?selectedFaces(name,zone,full):null
    if(keep){
       assert(selected.length<=full.length&&selected.length>0&&selected.length%3===0)
       assert.equal(selected.constructor,full.constructor)
       if(selected!==full){
         parts++;bytesCached+=selected.byteLength
         // Every retained face must come from this very group in the
         // same corner order and in the same order of submission.
         let i=0
         for(let j=0;j<full.length&&i<selected.length;j+=3){
           if(full[j]===selected[i]&&full[j+1]===selected[i+1]&&full[j+2]===selected[i+2])i+=3
         }
         assert.equal(i,selected.length,name+' region '+zone)
       }
    }
    if(solid){send(soft);send(rich);send(selected||[])}
    const row=summary[zone]
    row[0]+=soft.length/3;row[1]+=(selected||soft).length/3
    row[2]+=rich.length/3;row[3]+=(selected||rich).length/3
    if(keep)row[4]++
 }
}
if(output){fs.writeSync(fd,bytes(Uint32Array.of(0)));fs.closeSync(fd)}
console.log({vertices,faces,ordinary,enhanced,targets,parts,bytesCached})
assert.equal(faces,16110299)
assert.equal(targets,85)
assert.equal(parts,33)
console.log('Region  Standard  Improved  Detailed  Improved  Materials')
summary.forEach(([a,b,c,d,n],i)=>{
 console.log(i,a,b,c,d,n)
 assert(b<1.11*a&&d<1.11*c,'Too many additional faces in region '+i)
})
