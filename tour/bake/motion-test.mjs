// Node 24. Compare geometry and CPU cost with the shipped camera poses.
// The synthetic colour here isolates projection, shading and visibility.
// Use the Chromium checks for pixel and texture comparisons with real images.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {createWorld} from '../src/engine.js'
import {stops} from '../src/stops.mjs'
import {pose,exposure} from '../src/studio.js'

const env=process.env
const view={width:+(env.W||990),height:+(env.H||660)}
const names=process.argv.slice(2)
const levels=(env.LEVELS||'fast,room,fine').split(',')
const target=env.BUILD_DIR||'dist'
const wasm=env.MOTION||target+'/data/motion.wasm'
const thread=()=>{const {user,system}=process.threadCpuUsage();return (user+system)*.001}
const local=path=>new Uint8Array(fs.readFileSync(path.endsWith('/motion.wasm')?wasm:target+'/'+path))
let frame=null
const pattern=new Uint8Array(4096*1024*4)
for(let i=0;i<pattern.length;i+=4){
 pattern[i]=(i*25>>5)&255;pattern[i+1]=(i*137>>7)&255;pattern[i+2]=97;pattern[i+3]=255
}
const ctx={translate(){},scale(){},drawImage(){},putImageData(d){frame=d.data},getImageData(x,y,w,h){return {data:pattern.subarray(0,w*h*4)}}}
function canvas(){return {width:0,height:0,style:{},getContext:()=>ctx}}
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture({width:512,height:512})
Object.assign(globalThis,{
 innerWidth:view.width,innerHeight:view.height,devicePixelRatio:1,
 window:{book:{bytes:local,url:x=>x,wait:()=>{}}},location:{search:'?portable&preload'},
 document:{createElement:canvas},matchMedia:()=>({matches:false}),
 ImageData:class {constructor(data){this.data=data}}, requestAnimationFrame:s=>setTimeout(s,1)
})
const start=thread(),w=await createWorld(canvas())
const {camera:c,render}=w
console.error('boot',Math.round(thread()-start),'ms',Math.round(w.portable.memory/1e6),'MB')
const cases=(names.length?names:['courtyard','rotunda','saint-helena','tomb','roofscape']).map(n=>stops.find(s=>s.id===n))
const out={}
for(let level of levels){
 const fast=level!=='fine',enhanced=level==='room'
 const n=+(fast?env.N||10:env.S||2)
 for(let {id,pos,look,type,fov} of cases){
   const p=pose(pos,look,fov),walk=type?0:1
   const opts={walk,fast,enhanced,cpu:true,cut:200,exposure:exposure(p,walk)}
   c.position.set(...pos);c.lookAt(...look);c.fov=fov
   const times=[]
   let info
   for(let j=-1;j<n;j++){
     c.position.x=pos[0]+.006*(n-1-j)
     let t=thread()
     info=render(opts)
     if(j>=0)times.push(+(thread()-t).toFixed(3))
   }
   times.sort((a,b)=>a-b)
   const digest=createHash('sha256').update(frame).digest('hex')
   const median=times.length%2?times[n>>1]:.5*(times[n/2-1]+times[n/2])
   out[id+'-'+level]={median,info,times,digest}
   console.log(id,level,info.triangles,info.submitted,times[0],+median.toFixed(2),times.at(-1),digest.slice(0,12))
 }
}
if(env.RESULTS)fs.writeFileSync(env.RESULTS,JSON.stringify(out))
