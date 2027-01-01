import {icon} from '../../src/icons.js'
import {address,fromAddress} from '../../src/landmarkData.mjs'
import {measureLayout,prepareMeasurements} from '../../src/landmarkView.js'
const main=document.querySelector('main')
const raw=document.querySelector('#images').textContent
document.querySelector('#images').remove()
document.querySelector('.logo').innerHTML=icon('cupola')
document.querySelector('.return a').insertAdjacentHTML('beforeend',icon('arrow'))
let bytes=null
async function pictures(){
 if(bytes)return bytes
 if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(raw)
 else{const s=atob(raw);bytes=Uint8Array.from(s,c=>c.charCodeAt(0))}
 return bytes
}
let dispose
function route(){
 dispose?.()
 const [id,query]=location.hash.split('?')
 main.innerHTML=measureLayout()
 dispose=prepareMeasurements(main,fromAddress(id==='#measurements'?query:''),{
  images:pictures,full:document.body.hasAttribute('data-original'),tour:'church-3d.html',atlas:'coverage-map.html',
  local:location.protocol==='file:',
  change(state){
   const hash=address(state)
   if(hash!==location.hash)try{history.replaceState(null,'',hash)}catch{}
  }
 })
}
addEventListener('hashchange',route)
route()
