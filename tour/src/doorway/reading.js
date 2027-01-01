import {chapelDatum} from '../../model/measures.mjs'
import {span} from '../landmarkSurface.mjs'
import {cameraOf,cameras,labelAt,metric,number,signed,sensitivity,width} from './records.mjs'
import {icon} from '../icons.js'
const letter=i=>i?'B':'A'
const small=(text,warn=false)=>`<p${warn?' class="dw-warn"':''}>${text}</p>`
export function sectionDiagram(profile){
 const row=mm=>23+(1310-mm)*.5,x=z=>178-z*396
 const band=(k,colour)=>profile.map(r=>r[k]?`<path d="M${x(r[k][1])} ${row(r.mm)}H${x(r[k][0])}" stroke="${colour}" stroke-width="2.55"/>`:'').join('')
 const lines=[1000,1100,1200,1300].map(h=>`<path d="M11 ${row(h)} H316" stroke="#574531" opacity=".24"/>
  <text x="320" y="${row(h)+4}">${(h/1000).toFixed(2)}</text>`).join('')
 return `<svg viewBox="0 0 354 211" role="img" aria-label="Clear horizontal spans through the model in two shades of green, from the chapel looking west. Heights in metres.">
   <g fill="#625643" font-size="12"><text x="11" y="14">South</text><text x="315" y="14" text-anchor="end">North</text>
    <rect x="11" y="20" width="305" height="181" rx="6" fill="#eee7da"/>
    ${band('lip','#8dcab6')}${band('through','#1e675f')}${lines}
    <g class="dw-cursor"><path stroke="white" stroke-width="4" d="M10 0H316"/><path stroke="#a55122" stroke-width="2" d="M10 0H316"/>
    <circle fill="#a55122" r="4.2" cx="11" cy="0"/></g>
   </g>
 </svg>`
}
export function sectionReading(root,state,item){
 const cursor=root.querySelector('.dw-cursor')
 const height=(state.mm/1000).toFixed(3)+' m'
 root.querySelector('.dw-level output').value=height
 const range=root.querySelector('#dw-height')
 range.value=state.mm
 if(!item||!cursor)return
 const closed=!item.lip&&!item.through
 root.querySelector('.dw-closed').hidden=!closed
 root.querySelector('.dw-direction').hidden=closed||state.cut
 root.querySelector('.dw-cut-note').hidden=closed||!state.cut
 cursor.setAttribute('transform','translate(0 '+(23+(1310-state.mm)*.5)+')')
 const labels=['lip','through'].map(k=>{
   const button=root.querySelector('[data-d-action='+k+']')
   const caption=item[k]?metric(width(item[k])):'Closed'
   button.disabled=!item[k]
   button.querySelector('b').textContent=caption
   return caption
 })
 range.setAttribute('aria-valuetext',height+', lip '+labels[0]+', through '+labels[1])
}
function pointNote(p,cell,position,key){
 const lines=[]
 const h=(p.xyz[1]-chapelDatum).toFixed(3)+' m above chapel floor'
 if(p.type==='control'){
   const r=p.measurement.rays[key]
   lines.push(small(h+' · '+Object.keys(p.shifts).length+' photos'))
   lines.push(small('Refit moves by up to '+metric(p.drift)+' when one photo is left out.',p.drift>=.05))
   if(position?.[3])lines.push(small(r?'Mark and fit differ by '+number(Math.hypot(...r.residual))+' pixels in this photo.':
     'Projected here from the other views.'))
 }else if(p.type==='feature'){
   lines.push(small(h+' · '+p.seen.length+' views · median residual '+number(p.medianPx,2)+' px'))
 }else if(p.type==='camera'){
   lines.push(small(h+' · '+metric(p.distance)+' from camera'))
 }else if(p.type==='bracket'){
   lines.push(small(h+' · projected bracket'))
 }else lines.push(small(h))
 if(p.edge)lines.push(small('Near a depth edge. A nearby tap can select another surface.',true))
 if(cell){
   const support=cell.support?' · '+cell.support+' depth maps':''
   const d=cell.difference
   const difference=d==null?'':d===0?' · 0 mm':' · '+number(Math.abs(d))+' mm '+(d<0?'west':'east')
   lines.push(small(cell.category+support+difference))
 }else if(p.type==='marble')lines.push(small('Outside the labelled front.'))
 const photo=position?.[3]
 if(photo){
   if(photo.state==='behind')lines.push(small('Behind the front surface by '+metric(photo.offset)+' in this view.',true))
   if(photo.state==='ahead')lines.push(small('In front of the nearest surface by '+metric(-photo.offset)+' here.',true))
   if(photo.state==='edge'&&!p.edge)lines.push(small('Projected onto an edge in this view.',true))
 }else if(position?.[2]&&p.type!=='bracket')lines.push(small('Projected through or away from the visible surface.'))
 if(!position)lines.push(small('Outside this view.'))
 return lines.join('')
}
function fitReport(a){
 if(!a)return ''
 const rows=cameras.map(({key,title},i)=>{
   const r=a.leave[key]
   return r?`<tr><td><button type="button" data-d-see="${key}">${i+1} · ${title}</button></td>
    <td>${metric(r.metres)}</td><td>${signed(r.shift*1000)} mm</td></tr>`:''
 }).join('')
 return `<details><summary>Leave out one view · up to ${metric(a.max)} change</summary>
   <p>With the cameras fixed, the fit using all available marks gives ${metric(a.fit)}. These are the results when one photograph is omitted. Select a view to inspect it.</p>
   <table><thead><tr><th>Omitted photo</th><th>Span</th><th>Change</th></tr></thead><tbody>${rows}</tbody></table>
   <p>Both marks may move together. Check each point’s shift above.</p>
  </details>`
}
function metricBox(caption,value){
 return `<div><span>${caption}</span><strong>${value}</strong></div>`
}
export function readout(root,state,drawing,layer){
 const $=s=>root.querySelector(s),points=state.points,d=span(points)
 const inPhoto=state.page==='photos'
 const count=points.length
 const html=points.map((p,i)=>{
   const name=p.type==='camera'?cameraOf(p.key).title+' · surface':p.name
   const location=drawing.position(p)
   return `<div class="dw-point">
    <span class="dw-tag">${letter(i)}</span>
    <div><strong>${name}</strong>${pointNote(p,labelAt(p,layer),location,state.key)}</div>
    <button type="button" class="dw-cross" data-d-remove="${i}" aria-label="Remove point ${letter(i)}">${icon('close')}</button></div>`
 }).join('')
 const cue=count?'Place a second point.':inPhoto?'Tap a model point or choose a fitted mark.':'Select two points on the marble to measure.'
 $('.dw-points').innerHTML=html+(count<2?`<p class="dw-empty">${icon('marker')}${cue}</p>`:'')
 $('.dw-total').innerHTML=!d?'':metricBox('Straight line',metric(d.distance))+metricBox('In plan',metric(d.plan))+
    metricBox('Rise A to B',(d.rise<-.0005?'−':d.rise>.0005?'+':'')+metric(Math.abs(d.rise)))
 const expanded=$('.dw-stats details')?.open,stats=sensitivity(points)
 $('.dw-stats').innerHTML=stats?fitReport(stats):d&&d.distance<.0005?
   small('These points coincide. Select a different second point.'):
   d&&points[0].type!==points[1].type?small('This reading combines two kinds of reference. See the notes at each mark.'):''
 if(expanded&&stats)$('.dw-stats details').open=true
 $('[data-d-action=launch]').disabled=!d||d.distance<.0005
 $('[data-d-action=save]').disabled=!count
 $('[data-d-action=clear]').disabled=!count
 for(const b of root.querySelectorAll('[data-d-control]'))b.setAttribute('aria-pressed',String(
    points.some(p=>p.type==='control'&&p.id===+b.dataset.dControl)))
}
