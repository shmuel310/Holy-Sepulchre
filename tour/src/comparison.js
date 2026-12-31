// Matched views from the 3D tour and the compact ThreeRT worker.
// This entire comparison, including magnification, also works offline.
import {icon} from './icons.js'
import {paper,controls} from './paper.js'
import {comparisonSettings,comparisonFragment} from './comparisonLink.mjs'
import plates from './proofs.json'
const moods=['Daylight','Low sun','Lamplight']
const digits=n=>String(n).padStart(2,'0')
const htm=String.raw
export function comparisonPage(){
 return htm`<div class="modal-scroll proof-body">
  <div class="proof-space">
   <div class="proof-bench">
    <div class="proof-frame" aria-label="Magnify the two model views. Use plus or minus, then arrow keys to pan." role="group" tabindex="0">
      <div class="proof-media">
       <img draggable="false" alt="">
       <img draggable="false" alt="">
      </div>
      <div class="proof-boundary" aria-hidden="true"><i>${icon('compare')}</i></div>
      <span class="proof-left">Tour</span><span class="proof-right">ThreeRT</span>
      <div class="proof-wait"><span role="status">Loading images…</span><button type="button" hidden>Try again</button></div>
      ${controls('comparison')}
    </div>
    <div class="proof-range">
     <button data-fraction="100" title="Show only the tour rendering">Tour</button>
     <input type="range" min="0" max="100" value="50" aria-label="Compare the tour and ThreeRT">
     <button data-fraction="0" title="Show only the ThreeRT rendering">ThreeRT</button>
    </div>
   </div>
   <div class="proof-caption">
    <div class="proof-turn">
     <button type="button" class="proof-back" aria-label="Previous view">${icon('prev')}</button>
     <span></span>
     <button type="button" class="proof-next" aria-label="Next view">${icon('next')}</button>
    </div>
    <label class="sr" for="proof-list">Choose a viewpoint</label>
    <select id="proof-list">${plates.map(([id,m,t],i)=>`<option value="${i}">${t}</option>`).join('')}</select>
    <div class="proof-label"></div>
    <p class="proof-story" aria-live="polite"></p>
    <div class="proof-shortcuts">
     <button type="button" data-fraction="50">${icon('compare')} Compare</button>
     <button type="button" data-proof-expand>${icon('full')} Enlarge</button>
    </div>
    <div class="proof-actions">
     <button class="proof-visit">Visit this view ${icon('arrow')}</button>
     <button class="proof-download" aria-label="Save ThreeRT image" title="Save ThreeRT image">${icon('save')} Save PNG</button>
     <a class="proof-atlas" rel="noopener" target="_blank" hidden>${icon('cloud')} Inspect evidence</a>
     <button class="proof-copy">${icon('link')}<span>Copy link</span></button>
    </div>
    <div class="proof-feedback" role="status"></div>
    <input class="proof-address" type="text" aria-label="Comparison address" readonly hidden>
    <details class="proof-notes"><summary>How to read the images</summary>
      <p>These are pre-rendered views of the reconstruction. Both use the same camera and lighting option. The tour image uses the portable renderer. The other image uses a compact ThreeRT renderer and 32 samples per pixel. No WebGPU device is needed to see this set.</p>
      <p>Drag the divider or use the slider. Press a side’s name to see the entire image. Pinch, double-click or use the magnifier to inspect a detail. When magnified, drag away from the divider to move both views together.</p>
      <p>ThreeRT selects a portion of the model for the camera, then traces shadows and reflections. Lamp positions, brightness and surface finish are estimates. Fine detail may change or disappear. The light is illustrative and the surrounding streets are approximate.</p>
      <p>The address records the view, magnification, position and divider. A saved PNG contains the full ThreeRT frame. In a downloaded file, append the copied part beginning with # to the address of the file.</p>
      <p>Saved images include project credits. See <button data-go="credits">credits and licences</button> before sharing. Surroundings © OpenStreetMap contributors.</p>
    </details>
   </div>
  </div>
  <div class="proof-roll" role="group" aria-label="All comparison views">
   ${plates.map(([,m,title],i)=>`<button aria-label="${title}" title="${title}" data-proof="${i}"><img alt="" draggable="false"><b>${digits(i+1)}</b></button>`).join('')}
  </div>
 </div>`
}

export function startComparison(root,options){
 const {image,save,visit,index=0,staticOnly=false}=options
 const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s))
 const body=$('.proof-body'),bench=$('.proof-bench'),frame=$('.proof-frame'),mount=$('.proof-media')
 let b=mount.lastElementChild,delay=0
 const line=$('.proof-boundary'),wait=$('.proof-wait')
 const notice=wait.querySelector('span'),retry=wait.querySelector('button')
 const share=$('.proof-download'),feedback=$('.proof-feedback'),link=$('.proof-visit')
 const select=$('#proof-list'),rail=$('.proof-roll'),slider=$('.proof-range input'),expand=$('[data-proof-expand]')
 const left=$('.proof-left'),right=$('.proof-right')
 const start=comparisonSettings(options.args||new URLSearchParams())
 let restore=start
 const copy=$('.proof-copy'),address=$('.proof-address')
 function fragment(){
   const w=frame.clientWidth,h=frame.clientHeight
   const origin=fit.position(0,0),end=fit.position(1,1)
   const x=(w*.5-origin[0])/Math.max(1,end[0]-origin[0])
   const y=(h*.5-origin[1])/Math.max(1,end[1]-origin[1])
   return comparisonFragment(plates[view][0],{split:+slider.value,zoom:fit.scale,x,y})
 }
 async function copyAddress(){
   const revision=seq
   const hash=fragment()
   const offline=!!(window.book||location.protocol==='file:'||options.standalone)
   const url=offline?hash:location.origin+location.pathname+hash
   let done=false
   try{
      await navigator.clipboard.writeText(url)
      done=true
   }catch{
      if(closed||revision!==seq)return
      const field=document.createElement('textarea')
      field.readOnly=true
      field.tabIndex=-1
      field.style.cssText='position:fixed;opacity:0;top:0;left:0;width:1px;height:1px'
      try{
        root.append(field)
        field.value=url
        field.focus({preventScroll:true})
        field.select()
        done=document.execCommand('copy')
      }catch{}finally{
        field.remove()
        copy.focus({preventScroll:true})
      }
   }
   if(closed||revision!==seq)return
   address.hidden=done
   if(done){
     feedback.textContent=offline?'Comparison address copied. Append it to the address of this file.':'Comparison link copied with zoom and divider.'
   }else{
     address.value=url
     feedback.textContent=offline?'Copy this part and add it to the end of the file address.':'Select and copy this comparison link.'
     address.focus()
     address.select()
   }
 }
 if(window.book||location.protocol==='file:'||options.standalone)copy.lastElementChild.textContent='Copy address'
 copy.onclick=copyAddress
 let view=-1,seq=0,closed=false,drag=null,fit=null,ready=false,inspected=false
 const setSize=()=>{
   if(!bench.clientWidth)return
   const w=bench.clientWidth
   const size=parseFloat(getComputedStyle(bench).maxHeight)
   const width=Math.floor(Math.min(w,size>0?size*1.5:Infinity))+'px'
   if(frame.style.width!==width)frame.style.width=width
   fit?.resize()
 }
 // Updating the frame can change its parent's height. Defer changes
 // to the next paint so WebKit never re-enters the observer.
 let sizing=0
 const requestSize=()=>{
   if(closed||sizing)return
   sizing=requestAnimationFrame(()=>{sizing=0;if(!closed)setSize()})
 }
 const measure=new ResizeObserver(requestSize)
 measure.observe(bench)
 window.addEventListener('resize',requestSize)
 // Reuse the comparison's normalized crop and slider position in the atlas.
 const study=$('.proof-atlas')
 const updateAtlas=()=>{
   if(!options.atlas||view<0||!fit||!ready)return
   const id=plates[view][0]
   const values=new URLSearchParams(fragment().split('?')[1])
   const settings=new URLSearchParams({light:id})
   if(id!=='tomb')settings.set('layer','near')
   for(const [src,target]of [['split','wipe'],['zoom','mag'],['x','cx'],['y','cy']]){
    if(values.has(src))settings.set(target,values.get(src))
   }
   study.href='atlas.html#atlas?'+settings
   study.hidden=false
 }
 function update(){
   if(!fit)return
   const value=Number(slider.value)
   const span=frame.clientWidth,wipe=span*value*.01
   line.hidden=value===0||value===100
   frame.style.setProperty('--proof',value+'%')
   const x=fit.position(0,0)[0],width=fit.position(1,0)[0]-x
   const cut=width>0?Math.max(0,Math.min(1,(wipe-x)/width)):value/100
   b.style.clipPath='inset(0 0 0 '+(cut*100)+'%)'
   left.hidden=wipe<88
   right.hidden=span-wipe<103
   updateAtlas()
   slider.setAttribute('aria-valuetext',value+'% tour, '+(100-value)+'% ThreeRT')
   const status=value===0||value===100?value:50
   for(const btn of $$('[data-fraction]'))btn.setAttribute('aria-pressed',String(+btn.dataset.fraction===status))
 }
 function split(v){
   slider.value=String(Math.max(0,Math.min(100,Math.round(v))))
   update()
 }
 function setExpand(on){
   const before=frame.clientWidth
   root.classList.toggle('proof-wide',on)
   expand.setAttribute('aria-pressed',String(on))
   expand.innerHTML=icon(on?'shrink':'full')+(on?'Reduce':'Enlarge')
   setSize();body.scrollTop=0
   if(on&&frame.clientWidth<=before*1.18&&fit.scale<1.01){
     fit.center(.5,.5,1.65);inspected=true
   }else if(!on&&inspected){
     if(Math.abs(fit.scale-1.65)<.005)fit.center(.5,.5,1)
     inspected=false
   }
 }
 function dragTo(e){
    const box=frame.getBoundingClientRect()
    split(100*(e.clientX-box.left)/Math.max(1,box.width))
 }
 line.addEventListener('pointerdown',e=>{
   if(e.button!==0||drag!==null)return
   e.preventDefault();e.stopPropagation()
   drag=e.pointerId
   line.setPointerCapture(drag);dragTo(e)
 })
 line.addEventListener('pointermove',e=>{if(e.pointerId===drag){e.stopPropagation();dragTo(e)}})
 for(const type of ['pointerup','pointercancel','lostpointercapture'])line.addEventListener(type,e=>{if(e.pointerId===drag)drag=null})
 line.addEventListener('dblclick',e=>{e.stopPropagation();split(50)})
 const lens=paper(frame,mount,{limit:5,paint:update})
 fit=lens.api
 for(const b of $$('[data-fraction]'))b.onclick=()=>split(+b.dataset.fraction)
 slider.oninput=update
 expand.onclick=()=>setExpand(!root.classList.contains('proof-wide'))
 // Decode into new elements. Several rapid changes must never cancel a
 // newer request, even on engines that reject decode() after a src swap.
 async function picture(id,kind,title){
   const url=await image(id,kind)
   const img=new Image()
   img.draggable=false
   img.alt=title
   await new Promise((ok,fail)=>{
     img.onload=ok
     img.onerror=fail
     img.src=url
   })
   img.onload=img.onerror=null
   if(img.naturalWidth!==1440||img.naturalHeight!==960)throw Error('Image pair incomplete')
   return img
 }
 retry.addEventListener('pointerdown',e=>e.stopPropagation())
 retry.onclick=()=>{frame.focus({preventScroll:true});show(view,true)}
 async function show(i,again=false){
   const n=plates.length
   i=(i+n)%n
   if(view===i&&!again&&retry.hidden)return
   const token=++seq
   if(view>=0&&view!==i)restore=null
   view=i
   const [id,m,title,note]=plates[i]
   if(body.scrollTop>12)body.scrollTop=0
   select.value=String(i)
   ready=false;share.disabled=copy.disabled=true
   study.hidden=true;study.removeAttribute('href')
   address.hidden=true
   link.hidden=!visit||staticOnly&&(id.startsWith('cutaway-')||id==='intro')
   $('.proof-turn span').textContent=digits(i+1)+' / '+digits(n)
   $('.proof-label').innerHTML=icon(['daylight','evening','lamplight'][m])+moods[m]+' · 1,440 × 960'
   $('.proof-story').textContent=note
   feedback.textContent=''
   for(const btn of $$('[data-proof]'))btn.setAttribute('aria-pressed',String(+btn.dataset.proof===i))
   const pick=$('[data-proof="'+i+'"]')
   rail.scrollLeft=pick.offsetLeft+pick.clientWidth/2-rail.clientWidth/2
   clearTimeout(delay)
   retry.hidden=true
   notice.textContent='Loading images…'
   delay=setTimeout(()=>{
     if(token!==seq||closed||ready)return
     notice.textContent='Still loading the images. You can wait or try again.'
     retry.hidden=false
   },24000)
   wait.hidden=false
   mount.style.visibility='hidden'
   setSize();fit.center(.5,.5,inspected?1.65:1)
   try{
     const suffix=' view in '+moods[m].toLowerCase()
     const [tour,rt]=await Promise.all([
       picture(id,'tour',title+' · tour'+suffix),picture(id,'rt',title+' · ThreeRT'+suffix)
     ])
     if(token!==seq||closed)return
     clearTimeout(delay)
     mount.replaceChildren(tour,rt)
     b=rt
     retry.hidden=true
     wait.hidden=true
     mount.style.visibility=''
     share.disabled=!save
     copy.disabled=false
     ready=true;updateAtlas()
     if(restore){
       fit.resize()
       fit.center(restore.x,restore.y,restore.zoom)
       slider.value=String(restore.split)
       restore=null
     }
     update()
   }catch{
     if(token!==seq||closed)return
     clearTimeout(delay)
     notice.textContent='The comparison could not load. Choose another view or try again.'
     retry.hidden=false
   }
 }
 for(const btn of $$('[data-proof]')){
   const i=+btn.dataset.proof
   btn.onclick=()=>show(i)
   image(plates[i][0],'thumb').then(url=>{if(!closed)btn.querySelector('img').src=url}).catch(()=>{})
 }
 $('.proof-back').onclick=()=>show(view-1)
 $('.proof-next').onclick=()=>show(view+1)
 select.onchange=()=>show(+select.value)
 link.onclick=()=>visit?.(plates[view][0],plates[view][1])
 share.hidden=!save
 share.onclick=async()=>{
   if(!ready||!save)return
   const i=view
   address.hidden=true
   feedback.textContent='Preparing image…'
   try{
     await save(b,plates[i],moods[plates[i][1]])
     if(!closed&&i===view)feedback.textContent='Image saved with camera information and credits.'
   }catch{
     if(!closed&&i===view)feedback.textContent='This browser could not save the image.'
   }
 }
 function keydown(e){
   if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.target.closest('select,input,details'))return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault();show(view+(e.key==='ArrowRight'?1:-1))
   }
 }
 root.addEventListener('keydown',keydown)
 show(Math.max(0,Math.min(plates.length-1,index)))
 return ()=>{
    closed=true
    clearTimeout(delay)
    root.removeEventListener('keydown',keydown)
    root.classList.remove('proof-wide')
    measure.disconnect()
    cancelAnimationFrame(sizing)
    window.removeEventListener('resize',requestSize)
    lens.release()
 }
}
