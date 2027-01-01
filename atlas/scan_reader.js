// Hosted full resolution only. The quick blocks and the standalone atlas
// retain their existing packet format. Build the 25 large blocks directly
// from the same St Helena packets already shipped with the browser tour.
const scanJobs=new Map()
async function verifyScan(bytes,hash){
 // Some local HTTP servers are not secure contexts. The gzip trailer,
 // payload header, offsets and point counts are also checked below.
 if(!globalThis.crypto?.subtle)return
 const actual=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
 if(actual.some((value,i)=>value!==parseInt(hash.slice(2*i,2*i+2),16)))throw Error('The St Helena data changed. Reload the atlas.')
}
function sharedScan(k,name){
 let job=scanJobs.get(k)
 if(!job){
   job=scanDataset(k).finally(()=>scanJobs.delete(k))
   scanJobs.set(k,job)
 }
 return job.then(()=>{
   const result=cache.get(name)
   if(!result)throw Error('Incomplete scan '+k)
   return result
 })
}
async function scanDataset(k){
 const rec=meta[k],data=rec.shared
 if(!data||data.total!==rec.count||data.low!==rec.low)throw Error('Unknown scan')
 const partial=new Map()
 const blocks=rec.blocks.filter(b=>b[2])
 const channels=[0,1,2,5,3]
 const skip=await bytes('skip_'+k)
 if(skip.byteLength!==data.bytes)throw Error('Missing scan index')
 await verifyScan(skip,data.sha)
 const gaps=new Uint8Array(await ungzip(skip))
 if(gaps.length!==rec.low)throw Error('Incomplete scan index')
 // Each stratum contributed one sample to the preview. The remaining
 // records appear in their original order, with the same stable IDs.
 const omit=new Uint8Array(rec.count)
 for(let i=0;i<gaps.length;i++){
   const id=Math.floor(i*rec.count/gaps.length)+gaps[i]
   if(id>=Math.floor((i+1)*rec.count/gaps.length))throw Error('Bad scan index')
   omit[id]=1
 }
 let consumed=0,entry=null,all=null,offset=0,block=0
 for(const part of data.parts){
   const result=await fetch(part.src,{credentials:'same-origin'})
   if(!result.ok)throw Error('Could not open the St Helena scan. Check your connection and try again.')
   const payload=await result.arrayBuffer()
   if(payload.byteLength!==part.bytes)throw Error('St Helena download interrupted.')
   await verifyScan(payload,part.sha)
   const raw=await ungzip(new Uint8Array(payload)),header=new DataView(raw)
   const n=part.n
   if(raw.byteLength!==8+n*12||header.getUint32(0)!==0x43485034||header.getUint32(4,true)!==n)throw Error('Invalid St Helena file.')
   const rows=channels.map(ch=>{
     const b=new Int16Array(raw,8+ch*n*2,n)
     for(let i=1;i<n;i++)b[i]+=b[i-1]
     return b
   })
   for(let i=0;i<n;i++,consumed++){
     if(omit[consumed])continue
     if(!entry){
       const [name,len,large]=blocks[block++]
       if(data.chunks[name][0]!==len)throw Error('Wrong scan block')
       all=new ArrayBuffer(len*10)
       const row=j=>new Int16Array(all,2*j*len,len)
       entry={name,k,n:len,x:row(0),y:row(1),z:row(2),d:row(3),col:new Uint16Array(all,8*len,len),
        flag:null,large,wide:false,method:rec.kind,origin:rec.origin,div:1}
       offset=0
     }
     entry.x[offset]=rows[0][i];entry.y[offset]=rows[1][i];entry.z[offset]=rows[2][i]
     entry.d[offset]=rows[3][i];entry.col[offset]=rows[4][i]
     if(++offset===entry.n){
       await verifyScan(all,data.chunks[entry.name][1])
       partial.set(entry.name,entry)
       entry=null
     }
   }
 }
 if(entry||consumed!==rec.count||partial.size!==blocks.length)throw Error('Incomplete St Helena scan.')
 // A failed or cancelled transfer must not leave a partially replaced scan.
 for(const [name,p]of partial)cache.set(name,p)
}
