import {doorLayout,doorRequest,doorLink,prepareDoorway} from '../../src/doorway/study.js'
import {bytes} from '../sections/local.js'
const root=document.querySelector('#doorway')
let close
function open(){
 close?.()
 const [key,query]=location.hash.slice(1).split('?')
 const initial=doorRequest(new URLSearchParams(key==='doorway'?query:''))
 initial.launch=false
 root.innerHTML=doorLayout()
 close=prepareDoorway(root,initial,{
   bytes,
   launch:pair=>location.assign('church-3d.html'+doorLink(pair.state,pair.points,true)),
   visit:()=>location.assign('church-3d.html#myrrh-bearers'),
   plan:mm=>location.assign('edicule.html#survey?height='+(mm>=1250?130:120)+'&span=lip&source=model&layer=both&profile='+mm)
 })
 root.querySelector('[data-d-action=launch] span').textContent='Open in the 3D tour'
}
window.addEventListener('hashchange',open)
open()
