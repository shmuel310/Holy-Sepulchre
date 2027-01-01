import {comparison,prepareStudy} from '../../src/survey.js'
import {sectionRequest} from '../../src/planReadings.mjs'
import {icon} from '../../src/icons.js'
const root=document.getElementById('modal')
const tour='church-3d.html'
let dispose
function show(){
 dispose?.()
 root.innerHTML=comparison()
 const launch=(reading)=>location.assign(tour+reading.data.link+'&ruler=1')
 const [id,parameters]=location.hash.slice(1).split('?')
 const request=id==='survey'?sectionRequest(new URLSearchParams(parameters)):null
 const start=id==='compare'?null:request||{id:'middle',h:120,source:'model',layer:'both'}
 dispose=prepareStudy(root,null,start,launch)
 const button=root.querySelector('[data-sc=launch]')
 button.innerHTML=icon('layers')+' Open in the 3D tour'
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.place)location.assign(tour+'#'+b.dataset.place)
 if(b.dataset.slice){
   const name=b.dataset.axis==='length'?'lengthwise':'edicule'
   const selection=root.querySelector('[data-survey][aria-pressed=true]').dataset.survey
   const view=b.dataset.height?'?height='+selection:b.hasAttribute('data-clear')?'?clear=1':''
   location.assign(tour+'#cutaway-'+name+view)
 }
 if(b.dataset.sc==='carving')location.assign('doorway.html#doorway?page=section&cut=1&mm='+root.querySelector('#sc-range').value)
 if(b.dataset.sc==='back'||b.id==='sc-open')window.scrollTo(0,0)
})
window.addEventListener('hashchange',show)
show()
