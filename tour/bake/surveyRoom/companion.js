import {roomLayout,prepareRoom,roomRequest,roomLink} from '../../src/surveyRoom/study.js'
import {bytes} from '../sections/local.js'
import {unpack} from '../../src/surveyRoom/geometry.mjs'
const host=document.querySelector('#st-helena')
let leave
function open(saved){
 leave?.()
 const [key,query]=location.hash.slice(1).split('?')
 const initial=saved?.place?saved:roomRequest(new URLSearchParams(key==='st-helena'?query:''))
 initial.launch=false
 host.innerHTML=roomLayout()
 leave=prepareRoom(host,initial,{
   bytes,atlas:'coverage-map.html',
   base:async()=>unpack(await bytes('data/st-helena-base.bin')),
   launch:pair=>location.assign('church-3d.html'+roomLink(pair.state,pair.data.points,true)),
   visit:id=>location.assign('church-3d.html#'+id),retry:open
 })
}
window.addEventListener('hashchange',open)
open()
