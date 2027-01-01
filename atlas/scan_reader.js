// Share the same record index offline and on the site. On the site, build the 25 large blocks directly
// from the same St Helena packets already shipped with the browser tour.
const scanJobs=new Map(),studyIndices=new Map()
function chapelIndex(k){
 let job=studyIndices.get(k)
 if(!job){
   job=(async()=>{
     const rec=meta[k],data=rec.shared
     const skip=await bytes('skip_'+k)
     if(skip.byteLength!==data.bytes)throw Error('Missing scan index')
     await verifyScan(skip,data.sha)
     const gaps=new Uint8Array(await ungzip(skip))
     if(gaps.length!==rec.low)throw Error('Incomplete scan index')
     return scanIndex(k,rec.count,gaps)
   })().catch(e=>{studyIndices.delete(k);throw e})
   studyIndices.set(k,job)
 }
 return job
}
async function chapelReading(anchor,points){
 try{
   const tokens=await Promise.all(points.map(async p=>{
     const index=await chapelIndex(p.k)
     return p.k[0]+index.decode(p.name,p.id).toString(36)
   }))
   if(!anchor.isConnected)return
   const mixed=points.length===2&&points[0].k!==points[1].k
   const args=new URLSearchParams({at:'descent',layer:'compare',all:1,cut:0,
      scan:points.at(-1).k,pick:tokens.join('~'),frame:1})
   if(mixed)args.set('both','1')
   anchor.href=(hosted?liveSite:'st-helena.html')+'#st-helena?'+args
   anchor.innerHTML='Open in St Helena '+icon('leave')
   anchor.hidden=false
 }catch(e){
   anchor.removeAttribute('href')
   anchor.textContent='Open the ruler again to retry the St Helena link.'
   anchor.hidden=false
 }
}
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
 const {preview}=await chapelIndex(k)
 const omit=new Uint8Array(rec.count)
 for(const id of preview)omit[id]=1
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
