import {zone,withSeed,group,tag,lamp} from './geom.mjs'
import {descent} from './easternStair.mjs'
import {crossingArches,crossVaults} from './helenaVault.mjs'
import {yardLevel} from './roofFrame.mjs'
import {innerCupola,yard} from './helenaCupola.mjs'
import {helenaSupports} from './helenaShaft.mjs'
import {helenaFloor} from './helenaFloor.mjs'
import {chapelWalls} from './helenaWalls.mjs'
import {helenaChandelier} from './helenaChandelier.mjs'
import {altars} from './helenaCanopies.mjs'
import {sanctuaries} from './helenaSanctuary.mjs'
import {chancel} from './helenaRail.mjs'
import {grottoStair} from './grottoStair.mjs'
import {caveShell} from './grottoShell.mjs'
import {caveRail} from './grottoRail.mjs'
import {caveAltar} from './grottoAltar.mjs'
import {helenaX,helenaZ} from './ambulatoryFrame.mjs'
import {chapelY,caveY} from './belowFrame.mjs'
import {grottoX,grottoZ,skew,apseU,apseV,apseSkew} from './grottoFrame.mjs'
import {vartan} from './vartan.mjs'
import {terrace} from './cloister.mjs'
function chapel(){
   helenaFloor()
   helenaSupports()
   innerCupola()
   crossingArches()
   crossVaults()
   tag('furnish',chancel)
   chapelWalls()
   sanctuaries()
   tag('furnish',altars)
   tag('furnish',helenaChandelier)
   grottoStair()
   lamp(.07,5.77,.109,15,1.771,[1,.918,.871])
   lamp(-.129,3.926,.11,4.942,1.571,[1,.713,.439])
   for(let x of [-4.31,3.812])for(let z of [-4.967,4.836])lamp(x,3.151,z,6.241,.916,[1,.791,.621])
   lamp(6.641,3.7,0,5.7,2.31,[1,.795,.497])
}
function grotto(){
   group(apseU,0,apseV,apseSkew,caveAltar)
   tag('furnish',caveRail)
   caveShell()
   lamp(-2.042,2.216,1.459,.621,1.38,[1,.931,.809])
   lamp(-4.346,3.276,-1.165,2.791,1.419,[1,.828,.716])
}
export function lower(){
 withSeed(2476,()=>{
   zone('cloister',()=>group(helenaX,yardLevel-yard,helenaZ,0,()=>tag('cover',terrace)))
   zone('vartan',vartan)
   zone('helena',()=>{
      descent()
      group(helenaX,chapelY,helenaZ,0,chapel)
      group(grottoX,caveY,grottoZ,skew,grotto)
   })
 })
}
