// Export a self-contained smaller HTML viewer for phones. Keep explicit
// photo and model attributions, the transformed footprint database,
// the recorded guide and the 360-degree images. Exclude 3D geometry.
import fs from 'node:fs'
import {dirname,join} from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {build} from 'esbuild'
import {spheres,globePath} from '../src/sphereStops.mjs'
import {byId,stops} from '../src/stops.mjs'
import {archive} from './inline.mjs'

const output=process.argv[2],cache=process.argv[3]
if(!cache||!output)throw Error('Run node bake/pocket.mjs file.html cache')
const root=process.env.BUILD_DIR||'dist',edge=+(process.env.LONG_EDGE||3328),quality=+(process.env.Q||83)
const data=p=>join(root,p)
const audio=JSON.parse(fs.readFileSync('src/durations.json'))
if((edge%2)||!(edge>=1536&&edge<=5120&&quality>=40&&quality<=100))throw Error('Panorama size or quality')
fs.mkdirSync(cache,{recursive:true})
const entries=[]
const all=spheres.map(globePath)
if(new Set(all).size!==all.length||all.length!==stops.length||stops.some(s=>!spheres.includes(s.id)))throw Error('Incomplete panoramic route index')
const paths=new Map()
const files=['data/postcards.webp','data/quarter.json',...spheres.filter(id=>audio[id]).map(id=>'data/voice/'+id+'.mp3'),...all]
for(const id of spheres){
 if(!byId[id])throw Error('Missing station '+id)
 const path=globePath(id),file=data(path)
 if(!fs.existsSync(file)&&process.env.PARTIAL)continue
 const raw=fs.readFileSync(file)
 const hash=createHash('sha256').update(raw).digest('hex').slice(0,16)
 const p=join(cache,id+'-'+edge+'-'+quality+'-'+hash+'.webp')
 if(!fs.existsSync(p)){
   const small=execFileSync('magick',[file,'-filter','Lanczos','-resize',edge+'x'+(edge/2)+'!','-strip','-quality',quality+'','-define','webp:method=5','webp:-'],{maxBuffer:48*1024*1024,env:{...process.env,MAGICK_THREAD_LIMIT:'1'}})
   fs.writeFileSync(p+'.part',small)
   fs.renameSync(p+'.part',p)
   console.log(id,raw.length,small.length)
 }
 paths.set(path,p)
}
if(paths.size!==all.length){
 if(process.env.PARTIAL){console.log('Cached',paths.size,'of',all.length);process.exit(0)}
 throw Error('Missing a panorama')
}
for(const p of files){
 const type=p.endsWith('.mp3')?'audio/mpeg':p.endsWith('.json')?'application/json':'image/webp'
 entries.push([[p],type])
 if(!fs.existsSync(paths.get(p)||data(p)))throw Error('Missing file '+p)
}
const read=p=>fs.readFileSync(paths.get(p)||data(p))
const compiled=await build({entryPoints:['src/pocket.js'],bundle:true,format:'iife',minify:true,target:'es2020',write:false})
const js=compiled.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
const css=[fs.readFileSync('src/tour.css','utf8').split('#scene,.motion,#stage,')[0],fs.readFileSync('src/sphere.css','utf8'),fs.readFileSync('src/pocket.css','utf8')].join('\n').replaceAll(/url\('(.+?\.woff2)'\)/g,(_,p)=>'url("data:font/woff2;base64,'+read(p).toString('base64')+'")')
fs.mkdirSync(dirname(output),{recursive:true})
const stream=fs.openSync(output+'.part','w'),write=s=>fs.writeFileSync(stream,s)
write(`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#191614">
${read('index.html').toString('utf8').match(/<link rel="icon" [^>]*>/)[0]}
<title>Church of the Holy Sepulchre · Sacred Atlas · 360°</title>
<style>${css}</style></head><body>
<main id="modal" data-page="panorama" open aria-label="Church of the Holy Sepulchre"><div class="sheet"></div></main>
<noscript>Enable JavaScript to visit the church.</noscript>
<script>window.book=(${archive.toString()})(${JSON.stringify(entries)});document.currentScript.remove()</script>
<script>${js}</script>\n`)
for(let n=0;n<entries.length;n++){
 const buf=read(entries[n][0][0]),block=3*192*1024
 for(let i=0;i<buf.length;i+=block){
   const end=i+block>=buf.length
   write('<script type="application/octet-stream">'+buf.toString('base64',i,i+block)+'</script><script>book.add('+n+(end?'':',false')+')</script>\n')
 }
}
write('</body></html>')
fs.closeSync(stream)
fs.renameSync(output+'.part',output)
console.log(output,spheres.length,'panoramas',files.length-spheres.length-2,'recordings',entries.length,'files',Math.round(fs.statSync(output).size/104857.6)/10,'MiB')
