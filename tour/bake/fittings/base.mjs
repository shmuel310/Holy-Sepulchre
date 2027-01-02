// Isolate the original casting using exact quantised triples from the
// same generator that made the release. Check the motion streams too.
import {openMesh,firstLevel,fineLevel,roomIndex,ready} from '../../src/mesh.mjs'
import {MeshoptEncoder as E} from 'meshoptimizer'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
export const digest=b=>createHash('sha256').update(b).digest('hex')
export const get=p=>gunzipSync(readFileSync(join('tour/dist/data',p+'.bin')))
const sign=(a,b,c)=>{
 let h=2166136261
 for(const x of [a,b,c])h=Math.imul(h^x,16777619)
 return h>>>0
}
export async function cutout(blocks,read){
 await Promise.all([ready,E.ready])
 const stone=get('stone'),zone=get('zones/shrine')
 const model=openMesh(stone)
 const {details,body}=model
 console.log('Maximum original group',Math.max(...details.map(e=>e.ic)),Math.max(...details.map(e=>e.count)))
 const omit=read('omit')
 assert.equal(digest(omit),'774a3cfbe57336078675f1f82971268e91cbc11e11872629b7e83dd22fd082cc')
 const records=[],totals=[0,0,0]
 let offset=0
 for(const [slot,e]of details.entries()){
   if(e.area!=='edicule')continue
   const start=offset
   offset+=e.ic/3
   if(!omit.subarray(start,offset).some(Boolean))continue
   const initial=firstLevel(e,body),{index}=fineLevel(e,zone,initial.packed)
   const motion=roomIndex(e,zone)
   const remove=new Uint8Array(e.count)
   for(let j=0;j<index.length;j++){
      const id=index[j],flag=omit[start+Math.floor(j/3)]+1
      assert.ok(remove[id]===0||remove[id]===flag)
      remove[id]=flag
   }
   const first=remove.filter((v,k)=>zone[e.offset+(k>>3)]&(1<<(k&7)))
   assert.equal(first.length,e.initial)
   const selected=(values,set,order,vis)=>{
      const kept=[],mask=[],counts=vis?[...vis]:null
      let w=1,end=vis?vis[w]:values.length
      for(let j=0;j<values.length;j+=3){
         while(j>=end&&w+2<(vis?.length||0))end+=vis[w+=2]
         const a=set[values[j]]
         assert.ok(a===1||a===2)
         assert.equal(set[values[j+1]],a)
         assert.equal(set[values[j+2]],a)
         if(a===2){
            mask.push(j/3)
            if(counts)counts[w]-=3
         }else kept.push(values[j],values[j+1],values[j+2])
      }
      totals[order]+=mask.length
      const stored=kept.length?E.encodeIndexBuffer(new Uint8Array(Uint32Array.from(kept).buffer),kept.length,4):new Uint8Array()
      const mark=new Uint8Array(Math.ceil(set.length/8))
      for(let i=0;i<set.length;i++)if(set[i]===2)mark[i>>3]|=1<<(i&7)
      const hash=sign(values.length,values[0],values.at(-1))
      return {hash,count:kept.length,bin:blocks(stored),bits:blocks(mark),vis:counts}
   }
   const low=selected(initial.index,first,0,e.vis)
   const high=selected(index,remove,1)
   if(motion)selected(motion.index,remove,2,motion.vis)
   // RT can redirect the index stream without repacking the vertices.
   assert.ok(low.bin[1]<=e.end-e.split)
   records.push({slot,m:e.m,low,high,from:e.offset,to:e.faces})
 }
 assert.equal(offset,456727)
 assert.equal(records.length,8)
 assert.deepEqual(totals,[2708,31022,9528])
 console.log('Omitted ranges',totals)
 return {base:body.length,slots:details.length,zone:zone.length,
    zoneDigest:digest(zone),prefixDigest:digest(stone),records,totals}
}
