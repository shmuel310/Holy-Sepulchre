// Build a portable tour update from verified 5.1 standalone files. The two
// downloads are inputs only. Do not write temporary copies of either.
import {readFileSync,openSync,readSync,closeSync,statSync,writeFileSync,renameSync} from 'node:fs'
import {resolve,dirname,join,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {shell,directory,payload,additions,types} from './shell.mjs'
const root=dirname(fileURLToPath(import.meta.url))
const dist=process.env.BUILD_DIR||resolve(root,'../../dist')
const folder=process.argv[2],dest=process.argv[3]
if(!folder||!dest)throw Error('Supply the 5.1 input directory and the HTML destination.')
const size=8*1024*1024
const inputs=[
 ['holy-sepulchre.html',1516391548,'b4768dfda24baa5038be800d5f321dd7dc5d4ce94e031c42a603671992bbeeed','Full'],
 ['holy-sepulchre-small.html',800582402,'f0d2b10dfa5dab03cde8a795129b5897b6d5dc993a4e56d99da794e752d60c7c','Compact']
]
const sha=b=>createHash('sha256').update(b).digest('hex')
const read=p=>readFileSync(join(dist,p))
const source=p=>readFileSync(join(root,p),'utf8')
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const {head,script,foot}=shell(read)
const start='<script type="application/octet-stream">'
const end='</script><script>book.add('
const endOfDirectory=');document.currentScript.remove()</script>\n'
const bytes=Buffer.alloc(size)
let manifest,prelude,trailer='',extra=[],oldCount
function parse(filename,length,digest,edition){
 const file=join(folder,filename)
 check(resolve(file)!==resolve(dest)&&statSync(file).size===length,'Wrong file '+filename)
 const fd=openSync(file,'r')
 const get=(at,n)=>{
   check(n>0&&n<=size,'Bad read size')
   let r=0
   while(r<n){
     const amount=readSync(fd,bytes,r,n-r,at+r)
     if(!amount)throw Error('Truncated file')
     r+=amount
   }
   return bytes.subarray(0,n)
 }
 try{
   const hash=createHash('sha256'),chunks=[]
   for(let offset=0;offset<length;offset+=size){
     const piece=get(offset,Math.min(size,length-offset))
     hash.update(piece);chunks.push(sha(piece))
   }
   check(hash.digest('hex')===digest,'Use the published 5.1 file for '+edition)
   const prefix=get(0,size)
   const i=prefix.indexOf('[[[',prefix.indexOf('<script>window.book='))
   const j=prefix.indexOf(endOfDirectory,i)
   const current=JSON.parse(prefix.subarray(i,j).toString())
   if(!manifest){
     oldCount=current.length
     check(oldCount===2269,'Unexpected resource count')
     manifest=current.slice()
     extra=additions.map(key=>{
       const data=read(key)
       // The standalone trailer already contains the new packages. Record
       // the base64 ranges once for Open tour instead of duplicating the bytes.
       const ranges=[],checkHash=createHash('sha256')
       payload(s=>{
         const stop=s.indexOf(end,start.length)
         check(s.startsWith(start)&&stop>start.length,'Unexpected payload block')
         ranges.push(trailer.length+start.length,stop-start.length)
         checkHash.update(Buffer.from(s.slice(start.length,stop),'base64'))
         trailer+=s
       },manifest.length,data)
       check(checkHash.digest('hex')===sha(data),'Incorrect trailer entry '+key)
       const type=types[extname(key)]
       check(type,'Unknown extension '+key)
       manifest.push([[key],type])
       return ranges
     })
     prelude=directory(manifest)
   }else check(JSON.stringify(current)===JSON.stringify(manifest.slice(0,oldCount)),'Different paths')
   const intro=j+endOfDirectory.length
   const last='<script>book.add(1)</script>\n'
   const jsStart=prefix.indexOf(last,intro)+last.length
   const jsEnd=prefix.indexOf(start,jsStart)
   const tail=length-Buffer.byteLength(foot)
   check(prefix.indexOf(start,intro)===intro&&prefix.indexOf('<script>',jsStart)===jsStart&&jsEnd>jsStart,'Opening images')
   check(get(tail,length-tail).toString()===foot,'Unknown trailer')
   const make=createHash('sha256')
   let outputLength=0
   function append(b){make.update(b);outputLength+=Buffer.byteLength(b)}
   // Scan the validated 5.1 markup once. Keep only offsets and lengths of
   // base64 blocks so the live reader never parses the selected HTML as code.
   const positions=[]
   function range(a,b,initial){
     let k=initial
     for(let pos=a;pos<b;){
       const chunk=get(pos,Math.min(size,b-pos))
       let p=0
       while(p<chunk.length){
         const stop=chunk.indexOf(end,p+start.length)
         if(stop<0)break
         const close=chunk.indexOf('\n',stop)
         if(close<0)break
         check(chunk.subarray(p,p+start.length).toString()===start,'Bad record start')
         const suffix=chunk.subarray(stop+end.length,close).toString()
         const final=suffix===k+')</script>'
         check(final||suffix===k+',false)</script>','Payload order '+k)
         const begin=p+start.length
         const blocks=positions[k]??=[]
         blocks.push(pos+begin,stop-begin)
         p=close+1
         if(final)k++
       }
       check(p>0,'Malformed section')
       append(chunk.subarray(0,p))
       pos+=p
     }
     return k
   }
   append(head);append(prelude)
   check(range(intro,jsStart,0)===2,'Display count')
   append(script)
   check(range(jsEnd,tail,2)===oldCount,'Catalogue count')
   append(trailer);append(foot)
   const output=make.digest('hex')
   console.log(edition,outputLength,output,positions.length)
   return {length,digest,chunks,edition,intro,jsStart,jsEnd,tail,positions,output,outputLength}
 }finally{closeSync(fd)}
}
const editions=inputs.map(v=>parse(...v))
const content={head,script,foot,manifest,prelude,trailer,extra,editions,size,oldCount}
const body=gzipSync(JSON.stringify(content),{level:9}).toString('base64')
const icon=head.match(/<button class="brand"[^>]*>\s*(<svg.*?<\/svg>)/s)?.[1]
check(icon,'Missing dome emblem')
const fields={
 program:source('launch.js'),styles:source('launch.css'),icon,body,
 image:read('data/arrival-jerusalem.webp').toString('base64'),
 serif:read('data/display.woff2').toString('base64'),sans:read('data/sans.woff2').toString('base64')
}
const page=source('launch.html').replace(/\{\{([a-z]+)\}\}/g,(_,k)=>{
 check(Object.hasOwn(fields,k),'Template '+k)
 return fields[k]
})
writeFileSync(dest+'.pending',page,{flag:'wx'})
renameSync(dest+'.pending',dest)
console.log(dest,Buffer.byteLength(page),sha(page))
