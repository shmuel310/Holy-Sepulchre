// Keep only the chapel's 183 initial geometry streams. The bytes come
// from the already-loaded church. No recompression or second transfer.
export function chapelBase(model){
 let cursor=0
 const ranges=[],textures={},details=[]
 for(const e of model.details){
   if(e.area!=='helena')continue
   const {area,part,m,center,scale,us,count,ic,initial,lc,packet,offset,faces,stop}=e
   const range=model.body.subarray(e.start,e.end),start=cursor,split=cursor+e.split-e.start
   ranges.push(range)
   cursor+=range.length
   details.push({area,part,m,center,scale,us,count,ic,initial,lc,packet,offset,faces,stop,start,split,end:cursor})
   textures[m]=model.textures[m]
 }
 if(!details.length)return
 const header=new TextEncoder().encode(JSON.stringify({version:model.version,details,textures}))
 const result=new Uint8Array(4+header.length+cursor)
 new DataView(result.buffer).setUint32(0,header.length,true)
 result.set(header,4)
 let pos=4+header.length
 for(const range of ranges){result.set(range,pos);pos+=range.length}
 return result
}
