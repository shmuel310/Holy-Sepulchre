// Leave the ordinary tour lens alone. The still-image workers limit
// their aspect ratios. If a window falls outside that range, take the
// *same* central field from the tour and the ray-traced camera.
export function studyCrop(view,width,height){
 const a=view.aspect,aspect=Math.max(.28,Math.min(3.56,a))
 if(a===aspect)return {spec:view,x:0,y:0,w:width,h:height}
 const sx=Math.min(1,aspect/a),sy=Math.min(1,a/aspect)
 const fov=sy===1?view.fov:Math.atan(Math.tan(view.fov*Math.PI/360)*sy)*360/Math.PI
 const sourceLens={aspect:a,fov:view.fov}
 return {spec:{...view,sourceLens,aspect,fov},x:width*(1-sx)*.5,y:height*(1-sy)*.5,w:width*sx,h:height*sy}
}

// The same image fraction in both directions keeps the source aspect.
// Clip the magnified image against the inspection pane before fitting the
// largest matching rectangle. A crop never extends into the letterbox.
export function detailBox(x,y,width,height,W,H){
 const l=Math.max(0,x),r=Math.min(W,x+width)
 const t=Math.max(0,y),b=Math.min(H,y+height)
 const side=Math.min((r-l)/width,(b-t)/height)
 if(!(side>=1/32-1e-7&&side<.98))return null
 return {u:((l+r)*.5-x)/width,v:((t+b)*.5-y)/height,side}
}

// Compose subsequent framings in original camera coordinates. Retain no
// transformed screen pixels or incremental camera rotations. Bounds are in
// fractions of the *unmagnified*, aspect-limited study plane.
export function nestDetail(parent,box){
 if(!box)return null
 const scale=parent?.side??1
 const side=box.side*scale
 if(!(side>=1/32-1e-9&&side<=1))return null
 const u=parent?parent.u+(box.u-.5)*scale:box.u
 const v=parent?parent.v+(box.v-.5)*scale:box.v
 if(!(Math.min(u,v,1-u,1-v)>=side*.5-1e-9))return null
 return {u,v,side}
}

// Shift the optical centre, leaving the camera basis, tip, near plane and
// focus distance untouched. The projection is relative to the unshifted
// tour lens before either the extreme-aspect clamp or the user's zoom.
export function detailLens(fov,aspect,{u,v,side}){
 const {spec}=studyCrop({fov,aspect},1,1)
 const sx=Math.min(1,spec.aspect/aspect),sy=Math.min(1,aspect/spec.aspect)
 const offset=[(2*u-1)/side,(1-2*v)/side]
 const half=Math.tan(fov*Math.PI/360)*side
 return {viewFov:Math.atan(half)*360/Math.PI,dx:offset[0]*sx,dy:offset[1]*sy,offset,
   detail:{u,v,side,aspect:spec.aspect,fov:spec.fov}}
}
