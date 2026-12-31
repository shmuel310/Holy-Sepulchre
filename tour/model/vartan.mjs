import {PI,group,withSeed,lamp,tag} from './geom.mjs'
import {vx,vy,vz,va} from './vartanFrame.mjs'
import {excavations} from './vartanDig.mjs'
import {furnishings} from './vartanFittings.mjs'
import {chamber} from './vartanWalls.mjs'
export function vartan(){
 group(vx,vy,vz,va,()=>withSeed(17396,()=>{
   chamber()
   excavations()
   tag('furnish',furnishings)
   // Lower room and mural lighting follow the warm raking sources
   // visible in the records. Placement of the fittings is approximate.
   lamp(3.376,4.206,2.914,4.539,2.037,[1,.902,.745])
   lamp(7.432,2.845,3.739,2.861,1.117,[1,.844,.707])
   lamp(5.111,1.984,.647,2.494,.971,[1,.937,.843])
   lamp(1.442,2.744,1.383,2.142,1.01,[1,.921,.803])
   lamp(4.231,2.33,5.407,3.034,1.147,[1,.811,.644])
   lamp(6.862,1.473,4.754,.781,.557,[1,.847,.702])
 }))
}
