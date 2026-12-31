// Tie close readings to existing artwork, a numbered cue and a point
// on the built, unsimplified model. Edit bake/details.txt in 450 x 300
// reference coordinates. Output is independent of device and window size.
import {readFileSync,writeFileSync,openSync,closeSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {PerspectiveCamera,Vector3} from 'three'
import {cues} from '../src/cues.mjs'
import {stopView,setCamera,station} from '../src/studio.js'
const read=f=>JSON.parse(readFileSync(f))
const photos=read('src/photos.json')
const groups=read('bake/scene.json').groups
globalThis.innerWidth=450;globalThis.innerHeight=300
const refs=readFileSync('bake/details.txt','utf8').trim().split(/\r?\n/)
const byStop={},entries=[]
let id
for(let row of refs){
 if(!row.trim()||row.startsWith('#'))continue
 if(!row.includes('|')){
  id=row.trim()
  if(!cues[id]||byStop[id])throw Error(id+' is not a unique stop with cues')
  byStop[id]=[]
  continue
 }
 const [config,name,text]=row.split(' | '),[num,X,Y,S,source]=config.split(' ')
 const line=Number(num)-1,x=+X,y=+Y,scale=+S
 if(!cues[id][line]||!name||!text||byStop[id].some(t=>t.line===line)||!(x>0&&x<450&&y>0&&y<300&&scale>=1))throw Error(row)
 if(!photos[source]&&!['@survey','@timber-door','@carvings','@lowdoor','@arcade','@stone-crosses','@helena','@excavation','@ship'].includes(source))throw Error('No source '+source)
 const entry={line,x,y,scale,source,name,text}
 byStop[id].push(entry);entries.push({id,entry})
}
for(let k of Object.keys(cues))if(!byStop[k]?.length)throw Error('No references at '+k)
const camera=new PerspectiveCamera()
const pixel=(x,y)=>new Vector3(x/225-1,1-y/150,.9).unproject(camera)
const rays=[],requests=[]
// First-hit materials for narrow features. Snap only within a small
// radius of the hand-selected target. The neighbours may be metres away.
const prefer={
 'saint-john#2':'chBrushed|chCarving|chDeepGilt|wellSilver|chBronze',
 'forty-martyrs#1':'towerMilk',
 'forty-caskets#1':'chBrushed|chDark',
 'forty-caskets#2':'mantleForty',
 'tower-stair#1':'jamesHewn','tower-stair#2':'towerBore|jamesHewn',
 'well#3':'wellLip',
 'john-vault#1':'chIron','john-vault#3':'chRail|chSheet',
 'james-door#2':'jamesBed|baptCurb',
 'james-pulpit#3':'jamesWire',
 'bell#2':'twrBand','bell#3':'twrBeam|twrAsh',
 'tower-flag#1':'brass','tower-flag#3':'roofGold',
 'lead-seams#1':'roll','lead-seams#2':'roll','lead-seams#3':'leadSheet',
 'vent-ring#1':'roll|lanternVent','vent-ring#2':'seam|lanternEdge',
 'bell-loft#3':'twrHook','bell-loft#2':'twrHook|twrFlange|bolt',
 'west-bells#1':'twrGrey|bellLip','west-bells#3':'twrFlange|twrBeam',
 'east-crown#1':'roofGold|crossEdge|crossFace|gilt',
 'michael-vault#1':'angelNickel|angelBronze|angelMirror',
 'michael-vault#3':'angelWear',
 'chapel-stair#1':'angelRib|angelPlaster',
 'carved-chair#3':'angelDay',
 'vartan-altar#3':'varBand','vartan-gate#2':'varIron|varBronze',
 'cellar-stair#2':'varBlack|varWire','masons-marks#2':'varMeleke',
 'ladder#1':'weathered','portals#1':'carvedarch','calvary#1':'plateGlass',
 'saint-helena#2':'chapelWindow','saint-helena#1':'carving|chisel',
 'catholicon#1':'eikonaS','magdalene#2':'latinBianco','helena-dome#3':'chapelWindow',
 'pipe-organ#1':'organLip','pipe-organ#2':'organMetal|fluted','pipe-organ#3':'brMap|brDoor',
 'prison-grille#1':'bondsLip|bondsIron','prison-grille#2':'bondsLip|bondsIron',
 'stone-case#3':'caseEast','chapel-lamps#1':'vigilSilver','chapel-lamps#3':'shrineVents|shrineGrey|shrineSeam|shrineAsh|rail',
 'myrrh-bearers#4':'angelDoor','three-images#2':'tombCrown','above-edicule#3':'honey|peach|travertino',
 'pier-cross#1':'baseCarving','leaf-capital#3':'capitalBell|bellFlutes|acanthus|capitalScroll',
 'three-nails#1':'blackiron','holy-light#1':'iron','bronze-stations#1':'stationsPatina','tomb-lamps#1':'forged|vigilSilver'
}
// Keep nearby rays to identify narrow objects with a different depth
// immediately behind them. Resolve the initial target at the exact mark.
const offsets=[[0,0],[-1.5,0],[1.5,0],[0,-1.5],[0,1.5],[-4,0],[4,0],[0,-4],[0,4],[-6,-6],[6,6],[-6,6],[6,-6]]
for(const {id,entry:e} of entries){
 const u=stopView(id)
 setCamera(camera,u)
 requests.push(rays.length)
 for(const [dx,dy] of offsets){
  const p=pixel(e.x+dx,e.y+dy)
  rays.push([rays.length,...u.eye.toArray(),...p.toArray(),0])
 }
}
function run(list){
 const name='bake/details.cameras'
 writeFileSync(name,list.map(a=>a.join(' ')).join('\n')+'\n')
 const f=openSync(name,'r')
 let output
 try{output=execFileSync('./bake/sight',[],{stdio:[f,'pipe','inherit'],encoding:'utf8',timeout:150000})}
 finally{closeSync(f)}
 return output.trim().split('\n').map(row=>{
 const [n,d,k,x,y,z]=row.split(' ').map(Number)
 const g=k<0?null:groups.find(t=>k*3>=t.i&&k*3<t.i+t.ic)
 return {n,d,k,p:[x,y,z],part:g?g.area+'.'+g.m:'sky'}
})
}
const full=run(rays)
const lower=[]
for(const [j,{id,entry:e}] of entries.entries()){
 const v=stopView(id,1.22)
 const find=prefer[id+'#'+(e.line+1)]
 if(find){
  const a=requests[j],b=offsets.findIndex((_,i)=>find.split('|').includes(full[a+i].part.split('.')[1]))
  if(b>0){
   ;[full[a],full[a+b]]=[full[a+b],full[a]]
   e.x+=offsets[b][0];e.y+=offsets[b][1]
  }
 }
 const hit=full[requests[j]]
 if(hit.k<0)throw Error('Missing surface at '+id+' / '+e.name)
 e.p=hit.p
 lower.push([j,...v.eye.toArray(),...e.p,0])
}
const check=run(lower)
let other=0
for(const [j,{id,entry:e}] of entries.entries()){
 const ref=full[requests[j]],q=check[j],d=new Vector3(...e.p).distanceTo(stopView(id,1.22).eye)
 if(d-q.d>Math.max(.028,.008*d)){e.obscured=true;other++}
 const batch=full.slice(requests[j],requests[j]+offsets.length)
 const same=batch.filter(t=>t.part===ref.part)
 const parts=[...new Set(batch.map(t=>t.part.split('.')[1]||'-'))]
 console.log(id+'#'+(e.line+1),ref.d.toFixed(2),ref.part,same.length,parts.slice(1,6).join(','),e.obscured?'occluded':'')
}
console.log(entries.length+' anchored details in '+Object.keys(byStop).length+' guided stops, '+other+' hidden at the lower camera height.')
writeFileSync('src/details.json',JSON.stringify(byStop,null,1)+'\n')
