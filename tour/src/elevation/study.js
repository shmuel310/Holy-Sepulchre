import {resources} from './resources.js'
import {button,number} from './layout.js'
import {reading,saveImage,saveData} from './reading.js'
import {drawing} from './drawing.js'
import {prepareMetal,parseMetal,metalLayout} from './gallery.js'
import {spec,fit,siteFolder} from './field.mjs'
import {views,regions,ids,cuts,eastRequest,eastLink,recover,survey,tourPair,position,centreCrop} from './records.mjs'
import {clamp} from '../surveyRoom/geometry.mjs'
import {icon} from '../icons.js'
export {eastRequest,eastLink}
export {eastLayout} from './layout.js'

export function prepareEast(host,initial,api){
 const s=initial||eastRequest()
 const root=host.querySelector('.ee'),$=q=>root.querySelector(q)
 const btn=k=>$('[data-ee="'+k+'"]')
 const field=k=>$('[data-ee-input="'+k+'"]')
 const el=k=>$('[data-ee-text="'+k+'"]')
 const ring=$('.ee-loading'),side=$('.ee-side')
 const lights=$('.ee-lamps'),copy=$('.ee-copy'),warnings=$('.ee-feedback')
 const file=location.protocol==='file:',base=file?'':location.href.split('#')[0]
 const files=resources(api,progress)
 const reader=reading(root,s,api)
 const control=new AbortController(),{signal}=control
 let stopMetal,large=false,closed=false,timer,retry,revision=0,opening=0,points=[],comparison=null
 let loaded=false,drawer
 const metalState=s.metal||parseMetal(new URLSearchParams())
 const photo=()=>s.page==='photos'
 const toggle=(k,on)=>btn(k).setAttribute('aria-pressed',String(on))
 function loading(text){
    ring.textContent=text
    ring.hidden=!text
 }
 function feedback(text){
    warnings.textContent=text
    clearTimeout(timer)
    if(text)timer=setTimeout(()=>{if(!closed)warnings.textContent=''},4900)
 }
 function problem(e,again){
    if(closed)return
    console.warn(e)
    retry=again||(()=>open(true))
    ring.innerHTML='Could not open this view. '+button('retry','Try again')
    ring.hidden=false
 }
 function progress(state){
    if(closed)return
    const {maps,worker,mesh,count}=state
    root.dataset.engine=worker?'worker':'local'
    root.dataset.maps=maps
    const total=Object.keys(spec.textures).length
    el('progress').textContent=photo()?'':s.page==='survey'?
       (count?number(count)+' / '+number(fit.unique)+' points':'Opening both grids…'):
       s.mode==='model'&&maps<total?'Textures '+maps+' / '+total:mesh?'456,727 triangles':'Loading stonework…'
 }
 function settings(){
    if(closed||s.page==='metal')return
    const zoom=photo()?s.scale:s.zoom
    btn('zoomin').disabled=zoom>=(photo()?24:38)
    btn('zoomout').disabled=zoom<=(photo()?1:.48)
    btn('save').disabled=!drawer?.ready
    root.dataset.view=eastLink(s,points)
    root.dataset.selected=points.map(p=>p.code).join('~')
 }
 function showPage(){
    for(const node of root.querySelectorAll('[data-ee-page]'))node.hidden=!node.dataset.eePage.split(' ').includes(s.page)
    for(const key of ['photos','stone','survey','metal'])toggle(key,s.page===key)
    const lamp=s.page==='metal'
    lights.hidden=!lamp
    $('.ee-content').hidden=lamp
    btn('link').hidden=btn('save').hidden=lamp
    if(lamp){
       if(!stopMetal){
          lights.innerHTML=metalLayout()
          stopMetal=prepareMetal(lights,metalState,{
             url:q=>base+'#east-study?'+q,
             files:(k,signal)=>api.bytes(siteFolder+k,signal),
             change:q=>{root.dataset.view='#east-study?'+q}
          })
       }
       return
    }
    if(stopMetal){stopMetal();stopMetal=null;lights.innerHTML=''}
    for(const k of ids)toggle('view-'+k,k===s.key)
    for(const k of ['photo','both','model'])toggle(k,k===s.layer)
    for(const k of ['high','low','split'])toggle(k,k===s.points)
    toggle('model3',s.mode==='model');toggle('ivory',s.mode==='ivory')
    toggle('edges',s.edges);toggle('move',s.move||photo())
    toggle('backdrop',s.backdrop)
    toggle('flip',s.flip)
    btn('flip').disabled=s.cut==='none'||s.band>0
    btn('move').disabled=photo()
    for(const k of ['read','render','sun','cut','band','style'])if(field(k))field(k).value=s[k]
    if(field('render'))field('render').disabled=s.layer==='photo'
    field('area').value=s.j
    $('.ee-cut').hidden=s.cut==='none'
    const [min,max]=cuts[s.cut]
    Object.assign(field('level'),{min:min*1000,max:max*1000,value:s.level*1000})
    section()
    progress(files.state)
    if(photo())reader.photo()
    else reader.area()
    settings();reader.marks(points,comparison)
 }
 function section(){
    const name={depth:'East of façade origin',height:'Above church floor',side:'South of centreline'}[s.cut]
    el('section').textContent=(name||'Section')+' · '+Math.round(s.level*1000)+' mm'
 }
 function mark(p){
    if(points.some(r=>r.code===p.code)){
       feedback('This point is already selected. Pick a different point or clear the reading.');return
    }
    choose(points.length===1?[points[0],p]:[p])
 }
 function choose(next){
    points=next
    copy.hidden=true;comparison=null
    delete root.dataset.compared
    const token=++revision
    if(points.length===1&&survey(points[0]))s.sample=points[0].atlas
    s.codes=points.map(p=>p.code)
    reader.marks(points,null)
    if(drawer.ready)drawer.repaint()
    settings()
    if(!survey(points[0]))return
    const k=points[0].code
    files.compare(k).then(r=>{
       if(closed||revision!==token||!r)return
       comparison={...r,reference:k}
       reader.marks(points,comparison)
       root.dataset.compared=k
    }).catch(e=>{if(!closed&&revision===token){console.warn(e);feedback('Could not load the model comparison. Select this point again to retry.')}})
 }
 function launch(){
    if(!api.launch)return
    const pair=tourPair(s,points,comparison)
    if(pair)api.launch(pair,feedback)
 }
 async function start(){
    const token=++opening
    if(s.page!=='metal')loading('Preparing the entrance…')
    try{
       const restored=await Promise.all(s.codes.map(k=>recover(k,files)))
       if(closed||opening!==token)return
       loaded=true
       if(restored.some(x=>!x)){choose([]);feedback('One of the saved points was unavailable. The reading was cleared.')}
       else choose(restored)
       if(s.launch&&restored.length===2&&restored.every(Boolean)){s.launch=false;launch()}
       open()
    }catch(e){if(!closed&&opening===token)problem(e,start)}
 }
 function open(force=false){
    if(closed)return
    showPage()
    if(!loaded||s.page==='metal')return
    drawer.open(force||!drawer.ready?'Preparing the entrance…':'')
 }
 function home(){
    if(photo()){
       s.scale=1;s.photo=[.5,.5]
    }else{
       s.az=90;s.tilt=0;s.zoom=1;s.center=[...regions[s.j].center];s.move=false
       s.cut='none';s.flip=false;s.level=0;s.band=0
    }
    open()
 }
 function area(j){
    s.j=j;s.sample=regions[j].code
    home()
 }
 function tab(k){
    if(k===s.page)return
    s.page=k;side.scrollTop=0
    copy.hidden=true;feedback('')
    open()
 }
 function image(k){
    s.page='photos';s.key=k
    const p=points.length===1&&points[0].kind==='track'?points[0]:null
    s.scale=1;s.photo=[.5,.5]
    if(p?.seen[k]){
       s.scale=3.6
       s.photo=centreCrop(p.seen[k],s,drawer.canvas.clientWidth,drawer.canvas.clientHeight)
    }
    side.scrollTop=0
    open()
 }
 function enlarge(on){
    large=on
    root.classList.toggle('ee-expanded',large)
    const button=btn('expand')
    button.innerHTML=icon(on?'shrink':'full')
    button.setAttribute('aria-label',button.title=large?'Return to study':'Expand view')
    drawer.canvas.focus({preventScroll:true})
    drawer.change()
 }
 async function copyView(){
    const link=base+eastLink(s,points)
    try{
       await navigator.clipboard.writeText(link)
       feedback(file?'View fragment copied. Append it to the address of this file.':'View link copied.')
    }catch{
       copy.hidden=false
       const input=copy.querySelector('input')
       input.value=link;input.focus();input.select()
    }
 }
 async function sample(){
    const key=s.sample,token=revision
    const p=await files.resolve(key)
    if(closed||revision!==token||!p)return
    choose([p])
    if(s.page==='survey'&&s.points==='low'){
       s.points='split';open()
    }
    drawer.pointZoom(p)
 }
 async function exampleFeature(){
    const token=revision
    const p=await recover('h498',files)
    if(token!==revision||closed||!p)return
    choose([p]);image(s.key)
 }
 function pair(k){
    if(!comparison||points.length!==1)return
    const {high,low,nearest,ray}=comparison
    if(k==='mate')choose([high,low])
    else if(k==='nearest'&&nearest)choose([points[0],nearest])
    else if(k==='ray'&&ray)choose([high,{...ray,kind:'ray',code:'r'+high.code}])
 }
 function handle(e){
    const b=e.target.closest('[data-ee]')
    if(!b||b.disabled)return
    const k=b.dataset.ee
    if(['photos','stone','survey','metal'].includes(k)){tab(k);return}
    if(k.startsWith('view-')){image(k.slice(5));return}
    if(k.startsWith('seek-')){
       const p=points[+k.slice(5)]
       if(p&&!drawer.pointZoom(p))feedback('This point is behind the camera. Try another view.')
       return
    }
    if(['mate','nearest','ray'].includes(k)){pair(k);return}
    if(['photo','model','both'].includes(k)){s.layer=k;open();return}
    if(k==='model3'||k==='ivory'){s.mode=k==='model3'?'model':k;open();return}
    if(['high','low','split'].includes(k)){
       s.points=k
       if(k!=='high'&&s.style==='depth')s.style='pair'
       open();return
    }
    switch(k){
       case 'launch':launch();break
       case 'data':saveData(s,points,comparison);break
       case 'save':if(drawer.ready)saveImage(s,drawer.canvas,points);break
       case 'visit':api.visit('edicule');break
       case 'link':copyView();break
       case 'clear':choose([]);break
       case 'retry':retry?.();break
       case 'image':image('fac161');break
       case 'region':{
          const [x,y,a,b]=regions[s.j].box
          image('fac161')
          s.photo=[(x+a)/(1280*2),(y+b)/(1280*2*4/3)]
          s.scale=clamp(.79*Math.min(1280/(a-x),1707/(b-y)),1,15)
          drawer.change()
          break
       }
       case 'prev':case 'next':image(ids[(ids.indexOf(s.key)+ids.length+(k==='next'?1:-1))%ids.length]);break
       case 'edges':s.edges=!s.edges;toggle('edges',s.edges);drawer.repaint();break
       case 'move':s.move=!s.move;toggle('move',s.move);settings();break
       case 'home':home();break
       case 'zoomout':case 'zoomin':drawer.zoom(k==='zoomin'?1.5:1/1.5);break
       case 'expand':enlarge(!large);break
       case 'backdrop':s.backdrop=!s.backdrop;toggle('backdrop',s.backdrop);drawer.change();break
       case 'flip':s.flip=!s.flip;toggle('flip',s.flip);drawer.change();break
       case 'exampleFeature':exampleFeature().catch(e=>problem(e,()=>open(true)));break
       case 'example':sample().catch(e=>problem(e,()=>open(true)));break
       case 'opening':area(8);break
       case 'arch':area(7);break
       case 'front':case 'over':case 'side':
          s.az=k==='front'?90:k==='side'?158:92
          s.tilt=k==='over'?84:k==='front'?0:7
          drawer.change();break
    }
 }
 function change(e){
    const k=e.target.dataset.eeInput
    if(!k||k==='wipe')return
    const value=e.target.value
    if(k==='area'){area(+value);return}
    if(k==='level'){
       s.level=+value/1000
       section();drawer.change(e.type==='input');return
    }
    if(k==='cut'){
       s.cut=value;s.level=cuts[value][2]
       s.flip=false;s.band=0
    }else if(k==='sun'||k==='band')s[k]=+value
    else s[k]=value
    if(k==='style'&&value==='depth')s.points='high'
    open()
 }
 root.addEventListener('click',handle,{signal})
 root.addEventListener('input',e=>{if(e.target.dataset.eeInput==='level')change(e)},{signal})
 root.addEventListener('change',change,{signal})
 document.addEventListener('keydown',e=>{
    if(large&&e.key==='Escape'){
       e.preventDefault();e.stopImmediatePropagation();enlarge(false)
    }
 },{signal,capture:true})
 drawer=drawing(root,s,files,{feedback,settings,home,problem,loading,mark,
    observations:list=>reader.photo(list.length),points:()=>points})
 function strip(){
    files.thumbnails().then(url=>{
       if(!closed)root.style.setProperty('--ee-strip','url("'+url+'")')
    }).catch(e=>{if(!closed)console.warn(e)})
 }
 if(!api.launch)btn('launch').hidden=true
 strip();showPage();start()
 return ()=>{
    closed=true;revision++;opening++
    clearTimeout(timer)
    control.abort()
    stopMetal?.()
    // Release the thumbnail references before their object URL.
    root.style.removeProperty('--ee-strip')
    drawer.close()
    files.close()
 }
}
