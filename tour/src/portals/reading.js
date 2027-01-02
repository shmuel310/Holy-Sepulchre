import {icon} from '../icons.js'
import {span} from '../landmarkSurface.mjs'
import {separation} from '../surveyRoom/geometry.mjs'
import {world} from './fabric.mjs'
import {atlasLink,views,ids,labels,pointName,record} from './records.mjs'
import {button} from './layout.js'
import {comparisonFor} from './details.mjs'
import {width as w,height as h} from './wall.mjs'

const sign=(v,d=1)=>(v>0?'+':'')+v.toFixed(d)
const mm=v=>Math.round(v*1000)+' mm'
const meters=v=>v.toFixed(3)+' m'
const remove=i=>button('remove-'+i,'','close',`aria-label="Remove point ${'AB'[i]}"`)
function notes(p,s){
 if(p.kind==='fit')return `${p.observations} photos · up to ${p.worstOmissionMm.toFixed(1)} mm shift if one camera is left out`
 if(p.kind==='surface'){
   return `${views[p.view].name} · ${mm(p.spacing)} between rays${p.edge?'<br><span class="pv-alert">Depth edge. A neighbouring cell may land on a different surface.</span>':''}`
 }
 if(p.kind==='model')return 'Façade mesh · '+p.part
 if(p.kind==='cloud')return `Courtyard shift ${sign(p.signed)} mm · ${p.area} · global face ${p.triangle}`
 if(p.kind==='ray')return 'Approximate hit restored along the viewing ray. Rounding under 0.9 mm.'
 if(p.kind==='scale')return `1935 scale control · ${mm(p.error)} from the drawing in X and Y`
 if(p.kind==='tie'){
   const row=p.views.find(v=>ids[v[0]]===s.key)
   return `${p.cameras} cameras · ${p.meanPx.toFixed(2)} px mean error${row?
   `<br>Here ${row[3].toFixed(2)} px · <span class="${row[4]>100?'pv-alert':''}">${row[4].toFixed(1)} mm change without this view</span>`:'<br>No feature observation in this view.'}`
 }
 return labels[p.kind]+' · '+p.error.toFixed(2)+' px in the 2018 photograph'
}
function end(p,i,s){
 const coords=world(p.xyz).map(q=>q.toFixed(3)).join(' · ')
 const targets=p.kind==='tie'?`<div class="pv-actions">${p.views.map(v=>button('see-'+ids[v[0]],'View '+(v[0]+1),'',ids[v[0]]===s.key?'disabled':'')).join('')}</div>`:''
 return `<div class="pv-end"><b>${'AB'[i]}</b><strong>${pointName(p)}</strong>${remove(i)}</div>
 <small class="pv-data">${notes(p,s)}<br>XYZ ${coords} m</small>${targets}`
}
function guide(points){
 const [a,b]=points
 if(!b)return ''
 if(a.kind==='fit'&&b.kind==='fit')return '<p>Triangulated from photographs. These points are tied to the 1935 scale.</p>'
 if(a.kind==='scale'&&b.kind==='scale'){
   const drawn=separation(a.printed,b.printed),plane=separation(a.xyz.slice(0,2),b.xyz.slice(0,2))
   return `<p>In the plane of the elevation, ${meters(plane)} compared with ${meters(drawn)} on Harvey’s drawing. The two selected depths are assumed.</p>`
 }
 if(points.some(p=>p.kind==='cloud')&&points.some(p=>p.kind==='ray'))
   return '<p>The span follows the camera ray only when both endpoints refer to the same sample. The Z shift is normal to the elevation.</p>'
 if(points.every(p=>['check','alignment'].includes(p.kind)))
   return '<p>The span uses model coordinates. The 2018 photograph checks how the marks align.</p>'
 return ''
}
function compare(p,c){
 if(p.kind!=='cloud')return ''
 if(!c)return '<p>Looking up the recorded face and the nearest stone…</p>'
 if(c.error)return '<p class="pv-alert">The original shift is available. The façade mesh could not be opened.</p>'
 const distance=separation(c.ray.xyz,p.xyz)
 return `<div class="pv-actions">${button('ray','Ray · '+mm(distance),'rays')}${button('nearest','Nearest · '+mm(c.metres),'orbit')}</div>
  <p>${c.match?'The ray targets the recorded façade triangle. The nearest point may lie on a different face.':'This ray ends on the '+p.area+'. The nearest point is on the isolated façade only.'}</p>
  ${c.match?'<div class="pv-actions">'+button('match','Inspect the hit triangle','focus')+'</div>':''}`
}
export function reading(s,c,atlas){
 const pts=s.points,d=span(pts)
 if(!pts.length)return '<p>Pick two points for a straight span or choose a guided example. All dimensions are estimates.</p>'
 const link=atlas?atlasLink(pts):''
 return `${d?`<div class="pv-span"><b>${meters(d.distance)}</b>Horizontal ${meters(d.plan)} · Rise ${sign(d.rise,3)} m</div>`:''}
 ${pts.map((p,i)=>end(p,i,s)).join('')}
 ${d?guide(pts):compare(pts[0],c)}
 ${s.page!=='detail'&&comparisonFor(pts)?'<div class="pv-actions">'+button('compare','Compare spans in photographs','zoom')+'</div>':''}
 <div class="pv-actions">${button('locate','Frame','focus',s.page==='detail'?'hidden':'')}${button('data','Reading','save')}${link?`<a data-pv-link="atlas" href="${atlas+link}" target="_blank" rel="noopener">Atlas ${icon('arrow')}</a>`:''}</div>
 ${d?`<div class="pv-actions">${button('launch','Measure in church','ruler',`class="pv-launch" ${d.distance<.0005?'disabled':''}`)}${button('reverse','Swap','swap')}</div>`:''}
 <p>${d?'Estimated scale. Labels can show through stone.':'Select a second point to measure.'}</p>`
}
export function saveFile(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
export function saveData(s){
 const data=record(s,s.points)
 const credit=s.page==='detail'?{title:data.detail.photo.file,author:data.detail.photo.author,href:data.detail.photo.source}:views[s.key]
 const source=s.page!=='stone'?{title:credit.title,author:credit.author,photograph:credit.href}:null
 const value=JSON.stringify({...data,source,licence:'https://creativecommons.org/licenses/by-sa/4.0/',
   cameras:ids,atlas:atlasLink(s.points)||null},null,2)+'\n'
 saveFile(new Blob([value],{type:'application/json'}),'south-facade.json')
}
export async function saveImage(s,canvas){
 const q=document.createElement('canvas')
 const size=Math.max(12,Math.round(canvas.width/79)),height=Math.round(size*1.52)
 const data=record(s,s.points),info=data.detail?.photo
 const left=data.detail?.alignment?.left
 const credit=info?{name:'Detail · '+s.subject,author:info.author,date:info.date,href:info.source}:views[s.key],reading=span(s.points)
 const lines=[
   'Church of the Holy Sepulchre  •  South façade  /  '+(s.page==='stone'?'3D elevation':credit.name),
   ...(left?['Wall aligned   •   Left, '+left.date+'   /   Right, '+info.date,
      'Left by '+left.author+'   •   Wikimedia Commons',decodeURIComponent(left.source)]:[]),
   ...(data.detail?.liftShadows?['Display adjustment   •   Lifted shadows']:[]),
   ...(info?[data.detail.role==='fit'?'Used for the photo fit':'Comparison date only',
       ['White rings / photographed','Mint / photo fit','Amber / 3D model'].filter((_,i)=>s.marks&(1<<i)).join('   •   ')||'Overlays off']:[]),
   ...(s.page!=='stone'?['Photo by '+credit.author+'  •  '+credit.date+'  •  Wikimedia Commons',decodeURIComponent(credit.href)]:[]),
   ...s.points.map((p,i)=>'AB'[i]+'   '+labels[p.kind]+'  /  '+pointName(p)+'  •  '+world(p.xyz).map(x=>x.toFixed(3)).join(', ')+' m'),
   ...(reading?['Estimated span '+meters(reading.distance)+'  •  Horizontal '+meters(reading.plan)+'  •  Rise '+sign(reading.rise,3)+' m']:[]),
   'Model and photo comparison  •  CC BY-SA 4.0  •  creativecommons.org/licenses/by-sa/4.0/'
 ]
 const width=q.width=Math.max(680,canvas.width)
 const viewHeight=Math.round(canvas.height*width/canvas.width)
 q.height=viewHeight+(lines.length+1)*height
 const ctx=q.getContext('2d')
 ctx.fillStyle='#152526';ctx.fillRect(0,0,q.width,q.height)
 ctx.drawImage(canvas,0,0,width,viewHeight)
 ctx.font=size+'px Arial'
 const report=data
 if(left||s.page==='photos'&&s.display==='both'){
   const W=left?w:credit.width,H=left?h:credit.height
   const f=Math.min(width/W,viewHeight/H)*s.zoom
   const visible=Math.min(W*f,width)
   const x=width/2+visible*(s.split-.5)
   ctx.fillStyle='#fff5ce';ctx.fillRect(x,0,1.5,viewHeight)
 }
 if(s.page==='photos'){
   lines[0]+='  /  '+(s.display==='both'?'Photo left, '+(report.render==='rt'?'ThreeRT':'model')+' right':s.display==='photo'?'Photo':report.render==='rt'?'ThreeRT':'Model')
   if(report.lighting)lines[0]+=' · '+report.lighting.passes+' passes'
 }
 lines.forEach((line,i)=>{
   ctx.fillStyle=i?'#fff7e5':'#a2e4d6'
   ctx.fillText(line,height,viewHeight+height*(i+1.2),width-2*height)
 })
 const image=await new Promise(res=>q.toBlob(res,'image/png'))
 q.width=1
 if(!image)throw Error('Image export unavailable')
 saveFile(image,'south-facade.png')
}
