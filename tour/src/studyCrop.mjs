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
