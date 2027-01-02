// Check the fit independently of the church lighting. Keep the source
// study in its own coordinates until the last step.
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {mount} from './spacer.mjs'

const tour=process.argv[2]||'tour'
const load=n=>import(pathToFileURL(join(tour,'src/elevation',n+'.mjs')).href)
const {guides,analysis,photoUV,at,dist}=await load('casting')
const {makeRelief}=await load('relief')
const {eye,crop}=guides
const centres=analysis.frames.map(f=>f.xyz)
assert.equal(centres.length,13)
const flame=at(guides.metal[4],0,.074,.035)
for(const p of [...centres,flame]){
  const {d}=mount(p,[0,0,1],eye,0)
  assert.equal(d,0,'An anchor point moved by '+d+' m')
}
for(const simple of [true,false]){
 const {positions,indices,groups,vertices}=makeRelief({simple})
 const seen=new Uint8Array(vertices)
 let n=0,changed=0,pixels=0,mm=0,error=0
 for(const {start,count,tag} of groups){
   for(let k=start;k<start+count;k++){
      const i=indices[k]
      if(seen[i])continue
      seen[i]=1;n++
      const a=i*8
      const point=Array.from(positions.subarray(a,a+3))
      const normal=Array.from(positions.subarray(a+3,a+6))
      const fit=mount(point,normal,eye,tag)
      if(!fit.d)continue
      const before=photoUV(point),after=photoUV(fit.p)
      pixels=Math.max(pixels,Math.hypot(...after.map((x,j)=>(x-before[j])*crop[j+2])))
      mm=Math.max(mm,dist(point,fit.p)*1000)
      error=Math.max(error,Math.abs(Math.hypot(...fit.n)-1))
      changed++
   }
 }
 console.log({simple,n,changed,mm,pixels,error})
 assert.ok(changed>0&&mm<67&&pixels<1e-7&&error<1e-6)
}
