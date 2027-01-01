function download(data,name){
 const url=URL.createObjectURL(data)
 const a=document.createElement('a')
 a.href=url;a.download=name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),45000)
}
function csv(sections=false){
 const only=sections===true
 const rows=[]
 if(only){
  rows.push(['column','row','height_above_shaft_foot_m','height_in_model_m','centre_east_m','centre_north_m','diameter_m','max_radial_residual_m','basis'])
  for(const p of profile.records){
   for(const [i,q]of p.trace.entries())rows.push([p.index,i+1,precise(q.y-p.trace[0].y,6),q.y,q.x,-q.z,q.diameter,q.residual,'fitted to 56 model vertices'])
  }
 }else{
  rows.push(['support','plan_reference','model_centre_east_m','model_centre_north_m','plan_sheet_u_px','plan_sheet_v_px','repeated_u_px','repeated_v_px','repeat_shift_m','measurement','source_mm','model_mm','scope'])
  const sample=plan.checks[2]
  for(const k of keys){
   const q=stations[k],ref=plan.observations[q.n]
   const [u,w]=sample.centres[q.i]
   const line=[label(k),'W. Harvey 1935 Plate I at 356 dpi',precise(q.x,6),precise(-q.z,6),q.u,q.v,precise(u,4),precise(w,4),precise(Math.hypot(u-q.u,w-q.v)/sample.ppm,6)]
   if(ref){
    ref.source.forEach((n,i)=>rows.push([...line,readings[i],n,ref.model[i],'C. Coüasnon 1974 p. 31 used for model']))
   }else if(q.n){
    const p=columns[k]
    for(const [i,n]of [[0,p.rise],[1,p.trace[0].diameter],[3,p.trace.at(-1).diameter]])rows.push([...line,readings[i],'',precise(1000*n,4),'inferred model'])
   }else rows.push([...line,'','','','interpreted pier'])
  }
 }
 const stream=rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
 download(new Blob(['\ufeff',stream],{type:'text/csv;charset=utf-8'}),'rotunda-'+(only?'sections':'supports')+'.csv')
}
function share(){
 const code=shareState()
 dialog('Share this view','<p>'+(local?'Copy this view code. A reader with the offline study can paste it here and choose Open.':'Copy the link to this view, or paste another view below.')+'</p>'+
  '<p><label for="linkText">'+(local?'View code':'View link')+'</label><textarea rows="4" spellcheck="false" id="linkText" maxlength="2048"></textarea></p>'+
  '<div class="row"><button id="copyLink" class="primary">Copy</button><button id="loadLink">Open</button><span id="copied" role="status"></span></div>'+
  note('The view records the support, camera, lighting and labels. To include a ruler measurement, save a PNG.'))
 const field=el('linkText')
 field.value=local?code:location.href.split('#')[0]+code
 el('copyLink').onclick=async()=>{
  field.select()
  try{await navigator.clipboard.writeText(field.value);el('copied').textContent='Copied'}
  catch{el('copied').textContent='Use the copy command.'}
 }
 el('loadLink').onclick=()=>{
  const text=field.value.trim()
  const state=text.includes('#')&&readState(text.slice(text.indexOf('#')))
  if(!state){el('copied').textContent='Check the view code.';return}
  closeRead()
  change(state)
 }
}
// Compose the raster and a vector overlay on an opaque sheet. Copy final
// presentation attributes so SVG data images do not need fonts or network.
async function savePlate(){
 if(!active||busy||!rendered)return
 el('print').disabled=true
 try{
  clearTasks();render(false)
  const key=v.key,flags=v.finish===2
  const {w,h}=rendered
  const out=document.createElement('canvas')
  const factor=Math.min(3,Math.max(1,Math.max(canvas.width/w,1620/w)),3600/h,4096/w)
  const W=out.width=Math.round(w*factor),H=Math.round(h*factor)
  const F=Math.max(77,Math.round(W*.069))
  out.height=H+F
  const g=out.getContext('2d')
  g.fillStyle='#f8f7f1';g.fillRect(0,0,W,H+F)
  const sky=g.createRadialGradient(W*.5,H*.4,0,W*.5,H*.45,.65*Math.hypot(W,H))
  sky.addColorStop(0,flags?'#364741':'#f5f1e6')
  sky.addColorStop(1,flags?'#112923':'#d6d7cd')
  g.fillStyle=sky;g.fillRect(0,0,W,H);g.drawImage(canvas,0,0,W,H)
  const pic=overlay.cloneNode(true)
  pic.setAttribute('width',W);pic.setAttribute('height',H)
  const src=overlay.querySelectorAll('*')
  pic.querySelectorAll('*').forEach((n,i)=>{
   const style=getComputedStyle(src[i])
   for(const css of ['fill','stroke','stroke-width','font-size','font-weight','text-anchor','filter']){
    const value=style.getPropertyValue(css)
    if(value&&!value.includes('url'))n.style.setProperty(css,value)
   }
   n.style.fontFamily='Arial, sans-serif'
  })
  const svg=new XMLSerializer().serializeToString(pic)
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  await img.decode();g.drawImage(img,0,0,W,H)
  g.fillStyle='#153f37';g.font='600 '+Math.round(F*.255)+'px DM, sans-serif'
  g.fillText('Rotunda arcade   /   '+label(key),F*.32,H+F*.43,W-F*.65)
  g.font=Math.round(F*.18)+'px DM, sans-serif'
  g.fillText('Sacred Atlas   ·   Church of the Holy Sepulchre, Jerusalem   ·   Model study   ·   See the source register for credits',F*.32,H+F*.774,W-F*.65)
  const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'))
  if(!blob)throw Error('Missing image')
  download(blob,'rotunda-'+key+'.png')
 }catch(e){console.error(e);tell('The PNG could not be prepared.')}
 finally{el('print').disabled=busy}
}
function exportSpan(){
 if(!active||v.points.length!==2)return
 const [a,b]=v.points.map(active.basis.inverse)
 const d=add(b,a,-1)
 const fixed=x=>x.toFixed(6)
 const rows=[['study','point','model_east_m','model_north_m','model_height_m','length_m','horizontal_m','rise_m','basis']]
 for(const [i,p]of [a,b].entries())rows.push([label(v.key),i?'B':'A',fixed(p[0]),fixed(-p[2]),fixed(p[1]),
   fixed(length3(...d)),fixed(Math.hypot(d[0],d[2])),fixed(d[1]),'model surfaces in the Rotunda frame'])
 download(new Blob([rows.map(r=>r.join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}),'rotunda-span-'+v.key+'.csv')
}
