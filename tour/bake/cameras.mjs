import {paths,stopView,guidedPath} from '../src/studio.js'
import {eyeAt} from '../src/navigation.mjs'
globalThis.innerWidth=1400;globalThis.innerHeight=880
let count=0,errors=0
for(let [a,b] of paths){
 const failures=[]
 let maxStep=0,maxLength=0
 for(let reverse of [false,true])for(let height of [1.67,1.22]){
  let [first,last]=reverse?[b,a]:[a,b]
  let from=stopView(first,height),to=stopView(last,height)
  const path=guidedPath(first,last,from,to,height)
  let prev=from.eye.clone()
  for(let j=0;j<=500;j++){
    let p=path.at(j/500).eye
    count++
    if(eyeAt(p.x,p.z,p.y,height)==null||!isFinite(p.y)){
      failures.push([first,j,p.x.toFixed(3),p.y.toFixed(3),p.z.toFixed(3)]);errors++
    }
    maxStep=Math.max(maxStep,Math.abs(prev.y-p.y))
    maxLength=Math.max(maxLength,prev.distanceTo(p))
    prev.copy(p)
  }
 }
 if(maxStep>.055){console.warn('Vertical discontinuity',a,b,maxStep);errors++}
 console.log(a,b,'errors',failures.length,failures[0]||'',failures.at(-1)||'','vertical',maxStep.toFixed(3),'total',maxLength.toFixed(3))
}
console.log(count,'camera positions',errors,'outside the walking route')
if(errors)process.exitCode=1
