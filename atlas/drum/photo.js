// A rectified pixel increases towards the viewer's left in the survey files.
// Flip both the displayed photograph and its overlay to face the inner wall.
const row=()=>study.rows[v.i]
const photo=()=>images[v.i][v.j]
const isGate=()=>v.i===gate.bay
const inferred=()=>!row().passed&&!cfg.extra[v.i]?.matches?.length&&!isGate()
const kindOf=i=>i===gate.bay?'door':study.rows[i].passed?'primary':cfg.extra[i]?.matches?.length?'extra':'shared'
const names={primary:'Measured pairs',extra:'Supplementary',shared:'Inferred',door:'Doorway'}
const pairs=i=>cfg.relief.hits[i].length?cfg.relief.hits[i]:cfg.extra[i]?.matches||[]
const med=a=>{const s=a.slice().sort((a,b)=>a-b),n=s.length;return n?(s[(n-1)>>1]+s[n>>1])/2:0}
const mm=x=>Math.round(1000*x)+' mm'
const esc=t=>String(t).replace(/[&"<>']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s])
const href=(url,text,title='')=>'<a target="_blank" rel="noopener" href="'+esc(url)+'" title="'+esc(title||text)+'">'+esc(text)+'</a>'
const meta=k=>cfg.originals[k].source
const byline=k=>{
 const [title,name,year,url,license,terms]=meta(k)
 return href(url,name.split(' from ')[0],title+' · '+year)+' <i></i> '+(terms?href(terms,license):esc(license))
}
const profile5=[.856,1.289,0]
const fitted=[model.inner,model.outer,model.offset]
const crown=([w,B,o])=>sqrt(w*(w+2*o))
function outline(p,position,shape,extent){
 const [X,Y]=position
 const P=(x,y)=>[(1.8+X+x)*p.ppm,(p.top-(y+Y))*p.ppm]
 let body=''
 for(const width of shape.slice(0,2)){
   const o=shape[2],a=Math.acos(o/(width+o))
   const arc=Array.from({length:81},(_,j)=>{
     const t=(j-40)/40,b=(1-abs(t))*a
     return P(Math.sign(t)*((width+o)*cos(b)-o),(width+o)*sin(b))
   })
   if(width===shape[0]){
     arc.unshift(P(-width,-extent))
     arc.push(P(width,-extent))
   }
   body+='<polyline class="arch" points="'+arc.map(([x,y])=>x.toFixed(3)+','+y.toFixed(3)).join(' ')+'"/>'
 }
 return body
}
// Project a point at depth d onto the cylinder used for the rectified
// photograph, keeping the measured ray from the calibrated camera centre.
function onPhoto(p,i,t,h,d,offset=[0,0]){
 const R=study.radius,S=p.ppm
 const a=t/R+angle(i)-.745*rad
 const [x0,h0,z0]=add(cfg.eyes[p.camera],[.18,0,.074],-1)
 const q=x0*sin(a)+z0*cos(a),u=z0*sin(a)-x0*cos(a)
 const r=R+d,target=R+p.distance
 const f=(r-target)*(r+target),b=r*(r-q)
 const z=-f/(b+sqrt(max(0,b*b-f*((r-q)**2+u*u))))
 return [S*(1.8+t+R*atan2(z*u,r+z*(r-q)))+offset[0],S*(p.top-h-z*(h-h0))+offset[1]]
}
// Use the same cylindrical ray equation as gate.py for point positions.
// This works in the original tangent grid, before mirroring for display.
function doorPoints(p,j){
 const {lintel,offsets,marks,beam}=gate
 const ref=marks.map(([[x,y],l,r])=>[(2*x+l+r)/4,y])
 const origin=ref.reduce((s,q)=>[s[0]+q[0]/5,s[1]+q[1]/5],[0,0])
 const S=p.ppm
 const anchor=[origin[0]/S-1.8,p.top-origin[1]/S]
 function project(x,y,depth){
   return onPhoto(p,gate.bay,anchor[0]+x,anchor[1]+y,depth,offsets[j])
 }
 const ends=[-1,1].map(side=>project(lintel[0]+lintel[3]*.5*side,lintel[1],lintel[2]))
 const modelRail=[-1,0,1].map(side=>project(model.inner*side,beam[0],beam[1]))
 return {ref:ref[j],ends,rail:modelRail}
}
function photographOverlay(){
 const p=photo(),svg=$('tracing'),lines=$('lines')
 const profile=cfg.profiles[v.i],check=cfg.checks[v.i],entry=gate.marks[v.j]
 let label='',shape,base,extra=''
 const line=(p,q,kind='hint')=>'<path class="'+kind+'" d="M'+p.join(' ')+'L'+q.join(' ')+'"/>'
 const dot=(p,kind='pick')=>'<circle class="'+kind+'" cx="'+p[0]+'" cy="'+p[1]+'" r="5.5"/>'
 if(isGate()){
   const {ref,ends,rail}=doorPoints(p,v.j)
   label=original()?'Original outline':entry[3]?'Doorway fit':'Crown & jambs'
   shape=original()?profile5:fitted
   base=[ref[0]/p.ppm-1.8,p.top-ref[1]/p.ppm-crown(fitted)]
   if(!original()&&entry[3]){
     const [side,x,y]=entry[3]
     extra+=line(ends[side<0?0:1],ends[side<0?1:0],'lintel')
     extra+=line(rail[0],rail[1],'beam')+line(rail[1],rail[2],'beam')
     extra+=dot([x,y])+dot([rail[1][0],entry[4]])
   }
   extra+=dot(entry[0])
   for(const x of entry.slice(1,3))extra+=line([x,ref[1]+201],[x,ref[1]+292],'tick')
 }else if(profile){
   let test=v.j===1
   const checkId=original()?0:2
   const [dx,dy]=test?check.scores[checkId]:[0,0]
   base=[profile[0]+dx,profile[1]+dy]
   shape=original()?profile5:test?check.estimates:profile.slice(2)
   label=original()?'Original outline':test?'Check outline':'Fitted outline'
 }else if(pairs(v.i).length){
   label='Sample strips'
   for(const [j,[left,right]]of study.strips.entries()){
     const depth=med(pairs(v.i).map(r=>r.strips[j].depth))
     const edge=h=>Array.from({length:17},(_,n)=>onPhoto(p,v.i,left+(right-left)*n/16,h,depth))
     const polygon=[...edge(19.06),...edge(16.45).reverse()]
     extra+='<polygon class="'+(j===1?'middle':'flank')+'" points="'+polygon.map(q=>q.join(',')).join(' ')+'"/>'
   }
 }else label='No fit'
 lines.disabled=inferred()
 lines.setAttribute('aria-pressed',v.lines&&!inferred())
 lines.innerHTML=icon('layers')+label
 svg.setAttribute('viewBox','0 0 '+p.w+' '+p.h)
 svg.innerHTML=(shape?outline(p,base,shape,isGate()?2.21:2.07):'')+extra
 svg.classList.toggle('original',original())
 svg.style.visibility=v.lines?'visible':'hidden'
}
let photoShift=[0,0],photoScale=1,photoVersion=0
function placePhoto(){
 const frame=$('frame'),parent=$('photoStage')
 const {w,h}=photo()
 const width=parent.clientWidth,height=parent.clientHeight
 const ratio=min(width/w,height/h),a=w*ratio,b=h*ratio
 const bound=(v,k)=>clamp(v,-max(0,k),max(0,k))
 photoShift=[bound(photoShift[0],(a*photoScale-width)*.5),bound(photoShift[1],(b*photoScale-height)*.5)]
 frame.style.width=a+'px';frame.style.height=b+'px'
 frame.style.transform='translate(-50%,-50%) translate('+photoShift[0]+'px,'+photoShift[1]+'px) scale('+photoScale+')'
 splitImage()
 $('closer').disabled=photoScale>=4
 $('further').disabled=photoScale<=1
}
function zoomPhoto(factor=0){
 photoScale=factor?clamp(photoScale*factor,1,4):1
 if(!factor)photoShift=[0,0]
 placePhoto()
}
const inGallery=()=>document.body.classList.contains('photo-full')
function fillPhoto(){
 const p=photo(),image=$('photo'),k=p.camera,token=++photoVersion
 $('alignedModel').hidden=true
 const options=images[v.i]
 $('pictures').innerHTML=options.length===1?'<span>1 view</span>':options.map((m,i)=>
  '<button aria-label="Photograph '+(i+1)+' of '+options.length+'" title="'+esc(meta(m.camera)[1])+'" data-photo="'+i+'" aria-pressed="'+(v.j===i)+'">'+(i+1)+'</button>').join('')
 $('missing').hidden=true
 $('frame').style.visibility='hidden'
 image.alt='Bay '+(v.i+1)+' seen from inside the Rotunda. '+(isGate()?'Doorway and return in the masonry.':'Rectified detail of a blind arch.')+' Photograph by '+meta(k)[1]+'.'
 image.onload=()=>{
   if(token!==photoVersion)return
   $('frame').style.visibility=''
   zoomPhoto()
 }
 image.onerror=()=>{if(token===photoVersion)$('missing').hidden=false}
 image.src=media('drum/'+p.name)
 $('credit').innerHTML=byline(k)
 $('panorama').href='rotunda.html#view?camera='+(['onion17','onion18','onion19','onion20','onion21','onion22','onion23','fac31','onion9','edc10','onion11','onion12','onion13'].includes(k)?k:'onion17')
 photographOverlay()
 zoomPhoto()
}
function changePhoto(j){
 const n=images[v.i].length
 v.j=(n+j)%n
 const restore=$('pictures').contains(document.activeElement)
 fillPhoto()
 if(v.match)queue(false)
 if(restore)$('pictures').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
 if($('drawer').open&&currentPage==='evidence')showPage('evidence')
 address()
}
