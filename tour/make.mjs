import * as fs from 'node:fs'
import {resolve} from 'node:path'
import {spheres} from './src/sphereStops.mjs'
import {cues} from './src/cues.mjs'
import {stops,byId,tours,narrated,readingTimes} from './src/stops.mjs'
import {build} from 'esbuild'
const out=process.env.BUILD_DIR||'dist'
const durations=JSON.parse(fs.readFileSync('src/durations.json'))
for(const [key,p] of Object.entries(JSON.parse(fs.readFileSync('src/photos.json','utf8')))){
 if(!p.asset&&!p.terms)continue
 for(const path of ['assets/'+(p.asset||'photos/'+key)+'.webp','assets/thumb/'+key+'.webp']){
  if(!fs.existsSync(path))throw Error('Missing '+path+' · check the photo register and run node bake/thumbs.mjs')
 }
}
const tourKeys=new Set(spheres)
if(tourKeys.size!==spheres.length||spheres.some(id=>!byId[id]))throw Error('Unknown or duplicate panorama')
for(const {id} of stops)if(!tourKeys.has(id))throw Error('Missing panorama camera for '+id)
const complete=tours.find(t=>t.id==='complete').stops
if(complete.length!==narrated.length||narrated.some(s=>!complete.includes(s.id)))throw Error('Complete route and guide recordings disagree')
if(new Set(stops.map(s=>s.id)).size!==stops.length)throw Error('Stop IDs must be unique')
const routed=new Set(tours.flatMap(t=>t.stops))
const details=JSON.parse(fs.readFileSync('src/details.json'))
if(new Set(tours.map(t=>t.id)).size!==tours.length)throw Error('Tour IDs must be unique')
for(const {id,fieldGuide} of stops){
 if(!routed.has(id)||!details[id]?.length)throw Error('Missing guided visit or close-up at '+id)
 if(fieldGuide&&cues[id]?.some((_,i)=>!details[id].some(d=>d.line===i)))throw Error('Missing field detail at '+id)
}
for(const {id,stops:places,cover,readings,textOnly} of tours){
 if(Boolean(textOnly)!==places.every(k=>byId[k]?.reading))throw Error('Check tour audio label for '+id)
 if(!byId[cover]||new Set(places).size!==places.length)throw Error('Unknown cover or duplicate stop in '+id)
 for(const k of places){
 const line=cues[k],reading=byId[k]?.reading
 if(reading&&(!(readingTimes[k]>0)||!readings))throw Error('Route does not support reading stop '+k)
 if(!line||line[0].time!==0||line.some((c,i)=>!c.line||c.time>=(reading?readingTimes[k]:durations[k])||i&&line[i-1].time>=c.time))throw Error('Check captions at '+k)
 if(reading)continue
 if(!byId[k]||!cues[k]?.length||!durations[k]||!fs.existsSync('assets/voice/'+k+'.mp3'))throw Error('No narration in '+id+' for '+k)
 }
}
for(const {id,nearby} of stops)for(const k of nearby||[])if(!byId[k])throw Error(id+' references an unknown place '+k)
const notices={
 'Three.js':'three/LICENSE','meshoptimizer':'meshoptimizer/LICENSE.md',
 'DM Sans':'@fontsource-variable/dm-sans/LICENSE','Libre Caslon Display':'@fontsource/libre-caslon-display/LICENSE'
}
fs.writeFileSync('src/licenses.json',JSON.stringify(Object.fromEntries(Object.entries(notices).map(([k,p])=>[k,fs.readFileSync('node_modules/'+p,'utf8')])),null,1))
fs.mkdirSync(out+'/data',{recursive:true})
// Do not copy over an earlier snapshot through a shared inode. If the
// candidate is already the same file there is no work to do. Detach all
// other linked outputs before changing them, including on a local rebuild.
function copyAsset(src,dest){
 const old=fs.statSync(dest,{throwIfNoEntry:false})
 if(!old?.isFile()||old.nlink<2)return true
 const next=fs.statSync(src)
 if(old.dev===next.dev&&old.ino===next.ino)return false
 const tmp=dest+'.building-'+process.pid
 fs.copyFileSync(src,tmp,fs.constants.COPYFILE_EXCL)
 fs.renameSync(tmp,dest)
 return false
}
if(!process.env.SKIP_ASSETS)fs.cpSync('assets',out+'/data',{recursive:true,filter:copyAsset})
// Camera studies are published with the viewer. They also belong in a
// separate BUILD_DIR when the large 5.1 collection is supplied separately.
if(resolve(out)!==resolve('dist')){
 fs.mkdirSync(out+'/atlas',{recursive:true})
 for(const [study,total] of [['portico',5],['eastface',2]])for(let i=0;i<total;i++){
   const path='atlas/b_'+study+i+'.bin'
   fs.copyFileSync('dist/'+path,out+'/'+path)
 }
 for(const path of ['landmarks.bin','sight','slices.bin','doorway','helena-reader.bin','portals','elevation']){
   fs.cpSync('dist/data/'+path,out+'/data/'+path,{recursive:true,filter:copyAsset})
 }
}
fs.copyFileSync('src/tour.css',out+'/tour.css')
fs.writeFileSync(out+'/pages.css',['pages','sphere','chapelStudy','roomViewer','lighting','comparison','landmarks','sectionStudy','doorway/doorway','surveyRoom/room','portals/portals','elevation/metal','elevation/east'].map(key=>fs.readFileSync('src/'+key+'.css','utf8')).join('\n').trimEnd()+'\n')
const entry=fs.readFileSync('src/index.html','utf8')
const keys=stops.map(s=>s.id)
if(!keys.every(k=>/^[a-z0-9-]+$/.test(k)))throw Error('Use a simple stop id for the initial frame')
fs.writeFileSync(out+'/index.html',entry.replace('/* arrival-views */[]',JSON.stringify(keys)))
// Optional path renderer. Use its own release of Three.js. The browser
// only fetches these bytes after the visitor chooses Render with ThreeRT.
import {gzipSync} from 'node:zlib'
if(!process.env.SKIP_TRACE){
 const result=await build({entryPoints:['src/ray/render.js'],bundle:true,write:false,format:'iife',minify:true,platform:'browser',target:'es2022',loader:{'.wgsl':'text'},alias:{three:'three-rt'},define:{'import.meta.url':'self.location.href'}})
 const publish=(name,data)=>{
   const file=out+'/data/rt/'+name
   fs.mkdirSync(out+'/data/rt',{recursive:true})
   fs.writeFileSync(file+'.new',data)
   fs.renameSync(file+'.new',file)
 }
 publish('worker.bin',gzipSync(result.outputFiles[0].contents,{level:9}))
 const cpu=await build({entryPoints:['src/ray/processor.js'],bundle:true,write:false,format:'iife',minify:true,platform:'browser',target:'es2022',loader:{'.wgsl':'text'},alias:{three:'three-rt'},define:{'import.meta.url':'self.location.href'}})
 publish('processor.bin',gzipSync(cpu.outputFiles[0].contents,{level:9}))
 const sheet=await build({entryPoints:['src/ray/print.js'],bundle:true,write:false,format:'iife',minify:true,platform:'browser',target:'es2022',loader:{'.wgsl':'text'},alias:{three:'three-rt'},define:{'import.meta.url':'self.location.href'}})
 publish('print.bin',gzipSync(sheet.outputFiles[0].contents,{level:9}))
 const module=fs.readFileSync(fs.existsSync('assets/rt/studio.bin')?'assets/rt/studio.bin':'dist/data/rt/studio.bin')
 if(module.readUInt32LE(0)!==0x6d736100)throw Error('Invalid CPU print renderer')
 publish('studio.bin',module)
 const {publishReflection}=await import('./rt/reflected/build.mjs')
 await publishReflection(out)
 const {publishArchitecture}=await import('./rt/fidelity/build.mjs')
 await publishArchitecture(out)
 publish('notices.json',JSON.stringify({project:'ThreeRT',text:fs.readFileSync('rt/THIRD-PARTY-RT.txt','utf8')}))
}

await build({entryPoints:['src/main.js'],outfile:out+'/viewer.js',bundle:true,format:'iife',minify:true,target:'es2020'})
