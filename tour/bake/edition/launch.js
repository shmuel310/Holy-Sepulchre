// This document contains the tour code. The selected file supplies media
// and geometry only. Its markup is never loaded into the running viewer.
;(()=>{
'use strict'
const el=id=>document.getElementById(id)
const input=el('file'),message=el('status'),save=el('save'),open=el('open')
let ready,file,version,link,ticket=0,opening=false
const decode=str=>{
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(str)
 const raw=atob(str),result=new Uint8Array(raw.length)
 for(let i=0;i<result.length;i++)result[i]=raw.charCodeAt(i)
 return result
}
async function unpack(){
 const stream=new Blob([decode(el('data').textContent)]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).json()
}
function note(text='',failed=false){
 message.classList.toggle('alert',failed)
 message.textContent=text
}
function display(k){
 for(const id of ['choose','loading','loaded'])el(id).hidden=k!==id
}
function clear(){
 if(link)URL.revokeObjectURL(link)
 link=file=version=null;input.value=''
 save.removeAttribute('href')
 ticket++
}
function reset(text=''){
 clear()
 display('choose')
 note(text,!!text)
 el('select').focus({preventScroll:true})
}
const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',value)),v=>v.toString(16).padStart(2,'0')).join('')
const mb=n=>Math.ceil(n/1e6).toLocaleString('en')
async function load(f){
 if(!f||opening)return
 clear()
 const t=ticket
 display('loading')
 note()
 el('meter').value=0
 el('amount').textContent='0%'
 el('cancel').focus({preventScroll:true})
 try{
  if(!globalThis.DecompressionStream||!globalThis.crypto?.subtle)return reset('Open this HTML file in a current desktop browser to check a tour.')
  ready??=unpack()
  const pack=await ready
  if(t!==ticket)return
  const edition=pack.editions.find(v=>v.length===f.size)
  if(!edition)return reset('Choose the full or compact 5.1 HTML. This file has a different size.')
  for(let i=0;i<edition.chunks.length;i++){
    const bytes=await f.slice(i*pack.size,(i+1)*pack.size).arrayBuffer()
    const h=await hash(bytes)
    if(t!==ticket)return
    if(h!==edition.chunks[i])return reset('This file differs from the original 5.1 download. Please select an unchanged copy.')
    const fraction=(i+1)/edition.chunks.length
    el('meter').value=fraction
    el('amount').textContent=Math.floor(fraction*100)+'%'
  }
  file=f;version=edition
  const {intro,jsStart,jsEnd,tail,outputLength}=edition
  const blob=new Blob([pack.head,pack.prelude,f.slice(intro,jsStart),pack.script,f.slice(jsEnd,tail),pack.trailer,pack.foot],{type:'text/html;charset=utf-8'})
  if(blob.size!==outputLength)throw Error('Unexpected output size')
  link=URL.createObjectURL(blob)
  save.href=link
  save.download='holy-sepulchre-'+edition.edition.toLowerCase()+'-updated.html'
  save.title='SHA-256 '+edition.output
  el('edition').textContent=edition.edition+' edition verified'
  el('advice').textContent='Open now using this file, or save the updated tour as a standalone HTML ('+mb(blob.size)+' MB).'
  display('loaded')
  open.focus({preventScroll:true})
 }catch{
  if(t===ticket)reset('The file could not be read. Keep the original available on this device and try again.')
 }
}
function reader(file,pack,edition){
 const names=new Map()
 const items=pack.manifest.map(([paths,type],k)=>{
   const entry={type,k}
   for(const path of paths)names.set(path,entry)
   return entry
 })
 let pending=0
 const lookup=path=>{
   const f=names.get(path)
   if(!f)throw Error('Missing tour resource '+path)
   return f
 }
 async function read(f){
   const extra=f.k>=pack.oldCount
   const ranges=extra?pack.extra[f.k-pack.oldCount]:edition.positions[f.k],parts=[]
   for(let n=0;n<ranges.length;n+=2){
     const at=ranges[n],len=ranges[n+1]
     parts.push(decode(extra?pack.trailer.slice(at,at+len):await file.slice(at,at+len).text()))
   }
   return new Blob(parts,{type:f.type})
 }
 function paint(f){return f.object??=URL.createObjectURL(f.blob)}
 const queue=[]
 function drain(){
   while(queue.length&&pending<6){
     const {f,resolve,reject}=queue.shift()
     pending++
     read(f).then(blob=>{
       f.blob=blob
       if(f.placeholder){
         for(const image of document.querySelectorAll('img[src="'+f.placeholder+'"]'))image.src=paint(f)
       }
       resolve(f)
     },e=>{f.loading=null;reject(e)}).finally(()=>{pending--;drain()})
   }
 }
 function wait(path){
   const f=lookup(path)
   if(f.blob)return Promise.resolve(f)
   return f.loading??=new Promise((resolve,reject)=>{
     const next={f,resolve,reject}
     if(path.startsWith('data/thumb/'))queue.push(next)
     else queue.unshift(next)
     drain()
   })
 }
 function url(path){
   const f=lookup(path)
   if(f.blob)return paint(f)
   f.placeholder??='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=#source'+f.k
   wait(path).catch(()=>console.warn('Could not read '+path))
   return f.placeholder
 }
 async function bytes(path){
   return new Uint8Array(await (await wait(path)).blob.arrayBuffer())
 }
 return {url,wait,bytes,count:names.size,entries:()=>items.filter(f=>f.blob).length}
}
open.onclick=async()=>{
 if(!file||!version||opening)return
 opening=true
 note('Opening the model…')
 try{
   const pack=await ready
   const book=reader(file,pack,version)
   await Promise.all(['data/jerusalem.webp','data/vertical.webp','data/postcards.webp'].map(book.wait))
   // Use only the interface, CSS and scripts shipped with this application.
   const html=pack.head+pack.script+pack.foot
   if(link)URL.revokeObjectURL(link)
   document.open()
   window.book=book
   document.write(html)
   document.close()
 }catch{
   opening=false
   reset('The model could not be opened. Check that the original file remains on this device.')
 }
}
el('select').onclick=()=>input.click()
el('cancel').onclick=()=>reset()
el('change').onclick=()=>reset()
input.onchange=()=>load(input.files[0])
document.addEventListener('dragover',e=>{
 if(e.dataTransfer?.types.includes('Files')){
   e.preventDefault()
   document.body.classList.add('drag')
 }
})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('drag')})
document.addEventListener('drop',e=>{
 e.preventDefault()
 document.body.classList.remove('drag')
 const files=e.dataTransfer?.files
 if(files?.length===1)load(files[0])
 else reset('Choose one tour file at a time.')
})
})()
