import * as fs from 'node:fs'
import {readingTimes as chamberTimes} from './src/insideGuide.mjs'
import {arcadeTimes} from './src/ringGuide.mjs'
import {descentTimes} from './src/descentGuide.mjs'
import {doorNote} from './src/timber.mjs'
const readingTimes={[doorNote.id]:doorNote.length,...chamberTimes,...arcadeTimes,...descentTimes}
import {cues} from './src/cues.mjs'
import {stops,byId,tours,narrated} from './src/stops.mjs'
import {build} from 'esbuild'
const out=process.env.BUILD_DIR||'dist'
const durations=JSON.parse(fs.readFileSync('src/durations.json'))
for(const [key,p] of Object.entries(JSON.parse(fs.readFileSync('src/photos.json','utf8')))){
 if(!p.asset&&!p.terms)continue
 for(const path of ['assets/'+(p.asset||'photos/'+key)+'.webp','assets/thumb/'+key+'.webp']){
  if(!fs.existsSync(path))throw Error('Missing '+path+' · check the photo register and run node bake/thumbs.mjs')
 }
}
const complete=tours.find(t=>t.id==='complete').stops
if(complete.length!==narrated.length||narrated.some(s=>!complete.includes(s.id)))throw Error('Complete route and guide recordings disagree')
if(new Set(stops.map(s=>s.id)).size!==stops.length)throw Error('Stop IDs must be unique')
for(const {id,stops:places,cover,readings} of tours){
 if(!byId[cover]||new Set(places).size!==places.length)throw Error('Unknown cover or duplicate stop in '+id)
 for(const k of places){
 const line=cues[k],reading=byId[k]?.reading
 if(reading&&(!readingTimes[k]||!readings))throw Error('Route does not support reading stop '+k)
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
if(!process.env.SKIP_ASSETS)fs.cpSync('assets',out+'/data',{recursive:true})
fs.copyFileSync('src/tour.css',out+'/tour.css')
fs.writeFileSync(out+'/pages.css',['pages','sphere'].map(key=>fs.readFileSync('src/'+key+'.css','utf8')).join('\n'))
fs.copyFileSync('src/index.html',out+'/index.html')
await build({entryPoints:['src/main.js'],outfile:out+'/viewer.js',bundle:true,format:'iife',minify:true,target:'es2020'})
