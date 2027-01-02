// Keep the initial geometry streams for one area of the church.
// Use the already-loaded mesh without recompression or another request.
export const chapelBase=model=>areaBase(model,'helena')
export function areaBase(model,selection){
 let cursor=0
 const ranges=[],textures={},details=[]
 for(const e of model.details){
   if(e.area!==selection)continue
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
