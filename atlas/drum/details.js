// Evidence attached to the selected bay. All measurements belong to the
// reconstruction frame. Keep door, checked, supplemental and inferred separate.
const winds=['South','South','South-east','South-east','East','East','East','North-east','North-east','North','North','North','North-west','North-west','West','West','West','South-west','South-west','South']
const stateName=i=>i===17?'Doorway':winds[i]+' arch'
const bayName=i=>'Bay '+d2(i+1)
const flag=i=>'<span class="badge '+kindOf(i)+'">'+names[kindOf(i)]+'</span>'
const result=(k,t,sub='')=>'<div><strong>'+t+'</strong><span>'+k+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</div>'
const closed=()=>original()?'5.1 profile':'Photo estimate'
const estimate=i=>{
 const list=pairs(i)
 return list.length?med(list.map(m=>m.relief)):null
}
function findings(){
 const proposals=pairs(v.i),value=estimate(v.i)
 const head=$('headline'),desc=$('modelDescription'),stats=$('stats')
 $('tag').innerHTML=flag(v.i)
 if(isGate()){
   head.textContent='A door among blind arches'
   desc.textContent='Four views show a lintel behind the arch and an iron rail in front. The path beyond the closed door is unknown.'
   stats.innerHTML=result('Lintel setback','≈ 0.66 m')+result('Opening width','≈ 0.96 m')+result('Photos of the bay',gate.views.length)
 }else if(value!==null){
   head.textContent='How deep is the recess?'
   const more=row().passed?'Matching the stone texture in camera pairs gives a local estimate.':'These views have fewer tracked points. This estimate is separate from the main sample.'
   desc.textContent=more+' The 3D estimate uses a common depth of 146 mm.'
   stats.innerHTML=result('Bay estimate',mm(value))+result('Photo '+(proposals.length===1?'pair':'pairs'),proposals.length)+
     (row().passed?result('Fitted span','≈ '+(row().inner/1000).toFixed(2)+' m'):result('Main sample','Excluded'))
 }else{
   head.textContent='A shared profile'
   desc.textContent='This bay lacks a usable depth match. Its 3D recess borrows the median from nine other bays. The photograph shows the surviving evidence.'
   stats.innerHTML=result('Local depth','Unknown')+result('Borrowed value','146 mm')+result('Source bays',9)
 }
 $('place').textContent=stateName(v.i)
 $('number').textContent=bayName(v.i)+' of 20'
 $('status').textContent=bayName(v.i)+' of 20, '+selected()+'. '+names[kindOf(v.i)]+'. '+closed()+'.'
 $('title').setAttribute('aria-label',bayName(v.i)+' of 20, '+stateName(v.i)+'. Choose a bay on the plan.')
 $('plan').querySelector('svg').innerHTML=ringMap(false)
 const list=$('rail')
 if(!list.childElementCount){
   list.innerHTML=study.rows.map(({bay:i})=>'<button class="'+kindOf(i)+'" data-bay="'+i+'" aria-label="'+bayName(i)+', '+names[kindOf(i)]+'" title="'+stateName(i)+' · '+(estimate(i)===null?names[kindOf(i)]:mm(estimate(i)))+'"><span>'+d2(i+1)+'</span></button>').join('')
   $('legend').innerHTML=['primary','extra','door','shared'].map(k=>'<span class="'+k+'">'+names[k]+' · '+study.rows.filter(r=>kindOf(r.bay)===k).length+'</span>').join('')
 }
 for(const b of list.children)b.setAttribute('aria-pressed',Number(b.dataset.bay)===v.i)
 $('visit').href=local?cfg.tour+'#rotunda':'./#drum-'+(v.i+1)+(original()?'?profile=original':'')
 $('visit').title=local?'Open the published tour at the Rotunda':'Open this bay in the live tour'
}
function ringMap(big){
 const arc=(a,r)=>[r*sin(a),r*cos(a)]
 const path=(a,b,r)=>arc(a,r).join(' ')+'A'+r+' '+r+' 0 0 0 '+arc(b,r).join(' ')
 let out='<circle r="31" class="perimeter"/><circle r="21" class="perimeter"/><path class="perimeter" d="M-14 -4H11L16 -2V3L11 5H-14Q-21 0 -14 -4ZM1 -4V5M-4 -4V5M11 -4V5"/>'
 for(let i=0;i<20;i++){
   const a=angle(i),d=.135,b=a-d,c=a+d
   const edge='M'+path(b,c,45)+'L'+arc(c,34).join(' ')+'A34 34 0 0 1 '+arc(b,34).join(' ')+'Z'
   out+='<path d="'+edge+'" class="arc '+kindOf(i)+(i===v.i?' chosen':'')+'"/>'
   if(i===v.i)out+='<path class="index" d="M'+arc(a,31).join(' ')+'L'+arc(a-.11,23).join(' ')+'L'+arc(a+.11,23).join(' ')+'Z"/>'
 }
 return out
}
function table(head,lines){
 return '<div class="table"><table><thead><tr>'+head.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+
 lines.map(a=>'<tr>'+a.map((s,i)=>i?'<td>'+s+'</td>':'<th scope="row">'+s+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function planPage(){
 const buttons=study.rows.map(({bay:i})=>{
   const a=angle(i)
   return '<button type="button" data-bay="'+i+'" title="'+bayName(i)+' · '+names[kindOf(i)]+'" aria-label="'+bayName(i)+' · '+names[kindOf(i)]+'" aria-pressed="'+(i===v.i)+'" style="left:'+(50+38.72*sin(a))+'%;top:'+(50+38.72*cos(a))+'%">'+d2(i+1)+'</button>'
 }).join('')
 return '<p>Choose a number to inspect a bay. The sanctuary is to the right. Bay 01 faces the parvis.</p>'+
  '<div class="plan"><svg viewBox="-51 -51 102 102" aria-hidden="true">'+ringMap(true)+'</svg>'+buttons+'<span>Edicule</span><b>North</b></div>'+
  '<div class="legend">'+$('legend').innerHTML+'</div><p class="fine">The plan follows the church axes. True north is offset by about 7°. These are study numbers.</p>'
}
const info='<p class="fine">Numbers are rounded for comparison within the reconstructed scene. They do not establish survey accuracy.</p>'
const labelControl=k=>'<button data-jump="'+k+'" class="action">'+bayName(k)+icon('arrow')+'</button>'
function sectionProfile(){
 const door=isGate()
 const detail=original()?{w:1.712,d:.357,h:19.428,outer:.433}:{
    w:model.inner*2,d:door?model.lintel.depth:model.depth,h:model.stem,outer:model.outer-model.inner}
 const J=door&&!original()
 const S=126,A=210,Y=143,side=detail.w/2
 const path=(w,d)=>'M10 '+Y+'H'+(A-w*S)+'V'+(Y-S*d)+'H'+(A+w*S)+'V'+Y+'H410'
 const ray=c=>'<path d="M'+c+' '+(Y-S*detail.d)+'l-4 4m4 -4 4 4m-4 -4V'+Y+'l-4 -4m4 4 4 -4" class="tick"/>'
 const extra=J?'<path d="M'+(A-side*S)+' '+(Y-.067*S)+'H'+(A+side*S)+'" class="rail"/>':''
 return '<h3>Model section</h3><p>A local horizontal slice, opened out from the cylinder. The inside of the Rotunda is below the line.</p>'+
  '<figure class="section"><svg viewBox="0 0 420 188" role="img" aria-label="'+closed()+', '+mm(detail.d)+' deep">'+
  '<path class="base" d="'+path(side,detail.d)+'V18H10Z"/>'+
  '<path class="before" d="'+path(.856,.357)+'"/><path class="after" d="'+path(model.inner,door?model.lintel.depth:model.depth)+'"/>'+extra+
  ray(232)+'<text x="241" y="'+(Y-S*detail.d/2+4)+'">'+mm(detail.d)+'</text>'+
  '<path d="M'+(A-side*S)+' 149v18m0 -6h'+(2*side*S)+'m0 -12v18" class="tick"/>'+
  '<text text-anchor="middle" x="210" y="180">'+detail.w.toFixed(3)+' m</text></svg>'+
  '<figcaption><span>5.1</span><span>Estimate</span>'+(J?'<span>Rail</span>':'')+'</figcaption></figure>'+
  table(['Design input','5.1','Estimate'],[['Arch span','1.712 m','1.586 m'],['Ring width','433 mm','379 mm'],['Spring level','19.428 m','19.160 m'],[door?'Setback to frame':'Recess','357 mm',door?'660 mm':'146 mm']])+
  '<p class="fine">The section uses the design values. It omits small joints, returns and surface details.</p>'
}
function chart(k){
 const {strips,pair,relief}=pairs(v.i)[k]
 const colors=['#b05432','#116652','#506f9b']
 const ticks=[-200,0,200,400],x=t=>42+(t+200)*.52,y=p=>137-126*p
 let svg='<svg class="graph" viewBox="0 0 416 192" role="img" aria-label="Correlation by candidate depth, from minus 200 to 480 millimetres">'
 for(const t of ticks)svg+='<path d="M'+x(t)+' 12V152"/><text x="'+x(t)+'" y="170" text-anchor="middle">'+t+'</text>'
 for(const n of [0,.5,1])svg+='<path d="M42 '+y(n)+'H396"/><text x="34" y="'+(y(n)+4)+'" text-anchor="end">'+n.toFixed(1)+'</text>'
 svg+='<text x="216" y="189" text-anchor="middle">Offset from reference wall (mm)</text>'
 for(const i of [0,2,1]){
   const c=strips[i]
   const path=c.profile.map((n,j)=>(j?'L':'M')+x(-200+j*10)+' '+y(clamp(n/1000,-.12,1))).join(' ')
   svg+='<path stroke="'+colors[i]+'" class="match" d="'+path+'"/><circle r="4" fill="'+colors[i]+'" cx="'+x(c.depth*1000)+'" cy="'+y(c.ncc)+'"/>'
 }
 svg+='</svg>'
 const records=[2,1,0].map((i,j)=>['<span class="curve" style="--color:'+colors[i]+'">'+['Left','Recess','Right'][j]+'</span>',mm(strips[i].depth),strips[i].ncc.toFixed(3),Math.round(strips[i].coverage*100)+'%'])
 return '<p class="pairhead">'+esc(pair.join(' + '))+'<strong>'+mm(relief)+'</strong></p>'+svg+
  table(['Strip','Offset','Match','Visible'],records)+
  '<p class="fine">Left and right follow the photograph as displayed. The two flanking offsets set a local zero. The recess is their mean subtracted from the centre offset. Values below −0.12 are clipped on this chart.</p>'
}
function alignmentNotes(){
 const projected=alignment(photo(),v.i,v.j,true)
 const rows=[
 ['Camera',esc(photo().camera)],['Local wall offset',mm(projected.depth)],
 ['Along the wall',mm(projected.shift)],['Height offset',mm(projected.lift)]]
 if(isGate())rows.push(['Grid translation',projected.offset.map(x=>x.toFixed(1)).join(', ')+' px'])
 const mode=inferred()?'Camera only':!v.aligned?'Camera only':isGate()?'Crown fit':cfg.profiles[v.i]?'Arch fit':'Wall fit'
 return '<h3>Compare with the model</h3><p>Photograph '+(v.j+1)+' · '+esc(photo().camera)+' · '+mode+'. The split places the photograph on the left and the model on the right. Slide the divider or use the arrow keys to compare edges.</p>'+
   (inferred()?'<p>This bay uses the common camera solution alone. No local offset was fitted.</p>':
   '<p>The local fit moves both models by the same amounts. Switch to Camera only to remove the local placement. Positive offsets move the arch outward, along increasing bay numbers and up, respectively. The table lists the optional fit, even when switched off.</p>'+
   table(['Local fit','Value'],rows))+
   '<button data-match="1" class="action"'+(loaded?'':' disabled')+'>Compare this photograph '+icon('sidebar')+'</button>'
}
function evidencePage(){
 const i=v.i,list=pairs(i),rec=row()
 let html='<div class="datum">'+flag(i)+'<span>'+closed()+'</span></div>'
 if(isGate()){
   const [a,y,z,w]=gate.lintel
   html+='<h3>The doorway in five views</h3><p>The two jambs and the inner crown anchor the fit. In four photographs one corner of a lintel can be picked. Its apparent movement gives the estimated setback. The fifth shows only the top of the arch.</p>'+
    table(['Photographic fit','Estimate'],[['Lintel width',mm(w)],['Lintel setback',mm(z)],['Below arch crown',mm(-y)],['Rail below crown',mm(-gate.beam[0])],['Rail setback',mm(gate.beam[1])]])+
    '<p>The inferred opening assumes an upright frame parallel to the wall. Omitting one photograph at a time moves the setback between '+mm(min(...gate.omit.map(a=>a[2])))+' and '+mm(max(...gate.omit.map(a=>a[2])))+'. The rail has a shorter baseline. Its depth is less certain.</p>'+
    '<h3>Visible features</h3><p>The outline follows the common profile anchored at the crown. Dots identify the picked points. The dashed line extends the estimated lintel across the opening.</p>'+
    table(['View','Apparent span','Corner error'],gate.views.map((key,j)=>[
      '<button class="inline" data-show="'+j+'">'+(j+1)+' · '+esc(key)+'</button>',gate.aperture[j]+' mm',j===4?'Obscured':hypot(gate.error[2*j],gate.error[2*j+1]).toFixed(1)+' px']))
 }else if(list.length){
   html+='<h3>'+mm(estimate(i))+' behind the wall</h3><p>Compare the same texture in two photographs. For each strip, the highest match indicates where the stonework sits. Each pair gives one depth estimate.</p>'
   if(rec.passed)html+='<p>'+rec.passed+' of '+rec.possible+' pairs passed the primary checks in this bay. The displayed estimate is the median of the accepted pairs.</p>'
   else html+='<p>These supplementary readings use views with fewer tracked features. They are excluded from the primary result. On the photograph the strip boundaries are projected at their median trial depths.</p>'
   html+='<label for="pairs">Camera pair</label><select id="pairs">'+list.map((r,k)=>'<option value="'+k+'">'+(k+1)+' · '+esc(r.pair.join(' / '))+' · '+mm(r.relief)+'</option>').join('')+'</select><div id="chart">'+chart(0)+'</div>'
   if(rec.passed){
    const q=cfg.checks[i]
    html+='<h3>A second photograph</h3><p>Learn an outline from the other eight bays. Slide each candidate across a separate image of this bay. The score measures edge contrast along the inside and outside of the ring. Higher is a closer match.</p>'+
      table(['Outline','Contrast score'],['5.1 semicircle','Resized semicircle','Two circular arcs'].map((s,j)=>[s,q.scores[j][2].toFixed(3)]))+
      '<p>The first image shows this bay’s fitted outline. The second shows the prediction from the other eight bays. The original outline shares the fitted origin in the first image and has its own fitted translation in the second.</p>'+
      '<button data-show="1" class="action">See the check photograph '+icon('camera')+'</button>'
   }
 }else{
   html+='<h3>No local depth reading</h3><p>There are too few usable features or compatible camera pairs in this portion of the archive. The visible masonry is useful for orientation. No depth or fitted outline is reported here.</p>'+
   '<p>The model repeats the median from the main sample, 146 mm. Compare a nearby bay with a local estimate.</p>'+
   '<div class="jump">'+study.rows.filter(a=>a.passed).sort((a,b)=>min(abs(a.bay-i),20-abs(a.bay-i))-min(abs(b.bay-i),20-abs(b.bay-i))).slice(0,3).map(a=>labelControl(a.bay)).join('')+'</div>'
 }
 return html+info+sectionProfile()+alignmentNotes()
}

function methodPage(){
 const photos=Object.keys(cfg.originals)
 return '<h3>From photographs to a section</h3>'+
 '<p>The twenty arches stand above the gallery and below the dome lining. Their shared radius, 10.51 m, is in the reconstruction frame. The face of the wall provides a local depth reference.</p>'+
 '<ol><li>Use the estimated camera positions and lenses from a 21-image network. Reproject the wall onto a cylinder, then unroll it. The displayed image and its outline are reversed together to match the direction seen from inside the church.</li>'+
 '<li>For every eligible pair, compare a central strip against the two faces of the wall. Search offsets from −200 to 480 mm in steps of 10 mm, fitting a curve through the best three adjacent matches.</li>'+
 '<li>Reject pairs with an unsuitable angle, little shared area, weak texture, competing matches or more than 50 mm between the two face estimates.</li>'+
 '<li>Fit the inner and outer curves to one image per bay. For the check, withhold a whole bay and predict its shape from the other eight. Use another photograph, allowing the outline to shift on the image. The nine tests use '+new Set(Object.values(cfg.checks).map(check=>check.camera)).size+' distinct check photographs.</li></ol>'+
 table(['Primary comparison','Result'],[['Pairs considered',study.candidates],['Pairs retained',study.total],['Contributing frames',study.photos],['Median recess',study.quantiles[3]+' mm'],['One camera omitted',study.dropped.join(' – ')+' mm'],['Median of bay medians',study.bayMedian+' mm'],['Two arcs scored highest',study.better+' of 9']])+
 '<p>Three additional pairs from two bays pass with a wider image selection. Including these gives a median of '+study.extension.combined+' mm. They are labelled separately. The doorway has a different fit.</p>'+
 '<p>Camera pairs reuse photographs and share a scale solution. Registration error, surface texture, repairs, perspective and illumination all affect these results. The model repeats one median section even where measurements exist. The local fit is visible in the image overlay.</p>'+
 info+'<h3>What the viewer shows</h3>'+
 '<p>The two inner meshes contain 25,760 and 62,834 triangles, including cornices. Front, oblique and exterior views isolate part of the cylinder. Two planes cut the cylinder along bay boundaries. The hatched cut face is a graphic aid and is excluded from ruler picks. Both profiles include the same exterior. Its 7,720 triangles include the outer door and flashing. Directional lighting and materials aid inspection.</p>'+
 '<p>Each outline is shown on an unrolled photograph. A straight-on 3D view still has cylindrical curvature. Depth and occlusion therefore change image positions, particularly around the doorway. The handrail, stones and door panels in the model are approximate.</p>'+
 '<h3>How the split is aligned</h3><p>Each vertical strip follows the rays of the original rectification through the model triangles. Shadows and textures come from a fixed inspection light and the 3D materials. The split contains no copied photograph on the model side. Dark hatching marks rays that miss the reconstructed surfaces.</p>'+
 '<p><b>Camera only</b> uses the original camera centre and shared cylinder, including the estimated centre shift and angular offset of the camera network. <b>Wall fit</b> adds the local face depth. <b>Arch fit</b> also places the spring line and centre at the fitted position. On check images it uses the translation of the predicted two-arc profile for both models. <b>Crown fit</b> aligns the doorway using the common mean and the individual image translation. The comparison uses one unscaled placement for both versions. Local alignment is a visual aid and shares data with the fitted arches.</p>'+
 '<h3>Image register</h3><p>35 details from 13 photographs are included. The measurement network uses additional source frames. Each crop was rectified, resized, stored as WebP and reversed for display. Black corners fall outside the original photograph. The source licences apply to the adapted details.</p>'+
 photos.map(key=>{
   const [title,author,year,url,license,terms]=meta(key),used=Object.entries(images).filter(([i,rows])=>rows.some(q=>q.camera===key)).map(([i])=>d2(+i+1))
   return '<p class="source"><strong>'+esc(key)+'</strong> · '+href(url,title)+'<br>'+esc(author)+' · '+esc(year)+' · '+(terms?href(terms,license):esc(license))+'<br><small>'+(used.length?'Bays '+used.join(', '):'Registration and measurements')+'</small></p>'
 }).join('')+
 '<h3>Credits</h3><details id="credits"><summary>Project and surface credits</summary><pre id="register"></pre></details>'+
 Object.entries(cfg.licences).map(([name,text])=>'<details><summary>'+esc(name)+'</summary><pre>'+esc(text)+'</pre></details>').join('')
}
function helpPage(){
 return '<h3>Start at the doorway</h3><p>Look for the dark rail inside the south-west opening of bay 18. Compare the two models. The earlier version closes the opening with masonry. The estimate follows the shape visible in the photographs.</p>'+
 '<div class="jump">'+labelControl(17)+labelControl(14)+labelControl(5)+'</div>'+
 '<h3>Turn the stonework</h3><p>Drag across the model. Pinch or scroll to magnify. Shift-drag to pan. Select <b>Front</b> for a view centred on the arch, <b>Exterior</b> for its roof side or <b>Full ring</b> to see the entire tier. Pick a surface on the ring to visit its bay. Light and surface controls reveal the shape of the returns.</p>'+
 '<h3>Read the photographs</h3><p>Choose another numbered photograph where available. The overlay button reveals or hides the lines and picked points. The photos always show the interior. Choose <b>Compare 3D</b> and drag the divider, with the photo on the left. The lower buttons switch alignment and profile. The estimates for each shape and the 3D projection have different purposes. Switch off the outline to compare the two images alone. Enlarge the photo to pan and zoom. See <b>Evidence</b> for the source of the dimensions and the limits of each fit.</p>'+
 '<h3>Take a measurement</h3><p>Choose the ruler, then pick two visible positions on the 3D model. The distance is the straight line between them. Turning preserves the points. The CSV records the two positions and the geometry version. To compare the same opening in two reconstructions, measure each one separately.</p>'+
 '<h3>Keyboard</h3>'+table(['Key','Action'],[['[ or ]','Previous or next bay'],['Arrow keys','Turn the focused model'],['Shift + arrows','Pan the model'],['+ or −','Zoom'],['M','Measure on the model'],['R','Reset view'],['C','Switch geometry'],['P','Choose on the plan'],['Esc','Leave the active tool']])+
 '<p>With the model focused, press Enter to take a ruler reading at its centre. Pan to position the centre over a detail. In the enlarged photograph, use the arrows to pan.</p>'+
 (local?'<p>This standalone study works offline. For the other studies, keep their files in the same folder. Visit in 3D opens the published 5.1 tour online. To see these versions inside the church offline, open the updated tour and choose Twenty arches below the dome.</p>':'<p>Visit in 3D opens the virtual circuit in the church at this bay.</p>')
}
let currentPage=null
const dialog=$('drawer')
function showPage(page){
 const body=$('body')
 currentPage=page
 $('category').textContent=page==='evidence'?bayName(v.i)+' · '+stateName(v.i):'Rotunda · Jerusalem'
 $('dialogTitle').textContent=({method:'Sources & method',evidence:'Reading the evidence',plan:'Around the drum',help:'How to explore'})[page]
 body.innerHTML=({evidence:evidencePage,plan:planPage,help:helpPage,method:methodPage})[page]()
 body.scrollTop=0
 body.tabIndex=0
 for(let b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.page===page)
 if(!dialog.open)dialog.showModal()
 if(page==='method'){
   const node=$('register')
   $('credits').addEventListener('toggle',async ev=>{
     if(ev.target.open&&!node.textContent){
       try{node.textContent=new TextDecoder().decode(await inflate('supports/credits.bin'))}
       catch{node.textContent='The credit register could not be opened.'}
     }
   })
 }
}
$('body').addEventListener('change',e=>{
 if(e.target.id==='pairs')$('chart').innerHTML=chart(Number(e.target.value))
})
dialog.addEventListener('close',()=>currentPage=null)
dialog.addEventListener('click',e=>{
 if(e.target===dialog){
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
   return
 }
 const b=e.target.closest('button')
 if(!b)return
 if(b.id==='dismiss'){dialog.close();return}
 if(b.dataset.page){showPage(b.dataset.page);return}
 if(b.dataset.jump!=null||b.dataset.bay!=null){dialog.close();choose(Number(b.dataset.jump??b.dataset.bay));return}
 if(b.dataset.match){dialog.close();v.match=true;v.mix=.5;full('photo',true);return}
 if(b.dataset.show!=null){dialog.close();changePhoto(Number(b.dataset.show));return}
})
function download(name,blob){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob)
 a.download=name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),12000)
}
function csv(name,rows){
 const q=s=>'"'+String(s??'').replaceAll('"','""')+'"'
 download(name+'.csv',new Blob([rows.map(r=>r.map(q).join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}))
}
function surveyTable(){
 const rows=[['bay','basis','type','camera_a','camera_b','depth_mm','match_left','match_middle','match_right','local_median_mm','model_blind_depth_mm','fitted_span_mm','door_lintel_setback_mm','sources','frame']]
 for(let i=0;i<20;i++){
   const group=pairs(i),m=estimate(i),data=study.rows[i]
   for(let p of group.length?group:[null]){
     const [a,b]=p?.pair||['','']
     const keys=p?[a,b]:images[i].map(k=>k.camera)
     rows.push([i+1,kindOf(i),i===17?'door':'blind arch',a,b,p?(1000*p.relief).toFixed(2):'',
       ...[2,1,0].map(j=>p?.strips[j].ncc),m===null?'':(m*1000).toFixed(2),i===17?'':146,data.inner,i===17?(gate.lintel[2]*1000).toFixed(2):'',
       keys.map(k=>meta(k)[3]).join(' '),'Reconstruction frame, estimated scale'])
   }
 }
 csv('rotunda-arch-measurements',rows)
}
function pointTable(){
 if(points.length!==2)return
 const delta=add(points[1].p,points[0].p,-1)
 const rows=[['point','bay','version','material','x_east_m','y_up_m','z_south_m','distance_m','frame']]
 for(const [i,q]of points.entries())rows.push([i?'B':'A',q.bay+1,v.version,q.material,...q.p.map(x=>x.toFixed(6)),i?hypot(...delta).toFixed(6):'','Church model, estimated scale'])
 csv('rotunda-bay-'+d2(v.i+1)+'-'+v.version,rows)
}
