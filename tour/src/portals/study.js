import {resources} from './resources.js'
import {shot,menu,matchedPair,captions,comparisonFor} from './details.mjs'
import {button,attribution,detailInfo} from './layout.js'
import {active as aligned,base} from './wall.mjs'
import {drawing} from './drawing.js'
import {reading,saveData,saveImage} from './reading.js'
import {portalRequest,portalLink,views,ids,recover,examples,layers,tourPair,
   release,reference,intro,stories} from './records.mjs'
import {spec,locations,extents} from './fabric.mjs'
import {clamp} from '../surveyRoom/geometry.mjs'
export {portalLayout} from './layout.js'
export {portalRequest,portalLink} from './records.mjs'

export function preparePortals(host,initial,api){
 const root=host.querySelector('.pv')
 const $=q=>root.querySelector(q),all=q=>root.querySelectorAll(q)
 const el=id=>$('[data-pv-text="'+id+'"]')
 const btn=k=>$('[data-pv="'+k+'"]')
 const field=k=>$('[data-pv-field="'+k+'"]')
 const show=(k,visible)=>all('[data-pv-box="'+k+'"]').forEach(n=>{n.hidden=!visible})
 const pressed=(k,active)=>btn(k)?.setAttribute('aria-pressed',String(active))
 const group=(k,v)=>all('[data-pv^="'+k+'-"]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.pv===k+'-'+v)))
 const s={...portalRequest(),...initial,points:[]}
 const files=resources(api,progress)
 const picture=drawing(root,s,files,{stats,notice,error,loading,place,reset})
 let stopped=false,timer,comparison,epoch=0,job=0
 const photos=()=>s.page==='photos'
 const detail=()=>s.page==='detail'
 const flat=()=>s.page!=='stone'
 const cloud=()=>['depth','error'].includes(s.texture)
 const number=n=>n.toLocaleString('en-US')
 function notice(message){
   if(stopped)return
   clearTimeout(timer)
   el('notice').textContent=message;el('notice').hidden=!message
   if(message)timer=setTimeout(()=>notice(''),4900)
 }
 function error(e){
   if(stopped||e?.name==='AbortError')return
   console.error(e)
   picture.indicate('This view could not open. Use Reset to try again.')
   notice(e.message||'Incomplete study files')
 }
 function loading(){
   const {count,maps,mesh}=files.state
   return !flat()&&(cloud()?count<spec.stats.count:!mesh||s.texture==='model'&&maps<Object.keys(spec.textures).length)
 }
 function progress(status){
   if(stopped||flat())return
   stats()
   if(loading()){
     if(cloud()&&status.count){
       picture.indicate(number(status.count)+' of '+number(spec.stats.count)+' points')
       picture.refresh()
     }else if(status.mesh&&s.texture==='model'){
       picture.indicate('Textures '+status.maps+' of '+Object.keys(spec.textures).length)
       if(status.maps===4||status.maps===12)picture.refresh()
     }
   }
 }
 function stats(){
   if(stopped)return
   const p=flat()
   const zoom=p?s.zoom:s.scale
   el('zoom').textContent=(p?'':Math.round(s.az)+'° / '+Math.round(s.tilt)+'° · ')+zoom.toFixed(1)+'×'
   if(!p){
     const n=files.state.count
     el('mesh').textContent=cloud()?number(n)+' points':number(spec.faces)+' triangles'
   }
   btn('minus').disabled=zoom<=(p?1:.3)
   btn('plus').disabled=zoom>=(p?30:100)
   btn('save').disabled=loading()||$('.pv-stage canvas').dataset.quality!=='full'
 }
 function notes(){
   const v=views[s.key],p=photos()
   let line
   if(s.read==='surface')line='Pick the fine model beneath the photograph. Each cell spans about two image pixels.'
   if(s.read==='marks')line=s.key==='front91'?
     'Gold marks place this camera. Mint marks test the fit. White rings show the projection where the offset is visible.':
     'Sixteen landmarks tie the 2014 image to Harvey’s drawing. Other views show the same positions projected from that fit.'
   if(s.read==='ties')line='Mint marks appear in several photos. Orange marks shift over 100 mm when this camera is left out.'
   if(p&&s.display!=='photo'&&s.render==='rt'&&v.lighting){
     line+=' ThreeRT · '+v.lighting.passes+' passes at '+v.lighting.pixels.join(' × ')+'. The ruler uses the full church mesh.'
   }
   el('method').textContent=line
   el('surface').textContent=cloud()?(s.texture==='error'?'Absolute shift along the courtyard axis. Pick a point for the sign and its recorded face.':'Each point comes from a photograph. Gaps show areas with no retained samples.'):'Drag to rotate. Shift-drag or choose the hand to pan. Pick the stone to measure.'
   el('counter').textContent='0'+(v.i+1)+' / 05'
   el('credit').innerHTML=p?attribution(v):s.axis?'Section in the local façade frame':'South elevation · local metres'
   el('help').textContent=p?'Drag to pan after zooming. Scroll or pinch to zoom.':'Scroll or pinch to zoom.'
   const ladder=s.subject==='ladder'
   if(detail()){
     const meta=detailInfo(s)
     field('subject').value=s.subject
     const collection=s.subject+'-'+s.align
     if(field('detail').dataset.set!==collection){
       field('detail').innerHTML=meta.options
       field('detail').dataset.set=collection
     }
     field('detail').value=s.detail
     field('rung').value=String(s.rung)
     show('rung',ladder)
     btn('align').hidden=!ladder
     show('offsets',aligned(s))
     if(aligned(s))group('date',s.detail)
     pressed('align',aligned(s));pressed('lift',s.lift)
     for(let i=0;i<3;i++)pressed('mark-'+i,!!(s.marks&(1<<i)))
     el('offset').textContent=meta.offset
     el('credit').innerHTML=meta.credit
     el('sequence').textContent=(meta.index+1)+' / '+meta.list.length
     el('help').textContent=(s.lift?'Shadows lifted · ':'')+(aligned(s)?'Wall aligned · drag the divider':'Original pixel grid · scroll or pinch to zoom')
   }
   const text=ladder?'The fit uses six photographs made on 5 March 2014. Compare those rung ends with later photographs. The visible offsets alone cannot explain what changed.':
    'The capitals project beyond the recessed jambs. Follow the front corners of the carved blocks at the top of the shafts. The jamb span is measured farther back.'
   const [heading,body]=detail()?[captions[s.subject],text]:p?intro[s.key]:[locations[s.pose].name,stories[s.pose]]
   const stop=(detail()?ladder:p?s.key==='front58':s.pose==='sill')?'ladder':'portals'
   el('story').innerHTML=`<h4>${heading}</h4><p>${body}</p>${button('visit',stop==='ladder'?'See the ladder':'Visit the portals','walk',`data-stop="${stop}"`)}`
 }
 function cut(){
   show('cut',s.axis!==0)
   if(!s.axis)return
   const i=s.axis-1,name='XYZ'[i]
   const input=field('level')
   input.min=extents[i];input.max=extents[i+3]
   s.level=clamp(s.level,+input.min,+input.max)
   input.value=s.level
   el('cut').textContent=['East','Height','South'][i]
   el('level').textContent=name+(s.side>0?' ≤ ':' ≥ ')+s.level.toFixed(3)+' m'
 }
 function update(){
   const p=photos()
   show('photos',p);show('stone',!flat());show('detail',detail())
   show('sun',!cloud());show('ramp',s.texture==='error')
   const split=aligned(s)||p&&s.display==='both'
   show('split',split)
   btn('pan').hidden=flat()
   const light=s.render==='rt'?'ThreeRT':'Reconstruction'
   el('left').textContent=aligned(s)?'5 Mar 2014':'Photograph'
   el('right').textContent=aligned(s)?shot(s).photo.date.replace(/([A-Z][a-z]{2})[a-z]+/,'$1'):light
   el('float').hidden=split
   el('float').textContent=detail()?shot(s).fit?'Fit photograph':'Comparison date':p?s.display==='photo'?'Photograph':light:layers[s.texture]
   field('camera').value=s.key;field('pose').value=s.pose
   field('read').querySelector('[value=ties]').disabled=s.key==='front91'
   field('read').value=s.read
   group('page',s.page);group('view',s.key);group('finish',s.texture)
   group('display',s.display);group('axis',s.axis);group('sun',s.sun)
   pressed('edge',s.edges);pressed('light',s.render==='rt');pressed('pan',s.move)
   cut();notes();stats();showPoints()
 }
 function showPoints(){
   if(stopped)return
   field('example').parentElement.hidden=detail()
   if(detail()){
     const {rows,stability}=detailInfo(s)
     el('pairs').innerHTML=rows
     el('stability').textContent=stability
   }
   field('example').value=examples.findIndex(([,a,b])=>s.points.length===2&&s.points[0].code===a&&s.points[1].code===b)
   btn('clear').disabled=!s.points.length
   el('reading').innerHTML=reading(s,comparison,api.atlas)
   const open=btn('launch')
   if(open)open.dataset.reading=portalLink(s,s.points)
   picture.schedule()
 }
 function choose(points){
   epoch++
   s.points=points
   comparison=null
   showPoints()
   if(points.length===1&&points[0].kind==='cloud'){
     const tick=epoch
     files.compare(points[0].code).then(result=>{
       if(stopped||tick!==epoch)return
       comparison=result
       showPoints()
     },e=>{
       if(stopped||tick!==epoch)return
       comparison={error:true}
       showPoints()
       notice('The mesh is unavailable for the nearest-point comparison.')
     })
   }
 }
 function place(p){
   if(s.points.length===1&&s.points[0].code===p.code){
     notice('Choose a different point for B.')
     return
   }
   choose(s.points.length===1?[s.points[0],p]:[p])
 }
 function pose(k){
   const loc=locations[k]
   Object.assign(s,{pose:k,origin:[...loc.center],az:loc.az,tilt:loc.tilt,scale:1,axis:loc.axis||0,
     side:loc.side||1,level:loc.level??4.35,move:false})
 }
 function home(){
   if(flat()){s.crop=[.5,.5];s.split=.48;s.zoom=1}
   else pose(s.pose)
 }
 function reset(){home();open()}
 function inspect(subject=s.subject,key=s.detail,auto=false,wasAligned=aligned(s)){
   const shared=wasAligned&&subject==='ladder'&&aligned(s)
   s.subject=subject
   if(subject!=='ladder')s.align=false
   s.detail=menu(s).includes(key)?key:aligned(s)?'front187':base
   // An aligned view has the same metric window at every date.
   if(!shared)home()
   if(auto){s.marks|=2;choose(matchedPair(s))}
   open()
 }
 function camera(k,highlight=false){
   s.key=k
   if(k==='front91'&&s.read==='ties')s.read='marks'
   home()
   open(highlight)
 }
 function switchBy(d){
   if(detail()){
     const keys=menu(s)
     inspect(s.subject,keys[(keys.indexOf(s.detail)+d+keys.length)%keys.length])
     return
   }
   const keys=photos()?ids:Object.keys(locations)
   const index=keys.indexOf(photos()?s.key:s.pose)
   const k=keys[(index+d+keys.length)%keys.length]
   if(photos())camera(k)
   else{pose(k);open()}
 }
 function open(focus=false){
   const tick=++job
   update()
   picture.open().then(()=>{
     if(tick!==job||stopped)return
     if(focus&&s.points.length)picture.fit()
     stats()
   }).catch(error)
 }
 async function start(){
   files.thumbnails().then(u=>{
     if(!stopped)root.style.setProperty('--pv-images','url("'+u+'")')
   }).catch(()=>{})
   const version=epoch
   open()
   try{
     const points=await Promise.all(s.codes.map(k=>recover(k,files)))
     if(stopped||epoch!==version)return
     if(points.some(p=>!p)){notice('One or more saved marks are unavailable.');return}
     if(!points.length&&detail()&&!s.empty)choose(matchedPair(s))
     if(points.length){
       choose(points)
       if(s.frame&&s.page==='stone'){s.frame=false;picture.fit()}
     }
     if(s.launch&&points.length===2)launch()
   }catch(e){if(!stopped)notice('The saved marks could not be restored.')}
 }
 function launch(){
   const p=tourPair(s,s.points)
   if(!p){notice('Choose two distinct points first.');return}
   api.launch(p,notice)
 }
 function example(i){
   if(!examples[i]){choose([]);return}
   const [,a,b,k,id]=examples[i]
   choose([reference(a),reference(b)])
   if(photos()){
     s.read=a[0]==='c'||id==='front91'?'marks':'surface'
     camera(id,true)
   }else{
     pose(k)
     open(true)
   }
 }
 function focus(){
   const visible=root.classList.toggle('pv-focus')
   btn('focus').setAttribute('aria-label',visible?'Exit full view':'Fill the screen')
   btn('focus').title=btn('focus').getAttribute('aria-label')
   pressed('focus',visible)
   if(visible)root.querySelector('canvas').focus({preventScroll:true})
   else btn('focus').focus({preventScroll:true})
 }
 async function copy(){
   const url=location.href.split('#')[0]+portalLink(s,s.points)
   try{
     await navigator.clipboard.writeText(url)
     if(!stopped)notice('View copied with the current measurements.')
   }catch{
     if(stopped)return
     const node=document.createElement('input')
     notice('Copy this view ')
     node.setAttribute('aria-label','Study link')
     node.readOnly=true;node.value=url
     el('notice').append(node)
     node.select()
     clearTimeout(timer)
     node.addEventListener('blur',()=>notice(''),{once:true})
   }
 }
 function handle(e){
   const key=e.target.closest('[data-pv]')?.dataset.pv
   if(!key||stopped)return
   const [action,id]=key.split('-')
   if(action==='page'){
     if(id===s.page)return
     const previous=s.page
     s.page=id
     if(detail()){
       const match=comparisonFor(s.points)
       const proposed=match?.subject||(previous==='photos'?s.key==='front58'?'ladder':s.key==='gate27'?'east':s.subject:
          s.pose==='sill'?'ladder':s.pose==='sealed'?'east':s.pose==='entry'?'west':s.subject)
       if(match&&proposed==='ladder')s.rung=match.rung
       const keep=match?.kind==='model'||match?.kind==='fit'
       if(!keep&&s.points.length)notice('Showing the photographic span. The endpoints are specific to this detail.')
       const key=previous==='photos'&&(!keep||s.subject!==proposed)?s.key:s.detail
       inspect(proposed,key,!keep)
       return
     }
     if(previous==='detail'){
       if(photos()){
         s.key=ids.includes(s.detail)?s.detail:'front165'
         s.read='surface';home()
       }else pose(s.subject==='ladder'?'sill':s.subject==='east'?'sealed':'entry')
     }
     open(!!s.points.length)
     return
   }
   if(action==='compare'){btn('page-detail').click();btn('page-detail').focus();return}
   if(action==='date'&&aligned(s)&&menu(s).includes(id)){
     if(s.detail!==id)inspect(s.subject,id)
     return
   }
   if(action==='align'){
     s.align=!s.align
     inspect(s.subject,s.detail,false,false)
     return
   }
   if(action==='lift'){s.lift=!s.lift;open();return}
   if(action==='mark'){
     s.marks^=1<<Number(id)
     pressed(key,!!(s.marks&(1<<Number(id))))
     picture.schedule();return
   }
   if(action==='pair'){
     const pair=matchedPair(s,id)
     choose(pair)
     if(id==='jamb'){
       s.page='stone';pose(s.subject==='west'?'entry':'sealed');s.texture='ivory'
       open(true)
     }else{s.marks|=id==='model'?4:2;update();picture.schedule()}
     return
   }
   if(action==='view')return camera(id)
   if(action==='see'){s.page='photos';s.read='ties';return camera(id,true)}
   if(action==='display'){s.display=id;update();return picture.schedule()}
   if(action==='edge'){s.edges=!s.edges;update();return picture.schedule()}
   if(action==='light'){
     if(!release.threeRT)return
     if(s.display==='photo')s.display='both'
     s.render=s.render==='mesh'?'rt':'mesh';open();return
   }
   if(action==='finish'){s.texture=id;open();return}
   if(action==='sun'){s.sun=+id;update();picture.refresh();return}
   if(action==='axis'){
     if(+id&&s.axis!==+id)s.level=[0,0,4.35,-.15][+id]
     s.axis=+id
     s.side=1
     update();picture.refresh();return
   }
   if(action==='flip'){s.side*=-1;cut();picture.refresh();return}
   if(action==='remove')return choose(s.points.filter((p,i)=>i!==+id))
   if(action==='ray')return choose([s.points[0],comparison.ray])
   if(action==='nearest')return choose([s.points[0],comparison.nearest])
   if(action==='match'){
     choose([s.points[0],comparison.match])
     s.texture='ivory';s.page='stone'
     pose('front');s.az=30;open(true);return
   }
   if(action==='visit'){api.visit(btn('visit').dataset.stop);return}
   const actions={
     focus,reset,copy,launch,data:()=>saveData(s),save:()=>saveImage(s,picture.image()),
     plus:()=>picture.zoom(1.35),minus:()=>picture.zoom(1/1.35),prev:()=>switchBy(-1),next:()=>switchBy(1),
     pan:()=>{s.move=!s.move;pressed('pan',s.move)},clear:()=>choose([]),locate:()=>picture.fit(),
     reverse:()=>choose([...s.points].reverse())
   }
   try{actions[key]?.()?.catch?.(e=>notice(e.message))}
   catch(e){notice(e.message)}
 }
 function input(e){
   const k=e.target.dataset.pvField,v=e.target.value
   if(k==='level'){
     s.level=+v;cut();picture.refresh(e.type==='input')
     return
   }
   if(e.type!=='change')return
   if(k==='detail')inspect(s.subject,v)
   if(k==='subject')inspect(v,s.detail,true)
   if(k==='rung'){s.rung=Number(v);s.marks|=2;pressed('mark-1',true);choose(matchedPair(s))}
   if(k==='camera')camera(v)
   if(k==='pose'){pose(v);open()}
   if(k==='read'){s.read=v;open()}
   if(k==='example')example(+v)
 }
 function key(e){
   if(e.key==='Escape'&&root.classList.contains('pv-focus')){
     e.stopImmediatePropagation();e.preventDefault();focus()
   }
 }
 root.addEventListener('click',handle)
 root.addEventListener('input',input)
 root.addEventListener('change',input)
 window.addEventListener('keydown',key,true)
 start()
 return ()=>{
   stopped=true;epoch++;job++
   clearTimeout(timer)
   root.removeEventListener('click',handle)
   root.removeEventListener('input',input)
   root.removeEventListener('change',input)
   window.removeEventListener('keydown',key,true)
   // A layout read can still occur before the panel is removed. Detach
   // its CSS sprite before revoking the URL, especially for file: in WebKit.
   root.style.removeProperty('--pv-images')
   picture.close();files.close()
 }
}
