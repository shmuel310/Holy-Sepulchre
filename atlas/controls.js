const check=(id,text,on,attr='')=>'<label class="option tight"><input type="checkbox" '+attr+' id="'+id+'" '+(on?'checked':'')+'><span>'+text+'</span></label>'
const rangeInput=(k,title,lo,hi,step,value,unit='')=>'<label class="range"><span class="line">'+title+'<output id="o-'+k+'">'+value+unit+'</output></span><input data-unit="'+unit+'" type="range" id="'+k+'" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+value+'"></label>'
const selectBox=(key,title,list,value)=>'<label class="option line">'+title+'<select id="'+key+'">'+Object.entries(list).map(([id,label])=>'<option value="'+id+'" '+(id===value?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'
function settings(){
 dialog('Layers',selectBox('scheme','Colour',{type:'Method',source:'Study',gap:'Distance',natural:'Source colours'},v.colour)+
 check('resolution','All points · up to 7,064,568',v.full)+'<p class="note">The quick view keeps every sparse point and missed ray. Full detail uses more memory. Moving the figure temporarily reduces the sample.</p>'+
 (bgMode()?btn('fit','Fit all selected points'):check('wash','Fade the architecture',v.flat)+rangeInput('opacity','Point opacity',10,100,5,Math.round(v.alpha*100),'%'))+
 rangeInput('radius','Point size',.5,3,.1,v.weight,'×')+
 (isPlan()?check('numbers','Show tour stops',v.labels):'')+
 '<h3>Studies</h3><div class="bar">'+btn('all','All')+btn('defaults','Figure defaults')+btn('none','None')+'</div><div class="two">'+studyIds.map((k,i)=>check('set-'+k,dotIcon(theme[k][1])+' '+theme[k][0],v.active.includes(k),'data-set="'+k+'"')).join('')+'</div>'+
 '<h3>Distance bands</h3><p class="note">Display thresholds use rounded distances. Choose Distance to see the bands in colour.</p><div class="two">'+bandNames.map((name,i)=>check('band-'+i,dotIcon(palette.gap[i])+' '+name,v.bands&(1<<i),'data-band="'+i+'"')).join('')+'</div>'+
 '<h3>Feature selection</h3>'+selectBox('category','Show',{all:'All records',auto:'Exclude manual',manual:'Manual only',kept:'Door · used',rejected:'Door · excluded'},v.category)+rangeInput('mincams','Minimum cameras per sparse point',0,12,1,v.cameraMin)+controlsFooter())
}
function slice(){
 dialog('Height slice','<p>Limit the point cloud to a range of heights in metres relative to the church floor. The drawing stays fixed. Study statistics still use all records.</p>'+rangeInput('low','From',-15,55,.01,v.spanY[0],' m')+rangeInput('high','To',-15,55,.01,v.spanY[1],' m')+
 '<div class="bar">'+[['-15,-.1','Below ground'],['-.1,4.5','Main floor'],['4.5,9','Calvary'],['9,15','Galleries'],['15,55','Domes'],['-15,55','All heights']].map(([r,s])=>choose('height',r,s)).join('')+'</div>'+
 (!isPlan()?check('cutaway','Apply this figure’s upper cut where available',v.clips):'')+
 '<div class="sticky-buttons">'+btn('close','Done','primary')+'</div>')
}
function share(){
 dialog('Save this view','<p>Keep this view code with the offline atlas. To reopen it on another device, open this panel there, paste the code and choose Restore. The code saves the framing, selected sources and filters.</p><textarea id="address" aria-label="Saved view" spellcheck="false">'+esc(viewCode())+'</textarea><div class="bar">'+btn('copy','Copy code')+btn('restore','Restore','primary')+btn('print','Print figure')+'</div><p id="copyState" role="status"></p>')
}
function more(){
 dialog('Explore the atlas','<div class="slots">'+btn('light',icon('sun')+' Light study')+btn('landmarks',icon('ruler')+' Measured landmarks')+btn('ruler',icon('ruler')+(measuring()?' End measurement':' Measure points'))+btn('settings',icon('sliders')+' Layers')+btn('slice',icon('cut')+' Slice')+btn('guide',icon('book')+' How to read')+btn('views',icon('grid')+' Figures')+btn('references',icon('book')+' Architectural register')+btn('citations',icon('sources')+' Study sources')+btn('license',icon('layers')+' Full credits')+btn('report',icon('chart')+' Findings')+btn('csv',icon('download')+' Save tables')+btn('share',icon('link')+' Save view')+btn('print',icon('print')+' Print figure')+external('Visit the church in 3D',liveSite)+'</div>')
}
function reportPointOptions(){
 if(!v.active.length&&bgMode())v.mode='model'
 if(!v.active.some(k=>meta[k].cameras||meta[k].eye))v.cams=false
 v.visible=!!v.active.length;v.selectedCam=null;v.study=chosen()||''
 unpin();refresh()
}
function setActive(a){
 v.active=[...a]
 for(const item of all('[data-set]'))item.checked=v.active.includes(item.dataset.set)
 reportPointOptions()
}
function altitude(a){
 v.spanY=a
 for(const [i,key] of ['low','high'].entries()){
  el(key).value=a[i];el('o-'+key).value=a[i]+' m'
 }
 refresh()
}
el('paneBody').oninput=e=>{
 if(e.target.closest('.lensBody'))return
 const b=e.target,key=b.id,x=+b.value
 if(b.type==='search'){
  const word=b.value.trim().toLocaleLowerCase()
  for(const entry of all('#registry article,.source-entry'))entry.hidden=!entry.textContent.toLocaleLowerCase().includes(word)
  return
 }
 if(key==='address')return
 if(b.type==='range')el('o-'+key).value=x+b.dataset.unit
 if(key==='high')return altitude([Math.min(v.spanY[0],x),x])
 if(key==='low')return altitude([x,Math.max(v.spanY[1],x)])
 if(b.dataset.set)return setActive(all('[data-set]:checked').map(n=>n.dataset.set))
 if(b.dataset.band!=null)v.bands=all('[data-band]:checked').reduce((s,n)=>s|(1<<+n.dataset.band),0)
 else if(key==='scheme')v.colour=b.value
 else if(key==='opacity')v.alpha=x/100
 else if(key==='radius')v.weight=x
 else if(key==='wash')v.flat=b.checked
 else if(key==='resolution')v.full=b.checked
 else if(key==='cutaway')v.clips=b.checked
 else if(key==='numbers')v.labels=b.checked
 else if(key==='mincams')v.cameraMin=x
 else if(key==='category'){
  v.category=b.value
  if(['kept','rejected'].includes(b.value)&&!v.active.includes('lowdoor')){
   const cat=b.value;pick('lowdoor');v.category=cat
  }else if(b.value==='manual'&&!v.active.some(k=>meta[k].manual)){
   pick('adam');v.category='manual'
  }
 }else return
 unpin();refresh()
}
function locate(k,i){
 if(measuring())endMeasure()
 close();openView(theme[k][2],'model',k)
 const camera=meta[k].cameras?.[i]||meta[k].eye
 v.cams=true;v.selectedCam=[k,i]
 cf=viewFrame()
 const p=camera.slice(1,4),[x,y]=project(p)
 v.panX=(cf.w*.5-x)/cf.w;v.panY=(cf.h*.5-y)/cf.h
 refresh()
 requestAnimationFrame(()=>probe(cf.w*.5,cf.h*.5))
}
function fullView(){
 const on=body.classList.toggle('full')
 shelf(false)
 pressed('expand',on);el('expand').innerHTML=icon(on?'restore':'expand')
 el('expand').setAttribute('aria-label',on?'Exit expanded view':'Expand figure')
 el('expand').title=el('expand').getAttribute('aria-label')
 if(on)window.scrollTo(0,0)
 paint()
}
const actions={
 landmarks:landmarkList,measures:measurePanel,rulerNext:measurePanel,ruler:toggleMeasure,undoPoint:undoMeasure,endRuler:endMeasure,
 pointStart:()=>lastClick&&startMeasure(lastClick),pointRefs:()=>lastClick&&trackList(lastClick),
 measureReport:measureCSV,clearLength:()=>startMeasure(),exchange:()=>{measure.points.reverse();updateRuler();paint();saveAddress();measurePanel()},
 fitLength:fitLength,

 light:()=>lightStudy(),guide,report:findings,more,views:picker,settings,slice,share,visit,license,csv,close,
 print:()=>{if(!['Findings','Credits and licences','Architectural register'].includes(el('paneTitle').textContent)&&!$('.tableWrap',pane))close();window.print()},
 credits:()=>download('sacred-atlas-credits.txt',getJSON('credits'),'text/plain'),
 references:register,citations:()=>sources(null),count:settings,
 read:()=>chosen()?study(chosen()):register(),viewList:placesList,
 clear:()=>{v.bands=31;v.cameraMin=0;v.category='all';v.spanY=[-15,55];v.clips=false;v.weight=1;v.alpha=.77;refresh();settings()},
 all:()=>setActive(studyIds),none:()=>setActive([]),defaults:()=>setActive(listKeys(frameInfo()[1])),
 fit:()=>{close();fitCloud()},copy:async()=>{
  const t=el('address'),status=el('copyState');t.select()
  try{await navigator.clipboard.writeText(t.value);status.textContent='Copied.'}catch{status.textContent='Select Copy from your device menu.'}
 },
 restore:()=>{if(readAddress(el('address').value)){restoreAtlas()}else el('copyState').textContent='Invalid saved view. Check the complete code.'}
}
for(const [id,fn] of Object.entries(actions))if(el(id))click(id,()=>fn())
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.do&&Object.hasOwn(actions,d.do))return actions[d.do]()
 if(d.example)return showExample(+d.example)
 if(d.mark)return useMark(d.mark,b)
 if(d.observed)return trackList(readPoint(d.observed))
 if(d.goPoint)return centrePoint(readPoint(d.goPoint))
 if(d.study)return pick(d.study)
 if(d.open)return openView(d.open,'model')
 if(d.tab)return changeMode(d.tab)
 if(d.figure)return openView(d.figure)
 if(d.row)return study(d.row)
 if(d.source)return sources(d.source)
 if(d.stop)return showStop(d.stop,false)
 if(d.orbit)return openView(theme[d.orbit][2],'cloud',d.orbit)
 if(d.height)return altitude(d.height.split(',').map(Number))
 if(d.locate||d.cam){
  if(d.cam&&v.selectedCam){v.selectedCam=null;unpin();refresh();return}
  const [k,i]=(d.locate||d.cam).split('|');locate(k,+i)
 }
})
click('closePane',close);click('shelfOpen',()=>shelf(true));click('shelfClose',close);click('screen',close)
click('shelfToggle',()=>{
 if(body.classList.contains('full')){fullView();body.classList.remove('hideShelf')}
 else body.classList.toggle('hideShelf')
 shelf(false)
})
click('home',()=>{clearMeasure();v=initial();unpin();refresh();window.scrollTo(0,0)})
click('points',()=>{if(!v.active.length)return settings();v.visible=!v.visible;unpin();refresh()})
click('cameras',()=>{if(measuring())endMeasure();v.cams=!v.cams;v.selectedCam=null;unpin();refresh()})
click('pan',()=>{v.dragPan=!v.dragPan;refresh()})
click('expand',fullView);click('unpin',unpin);click('plus',()=>magnify(1.4));click('minus',()=>magnify(1/1.4));click('reset',resetView)
for(const [key,dir] of [['prev',-1],['next',1]])click(key,()=>{const a=choices();openView(a[(a.indexOf(viewName())+dir+a.length)%a.length])})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||pane.open)return
 if(body.classList.contains('showShelf'))shelf(false)
 else if(!el('probe').hidden)unpin()
 else if(measuring())endMeasure()
 else if(body.classList.contains('full'))fullView()
})
pane.onclick=e=>{if(e.target===pane){const r=pane.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
window.matchMedia('(max-width:910px)').addEventListener('change',()=>shelf(false))
