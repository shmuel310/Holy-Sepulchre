// Export the same cameras and credit register as the interactive visit.
// Run from tour. No network access is needed. See bake/transfer.py.
import {mkdirSync,writeFileSync,readFileSync,copyFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {staticCredits} from '../src/staticCredits.mjs'
import {build} from 'esbuild'
import {PerspectiveCamera} from 'three'
import {def} from '../src/engine.js'
import {opening,stopView,pose,setCamera,exposure,guidedPath,paths,flights} from '../src/studio.js'
import {stops,narrated,tours,readingTimes} from '../src/stops.mjs'
import {cues} from '../src/cues.mjs'
const root=process.argv[2]||'bake/export'
mkdirSync(root,{recursive:true})
const write=(name,s)=>writeFileSync(join(root,name),s)
const json=(name,value)=>write(name,JSON.stringify(value,null,1)+'\n')
globalThis.innerWidth=1440;globalThis.innerHeight=900
const camera=new PerspectiveCamera()
function describe(v,walk){
 setCamera(camera,v)
 return {eye:v.eye.toArray(),look:v.focus.toArray(),fovY:v.fov,quaternion:camera.quaternion.toArray(),exposure:exposure(v,walk)}
}
const durations={...JSON.parse(readFileSync('src/durations.json','utf8')),...readingTimes}
const poses=stops.map((s,i)=>({
 id:s.id,name:s.title,location:s.side,index:i+1,mode:s.type?'orbit':'walk',
 ...describe(stopView(s.id,1.67),!s.type),
 ...(s.type?{}:{seated:describe(stopView(s.id,1.22),true)}),
 summary:s.summary,text:s.text,spoken:cues[s.id]?.map(x=>x.line).join(' '),seconds:durations[s.id]||0,
 reading:!!s.reading,photo:s.photo,compare:s.compare,
 source:s.ref,more:s.more,links:s.nearby,narration:narrated.some(r=>r.id===s.id),captions:cues[s.id]
}))
const first={id:'overview',name:'Jerusalem',index:0,mode:'orbit',...describe(pose(opening.pos,opening.look,opening.fov),false)}
function sampleTrack(a,b,h){
 const path=guidedPath(a,b,stopView(a,h),stopView(b,h),h)
 const steps=Math.max(2,Math.ceil(path.ms/1000*12))
 let samples=[],prev
 for(let j=0;j<=steps;j++){
  const t=j/steps,v=path.at(t)
  setCamera(camera,v)
  let q=camera.quaternion.toArray()
  if(prev&&q.reduce((w,x,i)=>w+x*prev[i],0)<0)q=q.map(x=>-x)
  prev=q
  samples.push([t*path.ms/1000,...v.eye.toArray(),...q,v.fov].map(x=>+x.toFixed(7)))
 }
 return {seconds:path.ms/1000,samples}
}
const tracks=[...paths,...flights].map(([a,b])=>{
 const flight=flights.find(e=>e[0]===a&&e[1]===b)
 return {from:a,to:b,kind:flight?'aerial':'walk',...sampleTrack(a,b,1.67),...(!flight||flight[4]?{seated:sampleTrack(a,b,1.22)}:{})}
})
const asset=name=>join(existsSync(join('assets',name))?'assets':'dist/data',name)
for(const view of poses)if(view.narration){
 const file='voice/'+view.id+'.mp3'
 mkdirSync(join(root,'voice'),{recursive:true})
 copyFileSync(asset(file),join(root,file))
 view.audio=file
}
json('visits.json',{name:'Church of the Holy Sepulchre',edition:5,metres:true,origin:'Rotunda centre on main pavement',axis:'X along the church towards the sanctuary, Y up, Z towards the entrance court',quaternion:'x y z w, camera faces -Z, local up +Y',fov:'vertical degrees at 16:10',opening:first,views:poses,tours})
json('paths.json',{units:'seconds, metres, degrees',columns:'time x y z qx qy qz qw fovY',sampleRate:'12 or more samples per second, including endpoints',tracks})
json('pigments.json',def)
const lib=await build({entryPoints:['src/library.js'],bundle:true,format:'esm',platform:'node',write:false,logLevel:'silent'})
globalThis.window={}
const {credits,references,register}=await import('data:text/javascript;base64,'+Buffer.from(lib.outputFiles[0].contents).toString('base64'))
json('references.json',{references,register})
for(const key of ['photos','licenses','maps','carvings','helena-metrics','helena-fourth','helena-traces','accuracy','drawings'])copyFileSync('src/'+key+'.json',join(root,key+'.json'))
copyFileSync(asset('quarter.json'),join(root,'quarter.json'))
for(const family of ['sans','display'])copyFileSync(asset(family+'.woff2'),join(root,family+'.woff2'))
const content=staticCredits(credits(),{
 database:'<a href="quarter.json">Download the footprint data</a>',
 licenses:'<a href="licenses.json">Read the licence texts</a>'
})
write('CREDITS.html',`<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sources · Holy Sepulchre</title>
<style>body{background:#f7f4ed;color:#302821;margin:0;font:16px/1.6 system-ui}main{max-width:52rem;margin:auto;padding:4rem 6%}h1,h2,h3{font:normal clamp(26px,4vw,39px)/1.07 Georgia,serif;margin:1.7em 0 .55em}h1{font-size:clamp(38px,6vw,60px);margin:0 0 .6em}a{color:#864322;text-underline-offset:.18em}small{display:block}p{overflow-wrap:anywhere}svg{width:1em}img{max-width:100%}article{padding:1rem 0;border-bottom:1px solid #bda988}article b{display:block}button{display:none}section>div{margin:.65em 0}details{margin-top:2rem}summary{cursor:pointer}</style>
<main><h1>Church of the Holy Sepulchre</h1><p>Jerusalem · Fifth edition · Sources and acknowledgements</p>
<p>The model combines dates and phases. Its distances are estimates in a local frame. Keep these credits and source links with the model. Photographs and other materials retain the terms listed for them.</p>
<p>The English voice recordings supplied in the voice folder use synthesised narration. The timed readings have captions only. Each track is identified by its stop in visits.json.</p>
<p>This is the credit register of the full tour. It includes gallery images and comparison sources which do not appear directly on the 3D mesh. The embedded colour maps use the same adaptations. The source links below require internet access.</p>\n<p><a href="photos.json">Photographic register</a> · <a href="references.json">Bibliography and coverage</a> · <a href="visits.json">Tour stops</a> · <a href="licenses.json">Software licences</a></p>${content}</main></html>`)
console.log(root,poses.length,'visits',tracks.length,'guided camera links',Object.keys(references).length,'references',register.length,'study notes')
