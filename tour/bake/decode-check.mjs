// Verify the decoded high mesh against the uncompressed model.
// The packer re-orders vertices and can cycle triangle corners. Restore
// the original index correspondence and check every referenced point.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {MeshoptEncoder as encoder} from 'meshoptimizer'
import {openMesh,ready,firstLevel,fineLevel} from '../src/mesh.mjs'
await Promise.all([ready,encoder.ready])
const base=process.env.BUILD_DIR||'dist'
const dest=process.argv[2]||'bake/browser'
const read=name=>gunzipSync(fs.readFileSync(base+'/data/'+name+'.bin'))
const {details,body}=openMesh(read('stone'))
const {groups}=JSON.parse(fs.readFileSync((process.env.MOVEMENT||'bake/scene')+'.json'))
assert.equal(details.length,groups.length)
const map=name=>fs.readFileSync('bake/scene.'+name)
const master=new Float32Array(map('vert').buffer)
const raw=new Uint32Array(map('tri').buffer)
const xyz=fs.openSync(dest+'.xyz','w'),faces=fs.openSync(dest+'.faces','w')
const stats={},packets={},locate={}
function write(fd,x){
 let i=0
 while(i<x.byteLength)i+=fs.writeSync(fd,new Uint8Array(x.buffer,x.byteOffset+i,x.byteLength-i))
}
let baseIndex=0,totalFaces=0,twin=0
for(const [j,d] of details.entries()){
 const g=groups[j],src=packets[d.packet]??=read('zones/'+d.packet)
 for(const k of ['m','area','part','lc','ic'])assert.equal(g[k],d[k])
 const init=firstLevel(d,body)
 const {packed,index}=fineLevel(d,src,init.packed)
 const xyz16=new Int16Array(packed.buffer),verts=new Float32Array(d.count*3)
 const tri=raw.slice(g.i,g.i+g.ic)
 for(let i=0;i<tri.length;i++)tri[i]-=g.v
 const [order,n]=encoder.reorderMesh(tri,true,true)
 assert.equal(n,d.count)
 const errors=new Float32Array(n)
 let used=0
 for(let k=0;k<g.vc;k++){
   const slot=order[k]
   if(slot>=n)continue
   let dd=0
   for(let a=0;a<3;a++){
     const p=Math.fround(d.center[a]+d.scale[a]*xyz16[8*slot+a])
     verts[3*slot+a]=p
     const delta=p-master[(g.v+k)*12+a]
     if(!Number.isFinite(delta)||Math.abs(delta)>.5001*d.scale[a]+.00005)throw Error('Coordinate mismatch at '+d.area+' / '+d.m+' / '+k)
     dd+=delta*delta
   }
   errors[slot]=Math.sqrt(dd)*1000
   used++
 }
 assert.equal(used,n)
 for(let i=0;i<tri.length;i+=3){
   let shift=0
   if(tri[i]!==index[i]||tri[i+1]!==index[i+1]||tri[i+2]!==index[i+2]){
     while(shift<3&&([0,1,2].some(k=>index[i+k]!==tri[i+(k+shift)%3])))shift++
     if(shift===3)throw Error('Topology mismatch '+j+' '+i)
     twin++
   }
   for(let k=0;k<3;k++)tri[i+k]=index[i+k]+baseIndex
 }
 write(xyz,verts)
 write(faces,tri)
 totalFaces+=g.ic/3;baseIndex+=n
 const row=stats[d.packet]??={triangles:0,motion:0,parts:[],n:0}
 row.triangles+=g.ic/3;row.motion+=g.lc/3;row.n+=n;row.parts.push(errors)
 const sub=locate[d.area]??={triangles:0,n:0,parts:[]}
 sub.triangles+=g.ic/3;sub.n+=n;sub.parts.push(errors)
}
fs.closeSync(xyz);fs.closeSync(faces)
const table=rows=>Object.fromEntries(Object.entries(rows).map(([area,{parts,n,...other}])=>{
 const err=new Float32Array(n)
 let j=0
 for(const e of parts){err.set(e,j);j+=e.length}
 let ss=0
 for(const el of err)ss+=el*el
 err.sort()
 const rms=Math.sqrt(ss/n),p95=err[Math.ceil(.95*n)-1],max=err.at(-1)
 return [area,{...other,n,rms,p95,max}]
}))
let z=table(stats),area=table(locate)
const all=table({all:{n:baseIndex,parts:Object.values(stats).flatMap(r=>r.parts),triangles:totalFaces}}).all
console.log('Decoded',baseIndex,'vertices and',totalFaces,'triangles with matching topology.',twin,'cyclic permutations.')
console.table(Object.fromEntries(Object.entries(z).map(([k,t])=>[k,[t.n,...[t.rms,t.p95,t.max].map(n=>n.toFixed(4))]])))
console.log('All',all)
fs.writeFileSync(dest+'.json',JSON.stringify({description:'Full-detail vertices, Euclidean difference with floating-point master, millimetres.',all,packets:z,areas:area},null,2))
