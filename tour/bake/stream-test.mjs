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
 const smooth=[],downloads=[]
 const rows=new Map(['shrine','rotunda','crossing','choir'].map(id=>{
    const albedo={key:id},normals={key:id+'N'}
    return [id,{id,colors:new Set([albedo]),maps:new Set([albedo,normals])}]
 }))
 const m=manager(rows,async g=>smooth.push(g.id),async(t,c)=>{downloads.push(t.key);return c===Infinity?0:c},()=>{},false,3)
 m.detail('eco');m.priority({},6,200)
 await m.whenReady()
 assert.deepEqual(smooth,[])
 assert.deepEqual(downloads,['shrine','rotunda'])
 assert.deepEqual(m.stats().requested,['shrine','rotunda'])
 m.detail('auto');await m.whenReady()
 assert.deepEqual(smooth,['shrine','rotunda','crossing','choir'])
 assert.equal(downloads.length,10)
 assert.equal(m.stats().scaled,0)
 assert.equal(m.stats().textures,8)
 m.detail('eco');await m.whenReady()
 assert.equal(downloads.length,10)
 console.log('Streaming priority, deduplication, Low power and resolution upgrades verified.')
}
await test()

// A slow packet from the last stop must not displace the new stop. Shared
// material slots must survive the eviction of one of their owners.
async function residency(){
 const shared={key:'floor'},evicted=[],cleared=[],loaded=[],gates={}
 const groups=new Map(['entrance','shrine','rotunda','choir','parvis','chapel','crossing','ambulatory'].map(id=>{
    const set=new Set([shared,{key:id}])
    return [id,{id,maps:set,colors:set,bytes:64*1048576}]
 }))
 const stage=async g=>{
   loaded.push(g.id)
   if(g.id==='entrance'&&loaded.length<4)await new Promise(resolve=>gates.entry=resolve)
 }
 const surface=async(s,cap)=>{
   s.extent=Math.min(cap,2560)
   s.bytes=s.extent**2*4
   if(s.key==='entrance'&&!gates.e)await new Promise(resolve=>gates.e=resolve)
   return cap===Infinity?0:cap
 }
 const retire={
    group:g=>evicted.push(g.id),
    surface:(s,cap)=>{cleared.push(s.key);s.extent=cap||0;s.bytes=s.extent**2*4}
 }
 const q=manager(groups,stage,surface,()=>{},true,3,retire)
 q.priority({},1,200)
 await Promise.resolve();await Promise.resolve()
 assert.deepEqual(q.stats().requested,['parvis','entrance'])
 q.priority({},6,200)
 assert.deepEqual(q.stats().requested,['shrine','rotunda'])
 gates.entry();gates.e()
 await q.whenReady()
 assert.deepEqual(q.stats().loaded,['shrine','rotunda'])
 assert(evicted.includes('entrance')&&evicted.includes('parvis'))
 assert.equal(q.stats().textures,3)
 assert(!cleared.includes('floor'))
 assert.equal(q.stats().mapBytes,(1152**2*2+768**2)*4)
 assert.equal(q.stats().meshBytes,128*1048576)
 q.priority({},11,200);await q.whenReady()
 assert.deepEqual(q.stats().loaded,['chapel'])
 q.priority({},1,200);await q.whenReady()
 assert.equal(loaded.filter(k=>k==='entrance').length,2)
 q.detail('full');await q.whenReady()
 assert.equal(q.stats().loaded.length,4)
 assert.equal(q.stats().scaled,0)
 q.detail('auto');await q.whenReady()
 assert.equal(q.stats().loaded.length,2)
 assert.equal(q.stats().textures,3)
 q.detail('eco');await q.whenReady()
 assert.equal(q.stats().meshBytes,0)
 assert.equal(q.stats().mapBytes,3*768*768*4)
 await q.full()
 assert.equal(q.stats().loaded.length,groups.size)
 assert.equal(q.stats().scaled,0)
 console.log('Mobile eviction, stale completions, shared maps, revisits and resolution changes verified.')
}
await residency()
