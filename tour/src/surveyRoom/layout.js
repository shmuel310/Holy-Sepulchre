import {icon} from '../icons.js'
import {labels,names} from './geometry.mjs'
import {sections,presets,supportIds,sources} from './views.mjs'
const svg=(name,text)=>`${icon(name)}<span>${text}</span>`
const action=(a,text,name='',ext='')=>`<button type="button" data-hr="${a}" ${ext}>${name?svg(name,text):text}</button>`
const control=(a,name,label)=>`<button type="button" data-hr="${a}" title="${label}" aria-label="${label}">${icon(name)}</button>`
const choice=(k,values,label,notes=[])=>`<div class="hr-switch" role="group" aria-label="${label}">${values.map(([v,c,ico],i)=>action(k+'-'+v,c,ico,'aria-pressed="false" '+(notes[i]?'title="'+notes[i]+'"':''))).join('')}</div>`
const group=(key,text,content)=>`<div class="hr-set" data-hr-set="${key}"><div class="hr-key">${text}</div>${content}</div>`
const ramp=(id,title,min,max,step)=>`<input type="range" aria-label="${title}" data-hr-val="${id}" min="${min}" max="${max}" step="${step}">`
const opt=(key,label)=>`<option value="${key}">${label}</option>`
const bars=names.map((v,i)=>[i,labels[i]])
const modes=choice('mode',[['model','Model','orbit'],['stereo','Photos','photo'],['lidar','LiDAR','cloud'],['compare','Compare','compare']],'Display layer',
  ['View the model','Points reconstructed from photographs','Points captured with iPad LiDAR','Reveal two layers at the same angle'])
const camera=`<div class="hr-case hr-case-place">
 <select data-hr-val="place" aria-label="Viewpoint">
 <optgroup label="Inside St Helena">${Object.keys(presets).map(k=>opt(k,presets[k].title)).join('')}</optgroup>
 <optgroup label="Isolate a column">${supportIds.map((k,i)=>opt(k,names[i]+' column')).join('')}</optgroup>
 </select>${control('prev','prev','Previous view')}${control('next','arrow','Next view')}</div>`
const tools=`<div class="hr-tools">
 ${control('pan','drag','Pan instead of turning')}
 ${control('out','minus','Zoom out')}${control('in','plus','Zoom in')}
 ${control('reset','reset','Restore viewpoint')}
 ${control('large','full','Expand drawing')}
 </div>`
const scene=`<div class="hr-picture" data-hr-set="draw">
 <canvas class="hr-scene" tabindex="0" aria-label="Orthographic 3D view. Arrows rotate. Shift and arrows move. Plus and minus zoom. Enter selects the centre. Home resets."></canvas>
 <div class="hr-over"><span class="hr-chip" data-id="left"></span><span class="hr-chip" data-id="right"></span></div>
 <div class="hr-wipe">
   <b>${icon('swap')}</b>
   <input aria-label="Layer divider" type="range" min="4" max="96" step="1" data-hr-val="split">
 </div>
 <span class="hr-loading" role="status"></span>
 ${tools}
 </div>`
const plane=`<div class="hr-cut">
 <select data-hr-val="axis" aria-label="Cut direction">${sections.map((x,i)=>opt(i,x)).join('')}</select>
 <div class="hr-range" data-hr-set="plane">${ramp('level','Plane offset in millimetres',0,4160,1)}
 <output data-id="level"></output>
 ${control('flip','swap','Keep the other side')+control('mark','layers','Highlight the cut edge')}</div>
 <div class="hr-muted" data-hr-set="uncut">Slice the model and the two scans together.</div></div>`
const studio=`<div class="hr-media">${modes}</div>
 ${group('compare','Shared camera',
  `<div class="hr-options"><select data-hr-val="pair" aria-label="Layers to compare">
  ${opt('stereo','Model and photographs')+opt('lidar','Model and LiDAR')+opt('both','Photographs and LiDAR')+opt('reverse','LiDAR and photographs')}
  </select>${control('swap','swap','Switch sides')}${control('middle','compare','Centre the divider')}</div>`)}
 ${group('isolate','Column detail',choice('detail',[['shaft','Full'],['capital','Capital'],['foot','Base']],'Column height'))}
 ${group('surface','Model finish',choice('surface',[['colour','Colour'],['ivory','Relief']],'Material')+
   `<div class="hr-lights"><span>Light</span>${choice('sun',[[0,'Left'],[1,'Right'],[2,'Low']],'Raking light')}</div>`)}
 ${group('points','Recorded points',
   choice('paint',[['colour','Colour'],['distance','Distance']],'Point colour')+
   `<div class="hr-distance" data-hr-set="legend"><div></div><span>0</span><span>35</span><span>80</span><span>200+ mm</span>
   <small>Nearest model triangle, including furnishings</small></div>
   <div class="hr-dots"><span>Size</span>${ramp('dot','Point size',40,260,5)}</div>
   ${action('all','Load all points','cloud')}<small data-id="count"></small>`)}
 <div class="hr-route">
   <strong data-id="title"></strong><p data-id="caption"></p>
   ${action('visit','Visit this stop','walk')}
 </div>`
const quick=`<div class="hr-quick"><span>Columns</span>
 ${choice('column',bars,'Select a column',names)}
 ${action('room','Chapel','cupola')}</div>`
const views=`<article class="hr-explore" data-hr-set="space">
 <div class="hr-figure">
   <div class="hr-topline">${camera}<span data-id="bearing"></span></div>
   ${scene}<div class="hr-crop" data-hr-set="crop"><span>Only the area around the reading is visible.</span>${action('restore','Show context','expand')}</div>${plane}${quick}
   <div class="hr-help">Drag to turn · Shift-drag to pan · Scroll or pinch to zoom · Tap two points to measure</div>
 </div>
 <aside class="hr-controls">${studio}</aside>
 </article>`
const profile=`<article class="hr-section" data-hr-set="section" hidden>
  <div class="hr-figure">
   <div class="hr-topline"><strong data-id="profile-title"></strong>
    ${choice('beam',[['ew','East–west'],['ns','North–south']],'Model diameter')}</div>
   <div class="hr-plot">
    <canvas class="hr-profile" tabindex="0" aria-label="Shaft section with north up. Tap a dot to read its source. Enter selects the model diameter."></canvas>
    <span class="hr-loading" role="status"></span>
   </div>
   <div class="hr-band">
     <label>Height above floor <input aria-label="Shaft height in millimetres" data-hr-val="mm" type="number" min="810" max="2380" step="1"> mm</label>
     ${ramp('height','Section height above floor in millimetres',810,2380,1)}
   </div>
   <div class="hr-legend"><span>Model section</span><span>Within 45 mm</span><span>Other returns</span></div>
   <p class="hr-help">Tap a point to read the recorded position. The drawing looks down through a 120 mm band.</p>
  </div>
  <aside class="hr-controls hr-results">
   ${group('profiles','Acquisition',choice('source',[['stereo','Photos','photo'],['lidar','LiDAR','cloud']],'Profile source'))}
   <div class="hr-dims">
    <div class="hr-table-head"><b>Column</b><span>Width</span><span>Coverage</span></div>
    ${labels.map((name,i)=>`<button type="button" data-hr="profile-${i}" aria-label="Inspect ${names[i].toLowerCase()} column" aria-pressed="false"><b>${name}</b><span></span><span></span></button>`).join('')}
   </div>
   <div class="hr-analysis" aria-live="polite"></div>
   <div class="hr-actions">
     ${action('measure','Read diameter','ruler')+action('inspect','View in 3D','orbit')+action('report','Save section','save')}
   </div>
  </aside>
 </article>`
const ruler=`<article class="hr-ruler">
 <div class="hr-choice">
 <div class="hr-key">${svg('ruler','Straight-line distance')}</div>
 <div role="status" data-id="span"></div>
 <div data-id="delta"></div>
 </div>
 <div class="hr-picked"></div>
 <div class="hr-actions">
  ${action('nearest','Nearest surface','focus','hidden')}
  ${action('launch','Open in 3D tour','leave')}
  <a class="hr-atlas" target="_blank" rel="noopener" hidden>Evidence atlas ${icon('leave')}</a>
  <div>${control('frame','focus','Frame the selected points')+control('undo','back','Undo last point')+control('clear','close','Clear points')+control('download','save','Download reading as JSON')}</div>
 </div></article>
<aside class="hr-gap" hidden><div class="hr-key">Scan to model</div><p></p></aside>`
const notes=`<details class="hr-notes"><summary>How to read the scans and sections</summary>
  <div>
   <p>The floor in St Helena is zero. Local axes point east, up and south. Add 68.328, −5.006 and 5.622 m respectively for church coordinates. The view is orthographic. The scale applies to the screen plane, while the ruler uses 3D positions. Pins stay projected even behind a surface or outside a cut.</p>
   <p>We aligned the floor and four columns to the plan and enlarged the cloud from photographs by about 2.7%. The LiDAR scan keeps its original scale. Columns and steps in the model also use this evidence. The comparison cannot independently establish survey accuracy. Sections and hidden stonework include estimates.</p>
   <p>A coloured disk is one recorded location. A pick snaps to its centre in space. The distance colour shows the archived distance to the nearest face, including furnishings. After selecting one observation, Nearest surface checks all 1,204,011 triangles against the rounded point. It can find glass, an adjacent fitting or a face still hidden in the drawing. The two calculations can differ by about 1.4 mm from rounding. Blank areas have no visible returns in the selected set. Double traces appear in parts of the mobile scan.</p>
   <p>For each column we cut the released shaft triangles at the selected height. Width crosses the design axis along the chosen direction. The photograph and LiDAR views use all points in a 1.36 m square centred on the support within 60 mm above or below the section. The screen and nearby objects can enter that box.</p>
   <p>The outer ring has 36 sectors, each 10° wide. A sector is highlighted when it contains at least six points within 45 mm of the shaft radius at their own height. Signed radial differences use a wider 130 mm window. Positive means farther from the axis. Coverage is a sampling check and cannot verify the fitted radius.</p>
   <p>For a ruler reading made entirely from recorded points, the Evidence atlas link opens the same records in the broader cloud. The link needs the separate atlas. Point records use the millimetre coordinates in the tour. Point IDs start at zero in preview then remainder order. For clarity the model omits a clear glass pane. Hatched areas close the cut shafts and cannot be picked. The 3D ruler can compare two different sources. Such a distance may include registration and modelling differences.</p>
  </div>
 </details>`
export function roomLayout(){
 return `<section class="modal-scroll hr">
   <nav class="hr-tabs" aria-label="St Helena study">
    ${choice('page',[['space','Explore in 3D','orbit'],['section','Shaft sections','layers']],'Study')}
    <div>${action('copy','Copy view','link')+action('save','Save image','save')}</div>
   </nav>
   <div class="hr-alert" role="alert" hidden><span></span>${action('retry','Try again')}</div>
   ${views}${profile}${ruler}
   ${notes}
   <p class="hr-credits">Scans by Moshe Caine · <a href="${sources.stereo}" target="_blank" rel="noopener">Photogrammetry, 2022</a> and <a href="${sources.lidar}" target="_blank" rel="noopener">iPad LiDAR, 2021</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · Aligned, recoloured and converted for this study. Photographic cloud scaled by about 2.7%.</p>
   <div class="hr-toast" role="status" hidden></div>
  </section>`
}
