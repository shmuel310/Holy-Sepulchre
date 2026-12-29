import {group,lamp,tag} from './geom.mjs'
import {northCarving} from './northCarving.mjs'
import {foldedText} from './tombScroll.mjs'
import {fixedPanel} from './anastasisPanel.mjs'
import {benchFlowers} from './flowers.mjs'
import {altarLights} from './tapers.mjs'
import {armenianIcon} from './portable.mjs'
import {latinImage,altarBase} from './altarImages.mjs'
import {tombBench} from './tombBench.mjs'
import {cornerStands} from './cornerStands.mjs'
import {angelLamps} from './vessels.mjs'
import {angelPaving} from './angelPaving.mjs'
import {chapelVault} from './chapelVault.mjs'
import {angelWalls} from './angelWalls.mjs'
export {aperture} from './angelWalls.mjs'
import {stoneCase} from './stoneCase.mjs'
import {carvedDoor} from './doorway.mjs'
import {tombFrame} from './measures.mjs'
import {tombLamps} from './tombLamps.mjs'
import {tombVault} from './tombVault.mjs'
import {chamberLining} from './chamberLining.mjs'

function angelRoom(){
 angelPaving()
 angelWalls()
 stoneCase()
 chapelVault()
 tag('portable',()=>{
  angelLamps()
  cornerStands()
 })
 lamp(1.306,1.225,-.503,.125,.314,[1,.665,.382])
 lamp(1.881,1.981,.531,.276,.824,[1,.64,.347])
 lamp(.798,2.248,-.459,.271,.674,[1,.572,.293])
 lamp(1.431,3.04,.768,.151,.728,[1,.573,.253])
}

export function innerTomb(){
 let {x,z,yaw}=tombFrame
 group(x,0,z,yaw,()=>{
  tombBench()
  chamberLining()
  tombVault()
  northCarving()
  foldedText()
  fixedPanel()
  tag('portable',()=>{
   latinImage()
   altarBase()
   armenianIcon()
   altarLights()
   benchFlowers()
   tombLamps()
  })
  lamp(.302,1.837,-.289,.579,.581,[1,.753,.54])
  lamp(-.592,1.674,.083,.422,.532,[1,.59,.348])
  lamp(.579,.981,-.264,.136,.273,[.851,.839,1])
 })
}
export function chambers(){
 // The filler around the west end is intentionally limited to the exterior
 // shell. The overlaid radar traces live in the two-dimensional study.
 angelRoom()
 carvedDoor()
 innerTomb()
}
