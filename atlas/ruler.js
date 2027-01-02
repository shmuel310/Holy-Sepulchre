const markLabels=getJSON('controlData')
const measure={on:false,points:[],seq:0,loading:null}
const manualAreas={unction:'Stone of Unction',adam:'Chapel of Adam',women:'Station of the Holy Women'}
const examples=[
 ['unction',0,1,'North finials','Compare the two small metal balls along the north side of the setting. The reconstruction places their centres 2.480 m apart. This is the spacing between marks, separate from the length of the marble slab.',2.480],
 ['unction',2,3,'South finials','The two balls along the southern edge give a second estimate of the spacing between finials. Compare it with the northern pair.',2.480],
 ['unction',0,2,'West pair','This shorter span crosses the setting between its western finials. The stone itself extends a different distance.',1.044],
 ['women',1,0,'Shafts at the north','The two northern shafts frame the lamp stand. The model places their axes 1.1574 m apart. The photograph marks describe the visible shaft feet.',1.1574],
 ['women',0,4,'Foot to scroll','Climb from the foot of the northeast shaft to the carved scroll above. The horizontal separation indicates how far the two marks are out of plumb.'],
 ['adam',0,3,'Across the chapel gate','The outer posts span the front of the chapel. The model separates their axes by 2.792 m. The image marks are on their heads.',2.792],
 ['adam',15,1,'Second post','The pavement and head marks are both tied to this post. Compare the height rise with the direct distance.'],
 ['adam',6,8,'Window beside the rock','The two marks follow the left side of the window. They are on the frame and give no depth for the rock behind it.']
]
const blockMap=new Map(studyIds.flatMap(k=>meta[k].blocks.map(row=>[row[0],[k,row]])))
const trackCache=new Map()
const measuring=()=>measure.on
const pointCode=p=>p.name+'.'+p.id
const pointLabel=p=>markLabels[p.k]?.find(([i])=>i===p.id)?.[1]||theme[p.k][0]
const pointTag=p=>p.name+' · row '+(p.id+1)
function validatePoint(code){
 if(!/^[a-z]+[0-9]+\.(0|[1-9][0-9]{0,6})$/.test(code))return false
 const [name,id]=code.split('.')
 return blockMap.has(name)&&Number(id)<blockMap.get(name)[1][1]
}
function readPoint(code){
 if(!validatePoint(code))return null
 const [name,id]=code.split('.')
 return cache.has(name)?pinfo(cache.get(name),+id):null
}
async function loadPoint(code){
 if(!validatePoint(code))throw Error('Invalid study record')
 const [name]=code.split('.')
 await unpack(...blockMap.get(name))
 return readPoint(code)
}
async function tracksFor(k){
 if(meta[k].kind!=='sparse')throw Error('This point set has no camera tracks')
 if(trackCache.has(k))return trackCache.get(k)
 const r=meta[k]
 const [packet,data]=await Promise.all([unpack(k,r.blocks[0]),bytes('t_'+k).then(ungzip)])
 const ids=new Uint8Array(data),start=new Uint32Array(packet.n+1)
 for(let i=0;i<packet.n;i++)start[i+1]=start[i]+(packet.flag[i]&1023)
 if(start[packet.n]!==ids.length||ids.length!==r.distinctRays)throw Error('Incomplete camera index')
 const cameraRows=i=>ids.subarray(start[i],start[i+1])
 trackCache.set(k,cameraRows)
 return cameraRows
}
// The two elevation studies accept the atlas block and row IDs directly.
// Keep the original values, particularly where two points coincide.
function entranceReading(points){
 if(!points.length)return ''
 if(points.every(p=>p.k==='eastface')){
   const query=new URLSearchParams({page:'survey',points:'high',style:'depth',
     pick:points.map(pointCode).join('~')})
   const path=hosted?liveSite:'edicule-entrance.html'
   return '<a id="toEast" target="_blank" rel="noopener" href="'+path+'#east-study?'+query+'">Study the Edicule entrance '+icon('leave')+'</a>'
 }
 if(!points.every(p=>p.k==='portico'))return ''
 const query=new URLSearchParams({page:'stone',pose:'front',finish:'depth',frame:'1',
   pick:points.map(pointCode).join('~')})
 const path=hosted?liveSite:'portals.html'
 return '<a id="toEntrance" target="_blank" rel="noopener" href="'+path+'#portals-study?'+query+'">Inspect the façade '+icon('leave')+'</a>'
}
function pointLinks(p){
 return '<div class="pointLinks">'+btn('pointStart',icon('ruler')+' Measure from here','text')+(p.method==='sparse'?btn('pointRefs','Photos ('+p.support+')','text'):'')+choose('row',p.k,'Study details','text')+entranceReading([p])+'</div>'
}
async function trackList(p){
 if(!p)return
 const k=p.k,s=theme[k][0]
 if(p.method!=='sparse')return sources(k)
 const id=pointCode(p)
 dialog(pointLabel(p),'<p id="trackWait" role="status">Finding camera records…</p>','wide','Camera observations')
 const pending=el('trackWait')
 try{
  const rows=await tracksFor(k)
  if(!pending.isConnected)return
  const ids=Array.from(rows(p.id))
  const list=ids.map(i=>{
   const a=meta[k].cameras[i],ref=meta[k].sources[a[0]]
   const [key,title,who,date,url,lic,terms]=ref
   return '<article class="source-entry">'+dotIcon(theme[k][1])+'<div><b>Camera '+(i+1)+'</b> · <bdi>'+esc(who)+'</bdi> · '+esc(date)+'<br>'+external(title,url)+'<small>'+esc(key)+' · '+external(lic,terms)+'</small></div>'+button('data-locate="'+k+'|'+i+'" aria-label="Show camera '+(i+1)+' on the drawing"',icon('camera'),'icon')+'</article>'
  }).join('')
  dialog(pointLabel(p),'<p class="intro">'+esc(s)+' · '+esc(pointTag(p))+'<br>'+xyz(p.pos)+'</p>'+
    '<p>These '+(ids.length===1?'observations come from one camera. A single view cannot locate a mark in three dimensions without additional assumptions.':ids.length+' cameras recorded this feature. Repeated picks in the same camera count once.')+' Use the camera icon to see where a photograph was taken. Original photographs open online.</p>'+
    '<div class="bar">'+choose('goPoint',id,'Locate point')+choose('row',k,'Study details')+(measuring()?btn('measures','Ruler'):'')+'</div>'+list,'wide','Camera observations · '+ids.length)
 }catch(e){if(pending.isConnected)pending.textContent=e.message}
}
function clearMeasure(){
 measure.on=false;measure.points=[];measure.loading=null;measure.seq++
 el('measuringLine').replaceChildren()
}
function updateRuler(){
 const a=measure.points,active=measuring()
 pressed('ruler',active);body.classList.toggle('measuring',active)
 el('rulerStrip').hidden=!active;el('aim').hidden=!active
 el('undoPoint').disabled=!a.length
 if(!active)return
 let html
 if(measure.loading)html='Finding points…'
 else if(a.length<2)html=(a.length?'Select point B':'Select point A')+' <small>or choose landmarks</small>'
 else{
  const m=spanOf(a)
  html='<b>'+metres(m.length)+'</b><small>Plan '+metres(m.horizontal)+' · Rise '+signedM(m.delta[1])+'</small>'
 }
 el('measureResult').innerHTML=html
 el('measures').setAttribute('aria-label',el('measureResult').textContent+' · Read details or choose landmarks')
}
function endMeasure(){
 close();unpin();clearMeasure();updateRuler();paint();saveAddress()
}
function undoMeasure(){
 if(!measuring())return
 measure.points.pop();measure.seq++;measure.loading=null
 updateRuler();paint();saveAddress()
}
function ensureLayer(){
 if(!v.active.length)v.active=listKeys(frameInfo()[1])
 if(!v.active.length)v.active=[...studyIds]
 v.visible=true;v.cams=false;v.selectedCam=null
}
function startMeasure(p){
 close();unpin();clearMeasure()
 measure.on=true;measure.points=p?[p]:[]
 ensureLayer();refresh()
 mapUI.focus({preventScroll:true})
}
function toggleMeasure(){
 if(measuring())endMeasure()
 else startMeasure()
}
async function restoreMeasure(codes){
 const token=++measure.seq
 measure.on=true;measure.loading=codes;updateRuler()
 try{
  const samples=await Promise.all(codes.map(loadPoint))
  if(token!==measure.seq)return
  measure.loading=null;measure.points=samples
  updateRuler();paint();saveAddress()
 }catch(e){
  if(token!==measure.seq)return
  clearMeasure();updateRuler();paint();notice(e.message)
 }
}
function measureAt(x,y){
 if(measure.loading)return
 if(!v.active.length||!v.visible){notice('Show a study to select a point.');return}
 if(!currentDraw||currentDraw.fast||!whenReady()){notice('The points are still drawing. Select again when they settle.');return}
 const p=findPoint(x,y,11)
 if(!p){notice('Select a coloured point. Zoom in for a closer look.');return}
 addPoint(p)
}
function addPoint(p){
 if(measure.points.length===2){notice('Undo the last endpoint or start a new measurement.');return}
 if(measure.points.length&&Math.hypot(...sub(p.pos,measure.points[0].pos))<1e-7){
  notice('Those positions coincide. Select a second location.');return
 }
 measure.points.push(p);measure.seq++;measure.loading=null
 updateRuler();paint();saveAddress()
 if(measure.points.length===2)el('announce').textContent='Measured '+metres(spanOf(measure.points).length)+'. Open the result for coordinates.'
}
const metres=m=>m.toFixed(3)+' m'
const signedM=m=>(m>.00049?'+':m<-.00049?'−':'')+metres(Math.abs(m))
function spanOf(points){
 const [a,b]=points,delta=sub(b.pos,a.pos)
 const horizontal=Math.hypot(delta[0],delta[2]),length=Math.hypot(...delta)
 return {delta,horizontal,length}
}
function plotRuler(){
 const svg=el('measuringLine')
 if(!measuring()||!measure.points.length){if(svg.childNodes.length)svg.replaceChildren();return}
 const [a,b]=measure.points.map(p=>project(p.pos))
 const d=measure.points.length===2?spanOf(measure.points):null
 const mark=([x,y],name,dy)=>'<g transform="translate('+round(x,2)+' '+round(y,2)+')"><circle r="5.5" class="pinHalo"/><circle r="2.7" class="pinCore"/><g transform="translate(0 '+dy+')"><circle r="11" class="pinBadge"/><text y="4">'+name+'</text></g></g>'
 let drawing=''
 if(b){
  const edge='<path d="M'+a[0]+' '+a[1]+'L'+b[0]+' '+b[1]+'"'
  drawing=edge+' class="measureWhite"/>'+edge+' class="measureInk"/>'
  let t=(a[1]+b[1])*.5,u=(a[0]+b[0])*.5
  if(Math.hypot(a[0]-b[0],a[1]-b[1])>138&&u>48&&u<cf.w-48&&t>17&&t<cf.h-17){
   drawing+='<g transform="translate('+u+' '+t+')"><rect x="-43" y="-13" height="26" width="86" rx="6" class="pinBadge"/><text y="4">'+metres(d.length)+'</text></g>'
  }
 }
 drawing+=mark(a,'A',b&&a[1]>b[1]?20:-20)
 if(b)drawing+=mark(b,'B',a[1]>b[1]?-20:20)
 svg.innerHTML=drawing
}
function centrePoint(p){
 if(!p)return
 close();unpin()
 v.mode='cloud';v.study=p.k;v.plate=theme[p.k][2];v.active=[p.k];v.spot=null;v.colour='gap'
 homeFrame();ensureLayer();v.full=!!cache.get(p.name).large||v.full
 v.focus=[...p.pos];v.span=clamp(geo[v.plate].span*.22,1.15,27)
 v.clips=false;lastClick=p
 refresh()
 bubble([mapUI.clientWidth/2,mapUI.clientHeight/2],'<div class="mini">'+esc(theme[p.k][0])+'</div><b>'+esc(pointLabel(p))+'</b><p>'+xyz(p.pos)+'</p>'+pointLinks(p))
}
function fitLength(){
 close();unpin()
 const a=measure.points
 if(!a.length)return
 const sel=[...new Set(a.map(p=>p.k))]
 v.plate=theme[a[0].k][2]
 v.mode='cloud';v.active=sel;v.study=chosen()||'';v.colour='type';v.spot=null
 homeFrame();ensureLayer();v.clips=false
 v.full=v.full||a.some(p=>cache.get(p.name).large)
 if(a.length===2){
  const s=spanOf(a)
  v.focus=add(a[0].pos,s.delta,.5)
  v.span=clamp(s.length*2.15,1.2,410)
  // Keep both marks on screen even when the default view faces along the measured span.
  if(s.horizontal>s.length*.16)v.yaw=Math.atan2(-s.delta[2],s.delta[0])/rad
  v.tilt=s.horizontal>s.length*.37?22:7
 }else{v.focus=[...a[0].pos];v.span=4}
 refresh();window.scrollTo(0,0)
}

function singleMark(p){return p.method==='sparse'&&p.support<2}
function markCode(k,i){return k+'0.'+markLabels[k][i][0]}
function lengthExample([a,b]){
 if(!a||!b||a.k!==b.k)return null
 const ids=[pointCode(a),pointCode(b)]
 return examples.find(([k,i,j])=>a.k===k&&ids.includes(markCode(k,i))&&ids.includes(markCode(k,j)))
}
function landmarkList(){
 const starting=measure.points.length===1
 let html='<p class="intro">Select a pair below to examine a span in 3D, or choose your own two landmarks. Their coordinates come from marked features in the camera studies. Model values are shown where the same centres are defined in the geometry.</p>'
 if(measuring())html+='<div class="bar">'+btn('measures','Back to ruler')+'</div>'
 html+='<div class="toursOfMarks">'
 for(const [k,title] of Object.entries(manualAreas)){
  html+='<section><h3>'+title+'</h3>'
  for(const [n,row] of examples.entries())if(row[0]===k)html+=choose('example',n,'<span>'+row[3]+'</span>'+icon('right'),'example')
  html+='</section>'
 }
 html+='</div><h3>45 hand-marked positions</h3><p>Three hand marks have only one camera. Their depth depends on the model assumptions. Multi-camera marks may also use symmetry, plan or height constraints. Keep this in mind when using a span.</p>'
 html+='<div class="markHeader">'+(starting?'Choosing endpoint B. The first is '+esc(pointLabel(measure.points[0]))+'.':'Choose the first endpoint.')+'</div>'
 for(const [k,title] of Object.entries(manualAreas)){
  html+='<details class="controlled" '+(starting&&measure.points[0].k===k?'open':'')+'><summary>'+title+' · '+markLabels[k].length+'</summary><div class="manualMarks">'
  for(const [id,s] of markLabels[k]){
   const name=k+'0.'+id
   const point=readPoint(name)
   html+='<button data-mark="'+name+'"'+(starting&&name===pointCode(measure.points[0])?' disabled':'')+'><span>'+esc(s)+'</span><small data-support="'+name+'">'+(point?supportLabel(point):'')+'</small></button>'
  }
  html+='</div></details>'
 }
 html+='<div class="bar">'+btn('ruler',measuring()?'End measurement':'Measure on the map')+'</div>'
 dialog('Measured landmarks',html,'wide','Study guide · Ruler')
 const panel=$('.manualMarks')
 Promise.all(Object.keys(markLabels).map(k=>unpack(k,meta[k].blocks[0]))).then(()=>{
  if(!panel.isConnected)return
  for(const label of all('[data-support]')){
   const p=readPoint(label.dataset.support)
   label.textContent=supportLabel(p)
   label.classList.toggle('single',singleMark(p))
  }
 }).catch(e=>{if(panel.isConnected)panel.textContent=e.message})
}
function supportLabel(p){return p.support===1?'1 camera · weak depth':fnum(p.support)+' cameras'}
async function useMark(code,button){
 const seq=++measure.seq
 try{
  const p=await loadPoint(code)
  if(seq!==measure.seq||!button.isConnected||!pane.open)return
  if(!measuring()||measure.points.length===2){measure.on=true;measure.points=[]}
  addPoint(p)
  if(measure.points.length<2)landmarkList()
  else fitLength()
 }catch(e){if(button.isConnected)button.textContent=e.message}
}
async function showExample(n){
 const [k,i,j]=examples[n]
 const token=++measure.seq
 try{
  const [a,b]=await Promise.all([i,j].map(index=>loadPoint(markCode(k,index))))
  if(token!==measure.seq||!pane.open)return
  if(!a.manual||!b.manual||singleMark(a)||singleMark(b))throw Error('The required two-camera marks are missing.')
  measure.on=true;measure.loading=null;measure.points=[a,b];fitLength()
 }catch(e){if(token===measure.seq)dialog('Unable to open the example',esc(e.message))}
}
function measureCard(p,i){
 const code=pointCode(p),s=theme[p.k][0],manual=p.manual?' · Hand mark':''
 return '<article class="endCard"><div class="eyebrow">'+(i?'B':'A')+' · '+esc(s)+manual+'</div>'+
  '<b>'+esc(p.manual?pointLabel(p):pointTag(p))+'</b>'+
  '<p>'+xyz(p.pos)+'</p><div class="bar">'+choose('goPoint',code,'Locate','text')+
  (p.method==='sparse'?choose('observed',code,supportLabel(p),'text'):choose('source',p.k,'Sources','text'))+'</div></article>'
}
function measurePanel(){
 if(!measuring())return landmarkList()
 const points=measure.points
 let html=''
 const ex=lengthExample(points)
 if(points.length===2){
  const {length,horizontal,delta}=spanOf(points)
  html='<div class="stats spans">'+stat(metres(length),'Direct 3D')+stat(metres(horizontal),'Horizontal')+stat(signedM(delta[1]),'Vertical change')+'</div>'
  html+='<p class="note">From A to B &nbsp;·&nbsp; ΔX '+signedM(delta[0])+' &nbsp;·&nbsp; ΔZ '+signedM(delta[2])+'</p>'
  if(ex){
   html+='<h3>'+esc(manualAreas[ex[0]])+'</h3><p>'+esc(ex[4])+'</p>'
   if(ex[5]){
    const diff=Math.round((length-ex[5])*1000)
    html+='<p>The straight span differs from the model spacing by '+(diff>0?'+':'')+diff+' mm. The camera marks informed the reconstruction, so this comparison is not independent.</p>'
   }
  }
  html+='<div class="bar">'+btn('fitLength','Frame in 3D','primary')+btn('exchange','Swap A and B')+btn('measureReport',icon('download')+' Export CSV')+'</div>'
 }else{
  html+='<p class="intro">'+(points.length?'Choose the second point on the map.':'Tap a coloured mark on the figure. The ruler selects a 3D record within 11 screen pixels.')+' Zoom or turn the cloud to separate overlapping marks.</p>'
 }
 if(points.length)html+='<div class="endCards">'+points.map(measureCard).join('')+'</div>'
 const portal=entranceReading(points)
 if(portal){
   const page=points[0].k==='eastface'?'edicule-entrance.html':'portals.html'
   html+='<p>'+portal+(hosted?'':'<br><small>Keep '+page+' beside the atlas for this optional link.</small>')+'</p>'
 }
 const chapelOnly=points.length&&points.every(p=>p.k==='lidar'||p.k==='stereo')
 if(chapelOnly)html+='<p><a id="toHelena" target="_blank" rel="noopener" hidden></a>'+
   (hosted?'':'<br><small>Keep st-helena.html beside the atlas for this optional link.</small>')+'</p>'
 let warn=points.some(singleMark)?'An endpoint has a single camera. Its depth relies on constraints. ':''
 if(points[1]&&points[0].k!==points[1].k)warn+='This span crosses two study alignments. '
 html+='<p>'+warn+'Measurements use rounded points in the local church frame. Plotting through walls can select a different surface. The straight span is neither a walking distance nor a certified site dimension.</p>'+
 '<div class="bar">'+btn('landmarks','Choose landmarks')+btn('clearLength','New measurement')+btn('endRuler','End measurement')+'</div>'
 dialog(ex?ex[3]:points.length===2?'Point to point':'3D ruler',html,'wide','Measurement · Metres')
 if(chapelOnly)chapelReading(el('toHelena'),[...points])
}
function measureCSV(){
 const pts=measure.points
 if(pts.length!==2)return
 const {delta,length,horizontal}=spanOf(pts),ex=lengthExample(pts)
 const line=['record_A','piece_A','x_A_m','y_A_m','z_A_m','cameras_A','record_B','piece_B','x_B_m','y_B_m','z_B_m','cameras_B','dx_m','dy_m','dz_m','horizontal_m','direct_m','model_spacing_m','limitations','atlas_code']
 const cells=pts.flatMap(p=>[pointCode(p),pointLabel(p),...p.pos.map(m=>m.toFixed(3)),p.method==='sparse'?p.support:''])
 cells.push(...[...delta,horizontal,length].map(x=>x.toFixed(3)),ex?.[5]||'','Rounded registered points, reconstruction only. Plate scale and single-camera marks are constrained. Record keys use zero-based indices in named packets.',viewCode())
 const row=a=>a.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')
 download('church-span.csv','\ufeff'+row(line)+'\r\n'+row(cells)+'\r\n','text/csv;charset=utf-8')
}
