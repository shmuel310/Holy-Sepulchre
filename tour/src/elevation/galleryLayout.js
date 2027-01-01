import {icon} from '../icons.js'
import {themes} from './relief.mjs'
import {labelOf,source,rows,data,span,mm,subject} from './galleryData.mjs'
import {dist} from './casting.mjs'
const clean=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function button(key,name,pic='',text=name){
 return `<button type="button" data-mt="${key}" title="${name}" aria-label="${name}">${pic?icon(pic):''}${text?'<span>'+text+'</span>':''}</button>`
}
const small=(k,s,i)=>button(k,s,i,'')
export function metalLayout(full=false){
 const nav=[['colour','Metal','layers'],['plaster','Plaster','cupola'],
   ['compare','Compare','compare'],['source','Photograph','photo']]
 const options=themes.map(([a,b,title])=>`<optgroup label="${title}">${Array.from({length:b-a+1},(_,j)=>
    `<option value="${a+j}">${labelOf(a+j)}</option>`).join('')}</optgroup>`).join('')
 return `<section class="mt" aria-label="Edicule metalwork">
 <div class="mt-stage">
   <div class="mt-plane">
    <canvas width="16" height="9" tabindex="0" role="application" aria-label="Metalwork. Drag to turn. Use arrow keys to rotate or Shift and arrows to pan. Plus and minus zoom. Choose a part with the menu or the bracket keys."></canvas>
    <div class="mt-head"><div class="mt-lens" role="group" aria-label="Appearance">${nav.map(([k,n,p])=>button(k,n,p)).join('')}</div>${small('expand','Enlarge view','full')}</div>
    <div class="mt-note" role="status" aria-live="polite">Opening the metalwork…</div>
    <div class="mt-tool">
      <div class="mt-unit"><span class="mt-scale"></span><span data-mt-value="power"></span></div>
      <div class="mt-group">${small('pan','Pan instead of turn','drag')}${button('minus','Zoom out','','−')}${small('plus','Zoom in','plus')}${small('home','Show the whole arch','reset')}</div>
    </div>
    <div class="mt-divider" hidden><input type="range" min="0" max="100" aria-label="Photograph on the left, 3D model on the right" value="48"><i></i><span>${icon('split')}</span></div>
    <div class="mt-key" hidden><span>2018 photo</span><span>3D study</span></div>
    <div class="mt-legend" hidden><span>Fitted</span><span>Original model</span></div>
    <div class="mt-progress" hidden></div>
   </div>
   <div class="mt-adjust">
      <label class="mt-sun">${icon('daylight')}<span>Light</span><input aria-label="Studio light angle" type="range" min="-156" max="156" value="-48" step="2"><output>−48°</output></label>
      ${button('marks','Outline the thirteen oval paintings','focus','Outlines')}
      ${button('save','Save an image with the viewpoint','save','PNG')}
   </div>
 </div>
 <aside class="mt-shelf">
   <div class="mt-row">
     ${small('prev','Previous object','prev')}
     <select aria-label="Part of the arch"><option value="0">Whole arch</option>${options}</select>
     ${small('next','Next object','arrow')}
   </div>
   <div class="mt-choice"><div><span data-mt-value="kind"></span><h3 data-mt-value="name"></h3></div>
     ${button('solo','Hide the other pieces','layers','Isolate')}</div>
   <div class="mt-story"></div>
   <div class="mt-walk">
     <b>Look closer</b>
     <div>${button('panel','View the central painting','','Painting')}${button('leaf','View the chase on the arch','','Scrollwork')}${button('light','View the red lamp','','Lamp')}</div>
   </div>
   <div class="mt-nav">
     ${button('link','Copy current view','link','Copy view')}
     ${button('data','Save readings and camera information','save','Data')}
   </div>
   <details class="mt-help">
    <summary>How to explore</summary>
    <p>Drag the object to turn it. Use a wheel, pinch or the zoom buttons to come closer. Choose the hand to move across the object. Tap any part to see it up close. Use the selector to reach an object behind another one.</p>
    <p>With the picture focused, the arrows rotate. Shift and the arrows pan. Use + and − to zoom, Home to reset and M for the outlines. The bracket keys [ and ] step through the parts. In Compare, drag the divider between the photograph and the reconstruction. The two views stay together when you zoom and pan.</p>
    <p>Plaster removes the painted surfaces and metallic reflections. Isolate hides the other parts. In the 3D views the scale is on the drawing plane. Perspective photographs have no constant scale across the image.</p>
    <p data-mt-value="status"></p>
   </details>
   <details class="mt-help"><summary>Sources and limits</summary>
     <p>${clean(source.author)}, <a href="${source.href}" target="_blank" rel="noopener">9 July 2018 photograph</a>, <a href="${source.licence}" target="_blank" rel="noopener">CC0 1.0</a>. A 4,210 × 1,910 crop supplies the comparison and the painted textures. Some glare and shadows remain.</p>
     <p>The frame positions use 73 observations in seven views dated 2017 to 2019. Another 102 observations from 2011 to 2015 and 13 from 2022 are separate comparisons. Earlier and later photographs show different arrangements of the lamps. The evidence does not establish when the fittings changed.</p>
     <p>The fitted positions share camera calibration and scale assumptions. Depth, gauge, sculpture, concealed attachments, colour and light are estimates. Use the main model for the tour ruler. No reading from this interpretation certifies an actual building dimension.</p>
     <p>Median image discrepancy for the same 73 points is ${data.summary.release.pixels[0].toFixed(2)} px for the original model and ${data.summary.fit.pixels[0].toFixed(2)} px after fitting. For each photographer in turn, removing that photographer’s observations and fitting again gives a median of ${data.summary.excluded.pixels[0].toFixed(2)} px on the omitted observations. The original camera calibrations and reference template are retained.</p>
     ${full?'<p><a href="east-study.glb" download>Editable GLB</a> · <a href="east-study.md">Model notes</a></p>':''}
   </details>
 </aside>
 </section>`
}
export function metalNotes(id){
 const line=(a,b)=>`<div><dt>${a}</dt><dd>${b}</dd></div>`
 if(!id)return `<p>Above the doorway into the Edicule, thirteen small paintings follow the curve of a gilded arch. Below them, nine silver lamps hang from fine chains.</p>
 <dl>${line('First to last centre',span.toFixed(3)+' m')}${line('Modelled parts','36')}${line('Lamp arrangement','July 2018')}</dl>
 <p class="mt-tip">Choose a painting to inspect its position, or drag to turn the arch.</p>`
 if(id<=13){
   const o=rows[id-1],angle=o.angle*180/Math.PI
   const [w,h]=o.axes.map(t=>Math.round(2000*t))
   return `<p>${id===7?'The largest oval sits just above the cross. Light reflected from the glazing obscures part of the painting.':'The inner edge of the gilt rim sets the visible outline. Follow the two outlines to see how the fitted position differs from the tour.'}</p>
   <dl>${line('Fitted width × height',w+' × '+h+' mm')}${line('Tilt from vertical',Math.abs(angle).toFixed(1)+'° '+(angle>=0?'right':'left'))}
   ${line('Images · photographers',o.used+' · '+o.groups)}
   ${line('Median discrepancy',o.median.toFixed(2)+' px')}${line('Centre shift from tour',mm(dist(o.xyz,o.original)))}</dl>
   <p class="mt-tip">Removing one photographer at a time shifts this position by up to <b>${o.influence.toFixed(1)} mm</b>. This indicates sensitivity to the image selection. The actual uncertainty is unknown.</p>`
 }
 const note=id===20?'Raised leaves and paired scrolls repeat along the curved band. These details use the photographed pattern as a guide. The depth of the relief and the thickness of its backing are estimated.':
    id===21?'A cross rises over the centre of the hanging border. Its surface retains patches of the photographed chains. The construction behind the border is largely hidden.':
    id>=51?id===55?'The central lamp is lit in the July view. Look closely at the three chains, the openwork around the glass and the pendant cross. Light and reflections here are simulated.':
     'Three fine chains meet curved handles on a silver cup. The lamps are counted from the left in the photograph. Their spacing changes between photographs.':
    id>=41?'The pale taper sits in a small turned holder. Its visible length and tilt vary between photographs. The base and concealed attachment are inferred.':
    'A dark glass bowl rests on a turned metal support. Its reflections help identify the rim. The edge profile and the mounting behind the paintings are estimates.'
 return `<p>${note}</p><dl>${line('Reference','9 July 2018')}${line('Depth','Estimated')}</dl>
 <p class="mt-tip">Choose <b>Compare</b> to slide between the source photograph and the 3D study.</p>`
}
