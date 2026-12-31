// Exchange the model's canonical cameras, materials and lights with
// the equirectangular renderer. Run in tour/ after model and illumination.
import fs from 'node:fs'
import {exposure,pose} from '../src/studio.js'
import {inPassage} from '../src/passage.mjs'
import {def} from '../src/engine.js'
import {byId,stops} from '../src/stops.mjs'
const scene=JSON.parse(fs.readFileSync('bake/scene.json'))
let tex=[],records=[]
function index(key){
 if(!tex.includes(key))tex.push(key)
 return tex.indexOf(key)
}
for(const g of scene.groups){
 const m=scene.textures[g.m],id=m.texture,key=id==='plain'?'grain':id
 const kind=m.cup?2.94:m.sheet?2.61:m.plant?4:id==='marble'?1:id==='wood'?2:m.art?(m.relief?3.125:m.stone?3.05:3):id==='metal'||id==='bronzed'?2.8:0
 const ps=def[key]
 const bump=m.relief||(ps?ps[3]:.04)*(m.matte??(id==='metal'?.64:id==='plain'?.05:kind===1?.4:1))
 const tile=m.mosaic||[0,0]
 const context=g.part==='context'
 const flags=(m.art?1:0)+(m.clear?2:0)+(m.mosaic?4:0)+(m.opalglass?8:0)+(m.tessera?16:0)+(context?32:0)
 const tr=ps?ps.slice(0,3).map(v=>255/v):[1,1,1]
 const line=[g.i/3,g.ic/3,index(key),index(m.relief?key+'N':kind>=3?'grainN':key+'N'),flags,kind,bump,m.metal||0,m.glow||0,m.variation??1,...tr,...m.rgb,...tile]
 if(line.length!==18||!line.every(Number.isFinite))throw Error(g.m+' invalid')
 records.push(line.join(' '))
}
const cameras=stops.map(s=>{
 let v=pose(s.pos,s.look,s.fov)
 const walk=!s.type&&!(s.pos[0]>54&&s.pos[1]>3.5&&!inPassage(...s.pos))
 return [s.id,...s.pos,...s.look,s.fov,exposure(v,+walk),+walk].join(' ')
})
for(let name of tex)if(!fs.existsSync('assets/'+name+'.webp'))throw Error('Missing '+name)
const glows=scene.glows.map(([, ...g])=>g.join(' '))
let groups=[tex,records,glows,cameras]
const text=groups.map(g=>g.length+'\n'+g.join('\n')+'\n').join('')
fs.writeFileSync('bake/spherical.dat',text)
console.log('Spherical renderer, maps, surfaces, lights and viewpoints',groups.map(g=>g.length))
