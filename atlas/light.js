// The two renders and the screen-space mask share a camera. Depth here
// is forward distance from the camera, separate from all study statistics.
const lightRows=getJSON('lightdata')
const pairedStudies={
 roofscape:'portico court',tomb:'',courtyard:'portico unction women',
 'saint-helena':'stereo lidar chapel',rotunda:'ring vault eastface dome',
 'saint-james':'james john',edicule:'eastface lowdoor ring vault',
 'cutaway-lengthwise':'lowdoor eastface',intro:'portico court'
}
const lightByStudy={
 portico:'courtyard',eastface:'edicule',lowdoor:'cutaway-lengthwise',
 stereo:'saint-helena',lidar:'saint-helena',chapel:'saint-helena',
 ring:'rotunda',vault:'rotunda',dome:'rotunda',court:'roofscape',
 james:'saint-james',john:'saint-james',unction:'courtyard',women:'courtyard'
}
const lightIds=lightRows.map(x=>x[0])
const lensColours=['#61f4cf','#ffc766','#bda4ff','#ff9ec4']
const lightModes=['off','near','all','depth']
const lightBands=[.05,.10,.25,.50]
const maskStore=new Map()
let lens=null,lensToken=0
async function zplane(id,cam){
 if(maskStore.has(id))return maskStore.get(id)
 const bytesIn=await bytes('z_'+id)
 if(bytesIn.length!==cam.bytes)throw Error('Incomplete surface mask')
 const z=new Uint16Array(await ungzip(bytesIn))
 if(z.length!==720*480)throw Error('Wrong mask size')
 let n=0
 for(let t=0;t<z.length;t++){
  if(t%720)z[t]+=z[t-1]
  if(z[t])n++
 }
 if(n!==cam.hits)throw Error('Invalid surface mask')
 maskStore.set(id,z)
 return z
}
function lensTarget(){
 const target=lightByStudy[chosen()]||station()
 return lightIds.includes(target)?target:lightRows.find(a=>a[4].plate===v.plate)?.[0]||'roofscape'
}
function lensSelect(id,title,options,value){
 return '<label class="lensChoose"><span>'+esc(title)+'</span><select id="'+id+'">'+options.map(([i,label])=>'<option value="'+esc(i)+'"'+(value===i?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>'
}
function lensCode(l){
 if(!l)return ''
 const args=new URLSearchParams()
 for(const [k,val,standard] of [['light',l.id,null],['layer',l.layer,'off'],['set',l.set,'local'],['gate',l.gate,.1],['wipe',l.wipe,50],['mag',l.mag,1],['cx',l.cx,.5],['cy',l.cy,.5]]){
  if(val!==standard)args.set(k,typeof val==='number'?round(val,6):val)
 }
 return args.toString()
}
function lensAddress(){
 if(!lens||!pane.open||!pane.classList.contains('lightbox'))return
 saveAddress()
}
function lensRestore(params){
 const id=params.get('light')
 if(!id)return null
 const o={id,layer:params.get('layer')||'off',set:params.get('set')||'local'}
 if(!lightIds.includes(id)||!lightModes.includes(o.layer)||!['all','local',...studyIds].includes(o.set))return false
 for(const [k,min,max,defaultValue] of [['gate',.05,.5,.1],['wipe',0,100,50],['mag',1,5,1],['cx',0,1,.5],['cy',0,1,.5]]){
  const val=params.has(k)?Number(params.get(k)):defaultValue
  if(!Number.isFinite(val)||val<min||val>max)return false
  o[k]=val
 }
 return lightBands.includes(o.gate)?o:false
}
const lensProps=['light','layer','set','gate','wipe','mag','cx','cy']
function lightStudy(id=lensTarget(),o={}){
 if(!lightIds.includes(id))id='roofscape'
 const index=lightIds.indexOf(id)
 const [key,mood,title,caption,pose]=lightRows[index]
 const local=listKeys(pairedStudies[key])
 const l=lens={id:key,local,index,pose,layer:'off',gate:.1,set:'local',wipe:50,mag:1,cx:.5,cy:.5,...o}
 const rows=lightRows.map(([id,_,s],i)=>[id,num(i+1)+' · '+s])
 const options=[['local','Related studies'],['all','All sixteen studies'],...studyIds.map(k=>[k,theme[k][0]])]
 const tool=(name,i,s)=>'<button class="icon" id="lens'+name+'" title="'+s+'" aria-label="'+s+'">'+icon(i)+'</button>'
 dialog(title,
 '<div class="lensBody"><div class="lensPicture">'+
 '<div class="lensBar">'+tool('Prev','left','Previous camera')+lensSelect('lensView','Camera',rows,key)+tool('Next','right','Next camera')+
 '<span class="lensZoom">'+tool('Minus','minus','Zoom out')+'<button id="lensReset" title="Reset zoom" aria-label="Reset zoom">1×</button>'+tool('Plus','plus','Zoom in')+'</span></div>'+
 '<div id="lightFrame" role="group" tabindex="0" aria-label="Drag to compare light. Zoom to pan. Tap marked points to inspect them. Use arrow keys to move and Home to reset.">'+
 '<div id="lightMedia"><img id="tourLight" alt="'+esc(title)+' in the standard tour" draggable="false"><img id="rtLight" alt="'+esc(title)+' under ThreeRT light" draggable="false">'+
 '<canvas id="lightPlot" width="1440" height="960" aria-hidden="true" hidden></canvas><i id="lightPick" hidden></i></div>'+
 '<div id="lightLine" aria-hidden="true"><span>'+icon('left')+icon('right')+'</span></div>'+
 '<div class="lightBadge" id="lightStart">Tour</div><div class="lightBadge" id="lightEnd">ThreeRT</div>'+
 '<span id="lightBusy" hidden role="status">Projecting points…</span></div>'+
 '<div class="lensWipe"><button class="text" id="tourOnly">Tour</button><input id="lensWipe" type="range" min="0" max="100" value="'+l.wipe+'" step=".1" aria-label="Percentage of tour view"><button class="text" id="rtOnly">ThreeRT</button></div>'+
 '<div class="lensFoot"><span id="lensHint"></span><button class="text" id="splitMid">Equal split</button></div></div>'+
 '<aside class="lensAside" aria-label="Lighting and projected coverage">'+
 '<div class="eyebrow">Camera '+num(index+1)+' of 09 &nbsp;·&nbsp; '+['Daylight','Low sun','Lamplight'][mood]+'</div>'+
 '<p class="lensText">'+esc(caption)+'</p>'+
 '<h3>Study overlay</h3><div class="lensSwitch" role="group" aria-label="Study overlay">'+
 lightModes.map((k,i)=>'<button data-layer="'+k+'">'+['Off','Surface','Through','Depth'][i]+'</button>').join('')+'</div>'+
 '<div id="lensFilters">'+lensSelect('lensSource','Points from',options,l.set)+lensSelect('lensGate','Depth window',lightBands.map(a=>[a,'± '+round(a*100)+' cm']),l.gate)+'</div>'+
 '<div id="lensStat" role="status"></div><div id="lensLegend"></div><div id="lensDetail" aria-live="polite" hidden></div>'+
 '<div class="lensLinks">'+choose('open',pose.plate,'Show drawing','primary')+external('Open tour comparison',liveSite+'#threert-'+key)+'</div>'+
 '<details class="lensNotes"><summary>How to read these views</summary>'+
 '<p>Both renderings use the same position, lens and lighting preset. The tour uses the portable renderer. The second image uses 32 ThreeRT passes with a budget of 400,000 triangles. Reflection detail can vary. Both are stored here at 1,440 × 960.</p>'+
 '<p>Surface shows sample points close to the first modeled surface along the viewing axis. Through shows points in this frame regardless of walls. The depth window controls the first filter only. Both modes use the atlas sample and count overlapping points separately. These controls are independent of Layers and Slice.</p>'+
 '<p>The depth image traces the full model at 720 × 480. Glass, gaps at edges, cut planes and geometry differences can change visibility. Light means near, dark means far. Black means no intersection. The depth step here is '+round(pose.unit*1000)+' mm. This is a rendering aid. It does not measure reconstruction error or establish the extent of a survey.</p>'+
 '<p>Camera at '+esc(xyz(pose.eye))+' · vertical field '+round(pose.fov)+'°.</p>'+
 '<p>'+external('ThreeRT renderer','https://github.com/meshy-dev/ThreeRT')+'</p></details>'+
 '<button class="text" id="lensSave">'+icon('share')+' Save this comparison</button></aside></div>',
 'huge lightbox','Light study · Tour and ThreeRT')
 l.frame=el('lightFrame');l.canvas=el('lightPlot')
 l.ctx=l.canvas.getContext('2d')
 for(const img of [el('tourLight'),el('rtLight')])img.onerror=()=>{
  if(lensHere(l)){el('lightBusy').hidden=false;el('lightBusy').textContent='Image unavailable. Reopen the view to retry.'}
 }
 el('tourLight').src=media('tour-'+key);el('rtLight').src=media('rt-'+key)
 const change=(k,focus)=>{
  const {layer,gate,wipe,set}=l
  lightStudy(k,{layer,gate,wipe,set})
  el(focus).focus({preventScroll:true})
 }
 click('lensPrev',()=>change(lightIds[(index+8)%9],'lensPrev'))
 click('lensNext',()=>change(lightIds[(index+1)%9],'lensNext'))
 el('lensView').onchange=e=>change(e.target.value,'lensView')
 for(const b of all('[data-layer]',pane))b.onclick=()=>{l.layer=b.dataset.layer;drawLens(l)}
 for(const [name,key] of [['lensSource','set'],['lensGate','gate']])el(name).onchange=e=>{l[key]=key==='set'?e.target.value:+e.target.value;drawLens(l)}
 click('tourOnly',()=>wipeLens(l,100));click('rtOnly',()=>wipeLens(l,0))
 click('splitMid',()=>wipeLens(l,50))
 el('lensWipe').oninput=e=>wipeLens(l,+e.target.value)
 click('lensPlus',()=>zoomLens(l,1.5));click('lensMinus',()=>zoomLens(l,1/1.5))
 click('lensReset',()=>{l.mag=1;l.cx=l.cy=.5;arrangeLens(l)})
 click('lensSave',()=>{
  const code=viewCode()
  share();el('address').value=code
  el('address').focus();el('address').select()
 })
 lensControls(l);arrangeLens(l);drawLens(l)
}
function wipeLens(l,n){
 l.wipe=clamp(n,0,100)
 el('lensWipe').value=l.wipe
 const value=round(l.wipe,1)
 el('lensWipe').setAttribute('aria-valuetext',value+' percent tour, '+round(100-value,1)+' percent ThreeRT')
 const local=(l.cx+(l.wipe/100-.5)/l.mag)*100
 el('rtLight').style.clipPath='inset(0 0 0 '+local+'%)'
 el('lightLine').style.left=l.wipe+'%'
 const args=new URLSearchParams()
 if(Math.round(l.wipe)!==50)args.set('split',Math.round(l.wipe))
 if(l.mag>1.0001){
  args.set('zoom',round(l.mag,5));args.set('x',round(l.cx,5));args.set('y',round(l.cy,5))
 }
 $('.lensLinks a').href=liveSite+'#threert-'+l.id+(args.size?'?'+args:'')
 const depth=l.layer==='depth'
 el('lightStart').hidden=depth||l.wipe<16
 el('lightEnd').hidden=depth||l.wipe>80
 el('lightLine').hidden=depth||l.wipe<=.1||l.wipe>=99.9
 lensAddress()
}
function arrangeLens(l){
 const half=.5/l.mag
 l.cx=clamp(l.cx,half,1-half);l.cy=clamp(l.cy,half,1-half)
 Object.assign(el('lightMedia').style,{width:l.mag*100+'%',height:l.mag*100+'%',left:100*(.5-l.cx*l.mag)+'%',top:100*(.5-l.cy*l.mag)+'%'})
 el('lensReset').textContent=round(l.mag,1)+'×'
 el('lensMinus').disabled=l.mag<=1;el('lensPlus').disabled=l.mag>=5
 l.frame.classList.toggle('zoomed',l.mag>1)
 el('lensHint').textContent=l.layer==='depth'?(l.mag>1?'Drag to pan. Tap for depth.':'Tap for depth. Use + to magnify.'):(l.mag>1?'Drag to pan. Use the slider for light.':'Drag the divider or use the slider.')
 wipeLens(l,l.wipe)
}
function zoomLens(l,scale,u=.5,t=.5){
 const z=clamp(scale*l.mag,1,5)
 l.cx+=(u-.5)*(1/l.mag-1/z);l.cy+=(t-.5)*(1/l.mag-1/z)
 l.mag=z;arrangeLens(l)
}
function lensControls(l){
 const f=l.frame,touches=new Map()
 let p=null,moved=false,pull=false
 const xy=e=>{const r=f.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
 const centre=()=>{
  const [a,b]=touches.values()
  return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],(a[1]-b[1])/1.5)]:a
 }
 f.onpointerdown=e=>{
  if(e.button!==0)return
  f.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,xy(e))
  if(touches.size===1){
   p=xy(e);moved=false
   pull=l.layer!=='depth'&&(l.mag===1||Math.abs(l.wipe*.01-p[0])*f.clientWidth<14)
  }else moved=true
 }
 f.onpointermove=e=>{
  if(!touches.has(e.pointerId))return
  const prev=centre()
  touches.set(e.pointerId,xy(e))
  const now=centre()
  if(!moved&&Math.hypot(p[0]-now[0],p[1]-now[1])*f.clientWidth<4)return
  moved=true
  if(prev.length>2&&prev[2]>.01){
   zoomLens(l,now[2]/prev[2],prev[0],prev[1])
   pull=false
  }
  if(pull)wipeLens(l,now[0]*100)
  else if(l.mag>1){
   l.cx-=(now[0]-prev[0])/l.mag;l.cy-=(now[1]-prev[1])/l.mag
   arrangeLens(l)
  }
 }
 function finish(e){
  if(!touches.delete(e.pointerId)||touches.size)return
  if(!moved&&e.type==='pointerup'){
   if(l.layer==='off')wipeLens(l,p[0]*100)
   else inspectLens(l,...p)
  }
  lensAddress()
 }
 for(const k of ['pointerup','pointercancel','lostpointercapture'])f.addEventListener(k,finish)
 f.onwheel=e=>{
  if(e.ctrlKey||e.metaKey)return
  e.preventDefault()
  zoomLens(l,Math.exp(clamp(-e.deltaY*.002*(e.deltaMode?18:1),-.7,.7)),...xy(e))
 }
 f.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
  const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
  if(e.key==='Home')el('lensReset').click()
  else if(['+','='].includes(e.key))zoomLens(l,1.35)
  else if(e.key==='-')zoomLens(l,1/1.35)
  else if(e.key==='Enter')inspectLens(l,.5,.5)
  else if(dx&&(l.mag===1||e.shiftKey)&&l.layer!=='depth')wipeLens(l,l.wipe+dx*5)
  else if(dx||dy){l.cx+=dx*.1/l.mag;l.cy+=dy*.1/l.mag;arrangeLens(l)}
  else return
  e.preventDefault()
 }
}

function projectLens(l,z,keys){
 const data=l.ctx.createImageData(1440,960)
 const paint=new Uint32Array(data.data.buffer)
 const c=l.pose,lim=l.layer==='near'?l.gate:Infinity,threshold=c.onlyShrine?c.crossCut:Infinity
 const [eye,[right,up,forward]]=[c.eye,c.axes]
 const span=new Float32Array(720*480).fill(Infinity),hit=new Int32Array(720*480)
 const counts={},blocks=[],colours=[],centres=[]
 let total=0,drawn=0,filled=0
 const type=keys.length>lensColours.length
 for(const [j,k] of keys.entries()){
  const group=meta[k]
  const block=cache.get(group.blocks[0][0])
  const {x,y,z:zs,origin,n}=block
  const col=type?palette.darkType[block.method==='depth'?0:block.method==='scan'?1:2]:lensColours[j]
  blocks.push(block);colours.push(pack(col))
  const shift=sub(origin,eye)
  let seen=0,shown=0
  for(let i=0;i<n;i++){
   const Z=zs[i]*.001
   if(Z+origin[2]>threshold)continue
   const X=x[i]*.001+shift[0],Y=y[i]*.001+shift[1],S=Z+shift[2]
   const d=X*forward[0]+Y*forward[1]+S*forward[2]
   if(d<=c.near)continue
   const off=c.focus/d
   const u=360+(X*right[0]+Y*right[1]+S*right[2])*off
   if(u<0||u>=720)continue
   const t=240-(X*up[0]+Y*up[1]+S*up[2])*off
   if(t<0||t>=480)continue
   seen++
   const ix=(t|0)*720+(u|0)
   if(lim!==Infinity&&(!z[ix]||Math.abs(z[ix]*c.unit-d)>lim))continue
   shown++
   if(span[ix]<=d)continue
   if(!hit[ix]){centres.push(ix);filled++}
   span[ix]=d;hit[ix]=((j+1)<<20)|(i+1)
  }
  counts[k]=[seen,shown];total+=seen;drawn+=shown
 }
 // A dark rim makes marks legible against both gold and black marble.
 // The pick buffer retains only actual projected centres.
 for(const rim of [true,false]){
  for(const ix of centres){
   const row=Math.floor(ix/720),u=2*(ix%720)+1,t=2*row+1
   const col=rim?0xc9342110:colours[(hit[ix]>>>20)-1]
   for(let dy=-2;dy<=2;dy++){
    if(t+dy<0||t+dy>=960)continue
    for(let dx=-2;dx<=2;dx++){
     if(u+dx<0||u+dx>=1440||dx*dx+dy*dy>(rim?5:1))continue
     paint[(t+dy)*1440+u+dx]=col
    }
   }
  }
 }
 l.ctx.putImageData(data,0,0)
 return {counts,blocks,hit,drawn,total,filled,span,type,keys}
}
function depthLens(l,z){
 const data=l.ctx.createImageData(720,480),p=new Uint32Array(data.data.buffer)
 const ramp=['#0f2437','#27455d','#427879','#92b38d','#e9d89c','#fff5de'].map(parseColor)
 const sorted=Array.from(z).filter(x=>!!x).sort((a,b)=>a-b)
 const at=q=>sorted[Math.floor(q*(sorted.length-1))]*l.pose.unit
 const lo=at(.02),hi=at(.98),range=Math.log(hi/lo)
 const table=new Uint32Array(65536)
 for(let i=1;i<65536;i++){
  const f=clamp((1-Math.log(i*l.pose.unit/lo)/range)*5,0,4.9999999),k=f|0
  const a=ramp[k],b=ramp[k+1],y=f-k
  const r=a[0]+(b[0]-a[0])*y,g=a[1]+(b[1]-a[1])*y,blue=a[2]+(b[2]-a[2])*y
  table[i]=(r&255)|((g&255)<<8)|((blue&255)<<16)|0xff000000
 }
 table[0]=0xff0c0b09
 for(let i=0;i<z.length;i++)p[i]=table[z[i]]
 l.ctx.putImageData(data,0,0)
 return {lo,hi,z}
}
function lensHere(l){return lens===l&&pane.open&&pane.classList.contains('lightbox')&&l.frame.isConnected}
function clearLens(l){
 l.info=null;l.picked=null;l.canvas.hidden=true
 el('lightBusy').hidden=true;el('lightPick').hidden=true
 el('lensDetail').hidden=true;el('lensLegend').replaceChildren()
}
async function drawLens(l){
 const seq=++lensToken
 clearLens(l)
 l.error='';l.ready=false
 const off=l.layer==='off',depth=l.layer==='depth',stat=el('lensStat'),legend=el('lensLegend')
 for(const b of all('[data-layer]',pane))b.setAttribute('aria-pressed',b.dataset.layer===l.layer)
 el('lensFilters').hidden=off||depth
 el('lensGate').parentElement.hidden=l.layer!=='near'
 el('splitMid').hidden=depth
 $('.lensWipe').hidden=depth
 l.frame.classList.toggle('depth',depth)
 arrangeLens(l)
 if(off){
  stat.textContent=l.id==='tomb'?'No study points fall inside this view. The low doorway is behind the camera. Open the section to examine its relief.':'Choose Surface to show study points close to the visible stone, or Depth to inspect the model alone.'
  if(l.id==='tomb'){
   stat.insertAdjacentHTML('beforeend','<button class="text" id="doorSection">See the doorway in section '+icon('right')+'</button>')
   click('doorSection',()=>lightStudy('cutaway-lengthwise',{layer:'near',set:'lowdoor'}))
  }
  l.ready=true;return
 }
 const keys=l.set==='local'?l.local:l.set==='all'?studyIds:[l.set]
 stat.textContent='Loading the camera study…'
 el('lightBusy').hidden=false
 try{
  const z=await zplane(l.id,l.pose)
  if(seq!==lensToken||!lensHere(l))return
  if(!depth)for(const k of keys){
   await unpack(k,meta[k].blocks[0])
   if(seq!==lensToken||!lensHere(l))return
  }
  const width=depth?720:1440
  if(l.canvas.width!==width){l.canvas.width=width;l.canvas.height=width*2/3}
  if(depth){
   l.info=depthLens(l,z)
   stat.innerHTML='<strong>First surface</strong><br>Depth along the viewing axis. Black areas have no hit. Tap a surface to read its depth.'
   legend.innerHTML='<div class="depthKey"><span>≤ '+round(l.info.lo,2)+' m</span><i></i><span>≥ '+round(l.info.hi,2)+' m</span></div>'
  }else{
   l.info=projectLens(l,z,keys)
   const {drawn,total,type,counts}=l.info
   const item=(colour,s,n)=>'<span>'+dotIcon(colour)+esc(s)+(n!==undefined?' <strong>'+fnum(n)+'</strong>':'')+'</span>'
   legend.innerHTML=type?['Photo depth','Chapel cloud','Camera feature'].map((s,i)=>item(palette.darkType[i],s)).join(''):keys.map((k,i)=>item(lensColours[i],theme[k][0],counts[k][1])).join('')
   stat.innerHTML=total?'<strong>'+fnum(drawn)+' of '+fnum(total)+'</strong> sample points in frame '+(l.layer==='near'?'fall within the depth window.':'are shown through walls.')+(drawn?' Tap a mark to inspect.':' Try Through or a wider window.'):l.id==='tomb'?'No study records project into the chamber view. The doorway lies behind the camera.':'No sample points project here. Choose another study or camera.'
  }
  l.canvas.hidden=false
 }catch(e){
  if(seq===lensToken&&lensHere(l)){stat.textContent=e.message;l.error=e.message}
 }finally{
  if(seq===lensToken&&lensHere(l)){el('lightBusy').hidden=true;l.ready=true}
 }
}
function inspectLens(l,x,y){
 if(!l.info)return
 const [u,t]=[(l.cx+(x-.5)/l.mag)*720,(l.cy+(y-.5)/l.mag)*480]
 if(u<0||u>=720||t<0||t>=480)return
 const panel=el('lensDetail'),pin=el('lightPick')
 let i=Math.floor(t)*720+Math.floor(u),html
 l.picked=null;pin.hidden=true
 if(l.layer==='depth'){
  const code=l.info.z[i]
  if(!code){panel.hidden=false;panel.textContent='No modeled surface here.';return}
  const z=code*l.pose.unit,c=l.pose
  const [r,up,f]=c.axes
  const p=add(add(add(c.eye,f,z),r,z*((i%720)+.5-360)/c.focus),up,z*(240-Math.floor(i/720)-.5)/c.focus)
  html='<b>Depth '+z.toFixed(3)+' m</b><br>'+xyz(p)+'<br>Approximate model position at this pixel.'
 }else{
  const {hit,blocks}=l.info
  const radius=clamp(11*720/(l.frame.clientWidth*l.mag),2,32)
  let best=radius*radius,handle=0
  for(let j=Math.max(0,Math.floor(t-radius));j<=Math.min(479,Math.ceil(t+radius));j++)for(let k=Math.max(0,Math.floor(u-radius));k<=Math.min(719,Math.ceil(u+radius));k++){
   const slot=j*720+k
   const d=(k+.5-u)**2+(j+.5-t)**2
   if(hit[slot]&&d<=best){best=d;i=slot;handle=hit[slot]}
  }
  if(!handle){panel.hidden=false;panel.textContent='No study mark here. Tap a coloured point.';return}
  const point=pinfo(blocks[(handle>>>20)-1],(handle&1048575)-1)
  l.picked=point
  const note=point.method==='depth'?'Study depth offset':point.method==='scan'?'Chapel distance':'Nearest face'
  html='<b>'+esc(theme[point.k][0])+'</b><br>'+xyz(point.pos)+'<br>'+(point.d==null?'No study intersection':note+' '+fnum(point.d)+' mm')+
    '<br><button class="text" id="locatedLens">Locate in 3D '+icon('right')+'</button>'
 }
 pin.hidden=false;pin.style.left=(i%720+.5)*100/720+'%';pin.style.top=(Math.floor(i/720)+.5)*100/480+'%'
 panel.innerHTML=html;panel.hidden=false
 if(l.picked)click('locatedLens',()=>{
   const p=l.picked
   openView(theme[p.k][2],'cloud',p.k)
   v.focus=p.pos.slice();v.span=clamp(geo[v.plate].span*.26,1.4,28)
   v.colour='gap';lastClick=p;refresh()
   const [x,y]=[mapUI.clientWidth/2,mapUI.clientHeight/2]
   bubble([x,y],'<div class="mini">'+esc(theme[p.k][0])+'</div><b>Selected in Light study</b><p>'+xyz(p.pos)+'</p>'+choose('row',p.k,'Study details','text'))
 })
}
pane.addEventListener('close',()=>{
 if(pane.open)return
 lens=null;lensToken++;saveAddress()
})
