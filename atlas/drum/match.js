// Project the actual triangles into a rectified camera view. This is a
// rendering comparison. No image texture is transferred into the model.
function alignment(p=photo(),i=v.i,j=v.j,local=v.aligned){
 const R=study.radius
 let shift=0,lift=0,depth=0,offset=[0,0]
 if(local){
   depth=p.distance
   if(i===gate.bay){
     const refs=gate.marks.map(([[x,y],l,r])=>[(2*x+l+r)/4,y])
     shift=refs.reduce((a,b)=>a+b[0],0)/(refs.length*p.ppm)-1.8
     lift=p.top-refs.reduce((a,b)=>a+b[1],0)/(refs.length*p.ppm)-model.stem-crown(fitted)
     offset=gate.offsets[j]
   }else if(cfg.profiles[i]){
     const [dx,dy]=j===1?cfg.checks[i].scores[2]:[0,0]
     shift=cfg.profiles[i][0]+dx
     lift=cfg.profiles[i][1]+dy-model.stem
   }
 }
 const yaw=-.745*rad+shift/R
 const E=cfg.eyes[p.camera],C=cos(yaw),S=sin(yaw)
 const x=E[0]-.18,z=E[2]-.074
 const eye=add([C*x-S*z,E[1]-lift,C*z+S*x],polar(angle(i),depth,0),-1)
 return {shift,lift,depth,offset,eye,reference:E,origin:p.top+offset[1]/p.ppm-E[1]}
}
// The row at y on a ray is E.y + range * (origin - y / ppm).
// XZ is a ray from E through a sample on the rectification cylinder.
function filmColumn(p,fit,i,x){
 const R=study.radius
 const a=angle(i)+((x-fit.offset[0])/p.ppm-1.8-fit.shift)/R
 const target=add(polar(a,R+p.distance,0),polar(angle(i),fit.depth,0),-1)
 const u=target[0]-fit.eye[0],w=target[2]-fit.eye[2],d=u*u+w*w
 return [u,w,1/d,sqrt(d)]
}
function renderPhoto(){
 const p=photo(),W=p.w,H=p.h,S=1370
 if(W>1024)throw Error('Column limit exceeded')
 const {pixels,visible,vertices}=scene.prepare(W,H,S,true)
 const buffer=wasm.memory.buffer
 const {columns,registration,starts}=scene
 const fit=alignment()
 const light=axes(angle(v.i)+PI-39*rad,29*rad)
 const cam=axes(angle(v.i)+PI,0)
 const fill=axes(angle(v.i)+PI+119*rad,32*rad).z
 // The unflipped grid has positive x to the right along the increasing angle.
 const off=scene.frame/4,floats=new Float32Array(buffer)
 const target=polar(angle(v.i),10.36,18.67),k=S/12.72
 new Uint32Array(buffer).set([vertices,visible,W,H,S,1,0,0],off)
 floats.set([...scale(cam.x,-1),...cam.y,...cam.z,0,0,p.ppm,
   ...light.x,...light.y,...light.z,S/2-dot(target,light.x)*k,S/2+dot(target,light.y)*k,k,
   ...norm(add(cam.z,light.z)),...fill,1.025],off+8)
 floats.set([...fit.eye,fit.origin,p.ppm],registration/4)
 for(let x=0;x<W;x++)floats.set(filmColumn(p,fit,v.i,x),columns/4+x*4)
 wasm.cylinder(columns,registration,starts)
 const overlay=$('alignedModel')
 if(overlay.width!==W||overlay.height!==H){overlay.width=W;overlay.height=H}
 overlay.getContext('2d',{willReadFrequently:true}).putImageData(new ImageData(new Uint8ClampedArray(buffer,pixels,4*W*H),W,H),0,0)
}
// Recalculate the divider for the visible part of the photograph after
// zooming or panning. At either extreme leave a reachable handle.
function splitImage(){
 if(!v.match)return
 const clip=$('photoStage').getBoundingClientRect(),frame=$('frame').getBoundingClientRect()
 const a=max(clip.left,frame.left),b=min(clip.right,frame.right)
 if(b<=a)return
 const pos=a+v.mix*(b-a),bar=$('division'),handle=$('wipe')
 bar.style.left=pos-clip.left+'px'
 bar.style.top=max(frame.top-clip.top,0)+'px'
 bar.style.bottom=max(clip.bottom-frame.bottom,0)+'px'
 handle.style.left=clamp(pos,clip.left+22,clip.right-22)-pos+'px'
 handle.setAttribute('aria-valuenow',Math.round(v.mix*100))
 handle.setAttribute('aria-valuetext',Math.round(v.mix*100)+'% photograph, '+Math.round((1-v.mix)*100)+'% model')
 const x=clamp(100*(pos-frame.left)/frame.width,0,100)
 $('alignedModel').style.clipPath='inset(0 '+x+'% 0 0)'
 $('tracing').style.clipPath='inset(0 0 0 '+(100-x)+'%)'
}
let matchKey=''
function matchControls(){
 const active=v.match&&loaded
 $('compare').setAttribute('aria-pressed',active)
 $('compare').querySelector('span').textContent=active?'Photo only':'Compare 3D'
 $('compare').title=active?'Return to photograph':'Show the 3D model through this camera'
 $('matchBar').hidden=$('division').hidden=$('alignedModel').hidden=!active
 $('tracing').style.clipPath=''
 const available=!inferred()
 $('align').disabled=!available
 $('align').setAttribute('aria-pressed',available&&v.aligned)
 $('align').textContent=!available||!v.aligned?'Camera only':isGate()?'Crown fit':cfg.profiles[v.i]?'Arch fit':'Wall fit'
 $('align').title=available?'Toggle the local placement of both models':'No local placement is available'
 $('swap').title=original()?'Show the estimate':'Show Version 5.1'
 $('swap').textContent=original()?'3D · 5.1':'3D · Estimate'
 $('swap').setAttribute('aria-label',closed()+'. Switch 3D profile')
 if(active)splitImage()
}
function drawMatch(){
 matchControls()
 if(!v.match)return
 const key=photo().name+'-'+v.version+'-'+v.aligned
 if(key===matchKey)return
 renderPhoto()
 matchKey=key
}
function setMix(x){
 v.mix=clamp(x,0,1)
 splitImage()
 address()
}
const wipe=$('wipe')
function slide(e){
 const clip=$('photoStage').getBoundingClientRect(),frame=$('frame').getBoundingClientRect()
 const a=max(clip.left,frame.left),b=min(clip.right,frame.right)
 if(b>a)setMix((e.clientX-a)/(b-a))
}
wipe.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 e.preventDefault()
 wipe.setPointerCapture(e.pointerId)
 wipe.focus({preventScroll:true})
})
wipe.addEventListener('pointermove',e=>{
 if(wipe.hasPointerCapture(e.pointerId))slide(e)
})
wipe.addEventListener('keydown',e=>{
 const select={Home:0,End:1,ArrowLeft:v.mix-.05,ArrowRight:v.mix+.05,ArrowUp:v.mix+.05,ArrowDown:v.mix-.05}
 if(!Object.hasOwn(select,e.key))return
 e.preventDefault()
 setMix(select[e.key])
})
