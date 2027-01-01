const btn=(action,text,cls='')=>button('data-do="'+action+'"',text,cls)
const choose=(attr,key,s,cls='')=>button('data-'+attr+'="'+esc(key)+'"',s,cls)
const printButton=()=>btn('print',icon('print')+' Print')
const noteBlock=s=>'<div class="callout">'+s+'</div>'
const controlsFooter=()=>'<div class="sticky-buttons">'+btn('clear','Reset filters')+btn('close','Done','primary')+'</div>'
function picker(){
 const plan=isPlan()
 const card=k=>{
  const a=choices(),label=(plan?planNames:frames)[k][0]
  return button('data-figure="'+k+'" aria-current="'+(k===viewName())+'"','<img loading="lazy" alt="" src="'+media('thumb-'+(plan?'plan-':'')+k)+'"><span><b>'+num(a.indexOf(k)+1)+'</b>'+esc(label)+'</span>')
 }
 dialog(plan?'Twelve level plans':'Architectural figures',(plan?[['Floor plans',planKeys.join(' ')]]:groups).map(([title,keys])=>'<h3>'+title+'</h3><div class="picker">'+keys.split(' ').map(card).join('')+'</div>').join(''),'wide')
}
function placesList(){
 dialog(planNames[v.plan][0],'<p class="intro">Choose a stop to centre its marker. The visit link opens the corresponding camera in the public 3D tour.</p><div class="slots" id="places">'+Object.keys(site.loc[v.plan]).map((id,i)=>button('data-stop="'+id+'" aria-current="'+(id===v.spot)+'"','<b>'+(i+1)+'</b><span>'+esc(places[id].title)+'<small>'+esc(places[id].side)+'</small></span>')).join('')+'</div>','wide','Plan · Tour stops')
}
function visit(){
 const id=station(),s=places[id]
 const links=site.routes.filter(r=>r.stops.includes(id)).map(r=>external(r.title,liveSite+'#'+id+'?tour='+r.id)).join('')
 dialog(s.title,'<p class="intro">The interactive tour opens in a new tab.'+(hosted?'':' Internet access is required for the public site.')+'</p><div class="slots">'+external('Open this viewpoint',liveSite+'#'+id)+links+external('Browse all eleven tours',liveSite+'#tours')+'</div><h3>Nearby</h3><div class="slots">'+(s.nearby||[]).filter(t=>places[t]).map(t=>external(places[t].title,liveSite+'#'+t)).join('')+'</div>','',s.side)
}
function table(rows){
 const cells=r=>[fnum(r.n),mm(r.median),mm(r.p95),mm(r.rms),mm(r.maximum),pct(r.within10),pct(r.within100)].map(t=>'<td>'+t+'</td>').join('')
 return '<div class="tableWrap" tabindex="0"><table><thead><tr>'+['Study or area','Matched','Median','95th %','RMS','Max','≤10 mm','≤100 mm'].map(a=>'<th scope="col">'+a+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([a,r,k])=>'<tr><th scope="row">'+(k?choose('row',k,esc(a),'text'):esc(a))+'</th>'+cells(r)+'</tr>').join('')+'</tbody></table></div>'
}
const caution='These are local comparisons with the reconstruction. The inputs overlap and helped shape the model. No independent control survey establishes a tolerance for the whole church.'
const explanation='All distances are in millimetres. Half the matched records fall at or below the median. The 95th percentile includes 95 in 100. RMS gives more weight to large differences. The percentages use matched records only.'
function rotundaStudy(){
 return '<h3>Inside the Rotunda</h3><p>Follow 1,986 features across 13 shared photographs. Each pair links back to the 3D ruler. The two reconstructions put the same feature a median of 513 mm apart. This is separate from their distances to the model.</p><p><a class="rotunda-link" href="rotunda.html" rel="noopener" target="_blank">Compare the photographs '+icon('leave')+'</a>'+(hosted?'':' · Keep rotunda.html beside this file.')+'</p>'
}
function findings(){
 let html='<p class="intro">7,064,568 records · 7,064,314 matched · 254 missed rays. Choose a study for its source notes and individual areas.</p><p>'+explanation+' Tables always use the full records, independent of the points visible on screen.</p><div class="bar">'+btn('csv',icon('download')+' Download tables')+printButton()+'</div>'
 for(const m of methods){
  const a=studyIds.filter(k=>meta[k].kind===m)
  html+='<h3>'+method[m][0]+'</h3><p>'+method[m][1]+'</p>'+table(a.map(k=>[theme[k][0],meta[k].summary,k]))
 }
 html+=noteBlock(caution)+'<h3>Where the records disagree</h3><p>The two Rotunda groups share 13 photographs. Correcting a duplicate 79 cm shift in the 16-view alignment changed its median from 339.8 to 366.6 mm. The 21-view median is 149.7 mm. Keep both results provisional. At St Helena the tablet scan contains two traces of the lower flight and no points in the dome window.</p><p>The full set includes repeated positions and outliers. Eleven sparse studies contain 164,464 positions, including 45 hand marks. A second calculation checked every saved triangle and 319 additional searches checked the whole mesh. These calculations check the software only.</p>'
 html+=rotundaStudy()
 dialog('Findings',html,'wide','All sixteen studies')
}
function study(k){
 const a=meta[k],t=theme[k],s=a.summary
 const sparse=a.kind==='sparse'
 let html='<p class="intro">'+t[5]+'</p><div class="bar">'+choose('study',k,'Show on model','primary')+choose('orbit',k,'Orbit points')+choose('source',k,'Sources')+printButton()+'</div>'
 if(k==='ring'||k==='vault')html+=rotundaStudy()
 html+='<h3>'+method[a.kind][0]+'</h3><p>'+method[a.kind][1]+'</p><p>'+t[6]+'</p>'
 if(sparse){
  html+='<p>'+fnum(a.count)+' positions · '+fnum(a.distinct)+' distinct coordinates · '+a.frames[0]+' cameras · '+a.manual+' hand marks.</p><p>'+fnum(a.rays)+' feature observations yield '+fnum(a.distinctRays)+' distinct camera and point pairs. '+fnum(a.supports[2])+' positions appear in at least four cameras. The median '+(['john','james'].includes(k)?'of per-point mean image errors':'image residual')+' is '+round(a.pixels,3)+' pixels in the working images. Image agreement alone cannot establish scale.</p>'
  if(['john','james'].includes(k))html+='<p>'+a.flagged+' positions fall outside the local room box. They are retained in the comparison.</p>'
 }else if(s.missed)html+='<p>'+fnum(s.missed)+' rays had no intersection. The table excludes them from distance statistics.</p>'
 html+='<h3>'+(sparse?'Closest model areas':a.kind==='scan'?'Chapel regions':'Image regions')+'</h3><p>'+explanation+'</p>'
 html+=table((sparse?[['Full study',s],...a.rows]:a.rows).map(([n,r])=>[sparse?labels[n]||n:n,r]))
 html+='<p class="note">'+(sparse?'A label identifies the closest triangle. It can be a different architectural element from the photographed object.':'Regions can overlap. A dash means no matched records. Do not add individual rows to obtain the total.')+'</p>'
 html+=noteBlock(caution)+'<h3>'+esc(site.register[t[7]][0])+'</h3><p>'+esc(site.register[t[7]][1])+'</p><div class="bar">'+btn('report','All findings')+choose('source',k,'Photo credits')+'</div>'
 dialog(t[0],html,'wide','Full study · '+fnum(a.count)+' records')
}
function register(){
 const text=site.register.map(([a,b])=>'<article><h3>'+esc(a)+'</h3><p>'+esc(b)+'</p></article>').join('')
 const refs=Object.values(site.references).map(([who,name,note,url])=>'<div class="source-entry"><div><b>'+esc(who)+'</b>'+external(name,url)+'<p>'+esc(note)+'</p></div></div>').join('')
 dialog('Architectural register','<p class="intro">Read how historical drawings, photographs and point records informed each part of the reconstruction.</p><input class="search" type="search" placeholder="Find a place, material or author" aria-label="Search the register"><div id="registry">'+text+'</div><h3>Bibliography</h3>'+refs,'wide','52 entries · 29 references')
}
function sources(k){
 const keys=k?[k]:studyIds
 const text=keys.map(id=>meta[id].sources.map(([key,title,who,date,url,lic,terms],i)=>'<article class="source-entry">'+dotIcon(theme[id][1])+'<div><b><bdi>'+esc(who)+'</bdi></b> · '+esc(date)+'<br>'+external(title,url)+'<small>'+esc(theme[id][0])+' · '+esc(key)+' · '+external(lic,terms)+'</small></div>'+(meta[id].cameras?button('data-locate="'+id+'|'+i+'" aria-label="Locate camera '+(i+1)+'"',icon('camera'),'icon'):'')+'</article>').join('')).join('')
 dialog(k?theme[k][0]:'Sources and credits','<p class="intro">Source images were registered, resized and sampled. Selected details informed the model and textures. The 3D records by Moshe Caine were registered and compared with the chapel. Some photographs appear in multiple studies. External links require a connection.</p><div class="bar">'+(k?btn('citations','All studies'):'')+btn('license','Full project credits and licences')+'</div><input type="search" class="search" placeholder="Find photographer, study or date" aria-label="Search sources">'+text,'wide','Source register')
}
function license(){
 dialog('Credits and licences','<p class="intro">Keep the original attribution and licence notices with any reuse. The new camera datasets are available under '+external('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')+'. The two chapel scans retain CC BY 4.0. Original photographs retain their individual terms.</p><div class="bar">'+btn('citations','Study sources')+btn('credits','Download credits')+'</div><pre id="srcLicense">'+esc(getJSON('credits'))+'</pre>','wide')
}
function guide(){
 dialog('How to read the atlas','<p class="intro">Start with a study in the sidebar. Try the south façade, then the two records of the stair at St Helena.</p><h3>Read the drawing</h3><p>Choose the numbered figure selector to browse 44 architectural views. Drag to pan. Pinch or use + and − to zoom. Points show through walls, including surfaces removed in a section. Toggle Points to see the drawing alone. North is approximate. The scale follows the model in the plane of the drawing.</p><h3>Turn the points</h3><p>In 3D points, drag to rotate. Hold Shift or choose the hand control to pan. A tap on a point reveals its coordinates and measurement. Arrows move or turn the figure. Home resets it. Press Enter on the map to inspect its centre.</p><h3>Compare sources</h3><p>Layers controls colour and density. Slice restricts point height. Camera arrows indicate the projected viewing direction. Tap an arrow for the source. The 3D coordinates are metres on the local church axes. X increases eastward along the church, Y upward and Z towards the southern court. The main pavement lies near Y = 0.</p><p>Points are displayed to the nearest millimetre. Camera depths are rounded to 0.1 mm and other distances to 1 mm. A positive image depth means the model hit is farther along the study’s positive depth axis than the sample. Distance colours use absolute values. A value exactly on a boundary belongs to the lower band. Full-study statistics use unrounded measurements.</p><h3>Measure two points</h3><p>Choose Measure and select two marks, or open Measured landmarks for a guided example. The ruler snaps to 3D records. It measures straight-line distance, elevation change and horizontal separation. Select the result for coordinates and a CSV. Use undo to replace an endpoint. On the map, Enter selects the point nearest the centre.</p><p>A point can project through another surface. Check the endpoint names, source images and their heights before interpreting a span. Repeated observations and nearby points can overlap. The three single-camera hand marks are flagged.</p><div class="bar">'+btn('landmarks',icon('ruler')+' Measured landmarks')+'</div><h3>Compare light and evidence</h3><p>Light study shows nine pairs of views from the tour. Move the divider to compare the two lighting methods. Choose a point overlay to see where the research material reaches. Select a point to identify it and open its architectural study.</p><div class="bar">'+btn('light',icon('sun')+' Light study')+'</div><h3>Explore the tour</h3><p>Choose Plan and a numbered place. Visit in 3D opens the corresponding stop in the tour.'+(hosted?' This edition loads figures and records as needed.':' This atlas and its full datasets work offline.')+'</p>'+noteBlock(caution)+'<div class="bar">'+btn('report','Findings')+btn('references','Register')+btn('citations','Credits')+'</div>')
}
function download(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a')
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function csv(){
 const q=s=>'"'+String(s).replaceAll('"','""')+'"'
 const lines=['study,method,region,matched,median_mm,p95_mm,rms_mm,max_mm,within_10mm_fraction,within_100mm_fraction,misses']
 for(const k of studyIds){
  const a=meta[k]
  for(const [n,r] of a.kind==='sparse'?[['All',a.summary],...a.rows]:a.rows)
   lines.push([q(theme[k][0]),q(method[a.kind][0]),q(n),r.n,...['median','p95','rms','maximum'].map(t=>r.n?round(r[t]*1000,5):''),r.within10,r.within100,r.missed??0].join(','))
 }
 download('church-measurements.csv','\ufeff'+lines.join('\r\n'),'text/csv;charset=utf-8')
}
