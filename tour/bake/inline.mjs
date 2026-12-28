// Runtime for the single-file edition. Each payload is a non-executable
// block. Keep the byte arrays out of the DOM, and decode only as needed.
export function archive(index){
 const directory=new Map()
 const list=index.map(([paths,type],k)=>{
    const f={type,k,parts:[],complete:false}
    for(const key of paths)directory.set(key,f)
    return f
 })
 function open(path){
   const f=directory.get(path)
   if(!f)throw Error('No embedded file for '+path)
   return f
 }
 function data(f){
   const a=f.parts.join('')
   if(Uint8Array.fromBase64)return Uint8Array.fromBase64(a)
   const s=atob(a),b=new Uint8Array(s.length)
   for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i)
   return b
 }
 function paint(f){
   if(!f.object){
     f.blob??=new Blob([data(f)],{type:f.type})
     f.object=URL.createObjectURL(f.blob)
     f.parts=null
   }
   return f.object
 }
 function add(k,end=true){
   const f=list[k],here=document.currentScript,p=here.previousElementSibling
   f.parts.push(p.textContent)
   p.remove();here.remove()
   if(!end)return
   f.complete=true
   if(f.placeholder){
     const selector='img[src="'+f.placeholder+'"]'
     for(let img of document.querySelectorAll(selector))img.src=paint(f)
   }
   f.ready?.(f)
 }
 function url(path){
   const f=open(path)
   if(f.complete)return paint(f)
   // A picture in a panel can be requested as soon as the controls are
   // visible. Keep a valid image until the rest of the file is parsed.
   if(!f.placeholder)f.placeholder='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=#book'+f.k
   return f.placeholder
 }
 function wait(path){
   let f=open(path)
   if(f.complete)return Promise.resolve(f)
   return f.loading||(f.loading=new Promise(done=>{f.ready=done}))
 }
 async function bytes(path){
   const f=await wait(path)
   if(f.blob)return new Uint8Array(await f.blob.arrayBuffer())
   let buffer=data(f)
   f.blob=new Blob([buffer],{type:f.type})
   f.parts=null
   return buffer
 }
 return {add,url,wait,bytes,count:directory.size,entries:()=>list.filter(f=>f.complete).length}
}
