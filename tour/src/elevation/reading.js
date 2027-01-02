import {views,angles,ids,regions,pointName,labels,survey,atlasLink,position,fit,record,divider} from './records.mjs'
import {world} from './field.mjs'
import {span} from '../landmarkSurface.mjs'
import {separation} from '../surveyRoom/geometry.mjs'
import {mm,metric,number,button,table} from './layout.js'
import {icon} from '../icons.js'

const encode=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const credit=v=>`<a href="${v.href}" target="_blank" rel="noopener">${encode(v.author)}</a> · <a href="${v.licence}" target="_blank" rel="noopener">${v.terms}</a>`
const text=copy=>`<p class="ee-mini">${copy}</p>`
const warning=copy=>`<p class="ee-warning">${copy}</p>`
const row=(k,v)=>`<div class="ee-point"><button type="button" class="ee-mark" data-ee="seek-${k}" title="Centre on point ${k?'B':'A'}">
 <i class="${k?'b':''}">${k?'B':'A'}</i><span>${labels[v.kind]}<small>${encode(pointName(v))}</small></span>${icon('zoom')}</button></div>`
const items=opts=>`<div class="ee-items">${opts.filter(Boolean).map(([k,title])=>button(k,title)).join('')}</div>`
function single(p,s,comparison){
 const metres=world(p.xyz)
 if(survey(p)){
    const coarse=p.kind==='low'
    const rows=[['Fine / coarse separation',mm(p.gap)],['Shared by',p.count+' fine point'+(p.count===1?'':'s')]]
    if(!coarse)rows.push(['Model minus point, east',p.signed===null?'No hit':(p.signed>0?'+':'')+p.signed.toFixed(1)+' mm'])
    if(comparison?.nearest)rows.push(['Nearest Edicule triangle',mm(comparison.metres)])
    return table(rows)+
       (p.signed===null?warning('The reference ray missed the model. The nearest surface uses a separate search.'):'')+
       items([['mate','Compare grids'],comparison?.ray&&!coarse&&['ray','Along ray'],comparison?.nearest&&['nearest','Nearest surface']])+
       text(coarse?'A coarse point may be shared by several fine points. The closest fine sample supplies its display colour.':
          'The ray follows the 2022 entrance camera. Nearest surface searches the Edicule in every direction.')
 }
 if(p.kind==='track'){
    const seen=Object.keys(p.seen)
    const mark=p.seen[s.key],calc=position(p,s.key,false)
    const on=mark&&calc
    return table([['Image set',p.side==='low'?'Coarse':'Fine'],['Photographs',p.observations.length],
      ['Mean residual',p.error.toFixed(2)+' px'],...(on?[['In this view',Math.hypot(mark[0]-calc[0],mark[1]-calc[1]).toFixed(2)+' px']]:[])])+
     text('Mean residual uses original source pixels. The residual for this view uses the resized image. The green dot marks the photograph. The white dot shows the reprojection.')+
     (seen.length?text('Matched in these views')+items(seen.map(k=>['view-'+k,views[k].name])):'')
 }
 if(p.kind==='surface'){
    return table([['Depth from camera',metric(p.distance)],['Cell spacing',mm(p.spacing)],['Largest adjacent step',metric(p.jump)]])+
     text('Measured on the tour surface through the lens of <strong>'+views[p.view].name+'</strong>. Select two depth cells to compare them in 3D.')
 }
 return table([['Floor height',metric(metres[1])],['Material',encode(p.material)],['Global triangle',number(p.ordinal+fit.offset-1)]])+
    text(p.kind==='ray'?'Intersection with the full model on the reference ray.':'An interpolated point on the tour mesh. Decorative detail and hidden surfaces are reconstructed.')
}
function footnote(points,state){
 if(points.some(p=>p.edge))return warning('The depth changes quickly here. A small move can reach another surface. Check the point in Stonework.')
 if(state.page==='photos'&&points.some(p=>p.kind!=='surface'||p.view!==state.key))
    return text('Reprojected marks can lie behind the visible surface.')
 return ''
}
export function reading(root,s,api){
 const $=q=>root.querySelector(q)
 const block=k=>$('[data-ee-block="'+k+'"]')
 const set=(k,v)=>{$('[data-ee-text="'+k+'"]').textContent=v}
 const content=(k,v)=>{block(k).innerHTML=v}
 const link=api.atlas
 content('licences',ids.map(id=>text(views[id].name+' · '+credit(views[id]))).join(''))
 function photo(n){
    const v=views[s.key]
    set('range',String(v.i+1).padStart(2,'0')+' / 07   ·   '+v.date)
    set('title',v.name)
    content('credit',credit(v))
    set('caption',angles[s.key])
    const light=s.render==='threert'&&s.layer!=='photo'&&v.lighting
    const note=light?text('ThreeRT · '+light.passes+' passes at '+light.pixels.join(' × ')+'. The ruler uses the full church mesh in every lighting mode.'):''
    const pick=s.read==='ties'
    content('photoBody',note+
      text(pick?(n===undefined?'Tracing image features…':number(n)+' matched features in this photograph. Tap a green dot to see the original observations.'):'A tap reads the detailed tour mesh under the photograph. The model and the photographed object can be at different depths.')+
      (pick&&v.fit==='high'&&['fac161','fac31','fac43','fac46','fac50'].includes(s.key)?items([['exampleFeature','Follow one feature in 5 views']]):'')+
      (s.key==='fac43'?items([['metal','Open the arch of lamps']]):''))
    set('guide',s.layer==='both'?'Drag the divider to compare. Pinch or scroll to zoom.':'Drag to pan. Pinch or scroll to zoom.')
 }
 function area(){
    const r=regions[s.j],depth=s.page==='survey'
    set('area',depth?'Photographic reconstruction':'Edicule  ·  456,727 triangles')
    set('region',r.title)
    const paint=s.style
    const sep=paint==='pair'
    content('ramp',paint==='stone'?'':`<div class="ee-scale-legend">
     <div class="${sep?'pair':''}"></div><p>${(sep?['0','20','40','60+ mm']:['−100','−50','0','+50','+100 mm']).map(t=>'<span>'+t+'</span>').join('')}</p></div>`+
     text(sep?'Each colour shows the gap between the two estimates. Coarse points use their closest fine neighbour.':'Model minus fine point along the east axis. Blue is behind the point. Red is closer to the camera. Purple marks a missed ray.'))
    const body=depth?
       table([['Fine points',number(r.n)],['Distinct coarse points',number(r.unique)],
         ['Median grid gap',r.gap[1].toFixed(1)+' mm'],['Median model difference',r.model[1].toFixed(1)+' mm']]):
       text('Cut into the marble or change the light. Tap a surface to read its height above the church floor.')
    content('areaData',body+items([
       depth?['example','Inspect a point']:['survey','Check the depth'],
       s.j===7&&['metal','Study the lamps'],s.j===0&&['opening','Doorway'],s.j===0&&['arch','Arch of lamps']]))
    content('evidence',table([
       ['Rays meeting the model',number(r.hits)+' / '+number(r.n)],['Faces reached',number(r.faces)],
       ['Median signed difference',r.signed[1].toFixed(1)+' mm'],['95th percentile, absolute',r.model[3].toFixed(1)+' mm'],
       ['95th percentile, grid gap',r.gap[3].toFixed(1)+' mm']])+
       text('Statistics use the selected region in the front photograph. A change in zoom, angle or cut does not redefine that region. The regions may overlap.')+
       text('Only matched samples with a separation below 65 mm and an image difference below 4.8 px at 1,280 px width entered this set. The median model difference is the absolute eastward component at the first hit. Misses are excluded.')+
       items([['region','Show region in photo']]))
    set('guide',depth?'Drag to turn. Tap a point to compare the two grids.':'Drag to turn. Shift and drag to pan. Tap two surfaces to measure.')
 }
 function marks(points,comparison){
    const p=points[0]
    const url=link&&atlasLink(points)
    let html=points.map((q,i)=>row(i,q)).join('')
    if(!points.length)html=text('Select two points to measure the straight line between them.')
    else if(points.length===1)html+=single(p,s,comparison)
    else{
       const d=span(points)
       html+='<p class="ee-value">'+metric(d.distance)+'</p>'+
           table([['In plan',metric(d.plan)],['Rise from A to B',metric(d.rise)]])
       if(points.some(q=>q.kind==='low')&&points.some(q=>q.kind==='high'))
          html+=text('The two grids share photographs and scale. Their difference measures agreement between the estimates.')
       else if(points.some(q=>q.kind==='ray'))
          html+=text('The line follows the reference camera ray. The eastward difference is '+mm(d.delta[0])+'.')
       else html+=text('Straight distance between points in the reconstruction. Select a third point to start a new reading.')
    }
    html+=footnote(points,s)
    if(points.length){
       html+='<div class="ee-links">'+(s.page==='photos'?button('stone','Locate on the stonework','orbit','See stonework'):button('image','Open the front image','photo','See photo'))+
         (url?'<a href="'+link+url+'">Open in atlas ↗</a>':'')+'</div>'
    }
    content('points',html)
    $('[data-ee=clear]').disabled=!points.length
    $('[data-ee=launch]').disabled=points.length!==2||separation(points[0].xyz,points[1].xyz)<.0005
 }
 return {photo,area,marks}
}
const save=(file,name)=>{
 const url=URL.createObjectURL(file),a=document.createElement('a')
 a.href=url;a.download='edicule-'+name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export function saveData(s,p,comparison){
 const data=record(s,p,comparison)
 save(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}),'reading.json')
}
export function saveImage(s,canvas,points){
 const layer=document.createElement('canvas'),w=canvas.width,h=canvas.height
 const r=Math.max(.85,w/1120)
 layer.width=w;layer.height=h+Math.ceil(r*133)
 const ctx=layer.getContext('2d')
 ctx.drawImage(canvas,0,0)
 const v=views[s.key],photo=s.page==='photos'
 if(s.page==='survey'&&s.points==='split'||photo&&s.layer==='both'){
    ctx.fillStyle='#ffe8c3';ctx.fillRect(divider(s,w,h),0,Math.ceil(r),h)
 }
 ctx.fillStyle='#faf6ec';ctx.fillRect(0,h,w,layer.height-h)
 const line=(text,y,font)=>{
    ctx.fillStyle='#182828';ctx.font=font+'px Sans,Arial,sans-serif'
    if(text)ctx.fillText(text,Math.round(16*r),h+Math.round(y*r),w-32*r)
 }
 const kind=photo?v.name+' · '+(s.layer==='both'?'Photo on left / model on right':s.layer==='photo'?'Photo':'Model')+(s.render==='threert'&&s.layer!=='photo'?' · ThreeRT · '+v.lighting.passes+' passes':''):
    regions[s.j].title+' · '+(s.page==='survey'?'Photo points · '+s.style:'Model · '+s.mode)
 line('Edicule · '+kind+(points.length===2?' · '+metric(span(points).distance):''),27,20*r)
 line('Church of the Holy Sepulchre · Jerusalem · Model estimates · See the study for calibration and credits',53,15*r)
 if(photo){
    line(v.author+' · '+v.date+' · '+v.terms+' · '+v.licence,78,15*r)
    line(decodeURIComponent(v.href),100,13*r)
    line('Source resized and reprojected. Comparison, crop and marks added where shown.',120,13*r)
 }else{
    line(s.page==='survey'&&s.backdrop?'Photographic estimates over a dim model backdrop. Only coloured points are selectable.':'Reconstruction from photographs. Colours and lighting are illustrative. Registration and scale are shared.',81,15*r)
    line('Tap Data in the study to keep the measured coordinates, photo credits and source links.',106,15*r)
 }
 layer.toBlob(blob=>{if(blob)save(blob,'entrance-'+(photo?s.key:s.page)+'.png')},'image/png')
}
