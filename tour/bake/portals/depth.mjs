// Compare every displayed dense point with the original PLY and camera
// intersections. This checks address order, signed displacement and RGB.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import {sourceFace,nearestOnTriangle} from '../../src/portals/sightline.mjs'
import {openMesh} from '../../src/mesh.mjs'
import {areaBase} from '../../src/surveyRoom/prefix.mjs'
import {triangles,vertex} from '../../src/surveyRoom/geometry.mjs'
import {readBlock,observation,decodeAddress,projectedPoint,spec,cloudBase,ref} from '../../src/portals/fabric.mjs'
import {separation,subtract,sum} from '../../src/surveyRoom/geometry.mjs'
const tour=fileURLToPath(new URL('../../',import.meta.url))
const source=join(tour,'../studies/entrances/portico')
const ply=readFileSync(join(source,'south-entrance.ply'))
const raw=ply.subarray(ply.indexOf('end_header\n')+11)
const directory=process.argv[2]
if(!directory||directory.startsWith('--'))throw Error('Supply a directory with the current browser intersections')
const hits=readFileSync(join(directory,'portico.hits'))
const n=spec.stats.count
assert.equal(raw.length,19*n)
assert.equal(hits.length,8*n)
const before=new Uint8Array(n)
const base=areaBase(openMesh(gunzipSync(readFileSync(join(tour,'dist/data/stone.bin')))),'facade')
const zone=gunzipSync(readFileSync(join(tour,'dist/data/zones/parvis.bin')))
const pieces=[]
for await(const g of triangles(base,zone,new Uint8Array(spec.faces),spec,'facade'))pieces.push(g)
const faces=new Map(),areas={},ids=new Uint32Array(n)
function corners(face){
 if(faces.has(face))return faces.get(face)
 const g=pieces.find(g=>g.first<=face+1&&face+1<g.first+g.e.ic/3)
 const offset=(face+1-g.first)*3
 const result=Array.from(g.index.subarray(offset,offset+3),i=>vertex(g.packed,i,g.center,g.e.scale))
 faces.set(face,result)
 return result
}
let maxClamped=0,maxSnap=0
let id=0,maxPoint=0,maxReconstruction=0,maxShift=0
const errors=new Float64Array(n)
const rayLengths=errors.slice()
const validFace=new Set(),grid=new Map()
// Use a 1 mm coordinate key. Preserve coincident records and require
// their colour, depth and row order to match.
const keyFor=(x,y,z)=>(x+32768)*4294967296+(y+32768)*65536+z+32768
for(let i=0;i<n;i++){
 const offset=i*19
 const key=keyFor(...[0,1,2].map(a=>{
   const origin=spec.origin[a],v=1000*(raw.readFloatLE(offset+a*4)+origin-origin)
   // NumPy rounds exact half-millimetre values to the even number.
   const j=Math.floor(v)
   return v-j===.5?j+(j&1):Math.round(v)
 }))
 const other=grid.get(key)
 if(other==null)grid.set(key,i)
 else if(typeof other==='number')grid.set(key,[other,i])
 else other.push(i)
}
let collisions=0
for(const [block,c]of spec.clouds.entries()){
 const {q,n:length,start,part}=await readBlock(readFileSync(join(tour,'dist',c.path)),block)
 let prev=-1
 for(let j=0;j<length;j++,id++){
   const p=observation(q,length,j,part)
   assert.equal(decodeAddress(p.atlas).id,start+j)
   assert.equal(start+j,id+cloudBase)
   const key=keyFor(q[j],q[j+length],q[j+length*2])
   const value=grid.get(key),rows=typeof value==='number'?[value]:value
   assert.ok(rows?.length)
   const match=rows.filter(i=>{
      if(before[i])return false
      const a=19*i
      const rgb=((raw[a+12]>>3)<<11)|((raw[a+13]>>2)<<5)|(raw[a+14]>>3)
      const delta=Math.fround(Math.fround(hits.readFloatLE(8*i)-raw.readFloatLE(a+8))*10000)
      return rgb===p.rgb565&&Math.abs(delta-p.signed*10)<=.5000001
   })
   if(match.length>1)collisions++
   const i=match.find(v=>v>prev)
   assert.notEqual(i,undefined,[p.atlas,match,prev].join(' '))
   prev=i;before[i]=1
   const xyz=[0,1,2].map(a=>raw.readFloatLE(i*19+a*4))
   const shift=hits.readFloatLE(i*8)-xyz[2]
   const diff=subtract(xyz,ref.centre)
   const surface=sum(xyz,diff,shift/diff[2])
   const face=hits.readInt32LE(i*8+4)
   assert.ok(face>=0)
   validFace.add(face)
   const hit=projectedPoint(p)
   ids[id]=face
   const area=sourceFace(face)
   areas[area]=(areas[area]||0)+1
   if(area==='façade'){
     const q=nearestOnTriangle(hit.xyz,corners(face))
     maxClamped=Math.max(maxClamped,1000*separation(q.xyz,surface))
     maxSnap=Math.max(maxSnap,1000*q.distance)
   }
   maxShift=Math.max(maxShift,Math.abs(shift*1000-p.signed))
   maxPoint=Math.max(maxPoint,1000*separation(xyz,p.xyz))
   maxReconstruction=Math.max(maxReconstruction,1000*separation(hit.xyz,surface))
   errors[id]=Math.abs(p.signed)
   rayLengths[id]=1000*separation(hit.xyz,p.xyz)
 }
 console.log(block,length,'checked')
}
assert.ok(before.every(v=>v===1))
assert.ok(maxPoint<.87&&maxShift<.0503&&maxReconstruction<.96)
errors.sort();rayLengths.sort()
const r=v=>Math.round(v*1e6)/1e6
assert.deepEqual(areas,{'façade':924988,'bell tower':39,abutments:6061})
assert.ok(maxSnap<.86&&maxClamped<.89)
const packed=gzipSync(Buffer.from(ids.buffer),{level:9})
const sha=createHash('sha256').update(packed).digest('hex')
const bin=join(directory,'incidence.bin')
writeFileSync(bin,packed)
console.log('Triangle labels',packed.length,sha)
const report={areas,maxSnapMm:r(maxSnap),maxClampedMm:r(maxClamped),sha,points:id,distinctFaces:validFace.size,collisions,medianAbsMm:errors[n/2],
  medianRayMm:r(rayLengths[n/2]),maxPointMm:r(maxPoint),maxShiftMm:r(maxShift),maxRestoredHitMm:r(maxReconstruction)}
console.log(report)
const name=join(tour,'bake/portals/depth.json')
if(process.argv.includes('--write'))writeFileSync(name,JSON.stringify(report,null,1)+'\n')
else assert.deepEqual(JSON.parse(readFileSync(name)),report)
