import {shrineCut,chapelDatum,passageHeight,portCuts,passageCut} from '../model/measures.mjs'
import assert from 'node:assert/strict'
import {Vector2,ShapeUtils} from 'three'
function inspect(h){
 if(!shrineCut(h))return
 const [outline,rooms]=shrineCut(h)
 const p=[outline,...rooms].map(r=>r.map(([x,y])=>new Vector2(x,y)))
 const loops=p.flat()
 const area=p.map(r=>Math.abs(ShapeUtils.area(r)))
 let target=area[0]-area.slice(1).reduce((t,a)=>t+a,0)
 let tris=ShapeUtils.triangulateShape(p[0],p.slice(1))
 const drawn=tris.reduce((s,f)=>s+Math.abs(ShapeUtils.area(f.map(i=>loops[i]))),0)
 assert(Math.abs(drawn-target)<.00001,'height '+h+' m, expected '+target+' m², found '+drawn)
}
for(let mm=25;mm<=6210;mm+=5)inspect(mm/1000)
for(let t of [0,.5,1]){
 let c=passageHeight(.5,t)
 for(let dt of [-.00001,0,.00001])inspect(c+dt)
}
for(let z of [1.2,1.3]){
 let h=z+chapelDatum
 inspect(h)
 assert.equal(passageCut(h).open,z===1.2)
 assert.equal(portCuts(h).length,2)
}
for(const y of [1.94,1.991,2.017,2.21,2.786,2.912,3.885,4.026,4.103,4.241,4.767,5.361,5.619,5.664,5.736,6.148,6.156,6.208]){
 for(const d of [-.00001,0,.00001])inspect(y+d)
}
console.log('Edicule section areas verified across the model, including both plates and the passage crowns.')
