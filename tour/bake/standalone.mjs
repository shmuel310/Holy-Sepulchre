// Assemble the offline edition incrementally, so the opening view can
// appear without reading every photo, and the packer works in a small heap.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import {createHash} from 'node:crypto'
import {archive} from './inline.mjs'
import {spheres,globePath} from '../src/sphereStops.mjs'
import {narrated,stops} from '../src/stops.mjs'
const root=process.env.BUILD_DIR||'dist'
const types={'.bin':'application/octet-stream','.webp':'image/webp','.mp3':'audio/mpeg','.json':'application/json','.woff2':'font/woff2','.wasm':'application/wasm'}
// Optional compact photo plates. Only explicitly registered gallery
// images can be substituted. All other bytes use the selected build.
const compact=process.env.GALLERY_DIR
const proxies=new Map()
const filename=p=>proxies.get(p)||path.join(root,p)
const read=p=>fs.readFileSync(filename(p))
const text=p=>read(p).toString('utf8')
const file=p=>'data:'+types[path.extname(p)]+';base64,'+read(p).toString('base64')
const collect=(p)=>fs.readdirSync(path.join(root,p),{withFileTypes:true}).flatMap(d=>d.isDirectory()?collect(p+'/'+d.name):[p+'/'+d.name])
const data=collect('data')
const bytes=zlib.gunzipSync(read('data/stone.bin'))
const meta=JSON.parse(bytes.toString('utf8',4,4+bytes.readUInt32LE(0)))
const display=new Set(['data/jerusalem.webp','data/vertical.webp'])
const init=new Set(['stone.bin','materials.webp','light.webp','motion.wasm','ridge.webp','sky.webp'].map(n=>'data/'+n))
const misc=new Set(['data/postcards.webp','data/quarter.json','data/portalicon.webp','data/southface.webp'])
const photos=JSON.parse(fs.readFileSync('src/photos.json','utf8'))
const supports=new Set(),thumbs=new Set()
for(const [key,p] of Object.entries(photos)){
 if(!p.asset&&!p.terms)continue
 const full='data/'+(p.asset||('photos/'+key))+'.webp'
 if(!data.includes(full))throw Error('Missing '+full)
 const thumb='data/thumb/'+key+'.webp'
 if(!data.includes(thumb))throw Error('Missing '+thumb+' · run node bake/thumbs.mjs and rebuild')
 supports.add(full)
 thumbs.add(thumb)
}
const textures=new Set(meta.names.map(k=>'data/'+k+'.webp'))
if(compact){
 const catalog=JSON.parse(fs.readFileSync(path.join(compact,'files.json'),'utf8'))
 let size=0
 for(const p of supports)if(!textures.has(p)){
   const dest=path.join(compact,p)
   const hash=createHash('sha256').update(read(p)).digest('hex')
   if(!catalog[p]?.startsWith(hash+'_')||!fs.existsSync(dest))throw Error('Regenerate gallery plate '+p)
   const src=fs.readFileSync(dest)
   if(!src.length||src.toString('utf8',8,12)!=='WEBP')throw Error('Damaged gallery plate '+p)
   proxies.set(p,dest)
   size+=src.length
 }
 console.log(proxies.size,'compact plates',Math.round(size/104857.6)/10,'MiB')
}
const packets=new Set(meta.details.map(d=>'data/zones/'+d.packet+'.bin'))
for(const n of [...display,...init,...misc,...packets,...textures])if(!data.includes(n))throw Error('Missing '+n)
const views=new Set(stops.map(t=>'data/views/'+t.id+'.webp'))
const round=new Set(spheres.map(globePath))
const spoken=new Set(narrated.map(t=>'data/voice/'+t.id+'.mp3'))
const fonts=['data/display.woff2','data/sans.woff2']
const ui=['index.html','tour.css','pages.css','viewer.js']
for(const p of [...views,...round,...spoken,...fonts,...ui]){
 if(!fs.existsSync(path.join(root,p)))throw Error('Missing '+p)
}
function weight(p){
 if(p.startsWith('data/views/')&&!views.has(p)||p.startsWith('data/voice/')&&!spoken.has(p))return Infinity
 if(display.has(p))return 0
 if(p==='data/postcards.webp')return .5
 if(p==='data/views/courtyard.webp'||p==='data/voice/courtyard.mp3')return 1
 if(init.has(p))return 2
 if(p.startsWith('data/views/')||p.startsWith('data/voice/'))return 3
 if(p.startsWith('data/plans/')||misc.has(p))return 4
 if(thumbs.has(p))return 5
 if(round.has(p))return 6.5
 if(packets.has(p))return 6
 if(textures.has(p))return 7
 if(supports.has(p))return 8
 return Infinity
}
const priority=data.filter(p=>Number.isFinite(weight(p))).sort((a,b)=>weight(a)-weight(b))
// A packaging check can examine the site manifest before creating a
// large HTML document. Return only relative paths, without file bytes.
if(process.argv[2]==='--list'){
 process.stdout.write(JSON.stringify([...priority,...fonts,...ui]))
 process.exitCode=0
}else{
// Both editions share the same allowlist, including any photo used as
// a projected surface. Exclude construction artefacts and test harnesses.
if(process.argv[3]){
 const folder=process.argv[3]
 fs.mkdirSync(folder)
 let count=0
 for(const key of [...priority,...fonts,...ui]){
   const target=path.join(folder,key)
   fs.mkdirSync(path.dirname(target),{recursive:true})
   fs.copyFileSync(filename(key),target,fs.constants.COPYFILE_FICLONE)
   count+=fs.statSync(target).size
 }
 console.log(folder,priority.length+fonts.length+ui.length,'files',Math.round(count/104857.6)/10,'MiB')
}
const index=new Map()
for(const k of priority){
 const t=types[path.extname(k)]
 if(!t)throw Error('Unknown extension '+k)
 const hash=createHash('sha256').update(read(k)).digest('hex')+t
 if(!index.has(hash))index.set(hash,[[],t])
 index.get(hash)[0].push(k)
}
const css=[text('tour.css'),text('pages.css')].join('\n').replaceAll(/url\('(.+?\.woff2)'\)/g,(_,url)=>'url("'+file(url)+'")')
const js=text('viewer.js').replaceAll(/<\/script/gi,'<\\/script')
const parts=text('index.html').replace(/<link rel="preload" as="image"[^>]+>\s*/g,'').replace(/<link rel="stylesheet" href="tour.css">[\s\S]*?<link rel="stylesheet" href="pages.css">/,()=>'<style>'+css+'</style>').split('<script src="viewer.js"></script>')
if(parts.length!==2)throw Error('Missing document marker')
const dest=process.argv[2]||'holy-sepulchre.html',temp=dest+'.part'
const stream=fs.openSync(temp,'w'),write=s=>fs.writeFileSync(stream,s)
write(parts[0])
write('<script>window.book=('+archive.toString()+')('+JSON.stringify([...index.values()])+');document.currentScript.remove()</script>\n')
let n=0
for(const [[key]] of index.values()){
  if(n===display.size)write('<script>'+js+'</script>\n')
  let buf=read(key),block=3*192*1024
  for(let i=0;i<buf.length;i+=block){
    let end=i+block>=buf.length
    write('<script type="application/octet-stream">'+buf.toString('base64',i,i+block)+'</script><script>book.add('+n+(end?'':',false')+')</script>\n')
  }
  n++
}
write(parts[1])
fs.closeSync(stream)
fs.renameSync(temp,dest)
console.log(dest,n,'payloads for',priority.length,'resources',Math.round(fs.statSync(dest).size/104857.6)/10,'MiB')

}

