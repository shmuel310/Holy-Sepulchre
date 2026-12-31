import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {churchXZ,chapelUV,bapt,james,forty,gateV,gateU,wellU,wellV,jamesDoor,fortyDoor,divergence,wingYaw,intoForty} from './westernFrame.mjs'
import {johnVault} from './westernVault.mjs'
import {baptistery} from './westernJohn.mjs'
import {johnFurniture} from './westernFittings.mjs'
import {well} from './westernWell.mjs'
import {churchJames} from './westernJames.mjs'
import {martyrs} from './westernForty.mjs'
import * as screens from './westernScreens.mjs'
export function western(){
 withSeed(9219833,()=>zone('westgroup',()=>grain(.312,()=>group(0,0,0,wingYaw,()=>{
   withSeed(71943,johnVault)
   withSeed(16271,baptistery)
   withSeed(91931,johnFurniture)
   withSeed(79189,churchJames)
   withSeed(183251,()=>group(forty.u,forty.y,forty.v,divergence,martyrs))
   tag('furnish',()=>{
      screens.johnScreen()
      well()
      screens.jamesScreen()
      group(forty.u,forty.y,forty.v,divergence,()=>screens.martyrsScreen())
   })
 }))))
}
