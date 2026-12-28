// Local x points towards the apse, local z towards the south ledge.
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
export const u0=-1.931,v0=-2.254,angle=-.334
export const northToApse=(u,v)=>[u0+cos(angle)*u+sin(angle)*v,v0-sin(angle)*u+cos(angle)*v]
export const apseToNorth=(x,z)=>[cos(angle)*(x-u0)-sin(angle)*(z-v0),sin(angle)*(x-u0)+cos(angle)*(z-v0)]
export const glassPath=[[-.199,4.468],[-2.459,4.649],[-4.79,4.806],[-6.511,1.599]]
// 23 risers, including the short flight at the head and the two landings.
export const stepX=[998.3,1010.5,1023.5,1048.5,1063.5,1075.5,1088.5,1101,1114,1126.5,1139,1151,1163,1173,1202.5,1213,1225,1239,1252.5,1264.5,1278,1289.5,1304].map(u=>(u-965.1)/39.923+.066)
const count=stepX.length,delta=(chapelY-caveY)/count
export function bottomAt(x){
 if(x<stepX[0]-.16)return chapelY
 if(x>stepX[count-1]+.16)return caveY
 let j=0
 while(j<count-2&&stepX[j+1]<x)j++
 let t=.5+j+(x-stepX[j])/(stepX[j+1]-stepX[j])
 return Math.max(caveY,Math.min(chapelY,chapelY-delta*t))
}
export const stairInner=3.711,stairOuter=5.771,stairEnd=8.555
