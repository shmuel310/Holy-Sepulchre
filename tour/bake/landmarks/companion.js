import {icon} from '../../src/icons.js'
import {sourceKey} from '../../src/landmarkSurface.mjs'
import {address,fromAddress} from '../../src/landmarkData.mjs'
import {measureLayout,prepareMeasurements} from '../../src/landmarkView.js'
const main=document.querySelector('main')
const raw=document.querySelector('#images').textContent
document.querySelector('#images').remove()
document.querySelector('.logo').innerHTML=icon('cupola')
document.querySelector('.return a').insertAdjacentHTML('beforeend',icon('arrow'))
function decode(text){
 return Uint8Array.fromBase64?Uint8Array.fromBase64(text):Uint8Array.from(atob(text),c=>c.charCodeAt(0))
}
async function surface(state){
 return decode(document.getElementById('surface-'+sourceKey(state)).textContent)
}
let bytes=null
async function pictures(){
 if(bytes)return bytes
 bytes=decode(raw)
 return bytes
}
let dispose
function route(){
 dispose?.()
 const [id,query]=location.hash.split('?')
 main.innerHTML=measureLayout()
 dispose=prepareMeasurements(main,fromAddress(id==='#measurements'?query:''),{
  images:pictures,surface,full:document.body.hasAttribute('data-original'),tour:'church-3d.html',atlas:'coverage-map.html',
  local:location.protocol==='file:',
  change(state){
   const hash=address(state)
   if(hash!==location.hash)try{history.replaceState(null,'',hash)}catch{}
  }
 })
}
addEventListener('hashchange',route)
route()
