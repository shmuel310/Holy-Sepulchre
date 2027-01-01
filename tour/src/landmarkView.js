import {icon} from './icons.js'
import {loadSurface,cellAt,readCell,surfacePoints,span,surfaceReport,drawEdges,projectedMarks,compareMarks} from './landmarkSurface.mjs'
import {groups,sites,study,validPair,address,atlasAddress,spanFrom,stats,imagePoint,snapshot} from './landmarkData.mjs'

const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const link=(url,text)=>'<a href="'+safe(url)+'" rel="noopener noreferrer" target="_blank">'+text+'</a>'
const metres=x=>x.toFixed(3)+' m'
const signed=x=>(x<-.0005?'−':x>=.0005?'+':'')+metres(Math.abs(x))
const shiftLabel=change=>Math.abs(change)<.0005?'under 1 mm':Math.round(1000*Math.abs(change))+' mm'
const viewCount=n=>n+(n===1?' photo':' photos')
const btn=(kind,text,label='')=>'<button type="button" data-lm="'+kind+'"'+(label?' aria-label="'+label+'" title="'+label+'"':'')+'>'+text+'</button>'
const choice=(i,label,selected=false,disabled=false)=>'<option value="'+i+'"'+(selected?' selected':'')+(disabled?' disabled':'')+'>'+safe(label)+'</option>'
const sourceLine=q=>link(q.url,'<bdi>'+safe(q.author)+'</bdi> · '+safe(q.year)+' '+icon('leave'))+'<span> · </span>'+link(q.terms,safe(q.license))
export function openArchive(bytes){
 const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.length).getUint32(0,true)
 if(n<20||n>4096||n>bytes.length-4)throw Error('Image catalogue length')
 const index=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+n)))
 const store=new Map()
 let start=4+n
 for(const [key,pair]of Object.entries(index)){
   if(!Array.isArray(pair)||pair.length!==2)throw Error('Image pair')
   store.set(key,pair.map(([length,type])=>{
     if(!Number.isInteger(length)||length<64||length+start>bytes.length||!['webp','jpeg'].includes(type))throw Error('Image record')
     const out=new Blob([bytes.subarray(start,start+length)],{type:'image/'+type})
     start+=length
     return out
   }))
 }
 if(start!==bytes.length||store.size!==9)throw Error('Wrong number of views')
 for(const k of groups)for(const {id} of study(k).views)if(!store.has(study(k).sources[id].key))throw Error('Missing view')
 return store
}

export function measureLayout(){
 return `<div class="lm-body modal-scroll">
   <div class="lm-sites" role="group" aria-label="Choose a location">
    ${groups.map(k=>'<button type="button" data-lm-site="'+k+'">'+sites[k].short+'</button>').join('')}
   </div>
   <div class="lm-content">
    <div class="lm-left">
     <section aria-label="Photo comparison" class="lm-stage">
      <div class="lm-field" data-edge="both" role="group">
        <div class="lm-camera"><img class="lm-photo" alt=""><img class="lm-plate" alt=""><canvas class="lm-lines" width="1" height="1" hidden aria-hidden="true"></canvas></div>
        <svg aria-hidden="true" class="lm-overlay"></svg>
        <div class="lm-divider" aria-hidden="true"><span>${icon('split')}</span></div>
        <div class="lm-badges" aria-hidden="true"><span>Photo</span><span>ThreeRT</span></div>
        <div class="lm-aim" aria-hidden="true" hidden></div>
        <div class="lm-depth" role="status" hidden></div>
        <button type="button" class="lm-off" data-lm="fit" hidden></button>
        <div class="lm-status" role="status">Opening the photograph…</div>
      </div>
      <div class="lm-instruction" aria-live="polite" hidden></div>
      <div class="lm-control">
        ${btn('photo',icon('photo'),'Photograph only')}
        <input type="range" min="0" max="100" step="1" value="50" aria-label="Photograph on the left, model on the right">
        ${btn('plate',icon('rays'),'ThreeRT only')}
        <i></i>
        ${btn('marks',icon('focus'),'Show measurement')}
        ${btn('minus',icon('minus'),'Zoom out')}
        ${btn('plus',icon('plus'),'Zoom in')}
        ${btn('reset',icon('reset'),'Reset comparison')}
      </div>
     </section>
     <div class="lm-display" role="group" aria-label="Model rendering">
       <div class="lm-tabs">${btn('three','ThreeRT')}${btn('mesh','Full model')}</div>
       ${btn('edges',icon('focus')+' Outlines','Project full model outlines on both images')}
       ${btn('gauge',icon('ruler')+' Ruler','Measure on the model surface')}
     </div>
     <div class="lm-switch" role="group" aria-label="Photographs"></div>
     <div class="lm-credit"></div>
    </div>
    <section class="lm-info" aria-label="Measurement">
     <div class="lm-method lm-tabs" role="group" aria-label="What to measure">
       ${btn('pairs','Landmarks')}${btn('pick',icon('ruler')+' Surface ruler')}
     </div>
     <div class="lm-select"></div>
     <div class="lm-reading" aria-live="polite"></div>
     <div class="lm-links"></div>
     <div class="lm-notes"></div>
    </section>
   </div>
   <p class="lm-foot">These measurements describe a reconstruction. Photographs helped shape the model, so the two estimates share evidence. The digits allow comparison and do not establish survey accuracy.</p>
  </div>`
}

export function prepareMeasurements(modal,initial,options){
 const root=modal.querySelector('.lm-body')
 const $=s=>root.querySelector(s)
 const control=k=>$('[data-lm="'+k+'"]')
 const stage=$('.lm-stage'),field=$('.lm-field'),photo=$('.lm-photo'),plate=$('.lm-plate')
 const overlay=$('.lm-overlay'),range=$('.lm-control input'),status=$('.lm-status')
 let {k,a,b,view}=initial
 let ratio=.5,scale=1,tx=0,ty=0,pointer=null,shown=true,custom=false
 let archive=null,loading=null,urls=[],seq=0,done=false,ready=false
 const fit=control('fit')
 const lines=$('.lm-lines'),aim=$('.lm-aim'),readout=$('.lm-depth')
 let gauge=Array.isArray(initial.cells),mesh=gauge||!!initial.mesh,edges=!!initial.edges
 let cells=initial.cells?.slice()||[],cursor=null,grid=null,picks=[]
 const context=()=>({k,a,b,view,...(mesh?{mesh:true}:{}),...(edges?{edges:true}:{}),
   ...(gauge?{cells:cells.slice(),points:picks.slice()}:{} )})
 const grids=new Map()
 const validGrid=()=>grid?.cam===entry()
 const screenPoints=()=>gauge?picks.map(p=>p.pixel):frames().map(m=>imagePoint(entry(),m.p))
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
 const entry=()=>study(k).views[view]
 const activeExample=()=>sites[k].pairs.findIndex(([s,t])=>s===a&&t===b)
 const updateAddress=()=>options.change?.(context())
 const frames=()=>[a,b].map(i=>study(k).marks[i])
 function setRatio(r){
   ratio=clamp(r,0,1)
   const pct=Math.round(100*ratio)
   field.style.setProperty('--split',ratio*100+'%')
   field.dataset.edge=ratio===1?'photo':ratio===0?'render':'both'
   range.value=pct
   range.setAttribute('aria-valuetext',pct+'% photograph, '+(100-pct)+'% model')
   paint()
 }
 function viewBounds(){
   const [w,h]=entry().size
   const W=field.clientWidth,H=field.clientHeight
   const f=Math.min(W/w,H/h)*scale
   const u=clamp(tx*W,Math.min(0,(W-w*f)/2),Math.max(0,(w*f-W)/2))
   const v=clamp(ty*H,Math.min(0,(H-h*f)/2),Math.max(0,(h*f-H)/2))
   return {W,H,w,h,f,l:(W-w*f)/2+u,t:(H-h*f)/2+v}
 }
 // Mark positions differ slightly between the marked source pixel and the
 // reconstructed ray. Keep one continuous line on the fitted 3D coordinates.
 // Only draw actual source clicks as hollow pins on the photograph side.
 function paint(){
   if(done)return
   const {W,H,w,h,f,l,t}=viewBounds()
   if(!W||!H)return
   const place=([x,y])=>[x*f+l,y*f+t]
   const image=$('.lm-camera')
   Object.assign(image.style,{width:w*f+'px',height:h*f+'px',left:l+'px',top:t+'px'})
   plate.style.clipPath='inset(0 0 0 '+clamp((W*ratio-l)/(w*f)*100,0,100)+'%)'
   control('minus').disabled=scale<=1
   control('plus').disabled=scale>=6
   field.classList.toggle('lm-zoomed',scale>1)
   control('marks').setAttribute('aria-pressed',shown)
   fit.hidden=true
   aim.hidden=readout.hidden=true
   if(ready&&gauge&&cursor!==null&&validGrid()){
     const cell=readCell(grid,cursor)
     if(cell){
       const [x,y]=place(cell.pixel)
       aim.hidden=readout.hidden=false
       readout.textContent=metres(cell.distance)+' from camera'+(cell.edge?' · Edge':'')
       readout.classList.toggle('lm-high',y>H-85)
       aim.style.transform='translate('+x+'px,'+y+'px)'
     }
   }
   if(!shown||!ready){overlay.replaceChildren();field.style.removeProperty('--grip');return}
   const cam=entry()
   const p=screenPoints().map(xy=>xy&&place(xy))
   const good=([x,y],pad=0)=>x>=Math.max(l,pad)&&x<=Math.min(l+f*w,W-pad)&&y>=Math.max(t,pad)&&y<=Math.min(t+f*h,H-pad)
   const outside=p.flatMap((xy,i)=>xy&&good(xy)?[]:[i?'B':'A'])
   if(outside.length){
     fit.hidden=false
     fit.textContent=outside.join(' and ')+' outside view · Show both'
   }
   let svg=''
   // Place the grip clear of the measurement at small sizes.
   const nearGrip=([x,y])=>Math.hypot(x-W*ratio,y-H/2)<40
   field.style.setProperty('--grip',p.some(pos=>pos&&nearGrip(pos))?'74%':'50%')
   if(p.length===2&&!outside.length){
     const [[x,y],[u,v]]=p
     const edge='M'+x+' '+y+' L'+u+' '+v
     svg+='<path class="lm-shadow" d="'+edge+'"/><path class="lm-ink" d="'+edge+'"/>'
     const L=Math.hypot(x-u,y-v)
     const dx=(x+u)*.5,dy=(y+v)*.5
     if(L>148&&dx>51&&dx<W-51&&dy>48&&dy<H-21&&Math.abs(dx-W*ratio)>54){
       svg+='<g transform="translate('+dx+' '+dy+')"><rect x="-39" y="-13" width="78" height="26" rx="6"/><text y="4">'+metres(gauge?span(picks).distance:stats(k,a,b).direct)+'</text></g>'
     }
   }
   for(const [i,xy] of p.entries()){
     const raw=!gauge&&cam.obs[i?b:a]
     if(!xy||!good(xy,1))continue
     const [x,y]=xy
     let dy=y<66?23:-23,dx=0
     if(p[1-i]&&Math.abs(p[1-i][0]-x)<38&&Math.abs(p[1-i][1]-y)<45)dx=(i?1:-1)*17
     const U=clamp(x+dx,14,W-14),V=clamp(y+dy,14,H-14)
     svg+='<g transform="translate('+x+' '+y+')"><circle r="6" class="lm-halo"/><circle r="3.5" class="lm-dot"/></g>'
     if(raw){
       const [ax,ay]=place(raw)
       if(ax<W*ratio&&good([ax,ay],1))svg+='<circle class="lm-observed" r="8" cx="'+ax+'" cy="'+ay+'"/>'
     }
     svg+='<g transform="translate('+U+' '+V+')"><circle r="11.8"/><text y="4.1">'+(i?'B':'A')+'</text></g>'
   }
   overlay.setAttribute('viewBox','0 0 '+W+' '+H)
   overlay.innerHTML=svg
 }
 function resetImage(resetSplit=false){
   scale=1;tx=0;ty=0
   if(resetSplit)setRatio(.5)
   else paint()
 }
 function zoom(factor,px=null,py=null){
   const {W,H,f,l,t,w,h}=viewBounds()
   if(!W||!H)return
   const next=clamp(scale*factor,1,6),ratio=next/scale
   let x=px??W/2,y=py??H/2
   if(px===null&&scale===1){
     const pair=screenPoints()
     if(pair.length&&pair.every(Boolean)){
       x=l+f*pair.reduce((s,p)=>s+p[0],0)/pair.length
       y=t+f*pair.reduce((s,p)=>s+p[1],0)/pair.length
     }
   }
   tx=(x+(l+w*f/2-x)*ratio-W/2)/W
   ty=(y+(t+h*f/2-y)*ratio-H/2)/H
   scale=next
   if(scale===1)tx=ty=0
   paint()
 }
 function release(){
   for(const url of urls)URL.revokeObjectURL(url)
   urls=[]
 }
 const error=()=>{
   ready=false
   status.hidden=false
   status.innerHTML=(mesh||edges?'The model surface could not be opened. ':'The pictures could not be opened. ')+btn('retry','Try again')+(mesh||edges?btn('basic','Use photos'):'')
   stage.classList.add('lm-waiting')
   paint()
 }
 async function displayImage(fresh=true){
   const token=++seq,cam=entry(),ref=study(k).sources[cam.id]
   ready=false;pointer=null;cursor=null;release()
   status.hidden=false;status.textContent=mesh||edges?'Opening the model surface…':'Opening the photograph…'
   stage.classList.add('lm-waiting')
   if(fresh)resetImage()
   else paint()
   if(!validGrid())grid=null
   lines.hidden=true
   try{
     if(!archive){
       loading??=options.images().then(openArchive)
       const result=await loading
       if(done||token!==seq)return
       archive=result
     }
     if((mesh||edges)&&!grid){
       let job=grids.get(cam)
       if(!job){
         job=options.surface(context()).then(bytes=>loadSurface(bytes,cam))
         grids.set(cam,job)
         job.catch(()=>{if(grids.get(cam)===job)grids.delete(cam)})
       }
       const result=await job
       if(done||seq!==token)return
       grid=result
     }
     if(edges){
       if(lines.dataset.view!==ref.key){
         drawEdges(lines,grid)
         lines.dataset.view=ref.key
       }
       lines.hidden=false
     }
     const [jpg,rt]=archive.get(ref.key)
     urls=[jpg,mesh?grid.image:rt].map(b=>URL.createObjectURL(b))
     photo.alt=sites[k].name+' · '+sites[k].angles[view]+' · Photograph by '+ref.author
     plate.alt=mesh?'Full geometry of the reconstruction from the same camera':'ThreeRT rendering of the same view'
     photo.src=urls[0];plate.src=urls[1]
     await Promise.all([photo.decode(),plate.decode()])
     if(done||token!==seq)return
     for(const im of [photo,plate]){
       const [w,h]=cam.size
       if(!im.naturalWidth||Math.abs(im.naturalWidth/im.naturalHeight-w/h)>.004)throw Error('Image aspect')
     }
     ready=true;stage.classList.remove('lm-waiting')
     status.hidden=true
     if(gauge)readSurface()
     paint()
     if(options.auto&&gauge&&picks.length===2){
       options.auto=false
       options.launch?.(context())
     }
   }catch(e){
     if(done||token!==seq)return
     if(grid)grids.delete(cam)
     grid=loading=archive=null
     error()
   }
 }
 function imageControls(){
   const s=sites[k],d=study(k),cam=entry()
   const current=d.sources[cam.id]
   $('.lm-switch').innerHTML=s.angles.map((title,i)=>
     '<button type="button" data-lm-view="'+i+'" aria-pressed="'+(i===view)+'"><span>'+(i+1)+'</span>'+title+'</button>').join('')
   const flags=[a,b].map(i=>!!cam.obs[i])
   const tags=gauge?'First visible model surface':flags.every(Boolean)?'Both marked here':flags[0]?'A marked here · B projected':flags[1]?'A projected · B marked here':'Both projected here'
   $('.lm-credit').innerHTML='<p>'+sourceLine(current)+'</p><p>'+tags+' · '+(options.full?'Study JPEG':'Resized WebP')+'</p>'
   field.setAttribute('aria-label',s.name+'. '+tags+'. '+(gauge?'Pick two points or use arrow keys and Enter. Drag the divider to compare the photo and model.':'Drag to compare. At higher zoom drag the image to pan or drag the divider to compare.'))
   field.tabIndex=gauge?0:-1
   field.classList.toggle('lm-measuring',gauge)
   root.classList.toggle('lm-picking',gauge)
   $('.lm-instruction').hidden=!gauge
   $('.lm-badges span:last-child').textContent=mesh?'Full model':'ThreeRT'
   for(const [id,active]of Object.entries({gauge,pick:gauge,pairs:!gauge,three:!mesh,mesh,edges})){
     control(id).setAttribute('aria-pressed',active)
   }
   control('plate').title=mesh?'Full model only':'ThreeRT only'
   control('plate').setAttribute('aria-label',control('plate').title)
 }
 function resetCells(){
   cursor=null;cells=[];picks=[]
 }
 function readSurface(message=''){
   const available=validGrid()
   picks=available?surfacePoints(grid,cells):[]
   if(available&&picks.length!==cells.length){
     cells=[]
     message='The saved surface points could not be located.'
   }
   const n=picks.length,s=span(picks)
   const label=!available?'Opening the full model…':n===2?'Two model points':n===1?'Choose a second point':'Choose a point on the image'
   const status=message||label
   const row=(k,v)=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>'
   const depth=point=>metres(point.distance)
   const off=picks.some(p=>p.edge)
   const site=sites[k].name
   const compare=compareMarks(context())
   const targets=!n&&available&&projectedMarks(context())
   const describe=({surfaceMinusMark:q,name},i)=>{
     const difference=Math.abs(q)<.0005?'within 1 mm of':shiftLabel(q)+(q<0?' in front of':' beyond')
     return '<p><b>'+(i?'B':'A')+'</b> is '+difference+' the fitted position of '+safe(name)+'.</p>'
   }
   const compared=compare?'<div class="lm-depths"><b>Distance along the camera rays</b>'+compare.map(describe).join('')+
      '<p>These offsets can reflect a hidden centre, a nearer object or a difference in reconstruction.</p></div>':''
   const selected=control('undo')?.matches(':focus')?'undo':control('reverse')?.matches(':focus')?'reverse':null
   $('.lm-select').innerHTML='<div class="lm-header"><h3>'+site+'</h3><span>'+n+' / 2</span></div>'
   $('.lm-reading').innerHTML=`
     <div class="lm-surface-actions">${btn('undo',icon('back')+' Undo')}${btn('reverse',icon('swap')+' Swap')}${btn('clear',icon('reset')+' Clear')}</div>
     <dl class="lm-stats">
       ${row('Model span',s?metres(s.distance):'—')}
       ${row('Horizontal',s?metres(s.plan):'—')}
       ${row('Rise A to B',s?signed(s.rise):'—')}
     </dl>
     <b class="lm-pick-status">${safe(status)}</b>
     ${n===0?'<p>Tap either half of the image. Each tap finds the visible surface of the full model at that position. The photograph supplies the camera view.</p>':''}
     ${!n&&available?(targets?'<div class="lm-raycheck">'+btn('project',icon('focus')+' Check both landmarks','Find the model surfaces at the two fitted landmark positions')+'<p>'+frames().map(m=>safe(m.name)).join(' · ')+'</p></div>':'<p>Choose a photograph showing both landmarks to check their surfaces together.</p>'):''}
     ${n===1?'<p>A is '+depth(picks[0])+' from the camera. Place B on the same view.</p>':''}
     ${n===2&&!compare?'<p>The line joins two points on the model. Changing photographs starts a new measurement.</p>':compared}
     ${off?'<p class="lm-warn">Near an edge. An adjacent sample may lie on a different surface. Zoom in and check both points.</p>':''}
     ${n?'<div class="lm-table"><table><thead><tr><th>Point</th><th>X</th><th>Y</th><th>Z</th></tr></thead><tbody>'+picks.map((q,i)=>'<tr><th scope="row">'+(i?'B':'A')+'</th>'+q.xyz.map(v=>'<td>'+v.toFixed(3)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':''}`
   for(const [key,enabled]of [['undo',n],['clear',n],['reverse',n===2]])control(key).disabled=!enabled
   if(selected)control(selected)?.focus({preventScroll:true})
   const launch=options.tour?'<a class="lm-launch" href="'+safe(options.tour+address(context())+'&ruler=1')+'">'+icon('ruler')+' Open in the 3D tour '+icon('arrow')+'</a>':
     '<button type="button" class="lm-launch" data-lm="launch">'+icon('ruler')+'<span>'+(document.body.classList.contains('static')?'Visit this stop':'See in 3D')+'</span>'+icon('arrow')+'</button>'
   $('.lm-links').innerHTML=(s?launch:'')+
     '<div class="lm-subactions">'+(s?btn('save',icon('save')+' Save data','Save selected model surface points as JSON'):'')+btn('share',icon('link')+' Link','Copy the address of this measurement')+'</div><div role="status" class="lm-message" hidden></div>'
   const wasOpen=$('.lm-notes details')?.open
   const rows=picks.map((q,i)=>'<p>'+(i?'B':'A')+' is '+depth(q)+' from the camera. Sample spacing facing the camera is about '+shiftLabel(q.spacing)+'. The largest range change to a neighbouring sample is '+shiftLabel(q.jump)+'.</p>').join('')
   $('.lm-notes').innerHTML='<details'+(wasOpen?' open':'')+'><summary>How this ruler works</summary><p>Both halves use the same camera rays. We traced the first visible surface of the 16,110,299-triangle model at a spacing of about two original pixels. The glass rule matches the panoramic views. The ruler follows the full model, including when you tap the photograph.</p>'+rows+'<p>Drag the divider to compare. Zoom to inspect an edge. Change the view to start again. With the image focused use arrow keys and Enter, Shift for smaller steps and Backspace to undo.</p><p>Coordinates are in metres relative to the Rotunda floor. X points to the sanctuary, Y up and Z toward the entrance court. The mesh and registered cameras are estimates.</p></details>'
   const live=$('.lm-instruction')
   live.hidden=!gauge
   live.textContent=message||(s?metres(s.distance)+(off?' · Near edge':' · Model span'):label)
 }
 function changeCells(ids,message=''){
   cells=ids
   shown=true
   readSurface(message);paint();updateAddress()
 }
 function chooseCell(i){
   if(!validGrid()||!ready)return
   if(!readCell(grid,i))return readSurface('Choose a visible surface inside the picture.')
   if(cells.length===2)return readSurface('Clear the line or undo B to place a new point.')
   if(cells.includes(i))return readSurface('Move to another point on the surface.')
   changeCells([...cells,i])
 }
 function pickAt(x,y){
   if(!validGrid())return
   const {f,l,t}=viewBounds()
   chooseCell(cellAt(grid,(x-l)/f,(y-t)/f))
 }
 function surfaceKeys(e){
   if(!ready||!validGrid())return
   if(e.key==='Backspace'){e.preventDefault();changeCells(cells.slice(0,-1));return}
   if(e.key==='Delete'){e.preventDefault();changeCells([]);return}
   if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
   e.preventDefault()
   const {W,H,f,l,t,w,h}=viewBounds()
   if(cursor===null)cursor=cellAt(grid,(W/2-l)/f,(H/2-t)/f)
   if(e.key==='Enter'||e.key===' '){chooseCell(cursor);return}
   const d=e.shiftKey?1:Math.max(1,Math.round(6*grid.width/(w*f)))
   const x=clamp(cursor%grid.width+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),0,grid.width-1)
   const y=clamp(Math.floor(cursor/grid.width)+d*((e.key==='ArrowDown')-(e.key==='ArrowUp')),0,grid.height-1)
   cursor=y*grid.width+x
   const X=l+(x+.5)*w*f/grid.width,Y=t+(y+.5)*h*f/grid.height
   tx=(l+w*f/2-W/2+clamp(X,12,W-12)-X)/W
   ty=(t+h*f/2-H/2+clamp(Y,12,H-12)-Y)/H
   paint()
 }
 function renderChoices(){
   $('.lm-instruction').hidden=true
   const s=sites[k],marks=study(k).marks,index=activeExample()
   const markList=(value,exclude)=>marks.map((m,i)=>choice(i,m.name+(m.support<2?' · One photo':''),value===i,i===exclude||m.support<2)).join('')
   const label=(name,key,body)=>'<label><span>'+name+'</span><select data-lm-choice="'+key+'">'+body+'</select></label>'
   $('.lm-select').innerHTML=`
    <div class="lm-header"><h3>${s.name}</h3><span>${index<0?'Custom pair':String(index+1).padStart(2,'0')+' / '+String(s.pairs.length).padStart(2,'0')}</span></div>
    <div class="lm-pager">${btn('prev',icon('back'),'Previous example')}
      ${label('Measurement','example',s.pairs.map((row,i)=>choice(i,row[2],i===index&&!custom)).join('')+choice(-1,'Choose two marks',custom||index<0))}
      ${btn('next',icon('arrow'),'Next example')}</div>
    <div class="lm-endpoints">
      ${label('A','a',markList(a,b))}${btn('swap',icon('swap'),'Swap endpoints')}${label('B','b',markList(b,a))}
    </div>`
 }
 function readings(){
   const s=sites[k],d=study(k),[x,y]=frames(),r=stats(k,a,b)
   const row=s.pairs[activeExample()]
   const stat=(name,m)=>'<div><dt>'+name+'</dt><dd>'+m+'</dd></div>'
   const n=new Set([...x.rays,...y.rays]).size
   const unstable=r.endpoints.flatMap((s,i)=>s.maxShift>.1?[{name:i?'B':'A',shift:s.maxShift}]:[])
   const warning=Math.abs(r.largest.change)>.05
   const concerns=[
     ...(warning?['The length changes by up to '+shiftLabel(r.largest.change)+'.']:[]),
     ...unstable.map(e=>'Point '+e.name+' moves by up to '+shiftLabel(e.shift)+'.')
   ]
   const model=r.model==null?'':`<p class="lm-model">The corresponding model span is <b>${metres(r.model)}</b>.</p>`
   const hint=concerns.length?'<p class="lm-warn">Use with care. We refit the marks after leaving out one photo at a time. '+concerns.join(' ')+'</p>':''
   $('.lm-reading').innerHTML=`
    <dl class="lm-stats">
     ${stat('Photo estimate',metres(r.direct))}
     ${stat('Horizontal',metres(r.horizontal))}
     ${stat('Rise A to B',signed(r.rise))}
    </dl>
    <p class="lm-caption">${row?row[3]:s.info}</p>${model}${hint}
    <div class="lm-counts">${icon('photo')} <span>A · ${viewCount(x.support)}</span><i></i><span>B · ${viewCount(y.support)}</span></div>`
   const atlas=options.atlas?link(options.atlas+atlasAddress(k,a,b),icon('cloud')+' Point cloud '+icon('leave')):''
   $('.lm-links').innerHTML=`
    ${options.tour?'<a class="lm-launch" href="'+safe(options.tour+address(context())+'&ruler=1')+'">'+icon('ruler')+' Open in the 3D tour '+icon('arrow')+'</a>':
     '<button type="button" class="lm-launch" data-lm="launch">'+icon('ruler')+'<span>'+(document.body.classList.contains('static')?'Visit this stop':'See in 3D')+'</span>'+icon('arrow')+'</button>'}
    <div class="lm-subactions">${atlas}${btn('save',icon('save')+' Save data','Save coordinates and camera checks as JSON')}${btn('share',icon('link')+' Link','Copy the address of this measurement')}</div>
    <div role="status" class="lm-message" hidden></div>`
   const details=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>'
   const coord=(name,m)=>'<tr><th scope="row">'+name+'</th>'+m.p.map(v=>'<td>'+v.toFixed(3)+'</td>').join('')+'<td>'+m.px.toFixed(1)+'</td></tr>'
   const cite=id=>sourceLine(d.sources[id])
   const why=Object.keys(d.sources).filter(id=>x.rays.includes(+id)||y.rays.includes(+id))
   const single=d.marks.filter(m=>m.support<2)
   $('.lm-notes').innerHTML=
    details('How to read the marks',`<p>Drag the divider to compare the photo with either model view. Zoom in to examine the marks. The line joins two reconstructed points and can pass through objects or open space.</p>
     <p>A filled dot shows a fitted point. A hollow ring on the photo shows the original image mark. Where no ring is present, this camera did not contribute a mark for that endpoint.</p>
     <p>Full model uses all 16,110,299 triangles and the tour lighting. ThreeRT uses a smaller selection with reflected light. Outlines show modeled edges on both sides from the full geometry.</p>
     <p>${s.note}</p>${single.length?'<p>Only one photograph records '+single.map(x=>safe(x.name)).join(' and ')+'. One view cannot determine depth, so these marks are unavailable for measurement.</p>':''}`)+
    details('Coordinates and sensitivity',`<p>Values use metres from the centre of the Rotunda floor. X points towards the sanctuary, Y up and Z towards the entrance court. The last column gives the median image residual in pixels.</p>
     <table><thead><tr><th>Mark</th><th>X</th><th>Y</th><th>Z</th><th>px</th></tr></thead><tbody>${coord('A',x)}${coord('B',y)}</tbody></table>
     <p>The original estimate uses architectural constraints. Holding the cameras fixed and fitting only the marked pixels with equal weight gives <b>${metres(r.fit)}</b>.</p>
     <p>Leaving out one of the ${n} photos at a time changes that refit by at most <b>${shiftLabel(r.largest.change)}</b>. This tests dependence on a single camera. It cannot detect errors in the common scale or alignment.</p>
     <p>The largest movement in any direction is <b>${shiftLabel(r.endpoints[0].maxShift)}</b> for A and <b>${shiftLabel(r.endpoints[1].maxShift)}</b> for B. A point can move sideways without much change in length.</p>
     <p>The data file includes each trial and its source photograph. A warning appears above if a refitted length shifts by over 5 cm or either point moves by over 10 cm.</p>`)+
    details(viewCount(n)+' for this measurement',`<p>Each link opens the original file page at Wikimedia Commons. The letters identify which marks each view contributes. ${options.full?'The study JPEGs are the files used to fit the cameras. Larger originals may be available on Commons.':'The displayed photographs were resized and encoded as WebP.'} The overlaid annotations can be hidden.</p>
     <ul>${why.map(id=>'<li><span>'+[x.rays.includes(+id)?'A':'',y.rays.includes(+id)?'B':''].join('')+'</span><div>'+cite(id)+'<br><small>'+safe(d.sources[id].title)+'</small></div></li>').join('')}</ul>`)
 }
 function save(){
   const body=gauge?surfaceReport(context()):snapshot(context())
   const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)+'\n'],{type:'application/json'}))
   const aEl=document.createElement('a')
   aEl.href=url;aEl.download='holy-sepulchre-'+sites[k].stop+'-'+(gauge?'surface-'+cells.join('-'):a+'-'+b)+'.json'
   aEl.click()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 async function share(){
   const local=location.protocol==='file:'||options.local
   const value=(local?'':location.href.split('#')[0])+address(context())
   const target=$('.lm-message')
   let copied=false
   try{await navigator.clipboard.writeText(value);copied=true}catch{}
   if(!target.isConnected)return
   target.hidden=false
   target.textContent=local?(copied?'View code copied. Add it after the file name in the address bar.':'Add this view code after the file name in the address bar.'):copied?'Link copied.':'Copy this link.'
   if(!copied){
     const input=document.createElement('input')
     input.value=value;input.readOnly=true;input.setAttribute('aria-label','View address')
     target.append(input);input.select()
   }
 }
 function refresh(picture=false,focus){
   const wasOpen=[...root.querySelectorAll('.lm-notes details')].map(item=>item.open)
   for(const b of root.querySelectorAll('[data-lm-site]'))b.setAttribute('aria-pressed',b.dataset.lmSite===k)
   if(gauge)readSurface()
   else{renderChoices();readings()}
   imageControls()
   root.querySelectorAll('.lm-notes details').forEach((d,i)=>d.open=wasOpen[i]||false)
   if(picture)displayImage(picture!=='same')
   else resetImage()
   updateAddress()
   if(focus)$(focus)?.focus({preventScroll:true})
 }
 function example(i,focus){
   const n=sites[k].pairs.length
   ;({a,b}=spanFrom(k,(i+n)%n))
   custom=false;refresh(false,focus)
 }
 function showSite(site){
   if(site===k)return
   k=site;view=0;custom=false;resetCells()
   ;({a,b}=spanFrom(k,0))
   refresh(true)
 }
 function camera(i){
   if(i===view)return
   view=i;resetCells()
   refresh(true,'[data-lm-view="'+view+'"]')
 }
 // A deep link may be waiting for its camera. Direct interaction supersedes it.
 const cancelAuto=()=>{options.auto=false}
 for(const event of ['pointerdown','keydown','click','input'])root.addEventListener(event,cancelAuto,true)
 root.onclick=e=>{
   const button=e.target.closest('button')
   if(!button||!root.contains(button)||button.disabled)return
   const {lm,lmView,lmSite}=button.dataset
   if(lmSite)return showSite(lmSite)
   if(lmView!=null)return camera(+lmView)
   switch(lm){
     case 'prev':case 'next':{
       const i=activeExample()
       example(i<0?0:i+(lm==='prev'?-1:1),'[data-lm="'+lm+'"]')
       break
     }
     case 'fit':{
       const cam=entry()
       if(gauge||cam.obs[a]&&cam.obs[b]){
         resetImage()
         control('marks').focus({preventScroll:true})
       }else camera(study(k).views.findIndex(c=>c.obs[a]&&c.obs[b]))
       break
     }
     case 'swap':{
       ;[a,b]=[b,a]
       custom=false
       refresh(false,'[data-lm="swap"]')
       break
     }
     case 'pairs':case 'pick':case 'gauge':{
       const next=lm==='gauge'?!gauge:lm==='pick'
       if(gauge===next)break
       gauge=next
       if(gauge){mesh=true;shown=true}
       cursor=null
       refresh('same')
       break
     }
     case 'edges':edges=!edges;refresh('same');break
     case 'three':case 'mesh':
       if(mesh===(lm==='mesh'))break
       mesh=lm==='mesh'
       if(!mesh)gauge=false
       refresh('same')
       break
     case 'basic':
       gauge=edges=mesh=false;refresh('same');break
     case 'project':{
       const targets=projectedMarks(context())
       if(!targets||!validGrid()||!ready)return
       resetImage()
       changeCells(targets.map(t=>t.index))
       field.focus({preventScroll:true})
       field.scrollIntoView({block:'nearest'})
       break
     }
     case 'undo':changeCells(cells.slice(0,-1));break
     case 'clear':changeCells([]);break
     case 'reverse':changeCells([...cells].reverse());break
     case 'marks':shown=!shown;paint();break
     case 'plus':zoom(1.55);break
     case 'minus':zoom(1/1.55);break
     case 'reset':shown=true;resetImage(true);break
     case 'photo':setRatio(1);break
     case 'plate':setRatio(0);break
     case 'save':save();break
     case 'share':share();break
     case 'retry':displayImage();break
     case 'launch':options.launch?.(context());break
   }
 }
 root.onchange=e=>{
   const t=e.target,key=t.dataset.lmChoice
   if(!key)return
   const ix=Number(t.value)
   if(key==='example'){
     if(ix<0){custom=true;$('[data-lm-choice=a]').focus();return}
     example(ix,'[data-lm-choice=example]')
   }else{
     if(!validPair(k,key==='a'?ix:a,key==='b'?ix:b))return
     if(key==='a')a=ix
     else b=ix
     custom=false;refresh(false,'[data-lm-choice="'+key+'"]')
   }
 }
 range.oninput=()=>setRatio(+range.value/100)
 field.onpointerdown=e=>{
   if(!ready||e.button!==0||pointer||e.target.closest('button'))return
   const rect=field.getBoundingClientRect()
   const x=e.clientX-rect.left,y=e.clientY-rect.top
   const pick=gauge&&Math.abs(x-rect.width*ratio)>13||gauge&&(ratio===0||ratio===1)
   const drag=(pick||scale>1)&&Math.abs(x-rect.width*ratio)>21
   if(!drag&&!pick&&!gauge)setRatio(x/rect.width)
   if(gauge){cursor=null;aim.hidden=readout.hidden=true;field.focus({preventScroll:true})}
   const {W,H,f,w,h,l,t}=viewBounds()
   pointer={id:e.pointerId,x,y,drag,pick,moved:false,u:(l+w*f/2-W/2)/W,v:(t+h*f/2-H/2)/H}
   field.setPointerCapture(e.pointerId)
 }
 field.onpointermove=e=>{
   if(!pointer||pointer.id!==e.pointerId)return
   const rect=field.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
   if(gauge&&!pointer.moved){
     if(Math.hypot(x-pointer.x,y-pointer.y)<4)return
     pointer.moved=true
   }
   if(pointer.drag){
     tx=pointer.u+(x-pointer.x)/rect.width;ty=pointer.v+(y-pointer.y)/rect.height
     paint()
   }else setRatio(x/rect.width)
 }
 field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>{
   if(pointer?.id!==e.pointerId)return
   const prev=pointer
   pointer=null
   if(e.type==='pointerup'&&gauge&&!prev.moved){
     if(prev.pick||Math.abs(prev.y-field.clientHeight*(parseFloat(field.style.getPropertyValue('--grip'))||50)/100)>17)pickAt(prev.x,prev.y)
     else readSurface('Drag the handle to uncover the surface.')
   }
 }
 field.ondblclick=e=>{
   const r=field.getBoundingClientRect()
   if(gauge||e.target.closest('button'))return
   if(scale>1)resetImage()
   else zoom(2.3,e.clientX-r.left,e.clientY-r.top)
 }
 const resized=new ResizeObserver(()=>paint())
 resized.observe(field)
 root.onkeydown=e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.target.matches('select,input,textarea'))return
   if(gauge&&e.target===field){
     surfaceKeys(e)
     if(e.defaultPrevented)return
   }
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     const sign=e.key==='ArrowRight'?1:-1
     if(e.target.matches('[data-lm-site]')){
       showSite(groups[(groups.indexOf(k)+groups.length+sign)%groups.length])
       $('[data-lm-site="'+k+'"]').focus()
     }else camera((view+sign+3)%3)
     e.preventDefault()
   }
   if(e.key==='+'||e.key==='='||e.key==='-'){zoom(e.key==='-'?1/1.55:1.55);e.preventDefault()}
 }
 refresh(true)
 return ()=>{
   done=true;seq++;release();resized.disconnect()
   root.onclick=root.onchange=root.onkeydown=null
   for(const event of ['pointerdown','keydown','click','input'])root.removeEventListener(event,cancelAuto,true)
   archive=loading=grid=null;grids.clear()
 }
}
