const pane=el('pane'),body=document.body
const click=(id,fn)=>el(id).onclick=fn
const dotIcon=c=>'<i class="dot" style="--dot:'+c+'"></i>'
const external=(s,u)=>'<a rel="noopener noreferrer" target="_blank" href="'+safeURL(u)+'">'+esc(s)+' '+icon('leave')+'</a>'
const pressed=(id,t)=>el(id).setAttribute('aria-pressed',!!t)
const num=s=>String(s).padStart(2,'0')
const mm=x=>Number.isFinite(x)?(x*1000).toFixed(1):'—'
const pct=x=>Number.isFinite(x)?(x*100).toFixed(1)+'%':'—'
const stat=(a,b,u='')=>'<div class="stat"><b>'+a+' <small>'+u+'</small></b><span>'+b+'</span></div>'
const button=(attr,title,css='')=>'<button '+attr+' class="'+css+'">'+title+'</button>'
const isPlan=()=>v.mode==='plan'
const choices=()=>isPlan()?planKeys:viewOrder
const chosen=()=>v.active.length===1?v.active[0]:null
const station=()=>v.spot||frameInfo()[2]
const tally=(field='count')=>v.active.reduce((n,k)=>n+meta[k][field],0)
const mapOf=k=>({adam:'main',court:'terrace',chapel:'helena',john:'western',james:'western',ring:'balcony',vault:'balcony',lidar:'helena',stereo:'helena',calvary:'calvary',lowdoor:'edicule',eastface:'edicule'}[k]||'main')
function shelf(open){
 const wasOpen=body.classList.contains('showShelf')
 body.classList.toggle('showShelf',open);el('screen').hidden=!open
 el('shelfOpen').setAttribute('aria-expanded',open)
 el('shelfToggle').setAttribute('aria-expanded',!body.classList.contains('hideShelf')&&!body.classList.contains('full'))
 el('stage').inert=open;$('.mast').inert=open
 if(open)el('shelfClose').focus()
 else if(wasOpen&&window.innerWidth<=910)el('shelfOpen').focus({preventScroll:true})
}
function close(){if(pane.open)pane.close();shelf(false)}
function dialog(title,html,wide='',top='Sacred Atlas · Jerusalem'){
 shelf(false);el('paneTitle').textContent=title;el('paneTop').textContent=top
 pane.className=wide;el('paneBody').innerHTML=html;drawIcons(pane)
 if(!pane.open)pane.showModal()
 el('paneBody').scrollTop=0;el('closePane').focus({preventScroll:true})
}
function openView(key,mode=v.mode,only=''){
 close();v.mode=mode;v.spot=null
 if(isPlan())v.plan=key;else v.plate=key
 v.active=only?[only]:listKeys(frameInfo()[1]);v.study=only
 homeFrame();v.visible=!!v.active.length
 if(!v.active.length&&bgMode())v.mode='model'
 v.cams=false;v.clips=false;v.flat=false;v.colour=only?'gap':'type'
 refresh();window.scrollTo(0,0)
}
function pick(k){openView(theme[k][2],isPlan()?'model':v.mode,k)}
function changeMode(mode){
 if(mode===v.mode)return
 if(mode==='plan'){
  const id=station(), key=chosen()?mapOf(chosen()):planKeys.find(k=>Object.hasOwn(site.loc[k],id))||'main'
  openView(key,'plan',chosen()||'')
  if(site.loc[key][id])showStop(id,true)
 }else if(isPlan()){
  const id=station(),p=chosen()?theme[chosen()][2]:({main:'floor',calvary:'apsides',terrace:'cloister',helena:'helena',grotto:'apse',vartan:'vartan',quarry:'quarry',passage:'eastern',western:'west',balcony:'gallery',edicule:'inside',roofs:'roofscape'})[v.plan]
  openView(p,mode,chosen()||'');v.spot=id;refresh()
 }else{
  if(mode==='cloud'&&!v.active.length)return notice('Select a study to see its points.')
  v.mode=mode;unpin()
  if(bgMode()){v.visible=true;v.yaw=geo[v.plate].azimuth;v.tilt=geo[v.plate].altitude}
  else if(v.focus){v.focus=null;v.span=0;v.zoom=1;v.panX=v.panY=0}
  refresh()
 }
}
function showStop(id,keep){
 if(measuring())endMeasure()
 close();unpin();v.spot=id;v.labels=true
 const a=site.loc[v.plan][id]
 if(!a){v.spot=null;return}
 const p=[a[0],0,a[1]]
 cf=viewFrame()
 let [x,y]=project(p)
 if(!keep||x<8||y<8||x>cf.w-8||y>cf.h-8){
  v.panX+=(cf.w/2-x)/cf.w;v.panY+=(cf.h/2-y)/cf.h;cf=viewFrame()
 }
 const place=places[id]
 bubble(project(p),'<div class="eyebrow">'+esc(place.side)+'</div><b>'+esc(place.title)+'</b><p>'+external('Visit in 3D',liveSite+'#'+id)+'</p>')
 updateBody();saveAddress();paint()
}
function updateShelf(){
 const focused=el('sourceList').contains(document.activeElement)?document.activeElement.dataset:null
 const item=(k)=>'<button class="source '+(v.active.includes(k)?'':'inactive')+'" data-study="'+k+'" aria-current="'+(chosen()===k)+'">'+dotIcon(theme[k][1])+'<span>'+theme[k][0]+'</span><small class="miniCount">'+fnum(meta[k].count)+'</small></button>'
 el('sourceList').innerHTML='<button class="source" data-open="church" aria-current="'+(!isPlan()&&v.plate==='church'&&v.active.length===16)+'">'+icon('cube')+'<span>Whole church</span>'+icon('right')+'</button>'+methods.map((m,i)=>'<div class="groupTitle">'+['Image depth','Chapel scans','Camera features'][i]+'</div>'+studyIds.filter(k=>meta[k].kind===m).map(item).join('')).join('')
 if(focused){const focus=focused.study?'[data-study="'+focused.study+'"]':'[data-open="church"]';$(focus,el('sourceList'))?.focus({preventScroll:true})}
}
function updateBody(){
 const [name,,id,note]=frameInfo(),k=chosen(),t=theme[k],r=meta[k],s=r?.summary
 const total=tally(),n=v.active.length
 const intro=isPlan()?'Choose a numbered marker or open the list of places to find a tour stop. Points from other levels may overlap this plan.':note||theme[v.active[0]]?.[5]||'This figure shows the architectural reconstruction. Choose a study to examine the available observations.'
 const title=v.spot?places[v.spot].title:t?t[4]:isPlan()?'Places on this level':v.plate==='church'?'Where the evidence reaches':'Reading the figure'
 const stats=k?stat(fnum(s.n),'Matched')+stat(mm(s.median),'Median','mm')+stat(mm(s.p95),'95th percentile','mm'):stat(n,'Studies')+stat(fnum(total),'Points')+stat(isPlan()?Object.keys(site.loc[v.plan]).length:geo[v.plate].span,isPlan()?'Tour stops':'Figure width',isPlan()?'':'m')
 const msg=k?t[6]:n?'Study counts include repeated features. The three methods measure different quantities. Use Findings to compare individual studies.':'No dedicated point set is selected here. See the architectural register for historical sources.'
 el('detail').innerHTML='<div class="story"><div><div class="eyebrow">'+(k?method[r.kind][0]:'Field notes')+'</div><h2>'+esc(title)+'</h2><p>'+esc(t?t[5]:intro)+'</p></div><div><div class="stats">'+stats+'</div><p class="note">'+esc(msg)+'</p></div></div>'
 if(['ring','vault'].includes(k)||!isPlan()&&['rotunda','vault'].includes(v.plate)){
  el('detail').querySelector('.story p')?.insertAdjacentHTML('afterend',
   '<div class="related-views"><a class="quick-rotunda" href="rotunda.html" target="_blank" rel="noopener">Compare 13 photographs '+icon('leave')+'</a>'+
   '<a class="quick-drum" href="drum.html#bay=18&amp;split=0.5" target="_blank" rel="noopener">Inspect the twenty arches '+icon('leave')+'</a></div>')
 }
 el('visit').title=places[station()]?.title||name
}
function legend(){
 const isGap=v.colour==='gap',c=cardsColor(bgMode(),isGap)
 const unit=(a,b)=>'<span>'+dotIcon(a)+b+'</span>'
 const has=m=>v.active.some(k=>meta[k].kind===m)
 const options=[has('depth'),has('scan'),has('sparse'),v.active.some(k=>meta[k].manual),v.active.includes('eastface')]
 const items=isGap?bandNames.map((s,j)=>j===4&&!options[4]||!(v.bands&(1<<j))?'':unit(c[j],s)).join(''):v.colour==='source'?v.active.map(k=>unit(tone(k),theme[k][0])).join('')+(options[4]?unit(c[4],'No hit'):''):v.colour==='natural'?'Recorded colours where available · Other points use method colours':keyNames.map((s,j)=>options[j]?unit(c[j],s):'').join('')
 el('legend').innerHTML=v.visible&&v.active.length?items:v.active.length?'Points hidden · Choose Points to show the overlay.':'No dedicated points in this view. Choose Layers to add a study.'
 el('projection').textContent=(isPlan()?'Plan · All heights':bgMode()?'Drag to rotate · Shift for pan':'Points show through walls')+(v.spanY[0]!==-15||v.spanY[1]!==55?' · Y '+v.spanY.join(' to ')+' m':'')+(v.cams?' · Camera positions':'')
}
function refresh(){
 body.dataset.mode=v.mode
 const [name]=frameInfo(),arr=choices()
 el('title').textContent=name;el('caption').textContent=isPlan()?'Level plan · Jerusalem':bgMode()?'Point cloud · Jerusalem':'Church of the Holy Sepulchre'
 el('figNo').textContent=num(arr.indexOf(viewName())+1)+' / '+arr.length
 for(const b of all('[data-tab]'))b.setAttribute('aria-pressed',b.dataset.tab===v.mode)
 pressed('points',v.visible);pressed('cameras',v.cams);pressed('pan',v.dragPan)
 pressed('slice',v.spanY[0]!==-15||v.spanY[1]!==55||v.clips)
 el('viewList').hidden=!isPlan();el('pan').hidden=!bgMode()
 el('cameras').disabled=!v.active.some(k=>meta[k].cameras||meta[k].eye)
 el('points').disabled=bgMode()
 el('announce').textContent=name
 updateShelf();updateBody();legend();updateRuler();paint();pull();saveAddress()
}
