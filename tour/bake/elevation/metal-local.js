import {prepareMetal,metalLayout,parseMetal} from '../../src/elevation/gallery.js'
import {bytes} from '../sections/local.js'
const host=document.getElementById('relief')
let close,link=''
function open(){
 close?.()
 const [id,q]=location.hash.slice(1).split('?')
 const state=parseMetal(new URLSearchParams(id==='metal'?q:''))
 host.innerHTML=metalLayout(true)
 const address=s=>location.href.split('#')[0]+'#metal?'+s
 close=prepareMetal(host,state,{
    files:bytes,url:address,
    change:q=>{
      link=address(q)
      try{history.replaceState(null,'',link)}catch{}
    }
 })
}
window.addEventListener('hashchange',()=>{if(link!==location.href)open()})
open()
