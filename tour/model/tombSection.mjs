// Published model of the cleared floor by NTUA. Values in the
// nominal 3.5× / -90 degree study frame (see sections.py).
// Figures read from published material cannot supply millimetric control.
import {tombFrame,tombWall} from './measures.mjs'
const {sin,cos,hypot,max,min,PI}=Math
const frame=tombFrame,C=cos(frame.yaw),S=sin(frame.yaw)
export const localTomb=([x,z])=>[(x-frame.x)*C-(z-frame.z)*S,(x-frame.x)*S+(z-frame.z)*C]
export const globalTomb=([x,z])=>[frame.x+x*C+z*S,frame.z+z*C-x*S]
export const burialWalls=tombWall.map(localTomb)
// x and z in the rotated room. Front edge slopes slightly away from the
// visitor as it approaches the doorway to the east.
export const bedEdge=x=>.077-.015*x
export const benchBack=x=>-.703-.009*x
export const cornerFace=z=>[-.777+.013*z,.778+.016*z]
export const splitAt=z=>-.009-.018*z
export const plateAt=(s,t)=>[s,bedEdge(s)*(1-t)+benchBack(s)*t]
export const slabDatum=.668
export const sideLip=1.006
export const imageRail=1.074
