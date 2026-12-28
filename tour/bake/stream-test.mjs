// Deterministic packet scheduling checks independent of browser performance.
import {manager} from '../src/stream.js'
import assert from 'node:assert/strict'
async function test(){
 const held={},added=[],paints=[]
 const shared={key:'masonry'}
 const named=(id,maps=[])=>[id,{id,maps:new Set([shared,...maps])}]
 const groups=new Map([named('parvis'),named('entrance'),named('chapel',[{key:'cross'}])])
 const stage=async({id})=>{
   added.push(id)
   await new Promise(f=>{held[id]=f})
 }
 const surface=async({key},size)=>{
   paints.push([key,size])
   if(paints.length===1)await new Promise(f=>{held.first=f})
   return size===Infinity?0:size
 }
 const queue=manager(groups,stage,surface,()=>{},true,2)
 queue.priority({},1,200)
 assert.deepEqual(added,['parvis','entrance'])
 queue.priority({},11,200)
 assert.equal(added.at(-1),'chapel')
 assert.deepEqual(paints,[['masonry',1152],['cross',1152]])
 queue.detail('full')
 const wait=queue.whenReady()
 held.first();held.entrance();held.chapel();held.parvis()
 await wait
 assert.equal(queue.stats().scaled,0)
 assert.equal(queue.stats().textures,2)
 assert.equal(queue.stats().settled,queue.stats().stamp)
 assert.deepEqual(paints.slice(2).map(([k,cap])=>cap),[Infinity,Infinity])
 queue.detail('eco')
 queue.priority({},1,200)
 await queue.whenReady()
 assert.equal(paints.length,4)
 assert.equal(added.length,3)
 assert.equal(queue.stats().loading,false)
 const slate={key:'slate'},g=new Map([['chapel',{id:'chapel',maps:[slate]}]])
 const q=manager(g,async()=>{},async(s,cap)=>{if(cap===768)await new Promise(f=>{held.end=f});return cap===Infinity?0:cap},()=>{},false,1)
 q.detail('eco');q.priority({},11,200)
 let upgraded=q.full()
 held.end()
 await upgraded
 assert.equal(q.stats().scaled,0)
 assert.equal(q.stats().textures,1)
 console.log('Streaming priority, deduplication and resolution upgrades verified.')
}
await test()
