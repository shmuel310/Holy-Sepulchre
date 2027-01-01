import {icon} from '../icons.js'
import {studyFiles} from './resources.js'
import {drawing} from './drawing.js'
import {credit,scenes} from './layout.js'
import {readout,sectionDiagram,sectionReading} from './reading.js'
import {cameraOf,controlPoint,featurePoint,sectionPoint,examples,reopen,heights,doorRequest,
   describe,tourPair,metric,doorLink,overlays} from './records.mjs'
import {span} from '../landmarkSurface.mjs'

export {doorLayout} from './layout.js'
export {doorRequest,doorLink} from './records.mjs'

export function prepareDoorway(modal,initial,{bytes,launch,visit,plan,save}){
 const root=modal.querySelector('.dw')
 const $=s=>root.querySelector(s)
 const set=(s,fn)=>root.querySelectorAll(s).forEach(fn)
 const input=k=>$('[data-d-input='+k+']')
 const action=k=>$('[data-d-action='+k+']')
 const state={...doorRequest(),...initial,points:[]}
 input('light').value=state.light
 overlays.forEach((k,i)=>input(k).checked=!!(state.flags&(1<<i)))
 const files=studyFiles(bytes)
 let disposed=false,layer=null,profile=null,thumbs=null,ready=false,revision=0,first=true
 const notice=message=>{if(!disposed)$('.dw-banner').textContent=message}
 const stage=$('.dw-canvas')
 function failed(error){
   if(disposed||error.name==='AbortError')return
   console.warn('Doorway study',error)
   $('.dw-alert span').textContent='This view could not be opened. Check that the study files are available.'
   $('.dw-alert').hidden=false
   stage.dataset.ready='error'
 }
 const picture=drawing(root,state,files,{place,notice,failed,section:mm=>profile?.[heights.indexOf(mm)],loaded:info=>{
   if(disposed)return
   if(info.layer)layer=info.layer
   const redraw=!ready
   ready=true
   if(redraw||state.points.length)update()
   if(first){
     first=false
     if(state.launch&&state.points.length===2)openRuler()
   }
 }})
 function recordState(){
   const flags=overlays.reduce((s,k,i)=>s|(input(k).checked?1<<i:0),0)
   return {...state,flags,light:+input('light').value,frame:picture.viewpoint()}
 }
 function update(nudge=false){
   if(disposed)return
   picture.overlay()
   readout(root,state,picture,layer)
   action('launch').dataset.reading=doorLink(recordState(),state.points)
   $('.dw-address').hidden=true
   $('.dw-copy-status').textContent=''
   const ids=state.points.map(p=>p.type==='control'?p.id:-1)
   const match=examples.findIndex(([,a,b])=>ids[0]===a&&ids[1]===b)
   input('example').value=match===-1?'':String(match)
   if(nudge){
     const d=span(state.points)
     const suffix=state.points.some(p=>p.edge)?' · Near a depth edge':''
     notice(d?'A to B · '+metric(d.distance)+suffix:state.points.length?'Point A · '+state.points[0].name+suffix:'')
   }
 }
 function choose(points){
   state.points=points
   update(true)
 }
 function place(p){
   if(!p)return
   const old=state.points
   if(old.length===1&&old[0].code===p.code){
     notice('Point A is already here. Select a different second point.')
     return
   }
   choose(old.length===1?[...old,p]:[p])
 }
 function openRuler(){
   const pair=tourPair(recordState(),state.points,layer)
   if(!pair)return
   action('launch').dataset.reading=pair.data.link
   launch(pair,notice)
 }
 function saveRecord(){
   if(!state.points.length)return
   const content=describe(recordState(),state.points,layer)
   const packet=new Blob([JSON.stringify(content,null,2)+'\n'],{type:'application/json'})
   const name='Holy-Sepulchre-doorway-'+state.key+'.json'
   if(save)save(packet,name)
   else{
     const url=URL.createObjectURL(packet),a=document.createElement('a')
     a.download=name;a.href=url
     root.append(a);a.click();a.remove()
     setTimeout(()=>URL.revokeObjectURL(url),12000)
   }
 }
 async function copy(){
   const file=location.protocol==='file:'
   const link=doorLink(recordState(),state.points)
   const value=(file?'':location.href.split('#')[0])+link
   const status=$('.dw-copy-status'),field=$('.dw-address')
   const tip='Append this fragment to the address of the same file.'
   try{
     await navigator.clipboard.writeText(value)
     if(disposed)return
     status.textContent=file?'Copied. '+tip:'Link copied with this view'+(state.points.length?' and marks.':'.')
     field.hidden=true
   }catch{
     if(disposed)return
     status.textContent=file?tip:'Copy the selected link.'
     field.hidden=false;field.value=value;field.focus();field.select()
   }
 }
 async function prepareNav(){
   if(!thumbs)thumbs=files.nav().catch(()=>{thumbs=null;return null})
   const strip=await thumbs
   if(disposed||!strip)return
   set('[data-d-view]',(b,i)=>{
     const ctx=b.querySelector('canvas').getContext('2d')
     ctx.drawImage(strip,124*i,0,124,142,0,0,124,142)
   })
 }
 function controls(){
   root.dataset.pageView=state.page
   const selected={page:state.page,mode:state.mode,view:state.key,flip:state.flip,cut:state.cut?'cut':'line'}
   for(const [name,v] of Object.entries(selected)){
     set('[data-d-'+name+']',b=>b.setAttribute('aria-pressed',String(b.getAttribute('data-d-'+name)===v)))
   }
   set('[data-d-side]',s=>s.hidden=s.dataset.dSide!==state.page)
   set('[data-d-legend]',s=>s.hidden=s.dataset.dLegend!==state.mode)
   input('detail').value=String(state.detail)
   input('layer').value=state.layer
   $('.dw-light').hidden=state.mode==='support'||state.mode==='difference'
   $('.dw-light output').value=input('light').value+'°'
   $('.dw-caption').textContent=scenes[state.detail].text
   if(state.page==='photos'){
     const cam=cameraOf(state.key)
     $('.dw-photo-heading strong').textContent=cam.title
     $('.dw-photo-heading small').textContent=(cam.index+1)+' / 6'
     $('.dw-credit').innerHTML=credit(cam)
     $('.dw-photo-note').textContent=cam.note
     input('tracks').disabled=input('marks').disabled=cam.key==='fac152'
   }
   if(state.page==='section')sectionReading(root,state,profile?.[heights.indexOf(state.mm)])
 }
 function prepareHeight(){
   const row=profile?.[heights.indexOf(state.mm)]
   sectionReading(root,state,row)
   if(!row||!state.points.some(p=>p.type==='bracket'))return
   const previousCount=state.points.length
   const pair=state.points.map(p=>p.type==='bracket'?sectionPoint(row,p.part,p.side):p).filter(Boolean)
   choose(pair)
   if(pair.length!==previousCount)notice('The selected span closes at this height in the model.')
 }
 async function open(resetPose=true,restore=false){
   ready=false
   picture.pause()
   const version=++revision
   const current=()=>!disposed&&version===revision
   $('.dw-alert').hidden=true
   notice('')
   controls()
   if(state.page==='photos')prepareNav()
   try{
     if(state.page==='section'&&!profile){
       const loadedProfile=await files.profile()
       if(!current())return
       profile=loadedProfile
       $('.dw-profile').innerHTML=sectionDiagram(profile)
       prepareHeight()
     }
     if(restore&&state.codes.length){
       const restored=[]
       for(const code of state.codes){
         const p=await reopen(code,files)
         if(!current())return
         if(p&&!restored.some(q=>q.code===p.code))restored.push(p)
       }
       state.points=restored
       if(!state.frame&&state.page!=='photos'){
         const camera=restored.find(p=>p.orthographic)
         if(camera){picture.editPose(camera.orthographic);resetPose=false}
       }
     }
     if(!current())return
     if(restore&&state.frame){picture.restore(state.frame);resetPose=false}
     picture.open(resetPose)
     update()
     if(restore&&state.points.length!==state.codes.length)notice('Some marks could not be recovered. Choose new points on this view.')
   }catch(e){if(current())failed(e)}
 }
 function page(key){
   if(state.page===key)return
   state.page=key
   const bracket=state.points.find(p=>p.type==='bracket')
   if(key==='section'&&bracket)state.mm=bracket.mm
   open()
 }
 function changePhoto(key){
   state.key=key;state.page='photos'
   open()
 }
 const command={
   copy,save:saveRecord,launch:openRuler,clear:()=>choose([]),retry:()=>open(true,first),visit,plan:()=>plan(state.mm),
   orbit:()=>picture.setTool('orbit'),pan:()=>picture.setTool('pan'),measure:()=>picture.setTool('measure'),
   plus:()=>picture.magnify(1.44),minus:()=>picture.magnify(1/1.44),reset:()=>picture.reset(),
   wide:()=>{
     const wide=root.dataset.wide!=='true'
     root.dataset.wide=String(wide)
     const b=action('wide')
     b.innerHTML=icon(wide?'shrink':'full')
     b.title=wide?'Restore layout':'Enlarge drawing'
     b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(wide))
     if(root.scrollTop)root.scrollTop=0
     if(wide&&root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'})
   }
 }
 for(const part of ['lip','through'])command[part]=()=>{
   const row=profile?.[heights.indexOf(state.mm)]
   if(!row?.[part])return
   choose([0,1].map(i=>sectionPoint(row,part,i)))
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-d-spot],button')
   if(!b||disposed)return
   const d=b.dataset
   if(d.dSpot){const k=+d.dSpot.slice(1);place(d.dSpot[0]==='f'?featurePoint(k):controlPoint(k));return}
   if(d.dAction){command[d.dAction]?.();return}
   if(d.dPage){page(d.dPage);return}
   if(d.dView||d.dSee){changePhoto(d.dView||d.dSee);return}
   if(d.dControl!=null){place(controlPoint(+d.dControl));return}
   if(d.dRemove!=null){choose(state.points.filter((_,i)=>i!==+d.dRemove));return}
   if(d.dMode){
     state.mode=d.dMode;controls();picture.change();return
   }
   if(d.dFlip){
     state.flip=d.dFlip;controls();picture.refreshSplit();return
   }
   if(d.dCut){
     state.cut=d.dCut==='cut';controls();picture.reset()
   }
 })
 root.addEventListener('input',e=>{
   const b=e.target,id=b.dataset.dInput
   if(disposed||!id)return
   if(id==='height'){
     state.mm=+b.value;prepareHeight();picture.change()
   }
   if(id==='light'){
     $('.dw-light output').value=b.value+'°';picture.change()
   }
 })
 root.addEventListener('change',e=>{
   const b=e.target,id=b.dataset.dInput
   if(disposed||!id)return
   if(id==='layer'){
     if(state.layer===b.value)return
     state.layer=b.value
     if(state.flip==='photo')state.flip='compare'
     open(false)
   }
   if(id==='detail'){
     state.detail=+b.value;controls();picture.reset()
   }
   if(id==='example'&&b.value!==''){
     const [,a,c]=examples[+b.value]
     choose([controlPoint(a),controlPoint(c)])
   }
   if(id==='marks'||id==='tracks')picture.overlay()
   if(id==='outlines')picture.refreshSplit()
 })
 open(true,true)
 return ()=>{
   disposed=true
   picture.remove()
   files.dispose()
   layer=thumbs=profile=null
 }
}
