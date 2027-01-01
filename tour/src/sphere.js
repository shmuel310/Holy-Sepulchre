import {spheres,areas,globePath,nearbyPanorama,cityCredit} from './sphereStops.mjs'
import {aim,frame,locate,screen,limit,principal,focal,rad} from './latlong.js'
import {byId,tours} from './stops.mjs'
import {icon} from './icons.js'
import {cues} from './cues.mjs'
import notes from './details.json'
import spoken from './durations.json'

// The same itinerary and captions apply in the walk and in the 360° edition.
const journeys=new Map(tours.map(t=>{
 const keys=t.stops
 return [t.id,{...t,keys,narration:keys.filter(k=>spoken[k]).length}]
}))
const directions={
 guide:'Essential',architecture:'Architecture',chapels:'Chapels',north:'North side',inside:'Edicule',
 below:'Below',excavations:'St Vartan',passage:'Ethiopian',sky:'Roofs',western:'Parvis',complete:'Complete'
}

const pad=i=>String(i).padStart(2,'0')
const keyButton=(key,name,glyph,cls='')=>`<button data-pan="${key}" aria-label="${name}" title="${name}" class="${cls}">${icon(glyph)}</button>`
const getDetails=id=>notes[id]||[]
const textFor=id=>byId[id].text
const {atan,max,min,hypot}=Math
const codeToKey={BracketLeft:'prev',BracketRight:'next',Equal:'plus',NumpadAdd:'plus',Minus:'minus',NumpadSubtract:'minus',KeyR:'reset',KeyG:'index',KeyI:'about',KeyV:'clean',Space:'listen'}
const startScale={roofscape:1.88,ladder:1.66,'carved-doorway':1.85,'bronze-stations':1.43,'noli-me-tangere':1.31,'prison-grille':1.42,'basket-capital':1.56,'myrrh-bearers':1.22,rotunda:1.02,'catholicon-dome':.86,calvary:1.02,courtyard:1.12,'chapel-of-the-angel':.94,tomb:.99,'holy-light':.9}
const crosshair='<svg height="48" width="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="24" cy="24" r="15" stroke-width="1.5"/><path d="M24 3v10m0 22v10M3 24h10m22 0h10" stroke-width="1.5"/></svg>'

export function spherePage(standalone=false){
 return `<div class="sphere" data-ui="true">
  <div class="pan-frame" tabindex="0" role="application" aria-label="Panorama. Drag or use arrow keys to look around. Use plus or minus to zoom. Press R to reset, V to toggle controls and G for all views.">
    <canvas aria-hidden="true"></canvas>
    <span class="pan-pin" hidden>${crosshair}</span>
  </div>
  <div class="pan-status" role="status"></div>
  <div class="pan-top" aria-live="polite">
    <div class="eyebrow"></div><h2 id="modal-title"></h2>
  </div>
  <div class="pan-actions">
    <button class="pill glass pan-grid" data-pan="index" aria-label="Browse panoramas">${icon('grid')}<span>All views</span></button>
    ${standalone?`<button class="round glass modal-close" data-pan="credits" aria-label="Sources and credits" title="Sources and credits">${icon('info')}</button>`:`<button data-go="close" aria-label="Close panorama" class="round glass modal-close" title="Close panorama">${icon('close')}</button>`}
  </div>
  <div class="pan-tools glass">
    ${keyButton('plus','Zoom in','plus')}
    ${keyButton('minus','Zoom out','minus')}
    ${keyButton('reset','Original direction','reset')}
  </div>
  <div class="pan-lower">
   <div class="pan-note glass" hidden></div>
   <div class="pan-speech glass" aria-live="polite" hidden></div>
   <div class="pan-hint" aria-hidden="true">${icon('drag')}Drag to look around</div>
   <div class="pan-bottom glass">
    ${keyButton('prev','Previous panorama','prev')}
    <button data-pan="listen"></button>
    <button data-pan="about" aria-expanded="false" aria-label="About this view" title="About this view">${icon('script')}<span>Details</span></button>
    ${standalone?'':'<button id="pan-visit"></button>'}
    ${keyButton('next','Next panorama','next')}
   </div>
   <div class="pan-line"><div></div></div>
  </div>
  ${keyButton('clean','Hide controls','hide','round glass pan-clean')}
  <a class="pan-osm" target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
  <section class="pan-index" aria-label="All panoramic views" hidden></section>
 </div>`
}
// Keep the surrounding guide paused. The visitor can listen independently
// here and return to the original time in the tour.
export function preparePanorama(container,key,{active,routeId,asset,thumb,reduced=false,credits=null,change=null,quiet=false}){
 const one=s=>container.querySelector(s)
 const root=one('.sphere'),holder=one('.pan-frame'),note=one('.pan-note'),caption=one('.pan-speech')
 const status=one('.pan-status'),index=one('.pan-index'),pin=one('.pan-pin')
 const detail=one('[data-pan=about]'),listen=one('[data-pan=listen]'),reveal=one('[data-pan=clean]')
 const controls=[one('.pan-top'),one('.pan-actions'),one('.pan-tools'),one('.pan-lower')]
 let id,view,ready=false,stamp=0,work=null,raf=0,settle=0,tween=0,closed=false
 let audio=null,audioToken=0,pausedAt=0,reading=false,playing=false,started=0,progress=0
 let routeKey=journeys.get(routeId)?.keys.includes(key)?routeId:''
 let following=false
 let lastTap=0,chosen=-1,lastFocus,guideFrame=0,tapTimer=0
 const listening=new AbortController()
 const on=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:listening.signal})
 const surface=screen(holder,()=>load(id))
 const hands=new Map()
 function resetAngles(){
   const {pos,look}=byId[id]
   return {...aim(pos,look),scale:startScale[id]||1}
 }
 function setStatus(txt,err=false){
   status.hidden=!txt
   status.innerHTML=txt?(err?`<span>${txt}</span><button class="pill gold" data-pan="retry">Retry</button>`:`${icon('panorama')} ${txt}`):''
 }
 function draw(quick=false){
   if(!ready||closed||!index.hidden)return
   surface.draw(view,quick)
   const p=getDetails(id)[chosen]?.p
   if(!p||note.hidden){pin.hidden=true;return}
   const {clientWidth:w,clientHeight:h}=holder
   const screenPoint=locate(frame(w,h,view),byId[id].pos,p)
   pin.hidden=!screenPoint||screenPoint[0]<18||screenPoint[0]>w-18||screenPoint[1]<18||screenPoint[1]>h-18
   if(!pin.hidden){
     pin.style.left=screenPoint[0]+'px';pin.style.top=screenPoint[1]+'px'
   }
 }
 function paint(){
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw(true)})
   clearTimeout(settle)
   settle=setTimeout(()=>draw(),145)
 }
 function cancel(){
   cancelAnimationFrame(tween);tween=0
 }
 function turn(target,ms=480){
   cancel()
   if(reduced||!ready){view=target;draw();return}
   const from={...view},dyaw=principal(target.yaw-from.yaw),start=performance.now()
   const tick=now=>{
     const t=limit((now-start)/ms,0,1),u=t*t*(3-2*t)
     view={yaw:from.yaw+dyaw*u,pitch:from.pitch+(target.pitch-from.pitch)*u,scale:from.scale+(target.scale-from.scale)*u}
     if(t<1){paint();tween=requestAnimationFrame(tick)}
     else{view=target;tween=0;draw()}
   }
   tween=requestAnimationFrame(tick)
 }
 function hideHint(){one('.pan-hint').hidden=true}
 function adjust(x=0,y=0,z=1){
   hideHint();cancel()
   view.yaw=principal(view.yaw+x)
   view.pitch=limit(view.pitch+y,-Math.PI/2,Math.PI/2)
   view.scale=limit(view.scale*z,.72,4.5)
   paint()
 }
 function aimAt(n){
   const p=getDetails(id)[n]?.p
   if(!p)return
   hideHint()
   chosen=n
   fillNote()
   const w=holder.clientWidth,h=holder.clientHeight
   const scale=limit(w/h<.82?1.2:1.64,1,2)
   const target=aim(byId[id].pos,p)
   // Lift the detail above the note on short displays.
   const f=focal(w,h,scale)
   const room=one('.pan-lower').getBoundingClientRect().top
   const upper=one('.pan-top').getBoundingClientRect().bottom
   const lift=max(0,min(h*.27,h*.5-(room+upper)*.5))
   target.pitch=max(-Math.PI/2,target.pitch-atan(lift/f))
   turn({...target,scale},570)
 }
 function showUI(flag){
   if(!flag){hideNote();hideHint();holder.focus({preventScroll:true})}
   for(const c of controls)c.inert=!flag
   root.dataset.ui=String(flag)
   reveal.title=flag?'Hide controls':'Show controls'
   reveal.setAttribute('aria-label',reveal.title)
   reveal.innerHTML=icon(flag?'hide':'focus')
 }
 function fillNote(){
   const rows=getDetails(id),selected=rows[chosen]
   note.innerHTML=`<div class="pan-words" tabindex="0">${selected?`<h3>${selected.name}</h3><p>${selected.text}</p>`:`<p>${textFor(id)}</p>`}</div>
   ${rows.length?`<div class="pan-tags">${rows.map(({name},i)=>`<button data-pan="target" data-number="${i}" aria-pressed="${i===chosen}">${icon('focus')}${name}</button>`).join('')}</div>`:''}
   <div class="pan-scroll-hint" hidden aria-hidden="true">${icon('down')}</div>
   ${keyButton('dismiss','Close details','close')}`
   const words=note.querySelector('.pan-words')
   words.onscroll=showScrollHint
   showScrollHint()
   if(selected){
     const k=note.querySelector('[aria-pressed=true]')
     if(k){k.focus({preventScroll:true});k.scrollIntoView({block:'nearest',inline:'nearest'})}
   }
 }
 function showScrollHint(){
   const words=note.querySelector('.pan-words')
   if(!words||note.hidden)return
   const hint=note.querySelector('.pan-scroll-hint')
   hint.hidden=words.scrollTop+words.clientHeight>=words.scrollHeight-2
   if(!hint.hidden)hint.style.bottom=(note.offsetHeight-words.offsetTop-words.clientHeight-1)+'px'
 }
 function hideNote(){
   note.hidden=true;chosen=-1;pin.hidden=true
   detail.setAttribute('aria-expanded','false')
 }
 function showNote(){
   if(!note.hidden){hideNote();detail.focus({preventScroll:true});return}
   pauseAudio();caption.hidden=true;hideHint()
   chosen=-1;note.hidden=false;fillNote()
   detail.setAttribute('aria-expanded','true')
 }
 function buttons(){
   const running=playing||following&&!ready
   listen.innerHTML=icon(running?'pause':'play')+'<span>'+(running?'Pause':pausedAt?'Resume':routeKey?'Play tour':reading?'Read':'Listen')+'</span>'
   listen.setAttribute('aria-label',running?'Pause guide':pausedAt?'Resume guide':routeKey?'Play tour':reading?'Read guide':'Listen to guide')
   listen.hidden=!spoken[id]&&!cues[id]
   listen.title=listen.getAttribute('aria-label')
   detail.querySelector('span').textContent=listen.hidden?'About this view':'Details'
 }
 function pauseAudio(){
   following=false
   audioToken++
   cancelAnimationFrame(guideFrame)
   if(playing)pausedAt=reading?progress:audio?.currentTime||progress
   audio?.pause()
   playing=false
   buttons()
 }
 function endAudio(){
   pauseAudio();pausedAt=progress=0;started=0
   if(audio){audio.removeAttribute('src');audio.load();audio=null}
   caption.hidden=true
   root.style.setProperty('--guide-progress','0%')
   buttons()
 }
 function doneReading(){
   const autoplay=following&&playing&&!document.hidden&&!closed
   endAudio()
   if(!autoplay)return
   const route=journeys.get(routeKey)
   if(!route)return
   const i=route.keys.indexOf(id)
   if(i>=0&&i+1<route.keys.length){
     following=true
     select(route.keys[i+1])
   }else{
     following=false
     showUI(true)
     const h=one('.pan-hint')
     h.innerHTML=icon('route')+'Tour complete'
     h.hidden=false
   }
 }
 function step(dir){
   hideHint()
   const route=journeys.get(routeKey)
   const keys=route?.keys||spheres
   following=false
   const dest=keys.indexOf(id)+dir
   if(route&&(dest<0||dest>=keys.length)){browse();return}
   select(keys[(dest+keys.length)%keys.length])
 }
 function guideTick(){
   cancelAnimationFrame(guideFrame)
   if(!playing)return
   progress=reading?pausedAt+(performance.now()-started)*.001:audio.error?progress:audio.currentTime
   const rows=cues[id],duration=spoken[id]||byId[id].length||rows.at(-1).time+max(3.8,rows.at(-1).line.length*.058)
   const text=rows.filter(row=>row.time<=progress).at(-1)?.line
   if(text&&caption.textContent!==text)caption.textContent=text
   caption.hidden=!text
   root.style.setProperty('--guide-progress',min(100,100*progress/duration)+'%')
   if(progress>=duration&&reading){doneReading();return}
   guideFrame=requestAnimationFrame(guideTick)
 }
 async function play(){
   if(listen.hidden){showNote();return}
   if(playing||following&&!ready){pauseAudio();return}
   following=!!routeKey
   if(!ready&&following){buttons();return}
   hideNote();hideHint();showUI(true)
   const gen=++audioToken
   playing=true;buttons()
   if(!reading){
     try{
       if(!audio){
         const url=await asset('data/voice/'+id+'.mp3')
         if(gen!==audioToken)return
         audio=new Audio(url)
         const clip=audio
         clip.addEventListener('ended',()=>{if(audio===clip&&!reading&&!clip.error)doneReading()})
         clip.addEventListener('error',()=>{
           if(audio!==clip||reading||!clip.error||!playing)return
           // A late decoder or output failure leaves play() resolved. Use
           // the same caption clock as a reading, starting where we left off.
           audioToken++;reading=true;clip.pause()
           pausedAt=max(pausedAt,progress);started=performance.now()
           buttons();guideTick()
         })
       }
       audio.muted=quiet
       if(pausedAt)audio.currentTime=pausedAt
       await audio.play()
       if(gen!==audioToken)return
     }catch{
       if(gen!==audioToken)return
       reading=true;audio?.pause();buttons()
     }
   }
   started=performance.now()
   guideTick()
 }
 async function load(next){
   const current=++stamp
   ready=false
   if(work)work.removeAttribute('src')
   root.classList.remove('pan-ready')
   setStatus('Loading 360° view')
   try{
     const path=await asset(globePath(next))
     if(current!==stamp)return
     const img=work=new Image()
     img.src=path
     await img.decode()
     if(current!==stamp)return
     if(img.naturalWidth!==img.naturalHeight*2)throw Error('Incomplete panorama')
     surface.set(img)
     work=null;ready=true
     root.classList.add('pan-ready')
     setStatus('')
     draw()
     if(following&&!playing&&index.hidden&&!document.hidden)play()
     // WebKit may discard the first WebGL frame while attaching a
     // previously transparent canvas to the compositor. Repaint once
     // after it becomes visible, without running a continuous animation.
     if(holder.dataset.backend==='gpu')requestAnimationFrame(()=>requestAnimationFrame(()=>{
       if(stamp===current)draw()
     }))
   }catch(e){
     if(current===stamp){pauseAudio();setStatus('This panorama could not be loaded.',true)}
   }
 }
 function select(next){
   if(!spheres.includes(next))next=nearbyPanorama(next)
   if(!index.hidden)exitIndex()
   const advance=following
   if(id)endAudio()
   following=advance;ready=false
   cancel();hands.clear();clearTimeout(tapTimer);lastTap=0
   id=next;chosen=-1;view=resetAngles()
   root.dataset.id=id
   const route=journeys.get(routeKey),keys=route?.keys||spheres
   const i=keys.indexOf(id),s=byId[id]
   root.dataset.route=routeKey
   reading=!spoken[id]||quiet
   hideNote();showUI(true);buttons()
   one('.pan-top .eyebrow').textContent=(routeKey?'360° · '+(route.short||directions[routeKey]||route.title):'360° reconstruction')+' · '+pad(i+1)+' / '+keys.length
   one('.pan-grid span').textContent=routeKey?'Tour stops':'All views'
   one('.pan-grid').setAttribute('aria-label',routeKey?'Browse tour stops and all panoramas':'Browse panoramas and tours')
   for(const [action,limit,normal] of [['next',i===keys.length-1,'Next'],['prev',i===0,'Previous']]){
     const name=routeKey&&limit?'Browse tours':normal+' panorama',b=one('[data-pan='+action+']')
     b.innerHTML=icon(routeKey&&limit?'list':action);b.title=name;b.setAttribute('aria-label',name)
   }
   one('#modal-title').textContent=s.title
   holder.setAttribute('aria-description',s.text)
   one('.pan-osm').hidden=!cityCredit.has(id)
   const go=one('#pan-visit')
   if(go){
     const same=id===active
     let label=same?'Return':'Visit in 3D'
     if(document.body.classList.contains('static')&&!same)label='Visit stop'
     go.innerHTML=icon(same?'back':'orbit')+'<span>'+label+'</span>'
     go.setAttribute('aria-label',label)
     go.title=label
     delete go.dataset.go;delete go.dataset.place
     if(same)go.dataset.go='close'
     else go.dataset.place=id
   }
   change?.(id,routeKey)
   load(id)
 }
 function closeDetails(){
   hideNote();detail.focus({preventScroll:true})
 }
 function exitIndex(){
   index.hidden=true
   index.innerHTML=''
   for(const c of [...controls,holder,reveal])c.inert=false
   const osm=one('.pan-osm');osm.inert=false
   lastFocus?.focus?.({preventScroll:true})
   paint()
 }
 function routeChoices(choice){
   const chosen=journeys.get(choice)
   const instruction=chosen?chosen.keys.length+' stops in 360° · '+(chosen.narration===0?'Read along':chosen.narration===chosen.keys.length?'Narrated':chosen.narration+' narrated'):''
   const select=`<label class="pan-picker">${icon('route')}<select aria-label="Choose a 360° tour">
     <option value="">All ${spheres.length} views</option>
     <optgroup label="Guided tours">${Array.from(journeys,([key,t])=>`<option value="${key}"${key===choice?' selected':''}>${t.title}</option>`).join('')}</optgroup>
   </select></label>`
   return `<div class="pan-chooser">${select}
    ${chosen?`<button class="pill gold pan-from-start" data-pan="begin">${icon('play')}Play tour</button><span role="status">${instruction}</span>`:'<span>Select a guided tour or explore by place.</span>'}
   </div>`
 }
 function showGallery(choice='',focus=false){
   const route=journeys.get(choice),grouped=route?[[route.title,route.keys]]:areas
   index.dataset.route=choice
   const cards=grouped.map(([area,keys])=>`<section><h3>${area}</h3><div class="pan-cards">${keys.map((k,n)=>{
     const kind=spoken[k]?'Narration':cues[k]?'Reading':''
     return `<button data-pan="select" data-id="${k}" aria-current="${k===id}">
       ${thumb(k)}${kind?`<span class="pan-badge" title="${kind}">${icon(spoken[k]?'volume':'script')}<span class="sr-only">${kind}</span></span>`:''}
       <strong>${route?`<span>${pad(n+1)}</span> `:''}${byId[k].title}</strong>
     </button>`
   }).join('')}</div></section>`).join('')
   one('.pan-grid-slot').innerHTML=routeChoices(choice)+'<div class="pan-roll">'+cards+'</div>'
   if(focus)one('.pan-picker select').focus({preventScroll:true})
 }
 function browse(about=false){
   showUI(true);pauseAudio();hideHint();cancel();hands.clear()
   lastFocus=document.activeElement
   for(const c of [...controls,holder,reveal,one('.pan-osm')])c.inert=true
   index.hidden=false
   index.innerHTML=`<div class="pan-index-top"><div><div class="eyebrow">Church of the Holy Sepulchre</div><h2>${about?'Sources and credits':'360° views'}</h2></div>${keyButton('dismiss-index','Return to panorama','close','round glass')}</div>
   ${about?'<div class="pan-roll">'+credits()+'</div>':'<div class="pan-grid-slot"></div>'}`
   if(!about)showGallery(routeKey)
   const sel=index.querySelector('[aria-current=true]')||index.querySelector('button')
   sel.focus({preventScroll:true})
   if(!about)sel.scrollIntoView({block:'nearest'})
 }
 on(index,'change',e=>{
   if(e.target.matches('.pan-picker select'))showGallery(e.target.value,true)
 })
 function command(action,el){
   if(!index.hidden){
     if(action==='select'||action==='begin'){
       routeKey=index.dataset.route||''
       following=action==='begin'&&!!routeKey
       hideHint()
       select(following?journeys.get(routeKey).keys[0]:el.dataset.id)
     }
     else if(action==='index'||action==='dismiss-index')exitIndex()
     return
   }
   clearTimeout(tapTimer)
   if(action!=='clean'&&root.dataset.ui==='false')showUI(true)
   switch(action){
     case 'prev':case 'next':step(action==='prev'?-1:1);break
     case 'index':browse();break
     case 'credits':browse(true);break
     case 'about':showNote();break
     case 'dismiss':closeDetails();break
     case 'target':aimAt(+el.dataset.number);break
     case 'clean':showUI(root.dataset.ui!=='true');break
     case 'plus':adjust(0,0,1.23);break
     case 'minus':adjust(0,0,1/1.23);break
     case 'reset':hideHint();hideNote();turn(resetAngles());break
     case 'listen':play();break
     case 'retry':holder.focus({preventScroll:true});load(id);break
   }
 }
 on(root,'click',e=>{
   const b=e.target.closest('[data-pan]')
   if(b){e.preventDefault();command(b.dataset.pan,b)}
 })
 on(window,'keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.target?.matches?.('select')&&e.key!=='Escape')return
   if(e.key==='Escape'){
    if(!index.hidden){e.preventDefault();exitIndex()}
    else if(!note.hidden){e.preventDefault();closeDetails()}
    else if(root.dataset.ui==='false'||credits){e.preventDefault();showUI(true)}
    return
   }
   if(!index.hidden){
    if(e.code==='KeyG')command('index')
    return
   }
   if(e.code==='Space'&&e.target.closest('button,a'))return
   const action=codeToKey[e.code]
   if(action){
     e.preventDefault()
     if(!e.repeat||['plus','minus'].includes(action))command(action)
   }else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
     if(e.target.closest('.pan-tags,.pan-words'))return
     e.preventDefault()
     const d=(e.shiftKey?15:5)*rad/view.scale
     adjust(e.code==='ArrowRight'?d:e.code==='ArrowLeft'?-d:0,e.code==='ArrowUp'?d:e.code==='ArrowDown'?-d:0)
   }
 },{capture:true})
 const dist=()=>{
   const [a,b]=hands.values()
   return max(2,hypot(a.x-b.x,a.y-b.y))
 }
 let moved=false
 on(holder,'pointerdown',e=>{
   if(e.button!==0||hands.size===2)return
   cancel();holder.setPointerCapture(e.pointerId)
   moved=hands.size>0
   hands.set(e.pointerId,{x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY})
   holder.classList.add('held')
 })
 on(holder,'pointermove',e=>{
   const p=hands.get(e.pointerId)
   if(!p)return
   const dx=e.clientX-p.x,dy=e.clientY-p.y,f=focal(holder.clientWidth,holder.clientHeight,view.scale)
   const length=hands.size>1?dist():0
   if(!moved&&hypot(e.clientX-p.a,e.clientY-p.b)<3)return
   moved=true;p.x=e.clientX;p.y=e.clientY
   const scale=length?dist()/length:1
   const speed=(length?.5:1)/f
   adjust(-dx*speed,dy*speed,scale)
 })
 function release(e){
   if(!hands.delete(e.pointerId))return
   if(!hands.size){
     holder.classList.remove('held')
     if(e.type==='pointerup'&&!moved){
       const now=performance.now()
       clearTimeout(tapTimer)
       if(lastTap&&now-lastTap<300){lastTap=0;command('reset')}
       else{lastTap=now;tapTimer=setTimeout(()=>command('clean'),300)}
     }
   }
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])on(holder,name,release)
 on(holder,'wheel',e=>{
   e.preventDefault()
   const factor=e.deltaMode===1?14:e.deltaMode===2?100:1
   adjust(0,0,Math.exp(-limit(e.deltaY*factor*.00125,-.45,.45)))
 },{passive:false})
 on(document,'visibilitychange',()=>{if(document.hidden)pauseAudio();else draw()})
 const observer=new ResizeObserver(()=>{showScrollHint();if(ready)paint()})
 observer.observe(holder)
 select(key)
 return ()=>{
   closed=true;stamp++;listening.abort()
   if(work)work.removeAttribute('src')
   observer.disconnect();cancel();clearTimeout(tapTimer);clearTimeout(settle);cancelAnimationFrame(raf)
   endAudio();surface.dispose()
 }
}
