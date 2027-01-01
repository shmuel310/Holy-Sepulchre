const id=k=>document.getElementById(k)
const cfg=JSON.parse(id('config').textContent),names=cfg.keys
const descriptions={
 onion17:['The drum and dome','Start at the edge of the opening above the Tomb. Follow the rays down to the dark arches, then compare the lighter recesses in the drum.'],
 onion18:['Looking past the lantern','The lantern of the Edicule rises into the lower part of the picture. Compare its blue band and the spacing of the openings above it.'],
 onion19:['A crown of light','Look for the stars at the tips of the rays. The photograph and model differ in the way light reaches the plaster.'],
 onion20:['The shrine from below','Trace the edge of the upper balustrade. Its angle changes quickly as the camera moves along the south side.'],
 onion21:['A closer look at the oculus','Look from the central skylight to the bases of the gold rays. The gaps between the stars give useful clues to the changing curvature.'],
 onion22:['The western canopy','The Coptic chapel stands against the back of the Edicule. Compare the shape of the small canopy with the open arches behind it.'],
 onion23:['The western axis','The cross, the lantern and the opening in the great dome appear almost in line. Small differences in the camera angle move them apart.'],
 fac31:['Above the entrance','From the east, the rows of lamps across the entrance stand against the much larger arcades of the Rotunda.'],
 onion9:['The south flank','The polished stone facing of the shrine meets the curved wall of the burial chamber. Check how the cornices wrap around the corner.'],
 edc10:['The marble courses','Follow the narrow courses around the side of the shrine. The stone joints are clearer in some areas of the photograph than in others.'],
 onion11:['Behind the Edicule','The camera looks past the Coptic chapel towards the rounded western end. Compare the recessed panels and the projecting cornice.'],
 onion12:['A change of exposure','The same masonry appears darker against the high windows. The exposure changes which details can be matched to other photographs.'],
 onion13:['The opposite side','This photograph shares only one feature that passed the three-photo check. Compare the outline of the lantern and the wall, keeping the sparse coverage in mind.']
}
const stage=id('stage'),plane=id('plane'),canvas=id('dots'),ctx=canvas.getContext('2d')
const dialog=id('overlay'),body=id('dialogContent')
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const esc=s=>String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
const external=(s,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(s)+'</a>'
const padded=n=>String(n).padStart(2,'0')
const integer=n=>n.toLocaleString('en-US')
const cameraIndex=key=>names.indexOf(key)+1
const cameraLabel=key=>padded(cameraIndex(key))+' · '+descriptions[key][0]
const dist=n=>integer(Math.round(n*1000))+' mm'
const note=s=>id('announce').textContent=s
const bind=(k,fn)=>id(k).addEventListener('click',fn)
const fmt=(v,n=4)=>Number(v.toFixed(n))
const base=()=>({key:names[0],marks:false,pick:null,split:50,z:1,x:.5,y:.5,trace:false,edges:false,gauge:false,ends:[]})
const marksPalette=['#72efcd','#ffda70','#fa8b79']
const legend='<ul class="legend">'+['Under 0.10 m','0.10–0.40 m','Over 0.40 m'].map((s,i)=>'<li><i style="background:'+marksPalette[i]+'"></i>'+s+'</li>').join('')+'</ul>'
let v=base(),frame,features,camera,chosen=[],inverse=[],token=0,loaded=false,saveTime=0
const mediaCache=new Map()
function src(name){
 if(!cfg.standalone)return 'rotunda/'+name
 if(!mediaCache.has(name)){
  const mime=name.endsWith('.jpg')?'image/jpeg':'image/webp'
  const record=id('image-'+name)
  if(!record)throw Error('Missing plate')
  mediaCache.set(name,'data:'+mime+';base64,'+record.textContent.trim())
 }
 return mediaCache.get(name)
}
async function loadStudy(){
 const url='rotunda/'+cfg.features
 const packed=cfg.standalone?Uint8Array.from(atob(id('image-'+cfg.features).textContent),c=>c.charCodeAt(0)):
   new Uint8Array(await fetch(url).then(r=>{if(!r.ok)throw Error('No study response');return r.arrayBuffer()}))
 const input=new ReadableStream({start(c){c.enqueue(packed);c.close()}})
 const data=await new Response(input.pipeThrough(new DecompressionStream('gzip'))).json()
 if(data.version!==1||data.points?.length!==cfg.counts)throw Error('Study data version')
 const index=data.points.map(()=>[])
 let n=0
 for(const key of names){
  const rec=data.photos[key]
  if(!rec||rec.photo[0]!==key||rec.size[0]!==1280)throw Error('Camera data')
  for(const [z,u,t]of rec.matches){
   if(!index[z]||!Number.isFinite(u+t)||index[z].includes(key))throw Error('Invalid feature')
   index[z].push(key);n++
  }
 }
 if(n!==data.summary.shared||index.some(row=>row.length<3))throw Error('Incomplete tracks')
 inverse=index
 return data
}
function decode(code){
 const value=base(),args=new URLSearchParams(code.replace(/^#(?:view\??)?/,''))
 if(args.has('camera')&&names.includes(args.get('camera')))value.key=args.get('camera')
 value.trace=!!cfg.rt[value.key]&&args.get('render')==='rt'
 for(const [name,k,min,max]of [['z','zoom',1,12],['x','x',0,1],['y','y',0,1],['split','split',0,100]]){
   if(args.has(k)&&args.get(k)!==''&&Number.isFinite(+args.get(k)))value[name]=clamp(+args.get(k),min,max)
 }
 value.split=Math.round(value.split)
 value.marks=args.get('marks')==='1'
 if(value.marks&&/^[1-9]\d{0,4}$/.test(args.get('feature'))){
  const k=Number(args.get('feature'))-1
  if(inverse[k]?.includes(value.key))value.pick=k
 }
 surfaceState(args,value)
 return value
}
function code(){
 const a=new URLSearchParams({camera:v.key})
 if(v.z>1.00005){a.set('zoom',fmt(v.z));a.set('x',fmt(v.x));a.set('y',fmt(v.y))}
 if(v.split!==50)a.set('split',v.split)
 if(v.marks){a.set('marks',1);if(v.pick!==null)a.set('feature',v.pick+1)}
 if(v.trace)a.set('render','rt')
 if(v.edges)a.set('edges',1)
 if(v.gauge)a.set('span',v.ends.join(','))
 return '#view?'+a
}
function write(){
 if(!loaded)return
 clearTimeout(saveTime)
 saveTime=setTimeout(()=>{
  if(!loaded)return
  try{if(location.hash!==code())history.replaceState(null,'',code())}catch{}
 },120)
}
function imageFit(){
 if(!camera)return
 const W=stage.clientWidth,H=stage.clientHeight,[w,h]=camera.size
 if(!W||!H)return
 const scale=Math.min(W/w,H/h)*v.z
 const dx=w*scale,dy=h*scale
 const minX=Math.min(.5,W*.5/dx),minY=Math.min(.5,H*.5/dy)
 v.x=clamp(v.x,minX,1-minX);v.y=clamp(v.y,minY,1-minY)
 const left=W*.5-v.x*dx,top=H*.5-v.y*dy
 // Define the fraction within the visible crop, including letterboxed views.
 const start=Math.max(0,left),width=Math.min(W,dx),cut=start+width*v.split/100
 frame={W,H,w,h,dx,dy,left,top,scale,start,width,cut}
 Object.assign(plane.style,{width:dx+'px',height:dy+'px',transform:'translate('+left+'px,'+top+'px)'})
 plane.style.setProperty('--division',(v.split===0?0:v.split===100?100:100*(cut-left)/dx)+'%')
 const part=Math.min(H,dy)
 const grip=id('handle')
 grip.style.left=frame.cut+'px'
 grip.style.top=clamp(H/2,top+part*.08,top+dy-part*.08)+'px'
 id('seam').hidden=grip.hidden=v.split===0||v.split===100
 id('before').style.visibility=v.split===0||cut<id('before').offsetWidth+24?'hidden':'visible'
 id('after').style.visibility=v.split===100||cut>W-id('after').offsetWidth-24?'hidden':'visible'
 id('wipe').value=v.split
 id('wipe').setAttribute('aria-valuetext',v.split+'% model, '+(100-v.split)+'% photograph')
 id('reset').textContent=fmt(v.z,1)+'×'
 id('minus').disabled=v.z<=1
 id('plus').disabled=v.z>=12
 paint()
 write()
}
function px(u,t){return [frame.left+u*frame.scale,frame.top+t*frame.scale]}
function paint(){
 if(!frame||!features||!camera)return
 const {W,H}=frame,dpr=clamp(window.devicePixelRatio||1,1,2)
 if(canvas.width!==Math.round(W*dpr))canvas.width=Math.round(W*dpr)
 if(canvas.height!==Math.round(H*dpr))canvas.height=Math.round(H*dpr)
 ctx.setTransform(dpr,0,0,dpr,0,0)
 ctx.clearRect(0,0,W,H)
 id('mount').classList.remove('overBefore','overAfter','overHandle')
 if(v.gauge)paintRuler()
 if(!v.marks)return
 const r=clamp(1.9*Math.sqrt(v.z),1.8,3.35)
 ctx.lineWidth=1.15
 for(const [index,u,t] of camera.matches){
  const [x,y]=px(u,t)
  if(x<0||y<0||x>W||y>H)continue
  const d=features.points[index][8]
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fillStyle=marksPalette[d<100?0:d<=400?1:2]
  ctx.strokeStyle='#101b1acf';ctx.stroke();ctx.fill()
 }
 if(v.pick===null)return
 const selected=camera.matches.find(row=>row[0]===v.pick)
 if(!selected)return
 const [x,y]=px(...selected.slice(1))
 for(const [size,width,col]of [[11,5,'#12241cc9'],[11,2.6,'#fff'],[3.5,3,'#13231e'],[3.5,2,'#fff']]){
  ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()
 }
}
function reset(){
 if(!loaded)return
 v.z=1;v.x=.5;v.y=.5;imageFit()
}
function zoom(n,x=frame.W/2,y=frame.H/2){
 const factor=clamp(n,1,12)/v.z
 v.x+=(x-frame.W*.5)*(1-1/factor)/frame.dx
 v.y+=(y-frame.H*.5)*(1-1/factor)/frame.dy
 v.z*=factor
 imageFit()
}
function pick(index,center=false){
 v.marks=true;v.pick=index
 if(index!==null&&center){
  const pt=camera.matches.find(x=>x[0]===index)
  if(pt){v.x=pt[1]/camera.size[0];v.y=pt[2]/camera.size[1];v.z=Math.max(v.z,2.7)}
 }
 renderPanel()
 imageFit()
 if(index!==null)note('Feature '+(index+1)+', difference '+features.points[index][8]+' millimetres.')
}
function updateSplit(n){
 v.split=clamp(Math.round(n),0,100)
 imageFit()
}
function rulerUrl(z){
 const a=z.slice(2,5),b=z.slice(5,8)
 const offset=b.map((t,i)=>(t-a[i])/1000)
 const length=Math.hypot(...offset),plan=Math.hypot(offset[0],offset[2])
 const yaw=plan>length*.16?Math.atan2(-offset[2],offset[0])*180/Math.PI:25
 const hash=new URLSearchParams({mode:'cloud',plate:'rotunda',active:'ring,vault',colour:'source',yaw:fmt(yaw),tilt:plan>length*.37?22:7,
  focus:a.map((val,i)=>(val+b[i])/2000).join(','),span:fmt(Math.max(1.2,2.15*length)),measure:'ring0.'+z[0]+'|vault0.'+z[1]})
 return id('openAtlas').getAttribute('href').split('#')[0]+'#atlas?'+hash
}
function banner(text,failed=false){
 const st=id('status')
 st.hidden=!text;st.textContent=text
 if(failed){
  const retry=document.createElement('button')
  retry.textContent='Retry';retry.onclick=()=>location.reload()
  st.append(retry)
 }
}
function renderPanel(){
 if(!camera)return
 const p=id('panel')
 const was=p.contains(document.activeElement)?document.activeElement.id:''
 const totals=camera.matches.length
 const arch=id('arch'),detail=cfg.bays[v.key]
 arch.href=detail?'drum.html#bay='+detail[0]+'&photo='+detail[1]+'&split=0.5':'drum.html'
 arch.lastChild.textContent=detail?'Inspect bay '+detail[0]+' in this photo':'Explore the twenty arches'
 id('marks').setAttribute('aria-pressed',String(v.marks))
 const n=integer(totals)
 const plural=totals!==1
 const lead=n+(plural?' features were':' feature was')+' identified here in both reconstructions.'
 const markInfo='<p>'+lead+' Each appears in at least three of the same photographs.</p>'
 if(!v.marks){
  p.innerHTML=markInfo+'<p class="sub">Turn on the points to inspect their positions.</p>'
  return
 }
 const point=v.pick===null?null:features.points[v.pick]
 const buttons='<div id="markIndex"><button id="earlier" aria-label="Previous feature" title="Previous feature">'+icon('left')+'</button><button id="later" aria-label="Next feature" title="Next feature">'+icon('right')+'</button></div>'
 let content='<div class="chip"><span>'+(point?'Feature '+integer(v.pick+1):n+(plural?' matched features':' matched feature'))+'</span>'+buttons+'</div>'
 if(point){
  const e=inverse[v.pick],a=point.slice(2,5),b=point.slice(5,8)
  const gap=Math.hypot(...a.map((t,i)=>b[i]-t))
  content+='<div class="figure"><b>'+integer(point[8])+' mm</b><span>3D separation</span></div>'+
   '<p>Distance between the two positions before alignment.</p>'+
   '<dl><dt>After alignment test</dt><dd>'+point[9]+' mm</dd><dt>To model · 16 views</dt><dd>'+integer(point[10])+' mm</dd><dt>To model · 21 views</dt><dd>'+integer(point[11])+' mm</dd></dl>'+
   '<div class="eyebrow">Find it in '+e.length+' photographs</div><div class="compare">'+e.map(k=>
    '<button data-follow="'+k+'" aria-pressed="'+(k===v.key)+'" title="'+esc(cameraLabel(k))+'" aria-label="'+esc(cameraLabel(k))+'">'+padded(cameraIndex(k))+'</button>').join('')+'</div>'+
   '<a id="rulerLink" class="primary" target="_blank" rel="noopener" href="'+esc(rulerUrl(point))+'">'+icon('ruler')+'Open in the 3D ruler '+icon('leave')+'</a>'+
   '<div><button id="locate" style="margin-top:9px">'+icon('pin')+'Centre</button> <button id="unpick">Clear</button></div>'+
   '<details><summary>Model coordinates</summary><dl><dt>16 views · row '+(point[0]+1)+'</dt><dd>'+a.map(k=>(k*.001).toFixed(3)).join(' / ')+'</dd><dt>21 views · row '+(point[1]+1)+'</dt><dd>'+b.map(k=>(k*.001).toFixed(3)).join(' / ')+'</dd></dl>'+
   '<p>Shown as X / Y / Z in metres. The stored atlas rounds positions to millimetres. The ruler will show '+gap.toFixed(1)+' mm before display rounding. Nearest surfaces can include furnishings.</p></details>'
 }else{
  content+='<p>Select a dot or use the arrows to inspect a feature. Colour shows the separation between the two 3D positions.</p>'+legend+
    '<p class="sub">Dots stay on the photographic coordinates as you move the divider.</p>'
 }
 p.innerHTML=content
 const step=(d)=>{
  const j=chosen.indexOf(v.pick)
  pick(chosen[j<0?(d<0?chosen.length-1:0):(j+d+chosen.length)%chosen.length],true)
 }
 bind('earlier',()=>step(-1));bind('later',()=>step(1))
 if(point){
  bind('locate',()=>pick(v.pick,true));bind('unpick',()=>pick(null))
  for(const b of p.querySelectorAll('[data-follow]'))b.onclick=()=>choose(b.dataset.follow,v.pick)
 }
 if(was&&id(was))id(was).focus({preventScroll:true})
}
function card(key){
 return '<button data-key="'+key+'" aria-current="'+(key===v.key)+'" aria-label="'+esc(cameraLabel(key))+'" title="'+esc(cameraLabel(key))+'"><img alt="" src="'+cfg.thumbs[key]+'"><span>'+padded(cameraIndex(key))+'</span></button>'
}
function renderExtras(){
 const el=id('extra'),record=cfg.rt[v.key]
 el.innerHTML=''
 if(!record)return
 el.innerHTML='<span>Model layer</span><button data-rt="0" aria-pressed="'+!v.trace+'">Full geometry</button><button data-rt="1" aria-pressed="'+v.trace+'">ThreeRT · '+record.passes+' passes</button>'
 for(const button of el.querySelectorAll('button'))button.onclick=()=>{
   const trace=button.dataset.rt==='1'
   if(v.trace===trace)return
   openCamera({...v,trace})
   el.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
 }
}
function choose(key,follow=null){
 if(!names.includes(key))return
 const same=follow!==null&&inverse[follow]?.includes(key)
 const resetZoom=same?Math.max(3,v.z):1
 const pt=same&&features.photos[key].matches.find(row=>row[0]===follow)
 const [w,h]=cfg.images[key].size
 const next={...base(),key,split:v.split,edges:v.edges,gauge:v.gauge,trace:v.trace&&!!cfg.rt[key],marks:v.marks,
  pick:same?follow:null,z:resetZoom,x:pt?pt[1]/w:.5,y:pt?pt[2]/h:.5}
 openCamera(next)
}
async function plate(name,path,alt){
 // Wait for the new resource's own load event. Some browsers can decode the
 // previous cached source for one turn when replacing a hidden image.
 const shown=id(name)
 if(shown.getAttribute('src')===path&&shown.complete&&shown.naturalWidth>0)return shown
 const img=new Image()
 img.id=name;img.alt=alt;img.draggable=false
 await new Promise((resolve,reject)=>{
   img.onload=resolve;img.onerror=()=>reject(Error('Missing image'))
   img.src=path
 })
 img.onload=img.onerror=null
 try{await img.decode()}catch(e){if(!img.complete||!img.naturalWidth)throw e}
 return img
}
async function openCamera(next){
 if(!features)return
 clearTimeout(saveTime)
 pointers.clear();pinch=null;action=null;delete stage.dataset.drag
 const request=++token
 loaded=false
 if(v.key!==next.key||!next.gauge)aim=null
 camera=features.photos[next.key];v=next
 const k=v.key,num=cameraIndex(k),[w,h]=camera.size
 const [label,words]=descriptions[k]
 const [,title,owner,date,url,license,terms]=camera.photo
 chosen=camera.matches.slice().sort((a,b)=>Math.floor(a[2]/54)-Math.floor(b[2]/54)||a[1]-b[1]).map(a=>a[0])
 id('counter').textContent=padded(num)+' / '+names.length
 id('caption').textContent=label
 id('note').textContent=words
 id('year').textContent='View '+padded(num)+'  /  '+date
 id('credit').innerHTML=external(owner,url)+'<i></i>'+external(license,terms)
 id('before').textContent=v.trace?'ThreeRT':'Model'
 id('after').textContent='Photo · '+date
 id('mount').classList.toggle('portrait',h>w)
 document.title=label+' · Rotunda · Sacred Atlas'
 document.querySelectorAll('#strip [data-key]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.key===k)))
 const thumb=id('strip').querySelector('[aria-current=true]')
 if(thumb){
   const s=id('strip')
   s.scrollLeft=thumb.offsetLeft-s.offsetLeft-(s.clientWidth-thumb.offsetWidth)/2
 }
 plane.hidden=true;canvas.hidden=true
 id('handle').style.visibility='hidden'
 renderPanel()
 renderExtras()
 ensureSurface()
 imageFit()
 banner('Opening '+padded(num)+' / 13…')
 try{
  const images=await Promise.all([
    plate('drawing',src(k+(v.trace?'-rt.webp':'.webp')),label+' · '+(v.trace?'ThreeRT':'full geometry')+' from the registered camera'),
    plate('photo',src(k+'.jpg'),title.replace(/\.jpg$/i,'')+', '+owner+', '+date)
  ])
  if(token!==request)return
  if(images.some(a=>a.naturalWidth!==w||a.naturalHeight!==h))throw Error('Plate dimensions')
  for(const image of images)if(id(image.id)!==image)id(image.id).replaceWith(image)
  loaded=true;plane.hidden=false;canvas.hidden=false
  id('handle').style.visibility=''
  imageFit()
  banner('')
  note(cameraLabel(k)+'. '+owner+' '+date+'.')
 }catch(e){
  if(token!==request)return
  banner('This camera could not be opened. ',true)
 }
}
function modal(name,html){
 id('dialogTitle').textContent=name
 body.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 id('close').focus({preventScroll:true})
}
function gallery(){
 modal('Choose a photograph','<div class="photoNav">'+names.map(key=>'<div>'+card(key)+'<b>'+esc(descriptions[key][0])+'</b></div>').join('')+'</div>')
}
function readGuide(){
 modal('Read the comparison','<div class="guide"><h3>Start at the drum</h3>'+
 '<p>The model is on the left. The photograph is on the right. Move the white handle or the slider below the picture. Press <b>Model</b> or <b>Photo</b> to see one image alone. Reset the split with the circular arrow.</p>'+
 '<p>Use the wheel, pinch or zoom buttons for a closer view. Drag to pan. With the image focused, use +, −, 0 and the arrow keys. The expand button opens a larger comparison. Press Escape to return.</p>'+
 '<h3>Trace the model</h3><p>Turn on <b>Outlines</b> to see the model’s edges in turquoise over either image. They trace changes in depth and surface direction. Fine painted decoration and changes of colour have no line unless the shape also changes.</p>'+
 '<p>Choose <b>Measure</b>, then mark two points. The ruler records the full model’s surfaces, even over the photograph. Use arrow keys and Enter for precise placement. Choose <b>Details</b> for the coordinates, sampling information and CSV. Changing photographs starts a new span.</p>'+
 '<h3>Follow a feature</h3><p>Switch on <b>Shared features</b>. A mark records a place in the photograph, such as a stone edge, a painted star or a lamp. Marks do not move to fit the model. Choose a mark and follow its number to other camera views. The feature arrows step through the same marks without a mouse.</p>'+legend+
 '<p>The colours refer to the distance between two reconstructions of a feature. A point near an edge can have a poor position in depth even if each photograph appears to line up. The nearest model surface may be the wrong object.</p>'+
 '<h3>What is held fixed</h3><p>Both renderings and photographs use the camera estimated by the 21-view group, including radial lens distortion. The model has no adjustment to force a match. Illumination, movable objects and building repairs can differ between years.</p>'+
 '<p>The full model images use the same baked lighting and 16,110,299 triangles as the panorama renderer. A ThreeRT view, where available, uses a smaller selection of surfaces and a separate path tracer. The two renderers can show different fine details.</p>'+
 (cfg.standalone?'<p>Save the standalone evidence atlas as <b>coverage-map.html</b> beside this file for offline ruler links. Links to the 3D tour and external sources require a connection.</p>':'')+
 '<button id="details" class="primary">Explore the measurements '+icon('right')+'</button></div>')
 bind('details',method)
}
function method(){
 const q=features.summary
 const rows=q.regions.map(([label,count,r,c])=>'<tr><th scope="row">'+esc(label)+'</th><td>'+integer(count)+'</td><td>'+dist(r[1])+'</td><td>'+dist(c[1])+'</td></tr>').join('')
 modal('Two views of the evidence','<div class="guide"><div class="eyebrow">Rotunda · 16 and 21 photographs</div>'+
 '<p>Two groups reconstructed the same part of the church from different sets of photographs. They have 13 images in common. A feature must match in <b>at least three</b> shared photographs to appear here.</p>'+
 '<div class="figure"><b>'+integer(q.pairs)+'</b><span>feature pairs · '+integer(q.shared)+' image positions</span></div>'+
 '<p>In each image, we recovered the measured pixel from the stored projection and its residual. We kept mutual nearest neighbours within 0.01 pixel at a width of 1,280 pixels. Repeated observations in a single photograph count once.</p>'+
 '<h3>Positions in the model</h3><p>The median distance between corresponding features is <b>'+dist(q.raw[1])+'</b>. A scale change of '+((q.scale-1)*100).toFixed(2)+'% with a small rotation and translation brings the networks closer. This test leaves the model, displayed observations and ruler unchanged.</p>'+
 '<table><caption>Median 3D difference by height in the 21-view group</caption><thead><tr><th>Height</th><th>Pairs</th><th>Original</th><th>Test fit</th></tr></thead><tbody>'+rows+
 '<tr><th scope="row">All</th><td>'+integer(q.pairs)+'</td><td>'+dist(q.raw[1])+'</td><td>'+dist(q.cv[1])+'</td></tr></tbody></table>'+
 '<p>We split the feature pairs into five groups, fitting a similarity transform on four groups and testing it on the fifth, in turn. The median withheld difference is '+dist(q.cv[1])+', and 95% are within '+dist(q.cv[2])+'. Cameras and many photographs are shared. These tests measure agreement between the groups. An independent survey would be needed to establish accuracy.</p>'+
 '<h3>'+esc(descriptions[v.key][0])+'</h3><p>The two camera centres are '+dist(camera.shift)+' apart. Their orientations differ by '+camera.angle.toFixed(2)+'°. The estimated focal lengths at this scale are '+camera.f.map(k=>k.toFixed(1)).join(' and ')+' pixels.</p>'+
 '<p>Each camera is solved against its own reconstruction. Heights and distances use the tour’s local coordinate frame. A large difference calls for more evidence before changing the building.</p><button id="csv" class="primary">'+icon('download')+'Download the feature pairs</button></div>')
 bind('csv',exportData)
}
function exportData(){
 const header='feature,point_16,point_21,x16_m,y16_m,z16_m,x21_m,y21_m,z21_m,gap_mm,test_fit_gap_mm,nearest_surface16_mm,nearest_surface21_mm,shared_cameras'
 const lines=features.points.map((row,i)=>[i+1,row[0]+1,row[1]+1,...row.slice(2,8).map(v=>(v/1000).toFixed(3)),...row.slice(8),inverse[i].join('|')].join(','))
 const u=URL.createObjectURL(new Blob([[header,...lines,''].join('\r\n')],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a')
 a.href=u;a.download='rotunda-feature-pairs.csv';document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(u),30000)
}
function credits(){
 modal('Sources and licences','<div class="guide"><h3>Photographs</h3><p>Each view uses the archived 1,280-pixel copy. The thumbnails are reduced. Open the photograph title to see its description and history on Wikimedia Commons.</p><ol>'+
 names.map(k=>{const [,title,owner,date,url,license,terms]=cfg.images[k].photo
  return '<li>'+external(title,url)+' · '+esc(owner)+' · '+esc(date)+' · '+external(license,terms)+'</li>'}).join('')+
 '</ol><h3>Model and plates</h3><p>The model and study images derive from the Church of the Holy Sepulchre project. The full acknowledgements list materials, historical publications, datasets and individual creators. Original terms apply.</p><p>'+
 external('Tour credits',id('start').getAttribute('href')+'#credits')+' · '+external('Project files','https://github.com/shmuel310/Holy-Sepulchre')+
 '</p><details><summary>Image, model and software credits</summary><pre id="notices">Opening credits…</pre></details></div>')
 const dest=id('notices')
 getText(cfg.credits).then(text=>dest.textContent=[text,cfg.notices,...Object.values(cfg.licences)].filter(Boolean).join('\n\n')).catch(()=>dest.textContent='Credits unavailable. Open the project files for the full source register.')
}
async function getText(key){
 const packed=cfg.standalone?Uint8Array.from(atob(id('image-'+key).textContent),c=>c.charCodeAt(0)):new Uint8Array(await fetch('rotunda/'+key).then(r=>r.arrayBuffer()))
 const input=new ReadableStream({start(c){c.enqueue(packed);c.close()}})
 return new Response(input.pipeThrough(new DecompressionStream('gzip'))).text()
}
function share(){
 const value=cfg.standalone?code():new URL(code(),location.href).href
 modal('Share this view','<div class="guide"><p>'+(cfg.standalone?'Copy this view code. Paste it below when you open another copy of the Rotunda study.':'The link preserves the photograph, zoom, divider and selected feature.')+'</p><label for="shareText">View '+(cfg.standalone?'code':'link')+'</label><textarea id="shareText" spellcheck="false"></textarea><button id="copy" class="primary">Copy</button> <button id="loadCode">Open view</button><p id="copyNote" role="status"></p></div>')
 const t=id('shareText')
 t.value=value
 bind('copy',async()=>{
  try{await navigator.clipboard.writeText(t.value);id('copyNote').textContent='Copied.'}
  catch{t.select();id('copyNote').textContent='Select Copy in your browser to copy the text.'}
 })
 bind('loadCode',()=>{
   const hash=t.value.trim().split('#').pop()
   if(hash.length>500||!hash.startsWith('view?')||!names.includes(new URLSearchParams(hash.slice(5)).get('camera'))){
     id('copyNote').textContent='Enter a Rotunda view code.';return
   }
   dialog.close();openCamera(decode('#'+hash))
 })
}
const pointers=new Map()
let action=null,pinch=null
function local(e){
 const r=stage.getBoundingClientRect()
 return [e.clientX-r.left,e.clientY-r.top]
}
function nearest(x,y){
 if(!v.marks||!camera)return null
 let score=16*16,result=null
 for(const [i,u,t]of camera.matches){
  const [a,b]=px(u,t),d=(x-a)**2+(y-b)**2
  if(d<score){score=d;result=i}
 }
 return result
}
function two(){
 const [[a,b],[c,d]]=[...pointers.values()]
 return [(a+c)*.5,(b+d)*.5,Math.max(4,Math.hypot(c-a,d-b))]
}
stage.addEventListener('pointerdown',e=>{
 if(!loaded||e.button!==0||pointers.size>=2)return
 stage.setPointerCapture(e.pointerId)
 const [x,y]=local(e)
 pointers.set(e.pointerId,[x,y])
 if(pointers.size===2){pinch=two();action=null;return}
 const wipe=!id('handle').hidden&&(Math.abs(x-frame.cut)<9||Math.hypot(x-frame.cut,y-frame.H/2)<23)
 action={kind:wipe?'wipe':'pan',x,y,a:v.x,b:v.y,drag:false}
 stage.dataset.drag=action.kind
})
stage.addEventListener('pointermove',e=>{
 if(!loaded)return
 const [x,y]=local(e)
 if(!pointers.has(e.pointerId)){
   if(measuring()&&v.ends.length<2){aim=nearestCell(x,y);paint()}
   stage.dataset.near=String(nearest(x,y)!==null)
   return
 }
 pointers.set(e.pointerId,[x,y])
 if(pinch&&pointers.size===2){
  const size=two()
  v.x+=(pinch[0]-size[0])/frame.dx
  v.y+=(pinch[1]-size[1])/frame.dy
  zoom(v.z*size[2]/pinch[2],size[0],size[1])
  pinch=size;return
 }
 if(!action)return
 const {kind,x:a,y:b}=action
 if(!action.drag&&Math.hypot(x-a,y-b)<3)return
 action.drag=true
 if(kind==='wipe')updateSplit((x-frame.start)*100/frame.width)
 else{
  v.x=action.a-(x-a)/frame.dx;v.y=action.b-(y-b)/frame.dy
  imageFit()
 }
})
function finish(e){
 if(!pointers.delete(e.pointerId))return
 if(action&&e.type==='pointerup'&&!action.drag&&measuring())addCell(nearestCell(...local(e)))
 if(action&&e.type==='pointerup'&&!action.drag&&v.marks){
   const matched=nearest(...local(e))
   if(matched!==null)pick(matched)
 }
 pinch=null;action=null;delete stage.dataset.drag
}
for(const e of ['pointerup','lostpointercapture','pointercancel'])stage.addEventListener(e,finish)
stage.addEventListener('wheel',e=>{
 if(!loaded)return
 e.preventDefault()
 zoom(v.z*Math.exp(clamp(-e.deltaY*(e.deltaMode===1?.026:.0019),-.82,.82)),...local(e))
},{passive:false})
stage.addEventListener('dblclick',e=>{if(loaded&&!v.gauge)zoom(v.z>=11?1:v.z*1.78,...local(e))})
stage.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||!frame)return
 if(keyboardSurface(e)){e.preventDefault();return}
 if(e.key==='+'||e.key==='=')zoom(v.z*1.4)
 else if(e.key==='-')zoom(v.z/1.4)
 else if(e.key==='0'||e.key==='Home')reset()
 else if(e.key==='Enter'&&v.marks)pick(nearest(frame.W/2,frame.H/2)??chosen[0],true)
 else if(e.key.startsWith('Arrow')){
   const dx=+(e.key==='ArrowRight')- +(e.key==='ArrowLeft'),dy=+(e.key==='ArrowDown')- +(e.key==='ArrowUp')
   if(e.shiftKey||v.z<=1)updateSplit(v.split+5*(dx-dy))
   else{v.x+=dx*.1/v.z;v.y+=dy*.1/v.z;imageFit()}
 }else return
 e.preventDefault()
})
function expand(){
 const large=document.body.classList.toggle('large')
 id('expand').setAttribute('aria-pressed',String(large))
 const words=large?'Exit enlarged view':'Enlarge the comparison'
 id('expand').setAttribute('aria-label',words);id('expand').title=words
 id('expand').innerHTML=icon(large?'restore':'expand')
 imageFit()
 id('expand').focus({preventScroll:true})
}
function initialise(){
 drawIcons()
 for(const link of document.querySelectorAll('nav a'))link.setAttribute('aria-label',link.textContent.trim())
 id('strip').innerHTML=names.map(card).join('')
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-key]')
  if(!b)return
  if(dialog.open)dialog.close()
  choose(b.dataset.key)
  if(!b.closest('#strip'))id('gallery').focus({preventScroll:true})
 })
 bind('gallery',gallery);bind('guide',readGuide);bind('methods',method);bind('save',share);bind('citations',credits)
 bind('previous',()=>choose(names[(names.indexOf(v.key)+names.length-1)%names.length]))
 bind('next',()=>choose(names[(names.indexOf(v.key)+1)%names.length]))
 bind('close',()=>dialog.close())
 bindSurface()
 bind('marks',()=>{if(v.gauge){v.gauge=false;v.ends=[];surfaceControl()}v.marks=!v.marks;v.pick=null;renderPanel();paint();write()})
 bind('expand',expand);bind('reset',reset)
 bind('plus',()=>loaded&&zoom(v.z*1.5));bind('minus',()=>loaded&&zoom(v.z/1.5))
 bind('modelOnly',()=>updateSplit(100));bind('photoOnly',()=>updateSplit(0));bind('split',()=>updateSplit(50))
 id('wipe').addEventListener('input',e=>updateSplit(+e.target.value))
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&document.body.classList.contains('large')&&!dialog.open)expand()
 })
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const box=dialog.getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
 })
 window.addEventListener('hashchange',()=>openCamera(decode(location.hash)))
 new ResizeObserver(imageFit).observe(stage)
 openCamera(decode(location.hash))
}
loadStudy().then(study=>{features=study;initialise()}).catch(()=>banner('The observation file could not be read. ',true))
