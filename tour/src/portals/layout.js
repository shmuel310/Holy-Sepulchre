import {offsets} from './distance.js'
import {icon} from '../icons.js'
import {subjects,fieldNames,spots,register,shot,comparisons,selectedGroup} from './details.mjs'
import {locations} from './fabric.mjs'
import {active,wall,base} from './wall.mjs'
import {ids,views,layers,release,examples,samples,displays,depth} from './records.mjs'
export const button=(k,label,ico='',extra='')=>`<button type="button" data-pv="${k}" ${extra}>${ico?icon(ico):''}${label?'<span>'+label+'</span>':''}</button>`
const compact=(k,label,ico)=>button(k,'',ico,`title="${label}" aria-label="${label}"`)
const options=map=>Object.entries(map).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')
const select=(k,text,map)=>`<label class="pv-select"><select aria-label="${text}" data-pv-field="${k}">${options(map)}</select>${icon('arrow')}</label>`
const choose=(key,group,title,ico={})=>`<div class="pv-choice" role="group" aria-label="${title}">${Object.entries(group).map(([v,s])=>button(key+'-'+v,s,ico[v])).join('')}</div>`
const href=(url,text)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${text}</a>`
const cameras=ids.map(id=>views[id])
const guide=Object.fromEntries(examples.map(([title],i)=>[i,title]))
export function attribution(view){
 return href(view.href,view.author)+' · '+view.date+' · '+href(view.licence,'CC BY-SA 4.0')
}
const photos=`<div class="pv-photos" data-pv-box="photos">
  <div class="pv-minihead"><b>Viewpoint</b><span data-pv-text="counter"></span></div>
  <div class="pv-strip" role="group" aria-label="Courtyard cameras">
   ${cameras.map(v=>`<button type="button" data-pv="view-${v.key}" title="${v.name}" aria-label="${v.name}" style="--frame:${v.i*25}%"><i></i></button>`).join('')}
  </div>
  ${choose('display',displays,'Image layers')}
  <div class="pv-smallrow">${button('edge','Outlines','layers')}${release.threeRT?button('light','ThreeRT','rays','title="Compare reflected light with the full-detail render"'):''}</div>
  <label class="pv-under">Click to inspect</label>
  ${select('read','Photo measurement method',samples)}
  <div class="pv-photo-info" data-pv-text="method"></div>
 </div>`
const stone=`<div class="pv-stone" data-pv-box="stone" hidden>
 <div class="pv-minihead"><b>Surface</b><span data-pv-text="mesh"></span></div>
 ${choose('finish',layers,'Surface to inspect',{model:'cupola',ivory:'orbit',depth:'cloud',error:'compare'})}
 <div data-pv-box="sun" class="pv-sun"><span>Light</span>${choose('sun',{0:'Left',1:'Right',2:'Low'},'Light angle')}</div>
 <div class="pv-photo-info" data-pv-text="surface"></div>
 <div class="pv-ramp" data-pv-box="ramp" hidden><div></div><span>0</span><span>35</span><span>80</span><span>200+ mm</span></div>
 <div class="pv-under">Section cut</div>
 ${choose('axis',{0:'Off',1:'X',2:'Y',3:'Z'},'Section axis')}
 <div class="pv-cut" data-pv-box="cut" hidden>
  <label><span data-pv-text="cut"></span><output data-pv-text="level"></output></label>
  <div><input aria-label="Section level in metres" type="range" step=".005" data-pv-field="level">${compact('flip','Reverse the cut','swap')}</div>
 </div>
</div>`
const rungNames={0:'1 · Lowest rung',1:'2 · Second rung',2:'3 · Middle rung',3:'4 · Fourth rung',4:'5 · Highest rung',
  5:'West rail · first to last',6:'East rail · first to last'}
const detail=`<div data-pv-box="detail" class="pv-detail" hidden>
 <div class="pv-minihead"><b>Photographic detail</b><span data-pv-text="sequence"></span></div>
 ${select('detail','Photograph and date',{})}
 <div class="pv-dates">
  ${button('align','Compare dates','split')}${button('lift','Lift shadows','daylight')}
 </div>
 <div class="pv-flags" role="group" aria-label="Comparison marks">
   ${Object.values(fieldNames).map((t,i)=>button('mark-'+i,t)).join('')}
 </div>
 <div data-pv-text="offset" class="pv-photo-info"></div>
 ${offsets}
 <div class="pv-under">Compare spans</div>
 <div data-pv-box="rung">${select('rung','Rung or rail',rungNames)}</div>
 <div data-pv-text="pairs"></div>
 <div data-pv-text="stability" class="pv-photo-info"></div>
</div>`
export function detailInfo(s){
 const {result,omission,fit,stats,photo}=comparisons(s)
 const {index,list,ladder,data}=shot(s)
 const aligned=active(s)
 const optionsByKey=Object.fromEntries(list.map((id,j)=>{
   const c=register.cameras[id]
   return [id,String(j+1).padStart(2,'0')+' · '+c.date+' · '+c.author]
 }))
 const fine=selectedGroup(s)
 const rows=result.map(({which,name,value})=>`<button type="button" data-pv="pair-${which}" aria-pressed="${fine===which}"><span>${name}</span><b>${value.toFixed(3)} m</b></button>`).join('')
 const range=omission?'Omit one camera at a time and the fitted span runs from '+omission[0].toFixed(3)+' to '+omission[1].toFixed(3)+' m.':
  'Measured along the rail from the lowest to highest rung. The timber extends beyond both.'
 const stability=range+(ladder?' The six fitting cameras share two main viewpoints.':' Thirteen cameras share the elevation scale.')
 const current=stats.errors.slice().sort((a,b)=>a-b)
 const median=(current[current.length/2]+current[current.length/2-1])/2
 const offset=aligned?'Drag to compare the wall against the March 2014 photograph. The ladder and railing stand in front of the wall, so a change in camera angle can shift their outlines.':fit?'White rings mark the photograph. The median offset of '+(ladder?'ten rung ends':'all four corners')+' is '+median.toFixed(2)+' px.':
   'This date was left out of the fit. The rung ends differ by '+stats.median.toFixed(1)+' px at the median. The '+data.nearby[s.detail].residual.n+' nearby masonry observations differ by '+data.nearby[s.detail].residual.median.toFixed(1)+' px.'
 return {options:options(optionsByKey),index,list,ladder,rows,offset,stability,
   credit:(aligned?href(register.cameras[base].source,'Zairon · 2014')+' / ':'')+href(photo.source,'<bdi>'+photo.author+'</bdi>')+' · '+photo.date+' · '+href('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}
}
const film=`<div class="pv-gallery">
 <div class="pv-toolbar">
  <div data-pv-box="photos">${select('camera','Camera position',Object.fromEntries(cameras.map(v=>[v.key,v.name])))}</div>
  <div data-pv-box="detail" hidden>${select('subject','Architectural comparison',subjects)}</div>
  <div data-pv-box="stone" hidden>${select('pose','Façade detail',Object.fromEntries(Object.entries(locations).map(([k,v])=>[k,v.name])))}</div>
  ${compact('prev','Previous view','prev')}${compact('next','Next view','arrow')}
  <span data-pv-text="zoom"></span>
 </div>
 <div class="pv-stage" data-pv-stage>
  <canvas tabindex="0" aria-label="South façade. Drag to move. Use arrow keys to adjust the view, plus and minus to zoom, Enter to mark the centre."></canvas>
  <div class="pv-caption" data-pv-box="split"><span data-pv-text="left">Photograph</span><span data-pv-text="right">Reconstruction</span></div>
  <div class="pv-divider" data-pv-box="divider" hidden>
   <button type="button" data-pv="handle" role="slider" aria-label="Image divider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="48" aria-orientation="horizontal">${icon('split')}</button>
  </div>
  <div class="pv-status" role="status" aria-live="polite" data-pv-text="status" hidden></div>
  <div class="pv-tools">
   ${compact('pan','Toggle rotate and pan','drag')}${button('minus','−','','aria-label="Zoom out" title="Zoom out"')}
   ${compact('plus','Zoom in','plus')}${compact('reset','Reset this view','reset')}${compact('focus','Fill the screen','full')}
  </div>
  <div class="pv-float" data-pv-text="float" hidden></div>
 </div>
 <div class="pv-foot"><span data-pv-text="credit"></span><span data-pv-text="help"></span></div>
</div>`
const bibliography=`<details class="pv-evidence">
 <summary>How to read the measurements</summary>
 <div class="pv-sources">
  <div><h4>Scale and reference</h4>
   <p>Sixteen estimates from ${href('https://archive.org/details/churchofholysepu0000harv','William Harvey’s 1935 south elevation, Plate V')} give the photographic model its scale. Each mark uses an assumed depth. The average offset in the plane of the drawing is 97 mm, with a maximum of 161 mm. The fit shares inputs with the model.</p>
   <p>All positions use metres. In the church frame X points east, Y up from the main floor and Z south. The elevation frame has its origin at (20, 0, 24.165). A ruler gives a straight line through space. Points behind other surfaces stay visible as labels.</p>
   <p>Ten references place a separate 2018 photograph. The remaining 20 checks differ by 4.23 pixels at the median. These image offsets do not give a real-world tolerance.</p>
  </div>
  <div><h4>Points and stone</h4>
   <p>The reconstruction uses 32 cameras. We traced 29,424 observations of 4,306 features. Four network views here share 1,356 tracks at 1,320 distinct locations. Several records can refer to one location. The change after omitting one camera is a sensitivity test. Of 2,821 displayed observations, 102 shift the fit by over 100 mm.</p>
   <p>The five photographs have ${release.valid.toLocaleString('en-US')} valid surface samples from the 16,110,299-triangle church. Every reading uses the fine model. ${release.threeRT?'The ThreeRT option uses a smaller scene for reflected light. It contributes no measurement data.':''}</p>
   <p>In <b>Details</b>, white rings are visual readings in the original photographs. The mint line joins fitted positions projected back into each view. The gold line follows the corresponding model corners. Residuals use pixels in the source file. Corner and rung marks were read manually.</p>
   <details><summary>Comparing the ladder across dates</summary>
    <p><b>Compare dates</b> aligns each photograph with a 5 March 2014 view by Zairon. The registration uses a plane fitted to ${wall.plane.retainedMm.n.toLocaleString('en-US')} photo points in the masonry beside the ladder. Each end of a rung is projected separately. The rings mark the photographs. The mint lines show where the 2014 reconstruction would appear from each camera.</p>
    <p>Because the ladder projects from the wall, the slider can show a step even between photographs taken on the same day. Changes in perspective, occlusion and the choice of a mark affect the comparison. The three 2025 cameras are too close in angle to determine a second reliable 3D pose. The measures still refer to the 2014 fit or the church model.</p>
    <p>Choose <b>Lift shadows</b> to brighten dark stone. Turn off all three sets of marks for an unobstructed comparison. The saved reading keeps the source pixels and records the wall transformation.</p>
   </details>
   <p>The 3D ruler uses the close-up camera position. At four camera locations, part of a building across the courtyard overlaps the estimated viewpoint. In those views the 3D ruler clips the immediate foreground. The original photographs and all measured positions stay unchanged.</p>
   <p>The 931,088 photo points map to ${depth.distinctFaces.toLocaleString('en-US')} distinct triangles. A ray enters at local Z = 1.1 m and travels to −2.4 m. Positive shift means the model is nearer the courtyard. The median absolute shift is 21.4 mm. A ray span and the shortest distance to the isolated façade answer different questions.</p>
  </div>
  <div><h4>Photographs</h4>
   ${cameras.map((v,i)=>`<p>${i+1}. ${href(v.href,v.title)}<br>${attribution(v)}${i?'':' · Half size'}</p>`).join('')}
   <p>Wikimedia Commons. The thumbnails are cropped. Photo-derived points, image comparisons and annotated exports are shared under ${href('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}. The image register lists the other contributors.</p>
   <details><summary>Detail crops and image register</summary>
   ${Object.entries(register.cameras).map(([k,c])=>`<p>${k} · ${href(c.source,c.file)}<br>${c.author} · ${c.date}</p>`).join('')}
   <p>All detail crops preserve the original pixel grid and use WebP compression. Data from each date remain separate for the ladder. Nearby masonry checks reuse observations in the camera network.</p></details>
  </div>
 </div>
</details>`
export function portalLayout(){
 return `<section class="modal-scroll pv">
 <div class="pv-top">
   <div role="group" aria-label="Study view">${button('page-photos','Photographs','photo')}${button('page-stone','3D elevation','orbit')}${button('page-detail','Details','zoom')}</div>
   <div>${button('copy','Copy view','link')}${button('save','Save image','save')}</div>
 </div>
 <div class="pv-body">
  ${film}
  <aside>
   ${photos}${stone}${detail}
   <div class="pv-reading">
    <div class="pv-minihead"><b>Measure</b>${button('clear','Clear','reset')}</div>
    ${select('example','Guided measurements',{'-1':'Choose a measurement',...guide})}
    <div data-pv-text="reading"></div>
   </div>
   <div class="pv-story" data-pv-text="story"></div>
  </aside>
 </div>
 <div class="pv-message" data-pv-text="notice" role="status" aria-live="polite" hidden></div>
 ${bibliography}
</section>`
}
