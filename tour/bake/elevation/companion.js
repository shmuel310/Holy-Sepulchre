import {eastLayout,prepareEast,eastRequest,eastLink} from '../../src/elevation/study.js'
import {release} from '../../src/elevation/records.mjs'
import {bytes} from '../sections/local.js'
import {unpack} from '../../src/surveyRoom/geometry.mjs'
const host=document.querySelector('#east-reader')
let leave
function open(){
 leave?.()
 const [key,query]=location.hash.slice(1).split('?')
 const initial=eastRequest(new URLSearchParams(key==='east-study'?query:''))
 initial.launch=false
 host.innerHTML=eastLayout()
 leave=prepareEast(host,initial,{
   bytes,atlas:'coverage-map.html',
   base:async()=>unpack(await bytes('data/edicule-base.bin')),
   launch:release.threeRT?pair=>location.assign('church-3d.html'+eastLink(pair.state,pair.data.points,true)):null,
   visit:id=>location.assign('church-3d.html#'+id)
 })
}
window.addEventListener('hashchange',open)
open()
