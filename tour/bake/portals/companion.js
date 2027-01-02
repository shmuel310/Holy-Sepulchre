import {portalLayout,preparePortals,portalRequest,portalLink} from '../../src/portals/study.js'
import {bytes} from '../sections/local.js'
import {unpack} from '../../src/surveyRoom/geometry.mjs'
const host=document.querySelector('#entrance-reader')
let leave
function open(){
 leave?.()
 const [key,query]=location.hash.slice(1).split('?')
 const initial=portalRequest(new URLSearchParams(key==='portals-study'?query:''))
 initial.launch=false
 host.innerHTML=portalLayout()
 leave=preparePortals(host,initial,{
   bytes,atlas:'coverage-map.html',
   base:async()=>unpack(await bytes('data/entrance-base.bin')),
   launch:pair=>location.assign('church-3d.html'+portalLink(pair.state,pair.data.points,true)),
   visit:id=>location.assign('church-3d.html#'+id)
 })
}
window.addEventListener('hashchange',open)
open()
