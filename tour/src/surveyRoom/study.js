import {scanControls} from '../scanControls.js'
import {icon} from '../icons.js'
import {roomResources} from './resources.js'
import {readToken,tokenOf,frameFor} from './renderer.mjs'
import {roomRequest,resetCamera,roomLink,supportIds,presets,viewOf,preset,layers,spanOf,
 metric,visibleLayers,limits,reading,wrapped} from './views.mjs'
import {meta,labels,names,sum,clamp,methods} from './geometry.mjs'
import {scene,canvases,makeSection,printImage} from './drawing.js'
import {bandLevel} from './profile.mjs'
import {output} from './readings.js'
import {chapelAtlas,atlasLink,focusOf} from './atlas.mjs'
export {roomLayout} from './layout.js'
export {roomRequest,roomLink}

const sequence=[...Object.keys(presets),...supportIds]
const fmt=n=>n.toLocaleString('en-US')
function download(blob,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download=name
 document.body.append(link)
 link.click()
 link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function json(record,name){
 download(new Blob([JSON.stringify(record,null,2)+'\n'],{type:'application/json'}),name+'.json')
}
function image(canvas,name){
 canvas.toBlob(blob=>{if(blob)download(blob,name+'.png')},'image/png')
}
export function tourReading(s,marks){
 const data=reading(s,marks)
 if(!data.span)return
 const stop=s.page==='section'?(s.column%2?'floor-mosaic':'north-altar'):preset(s.place,s.detail).stop
 return {chapel:true,points:data.points.map(p=>({xyz:p.church,key:p.key})),stop,data,
   state:roomRequest(new URLSearchParams(data.link.split('?')[1]))}
}

export function prepareRoom(host,initial,api){
 const root=host.querySelector('.hr'),$=sel=>root.querySelector(sel),fields=output(root)
 const surface=$('.hr-scene'),plot=$('.hr-profile'),picture=$('.hr-picture'),box=$('.hr-plot')
 const {field,id,button}=fields
 const s=initial||roomRequest()
 let closed=false,busy=false,need=false,dirty=0,job=0,timer,debounce,toastTimer,quiet=false
 let detail,summary,dots=[],result,marks=[],awake=false,importing=false,large=false
 const warnings=$('.hr-alert')
 const controller=new AbortController(),on=(el,k,f)=>el.addEventListener(k,f,{signal:controller.signal})
 const files=roomResources(api,stats=>{
   if(closed)return
   fields.cloud(s,stats)
   root.dataset.maps=stats.maps
   root.dataset.worker=stats.worker?'yes':'no'
   if(!stats.mesh)status('Loading the model…')
   else if(stats.maps&&stats.maps<stats.total&&firstView())status(`Colour maps · ${stats.maps} / ${stats.total}`)
 })
 const codes=api.atlas?chapelAtlas(api.bytes):null
 const atlas=$('.hr-atlas')
 function related(points){
   atlas.hidden=true
   if(!codes||!points.length||points.some(p=>p.kind==='model'))return
   codes(points).then(ids=>{
     if(closed||points!==marks)return
     const hash=atlasLink(points,ids)
     if(hash){atlas.href=api.atlas+hash;atlas.hidden=false}
   }).catch(()=>{if(!closed)message('The cross-reference to the atlas could not open.')})
 }
 const firstView=()=>s.page==='space'&&visibleLayers(s).includes('model')
 function message(text,ms=2800){
   if(closed)return
   clearTimeout(toastTimer)
   const el=$('.hr-toast')
   el.hidden=!text
   el.textContent=text
   if(text&&ms)toastTimer=setTimeout(()=>el.hidden=true,ms)
 }
 function status(text){
   if(closed)return
   root.dataset.ready=text?'no':'yes'
   for(const el of root.querySelectorAll('.hr-loading')){
     el.textContent=text;el.hidden=!text
   }
 }
 function problem(error){
   if(closed||error?.name==='AbortError')return
   status('')
   root.dataset.ready='error'
   warnings.hidden=false
   warnings.querySelector('span').textContent=(error?.message||'The drawing could not open')+'. Check the study files or try again.'
 }
 function repaint(){
   if(closed)return
   if(s.page==='section'){
     if(detail)dots=makeSection(plot,detail,s,marks)
   }else if(result)scene(surface,result,s,marks)
 }
 function dimensions(el){
   const w=el.clientWidth,h=el.clientHeight
   if(w<10||h<10)return
   const max=files.mobile?1150000:2240000
   const ratio=Math.min(Math.sqrt(max/(w*h)),Math.max(1.35,Math.min(2,devicePixelRatio)))
   return {w,h,ratio}
 }
 function setMarks(a){
   marks=a.filter(Boolean).slice(0,2)
   s.pending=[]
   fields.selected(marks)
   related(marks)
   button('launch').dataset.reading=marks.length===2?roomLink(s,marks):''
   root.dataset.hits=marks.length
   button('frame').disabled=!marks.length
   repaint()
 }
 function record(p){
   if(!p){message('No visible surface here. Try a nearby point.');return}
   if(marks.length===2){message('Undo or clear the two points to start a new reading.');return}
   if(marks.some(a=>tokenOf(a)===tokenOf(p))){
     message('That point is already marked.');return
   }
   setMarks([...marks,p])
 }
 async function restore(){
   if(!s.pending?.length||importing)return
   importing=true
   try{
     await Promise.all(s.pending.map(t=>{
       const a=readToken(t)
       if(a.kind!=='model')return files.cloud(a.kind,a.ordinal>=meta[a.kind].sample)
     }))
     const points=await files.ask({type:'restore',tokens:s.pending})
     if(points.some(p=>!p))message('One of the saved points is unavailable.')
     setMarks(points)
     if(s.frame&&marks.length){
       s.frame=false
       const {span,az,tilt,center,crop}=focusOf(marks)
       Object.assign(s,{center,az,tilt,zoom:1,frameSpan:span,crop:s.pillar?null:crop})
       fields.display(s)
     }
   }finally{importing=false}
 }
 function launch(){
   const pair=tourReading(s,marks)
   if(pair){button('launch').dataset.reading=pair.data.link;api.launch(pair,message)}
 }
 async function render2d(version){
   const size=dimensions(box)
   if(!size)return
   const {mm,column:i,source:k}=s
   status('Reading both full scans…')
   await Promise.all(methods.map(key=>files.cloud(key,true)))
   if(closed||dirty!==version)return
   const data=await files.ask({type:'profiles',mm,i,k})
   if(closed||dirty!==version)return
   const item=fields.stats(s,data)
   if(!item)throw Error('Missing column readings')
   summary=data;detail={...size,item}
   root.dataset.height=item.mm
   repaint()
   status('')
 }
 async function render3d(version,draft){
   const size=dimensions(picture)
   if(!size)return
   const {w:width,h:height,ratio}=size
   const layers=visibleLayers(s),full=s.full&&!draft
   const view=viewOf(s,width,height)
   const tasks=[]
   if(!draft&&layers.includes('model')&&files.stats.maps!==files.stats.total){
     // Draw the complete untextured mesh while the maps stream in.
     if(!result){
       const w=Math.round(width),h=Math.round(height)
       const res=await files.ask({type:'draw',w,h,id:++job,layers:['ivory'],view,options:{draft:true}})
       if(closed||dirty!==version)return
       result={width,height,ratio,view,w,h,images:canvases(res.outputs,w,h),id:res.id,draft:true}
       repaint()
     }
     tasks.push(files.colour())
   }
   for(const k of layers)if(methods.includes(k)){
     if(full&&!files.stats.full.includes(k))status('Opening all '+fmt(meta[k].count)+' points…')
     tasks.push(files.cloud(k,full))
   }
   await Promise.all(tasks)
   if(closed||dirty!==version)return
   const factor=draft?Math.min(1,Math.sqrt(125000/(width*height))):ratio
   const w=Math.max(1,Math.round(factor*width)),h=Math.max(1,Math.round(factor*height))
   const shadow=files.mobile?1040:Math.max(1360,Math.min(2144,Math.ceil(Math.max(w,h)*1.35)))
   const options={draft,full,density:s.density,points:s.paint?1:0,shadow}
   if(!draft)status('Resolving fine detail…')
   const res=await files.ask({type:'draw',w,h,layers,id:++job,view,options})
   if(closed||dirty!==version&&!draft)return
   if(s.page!=='space'||visibleLayers(s).join()!==layers.join())return
   result={width,height,ratio,view,w,h,images:canvases(res.outputs,w,h),id:res.id,draft}
   fields.cloud(s,files.stats)
   root.dataset.frame=res.id
   root.dataset.detail=draft?'moving':'fine'
   root.dataset.counts=res.outputs.map(t=>t.samples).join('/')
   repaint()
   status(draft?'Preview':'')
 }
 async function flush(){
   if(busy||closed||!awake||!need)return
   busy=true;need=false
   const version=dirty
   try{
     await files.ready()
     if(version!==dirty||closed)return
     await restore()
     if(version!==dirty||closed)return
     if(s.page==='section')await render2d(version)
     else await render3d(version,quiet&&!!result)
     if(s.launch&&!quiet&&version===dirty&&!closed){
       s.launch=false
       if(marks.length===2)launch()
     }
   }catch(e){problem(e)}
   finally{
     busy=false
     if(need&&!closed)requestAnimationFrame(flush)
   }
 }
 function schedule(motion=false){
   if(closed)return
   warnings.hidden=true
   dirty++;need=true
   quiet=motion
   clearTimeout(timer)
   if(motion)timer=setTimeout(()=>schedule(false),175)
   root.dataset.ready='no'
   if(!motion&&s.page==='space')status(result?'Updating…':'Reading the chapel…')
   if(s.page==='section')status('Reading the section…')
   requestAnimationFrame(flush)
 }
 function refresh(){
   fields.display(s)
   fields.cloud(s,files.stats)
   schedule()
 }
 function place(key,detail='shaft'){
   s.place=key;s.detail=detail
   const i=supportIds.indexOf(key)
   if(i>=0)s.column=i
   resetCamera(s)
   refresh()
 }
 function move(){
   fields.pose(s)
   schedule(true)
 }
 function spin(x,y){
   s.az=wrapped(s.az-x*.38)
   s.tilt=clamp(s.tilt+y*.34,-90,90)
   move()
 }
 function shift(x,y,angle=1){
   const {width,height}=surface.getBoundingClientRect()
   const f=frameFor(viewOf(s,width,height),width,height)
   const u=sum(sum([0,0,0],f.basis[0],-x/f.scale),f.basis[1],y/f.scale)
   s.center=sum(s.center,u,angle).map(a=>clamp(a,-32,32))
 }
 function magnify(q,x,y){
   const old=s.zoom,rect=surface.getBoundingClientRect()
   const zoom=clamp(old*q,.36,65)
   if(Number.isFinite(x))shift(x-rect.left-rect.width/2,y-rect.top-rect.height/2,old/zoom-1)
   s.zoom=zoom
   move()
 }
 function reset(){
   resetCamera(s)
   refresh()
 }
 async function inspect(x,y){
   if(!result||result.draft||busy||need||root.dataset.ready!=='yes'){
     message('Wait for the full surface to settle, then select a point.');return
   }
   const r=surface.getBoundingClientRect(),u=(x-r.x)/r.width,v=(y-r.y)/r.height
   const layer=result.images[result.images.length===2&&u>=s.split?1:0].layer
   const frame=result
   const request={type:'pick',id:result.id,layer,x:clamp(Math.floor(u*frame.w),0,frame.w-1),
      y:clamp(Math.floor(v*frame.h),0,frame.h-1),radius:methods.includes(layer)?Math.round(4*frame.w/frame.width):0}
   try{
     const answer=await files.ask(request)
     if(answer.stale||frame!==result||closed||root.dataset.ready!=='yes')return
     record(answer.selected)
   }catch(error){problem(error)}
 }
 scanControls(surface,{inspect,spin,magnify,reset,pan:(x,y)=>{shift(x,y);move()},panFirst:()=>s.pan})

 async function dotPick(event){
   if(!detail||!summary||root.dataset.ready!=='yes')return
   const rect=plot.getBoundingClientRect()
   const x=event.clientX-rect.x,y=event.clientY-rect.y
   let best,distance=11
   for(const item of dots){
     const d=Math.hypot(x-item.u,y-item.v)
     if(d<distance){best=item;distance=d}
   }
   if(!best){message('Select a dot or use Read diameter.');return}
   const item=detail.item
   const tokens=[tokenOf({kind:item.k,ordinal:best.ordinal})]
   const [p]=await files.ask({type:'restore',tokens})
   if(!closed&&item===detail.item)record(p)
 }
 function measure(){
   if(!detail||root.dataset.ready!=='yes')return
   const item=detail.item
   setMarks(item[s.beam==='ew'?'eastWest':'northSouth'])
 }
 function saveReport(){
   if(!detail||!summary||root.dataset.ready!=='yes')return
   const {mm,i,k,views}=summary
   const record=reading(s,marks)
   const info={
     ...record,id:labels[i],heightMm:mm,source:k,kind:'Transverse sections of model shafts',
     sampling:'All recorded observations within 0.68 m per horizontal axis of nominal centre, from 60 mm below to 60 mm above the chosen level. Coverage requires six observations per 10° within 45 mm of the design radius. Signed radial quantiles p05, p50, p95 in mm for points within ±130 mm.',
     extent:'Body statistics use 0.810 to 2.380 m above the chapel floor. Bearings start at north and run clockwise. Cut segment arrays contain [x1,z1,x2,z2] in metres. Sample arrays contain [x,z,heightMm,ordinal,radialDifferenceM].',
     columns:views.map(v=>v.map(item=>({...item,id:labels[item.i],eastWestM:spanOf(item.eastWest).metres,northSouthM:spanOf(item.northSouth).metres})))
   }
   json(info,'st-helena-'+supportIds[i]+'-'+mm)
 }
 function savePlate(){
   if(root.dataset.ready!=='yes'){message('The picture is still updating.');return}
   const target=document.createElement('canvas'),isSection=s.page==='section'
   let title,caption
   if(isSection&&detail){
     makeSection(target,detail,s,marks)
     title=names[s.column]+' shaft at '+(s.mm/1000).toFixed(3)+' m · '+layers[s.source]
     const {band}=detail.item
     caption='Model in gold · '+fmt(band.near)+' points within 45 mm · '+band.present+' of 36 sectors with at least six returns · North up'
   }else if(!isSection&&result&&!result.draft){
     scene(target,result,s,marks,true)
     const list=visibleLayers(s).map(k=>layers[k]).join(' + ')
     title=preset(s.place,s.detail).title+' · '+list
     const cut=s.axis?' · '+['','East','Height','South'][s.axis]+(s.side===1?' ≤ ':' ≥ ')+s.level.toFixed(3)+' m':''
     const filter=s.paint&&s.mode!=='model'?' · Nearest surface 0–200+ mm':''
     caption='Orthographic · '+s.az.toFixed(1)+'° / '+s.tilt.toFixed(1)+'°'+cut+filter
   }else return
   if(marks.length===2)caption+=' · A to B '+metric(spanOf(marks).metres)
   const rendered=printImage(target,[title,caption],'Church model and registered observations · Interpretation only · https://creativecommons.org/licenses/by/4.0/')
   image(rendered,'st-helena-'+(isSection?supportIds[s.column]+'-'+s.mm:s.place))
 }
 async function copy(){
   const hash=roomLink(s,marks)
   const relative=location.protocol==='file:'
   const text=relative?location.pathname.split('/').pop()+hash:location.href.split('#')[0]+hash
   try{
     await navigator.clipboard.writeText(text)
     message(relative?'File name and view copied. Keep the link beside this file.':'View link copied')
   }catch{
     const area=document.createElement('textarea')
     area.value=text
     area.style.cssText='position:fixed;top:0;left:0;opacity:0'
     root.append(area)
     area.select()
     let ok=false
     try{ok=document.execCommand('copy')}catch{}
     area.remove()
     if(ok)message('View link copied')
     else{
       const blob=new Blob([text],{type:'text/plain'})
       download(blob,'st-helena-link.txt')
       message('View link saved as text')
     }
   }
 }
 function expand(next){
   if(large===next)return
   large=next
   root.classList.toggle('hr-wide',large)
   button('large').innerHTML=icon(large?'shrink':'full')
   const label=large?'Restore size':'Expand drawing'
   button('large').setAttribute('aria-label',label)
   button('large').title=label
   schedule()
 }
 async function nearest(){
   if(marks.length!==1||marks[0].kind==='model'||closed)return
   const p=marks[0],btn=button('nearest')
   btn.disabled=true
   try{
     const {hit,metres}=await files.ask({type:'nearest',token:tokenOf(p)})
     if(closed||p!==marks[0]||marks.length!==1)return
     if(Math.abs(1000*metres-p.mm)>1.4)throw Error('Unexpected change in the nearest distance')
     setMarks([p,hit])
     actions.frame()
   }catch(error){problem(error)}
   finally{btn.disabled=false}
 }
 const actions={
   nearest,
   page:v=>{expand(false);s.page=v;refresh()},
   mode:v=>{
     s.mode=v
     if(methods.includes(v))s.source=v
     refresh()
   },
   surface:v=>{s.ivory=v==='ivory';refresh()},
   detail:v=>place(s.place,v),
   column:v=>place(supportIds[Number(v)],s.pillar?s.detail:'shaft'),
   sun:v=>{s.light=Number(v);refresh()},
   profile:v=>{s.column=Number(v);refresh()},
   source:v=>{s.source=v;if(methods.includes(s.mode))s.mode=v;refresh()},
   paint:v=>{s.paint=v==='distance';refresh()},
   beam:v=>{s.beam=v;fields.display(s);if(summary&&detail&&root.dataset.ready==='yes'){fields.stats(s,summary);repaint()}},
   swap:()=>{s.reverse=!s.reverse;refresh()},
   middle:()=>{s.split=.5;fields.display(s);repaint()},
   prev:()=>place(sequence[(sequence.indexOf(s.place)+sequence.length-1)%sequence.length]),
   next:()=>place(sequence[(sequence.indexOf(s.place)+1)%sequence.length]),
   pan:()=>{s.pan=!s.pan;fields.display(s)},
   in:()=>magnify(1.45),
   out:()=>magnify(1/1.45),
   reset,large:()=>expand(!large),
   flip:()=>{s.side*=-1;refresh()},
   mark:()=>{s.mark=!s.mark;refresh()},
   all:()=>{s.full=!s.full;refresh()},
   room:()=>place('room'),
   restore:()=>{s.crop=null;refresh()},
   frame:()=>{
     if(!marks.length)return
     s.page='space';s.place='descent';s.detail='shaft'
     resetCamera(s)
     const {span,az,tilt,center,crop}=focusOf(marks)
     const mixed=marks.length===2&&marks.some(p=>p.kind==='model')&&marks.some(p=>p.kind!=='model')
     const fixed=mixed&&spanOf(marks).metres<.41
     if(fixed){
       const m=marks[0].xyz,n=marks[1].xyz
       const radius=clamp(spanOf(marks).metres*1.12,.098,.21)
       for(let j=0;j<3;j++){
         crop[j]=Math.min(m[j],n[j])-radius
         crop[j+3]=Math.max(m[j],n[j])+radius
       }
     }
     // The closest point on a smooth face lies on its normal. Looking
     // square across that line hides the surface in a thin edge. Turn
     // the camera obliquely and keep both endpoints in the same crop.
     const angle=fixed?wrapped(az+(marks[0].kind==='model'?-31:31)):az
     Object.assign(s,{center,az:angle,tilt:fixed?13:tilt,zoom:1,
       frameSpan:fixed?clamp(spanOf(marks).metres*3.5,.15,1.4):span,
       crop,axis:0,level:0})
     const types=[...new Set(marks.map(p=>p.kind))]
     const k=types.find(v=>methods.includes(v))
     if(k){
       s.mode='compare';s.full=true;s.source=types.find(v=>v!==k&&methods.includes(v))||k
       s.both=types.length===2&&!types.includes('model')
       s.reverse=mixed&&marks[0].kind!=='model'
       if(types.length===2)s.split=.5
     }else s.mode='model'
     refresh()
     picture.scrollIntoView({block:'nearest'})
   },
   visit:()=>api.visit(preset(s.place,s.detail).stop),
   undo:()=>setMarks(marks.slice(0,-1)),clear:()=>setMarks([]),
   save:savePlate,copy,launch,measure,report:saveReport,
   download:async()=>{
     const record=reading(s,marks)
     if(codes&&marks.some(p=>p.kind!=='model')){
       try{
         const keys=await codes(record.points)
         record.points.forEach((p,i)=>{if(keys[i])p.atlas=keys[i]})
         if(keys.every(Boolean))record.atlas=atlasLink(record.points,keys)
       }catch{message('Saved without optional atlas IDs')}
     }
     json(record,'st-helena-reading')
   },
   retry:()=>{if(files.stats.mesh)refresh();else api.retry?.(s)},
   inspect:()=>{
     if(!detail||root.dataset.ready!=='yes')return
     if(!marks.length)measure()
     s.page='space';s.place=supportIds[s.column];s.detail='shaft';s.mode='compare';s.both=false;s.reverse=false;s.full=true
     resetCamera(s)
     const {x,z}=detail.item
     s.axis=2;s.level=s.mm/1000;s.tilt=52;s.az=0;s.zoom=3.07;s.mark=true
     s.center=[x,s.level-.27,z]
     refresh()
   }
 }
 const fieldsChanged={
   place:v=>place(v),
   pair:v=>{
     s.reverse=false
     s.both=['both','reverse'].includes(v)
     s.source=(v==='lidar'||v==='both')?'lidar':'stereo'
     refresh()
   },
   axis:v=>{
     s.axis=Number(v)
     s.slab=0
     s.side=1
     const original=preset(s.place,s.detail)
     s.level=!s.axis?0:original.axis===s.axis?original.level:clamp(s.center[s.axis-1],...limits(s))
     if(original.axis===s.axis)s.side=original.side||1
     refresh()
   },
   split:v=>{s.split=Number(v)/100;fields.display(s);repaint()},
   level:v=>{s.level=Number(v)/1000;move()},
   dot:v=>{s.density=Number(v)/100;move()},
   height:v=>{s.mm=bandLevel(Number(v));field('mm').value=s.mm;schedule()},
   mm:v=>{s.mm=bandLevel(Number(v)||s.mm);refresh()}
 }
 on(root,'click',e=>{
   const b=e.target.closest('[data-hr]')
   if(!b||b.disabled)return
   const [key,value]=b.dataset.hr.split('-')
   actions[key]?.(value)
 })
 function change(e){
   const key=e.target.dataset.hrVal
   if(!key)return
   if((e.type==='input')!==(e.target.type==='range'))return
   fieldsChanged[key]?.(e.target.value)
 }
 on(root,'input',change)
 on(root,'change',change)
 on(root,'keydown',e=>{
   if(e.key==='Escape'&&large){
     e.preventDefault();e.stopPropagation();expand(false)
   }
   if(e.key==='Enter'&&e.target===field('mm'))field('mm').blur()
 })
 on(plot,'click',e=>dotPick(e).catch(problem))
 on(plot,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();measure()}})
 for(const key of ['focus','blur'])on(surface,key,repaint)
 const resize=new ResizeObserver(entries=>{
   const target=s.page==='section'?box:picture
   const size=s.page==='section'?detail:result
   if(!entries.some(e=>e.target===target&&e.contentRect.width>0))return
   if(target.clientWidth===(s.page==='section'?size?.w:size?.width)&&target.clientHeight===(s.page==='section'?size?.h:size?.height))return
   clearTimeout(debounce)
   debounce=setTimeout(()=>{
     const next=s.page==='section'?detail:result
     if(target.clientWidth!==(s.page==='section'?next?.w:next?.width)||target.clientHeight!==(s.page==='section'?next?.h:next?.height))schedule()
   },68)
 })
 fields.selected([])
 button('frame').disabled=true
 fields.display(s)
 resize.observe(box);resize.observe(picture)
 awake=true
 schedule()
 return ()=>{
   closed=true
   clearTimeout(toastTimer);clearTimeout(debounce);clearTimeout(timer)
   controller.abort()
   resize.disconnect()
   files.close()
   result=summary=detail=null
   dots=[];marks=[]
 }
}
