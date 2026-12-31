// Check the nine matched lenses, the material register and sample coverage.
// Run from tour with npm dependencies installed. No browser or GPU required.
import assert from 'node:assert/strict'
import {schedule} from '../src/ray/bands.mjs'
import {selectBatches} from '../src/ray/batches.js'
import {choose,frameCamera,nearby} from '../src/ray/choose.js'
import {byId,stops} from '../src/stops.mjs'
import {visibility,def} from '../src/engine.js'
import {frameIntro,exposure,setCamera,stopView,sectionView,cuts} from '../src/studio.js'
import {PerspectiveCamera} from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
globalThis.innerWidth=1536
globalThis.innerHeight=960
const cam=new PerspectiveCamera()
const s={}
for(let id of ['intro',...stops.map(s=>s.id),...Object.keys(cuts).map(k=>'cutaway-'+k),'cutaway-lengthwise']){
 let key=id.startsWith('cutaway-')&&id.slice(8),long=key==='lengthwise'
 if(long)key='edicule'
 const v=key?sectionView(key,long):id==='intro'?frameIntro():stopView(id)
 setCamera(cam,v)
 const onlyShrine=key==='edicule'
 const walk=id!=='intro'&&!key&&byId[id].type!=='orbit'
 const cut=key?long?50:cuts[key].cut:200
 const region=visibility(v.eye,walk,!!key)
 const flags={walk,cut,region,ev:exposure(v,walk,cut),context:true,onlyShrine,crossCut:long?.25:200}
 s[id]={id,eye:v.eye.toArray(),quat:cam.quaternion.toArray(),fov:cam.fov,near:walk?.045:.086,...flags}
}
for(const [id,m,title,note,key] of JSON.parse(readFileSync('src/proofs.json'))){
 const {id:_,...active}=s[id]
 for(const [k,value] of Object.entries(active)){
    const values=Array.isArray(value)?value:[value]
    const expected=Array.isArray(key[k])?key[k]:[key[k]]
    assert.equal(values.length,expected.length,id+' '+k)
    for(let i=0;i<values.length;i++){
      const a=expected[i],b=values[i]
      assert.ok(a===b||typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<1e-11,id+' '+k+' '+a+' '+b)
    }
 }
}
assert.deepEqual(JSON.parse(readFileSync('src/ray/palette.json')),JSON.parse(JSON.stringify(def)))
for(const [width,height]of [[3840,2160],[2160,3840],[3840,2880],[2880,3840],[1371,685],[2027,1046],[172,83],[73,182],[2610,2610]]){
 for(const cap of [2460000,2250000,Math.ceil(width*height/4),width*16]){
   const bands=schedule(width,height,cap)
   assert.equal(bands.at(-1).bottom,height)
   let next=0
   for(const {top,bottom,start,end} of bands){
      assert.equal(top,next)
      assert.ok(top<bottom)
      assert.ok(start>=0&&start<=Math.max(0,top-2))
      assert.ok(end<=height&&end>=Math.min(bottom+2,height))
      assert.ok((end-start)*width<=cap)
      next=bottom
   }
 }
}
console.log('The comparison poses, material palette and overlap bounds agree.')
if(process.argv.length<3)process.exit(0)
const data=gunzipSync(readFileSync('dist/data/stone.bin'))
const mem=new Map()
async function asset(key){
 if(!mem.has(key))mem.set(key,gunzipSync(readFileSync('dist/'+key)))
 return mem.get(key)
}
const more=+process.env.DETAIL||0,select=process.env.CPU==='1'?selectBatches:choose
const cap=Number(process.env.CAP||110000)
let count=0,lost=0
for(const id of process.argv[2]==='all'?Object.keys(s):process.argv.slice(2)){
 const spec=s[id],c=frameCamera(spec,innerWidth/innerHeight),start=performance.now()
 const {selected,total,inputs,faces,shown,seen,width,height}=await select(data,c,spec,cap,more?((...args)=>nearby(...args,asset,{extra:more})):null)
 assert.ok(seen>0&&shown<=seen&&faces<=cap,'Empty or invalid camera '+id)
 count++;lost+=seen-shown
 console.log([id,spec.region,inputs,total,faces,seen-shown,(seen/(width*height)).toFixed(5),selected.length,
  new Set(selected.map(e=>e.mat.chart||e.mat.texture)).size,Math.round(performance.now()-start),selected.filter(e=>e.detail).length,...selected.sort((a,b)=>b.weight-a.weight).slice(0,3).map(e=>e.entry.m)].join(' '))
}
console.log(count,'cameras checked,',lost,'visible samples omitted')
assert.equal(lost,0)
