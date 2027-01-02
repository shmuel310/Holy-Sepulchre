import {icon} from '../icons.js'
import {views,ids,regions,paintNames,lines,release} from './records.mjs'
const short=(k,caption,glyph)=>button(k,caption,glyph,'')
export function button(k,caption,glyph='',text=caption,cls=''){
 return `<button type="button" data-ee="${k}" aria-label="${caption}" title="${caption}" class="${cls}">${glyph?icon(glyph):''}${text?'<span>'+text+'</span>':''}</button>`
}
const list=(k,name,options)=>`<label class="ee-select"><span>${name}</span><select aria-label="${name}" data-ee-input="${k}">${Object.entries(options).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select>${icon('down')}</label>`
const group=(k,items)=>`<div class="ee-switch" role="group" aria-label="${k}">${items.map(row=>button(...row)).join('')}</div>`
const value=k=>`<span data-ee-text="${k}"></span>`
const extra=k=>`<div data-ee-block="${k}"></div>`
export const number=n=>n.toLocaleString('en')
export const mm=(v,digits=1)=>v===null?'No hit':(v*1000).toFixed(digits)+' mm'
export const metric=d=>!d?'0 mm':Math.abs(d)<.98?mm(d):d.toFixed(3)+' m'
export const table=rows=>`<dl class="ee-data">${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`
export function eastLayout(){
 const rooms=Object.fromEntries(regions.map(r=>[r.j,r.title]))
 const card=(id,j)=>`<button type="button" data-ee="view-${id}" aria-label="${views[id].name}, ${views[id].date}" title="${views[id].name}">
 <i style="background-position:${j*100/(ids.length-1)}% center;--ee-center:calc(50% + ${(3-j)*43*164/118}px) center"><span>${views[id].date}</span></i></button>`
 return `<section class="ee" aria-label="Study the entrance to the Edicule">
 <div class="ee-top">
   <nav aria-label="Study">
     ${button('photos','Photographs','photo','Photographs')}
     ${button('stone','Stonework in 3D','orbit','Stonework')}
     ${button('survey','Compare depth estimates','cloud','Depth')}
     ${button('metal','The arch of lamps','lamplight','Lamps')}
   </nav>
   <div class="ee-top-actions">
      ${button('visit','Visit the Edicule in the tour','walk','Visit')}
      ${button('link','Copy this view','link','Copy view')}
      ${button('save','Save an image','save','PNG')}
   </div>
 </div>
 <div class="ee-lamps" hidden></div>
 <div class="ee-content">
  <div class="ee-view">
   <div class="ee-stage">
    <canvas role="application" tabindex="0" width="16" height="9" aria-label="Edicule entrance. Arrows move the photograph or turn the model. Plus and minus zoom. Home resets. Tap two points to measure."></canvas>
    <div class="ee-tools">
     <div>
      <div data-ee-page="photos">${group('Comparison',[['photo','Photograph','photo','Photo'],['both','Move between photo and model','compare','Compare'],['model','Rendered view','layers','Model']])}</div>
      <div data-ee-page="stone" hidden>${group('Material',[['model3','Textured stone','layers','Stone'],['ivory','Unpainted relief','cupola','Plaster']])}</div>
      <div data-ee-page="survey" hidden>${group('Reconstruction',[['high','Fine points','cloud','Fine'],['split','Compare both grids','compare','Both'],['low','Coarse points','grid','Coarse']])}</div>
     </div>
     ${short('expand','Expand view','full')}
    </div>
    <div class="ee-divider" hidden><input aria-label="Position of comparison" type="range" min="0" max="100" value="50" step="1" data-ee-input="wipe"><i></i><span>${icon('split')}</span></div>
    <div class="ee-names" hidden>${value('left')}${value('right')}</div>
    <div class="ee-loading" role="status">Preparing the entrance…</div>
    <div class="ee-bar">
      <div class="ee-datum"><span class="ee-scale" hidden></span>${value('power')}</div>
      <div class="ee-tools-row">${short('move','Pan','drag')}${short('zoomout','Zoom out','minus')}${short('zoomin','Zoom in','plus')}${short('home','Reset the view','reset')}</div>
    </div>
    <div class="ee-wait" hidden></div>
   </div>
   <div class="ee-thumbs" data-ee-page="photos">
    ${short('prev','Previous photograph','prev')}
    <div>${ids.map(card).join('')}</div>
    ${short('next','Next photograph','arrow')}
   </div>
   <div class="ee-foot" data-ee-page="stone survey" hidden>
    ${list('area','Study area',rooms)}
    <div class="ee-pose">
     ${button('front','Face the entrance','door','Front')}
     ${button('side','Turn to the right','orbit','Side')}
     ${button('over','Look down','down','Above')}
    </div>
   </div>
   <p class="ee-caption">${value('guide')} ${value('progress')}</p>
  </div>
  <aside class="ee-side">
   <div data-ee-page="photos">
    <div class="ee-title">${value('range')}<h3>${value('title')}</h3></div>
    ${extra('credit')}
    <p class="ee-text">${value('caption')}</p>
    <div class="ee-row">
      ${list('read','Pick',{surface:'Model surface',ties:'Photo features'})}
      ${button('edges','Project the outline of the model','focus','Edges')}
    </div>
    ${release.threeRT?list('render','Image',{surface:'Tour lighting',threert:'ThreeRT light'}):''}
    ${extra('photoBody')}
   </div>
   <div data-ee-page="stone survey" hidden>
    <div class="ee-title">${value('area')}<h3>${value('region')}</h3></div>
    <div data-ee-page="stone">${list('sun','Light',{0:'From the left',1:'From the right',2:'From below'})}</div>
    <div data-ee-page="survey" hidden>
     <div class="ee-row">${list('style','Colour',paintNames)}${button('backdrop','Show the stone behind the points','layers','Stone')}</div>
     ${extra('ramp')}
    </div>
    <div class="ee-row">
     ${list('cut','Section',lines)}
     ${short('flip','Show the other side of the section','swap')}
    </div>
    <div class="ee-cut" hidden>
      <label>${value('section')}<input data-ee-input="level" aria-label="Section position in millimetres" type="range" step="1"></label>
      ${list('band','Keep',{0:'One side',5:'10 mm slice',20:'40 mm slice',60:'120 mm slice',150:'300 mm slice'})}
    </div>
    ${extra('areaData')}
   </div>
   <div class="ee-read">
    <div class="ee-legend"><h4>Measurement</h4>${button('clear','Clear both points','close','Clear')}</div>
    ${extra('points')}
    <div class="ee-actions">${button('launch','See a measurement in the church','ruler','See in 3D','ee-strong')}${button('data','Export the measurements','save','Data')}</div>
    <div class="ee-copy" hidden><label>View address<input aria-label="Address of this view" readonly></label></div>
    <div class="ee-feedback" role="status"></div>
   </div>
   <details class="ee-help" data-ee-page="stone survey">
    <summary>Evidence in this area</summary>
    ${extra('evidence')}
   </details>
   <details class="ee-help">
    <summary>How to explore</summary>
    <p>Drag a photograph to move across it. In 3D, drag to turn. Use the hand or hold Shift to pan. Zoom with two fingers, the wheel or + and −. Select a measurement row to centre on its point. The arrow keys move the view, Shift and the arrows pan and Home restores the initial framing.</p>
    <p>Tap two points to measure a straight line. A third tap starts a new reading. Switch views with the same points selected. A projection can fall behind another part of the building. The line does not follow curves.</p>
    <p>The scale bar measures distances in the plane of the 3D drawing. An angled surface can be longer than it looks. Photographs have no common scale. Depth and paired coordinates use the camera facing the entrance.</p>
   </details>
   <details class="ee-help">
    <summary>Sources and limits</summary>
    <p>Both reconstructions use some of the same photographs. Their scale and registration are related. The retained set favours points that agree. An interval between two points in this model is an estimate.</p>
    <p>Fine and coarse samples show a subset of the visible stonework and fittings. The nearest coarse sample may be shared by more than one fine sample. Its display colour comes from a nearby fine sample. A dim stone backdrop can be switched off. Only the coloured points can be picked in Depth. Small gaps can disappear at screen resolution.</p>
    <p>Photographs were resized and oriented for this study. Sources and licences are next to each photograph. The optional light render has a different geometry budget from the fine surface used for reading depths.</p>
    ${extra('licences')}
   </details>
  </aside>
 </div>
 </section>`
}
