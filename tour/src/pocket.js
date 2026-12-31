// Standalone panorama edition. Nothing is requested from a network
// until the visitor follows a source link.
import {preparePanorama,spherePage} from './sphere.js'
import {spheres,nearbyPanorama} from './sphereStops.mjs'
import {byId,previewLayout} from './stops.mjs'
import {credits,references,reference} from './library.js'
import licences from './licenses.json'
const root=document.querySelector('#modal')
const asset=async path=>{await window.book.wait(path);return window.book.url(path)}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function thumb(id){
 const {columns,rows}=previewLayout,i=byId[id].index
 const x=100*(i%columns+.5)/columns,y=100*Math.floor(i/columns)
 return `<span class="thumb" aria-hidden="true"><img alt="" src="${window.book.url('data/postcards.webp')}" style="height:${100*rows}%;top:-${y}%;transform:translateX(-${x}%)"></span>`
}
const collapse=(title,body)=>`<details><summary>${title}</summary><div>${body}</div></details>`
function about(){
 const general=credits()
  .replace(/<button class="survey-link"[^>]*>[\s\S]*?<\/button>/g,'')
  .replace(/<button data-go="database"[\s\S]*?<\/button>/,'<button type="button" class="database">Save footprint data</button>')
  .replace(/<button class="inline-action" data-go="licenses"[\s\S]*?<\/button>/,'')
 return `<section class="phone-about"><p class="big">Explore the Church of the Holy Sepulchre in Jerusalem, from the south courtyard to the chapels below the eastern stair.</p>
 <p>These ${spheres.length} panoramic views were rendered from our 3D reconstruction. They illustrate the layout and include some virtual viewpoints above the floors and roofs. They do not show access conditions at the church. Some traditions in the guide are matters of faith. The English narration uses a synthesised voice.</p>
 <p>Dimensions come from historical surveys, conservation drawings, overlapping photographs and local point clouds, including Moshe Caine’s laser scan at St Helena. The position of individual objects, ornament and lighting involves interpretation. The whole building has yet to be checked against an independent survey.</p>
 ${collapse('Using the guide','<p>Drag to turn. Pinch or scroll to zoom. Tap the picture to hide or restore the controls and double-tap to return to the original view. Choose the grid for all '+spheres.length+' stops. Choose a guided tour from the list. Play tour advances automatically after each recording or timed reading. You can also select a single stop and use the arrows at your own pace. Choose All views in the list to leave the tour.</p><p>When a recording is available, press Play for narration and captions. Press the page icon for notes. Selecting a detail turns you towards the feature described.</p><p>Use the arrow keys to look around, [ and ] to change stops, G to browse views, R to reset, I for details and V to toggle controls.</p>')}
 ${collapse('Plans, surveys and further reading',Object.keys(references).map(reference).join(''))}
 ${collapse('Image, model and map credits',general)}
 ${collapse('Software and font licences',Object.entries(licences).map(([name,text])=>collapse(name,'<pre>'+esc(text)+'</pre>')).join(''))}
 </section>`
}
root.addEventListener('click',async e=>{
 if(!e.target.closest('button.database'))return
 const a=document.createElement('a')
 a.href=await asset('data/quarter.json');a.download='old-city-footprints.json'
 root.append(a);a.click();a.remove()
})
let release,current
function initial(){
 const [value,params]=location.hash.slice(1).replace(/^panorama-/,'').split('?')
 return [nearbyPanorama(value),new URLSearchParams(params).get('tour')||'']
}
function open(){
 const [next,routeId]=initial()
 if(next+'?'+routeId===current)return
 release?.()
 root.firstElementChild.innerHTML=spherePage(true)
 release=preparePanorama(root,next,{
   asset,thumb,routeId,credits:about,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
   change(id,tour){
     current=id+'?'+tour
     const suffix='#'+id+(tour?'?tour='+tour:'')
     document.title=byId[id].title+' · Church of the Holy Sepulchre · 360°'
     if(location.hash!==suffix)try{history.replaceState(null,'',location.href.split('#')[0]+suffix)}catch{}
   }
 })
}
window.addEventListener('hashchange',open)
open()
