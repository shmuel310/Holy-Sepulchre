// Instantiated in the exported document. Use the same entry points as the
// offline edition, including the contract that worker transfers own their bytes.
export function streamReader(embedded,entries,root) {
 const mesh='data/stone.bin'
 const files=new Map(entries.map(([key,size,hash])=>[key,{size,hash,key}]))
 const cache=new Map()
 const bar=document.querySelector('#loading b'),label=document.querySelector('#loading span')
 const alert=document.getElementById('stream-warning')
 alert.querySelector('[data-retry]').onclick=()=>location.reload()
 alert.querySelector('[data-hide]').onclick=()=>{alert.hidden=true}
 function problem(reason){
   alert.querySelector('p').textContent=reason
   alert.hidden=false
 }
 function progress(loaded,total){
   if(!bar||!label)return
   bar.style.width=Math.max(5,40*loaded/total)+'%'
   const step=Math.floor(loaded/total*10)
   const title=step>=10?'Checking 3D':step===0?'Loading 3D':'Loading 3D · '+(10*step)+'%'
   if(label.textContent!==title)label.textContent=title
 }
 // Retain the compressed form only for recent requests. Let the renderer
 // manage its own decoded images, mesh pages and GPU allocations.
 let used=0
 function touch(f) {
   f.time=performance.now()
   cache.delete(f.key)
   cache.set(f.key,f)
   for(const [path,old] of cache){
     if(used<=48*1024*1024||f.time-old.time<30000)break
     if(old.url)URL.revokeObjectURL(old.url)
     old.url=old.blob=null
     used-=old.size
     cache.delete(path)
   }
 }
 async function download(f,second){
   const main=f.key===mesh
   if(!globalThis.crypto?.subtle){
     if(main)problem('This browser needs a secure connection to check the 3D model. Open the downloaded file directly or visit over HTTPS.')
     throw Error('Secure context required')
   }
   const controller=new AbortController()
   let timer
   const reset=()=>{
     clearTimeout(timer)
     timer=setTimeout(()=>controller.abort(),main?40000:20000)
   }
   try{
     reset()
     const response=await fetch(root+f.key,{
       credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
       mode:'cors',cache:second?'reload':'default',signal:controller.signal
     })
     if(!response.ok)throw Error('HTTP '+response.status)
     const reader=response.body.getReader()
     const data=new Uint8Array(f.size)
     let n=0
     for(;;){
       const {done,value}=await reader.read()
       if(done)break
       if(n+value.length>f.size)throw Error('Unexpected length')
       data.set(value,n);n+=value.length
       reset()
       if(main)progress(n,f.size)
     }
     clearTimeout(timer)
     if(n!==f.size)throw Error('Incomplete file')
     const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',data))
     if(btoa(String.fromCharCode(...digest))!==f.hash)throw Error('Checksum mismatch')
     const type=f.key.endsWith('.webp')?'image/webp':f.key.endsWith('.mp3')?'audio/mpeg':'application/octet-stream'
     f.blob=new Blob([data],{type})
     used+=n
     if(main&&label)label.textContent='Opening 3D'
   }catch(error){
     controller.abort()
     if(!second)return download(f,true)
     if(main)problem(error.message==='Checksum mismatch'||/length|Incomplete/.test(error.message)?
       'The downloaded model does not match this edition. Retry or open the full offline edition.':
       'Connect to the internet to load the 3D model. You can still browse the tour notes.')
     throw Error(f.key+' · '+error.message)
   }finally{clearTimeout(timer)}
 }
 async function wait(path){
   const f=files.get(path)
   if(!f)return embedded.wait(path)
   if(!f.blob){
     if(!f.pending)f.pending=download(f,false).finally(()=>{f.pending=null})
     await f.pending
   }
   touch(f)
   return f
 }
 function url(path){
   const f=files.get(path)
   if(!f)return embedded.url(path)
   if(f.blob){
     touch(f)
     return f.url??=URL.createObjectURL(f.blob)
   }
   // Display-only pictures use native lazy loading. Paths used by canvas,
   // audio, mesh decoding and workers always go through wait() or bytes().
   if(path.endsWith('.webp'))return root+path
   throw Error('Resource has not loaded: '+path)
 }
 async function bytes(path){
   if(!files.has(path))return embedded.bytes(path)
   const f=await wait(path)
   return new Uint8Array(await f.blob.arrayBuffer())
 }
 return {add:embedded.add,wait,url,bytes,count:files.size+embedded.count,
         entries:()=>embedded.entries()+cache.size,inline:embedded.count}
}
