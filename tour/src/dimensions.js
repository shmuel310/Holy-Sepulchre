// Source readings are fixed, while the adjacent model values come from
// exactly the same parameters that generate the building. The comparison
// image uses the camera of the matching stop at its native 3:2 aspect.
import {PerspectiveCamera} from 'three'
import {ringStations,shafts} from '../model/ring.mjs'
import {boundary,register120} from '../model/measures.mjs'
import {basket,lining,nicheDepth,portalOffset,ringDatum,shaftFoot} from '../model/observations.mjs'
import {pose,setCamera,project,station} from './studio.js'
import {atlasHere,drumDetail} from './studyLinks.js'
import {resource} from './engine.js'
import {references,measurementsButton} from './library.js'
import {icon} from './icons.js'
import portals from './portico.json'

const metres=(n,d=2)=>n.toFixed(d)+' m'
const extent=i=>Math.max(...boundary.map(p=>p[i]))-Math.min(...boundary.map(p=>p[i]))
const {Y,R,H,base}=lining
const radius=R*Math.sqrt(1-((base-Y)/H)**2)
const sizes=[
 {short:'Twin shafts',stop:'twin-shafts',area:'The Rotunda',title:'Two halves of a column?',
   group:['arch-bays','pier-cross','leaf-capital','above-edicule','gallery-vault'],
   type:'Restoration measurements',ref:'couasnon',pages:'Pages 28–31 · Plates XI and XIX',
   alt:'Two marble shafts in the north-east bay. The shorter one stands on the left.',
   body:'The shaft on the right is 55 mm longer. Charles Coüasnon noticed similar saw marks on the two stones. He proposed that a taller shaft had been cut in two and reused here.',
   values:[
    ['A · Left shaft','3.545 m',metres(shafts[3].length,3)],
    ['B · Right shaft','3.600 m',metres(shafts[2].length,3)],
    ['Left base diameter','1.170 m',metres(shafts[3].diameters[0],3)],
    ['Right base diameter','1.106 m',metres(shafts[2].diameters[0],3)]],
   note:'We used the recorded shaft dimensions directly. This accounts for the matching values. The bases under the shafts, their lean and the present capitals are reconstructed.'},
 {short:'Portals',stop:'portals',area:'The south entrance',title:'A pair of doorways',
   group:['courtyard','west-leaf','ladder'],type:'Scaled elevation',ref:'harvey',pages:'Plate V · South elevation',
   alt:'Two arched portals, one open and one walled up, with their centres marked.',
   body:'The two arches still reveal the rhythm of the original paired entrance. The line links their vertical axes at the same height above the courtyard.',
   values:[['Centre to centre','≈ 5 m',metres(2*portalOffset)]],
   note:'The printed elevation places the axes about five metres apart. The extra digits in the model locate the two openings consistently. They do not add precision to the drawing.'},
 {short:'Edicule',stop:'edicule',area:'The Rotunda',title:'Around the shrine',
   group:['chapel-of-the-angel','tomb','holy-light','stone-case','chapel-lamps','myrrh-bearers','tomb-marble','three-images','tomb-lamps','surviving-rock','year-1810'],
   type:'Published outline and section',ref:'ntua',pages:'Page 488 · Approximate overall dimensions',ref2:'shrine',pages2:'Figure 2 · Plan at 1.20 m',
   alt:'Horizontal section of the shrine. A line follows its length and another spans its outer walls.',
   body:'The Athens team describes the whole structure. We traced the walls on a separate plan cut 1.20 m above the chapel floor. The plan shows how the burial chamber turns away from the entrance axis.',
   values:[['A · Length','≈ 8.3 m',metres(extent(0))],['B · Width','≈ 5.5 m',metres(extent(1))]],
   note:'The model column gives the traced outline at this cut, excluding the projecting details. The two outlines are taken at different limits, so the difference cannot be read as survey error.'},
 {short:'Dome',stop:'rotunda',area:'The Rotunda',title:'Under the great dome',
   type:'Published estimate',ref:'chapels',pages:'Description of the Rotunda',
   alt:'Looking up past the lantern of the Edicule towards the oculus and its ring of golden rays.',
   body:'The span of the inner vault is smaller than the roof seen from outside. The dotted line joins two opposite points on the inner profile, just above the drum.',
   values:[['Inside span','≈ 20.5 m','≈ '+metres(radius*2,1)]],
   note:'We used overlapping photographs to set the vault profile. The published figure is an estimate. The two sources may describe slightly different heights on the curved surface.'},
 {short:'North aisle',stop:'arches-of-the-virgin',area:'The northern chapels',title:'The woven capital',
   group:['basket-capital','north-aisle','north-portico'],type:'Historical measurements',ref:'couasnon',pages:'Pages 43–44 · Shafts of the arcade',
   alt:'A dark shaft with a carved basket capital beneath the arches of the Virgin.',
   body:'Find the stone basket under the small arch. Beneath it, the shaft narrows towards the top. Coüasnon reported a range of lengths for the shafts in this arcade.',
   values:[['Shaft length','3.75–3.90 m',metres(basket.top-basket.base)],['Base diameter','≈ 0.57 m',metres(2*basket.r)]],
   note:'The range describes several columns. For the shaft shown we chose a value within that range using photographs and the relative heights of the arches.'},
 {short:'Rock tombs',stop:'rock-tomb',area:'Syriac chapel',title:'Two niches in the rock',
   group:['syriac-chapel'],type:'Nineteenth-century description',ref:'west',pages:'Page 323 · Depth of the open niches',
   alt:'Two dark cavities beyond an arch in the exposed bedrock.',
   body:'The small chamber beyond the chapel contains two deep niches. In the 1884 survey Charles Clermont-Ganneau described the depth in feet. The depth runs away from the viewer, into the rock.',
   values:[['Niche depth','≈ 5 ft','≈ '+metres(nicheDepth,1)]],
   note:'Five feet converts to 1.524 m. The reported value was approximate. The uneven edges, surviving depth and later paving are interpretations.'}
]
const pageFor=key=>sizes.findIndex(s=>s.stop===key||s.group?.includes(key))
export const hasDimension=key=>pageFor(key)>=0
const figure=(s,i)=>{
 const records=[]
 function line(a,b,name='',offset=0,hidden=false){
   a=a.slice(0,2);b=b.slice(0,2)
   const d=Math.hypot(b[0]-a[0],b[1]-a[1])
   const u=(a[1]-b[1])/d,v=(b[0]-a[0])/d
   const x=(a[0]+b[0])*.5+offset*u,y=(a[1]+b[1])*.5+offset*v
   records.push(`<path d="M${a.join(' ')} L${b.join(' ')}" stroke="#201811" stroke-width="11" opacity=".75" fill="none"/>
    <path d="M${a.join(' ')} L${b.join(' ')}" stroke="#ffe5a8" stroke-width="6" ${hidden?'stroke-dasharray="15 14"':''} fill="none"/>
    ${[a,b].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="#ffe4a7" stroke="#322719" stroke-width="5"/>`).join('')}
    ${name?`<circle cx="${x}" cy="${y}" r="39" fill="#302417" stroke="#ffe4a7" stroke-width="4"/><text x="${x}" y="${y+17}" font-family="Sans" font-weight="600" font-size="49" fill="#ffebbe" text-anchor="middle">${name}</text>`:''}`)
 }
 const cam=new PerspectiveCamera(),stop=station(s.stop)
 setCamera(cam,pose(stop.pos,stop.look,stop.fov),1500,1000)
 const xy=p=>project(cam,p,1500,1000)
 let w=1500,h=1000,file='views/'+s.stop
 if(i===0){
   for(let index of [3,2]){
     const {x,z,a}=ringStations.find(q=>q.index===index)
     const b=ringDatum+shaftFoot
     const slope=index===3?.051:.042
     line(xy([x,b,z]),xy([x-slope*Math.sin(a),b+shafts[index].length,z-slope*Math.cos(a)]),index===3?'A':'B',index===3?-70:70)
   }
 }else if(i===1){
   const [x,y,z]=portals.frameOriginInChurch
   line(xy([x-portalOffset,y+4.985,z]),xy([x+portalOffset,y+4.985,z]))
 }else if(i===2){
   const {x,z,width,height,ppm}=register120
   w=width;h=height;file='plans/study120'
   line([x+Math.min(...boundary.map(p=>p[0]))*ppm,220],[x+Math.max(...boundary.map(p=>p[0]))*ppm,220],'A')
   line([1912,z+Math.min(...boundary.map(p=>p[1]))*ppm],[1912,z+Math.max(...boundary.map(p=>p[1]))*ppm],'B')
 }else if(i===3){
   let a=radius*Math.cos(.512),b=radius*Math.sin(.512)
   line(xy([-a,base,b]),xy([a,base,-b]),'',0,true)
 }else if(i===4){
   const {x,z,top,base}=basket
   line(xy([x,base,z]),xy([x,top,z]))
 }else{
   for(const [x,y] of [[575,611],[906,550]])records.push(`<circle cx="${x}" cy="${y}" r="42" stroke="#302417" stroke-width="12" fill="none"/><circle cx="${x}" cy="${y}" r="42" stroke="#ffe4a7" stroke-width="6" fill="none"/>`)
 }
 return `<div class="dm-figure" style="aspect-ratio:${w}/${h}"><img src="${resource('data/'+file+'.webp')}" alt="${s.alt}"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${records.join('')}</svg><button class="dm-toggle" aria-label="Show marks" title="Show marks" aria-pressed="true">${icon('focus')}</button></div>`
}
const cite=(source,pages)=>{
 const [author,title,,url]=references[source]
 return `<a href="${url}" target="_blank" rel="noopener noreferrer"><span><b>${author}</b><i>${pages}</i></span>${icon('leave')}<span class="sr">${title}</span></a>`
}
function body(i){
 const s=sizes[i]
 return `<div class="dm-top">
   <div class="dm-visual">${figure(s,i)}<p>${s.area} · ${i===2?'Model section':'Model view'}</p></div>
   <div class="dm-text">
    <div class="subtext">${s.type}</div><h3>${s.title}</h3>
    <p>${s.body}</p>
    <table><thead><tr><th scope="col">Feature</th><th scope="col">Source</th><th scope="col">Model</th></tr></thead>
     <tbody>${s.values.map(([key,val,model])=>`<tr><th scope="row">${key}</th><td>${val}</td><td>${model}</td></tr>`).join('')}</tbody>
    </table>
    <p class="dm-note">${s.note}</p>
    <div class="dm-citations">${cite(s.ref,s.pages)}${s.ref2?cite(s.ref2,s.pages2):''}</div>
    ${i===0&&atlasHere()?'<div class="dm-study"><a class="dm-link dm-supports" href="supports.html" target="_blank" rel="noopener"><span><b>Inspect the Rotunda arcade</b><i>Turn and measure 10 columns and 6 piers</i></span>'+icon('leave')+'</a><a class="dm-link dm-drum" href="'+drumDetail(18)+'" target="_blank" rel="noopener"><span><b>See the arches above the arcade</b><i>Compare the profiles with 35 photo details</i></span>'+icon('leave')+'</a></div>':''}
    <button class="dm-visit" data-place="${s.stop}">${icon('orbit')} Visit this stop ${icon('arrow')}</button>
   </div>
  </div>`
}
export function dimensionPage(place){
 const index=Math.max(0,pageFor(place))
 return `<div class="dm-strip" aria-label="Choose an example">${sizes.map((s,i)=>`<button data-dm="${i}" aria-pressed="${index===i}">${s.short}</button>`).join('')}</div>
  <div class="modal-scroll dm-content"><div class="dm-inner">${body(index)}</div>
   ${measurementsButton()}<p class="dm-foot">The model brings together several dates and sources. Only the published figures describe the measurements recorded by their authors. The free ruler measures the reconstruction.</p></div>`
}
export function prepareDimensions(modal){
 const el=selector=>modal.querySelector(selector)
 const entries=[...modal.querySelectorAll('[data-dm]')]
 function centre(button){
   const strip=el('.dm-strip')
   strip.scrollLeft=button.offsetLeft-(strip.clientWidth-button.offsetWidth)*.5
 }
 function attach(){
   const b=el('.dm-toggle')
   b.onclick=()=>{
     const show=b.getAttribute('aria-pressed')!=='true'
     b.setAttribute('aria-pressed',String(show))
     el('.dm-figure').classList.toggle('dm-off',!show)
   }
 }
 entries.forEach((button,i)=>{
   button.onclick=()=>{
     for(const q of entries)q.setAttribute('aria-pressed',String(q===button))
     el('.dm-inner').innerHTML=body(i)
     el('.dm-content').scrollTop=0
     centre(button);attach()
   }
   button.onkeydown=e=>{
     if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
     e.preventDefault()
     const j=e.key==='Home'?0:e.key==='End'?entries.length-1:(i+(e.key==='ArrowLeft'?-1:1)+entries.length)%entries.length
     entries[j].focus({preventScroll:true});entries[j].click()
   }
 })
 centre(el('[data-dm][aria-pressed=true]'));attach()
}
