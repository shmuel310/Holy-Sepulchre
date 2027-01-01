import {icon} from './icons.js'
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
        <div class="lm-camera"><img class="lm-photo" alt=""><img class="lm-plate" alt=""></div>
        <svg aria-hidden="true" class="lm-overlay"></svg>
        <div class="lm-divider" aria-hidden="true"><span>${icon('split')}</span></div>
        <div class="lm-badges" aria-hidden="true"><span>Photo</span><span>ThreeRT</span></div>
        <button type="button" class="lm-off" data-lm="fit" hidden></button>
        <div class="lm-status" role="status">Opening the photograph…</div>
      </div>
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
     <div class="lm-switch" role="group" aria-label="Photographs"></div>
     <div class="lm-credit"></div>
    </div>
    <section class="lm-info" aria-label="Measurement">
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
 const context=()=>({k,a,b,view})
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
   if(!shown||!ready){overlay.replaceChildren();field.style.removeProperty('--grip');return}
   const cam=entry()
   const p=frames().map(q=>imagePoint(cam,q.p)).map(xy=>xy&&place(xy))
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
   if(!outside.length){
     const [[x,y],[u,v]]=p
     const edge='M'+x+' '+y+' L'+u+' '+v
     svg+='<path class="lm-shadow" d="'+edge+'"/><path class="lm-ink" d="'+edge+'"/>'
     const L=Math.hypot(x-u,y-v)
     const dx=(x+u)*.5,dy=(y+v)*.5
     if(L>148&&dx>51&&dx<W-51&&dy>48&&dy<H-21&&Math.abs(dx-W*ratio)>54){
       svg+='<g transform="translate('+dx+' '+dy+')"><rect x="-39" y="-13" width="78" height="26" rx="6"/><text y="4">'+metres(stats(k,a,b).direct)+'</text></g>'
     }
   }
   for(const [i,xy] of p.entries()){
     const raw=cam.obs[i?b:a]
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
     const pair=frames().map(q=>imagePoint(entry(),q.p))
     if(pair.every(Boolean)){x=l+f*(pair[0][0]+pair[1][0])/2;y=t+f*(pair[0][1]+pair[1][1])/2}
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
   status.innerHTML='The pictures could not be opened. '+btn('retry','Try again')
   stage.classList.add('lm-waiting')
   paint()
 }
 async function displayImage(){
   const token=++seq,cam=entry(),ref=study(k).sources[cam.id]
   ready=false;pointer=null;release()
   status.hidden=false;status.textContent='Opening the photograph…'
   stage.classList.add('lm-waiting')
   resetImage()
   try{
     if(!archive){
       loading??=options.images().then(openArchive)
       const result=await loading
       if(done||token!==seq)return
       archive=result
     }
     urls=archive.get(ref.key).map(b=>URL.createObjectURL(b))
     photo.alt=sites[k].name+' · '+sites[k].angles[view]+' · Photograph by '+ref.author
     plate.alt='ThreeRT rendering of the same view'
     photo.src=urls[0];plate.src=urls[1]
     await Promise.all([photo.decode(),plate.decode()])
     if(done||token!==seq)return
     for(const im of [photo,plate]){
       const [w,h]=cam.size
       if(!im.naturalWidth||Math.abs(im.naturalWidth/im.naturalHeight-w/h)>.004)throw Error('Image aspect')
     }
     ready=true;stage.classList.remove('lm-waiting')
     status.hidden=true;paint()
   }catch(e){
     if(done||token!==seq)return
     loading=archive=null
     error()
   }
 }
 function imageControls(){
   const s=sites[k],d=study(k),cam=entry()
   const current=d.sources[cam.id]
   $('.lm-switch').innerHTML=s.angles.map((title,i)=>
     '<button type="button" data-lm-view="'+i+'" aria-pressed="'+(i===view)+'"><span>'+(i+1)+'</span>'+title+'</button>').join('')
   const flags=[a,b].map(i=>!!cam.obs[i])
   const tags=flags.every(Boolean)?'Both marked here':flags[0]?'A marked here · B projected':flags[1]?'A projected · B marked here':'Both projected here'
   $('.lm-credit').innerHTML='<p>'+sourceLine(current)+'</p><p>'+tags+' · '+(options.full?'Original JPEG':'Resized WebP')+'</p>'
   field.setAttribute('aria-label',s.name+'. '+tags+'. Drag to compare. At higher zoom drag the image to pan or drag the divider to compare.')
 }
 function renderChoices(){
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
    details('How to read the marks',`<p>Drag the divider to compare the photo with the ThreeRT view. Zoom in to examine the marks. The line joins two reconstructed points and can pass through objects or open space.</p>
     <p>A filled dot shows a fitted point. A hollow ring on the photo shows the original image mark. Where no ring is present, this camera did not contribute a mark for that endpoint.</p>
     <p>${s.note}</p>${single.length?'<p>Only one photograph records '+single.map(x=>safe(x.name)).join(' and ')+'. One view cannot determine depth, so these marks are unavailable for measurement.</p>':''}`)+
    details('Coordinates and sensitivity',`<p>Values use metres from the centre of the Rotunda floor. X points towards the sanctuary, Y up and Z towards the entrance court. The last column gives the median image residual in pixels.</p>
     <table><thead><tr><th>Mark</th><th>X</th><th>Y</th><th>Z</th><th>px</th></tr></thead><tbody>${coord('A',x)}${coord('B',y)}</tbody></table>
     <p>The original estimate uses architectural constraints. Holding the cameras fixed and fitting only the marked pixels with equal weight gives <b>${metres(r.fit)}</b>.</p>
     <p>Leaving out one of the ${n} photos at a time changes that refit by at most <b>${shiftLabel(r.largest.change)}</b>. This tests dependence on a single camera. It cannot detect errors in the common scale or alignment.</p>
     <p>The largest movement in any direction is <b>${shiftLabel(r.endpoints[0].maxShift)}</b> for A and <b>${shiftLabel(r.endpoints[1].maxShift)}</b> for B. A point can move sideways without much change in length.</p>
     <p>The data file includes each trial and its source photograph. A warning appears above if a refitted length shifts by over 5 cm or either point moves by over 10 cm.</p>`)+
    details(viewCount(n)+' for this measurement',`<p>Each link opens the original file page at Wikimedia Commons. The letters identify which marks each view contributes. ${options.full?'Source JPEGs retain their original pixels.':'The displayed photographs were resized and encoded as WebP.'} The overlaid annotations can be hidden.</p>
     <ul>${why.map(id=>'<li><span>'+[x.rays.includes(+id)?'A':'',y.rays.includes(+id)?'B':''].join('')+'</span><div>'+cite(id)+'<br><small>'+safe(d.sources[id].title)+'</small></div></li>').join('')}</ul>`)
 }
 function save(){
   const body=snapshot(context())
   const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)+'\n'],{type:'application/json'}))
   const aEl=document.createElement('a')
   aEl.href=url;aEl.download='holy-sepulchre-'+sites[k].stop+'-'+a+'-'+b+'.json'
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
   renderChoices();readings();imageControls()
   root.querySelectorAll('.lm-notes details').forEach((d,i)=>d.open=wasOpen[i]||false)
   if(picture)displayImage()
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
   k=site;view=0;custom=false
   ;({a,b}=spanFrom(k,0))
   refresh(true)
 }
 function camera(i){
   if(i===view)return
   view=i
   refresh(true,'[data-lm-view="'+view+'"]')
 }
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
       if(cam.obs[a]&&cam.obs[b]){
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
   const drag=scale>1&&Math.abs(x-rect.width*ratio)>21
   if(!drag)setRatio(x/rect.width)
   const {W,H,f,w,h,l,t}=viewBounds()
   pointer={id:e.pointerId,x,y,drag,u:(l+w*f/2-W/2)/W,v:(t+h*f/2-H/2)/H}
   field.setPointerCapture(e.pointerId)
 }
 field.onpointermove=e=>{
   if(!pointer||pointer.id!==e.pointerId)return
   const rect=field.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
   if(pointer.drag){
     tx=pointer.u+(x-pointer.x)/rect.width;ty=pointer.v+(y-pointer.y)/rect.height
     paint()
   }else setRatio(x/rect.width)
 }
 field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>{
   if(pointer?.id===e.pointerId)pointer=null
 }
 field.ondblclick=e=>{
   const r=field.getBoundingClientRect()
   if(e.target.closest('button'))return
   if(scale>1)resetImage()
   else zoom(2.3,e.clientX-r.left,e.clientY-r.top)
 }
 const resized=new ResizeObserver(()=>paint())
 resized.observe(field)
 root.onkeydown=e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.target.matches('select,input,textarea'))return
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
   archive=loading=null
 }
}
