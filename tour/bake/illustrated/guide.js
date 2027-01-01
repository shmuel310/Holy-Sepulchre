const el=k=>document.querySelector(k),items=k=>[...document.querySelectorAll(k)]
const shots=items('#enlarge img'),copies=items('.caption>div'),buttons=items('[data-view]'),dialog=el('dialog'),large=el('.scroll img')
const toggle=el('#scale')
let at=0
function zoom(value){
 dialog.classList.toggle('full',value)
 toggle.textContent=value?'Fit':'Zoom'
 toggle.setAttribute('aria-pressed',String(value))
 const box=el('.scroll')
 box.scrollTo((box.scrollWidth-box.clientWidth)/2,(box.scrollHeight-box.clientHeight)/2)
}
function show(n){
 at=(n+shots.length)%shots.length
 for(let i=0;i<shots.length;i++){
  copies[i].hidden=shots[i].hidden=i!==at
  buttons[i].setAttribute('aria-pressed',String(i===at))
 }
 const num=String(at+1).padStart(2,'0')+' / '+shots.length
 el('output').textContent=num
 if(dialog.open){
  large.src=shots[at].src
  large.alt=shots[at].alt
  el('.bottom span').textContent=shots[at].alt
  zoom(false)
 }
}
el('#prev').onclick=()=>show(at-1)
el('#next').onclick=()=>show(at+1)
buttons.forEach((b,i)=>b.onclick=()=>{
 show(i)
 const frame=el('.frame').getBoundingClientRect()
 if(frame.top<-3||frame.bottom>innerHeight)el('.stage').scrollIntoView({block:'start'})
})
el('#enlarge').onclick=()=>{dialog.showModal();show(at)}
el('#close').onclick=()=>dialog.close()
toggle.onclick=large.onclick=()=>zoom(!dialog.classList.contains('full'))
items('[data-turn]').forEach(b=>b.onclick=()=>show(at+Number(b.dataset.turn)))
document.addEventListener('keydown',e=>{
 if(e.target.closest('input')||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return
 if(!dialog.open&&!e.target.closest('.night')&&!(el('.frame').getBoundingClientRect().top<innerHeight*.7&&el('.frame').getBoundingClientRect().bottom>innerHeight*.3))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  show(at+(e.key==='ArrowLeft'?-1:1))
  if(e.target.closest('[data-view]'))buttons[at].focus({preventScroll:true})
 }
})
const input=el('#reveal')
function wipe(){
 input.parentNode.style.setProperty('--reveal',input.value+'%')
 input.setAttribute('aria-valuetext',input.value+'% model, '+(100-input.value)+'% 1914 plan')
}
input.oninput=wipe
wipe()
show(0)
items('.rays input').forEach(slider=>{
 const shift=()=>{
   slider.parentElement.style.setProperty('--reveal',slider.value+'%')
   slider.setAttribute('aria-valuetext',slider.value+'% tour, '+(100-slider.value)+'% ThreeRT')
 }
 slider.addEventListener('input',shift)
 shift()
})

const arch=el('#arch-photo'),description=el('#arch-explain')
const outlines={
 fit:description.textContent,
 previous:'Version 5.1 uses a semicircle and a span of 1.71 m. Look at the space between its rounded top and the point in the photograph.',
 none:'Follow the joints between the wedge-shaped stones. At the top the two sides meet at a slight point.'
}
items('[data-trace]').forEach(b=>b.onclick=()=>{
 const pick=b.dataset.trace
 arch.dataset.shape=pick
 description.textContent=outlines[pick]
 for(const t of items('[data-trace]'))t.setAttribute('aria-pressed',String(t===b))
})
const mode=el('#tour-format')
function edition(){
 const round=mode.value==='sphere'
 for(const a of items('a[data-sphere]')){
  a.href=round?a.dataset.sphere:a.dataset.model
 }
 el('#find-mode').value=mode.value
 el('#travel-tip').textContent=round?'Stop links open the 360° file. Drag to look around each viewpoint.':'Stop links open the 3D file. Move freely between rooms and change the lighting.'
}
mode.onchange=edition
edition()

el('#find-mode').onchange=e=>{mode.value=e.target.value;edition()}
const letters=el('#letters'),zone=el('#zone'),more=el('#more-views')
function fold(s){
 return s.normalize('NFD').replace(/[\u0300-\u036f’']/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
}
const views=items('#found li').map(e=>({
 e,words:fold([e.dataset.stop,e.textContent,zone.options[1+Number(e.dataset.area)].text].join(' '))
}))
let limit=9
function results(){
 const terms=fold(letters.value).split(' ')
 let total=0,first
 for(const {e,words} of views){
   const hit=(!zone.value||zone.value===e.dataset.area)&&terms.every(word=>words.includes(word))
   e.hidden=!hit||total>=limit
   if(hit){
     if(total===limit-9)first=e
     total++
   }
 }
 more.hidden=total<=limit
 more.textContent='Show '+Math.min(9,Math.max(0,total-limit))+' more'
 el('#result-count').textContent=total?'Showing '+Math.min(limit,total)+' of '+total+(total===1?' viewpoint':' viewpoints'):'No match. Try a shorter name or another area.'
 return first
}
function filter(){limit=9;results()}
letters.oninput=zone.onchange=filter
el('#reset-list').onclick=()=>{letters.value=zone.value='';filter();letters.focus()}
more.onclick=()=>{limit+=9;results()?.querySelector('a').focus({preventScroll:true})}
filter()
