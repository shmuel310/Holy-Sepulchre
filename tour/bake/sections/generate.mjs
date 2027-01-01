// Derive horizontal edges directly from the detailed mesh. The 2D plan
// drawing and the measured surface layer deliberately have separate data.
import fs from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {openMesh,firstLevel,fineLevel,ready} from '../../src/mesh.mjs'
import {unpack} from '../../src/ray/choose.js'
import {chapelDatum,shrineWest,colonnettes} from '../../model/measures.mjs'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../../',import.meta.url))
const digest=b=>createHash('sha256').update(b).digest('hex')
const sources={}
function asset(name){
 const bytes=fs.readFileSync(root+'dist/data/'+name+'.bin')
 sources[name]=digest(bytes)
 return bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes
}
const precision=5000
const sections=[120,130].map(cm=>({cm,y:chapelDatum+cm/100,lines:[],shafts:colonnettes.map(()=>[])}))
const spans=Array.from({length:71},(_,i)=>({y:chapelDatum+(960+5*i)/1000,lines:[]}))
await ready
const model=openMesh(asset('stone')),packet=asset('zones/shrine')
let triangles=0,groups=0
for(const e of model.details){
 if(e.packet!=='shrine'||!['chamber','edicule'].includes(e.area)||model.textures[e.m].clear||e.part!=='furnish')continue
 const low=firstLevel(e,model.body)
 const detail=fineLevel(e,packet,low.packed)
 const pos=unpack(e,detail.packed).pos,ix=detail.index
 triangles+=ix.length/3
 groups++
 const sectionList=e.area==='chamber'?[...sections,...spans]:sections
 for(let i=0;i<ix.length;i+=3){
   const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3
   const maxY=Math.max(pos[a+1],pos[b+1],pos[c+1]),minY=Math.min(pos[a+1],pos[b+1],pos[c+1])
   if(maxY<spans[0].y||minY>=spans.at(-1).y)continue
   const atDoor=Math.min(pos[a],pos[b],pos[c])+shrineWest<=.29&&Math.max(pos[a],pos[b],pos[c])+shrineWest>=-1.13
   for(const cut of sectionList){
     if(!cut.cm&&!atDoor)break
     const y=cut.y
     if(y<=minY||y>maxY)continue
     // Include an exact endpoint on the upper side only.
     const sa=pos[a+1]>=y,sb=pos[b+1]>=y,sc=pos[c+1]>=y
     const cross=(u,v)=>{
       const s=(y-pos[u+1])/(pos[v+1]-pos[u+1])
       return [pos[u]+s*(pos[v]-pos[u])+shrineWest,pos[u+2]+s*(pos[v+2]-pos[u+2])]
     }
     const p=sa!==sb?cross(a,b):cross(c,a),q=sb!==sc?cross(b,c):cross(c,a)
     if(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-8)continue
     cut.lines.push([...p,...q])
     if(cut.cm&&e.m==='shrinePearl'){
       const j=colonnettes.findIndex(([x,z])=>Math.hypot(p[0]-x,p[1]-z)<.16)
       if(j!==-1)cut.shafts[j].push(p,q)
     }
   }
 }
}
assert.equal(triangles,1958789)
assert.equal(groups,140)
const r=v=>Math.round(v*1e6)/1e6
// Opposite faces are present on all twelve shafts. Bound each section by
// the extrema on both axes, then check every point against the fitted ring.
function centre(points){
 assert.equal(points.length,96)
 const [x,z]=[0,1].map(i=>{
   const values=points.map(p=>p[i])
   return (Math.min(...values)+Math.max(...values))/2
 })
 const radii=points.map(([u,v])=>Math.hypot(u-x,v-z))
 assert.ok(Math.min(...radii)>.052&&Math.max(...radii)<.062)
 assert.ok(Math.max(...radii)-Math.min(...radii)<.001)
 return [r(x),r(z)]
}
function chord(lines,x,z0,z1){
 const all=[]
 for(const [a,b,c,d] of lines){
   if((a<x)===(c<x))continue
   const z=b+(d-b)*(x-a)/(c-a)
   if(z0<z&&z<z1)all.push(z)
 }
 const left=all.filter(z=>z<0),right=all.filter(z=>z>0)
 if(!left.length||!right.length)return null
 return [[x,r(Math.max(...left))],[x,r(Math.min(...right))]]
}
// Project each intersected segment onto Z after clipping to a fixed depth.
// The longest uninterrupted interval is a straight line of sight along X.
// Measure the carved lip separately from the complete length of the tube.
function gap(lines,x0,x1){
 const intervals=[]
 for(const [a,b,c,d] of lines){
   if(Math.min(a,c)>x1||Math.max(a,c)<x0)continue
   const at=u=>b+(d-b)*Math.max(0,Math.min(1,(u-a)/(c-a)))
   const p=a===c?b:at(x0),q=a===c?d:at(x1)
   intervals.push([Math.min(p,q),Math.max(p,q)])
 }
 let last=-.32,result=null
 for(const [u,v] of intervals.sort((p,q)=>p[0]-q[0]).concat([[.396,.396]])){
   if(u>.396)break
   if(u-last>.0005&&(!result||u-last>result[1]-result[0]))result=[r(last),r(u)]
   last=Math.max(last,v)
 }
 return result
}
const aperture=lines=>({lip:gap(lines,-.07,.28),through:gap(lines,-1.12,.28)})
const profile=spans.map(({y,lines})=>({mm:Math.round((y-chapelDatum)*1000),...aperture(lines)}))
const chunks=[],cuts=sections.map(({cm,y,lines,shafts})=>{
 assert.equal(lines.length,cm===120?10231:10787)
 const ends=lines.flatMap(v=>v.map(x=>Math.round(x*precision)))
 assert.ok(ends.every(v=>Math.abs(v)<=32767))
 const data=Buffer.alloc(ends.length*2)
 for(let i=0;i<ends.length;i++)data.writeInt16LE(ends[i],i*2)
 chunks.push(data)
 const {lip,through}=aperture(lines)
 const ref=profile.find(v=>v.mm===cm*10)
 assert.deepEqual({lip,through},{lip:ref.lip,through:ref.through})
 const middle=cm===120?chord(lines,-.4,-.49,.51):null
 assert.ok(cm===120?lip&&through&&middle:!lip&&!through&&!middle)
 return {cm,y:r(y),lines:lines.length,axes:shafts.map(centre),lip,through,middle,
   chapel:chord(lines,1.39,-2,2),tomb:chord(lines,-2,-1.5,1.5)}
})
// Optional unrounded lines for the independent doorway cutaway overlay.
// Keep the two published plans and their compact SEC1 payload unchanged.
const output=process.argv.indexOf('--doorway')
if(output>=0){
 const file=process.argv[output+1]
 if(!file||!file.endsWith('.raw'))throw Error('Specify a .raw path after --doorway')
 const bytes=[]
 for(const {lines}of spans){
   const filtered=lines.filter(([a,b,c,d])=>Math.max(a,c)>=-1.12&&Math.min(a,c)<=.34&&Math.min(b,d)<=.81&&Math.max(b,d)>=-.73)
   const n=Buffer.alloc(4)
   n.writeUInt32LE(filtered.length)
   bytes.push(n,Buffer.from(Float64Array.from(filtered.flat()).buffer))
 }
 fs.writeFileSync(file,Buffer.concat(bytes))
}
const header={version:1,precision,triangles,groups,cuts,profile}
const info=Buffer.from(JSON.stringify(header))
const size=Buffer.alloc(4)
size.writeUInt32LE(info.length)
const packed=Buffer.concat([Buffer.from('SEC1'),gzipSync(Buffer.concat([size,info,...chunks]),{level:9})])
const receipt={sources,bytes:packed.length,sha256:digest(packed),...header}
const manifest=JSON.stringify(receipt,null,1)+'\n'
const path=root+'dist/data/slices.bin',meta=root+'bake/sections/catalogue.json'
if(process.argv.includes('--check')){
 assert.deepEqual(fs.readFileSync(path),packed)
 assert.equal(fs.readFileSync(meta,'utf8'),manifest)
}else{
 fs.writeFileSync(path,packed)
 fs.writeFileSync(meta,manifest)
}
console.log('Edicule chapel and exterior',triangles,'faces,',groups,'groups,',packed.length,'bytes')
for(const {cm,lines,lip,through,middle,chapel,tomb} of cuts)console.log(cm,lines,JSON.stringify({lip,through,middle,chapel,tomb}))
