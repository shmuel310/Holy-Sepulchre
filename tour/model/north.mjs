import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {magRoom} from './magRoom.mjs'
import {apparition} from './apparition.mjs'
import {byzantine} from './byzantine.mjs'
import {bonds} from './bonds.mjs'
import {withSeed} from './geom.mjs'
import {northTerraces} from './northTerraces.mjs'
// Roof support and interstitial masonry. Keep the measured archways,
// the door to the Latins and the gap to the ambulatory open.
function returns(){
 block('ntSkin',33.729,34.125,-.119,9.541,-16.117,-11.612)
 block('ntLight',33.712,34.369,5.012,9.545,-20.957,-15.659)
 block('ash',27.647,33.74,9.658,15.967,-14.746,-13.752,'K')
 // Above the barrel and the rock recess. The 1935 roof survey marks
 // the Coptic Convent over this end of the passage.
 block('ash',33.988,39.906,5.195,9.486,-21.132,-12.296)
 block('rough',39.642,44.973,2.709,10.173,-21.305,-12.799)
 block('ash',44.349,44.974,-.693,7.182,-21.34,-13.214)
 block('ash',39.689,44.638,-.512,2.962,-15.991,-13.216)
 block('ash',34.126,39.034,-.27,5.328,-14.571,-11.619)
 block('rough',37.206,41.718,-.267,10.331,-13.862,-11.547)
 block('rough',41.217,46.889,-.211,10.154,-15.512,-13.79)
 block('ash',39.862,43.884,2.855,10.107,-13.855,-11.441)
 block('base',33.406,45.312,-2.025,-.563,-21.323,-12.203,'B')
 // Infill around the Franciscan chapels. Low-level windows,
 // boards and seats are part of the interior models.
 block('rough',-3.521,2.248,8.445,15.786,-22.711,-17.024)
 block('ash',-.037,11.409,6.088,15.787,-29.664,-22.202)
 block('wash',2.047,10.791,8.601,15.883,-22.316,-16.883)
 block('ash',10.058,11.728,8.566,15.927,-16.985,-13.407)
 block('ash',11.311,14.919,9.022,15.843,-14.337,-7.085)
 block('base',-4.02,12.173,-1.914,-.228,-29.976,-20.361,'B')
}
export function north(){
 zone('north',()=>{
   magRoom()
   apparition()
   byzantine()
   bonds()
   returns()
   tag('roof',()=>withSeed(113746,northTerraces))
 })
}
