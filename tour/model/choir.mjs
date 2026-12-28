import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {choirDoors} from './choirDoors.mjs'
import {choirSides} from './choirSides.mjs'
import {thrones} from './thrones.mjs'
import {corona} from './corona.mjs'
import {choirY,royalX} from './choirFrame.mjs'
import {inlayFloor} from './inlay.mjs'
import {solea} from './solea.mjs'
import {iconostasis} from './iconostasis.mjs'
import {marbleArcade} from './marbleArcade.mjs'
function sanctuary(){
 group(0,.631,-4.109,0,()=>{
   box('ivory',0,1.118,0,2.289,.145,1.413)
   for(let j of [-1,1])for(let k of [-1,1])column(j*.941,0,k*.56,.125,1.05,'rosa','gold',0)
   cruciform('brass',0,1.178,0,1.36,.821,.094,true)
   lamp(0,4.217,0,7,1.23,[1,.787,.644])
 })
}
export function choir(){
 zone('iconostasis',()=>group(royalX,choirY,0,-PI/2,()=>{
  inlayFloor()
  solea()
  marbleArcade()
  thrones()
  choirDoors()
  choirSides()
  iconostasis()
  tag('furnish',()=>{
    sanctuary()
    corona()
    lamp(0,10.17,10.454,27,4.56,[1,.816,.584])
    lamp(0,4.037,17.14,9,1.42,[1,.769,.505])
    for(let f of [-1,1]){
      lamp(f*3.261,4.784,1.061,5.76,1.25,[1,.811,.622])
      lamp(f*2.6,7.651,1.941,6,1.611,[1,.889,.723])
    }
  })
 }))
}
