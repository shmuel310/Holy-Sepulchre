// Continuous path between the parvis and the roof. Altars are viewed
// through their openings. Stay on the visitor side of both sets of rails.
import {originX,originZ,yardLevel,courtLevel} from '../model/roofFrame.mjs'
import {entranceX,entranceZ,exitX,exitZ,landingDepth,exitLevel,low,high,stairZ,footX,lastX,tread,rise,turnX} from '../model/passageFrame.mjs'
const {abs,min,max,hypot}=Math
const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x))
function t(x,a,b){
 let u=clamp((x-a)/(b-a))
 return u*u*(3-2*u)
}
// Used by the visibility and exposure code at the two daylight thresholds.
export function inPassage(x,y,z){
 return x>31.363&&x<57.052&&z>16.756&&z<30.086&&(
   x<=39.655&&z>23.246&&y<8.23||
   x>38.377&&z<=24.724&&y>2.47||
   x>39.583&&x<43.398&&z>24.612&&y<4.51)
}
export function passageExposure(x,z){
 if(x<34.47)return 1.026+.422*t(x,31.797,34.467)
 if(x>55.242)return 1.396-.378*t(landingDepth(x,z),1.055,-.24)
 return 1.448-.052*t(x,40.614,43.127)
}
export function passageHead(x,z,eye){
 let h=eye
 // Leave space for the frame as well as the masonry at either end.
 if(abs(z-entranceZ)<.68){
   h-=max(0,h-1.557)*t(x,31.961,32.334)*t(x,34.037,33.472)
 }
 if(z<18.51&&x>52.173){
   let a=t(x,52.308,52.939)*t(x,54.045,53.596)
   h-=max(0,h-1.536)*a
 }
 if(x>55.29&&z>15.67&&z<18.57){
    let d=landingDepth(x,z)
    h-=max(0,h-1.251)*t(d,-.937,-.311)*t(d,1.043,.527)*t(x,55.29,55.814)
 }
 return h
}
export function passageName(x,z){
 if(x>55.443)return 'Monastery threshold'
 if(x>38.431&&z<21.993)return 'Four Living Creatures'
 if(x>39.41||z<24.66)return 'Chapel stair'
 return 'St Michael'
}
// undefined hands the sample back to the main surface. null stops motion.
export function passageFloor(x,z,hint){
 if(x<30.777||x>57.026||z<15.36||z>30.012)return
 const rect=(a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d
 if(rect(30.778,33.728,27.533,28.031)){
    if(x>32.471&&z>27.962&&x<33.59)return null
    return .012+.077*t(x,32.167,32.451)+.054*t(x,32.533,32.886)
 }
 if(rect(33.59,36.384,24.723,29.735)){
    if(rect(33.348,34.176,25.776,27.517))return null
    if(z>29.172||x<33.682&&z>28.053)return null
    if(x>=34.414&&z<24.941)return null
    return low.level
 }
 if(rect(36.328,36.978,27.175,28.02))return low.level+.009
 if(rect(33.591,34.392,23.694,25.243))return low.level
 if(rect(34.208,42.839,23.724,24.323)){
    if(x>=42.475&&z>23.449&&z<24.652)return null
    if(x<34.926&&z>24.268)return null
    return clamp(low.level+((x-footX)/tread+.555)*rise,low.level,high.level)
 }
 if(rect(42.311,42.878,21.261,24.229)){
    if(x>=42.475&&z>23.447)return null
    return high.level
 }
 if(rect(38.735,52.944,17.587,21.531)){
    if(x>46.041&&z>18.226||x>45.693&&z>21.333)return null
    if(x>45.301&&hypot(x-45.752,z-20.201)<.47)return null
    if(x<39.358||x<42.614&&z<18.063)return null
    if(z>18.52&&z<21.088&&x>42.879&&x<43.785)return null
    return high.level
 }
 if(rect(52.824,56.394,17.62,18.054)){
    if(x>55.526&&z>17.939)return null
    return high.level
 }
 if(hint>3.38&&x>55.3&&z<=17.966){
    const a=landingDepth(x,z)
    if(a< -1.56)return
    if(x>=56.158&&x<56.408){
       if(a<-.174)return exitLevel+(yardLevel+courtLevel(x-originX,z-originZ)-exitLevel)*t(a,-.272,-1.028)
       const outer=t(a,.206,.378),inner=t(a,.493,.724)
       return exitLevel-.141*outer-(exitLevel-.141-high.level)*inner
    }
 }
}
