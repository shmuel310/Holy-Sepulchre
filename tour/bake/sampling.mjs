// Reproducible cameras for comparing movement geometry with the full model.
import {paths,flights,stopView,guidedPath} from '../src/studio.js'
import fs from 'node:fs'
import {visibility} from '../src/engine.js'
import {stops} from '../src/stops.mjs'
globalThis.innerWidth=1344
globalThis.innerHeight=840
const {sin,cos,PI,tan,ceil}=Math
const out=[]
function add(u,id,walk){
 const a=u.yaw,p=u.pitch,k=tan(u.fov/2*PI/180)
 const z=visibility(u.eye,walk,false)
 const values=[...u.eye.toArray(),-sin(a)*cos(p),-sin(p),-cos(a)*cos(p),cos(a)*k,0,-sin(a)*k,-sin(a)*sin(p)*k,cos(p)*k,-cos(a)*sin(p)*k]
 out.push([id,z,...values.map(x=>x.toFixed(6))].join(' '))
}
const approaches=!!process.env.APPROACHES
const apart=Number(process.env.INTERVAL||420)
for(let height of [1.67,1.22]){
 if(!approaches&&!process.env.IN_BETWEEN)for(let s of stops)if(!s.type||height===1.67)add(stopView(s.id,height),s.id+'@'+height,!s.type)
 for(const [a,b,,,landing] of flights){
   if(!landing&&height!==1.67)continue
   const p=guidedPath(a,b,stopView(a,height),stopView(b,height),height)
   if(approaches&&!p.approach)continue
   const steps=ceil(p.ms/apart)
   const offset=process.env.IN_BETWEEN?.5:1
   for(let j=offset;j<steps;j++){
     const v=p.at(j/steps)
     add(v,a+'>'+b+'@sky'+(landing?height:'')+'/'+j+'-'+steps,v.walk??false)
   }
 }
 for(let [a,b] of paths){
    const p=guidedPath(a,b,stopView(a,height),stopView(b,height),height)
    if(approaches&&!p?.approach)continue
    if(!p)throw Error('Missing guided path '+a+' '+b)
    const steps=ceil(p.ms/apart)
    if(process.env.IN_BETWEEN){
      for(let i=0;i<steps;i++)add(p.at((i+.5)/steps),a+'>'+b+'@'+height+'/'+i+'.5-'+steps,true)
    }else for(let i=1;i<steps;i++)add(p.at(i/steps),a+'>'+b+'@'+height+'/'+i+'-'+steps,true)
 }
}
const name=process.argv[2]||'bake/guided'
if(!process.argv.includes('--probes-only')){
 const base=process.env.MOVEMENT||'bake/scene'
 const {groups}=JSON.parse(fs.readFileSync(base+'.json'))
 fs.writeFileSync(name+'.groups',Buffer.from(new Uint32Array(groups.flatMap(g=>[g.v,g.li/3,g.lc/3])).buffer))
}
fs.writeFileSync(name+'.probes',out.join('\n')+'\n')