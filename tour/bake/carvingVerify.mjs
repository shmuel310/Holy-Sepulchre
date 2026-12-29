// Directly exercise the same WebAssembly renderer and mesh packets used in
// the browser. Inspection outputs are raw RGBA8 in top-to-bottom row order.
import fs from 'node:fs'
import zlib from 'node:zlib'
import {createCarving} from '../src/carvingMesh.js'
import descriptions from '../src/carvings.json' with {type:'json'}
const root=process.argv[2]||'../scratch/objects'
const program=fs.readFileSync('assets/plans/carving.wasm')
const size=1200
for(const name of ['door','relief','crosses']){
 const d=descriptions[name],packed=fs.readFileSync('assets/plans/carving-'+name+'.bin')
 const mesh=await createCarving(zlib.gunzipSync(packed),d,program,(_,g)=>fs.readFileSync(root+'/'+g.stem+'.rgba'))
 for(let mode of [0,1,2]){
  const then=performance.now()
  const img=mesh.draw({w:size,h:size,x:size/2,y:size/2,scale:size*.955,az:0,mode})
  if(!mode)fs.writeFileSync(root+'/'+name+'.depth',Buffer.from(mesh.depth().buffer,mesh.depth().byteOffset,4*size*size))
  let count=0
  for(let j=3;j<img.length;j+=4)if(img[j])count++
  if(count<size*size*.183)throw Error('Incomplete surface')
  fs.writeFileSync(root+'/'+name+'-'+mode+'.rgba',img)
  console.log(name,mode,count,Math.round(performance.now()-then))
 }
}
