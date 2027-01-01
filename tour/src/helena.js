import {scanControls} from './scanControls.js'
// Registered scans from Moshe Caine. Model comparisons use the full source sets.
// Uncompressed buffers live only for the lifetime of the open panel.
import {bytes} from './engine.js'
import {icon} from './icons.js'
import {link,references} from './library.js'
import meta from './helena-metrics.json'
import fourth from './helena-fourth.json'

const titles={
 all:['The whole descent','saint-helena','The long stair on the left drops into a chapel under a dome. At the far right a second flight turns down to the grotto. Slide the cut towards the south to bring the nearest wall back.'],
 chapel:['Across the chapel','saint-helena','Follow the line of the floor east from the last step. The dome opens above the middle of the chapel. The altar stands on higher paving at the right.'],
 plan:['Plan at column height','floor-mosaic','North is up. The four circles around the mosaic are the shafts we used to align the two scans. The screen separates the centre from the sanctuary at the right.'],
 stairs:['The upper stair','incised-crosses','There are 28 steps in the revised flight. Look for the two longer treads. The old flight missed both the slope of the lower steps and the level of the landing.'],
 columns:['The northern columns','north-altar','Look for the widening of each capital above the shaft. In the model we used different profiles for the four supports. The carving is still approximate.'],
 dome:['The cupola','helena-dome','The drum rises through the roof to the monastery court. The photographs show the painted dome inside. Few points survive near the top.'],
 flight:['Stair to the grotto','grotto-stair','The lower flight has 22 steps in the reconstruction. Trace the descending line under the vault. The revised model follows the steps recorded in the photographs.'],
 grotto:['Chapel of the Finding','finding-of-the-cross','The passage opens into a hollow in the rock. Only the photographic cloud reaches far into the chamber. The rock surface is simplified.']
}
const keys=Object.keys(titles)
const comma=n=>n.toLocaleString('en-US')
const fmt=n=>Math.round(n)+' mm'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const pair=(key,label,first,last)=>`<div role="group" aria-label="${label}" class="hl-pair">${[first,last].map(([id,name])=>`<button data-hl="${key}" value="${id}">${name}</button>`).join('')}</div>`
const termLink=link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')
const credit=k=>link(references[k][1],references[k][3])
function historyTable(key){
 const stats=(src,title)=>{
  const [n,early,upper,now,tail]=meta[src].metrics[key]
  const [matching,old,high]=fourth[src][key]
  if(n!==matching)return ''
  const row=(name,mid,p95)=>`<tr><th scope="row">${name}</th><td>${mid.toFixed(2)}</td><td>${p95.toFixed(2)}</td></tr>`
  return `<table><caption>${title} · ${comma(n)} points</caption>
   <thead><tr><th scope="col">Model</th><th scope="col">Median</th><th scope="col">95th pct.</th></tr></thead>
   <tbody>${row('Earlier',early,upper)}${row('Version 4',old,high)}${row('Version 5',now,tail)}</tbody></table>`
 }
 return `<h3>${titles[key][0]}</h3><p>Distances in millimetres. All three comparisons use the same points and alignment. The outlines and colours above compare the earlier model with Version 5. The middle row preserves the previous release.</p>
 <div class="hl-history-tables">${stats('stereo','Photographs')}${stats('lidar','iPad LiDAR')}</div>
 <p>Two decimal places help track small changes in the calculations. The original measurements are much less precise. ${meta.lidar.metrics[key][0]<500?'Too few laser points reach this section for a reliable comparison.':key==='flight'?'The iPad captured two overlapping profiles on parts of the lower stair. Compare both scans to see where they diverge.':'The samples differ in coverage, drift and density. Read each column down the page to see how the fit changed.'}</p>`
}
export function helenaPage(){
 return `<div class="modal-scroll hl-body">
 <div class="hl-studio">
  <div class="hl-panel">
   <div class="hl-cycle">
    <button data-hl="cycle" value="-1" aria-label="Previous view">${icon('prev')}</button>
    <label><select aria-label="Chapel view">${keys.map((k,i)=>`<option value="${k}">${i?'Section '+i+' · ':'3D · '}${titles[k][0]}</option>`).join('')}</select>${icon('down')}</label>
    <button data-hl="cycle" value="1" aria-label="Next view">${icon('next')}</button>
   </div>
   <div class="hl-view">
    <canvas tabindex="0" aria-describedby="hl-help"></canvas>
    <span class="hl-message" role="status"></span>
    <div class="hl-top"><span class="hl-status"></span><span class="hl-heat" hidden>0 <i></i> 200+ mm</span></div>
    <div class="hl-tools">
     ${[['plus','Zoom in'],['minus','Zoom out'],['reset','Reset view']].map(([ic,name])=>`<button data-hl="${ic}" title="${name}" aria-label="${name}">${icon(ic)}</button>`).join('')}
    </div>
    <div class="hl-bar"><span></span></div>
    <output class="hl-probe" aria-live="polite" hidden></output>
   </div>
   <div class="hl-ruler">
    <label for="hl-z">South cut</label><input id="hl-z" type="range" min="-7.5" step=".05" max="7.55" value="3.85"><span></span>
   </div>
   <div class="hl-section" hidden><button data-hl="overlay">${icon('layers')} Model outline</button><span></span></div>
   <div class="hl-hint" id="hl-help"></div>
  </div>
  <div class="hl-side">
   ${pair('source','Point source',['stereo','Photographs'],['lidar','iPad LiDAR'])}
   <div class="hl-copy" aria-live="polite"></div>
   <div class="hl-data">
    <div class="hl-label">Distance to the model</div>
    <div class="hl-score"></div>
    <div class="hl-sample"></div>
   </div>
   ${pair('paint','Colour by',['colour','True colour'],['gap','Show gaps'])}
   ${pair('edition','Model to compare',['0','Earlier model'],['1','Revised model'])}
   <button class="hl-load" data-hl="load"></button>
   <div class="study-links"><button class="hl-enter" data-visit="saint-helena">${icon('walk')} Visit in 3D ${icon('next')}</button>
   <button data-go="st-helena">${icon('orbit')} Measure the chapel in 3D ${icon('next')}</button>
   <button data-go="then-and-now">${icon('photo')} St Helena in old photographs ${icon('next')}</button>
   <button data-go="traces">${icon('compare')} Compare both scans ${icon('next')}</button>
   <button data-go="stone-crosses">${icon('layers')} Crosses in stone ${icon('next')}</button>
   <button data-start="below">${icon('play')} Below the church ${icon('next')}</button></div>
  </div>
 </div>
 <details class="hl-notes"><summary>Compare distances across three models</summary>
  <div class="hl-history"></div>
 </details>
 <details class="hl-notes"><summary>How to read the scans and distances</summary>
 <p>We levelled the central paving and aligned four column shafts with the plan. We kept the mobile laser scan at its original scale and enlarged the photographic cloud by about 2.7%. In each model we use the chapel floor as the local zero. Distances show how well the observations fit after this alignment. They cannot certify the building’s dimensions.</p>
 <p>For every recorded point we found the nearest triangle in the chapel model, including furnishings. Half the distances lie at or below the median. The 95th percentile shows how far the larger discrepancies extend. We used these same photographs and scans to refine the model, so the comparison is not an independent test.</p>
 <p>In 3D the figures cover the entire source, even when a wall is cut away. In section they cover the indicated band of points on both sides of the cut. The outline traces a single plane. The figures use all original points, even in preview. Points on screen are rounded to millimetres. The measuring bar is in the plane of the screen.</p>
 <p>Look for gaps in the coverage, objects that moved and overlapping traces. The iPad data show drift, especially along the upper stair. Colours in the distance view run from pale blue through gold to orange at 200 mm and above. Select a point to see its approximate distance to each model.</p>
 <p>Use the arrow keys to rotate in 3D and Shift with an arrow to pan. In section, drag or use arrows to pan. Use + and − to zoom, 0 to reset and Enter to inspect the centre.</p>
 </details>
 <p class="hl-credit">Point clouds by Moshe Caine · ${termLink} · ${credit('photostudy')} and ${credit('helenastudy')}. Aligned, rescaled where noted, colour corrected and compressed for this comparison. ${'<button data-go="sources">Measurements and sources '+icon('arrow')+'</button>'}</p>
 </div>`
}

export async function unpack(part){
 const payload=await bytes('data/plans/'+part.key+'.bin')
 if(payload[0]===31&&payload[1]===139){
  const s=new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(s).arrayBuffer()
 }
 return payload.byteOffset||payload.buffer.byteLength!==payload.length?payload.slice().buffer:payload.buffer
}
async function points(which,density){
 const info=meta[which],raw=await unpack(info[density]),header=new DataView(raw)
 const count=header.getUint32(4,true)
 if(header.getUint32(0,true)!==0x34504843||count!==(density==='preview'?info.sample:info.count-info.sample)||raw.byteLength!==8+12*count)throw Error('Incomplete point file')
 const parts=Array.from({length:6},(_,i)=>new Int16Array(raw,8+i*count*2,count))
 for(const v of parts)for(let i=1;i<count;i++)v[i]+=v[i-1]
 return parts
}
async function sections(){
 const raw=await unpack(meta.cuts)
 let at=0,all={}
 for(const s of meta.sections)all[s.id]=s.counts.map(n=>{
  const lines=new Int16Array(raw,at,n*4)
  at+=n*8
  return lines
 })
 if(raw.byteLength!==at)throw Error('Invalid section file')
 return all
}
// Pixel lookup tables for the two display modes. Alpha is always opaque.
const rgb=(r,g,b)=>0xff000000|(b<<16)|(g<<8)|r
function makeRamp(){
 const stops=[[0,[149,218,231]],[35,[100,205,198]],[80,[255,226,153]],[200,[255,112,64]]]
 const lut=new Uint32Array(201)
 for(let i=1;i<stops.length;i++){
  const [lo,a]=stops[i-1],[hi,b]=stops[i]
  for(let j=lo;j<=hi;j++)lut[j]=rgb(...a.map((v,k)=>v+(b[k]-v)*(j-lo)/(hi-lo)))
 }
 return lut
}
const heat=makeRamp()
const natural=new Uint32Array(65536)
for(let i=0;i<65536;i++){
 const tone=n=>Math.min(255,Math.round(n*292))
 natural[i]=rgb(tone((i>>>11)/31),tone(((i>>>5)&63)/63),tone((i&31)/31))
}

// A small orthographic renderer shares a depth buffer between the preview
// sample and its complement. Empty space stays empty. No triangles inferred.
export function prepareHelena(root,place){
 const $=s=>root.querySelector(s)
 const panel=$('.hl-body'),canvas=$('.hl-view canvas'),ctx=canvas.getContext('2d',{alpha:false})
 const status=$('.hl-status'),notice=$('.hl-message'),probe=$('.hl-probe'),scaleBar=$('.hl-bar')
 const selector=$('.hl-cycle select'),slider=$('#hl-z')
 let key=({ 'eastern-stair':'stairs','incised-crosses':'stairs','floor-mosaic':'plan','helena-dome':'dome',
  'north-altar':'columns','grotto-stair':'flight','finding-of-the-cross':'grotto','three-nails':'grotto'})[place]||'all'
 let source='stereo',edition=1,paint='colour',outline=true,section
 let az,tilt,zoom,dx,dy,dead=false,handle=0,still=0,detail=true
 let base,extra,edges,failed='',pending='',generation=0
 let W,H,screen,depth,hit,image
 let transform
 const queue=()=>{
  if(!dead&&!handle)handle=requestAnimationFrame(draw)
 }
 const active=()=>{
  detail=false
  clearTimeout(still)
  still=setTimeout(()=>{detail=true;queue()},160)
  queue()
 }
 function origin(){
  az=-.33;tilt=.326;dx=dy=0;zoom=1
  slider.value=3.85
  queue()
 }
 function renderPoints(set,offset=0){
  const {sx,sy,ox,oy,t,x0,y0,z0,ca,sa,cb,sb,r}=transform
  const X=set[0],Y=set[1],Z=set[2],C=set[3],D=set[4+edition],n=X.length
  const gap=paint==='gap'
  const use=!!section,plan=section?.axis===1
  const [l,u,b,f]=use?section.box.map(v=>Math.round(v*1000)):[0,0,0,0]
  const low=use?Math.round(1000*(section.at-section.half)):-1e5
  const high=use?Math.round(1000*(section.at+section.half)):+slider.value*1000
  const half=Math.min(6,Math.max(1,Math.round(r*(use?1.14:1.21)*(extra&&detail?.66:1)*zoom**.33)))
  const radius=(half+.25)**2
  const pixels=screen,zbuf=depth,pick=hit
  for(let j=0;j<n;j++){
   const x=X[j],y=Y[j],z=Z[j]
   let px,py,d
   if(use){
    const a=plan?y:z,v=plan?z:y
    if(x<l||x>u||v<b||v>f||a<low||a>high)continue
    px=ox+sx*x;py=oy+sy*v;d=a
   }else{
    if(z>high)continue
    const a=x-x0,h=y-y0,b=z-z0,w=sa*a+ca*b
    px=ox+(ca*a-sa*b)*t
    py=oy-(cb*h-sb*w)*t
    d=sb*h+cb*w
   }
   const ix=Math.round(px),iy=Math.round(py)
   if(ix<half||ix>=W-half||iy<half||iy>=H-half)continue
   const color=gap?heat[Math.min(200,D[j])]:natural[C[j]&65535]
   const center=iy*W+ix,idx=offset+j
   for(let v=-half;v<=half;v++){
    const at=center+v*W
    for(let h=-half;h<=half;h++){
     const dist=h*h+v*v
     if(dist>radius)continue
     const i=at+h,zd=d-dist*1.7
     if(zd>zbuf[i]){
      zbuf[i]=zd;pixels[i]=color;pick[i]=idx
     }
    }
   }
  }
 }
 function lines(){
  if(!edges||!outline||!section)return
  const {sx,sy,ox,oy,r}=transform
  const [l,u,b,f]=section.box
  ctx.save()
  ctx.beginPath()
  ctx.rect(ox+l*1000*sx,oy+b*1000*sy,(u-l)*1000*sx,(f-b)*1000*sy)
  ctx.clip()
  const a=edges[key][edition]
  ctx.beginPath()
  for(let i=0;i<a.length;i+=4){
   ctx.moveTo(ox+sx*a[i],oy+sy*a[i+1])
   ctx.lineTo(ox+sx*a[i+2],oy+sy*a[i+3])
  }
  ctx.lineCap='round'
  ctx.lineWidth=2.45*r
  ctx.strokeStyle='#0f171da1'
  ctx.stroke()
  ctx.lineWidth=1.12*r
  ctx.strokeStyle=edition?'#fbe1a6':'#ccaef7'
  ctx.stroke()
  ctx.restore()
 }
 function draw(){
  handle=0
  if(dead||!canvas.isConnected)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const r=Math.min(1856/Math.max(w,h),Math.max(1.66,devicePixelRatio||1))
  const width=Math.round(w*r),height=Math.round(h*r)
  if(W!==width||H!==height){
   W=canvas.width=width;H=canvas.height=height
   image=ctx.createImageData(W,H);screen=new Uint32Array(image.data.buffer)
   depth=new Float32Array(W*H);hit=new Int32Array(W*H)
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const q=1-((x/W-.50)**2+(y/H-.48)**2)*1.94
    screen[y*W+x]=rgb(19+11*q,23+11*q,26+11*q)
   }
   image.backdrop=screen.slice()
  }
  screen.set(image.backdrop)
  depth.fill(-1e6);hit.fill(-1)
  const sigma=section?.axis===1?1:-1
  const bounds=section?.box
  const x0=section?(bounds[0]+bounds[1])*500:-2150
  const y0=section?(bounds[2]+bounds[3])*500:3690
  const z0=-725
  const t=zoom*Math.min(W*.956/(section?.width||37.9),(H-r*66)/(section?.height||21.15))/1000
  const ox=W*(.5+dx)-(section?t*x0:0),oy=H*(.505+dy)-(section?t*sigma*y0:0)
  transform={sx:t,sy:t*sigma,ox,oy,t,x0,y0,z0,r,ca:Math.cos(az),sa:Math.sin(az),cb:Math.cos(tilt),sb:Math.sin(tilt)}
  if(base)renderPoints(base)
  if(extra&&detail)renderPoints(extra,meta[source].sample)
  ctx.putImageData(image,0,0)
  lines()
  const length=[5000,2000,1000,500,200,100,50,20,10,5,2,1].find(v=>v*t/r<=w*.22)||1
  scaleBar.style.width=length*t/r+'px'
  scaleBar.firstElementChild.textContent=length>=1000?length/1000+' m':length>=10?length/10+' cm':length+' mm'
  status.textContent=(section?(outline?(edition?'Revised':'Earlier')+' · ':'')+(sigma>0?'N ↑':'E →'):'3D')+
    (base?' · '+(extra&&detail?'Full cloud':'Preview'):'')
  canvas.dataset.rendered=base?(extra&&detail?'full':'preview'):'loading'
  canvas.dataset.view=key
  probe.hidden=true
 }
 function inspect(cx,cy){
  if(!base||!hit)return
  const rect=canvas.getBoundingClientRect()
  const x=Math.round(W*(cx-rect.left)/rect.width),y=Math.round(H*(cy-rect.top)/rect.height)
  let index=-1,min=1e6,ix,iy
  const radius=Math.ceil(transform.r*13)
  for(let v=-radius;v<=radius;v++)for(let u=-radius;u<=radius;u++){
   const d=u*u+v*v
   if(x+u<0||x+u>=W||y+v<0||y+v>=H||d>=min||d>radius**2)continue
   const k=hit[(y+v)*W+x+u]
   if(k!==-1){min=d;index=k;ix=x+u;iy=y+v}
  }
  if(index===-1){queue();return}
  const set=index>=meta[source].sample?extra:base
  if(!set)return
  if(set===extra)index-=meta[source].sample
  const old=fmt(set[4][index]),current=fmt(set[5][index])
  probe.innerHTML='<i style="left:'+ix*100/W+'%;top:'+iy*100/H+'%"></i><span>Earlier '+old+' &nbsp;·&nbsp; Revised '+current+'</span>'
  probe.hidden=false
 }
 function setView(k){
  key=k;selector.value=k
  section=meta.sections.find(s=>s.id===k)
  origin()
  sync()
 }
 function sync(){
  const info=meta[source],count=info.metrics[key]
  const [title,visit,note]=titles[key]
  const history=$('.hl-history')
  if(history.dataset.view!==key){
   history.innerHTML=historyTable(key)
   history.dataset.view=key
  }
  const sparse=source==='lidar'&&count[0]<500
  const danger=sparse?'Very few laser points reach this section. Switch to photographs to see it clearly.':source==='lidar'&&key==='stairs'?'Overlapping traces in the laser scan disagree on the slope of the upper flight.':source==='lidar'&&key==='flight'?'Here the iPad recorded two stair profiles. The reconstruction follows the profile seen in the photographs. Use Compare both scans to examine the split.':null
  $('.hl-copy').innerHTML='<h3>'+title+'</h3><p>'+(danger||note)+'</p>'
  $('.hl-enter').dataset.visit=visit
  const card=(label,j)=>`<div class="hl-measure ${j===edition?'hl-chosen':''}">
   <strong>${label}</strong><b>${fmt(count[1+j*2])}</b>
   <span>${fmt(count[2+j*2])}</span></div>`
  $('.hl-score').innerHTML='<div><strong>Model</strong><b>Median</b><span>95th percentile</span></div>'+card('Earlier',0)+card('Revised',1)
  $('.hl-sample').textContent=comma(count[0])+' points · '+(section?'in section':'entire source')
  $('.hl-ruler').hidden=!!section
  $('.hl-section').hidden=!section
  $('.hl-heat').hidden=paint!=='gap'
  const output=$('.hl-ruler span')
  output.textContent=+slider.value>=7.55?'All':Math.abs(+slider.value).toFixed(2)+' m '+(+slider.value>0?'S':+slider.value<0?'N':'')
  slider.setAttribute('aria-valuetext',output.textContent)
  if(section)$('.hl-section span').textContent=fmt(section.half*2000)+' band'
  const overlay=$('[data-hl=overlay]')
  overlay.setAttribute('aria-pressed',outline)
  overlay.classList.toggle('old',edition===0)
  panel.querySelectorAll('.hl-pair button').forEach(btn=>{
   btn.setAttribute('aria-pressed',btn.value===String({source,edition,paint}[btn.dataset.hl]))
  })
  canvas.setAttribute('aria-label',title+' · '+(source==='lidar'?'Laser scan':'Photographic points'))
  $('#hl-help').textContent=(section?'Drag to pan':'Drag to rotate · Shift-drag to pan')+' · Pinch or scroll to zoom · Tap a point for distances'
  const density=$('.hl-load')
  density.disabled=!!pending
  density.textContent=failed?'Retry download':pending?'Loading points…':extra?'Use lighter preview':('Load all '+comma(info.count)+' points · '+(info.rest.bytes/1e6).toFixed(1)+' MB')
  notice.textContent=failed?'Could not load the scan. Use Retry below.':base?'':'Loading the scan…'
  notice.hidden=!notice.textContent
  queue()
 }
 async function load(more=false){
  const id=++generation
  pending=more?'rest':'preview';failed=''
  if(!more)base=extra=null
  sync()
  try{
   const [loaded,lineData]=await Promise.all([points(source,pending),edges||sections()])
   if(dead||id!==generation)return
   if(more)extra=loaded
   else base=loaded
   edges=lineData
  }catch(e){
   if(dead||id!==generation)return
   console.warn('Chapel inspection',e)
   failed=pending
  }
  pending=''
  sync()
 }

 const pan=(x,y)=>{
  dx=clamp(dx+x/canvas.clientWidth,-zoom,zoom)
  dy=clamp(dy+y/canvas.clientHeight,-zoom,zoom)
  active()
 }
 function spin(x,y){
  az-=x*.009
  tilt=clamp(tilt+y*.009,-Math.PI/2,Math.PI/2)
  active()
 }
 function magnify(factor,x,y){
  const bounds=canvas.getBoundingClientRect()
  const next=clamp(zoom*factor,.5,40),f=next/zoom
  dx=clamp(dx*f+(x===undefined?0:(x-bounds.left)/bounds.width-.5)*(1-f),-next,next)
  dy=clamp(dy*f+(y===undefined?0:(y-bounds.top)/bounds.height-.505)*(1-f),-next,next)
  zoom=next
  active()
 }
 scanControls(canvas,{pan,spin,magnify,inspect,reset(){origin();sync()},panFirst:()=>!!section})
 selector.addEventListener('change',()=>setView(selector.value))
 slider.addEventListener('input',()=>{
  active()
  const output=$('.hl-ruler span')
  output.textContent=+slider.value>=7.55?'All':Math.abs(+slider.value).toFixed(2)+' m '+(+slider.value>0?'S':+slider.value<0?'N':'')
  slider.setAttribute('aria-valuetext',output.textContent)
 })
 panel.addEventListener('click',e=>{
  const btn=e.target.closest('[data-hl]')
  if(!btn||btn.disabled)return
  const v=btn.value
  switch(btn.dataset.hl){
   case 'cycle':setView(keys[(keys.indexOf(key)+Number(v)+keys.length)%keys.length]);break
   case 'plus':magnify(1.48);break
   case 'minus':magnify(1/1.48);break
   case 'reset':origin();sync();break
   case 'overlay':outline=!outline;sync();break
   case 'edition':edition=+v;if(section)outline=true;else paint='gap';sync();break
   case 'paint':paint=v;sync();break
   case 'source':if(source!==v){source=v;load()}break
   case 'load':if(extra){extra=null;sync()}else load(!!base);break
  }
 })
 const observer=new ResizeObserver(queue)
 observer.observe(canvas)
 setView(key)
 load()
 return ()=>{
  dead=true;generation++
  observer.disconnect();cancelAnimationFrame(handle);clearTimeout(still)
  canvas.width=canvas.height=0
  base=extra=edges=screen=image=depth=hit=null
 }
}
