// Dependency-free static host with byte ranges for the narration player.
import http from 'node:http'
import {gzipSync,brotliCompressSync,constants} from 'node:zlib'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const here=path.dirname(fileURLToPath(import.meta.url))
const preview=process.argv.includes('--preview')
const dir=path.resolve(here,preview?'../preview/live':'dist')
const port=preview?3000:Number(process.env.PORT||3000)
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.wasm':'application/wasm','.bin':'application/octet-stream','.json':'application/json','.mp3':'audio/mpeg','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'}
// Compress only small text resources. Geometry, photographs and audio
// already have their own coding and need stable byte offsets.
const cache=new Map()
function encoding(req){
  const weights=new Map()
  for(const raw of (req.headers['accept-encoding']||'').toLowerCase().split(',')){
    const [token,weight]=raw.trim().split(/\s*;\s*q\s*=\s*/)
    weights.set(token,weight===undefined?1:parseFloat(weight))
  }
  const q=k=>weights.get(k)??weights.get('*')??0
  return q('br')>0&&q('br')>=q('gzip')?'br':q('gzip')>0?'gzip':''
}
function coded(file,tag,codec){
  const key=file+'|'+tag
  let bytes=cache.get(key)
  if(bytes)return bytes
  const raw=fs.readFileSync(file)
  bytes=codec==='br'?brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}):gzipSync(raw,{level:6})
  if(cache.size>=12)cache.delete(cache.keys().next().value)
  cache.set(key,bytes)
  return bytes
}
const server=http.createServer((req,res)=>{
 const end=code=>{res.writeHead(code);res.end()}
 if(req.method!=='GET'&&req.method!=='HEAD'){res.setHeader('Allow','GET, HEAD');end(405);return}
 try{
   const url=new URL(req.url,'http://localhost')
   const relative=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1))
   const root=fs.realpathSync(dir),file=fs.realpathSync(path.resolve(root,relative))
   if(!file.startsWith(root+path.sep))throw Error()
   const type=mime[path.extname(file)]
   const stat=fs.statSync(file)
   if(!type||!stat.isFile())throw Error()
   const eligible=stat.size>=900&&stat.size<=4*1024*1024&&/\.(html|css|js|json)$/.test(file)
   if(eligible)res.setHeader('Vary','Accept-Encoding')
   const codec=eligible&&!req.headers.range?encoding(req):''
   const etag='"'+stat.size.toString(16)+'-'+Math.floor(stat.mtimeMs).toString(16)+(codec?'-'+codec:'')+'"'
   res.setHeader('ETag',etag)
   res.setHeader('Cache-Control','private, no-cache')
   res.setHeader('X-Content-Type-Options','nosniff')
   if(req.headers['if-none-match']===etag){end(304);return}
   res.setHeader('Content-Type',type)
   if(codec){
     const data=coded(file,etag,codec)
     res.writeHead(200,{'Content-Encoding':codec,'Content-Length':data.length})
     res.end(req.method==='HEAD'?undefined:data)
     return
   }
   res.setHeader('Accept-Ranges','bytes')
   const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'')
   let first=0,last=stat.size-1,code=200
   if(range&&(!req.headers['if-range']||req.headers['if-range']===etag)){
     first=range[1]?Number(range[1]):Math.max(0,stat.size-Number(range[2]))
     if(range[2]&&range[1])last=Math.min(last,Number(range[2]))
     if(last<first){res.setHeader('Content-Range','bytes */'+stat.size);end(416);return}
     code=206
     res.setHeader('Content-Range','bytes '+first+'-'+last+'/'+stat.size)
   }
   res.writeHead(code,{'Content-Length':last-first+1})
   if(req.method==='HEAD'||!stat.size){res.end();return}
   const s=fs.createReadStream(file,{start:first,end:last})
   res.on('close',()=>s.destroy());s.on('error',()=>res.destroy());s.pipe(res)
 }catch{end(404)}
})
server.listen(port,preview?'0.0.0.0':'127.0.0.1',()=>console.log('Tour ready on port '+server.address().port))
