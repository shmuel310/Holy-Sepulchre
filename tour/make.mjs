import * as fs from 'node:fs'
import {cues} from './src/cues.mjs'
import {stops,byId,tours,narrated} from './src/stops.mjs'
import {build} from 'esbuild'
const out=process.env.BUILD_DIR||'dist'
const durations=JSON.parse(fs.readFileSync('src/durations.json'))
const complete=tours.find(t=>t.id==='complete').stops
if(complete.length!==narrated.length||narrated.some(s=>!complete.includes(s.id)))throw Error('Complete route and guide recordings disagree')
if(new Set(stops.map(s=>s.id)).size!==stops.length)throw Error('Stop IDs must be unique')
for(const {id,stops:places,cover} of tours){
 if(!byId[cover]||new Set(places).size!==places.length)throw Error('Unknown cover or duplicate stop in '+id)
 for(const k of places){
 const line=cues[k]
 if(!line||line[0].time!==0||line.some((c,i)=>!c.line||c.time>=durations[k]||i&&line[i-1].time>=c.time))throw Error('Check captions at '+k)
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
fs.copyFileSync('src/pages.css',out+'/pages.css')
fs.copyFileSync('src/index.html',out+'/index.html')
await build({entryPoints:['src/main.js'],outfile:out+'/viewer.js',bundle:true,format:'iife',minify:true,target:'es2020'})
