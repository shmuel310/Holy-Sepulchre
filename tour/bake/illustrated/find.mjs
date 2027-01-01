import {areas} from '../../src/sphereStops.mjs'
import {byId,previewLayout as sheet} from '../../src/stops.mjs'

export function findView(embed,href){
 const photo=embed('tour/dist/data/postcards.webp')
 const sizes='background-size:'+sheet.columns*100+'% '+sheet.rows*100+'%;aspect-ratio:'+sheet.width+'/'+sheet.height
 function entry(id,area){
   const {index,title,side}=byId[id]
   const x=100*(index%sheet.columns)/(sheet.columns-1)
   const y=100*Math.floor(index/sheet.columns)/(sheet.rows-1)
   return `<li data-stop="${id}" data-area="${area}">
    <a href="${href(id)}" data-model="${href(id)}" data-sphere="${href(id,true)}" target="_blank" rel="noopener">
     <span class="mini" aria-hidden="true" style="background-position:${x}% ${y}%"></span>
     <span><b>${title}</b><small>${side}</small></span>
     <span class="arrow" aria-hidden="true">↗</span>
    </a></li>`
 }
 return `<style>.mini{background-image:url("${photo}");${sizes}}</style>
 <section id="find">
 <div class="find-title"><h3>Find a viewpoint</h3>
 <select id="find-mode" aria-label="Open viewpoints in"><option value="model">Open in 3D</option><option value="sphere">Open in 360°</option></select></div>
 <div class="find-row">
   <label for="letters">Name or place
   <input id="letters" type="search" placeholder="Try “Calvary” or “lamp”" autocomplete="off" maxlength="80" aria-controls="found"></label>
   <label for="zone">Area
    <select id="zone" aria-controls="found"><option value="">All areas</option>
    ${areas.map(([area],i)=>'<option value="'+i+'">'+area+'</option>').join('')}</select>
   </label>
   <button id="reset-list">Reset</button>
 </div>
 <p id="result-count" role="status"></p>
 <ol id="found">${areas.map(([,ids],i)=>ids.map(k=>entry(k,i)).join('')).join('')}</ol>
 <button id="more-views" hidden></button>
 </section>`
}
