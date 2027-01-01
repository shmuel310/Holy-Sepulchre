// Values are read from the released mesh and the separate source register.
// Only the two individual shafts on p. 31 have printed dimensions here.
const pub='https://archive.org/details/'
const surveyLink=pub+'churchofholysepu0000harv'
const shaftLink=pub+'charlescouasnonthechurchoftheholysepulchreinjerusalem'
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const source=(url,title)=>'<a href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">'+safe(title)+'</a>'
const book=()=>source(shaftLink,'C. Coüasnon (1974), p. 31')
const plate=()=>source(surveyLink,'W. Harvey (1935), Plate I')
const readings=['Shaft height','Base diameter','Diameter above','Top diameter']
const atZone={0:'shaft',1:'lower',2:'above',3:'upper'}
const precise=(n,dp=3)=>n.toFixed(dp)
const on=(s,fn)=>document.querySelectorAll(s).forEach(e=>e.onclick=()=>fn(e.dataset,e))
const dataLabel=(t,i)=>'<button type="button" data-size="'+i+'" title="Inspect '+t.toLowerCase()+'">'+t+icon('right')+'</button>'
const note=t=>'<p class="dataNote">'+t+'</p>'
const rows=(heading,lines)=>'<table class="readings"><thead><tr>'+heading.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+
 lines.map(([s,...data])=>'<tr><th scope="row">'+s+'</th>'+data.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
const table=(k,data,head)=>rows(head,data.map((arr,i)=>[dataLabel(i===3&&k==='c2'?'Upper band':readings[i],i),...arr]))
function pairFigures(){
 const a=plan.observations[3],b=plan.observations[2]
 return table(v.key,a.source.map((d,i)=>[mm(d/1000),mm(b.source[i]/1000)]),['Published','No. 3','No. 2'])+
  note(book()+'. No. 2 ends in a raised band. The bases and capitals in this view are reconstructions.')+
  '<div class="detailsBar"><button data-part="c3">Inspect no. 3</button><button data-part="c2">Inspect no. 2</button><button id="join">Compare profiles</button></div>'
}
function singleFigures(k){
 const p=columns[k],ref=plan.observations[p.index]
 if(ref)return table(k,ref.source.map((d,i)=>[mm(d/1000),mm(ref.model[i]/1000)]),['Dimension','Published','Model'])+
  note(book()+'. The model uses these four values. The check tests whether the geometry preserved them. The height of the middle reading is inferred.')+
  '<div class="detailsBar"><button data-part="pair">See both shafts</button><button id="profile">All sections</button></div>'
 const a=p.trace[0],b=p.trace.at(-1)
 return rows(['Dimension','From model'],[
  [dataLabel('Shaft height',0),unit(p.rise)],
  [dataLabel('Base diameter',1),mm(a.diameter)],
  [dataLabel('Top diameter',3),mm(b.diameter)],
  ['Offset of centres',mm(p.lean)]])+
  note('Brown labels mark inferred sizes. The offset gives the horizontal separation of the top and bottom centres.')+
  '<div class="detailsBar"><button id="profile">All sections</button><button data-part="pair">Measured pair</button></div>'
}
function pierFigures(k){
 const q=stations[k]
 const points=plan.checks[2].centres[q.i]
 const shift=Math.hypot(q.u-points[0],q.v-points[1])/plan.checks[2].ppm
 return rows(['Position','From model'],[
  ['East of centre',unit(q.x,2)],['North of centre',unit(-q.z,2)],['Radius',unit(q.radius,2)],['Repeated reading',mm(shift)+' apart']])+
  note('Positions use the fitted centre and axes of the drawing. The last row compares two ways of reading the same printed plan. Pier letters are local to this study.')+
  '<div class="detailsBar"><button data-part="pair">Return to the pair</button></div>'
}
function present(){
 const key=v.key,q=stations[key]
 const head=el('partName'),type=el('type'),body=el('about')
 const pier=isPier(key)
 let html
 if(key==='pair'){
  type.textContent='Restoration measurements'
  head.textContent='One shaft or two?'
  body.textContent='Look at the band near the top of no. 2. Across the gap, no. 3 is wider and 55 mm shorter. The dimensions and similar saw marks led Charles Coüasnon to suggest that the two shafts once formed a single column.'
  html=pairFigures()
 }else if(pier){
  type.textContent='Traced on the ground plan'
  head.textContent=label(key)+' · '+['North','North','West','West','South','South']['ABCDEF'.indexOf(q.suffix)]+' bay'
  body.textContent='A pair of piers frames each of the three broad openings. Turn this one to follow the masonry courses. The cut edges show where the model joins the surrounding arches and walls.'
  html=pierFigures(key)
 }else{
  type.textContent=q.n<=3?'Restoration measurements':'Reconstructed shaft'
  head.textContent=label(key)
  body.textContent=q.n===2?'A narrow moulding flares into a wider band at the top. Coüasnon identified this shaft as the upper part of a taller column. The shape between the recorded diameters is inferred.':
   q.n===3?'A plain plinth was cut at the foot of this shaft. Coüasnon interpreted it as the lower part of a taller column. Look for the change in width just above the plinth.':
   'The plan locates this column. Its individual height and taper are estimates. Compare its profile with the two shafts measured during restoration.'
  html=singleFigures(key)
 }
 if(!pier)html+='<div class="detailsBar" role="group" aria-label="Isolate part">'+
  [['all','All parts'],['base','Base only'],['shaft','Shaft only'],['capital','Capital only']].map(([k,title])=>'<button data-isolate="'+k+'" aria-pressed="'+(k===v.section)+'">'+title+'</button>').join('')+'</div>'
 el('numbers').innerHTML=html
 el('visit').href=config.tour+'#'+(pier?'pier-cross':key==='pair'||q.n<4?'twin-shafts':'arch-bays')
 drawing.innerHTML='<button id="locator" aria-haspopup="dialog">'+mapArt(false)+'<span><b>Find another support</b><span class="caption">10 columns and 6 piers on the ground plan</span></span>'+icon('right')+'</button>'
 el('locator').onclick=showPlan
 on('[data-part]',({part})=>selectKey(part))
 on('[data-size]',({size})=>{if(!v.tape)v.dimensions=true;setZone(atZone[size],'shaft')})
 on('[data-isolate]',({isolate})=>setZone(isolate==='all'?'all':isolate==='base'?'plinth':isolate,isolate))
 if(el('join'))el('join').onclick=profileDialog
 if(el('profile'))el('profile').onclick=profileDialog
}
const modal=el('read')
function dialog(title,content){
 el('subject').textContent=title
 el('body').innerHTML=content
 drawIcons(el('body'))
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 el('close').focus({preventScroll:true})
}
function closeRead(){if(modal.open)modal.close()}
function centreOnPlan(k){
 const {x,z}=stations[k]
 return [50+x*3.61,50+z*3.61]
}
function mapArt(large){
 let out='<svg viewBox="0 0 100 100" aria-hidden="true" fill="none"><g stroke="#809b8d" stroke-width=".52"><path d="M85.8 20.1A46.7 46.7 0 1 0 85.8 79.9M75.4 28.8A33.1 33.1 0 1 0 75.4 71.2M85.8 20.1H97M85.8 79.9H97"/><path stroke-dasharray="1.7 1.9" d="M81 25A39.7 39.7 0 1 0 81 75M11 50H97M50 12V88"/></g>'
 if(large)out+='<g fill="#335849" font-weight="600" font-size="3.55" text-anchor="middle"><text x="50" y="35">N</text><text x="85" y="48">East</text><text x="50" y="69">Rotunda</text></g><path stroke="#335849" d="M50 20v10m-2-6 2-4 2 4" stroke-width=".7"/>'
 else for(const k of keys){
  const [x,y]=centreOnPlan(k)
  const selected=activeKeys(v.key).includes(k)
  out+='<g transform="translate('+x+' '+y+')" fill="'+(selected?'#075f4c':'#c7cbbb')+'" stroke="'+(selected?'#075f4c':'#778b7f')+'" stroke-width=".85">'+
    (isPier(k)?'<rect x="-3" y="-3" width="6" height="6"/>':'<circle r="'+(selected?4.7:3.1)+'"/>')+'</g>'
 }
 return out+'</svg>'
}
function showPlan(){
 let art='<div class="wheel">'+mapArt(true)
 for(const k of keys){
  const [x,y]=centreOnPlan(k)
  art+='<button class="'+(isPier(k)?'square':'')+'" data-go="'+k+'" aria-label="'+label(k)+'" title="'+label(k)+'" aria-pressed="'+activeKeys(v.key).includes(k)+'" style="left:'+x+'%;top:'+y+'%">'+stations[k].suffix+'</button>'
 }
 art+='<button style="left:50%;top:50%" class="both" data-go="pair" aria-pressed="'+(v.key==='pair')+'">North-east pair</button></div>'
 dialog('Choose a support',art+'<div class="guides"><span>Columns 2–11</span><span>Piers A–F</span></div>'+
  note('Select a mark to open its 3D model. The centre marks follow the historic plan. The arcs are guides. The double shafts at the two east ends are outside this study.')+
  '<div class="row center"><button id="method">Check the plan '+icon('right')+'</button></div>')
 el('method').onclick=showPlanCheck
 on('[data-go]',({go})=>selectKey(go))
 for(const b of modal.querySelectorAll('[data-go]'))b.onkeydown=e=>{
  const n=['ArrowUp','ArrowLeft'].includes(e.key)?-1:['ArrowRight','ArrowDown'].includes(e.key)?1:0
  if(!n)return
  e.preventDefault()
  const k=groupKeys[(groupKeys.indexOf(b.dataset.go)+n+groupKeys.length)%groupKeys.length]
  modal.querySelector('[data-go="'+k+'"]').focus()
 }
}
function showPlanCheck(){
 const sample=plan.checks[2]
 const size=p=>2*p.fit[2]/p.ppm
 const values=plan.checks.map(p=>[p.threshold,unit(size(p),4),mm(p.rms/p.ppm),mm(p.maxDiff/p.ppm)])
 const mean=keys.reduce((r,k)=>r+stations[k].radius,0)/keys.length
 dialog('Reading the ground plan','<p>A circle through the sixteen support centres has a fitted diameter of <b>'+unit(size(sample))+'</b>. This describes the line of supports. The clear opening and the outside of the building have different diameters.</p>'+
  '<h3>Two readings of one drawing</h3><p>'+plate()+' spans two sheets. The model uses a hand reading of '+precise(common.ppm,2)+' pixels per metre. The mean distance from its centre to a support is '+unit(mean)+'.</p>'+
  '<p>For a second reading we fitted a straight line through 17 divisions of the scale bar on the east sheet. They give '+precise(sample.ppm,4)+' pixels per metre at '+plan.dpi+' dpi. We then traced the inside of each closed outline on the west sheet and found its centre.</p>'+
  '<h3>How much does the ink matter?</h3><p>We repeated the calculation at four brightness thresholds. “Spread” gives the root mean square distance of centres from the fitted circle. “Shift” is the largest distance between a hand mark and a repeated reading.</p>'+
  rows(['Threshold','Diameter','Spread','Shift'],values)+
  note('The same historical sheets underlie both readings. Page alignment, paper distortion and ink thickness limit the precision. Neither the spread nor the shift gives the survey accuracy of the church today. The original model retains its own scale.')+
  '<div class="row center"><button id="returnPlan">Choose on plan</button><button id="getPlan">Download CSV</button></div>')
 el('returnPlan').onclick=showPlan
 el('getPlan').onclick=csv
}

// Compare horizontal sections of the two meshes at the same scale.
function profileDialog(){
 const isPair=v.key==='pair',selected=activeKeys(v.key)
 const colors=['#1d6652','#8a512f']
 let svg='<svg class="contours" viewBox="0 0 470 225" role="img" aria-label="Diameter against height above the foot of the shaft"><g stroke="#bdc7ba" fill="none" stroke-width=".8">'
 const x=h=>54+h*109
 const y=d=>192-(d-.975)*691
 for(let h=0;h<3.7;h+=.5)svg+='<path d="M'+x(h)+' 19V192"/>'
 for(let d=1;d<1.22;d+=.05)svg+='<path d="M54 '+y(d)+'H454"/>'
 svg+='</g><g font-size="12" fill="#264c40" text-anchor="middle">'
 for(let h=0;h<3.7;h+=.5)svg+='<text x="'+x(h)+'" y="211">'+h+'</text>'
 for(let d=1;d<1.22;d+=.05)svg+='<text x="26" y="'+(y(d)+4)+'">'+d.toFixed(2)+'</text>'
 svg+='</g>'
 let details=''
 for(const [i,k]of selected.entries()){
  const t=columns[k].trace,a=t[0]
  const pts=t.map(p=>[x(p.y-a.y),y(p.diameter)])
  svg+='<path d="M'+pts.join('L')+'" stroke="'+colors[i]+'" stroke-width="2.2" fill="none"/>'
  const q=stations[k]
  const info=plan.observations[q.n]
  if(info)for(const n of [1,2,3]){
   svg+='<circle cx="'+x(info.at[n])+'" cy="'+y(info.source[n]/1000)+'" r="3.4" fill="'+colors[i]+'" stroke="#fff" stroke-width=".9"/>'
  }
  details+='<details><summary>'+label(k)+' · '+t.length+' sections</summary>'+
    rows(['Height','Diameter','Centre offset'],t.map(p=>[unit(p.y-a.y),mm(p.diameter),mm(Math.hypot(p.x-a.x,p.z-a.z))]))+'</details>'
 }
 dialog(isPair?'Compare shaft profiles':label(v.key)+' in section',
   '<p>'+(isPair?'The foot of no. 3 is broader. Towards the upper end, the moulding on no. 2 interrupts its long taper.':'The curve follows the vertices of the reconstructed shaft.')+'</p>'+
   '<h3>Diameter by height, in metres</h3>'+
   svg+'</svg><div class="keyline">'+selected.map((k,i)=>'<span style="color:'+colors[i]+'">'+label(k)+'</span>').join('')+'</div>'+
   note('Read height from the foot of each shaft along the horizontal axis. The vertical scale exaggerates changes in diameter. '+(stations[v.key]?.n>3?'All dimensions here are inferred.':'Dots show the three published diameters. Their heights on each curve follow the model.'))+
   '<p>Each diameter comes from a circle fitted to 56 distinct vertices at a single height in the tour mesh. The offset tracks the movement of its centre from the foot of the shaft.</p>'+
   details+'<div class="row center"><button id="getSections">Download sections</button></div>')
 el('getSections').onclick=()=>csv(true)
}
const photosList=Object.keys(config.photos)
function photoSet(index){
 if(index==null){
  const key=v.key
  const start=isPier(key)?'pier':key==='pair'||stations[key].n<=3?'halves':
    stations[key].n>=10?'portico':stations[key].n<7?'lit':'doors'
  index=Math.max(0,photosList.indexOf('ring-'+start))
 }
 index=(photosList.length+index)%photosList.length
 const k=photosList[index],p=config.photos[k]
 const credit=source(p.href,p.author)+' · '+safe(p.date)+' · '+source(p.terms,p.license)
 dialog('Around the arcade','<div class="refPhoto"><button id="lastImg" class="round" aria-label="Previous photograph">'+icon('left')+'</button><span>Photograph '+(index+1)+' of '+photosList.length+'</span><button id="moreImg" class="round" aria-label="Next photograph">'+icon('right')+'</button></div>'+
  '<figure><img src="'+media('data/photos/'+k+'.webp')+'" alt="'+safe(p.title)+'"><figcaption>'+safe(p.title)+'<span>'+credit+'</span></figcaption></figure>'+
  note('Source photographs show the setting and the stonework. Their perspective differs from the straight-on model views. Images resized and converted to WebP.'))
 function move(j,b){photoSet(index+j);el(b).focus({preventScroll:true})}
 el('lastImg').onclick=()=>move(-1,'lastImg')
 el('moreImg').onclick=()=>move(1,'moreImg')
}
function help(){
 dialog('Explore the arcade','<p>Select <strong>North-east pair</strong> or the current support name above the model to open the plan. Use the arrows beside it to move around the ring.</p>'+
  '<h3>Look closely</h3><p>Drag to turn the model. Use the hand control or hold <kbd>Shift</kbd> as you drag to move it. Pinch or scroll to zoom. The zoom number restores the whole view. Use the outward arrows for a larger image.</p>'+
  '<p>Choose a detail below the model, or choose just one part in the measurements panel. Stone shows the tour materials. Plaster removes the colour. Relief highlights changes in surface direction.</p>'+
  '<h3>Measure a straight line</h3><p>Turn on the ruler, then tap two points on the model. You can turn the model between taps. The points stay fixed to the stone, even when you turn them out of sight. Pixel precision improves as you zoom in.</p>'+
  '<p>Measurements refer to this reconstruction. Look for the source beside each table. Printed values for columns 2 and 3 determined their model dimensions.</p>'+
  '<h3>Use a keyboard</h3><p>Focus the model. Arrow keys turn it and <kbd>Shift</kbd> with arrows moves it. Use <kbd>+</kbd> and <kbd>−</kbd> to zoom and <kbd>Home</kbd> to reset. Press <kbd>M</kbd> to measure, move the cross with arrows or <kbd>Shift</kbd> and arrows for a single pixel, then press <kbd>Enter</kbd>. Hold <kbd>Alt</kbd> with arrows to turn between points. <kbd>Delete</kbd> clears the points. <kbd>Esc</kbd> closes a tool.</p>')
}
function credits(){
 dialog('Sources and licences','<p>'+book()+', <em>The Church of the Holy Sepulchre in Jerusalem</em>. Pages 28–31 and plates XI and XIX give the numbering, restoration observations and shaft readings. Measurements are transcribed in millimetres.</p>'+
  '<p>'+plate()+', <em>Church of the Holy Sepulchre, Jerusalem</em>. This study uses sixteen support centres from the ground plan.</p>'+
  '<p>The '+source('https://github.com/shmuel310/Holy-Sepulchre','Sacred Atlas project')+' supplies the models and texture maps. Capitals, decorative carving, hidden faces, lighting and stone colours are interpretations. The six piers omit adjoining walls, arches and shared faces.</p>'+
  '<h3>Photographs from Wikimedia Commons</h3>'+photosList.map(k=>{
   const p=config.photos[k]
   return '<p>'+source(p.href,p.title)+' · '+safe(p.author)+' ('+safe(p.date)+') · '+source(p.terms,p.license)+'</p>'
  }).join('')+note('Resized and encoded as WebP. The complete project register below also lists image sources used for materials.')+
  '<h3>Project register and software</h3><details id="register"><summary>Project credits</summary><pre id="creditText"></pre></details>'+
  Object.entries(config.licences).map(([name,s])=>'<details><summary>'+safe(name)+'</summary><pre>'+safe(s)+'</pre></details>').join(''))
 const at=el('creditText')
 el('register').ontoggle=async function(){
  if(this.open&&!at.textContent){
   at.textContent='Opening the project register…'
   try{at.textContent=await textLoader('credits.bin')}catch{at.textContent='The project register could not be loaded.'}
  }
 }
}
