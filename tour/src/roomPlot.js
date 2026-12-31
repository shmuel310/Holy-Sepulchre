// Linked orthographic and photographic views. All input positions are in
// the west chapels' local axes, so positive v points towards St James.
const cap=(x,a,b)=>Math.max(a,Math.min(b,x))
const {sin,cos,PI,hypot}=Math
const unit=x=>Math.round(x*10)/10
const amber='#ffe299',green='#81ded3'
const point=(t,p,r,fill,outline)=>{
 t.beginPath();t.arc(p[0],p[1],r,0,2*PI)
 if(fill){t.fillStyle=fill;t.fill()}
 if(outline){t.strokeStyle=outline;t.lineWidth=1.25;t.stroke()}
}
function pyramid(cam){
 const [f,cx,cy,k]=cam.lens, [r,d,a]=cam.R
 return [[0,0],[cam.width,0],[cam.width,cam.height],[0,cam.height]].map(([u,v])=>{
  const xx=(u-cx)/f,yy=(v-cy)/f
  let z=1
  for(let i=0;i<6;i++)z=1/(1+k*z*z*(xx*xx+yy*yy))
  return cam.eye.map((c,i)=>c+.66*(a[i]+z*(r[i]*xx+d[i]*yy)))
 })
}
const make=()=>({az:-1.113,el:.336,x:0,y:0,z:1})
export function mountPlot(canvas,data,onSelect,onManual,saved){
 const ctx=canvas.getContext('2d',{alpha:false})
 const main=data.name==='john'
 const [x0,x1,y,z0,z1]=main?[3.95,13.10,.094,31.038,40.238]:[3.925,13.125,.103,41.74,47.37]
 const z=(z0+z1)/2,x=(x0+x1)/2
 const floor=[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]]
 const centre=[x+.75,main?3.52:2.94,z],corners=data.cameras.map(pyramid)
 const states=saved||{orbit:make(),plan:make(),pair:make()}
 const pts=data.points
 // Keep remote matches discoverable without compressing the main room.
 function visible(p){return (prefs.outside||p.inRoom)&&(!prefs.only||p.mask&cam.bit)}
 function frameScale(top){
    return Math.max(.01,Math.min((W-20)/(top?12.1:13.5),(H-18)/(top?(main?10.7:7.65):(main?11.65:10.3))))
 }
 function fit(){
    if(mode==='pair'||!W||!H)return
    const st=states[mode],top=mode==='plan'
    const angle=top?0:st.az,tilt=top?PI/2:st.el
    const ca=cos(angle),sa=sin(angle),ce=cos(tilt),se=sin(tilt)
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
    function include([u,v,w]){
     u-=top?8.35:centre[0];v-=top?0:centre[1];w-=centre[2]
     const a=ca*u-sa*w,q=se*(sa*u+ca*w)-ce*v
     l=Math.min(a,l);r=Math.max(a,r);t=Math.min(q,t);b=Math.max(q,b)
    }
    floor.forEach(include)
    for(const p of pts)if(visible(p))include(p.xyz)
    if(prefs.show)for(const camera of data.cameras)include(camera.eye)
    const base=frameScale(top)
    st.z=cap(Math.min((W-42)/(r-l),(H-96)/(b-t))/base,.035,10)
    st.x=-(l+r)*.5*st.z*base/W
    st.y=(top?.015:.022)-(t+b)*.5*st.z*base/H
    bound()
 }
 let prefs=null,mode='orbit',cam,pick=-1,photo=null
 let W=0,H=0,s=1,b=1,turning=false,stamp=0,frame=0,disposed=false
 let marks=[],spots=[]
 const invalid=()=>{if(!frame&&!disposed)frame=requestAnimationFrame(paint)}
 function stroke(q,color,width=1,dash=[]){
  ctx.beginPath()
  q.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v))
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
 }
 function halo(v){
  point(ctx,v,10,null,'#100d08')
  point(ctx,v,8,null,'white')
  point(ctx,v,3,'#fffac8','#4d3019')
 }
 function resize(){
  const r=canvas.getBoundingClientRect()
  if(!r.width||!r.height)return
  W=r.width;H=r.height
  const d=cap(window.devicePixelRatio||1,1,2.5)
  canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  invalid()
 }
 function actual(){
  const state=states.pair
  b=Math.min(W/cam.width,H/cam.height)*state.z
  const w=cam.width*b,h=cam.height*b
  const u=(W-w)*.5+state.x*W,v=(H-h)*.5+state.y*H
  if(!photo||!photo.naturalWidth)return
  ctx.drawImage(photo,u,v,w,h)
  if(!prefs.dots)return
  ctx.fillStyle='#0c0e17'+(cam.observations.length>700?'48':'25')
  ctx.fillRect(u,v,w,h)
  const r=cap((W+H)/700,1,2.4)
  for(const ob of cam.observations){
   const p=pts[ob.id]
   if(!p.inRoom&&!prefs.outside)continue
   const a=u+w*ob.u,c=v+h*ob.v
   if(a<0||a>W||c<0||c>H)continue
   const pt=[a,c,ob.id];marks.push(pt)
   point(ctx,pt,r,p.inRoom?amber:green,'#26221ccc')
  }
  const chosen=marks.find(p=>p[2]===pick)
  if(chosen)halo(chosen)
 }
 function spatial(state){
  const top=mode==='plan',angle=top?0:state.az,tilt=top?PI/2:state.el
  const ca=cos(angle),sa=sin(angle),ce=cos(tilt),se=sin(tilt)
  s=state.z*frameScale(top)
  const dx=W*(.5+state.x),dy=H*((top?.485:.478)+state.y)
  const X=top?8.35:centre[0],Y=top?0:centre[1],Z=centre[2]
  const map=([u,v,w])=>{
   u-=X;v-=Y;w-=Z
   const back=sa*u+ca*w
   return [dx+s*(ca*u-sa*w),dy+s*(se*back-ce*v),ce*back+se*v]
  }
  const path=(p,col,width=1,dash=[])=>stroke(p.map(map),col,width,dash)
  const outline=[...floor,floor[0]]
  const grid='#e1cb9422'
  if(!top)for(const [u,,v] of floor)path([[u,y,v],[u,data.bounds[1][1],v]],'#ffe4af46',.9,[3,4])
  ctx.beginPath()
  outline.map(map).forEach(([a,c],i)=>i?ctx.lineTo(a,c):ctx.moveTo(a,c))
  ctx.fillStyle='#a08c5116';ctx.fill()
  for(let i=x0+1;i<x1;i++)path([[i,y,z0],[i,y,z1]],grid,.8)
  for(let i=z0+1;i<z1;i++)path([[x0,y,i],[x1,y,i]],grid,.8)
  path(outline,'#c9b99899',1.2)
  const label=(t,q,align='center')=>{
   ctx.font='500 '+(W>440?'12':'10')+'px Sans, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle'
   const a=ctx.measureText(t).width
   ctx.fillStyle='#171a1ddd';ctx.fillRect(q[0]-(align==='center'?a*.5:0)-3,q[1]-8,a+6,16)
   ctx.fillStyle='#f4e8cc';ctx.fillText(t,q[0],q[1])
  }
  if(top&&s>13){
    label((x1-x0).toFixed(2)+' m',map([x,0,z1+.51]))
    label((z1-z0).toFixed(2)+' m',map([x0-1.03,0,z]))
  }
  if(prefs.show){
   const corners2=corners[cam.slot],face=map(cam.eye)
   const poly=corners2.map(map)
   for(const end of poly)stroke([face,end],green+'c6',1.2)
   stroke([...poly,poly[0]],green,1.4)
   const end=map(cam.eye.map((v,i)=>v+2.05*cam.R[2][i]))
   stroke([face,end],green,1,[2.5,3])
   if(pick>=0&&pts[pick]){
    for(const j of data.cameras)if(pts[pick].mask&j.bit)path([j.eye,pts[pick].xyz],j===cam?'#fff5b9cc':'#9ddbd972',j===cam?1.3:1)
   }
  }
  const d=cap(Math.pow(s,.52)*.149,.85,2.6)
  for(let i=0;i<pts.length;i++){
   const p=pts[i],lit=p.mask&cam.bit
   if(!visible(p))continue
   const q=map(p.xyz)
   if(q[0]<-3||q[0]>W+3||q[1]<-3||q[1]>H+3)continue
   q.push(i);marks.push(q)
  }
  marks.sort((a,b)=>a[2]-b[2])
  const selected=[]
  for(const q of marks){
   const p=pts[q[3]],lit=p.mask&cam.bit
   if(lit){selected.push(q);continue}
   ctx.fillStyle=p.inRoom?p.fill:'#f7907d'
   ctx.globalAlpha=p.inRoom?.7:1
   ctx.fillRect(q[0]-d,q[1]-d,2*d,2*d)
  }
  ctx.globalAlpha=1
  for(const q of selected){
   const p=pts[q[3]]
   point(ctx,q,d*1.48,p.inRoom?amber:'#f7907d')
  }
  if(prefs.show){
   for(const camera of data.cameras){
    const pt=map(camera.eye)
    pt.push(camera.slot)
    spots.push(pt)
    if(camera!==cam)point(ctx,pt,W>420?3.4:2.8,'#1a2529',green)
   }
   const pos=map(cam.eye)
   point(ctx,pos,6,green,'#0b3338')
   point(ctx,pos,2.35,'#142425')
   pos[1]+=18
   label(String(cam.slot+1).padStart(2,'0'),pos)
  }
  if(pick>=0)halo(map(pts[pick].xyz))
  // Screen length of the projected unit vector of the viewing plane.
  const L=[.1,.2,.5,1,2,5,10,20,50].filter(a=>a*s<Math.min(118,W*.28)).pop()||.1
  const y0=H-20,xA=16,xB=xA+L*s
  stroke([[xA,y0-4],[xA,y0],[xB,y0],[xB,y0-4]],'#f8edda',1.25)
  label(unit(L)+' m',[xA,y0-14],'left')
 }
 function paint(t){
  frame=0
  if(!prefs||!W||!H||disposed)return
  const st=states[mode]
  if(turning&&mode==='orbit'){
   if(stamp)st.az+=Math.min(t-stamp,60)*.000223
   stamp=t;invalid()
  }
  ctx.fillStyle='#171b1f';ctx.fillRect(0,0,W,H)
  marks=[];spots=[]
  if(mode==='pair'){actual();return}
  const g=ctx.createRadialGradient(W*.55,H*.4,0,W*.52,H*.48,Math.max(W*.65,H*.67))
  g.addColorStop(0,'#2a302f');g.addColorStop(1,'#14191d')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  spatial(st)
 }
 const pointers=new Map()
 let moved=false,last=null
 const xy=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 const gesture=()=>{
  const [p,q]=pointers.values()
  return !q?p&&[p[0],p[1],0]:[(p[0]+q[0])/2,(p[1]+q[1])/2,hypot(p[0]-q[0],p[1]-q[1])]
 }
 function bound(){
  const state=states[mode],limit=state.z*(mode!=='pair'&&prefs.outside?11:.86)
  state.x=cap(state.x,-limit,limit);state.y=cap(state.y,-limit,limit)
  state.el=cap(state.el,-1.48,1.48);invalid()
 }
 function zoom(ratio,u=W/2,v=H/2){
  const st=states[mode],z=st.z
  st.z=cap(z*ratio,mode!=='pair'&&prefs.outside?.035:.35,10)
  const a=st.z/z
  st.x=st.x*a+(u/W-.5)*(1-a)
  st.y=st.y*a+(v/H-.5)*(1-a)
  bound()
 }
 function action(key){
  if(key==='reset'){states[mode]=make();invalid()}
  else if(key==='fit')fit()
  else zoom(key==='plus'?1.3:1/1.3)
 }
 function tap(u,v){
  let best=15,chosen
  for(const [a,b,,i] of spots){
    const d=hypot(u-a,v-b)
    if(d<best){best=d;chosen=['cam',i]}
  }
  if(!chosen){
   best=13
   for(const p of marks){
    const d=hypot(u-p[0],v-p[1])
    if(d<best){best=d;chosen=mode==='pair'?['pair',p[2]]:['pick',p[3]]}
   }
  }
  if(chosen)onSelect(...chosen)
  else onSelect('pick',-1)
 }
 canvas.onpointerdown=e=>{
   if(!e.isPrimary&&pointers.size===0||e.button!==0)return
   canvas.setPointerCapture(e.pointerId);onManual()
   pointers.set(e.pointerId,xy(e))
   moved=pointers.size>1
   last=gesture()
 }
 canvas.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return
   pointers.set(e.pointerId,xy(e))
   const [u,v,r]=gesture(),du=u-last[0],dv=v-last[1],p=states[mode]
   if(!moved&&hypot(du,dv)<4)return
   moved=true
   if(r>1&&last[2]>1)zoom(r/last[2],u,v)
   if(r||mode!=='orbit'||e.shiftKey){p.x+=du/W;p.y+=dv/H}
   else{p.az-=du*.012;p.el+=dv*.01}
   bound();last=[u,v,r]
 }
 function end(e){
   if(!pointers.delete(e.pointerId))return
   if(!moved&&e.type==='pointerup'&&pointers.size===0)tap(...xy(e))
   moved=true;last=gesture()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
 canvas.onwheel=e=>{
   if(e.ctrlKey||e.metaKey)return
   e.preventDefault()
   onManual();zoom(Math.exp(cap(-e.deltaY*.0018,-.42,.42)),...xy(e))
 }
 canvas.onkeydown=e=>{
   if(e.ctrlKey||e.altKey||e.metaKey)return
   const dx=+(e.key==='ArrowRight')-+(e.key==='ArrowLeft')
   const dy=+(e.key==='ArrowDown')-+(e.key==='ArrowUp')
   const st=states[mode]
   if(dx||dy){
    if(mode==='orbit'&&!e.shiftKey){st.az+=dx*.15;st.el-=dy*.13}
    else{st.x-=dx*.07;st.y-=dy*.07}
    bound()
   }
   else if(e.key==='+'||e.key==='=')action('plus')
   else if(e.key==='-')action('minus')
   else if(e.key==='Home'||e.key==='0'){action('reset');onSelect('pick',-1)}
   else if(e.key.toLowerCase()==='f'&&mode!=='pair')fit()
   else if(marks.length&&['PageUp','PageDown',',','.','Enter'].includes(e.key)){
    // Travel only among visible points, in a predictable order even while rotating.
    const ids=marks.map(p=>p[mode==='pair'?2:3]).sort((a,b)=>a-b)
    const i=ids.indexOf(pick),d=e.key==='PageUp'||e.key===','?-1:1
    if(e.key==='Enter'&&mode==='pair')onSelect('pair',i<0?ids[Math.floor(ids.length/2)]:pick)
    else onSelect('pick',ids[i<0?(d>0?0:ids.length-1):(i+ids.length+d)%ids.length])
   }
   else return
   onManual();e.stopPropagation();e.preventDefault()
 }
 const watch=new ResizeObserver(resize)
 resize();watch.observe(canvas)
 return {
  configure(p){
    if(cam&&cam!==p.cam)states.pair=make()
    if(prefs?.outside&&!p.outside)for(const key of ['orbit','plan']){
     const q=states[key]
     if(q.z<.35||Math.max(Math.abs(q.x),Math.abs(q.y))>.86*q.z)states[key]=make()
    }
    prefs=p;cam=p.cam;mode=p.mode
    invalid()
  },
  action,turn(on){stamp=0;turning=on;invalid()},
  state(){return states},
  pick(i){pick=i;invalid()},
  photo(img){photo=img;invalid()},
  dispose(){
   disposed=true
   watch.disconnect();cancelAnimationFrame(frame)
   canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=canvas.onwheel=canvas.onkeydown=null
  }
 }
}
