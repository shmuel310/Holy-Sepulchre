// The index uses the same plan positions, scripts and recordings as the tour.
// Keep the filters local to this dialog, so clearing them never alters a route.
import {stops} from './stops.mjs'
import {maps,onPlan} from './plan.js'
import {spheres} from './sphereStops.mjs'
import {icon} from './icons.js'
import {durations} from './guide.js'

const formats=[
 ['audio','Narrated',s=>!s.reading&&!!durations[s.id]],
 ['reading','Timed text',s=>!!s.reading],
 ['notes','Notes only',s=>!durations[s.id]],
 ['360','360° views',s=>spheres.includes(s.id)],
 ['orbit','Aerial views',s=>s.type==='orbit'],
 ['walk','On foot',s=>!s.type]
]
const aliases={
 'calvary':'golgotha crucifixion',
 'chapel-of-adam':'golgotha adam rock',
 'rotunda':'anastasis rotounda resurrection',
 'stone-of-unction':'anointing stone anointment unction slab',
 'finding-of-the-cross':'invention holy true cross saint helena',
 'saint-helena':'helen elena helena gregory illuminator armenian',
 'deir-es-sultan':'dayr deir sultan ethiopia terrace',
 'saint-vartan':'vardan vardanants vartan armenian',
 'tomb':'jesus christ burial grave sepulchre sepulcher',
 'edicule':'aedicule edicula aedicula holy tomb shrine',
 'chapel-of-the-angel':'angels antechamber',
 'forty-martyrs':'40 martyrs sebaste',
 'saint-james':'jacob brother lord',
 'saint-john':'baptistery baptistry baptist',
 'ship-stone':'domine ivimus ship graffito boat',
 'noli-me-tangere':'magdalene mary garden',
 'ladder':'immovable ladder status quo',
 'catholicon':'katholikon katholicon catholikon choir omphalos',
 'derision':'mocking mockery',
 'syriac-chapel':'syrian arimathea',
 'rock-tomb':'joseph arimathea nicodemus kokhim'
}
function fold(t){
 return t.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
  .replaceAll('æ','ae').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ')
  .replace(/\bsaint\b/g,'st').replace(/\baedicule\b/g,'edicule')
  .replace(/\bhelena?\b/g,'helena').replace(/\bjames(s)?\b/g,'james')
  .trim()
}
const planNames={
 edicule:'Edicule shrine chamber',western:'west Greek chapels parvis',
 passage:'Ethiopian passage',calvary:'Calvary Golgotha',
 helena:'St Helena Armenian',vartan:'St Vartan Vardan',quarry:'St Vartan Vardan archaeological',
 terrace:'Deir es Sultan rooftop',grotto:'Grotto finding cross',balcony:'Rotunda gallery'
}
const catalogue=stops.map(s=>{
 const plans=Object.keys(maps).filter(k=>onPlan(s.id,k))
 const modes=formats.filter(o=>o[2](s)).map(o=>o[0])
 const text=fold([s.title,s.side,s.id,aliases[s.id],s.summary,...plans.map(k=>planNames[k]||maps[k].title)].join(' '))
 const body=fold([s.text,s.speech].join(' '))
 return {id:s.id,plans,modes,text,body}
})
export function placeSearch(){
 return `<div class="place-search">
  <label class="finder">${icon('zoom')}<input type="search" aria-label="Find a viewpoint" aria-controls="all-places" placeholder="Search places and notes" enterkeyhint="search" maxlength="90" autocomplete="off" spellcheck="false"></label>
  <div class="place-filters">
    <select aria-label="Filter by area" aria-controls="all-places" id="place-area"><option value="">All areas</option>${Object.entries(maps).map(([k,m])=>'<option value="'+k+'">'+(k==='roofs'?'Roofs and belfry':m.title)+'</option>').join('')}</select>
    <select aria-label="Filter by guide or view" aria-controls="all-places" id="place-kind"><option value="">All formats</option>${formats.map(([k,label])=>'<option value="'+k+'">'+label+'</option>').join('')}</select>
    <button class="reset-places" aria-label="Clear search and filters" disabled>${icon('reset')}</button>
  </div>
  <small role="status"></small>
 </div>`
}
export function wirePlaceSearch(modal,{focus=false,query=''}={}){
 const at=s=>modal.querySelector(s),field=at('.place-search input'),area=at('#place-area'),kind=at('#place-kind')
 const info=at('.place-search small'),clear=at('.reset-places')
 const page=at('.modal-scroll'),list=at('#all-places'),buttons=new Map([...list.children].map(b=>[b.dataset.visit,b]))
 const empty=at('.empty-places')
 function filter(){
  const search=fold(field.value),terms=search.split(' ').filter(Boolean)
  const ignored=!search&&!!field.value.trim()
  const strong=[],related=[],hidden=[]
  for(const {id,plans,modes,text,body} of catalogue){
    const match=!ignored&&(!area.value||plans.includes(area.value))&&(!kind.value||modes.includes(kind.value))
    const group=!match?hidden:terms.every(t=>text.includes(t))?strong:terms.every(t=>text.includes(t)||body.includes(t))?related:hidden
    group.push(buttons.get(id))
  }
  for(const b of hidden)b.hidden=true
  for(const b of [...strong,...related]){
   b.hidden=false
   if(kind.value==='360')b.dataset.sphereView=b.dataset.visit
   else delete b.dataset.sphereView
  }
  const order=[...strong,...related,...hidden]
  // Reorder in place while the controls above the list retain focus.
  for(let i=0;i<order.length;i++)if(list.children[i]!==order[i])list.insertBefore(order[i],list.children[i])
  const count=strong.length+related.length
  info.textContent=(count===1?'1 viewpoint':count+' viewpoints')+(count&&kind.value==='360'?' · Opens in 360°':'')
  empty.hidden=count!==0
  clear.disabled=!(field.value||area.value||kind.value)
  page.scrollTop=0
 }
 function reset(){
  field.value=kind.value=area.value=''
  filter()
  field.focus({preventScroll:true})
 }
 clear.onclick=reset
 field.oninput=area.onchange=kind.onchange=filter
 field.onkeydown=e=>{
  if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return
  const first=list.querySelector('button:not([hidden])')
  if(e.key==='Escape'&&!clear.disabled){e.preventDefault();reset()}
  if(e.key==='ArrowDown'&&first){e.preventDefault();first.focus()}
  if(e.key==='Enter'&&first&&field.value.trim()){e.preventDefault();first.click()}
 }
 list.onkeydown=e=>{
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key)||e.ctrlKey||e.metaKey||e.altKey)return
  const visible=[...list.querySelectorAll('button:not([hidden])')]
  const i=visible.indexOf(e.target.closest('button'))
  if(i<0)return
  e.preventDefault()
  const j=e.key==='Home'?0:e.key==='End'?visible.length-1:i+(e.key==='ArrowDown'?1:-1)
  if(j<0)field.focus()
  else visible[j]?.focus()
 }
 field.value=query.slice(0,90)
 filter()
 if(focus)field.focus({preventScroll:true})
}
