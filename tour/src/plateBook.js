// Viewer logic shared with the tour. Decoding works when opened as file://.
import {comparisonPage,startComparison} from './comparison.js'
import {credits} from './library.js'
import {saveComparison} from './postcard.js'
import {icon} from './icons.js'
import plates from './proofs.json'
const root=document.querySelector('#modal')
const shelf=document.querySelector('#sources')
const article=shelf.querySelector('article')
const $=s=>document.querySelector(s)
const files=JSON.parse($('#art').textContent)
$('#art').remove()
const [name,query]=location.hash.slice(1).replace(/^threert-/,'').split('?')
const initial=Math.max(0,plates.findIndex(([id])=>id===name))
root.querySelector('.sheet').insertAdjacentHTML('beforeend',comparisonPage())
const image=async(id,kind)=>files[id+'-'+kind]
startComparison(root,{index:initial,image,save:saveComparison,args:new URLSearchParams(query),standalone:true})
$('#tally').textContent=plates.length+' views'
const present=()=>{
 if(!article.children.length){
   article.innerHTML=credits()
   const db=article.querySelector('[data-go=database]')
   const a=document.createElement('a')
   a.href=files.footprint
   a.download='quarter.json'
   a.textContent='Download footprint data'
   a.className='inline-action'
   db?.replaceWith(a)
   article.querySelector('[data-go=parvis-night]')?.remove()
   const box=document.createElement('details'),title=document.createElement('summary'),body=document.createElement('pre')
   title.textContent='Licence texts and notices'
   box.append(title,body)
   body.textContent=files.licenses
   article.querySelector('[data-go=licenses]')?.replaceWith(box)
 }
 shelf.showModal();article.scrollTop=0
}
$('#sources button').onclick=()=>shelf.close()
shelf.addEventListener('click',e=>{
 if(e.target!==shelf)return
 const r=shelf.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shelf.close()
})
for(const b of root.querySelectorAll('[data-go=credits]'))b.onclick=present
$('#help').onclick=()=>{
 const el=$('.proof-notes')
 if(el.offsetParent===null)$('[data-proof-expand]').click()
 el.open=true
 el.querySelector('summary').focus()
 el.scrollIntoView({block:'nearest'})
}
let opening=true
const active=()=>{
 const id=plates[Number($('#proof-list').value)][0]
 document.title=plates[Number($('#proof-list').value)][2]+' · Church of the Holy Sepulchre'
 try{history.replaceState(null,'','#'+id+(opening&&query?'?'+query:''))}catch{}
 opening=false
}
new MutationObserver(active).observe($('.proof-turn span'),{childList:true})
window.addEventListener('keydown',e=>{
 if(shelf.open||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return
 if(e.key==='Escape'&&root.classList.contains('proof-wide'))$('[data-proof-expand]').click()
 else if(e.key==='?')$('#help').click()
 else if(!root.contains(e.target)&&['ArrowLeft','ArrowRight'].includes(e.key)){
   $(e.key==='ArrowLeft'?'.proof-back':'.proof-next').click()
 }
})
active()
