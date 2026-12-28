// Court coordinates about the axis of the dome over St Helena. The
// long stair falls approximately east. Its local +Z is the side facing
// the visitor approaching from the cupola.
export const originX=68.294, originZ=5.61, yardLevel=3.93
export const faceOrigin=-13.472,faceAngle=1.496
export const nAngle=-1.406, nX=6.354, nZ=1.124
export const stepBase=.214
const {cos,sin,hypot,abs,min,max}=Math
function local(x,z,a){
 return [x*cos(a)-z*sin(a),x*sin(a)+z*cos(a)]
}
export function wallAxes(x,z){return local(x-faceOrigin,z,faceAngle)}
export function annex(x,z){
 let [u,v]=wallAxes(x,z)
 return local(u-nX,v-nZ,nAngle)
}
export function toWall(x,y,z){
 return [nX+cos(nAngle)*x+sin(nAngle)*z,y,nZ-sin(nAngle)*x+cos(nAngle)*z]
}
export function toCourt(x,y,z){
 return [faceOrigin+cos(faceAngle)*x+sin(faceAngle)*z,y,-sin(faceAngle)*x+cos(faceAngle)*z]
}
export const atAnnex=(x,y,z)=>toCourt(...toWall(x,y,z))
function frac(a){return min(1,max(0,a))}
export function courtLevel(x,z){
 let a=frac((-x-2.934)/10.36),b=frac((z-3.658)/11.6),d=frac((x-2.74)/10.4)
 let c=frac((-z-2.975)/10.025)
 // The fall to the drain near the long stair is visible over the entire
 // north-west corner. Outside the threshold lines the grade is inferred.
 let corner=frac((-z-1.712)/4.613)
 let drop=corner*max(0,1-.178*abs(x+7.623))
 let up=frac((x+7.991)/4.7)*frac((-z-7.940)/4.74)
 let f= (.236-.00932*z)*a*.96+.058*a*a*c+.036*b+d*(.211-.00883*z)+.104*c*(1-a)*(1-d)-.288*drop+.163*up+.012*cos(x+z*.416)*sin(z*.303)*max(a,b,c,d)
 // The lane dips under a shallow iron cover, rising again by the
 // steps at the far end. Grade picked from the foot of both walls.
 const fall=frac((z-4.732)/5.824)*frac((x+14.7)/3.442)*frac((3.67-x)/5.14)
 const s=frac((z-15.299)/10.449)
 const grade=-.094+.135*s-.022*frac((-x-2.625)/1.67)+.0141*sin(z*1.288+x*.847)
 let end=frac((z-8.104)/2.934)*frac((-x-9.72)/2.437)
 const base=(f*(1-fall)+grade*fall)*(1-end)-.163*end
 // Fit to multi-view samples over the flagstones. Stairs, threshold
 // stones and the curb along the cistern are above these surfaces.
 const weight=(q,a,b)=>{let t=frac((q-a)/(b-a));return t*t*(3-2*t)}
 const west=weight(x,-4.152,-8.422)*weight(z,-7.343,-3.52)*weight(z,7.353,1.173)
 const lip=max(-.137,-.0682*(x+10.059)+.0087*z+.008*max(0,-z-1.712))+.0094*cos(z*1.757)*sin(x*.511)
 const old=base+(lip-base)*west
 // Six projections of the same drain agree to a few centimetres.
 // Carry the measured northward fall to its collar and taper it under
 // the door and the projecting feet of the cupola.
 const basin=weight(x,-8.056,-6.984)*weight(x,.031,-4.218)*weight(z,-.214,-3.606)*weight(z,-12.599,-8.64)
 const rim=frac((hypot(x,z)-3.12)/1.844)
 const gradeX=max(-.432,-.397-.101*(x+5.397))+.0251*abs(z+6.601)+.0373*max(0,-z-7.197)
 const p=old+(gradeX-old)*basin*rim
 const gradeZ=weight(z,6.581,10.731)*weight(z,18.953,13.331)
 const apron=weight(x,-8.578,-6.283)*weight(x,-1.074,-2.597)
 const u=max(0,x+6.025)
 const lane=-.219+.0114*(z-11.166)+.00949*u*u+.0072*u+.0045*cos(z*4.76+x*3.466)
 return p+(lane-p)*apron*gradeZ
}
