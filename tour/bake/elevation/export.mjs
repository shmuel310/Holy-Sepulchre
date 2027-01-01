// A separate editable, textured model. World axes and origin agree
// with the released church GLB. This never rewrites the church model.
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {makeRelief} from '../../src/elevation/relief.mjs'
import {guides,analysis,toChurch,palette,keys} from '../../src/elevation/casting.mjs'
import sources from './sources.json' with {type:'json'}
const require=createRequire(new URL('../../rt/plates/package.json',import.meta.url))
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const picture=sources[guides.key]
const [dest,src]=process.argv.slice(2)
if(!dest||!dest.toLowerCase().endsWith('.glb'))throw Error('Supply a GLB path and optionally a metalwork.webp path')
const file=src||fileURLToPath(new URL('../../dist/data/elevation/metalwork.webp',import.meta.url))
const encoded=readFileSync(file)
assert.equal(createHash('sha256').update(encoded).digest('hex'),guides.sha)
const input=await loadImage(encoded)
assert.deepEqual([input.width,input.height],guides.crop.slice(2))
const sheet=createCanvas(input.width,input.height)
sheet.getContext('2d').drawImage(input,0,0)
const jpg=sheet.toBuffer('image/jpeg',98)
const {positions,indices,groups,faces}=makeRelief()
const data=[],accessors=[],bufferViews=[],nodes=[],meshes=[],materials=[]
let cursor=0
const padding=n=>(4-n%4)%4
function block(bytes,target){
 const b=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const n=bufferViews.length
 bufferViews.push({buffer:0,byteOffset:cursor,byteLength:b.length,target})
 data.push(b,Buffer.alloc(padding(b.length)))
 cursor+=b.length+padding(b.length)
 return n
}
function accessor(values,n,isIndex=false){
 const result={bufferView:block(values,isIndex?34963:34962),componentType:isIndex?5123:5126,
    count:values.length/n,type:isIndex?'SCALAR':'VEC'+n}
 const lo=Array(n).fill(Infinity),hi=lo.map(()=>-Infinity)
 for(let j=0;j<values.length;j++){
   if(values[j]<lo[j%n])lo[j%n]=values[j]
   if(values[j]>hi[j%n])hi[j%n]=values[j]
 }
 assert.ok(lo.every(Number.isFinite)&&hi.every(Number.isFinite))
 const index=accessors.length
 accessors.push({...result,min:lo,max:hi})
 return index
}
const tint=x=>x<.04045?x/12.92:((x+.055)/1.055)**2.4
for(const key of keys){
 const [r,g,b,metallicFactor,roughnessFactor,art,emit]=palette[key]
 const rgb=[r,g,b].map(x=>tint(x/255))
 const baseColorFactor=art?[1,1,1,1]:[...rgb,1]
 materials.push({name:'Edicule · '+key,doubleSided:true,pbrMetallicRoughness:{
   baseColorFactor,metallicFactor,roughnessFactor,baseColorTexture:art?{index:0}:undefined
 },emissiveFactor:emit?rgb.map(x=>Math.min(1,x*emit)):undefined})
}
const scene={name:'East entrance · decorative study',nodes:[]}
const bins=new Map()
for(const {tag,label,material,start,count}of groups){
 if(!bins.has(tag))bins.set(tag,{label,sets:new Map()})
 const {sets}=bins.get(tag)
 if(!sets.has(material))sets.set(material,[])
 sets.get(material).push([start,count])
}
let total=0
for(const [tag,{label,sets}]of [...bins].sort(([a],[b])=>a-b)){
 const primitives=[]
 let pivot=[0,0,0],extra={}
 if(tag<=13){
    const row=analysis.frames[tag-1]
    pivot=toChurch(row.xyz)
    extra={type:'Fitted ellipse',period:'2017–2019',images:row.used,photographers:row.groups,
      exclusion_mm:row.influence,median_image_residual_px:row.median,
      note:'Shared calibrations. Exclusion measures sensitivity to a photographer, not absolute uncertainty.'}
 }else{
    const seed=tag===20?guides.arch[5]:tag===21?guides.pelmet[3]:tag>=51?
      guides.metal[tag-51]:tag>=41?guides.candles[tag-41]:guides.glass[tag-31]
    pivot=toChurch(seed)
    extra={type:'Interpretive metalwork',note:'July 2018 layout. Depth, mounting, materials and ornament are estimates.'}
 }
 for(const [material,ranges]of sets){
    let norm=[],xyz=[],tex=[],tri=[],lookup=new Map()
    const painted=palette[keys[material]][5]>0
    const flush=()=>{
      if(!tri.length)return
      const attributes={POSITION:accessor(new Float32Array(xyz),3),NORMAL:accessor(new Float32Array(norm),3)}
      if(painted)attributes.TEXCOORD_0=accessor(new Float32Array(tex),2)
      primitives.push({attributes,indices:accessor(new Uint16Array(tri),1,true),material})
      total+=tri.length/3
      norm=[];xyz=[];tex=[];tri=[];lookup=new Map()
    }
    for(const [start,count]of ranges)for(let i=start;i<start+count;i++){
      if(i%3===0&&lookup.size>65530)flush()
      const j=indices[i]*8
      if(!lookup.has(j)){
        lookup.set(j,lookup.size)
        const P=toChurch([positions[j],positions[j+1],positions[j+2]])
        xyz.push(P[0]-pivot[0],P[1]-pivot[1],P[2]-pivot[2])
        norm.push(positions[j+5],positions[j+4],-positions[j+3])
        if(painted)tex.push(positions[j+6],positions[j+7])
      }
      tri.push(lookup.get(j))
    }
    flush()
 }
 scene.nodes.push(nodes.length)
 nodes.push({name:label,mesh:meshes.length,translation:pivot,extras:{tag,...extra}})
 meshes.push({name:label,primitives})
}
assert.equal(total,faces)
assert.equal(nodes.length,36)
const texture=block(jpg)
const doc={
 asset:{version:'2.0',generator:'Sacred Atlas · East elevation',
   copyright:'Painted surfaces adapted from Gary Todd, 2018, CC0 1.0. '+picture.href,
   extras:{title:'Church of the Holy Sepulchre · Jerusalem',reference:picture.href,
      terms:picture.licence,changes:'Cropped, projected and resampled onto reconstructed surfaces.',
      scale:'Metres, X east, Y up, Z south. Retains church origin.',
      note:'Illustrative alternative. Hide the original ornament to avoid overlaps. Preserve the original model for survey work.'}},
 scene:0,scenes:[scene],nodes,meshes,materials,accessors,bufferViews,
 textures:[{source:0}],images:[{name:picture.title,mimeType:'image/jpeg',bufferView:texture}],
 buffers:[{byteLength:cursor}]
}
const words=(...v)=>{const b=Buffer.alloc(4*v.length);v.forEach((q,i)=>b.writeUInt32LE(q,i*4));return b}
const text=Buffer.from(JSON.stringify(doc)),size=text.length+padding(text.length)
const length=28+size+cursor
const glb=Buffer.concat([words(0x46546c67,2,length,size,0x4e4f534a),text,Buffer.alloc(padding(text.length),32),
    words(cursor,0x004e4942),...data])
assert.equal(glb.length,length)
writeFileSync(dest+'.pending',glb)
renameSync(dest+'.pending',dest)
console.log(nodes.length,'objects',faces,'faces',length,'bytes',createHash('sha256').update(glb).digest('hex'))
