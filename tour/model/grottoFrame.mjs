// Local x points into the grotto, local z towards the south ledge.
// We transferred the radius from fig. 3 of Gibson and Taylor. The fit
// to the curved masonry in 15 photographs supplies the scale within
// this frame. A second frame follows the long north wall.
import {helenaX,helenaZ} from './ambulatoryFrame.mjs'
import {caveY,chapelY} from './belowFrame.mjs'
const {cos,sin}=Math
export const skew=.589,origin=[14.35,2.968]
const A=cos(skew),B=sin(skew)
export const grottoX=helenaX+origin[0],grottoZ=helenaZ+origin[1]
export const globalXZ=(x,z)=>[grottoX+A*x+B*z,grottoZ-B*x+A*z]
export const inGrotto=(x,z)=>[(x-grottoX)*A-(z-grottoZ)*B,(x-grottoX)*B+(z-grottoZ)*A]
// Align the independent 15-view altar reconstruction to the photographic
// point cloud by Moshe Caine (Zenodo 10308131, CC BY 4.0). The vertical
// difference of 77 mm lies mostly in the paving. Keep a common floor and
// keep the height of the marble step, with no second change of scale.
// The slab, rail and unobserved parts of the cave remain on the plan frame.
export const apseU=-.608,apseV=-.415,apseSkew=.07046
export const toAltar=(x,z)=>[cos(apseSkew)*(x-apseU)-sin(apseSkew)*(z-apseV),sin(apseSkew)*(x-apseU)+cos(apseSkew)*(z-apseV)]
export const u0=-2.275,v0=-2.494,angle=-.291
export const northToApse=(u,v)=>[u0+cos(angle)*u+sin(angle)*v,v0-sin(angle)*u+cos(angle)*v]
export const apseToNorth=(x,z)=>[cos(angle)*(x-u0)-sin(angle)*(z-v0),sin(angle)*(x-u0)+cos(angle)*(z-v0)]
export const glassPath=[[-.199,4.468],[-2.459,4.649],[-4.79,4.806],[-6.511,1.599]]
// 22 visible drops, with landings after the third and twelfth.
// Adapted from Moshe Caine's point cloud (Zenodo 10308131, CC BY 4.0).
export const stepX=[.915,1.241,1.619,2.6,2.904,3.199,3.489,3.798,4.117,4.417,4.709,5.006,5.712,6.018,6.329,6.638,6.939,7.242,7.548,7.845,8.143,8.421]
export const stepLevel=[0,-.14,-.299,-.443,-.59,-.746,-.891,-1.041,-1.182,-1.328,-1.472,-1.617,-1.759,-1.899,-2.043,-2.191,-2.331,-2.478,-2.62,-2.77,-2.919,-3.068,caveY-chapelY]
const count=stepX.length
export function bottomAt(x){
 if(x<stepX[0]-.16)return chapelY
 if(x>stepX[count-1]+.16)return caveY
 let j=0
 while(j<count-2&&stepX[j+1]<x)j++
 const t=(x-stepX[j])/(stepX[j+1]-stepX[j])
 const h=chapelY+.5*(stepLevel[j]+stepLevel[j+1]+(stepLevel[j+2]-stepLevel[j])*t)
 return Math.max(caveY,Math.min(chapelY,h))
}
export const stairInner=3.711,stairOuter=5.771,stairEnd=8.555
