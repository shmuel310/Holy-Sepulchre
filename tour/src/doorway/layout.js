import {icon} from '../icons.js'
import {cameras,controls,examples,licence,modes,pages,flips} from './records.mjs'
import {classes,residuals} from './marble.mjs'
const symbols={relief:'orbit',photos:'photo',section:'layers'}
const names={relief:'Carving',photos:'Photos',section:'Opening'}
const link=(url,name)=>`<a rel="noopener noreferrer" target="_blank" href="${url}">${name}</a>`
export function credit(c,long=false){
 const author=c.author.replace(/ from .+$/,'')
 return `${link(c.url,long?c.file:author)}${long?' · '+c.author:''} · ${c.year} · ${link(c.terms,c.licence)}`
}
const action=(a,name,symbol='',cls='')=>`<button type="button" class="${cls}" data-d-action="${a}">${symbol?icon(symbol):''}<span>${name}</span></button>`
const tool=(a,name,token)=>`<button type="button" data-d-action="${a}" aria-label="${name}" title="${name}">${token}</button>`
const list=(name,values,labels)=>values.map((v,i)=>`<button type="button" data-d-${name}="${v}" aria-pressed="false">${labels[i]}</button>`).join('')
const color=['#cda685','#ec9631','#63bcb4','#1e7d7d','#3e9990','#b5c284','#efa53f','#d04829']
const swatches=(labels,index)=>labels.map((label,i)=>`<li><i style="background:${color[index+i]}"></i>${label}</li>`).join('')
export const scenes=[
 {label:'The carved arch',center:[-.04,1.54,.042],size:[1.62,1.67],az:-.095,tilt:.035,
  text:'The three women face Gabriel across a low opening. Follow the carved scroll from the left jamb to the red cross at the centre.'},
 {label:'Entire surround',center:[-.04,1.23,.034],size:[1.64,2.35],az:0,tilt:0,
  text:'Looking west from the Chapel of the Angel, the burial chamber lies beyond this doorway. Only the carved surround is isolated here.'},
 {label:'The three women',center:[-.489,1.35,.134],size:[.54,.87],az:.18,tilt:-.06,
  text:'The three figures stand against the south jamb. The inscription above the group identifies the women who came to the Tomb.'},
 {label:'Scroll and cross',center:[-.208,1.522,.16],size:[.872,.576],az:0,tilt:.055,
  text:'The marble scroll bends towards the opening beneath the winged head. A red cross marks the crown. Change the light to read the folds.'},
 {label:'The upper figure',center:[-.043,1.918,.179],size:[.89,.82],az:-.23,tilt:.12,
  text:'Leaves fan out behind the central figure. Narrow shadows cast by the projecting edges can help separate the carving from its photographic colour.'},
 {label:'Gabriel',center:[.413,1.334,.135],size:[.54,.82],az:-.27,tilt:.06,
  text:'Gabriel stands on the north side. Visitors often hide this panel in the photographs. Try the evidence view to see where symmetry helped fill gaps.'},
 {label:'Vessels and birds',center:[-.04,1.84,.103],size:[1.458,.858],az:0,tilt:0,
  text:'The vessels look roughly paired. The two birds are much harder to match across camera angles. Compare their fitted positions in Photos.'}
]
const legend=`<div class="dw-key" data-d-legend="support" hidden>
 <ul>${swatches(['Inferred','Symmetry assisted','Photo support','Stronger support'],0)}</ul>
 <p>Two or more photo depth maps support each teal sample. Dark teal requires at least three and stronger agreement. Grey lies outside the labelled face.</p>
 </div><div class="dw-key" data-d-legend="difference" hidden>
 <ul>${swatches(residuals,4)}</ul>
 <p>Distance east or west between the front surface and the retained input depth. Grey areas have no comparison. The model uses these same photographs.</p>
 </div>`
const evidence=`<details class="dw-notes">
 <summary>How to read the evidence</summary>
 <p>The chapel floor in the model is 112 mm above the Rotunda floor. Heights here start at the chapel floor. A metre in this study uses the same estimated scale as the church.</p>
 <p>Five overlapping photographs supplied depth estimates. Of 304,987 samples on the frontal grid, 159,594 retained direct support, 32,690 were assisted by symmetry and 112,703 were inferred.</p>
 <p>Samples are 2 mm apart. At each supported location the difference compares the input depth before cleanup with the foremost model surface. Projecting mouldings can stand well ahead of the relief. The median absolute difference is 2.91 mm across supported locations.</p>
 <p>The fitted points use 54 hand observations of 13 features. The small photo matches are a separate set of 497 features. Their median projection residual is 0.52 pixels across 1,478 observations in five photographs. The view through both doors has a separate camera.</p>
 <p>Leaving one view out refits each marked point at the remaining fixed cameras. The change describes sensitivity to the selected photos. Absolute accuracy requires independent measurements.</p>
 <p>ThreeRT uses 24 passes, a second reflection and up to 720,000 triangles per view. Each 4K render is projected through its fitted lens at the photo’s study resolution. Points always come from the full geometry or the indicated photo fit.</p>
 <p>For a closer look, select the drawing and use the arrow keys, Shift with arrows, +, − and 0. Enter marks the centre. On a touch screen, pinch to zoom and use two fingers to pan.</p>
</details>`
const credits=`<details class="dw-notes"><summary>Sources and credits</summary>
 <p>Church of the Holy Sepulchre · Jerusalem. The six study copies below were oriented or scaled from their Wikimedia Commons originals.</p>
 <ol>${cameras.map(c=>`<li>${credit(c,true)}</li>`).join('')}</ol>
 <p>Photographic derivatives, the coloured carving and study renders are shared under ${link(licence,'CC BY-SA 4.0')}. Masks, perspective registration, approximate exposure adjustments and reduced preview crops were used for the study.</p>
 <p>Scale reference · ${link('https://doi.org/10.3390/heritage5010004','Lampropoulos and colleagues, Heritage 2022, figure 2')}, ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}. The published section is registered to the model. Carved details are estimates.</p>
</details>`
const frame=`<div class="dw-left">
 <div class="dw-canvas">
  <canvas tabindex="0" role="application" aria-label="Carved doorway. Drag to rotate. Hold Shift to pan. Scroll to zoom and select two points to measure." class="dw-view"></canvas>
  <div class="dw-image" hidden><div class="dw-photo-wrap"><div class="dw-render"></div><div class="dw-source"></div><canvas class="dw-outlines"></canvas></div>
   <div class="dw-split" role="slider" tabindex="0" aria-label="Photograph on the left" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span>${icon('swap')}</span></div>
  </div>
  <svg class="dw-marks" aria-hidden="true"></svg>
  <div class="dw-chips"><span></span><span></span></div>
  <div class="dw-distance"><span></span><i></i></div>
  <div class="dw-spinner" hidden role="status"></div>
  <div class="dw-alert" hidden><span></span>${action('retry','Try again','reset')}</div>
  <button type="button" class="dw-enlarge" data-d-action="wide" aria-label="Enlarge drawing" title="Enlarge drawing" aria-pressed="false">${icon('full')}</button>
 </div>
 <div class="dw-tools">
  <div class="dw-mode">${tool('orbit','Rotate carving',icon('orbit'))}${tool('pan','Pan view',icon('drag'))}${tool('measure','Place two points',icon('ruler'))}</div>
  <span class="dw-hint"></span>
  <div class="dw-zoom">${tool('minus','Zoom out','<span>−</span>')}${tool('reset','Reset view',icon('reset'))}${tool('plus','Zoom in',icon('plus'))}</div>
 </div>
 <div class="dw-banner" role="status" aria-live="polite"></div>
</div>`
const reliefPanel=`<section data-d-side="relief">
  <div class="dw-switch dw-four" aria-label="Surface">${list('mode',modes,['Colour','Raking light','Evidence','Difference'])}</div>
  <label class="dw-preset">Detail<select data-d-input="detail">${scenes.map((p,i)=>`<option value="${i}">${p.label}</option>`).join('')}</select></label>
  <p class="dw-caption"></p>
  <div class="dw-light">
   <label for="dw-light">${icon('daylight')} Light direction</label>
   <output for="dw-light"></output>
   <input type="range" id="dw-light" min="0" max="360" value="133" step="1" data-d-input="light" aria-label="Light direction in degrees">
  </div>
  ${legend}
 </section>`
const photoPanel=`<section data-d-side="photos" hidden>
 <div class="dw-strip">${cameras.map(c=>`<button type="button" data-d-view="${c.key}" title="${c.title}" aria-label="${c.index+1} · ${c.title}" aria-pressed="false"><canvas width="124" height="142"></canvas><b>${c.index+1}</b></button>`).join('')}</div>
 <div class="dw-photo-heading"><strong></strong><small></small></div>
 <div class="dw-credit"></div>
 <div class="dw-pair"><div class="dw-switch">${list('flip',flips,['Compare','Photo','Render'])}</div>
   <select aria-label="Rendered layer" data-d-input="layer"><option value="model">Full model</option><option value="threert">ThreeRT</option></select>
 </div>
 <div class="dw-checks">
  <label><input type="checkbox" data-d-input="outlines"> Edges</label>
  <label><input type="checkbox" data-d-input="marks"> Fitted marks</label>
  <label><input type="checkbox" data-d-input="tracks"> Matches</label>
 </div>
 <p class="dw-photo-note"></p>
 <p class="dw-note dw-qualifier">A tap on either side measures the model behind the photo. People and later changes to the chapel can hide it.</p>
</section>`
const sectionPanel=`<section data-d-side="section" hidden>
 <div class="dw-switch">${list('cut',['line','cut'],['Mark the height','Cut above'])}</div>
 <div class="dw-level">
  <label for="dw-height">Above the chapel floor</label><output for="dw-height"></output>
  <input type="range" id="dw-height" min="960" max="1310" step="5" value="1200" data-d-input="height">
 </div>
 <div class="dw-profile"></div>
 <div class="dw-band-legend">${action('lip','Under the lip') .replace('</button>','<b></b></button>')}${action('through','Straight through').replace('</button>','<b></b></button>')}</div>
 <p class="dw-note dw-direction">Look west from the chapel. Select a width to mark its projection. The darker band continues through both ends.</p>
 <p class="dw-note dw-cut-note" hidden>Hatching shows a cut through the model. Select the stone below to measure. The coloured bands show the view west at this height.</p>
 <p class="dw-note dw-closed" hidden>The model closes between 1.240 and 1.245 m. A published section still shows the passage at 1.30 m. Avoid using these estimates for clearance.</p>
 ${action('plan','Compare the published plans','map','dw-link')}
 </section>`
const ruler=`<section class="dw-reading">
  <div class="dw-ruler-title"><strong>${icon('ruler')} Ruler</strong>
    <button type="button" data-d-action="clear">Clear</button></div>
  <div class="dw-ruler-field"><select aria-label="Choose a measurement" data-d-input="example">
    <option value="">Choose a measurement</option>
    ${examples.map(([label],i)=>`<option value="${i}">${label}</option>`).join('')}
    </select></div>
  <div class="dw-points"></div>
  <div class="dw-total" aria-live="polite"></div>
  <div class="dw-stats"></div>
  <div class="dw-actions">
    ${action('launch','See in 3D','layers','dw-primary')}
    ${action('save','Save','save')}
  </div>
  <div class="dw-save-row">
    <small>Model scale is estimated. Measurements are for study.</small>
    ${action('copy','Copy link','link','dw-link')}
  </div>
  <div role="status" class="dw-copy-status"></div>
  <input class="dw-address" type="text" aria-label="Link to this doorway view" readonly hidden>
 </section>`
export function doorLayout(){
 return `<div class="modal-scroll dw" data-page-view="relief">
  <div class="dw-tabs" role="group" aria-label="Doorway studies">${pages.map(k=>`<button type="button" data-d-page="${k}" aria-pressed="false">${icon(symbols[k])}${names[k]}</button>`).join('')}${action('visit','Visit the chapel','walk','dw-visit')}</div>
  <div class="dw-desk">
   ${frame}
   <aside class="dw-side">
     ${reliefPanel}${photoPanel}${sectionPanel}${ruler}
     <details class="dw-notes dw-index"><summary>13 fitted points</summary>
       <p>Choose two marks to compare. Each was identified by hand in three to five views.</p>
       <div>${controls.map((m,i)=>`<button type="button" data-d-control="${i}"><span>${i+1}</span>${m.label}</button>`).join('')}</div>
     </details>
     ${evidence}${credits}
   </aside>
  </div>
 </div>`
}
