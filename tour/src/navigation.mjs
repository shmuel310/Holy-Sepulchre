// Walking surface in metres. The y hint distinguishes vertically overlapping
// rooms. Heights interpolate along flights to avoid head bob on small displays.
const {abs,hypot,max,min,cos,sin,atan2,ceil,PI}=Math
export const clamp=(v,low=0,high=1)=>max(low,min(high,v))
export const lerp=(a,b,t)=>a+(b-a)*t
export const ease=t=>t*t*(3-2*t)
export const between=(a,b,t)=>ease(clamp((t-a)/(b-a)))
import {stairBase,northHeight,calHeight,S} from '../model/calvaryFrame.mjs'
import {shrineWest,tombFrame,pedestal} from '../model/measures.mjs'
import {navelZ,offerZ,royalX,centreX} from '../model/choirFrame.mjs'
import {ringStations,galleryBays,galleryFloor} from '../model/ring.mjs'
const arcades=ringStations.map(({x,z,a,index,r})=>{
 let s=sin(a),c=cos(a)
 let d=index?0:(.5*(10.301+11.981)-r)
 return [x+d*s,z+d*c,s,c,index?1.076:1.109]
})
function pier(x,z){
 for(let [X,Z,s,c,d] of arcades){
   let l=x-X,h=z-Z
   if(abs(l*c-h*s)<d&&abs(l*s+h*c)<d)return true
 }
 return false
}
function shrine(x,z){
 const u=abs(z)
 if(x>=2.735){
  if(x<3.929)return abs(z-.012)<.183?.119:null
  if(x<4.76)return abs(z-.019)<.263?.119:null
  if(x<5.74)return u<.49?.108:null
  if(x<7.144&&u>1.006&&u<3.059)return null
  if(x<9.875&&abs(u-2.545)<.27)return null
  return .031
 }
 if(x>.445&&x<2.89&&u<1.108){
  if(abs(x-pedestal[0])<.48&&abs(z-pedestal[1])<.484)return null
  if(x>2.605&&u>.466)return null
  if(x+u>(z<0?3.115:3.329))return null
  return .129
 }
 if(x>=-1.312&&x<=.579&&abs(z-.082)<.139)return .112
 const {yaw:a,x:offsetX,z:offsetZ}=tombFrame,s=sin(a),c=cos(a)
 let X=(x-offsetX)*c-(z-offsetZ)*s,Z=(x-offsetX)*s+(z-offsetZ)*c
 if(X>-.767&&X<.796&&Z>.188&&Z<.711)return .112
 return null
}
import {flightAt} from '../model/belowFrame.mjs'
import {apseX,apseZ,bays,supports} from '../model/ambulatoryFrame.mjs'
function apse(x,z){
 if(x<apseX+.111)return Math.abs(z)>8.09&&Math.abs(z)<10.427?.001:null
 const u=x-apseX,v=z-apseZ,d=hypot(u,v),a=atan2(u,v)
 if(d<7.281||d>11.736)return null
 // Allow clearance around both stone returns at seated eye height.
 if(x<39.235&&abs(v)<7.839)return null
 if(x>=39.714&&x<40.814&&abs(z)<7.996)return null
 for(let [ang,r,w] of bays){
   let b=a-ang*PI/180
   const X=d*sin(b),Z=d*cos(b)-r
   if(Z> -1.132&&abs(X)<w-.349){
       if(Z>-.256-.721*(w>2))return null
       if(Z>-.672&&w<=2)return .013+.23*clamp((Z+.65)/.451)
       return .009
   }
 }
 if(d>9.754)return null
 for(let alpha of [.274,PI-.194]){
    if(hypot(u-10.543*sin(alpha),v-10.543*cos(alpha))<1.774)return null
 }
 return .008
}
import {chapelY,caveY} from '../model/belowFrame.mjs'
import {excavationFloor,trench,vy} from '../model/vartanFrame.mjs'
import {helenaX,helenaZ} from '../model/ambulatoryFrame.mjs'
import {stepX,stairEnd,bottomAt,inGrotto,apseToNorth,toAltar,glassPath} from '../model/grottoFrame.mjs'
const posts=[[-3.59,-1.361],[-3.586,-.056],[-3.578,1.249],[-1.221,-2.864],[.068,-2.88],[1.599,-2.888],[-.14,3.516],[-1.227,3.319]]
const shafts=[[-2.921,-2.825],[-2.947,2.833],[2.991,-2.877],[2.965,2.834]]
function rockFloor(x,z){
  const [u,v]=apseToNorth(x,z)
  if(v<.388||x>-.567||x< -6.48||z>4.331)return null
  if(x< -5.846&&z<-.874||x< -6.114&&z>1.32)return null
  // The niche to the north, case of surviving painting, and the guard at
  // the coloured floor slab. Stay on the west side of the marble step.
  if(v<.617&&abs(u)<1.267)return null
  const [a,b]=toAltar(x,z)
  if(a> -1.556&&b<2.225)return null
  if(x> -1.19&&z>2.507||x>-.876&&z>1.363)return null
  if(z>3.487&&x> -2.599)return null
  if(z>3.73&&x> -3.214)return null
  for(let i=1;i<glassPath.length;i++){
     let [a,b]=glassPath[i-1],[c,d]=glassPath[i]
     if((x-a)*(d-b)-(z-b)*(c-a)>-.334*hypot(c-a,d-b))return null
  }
  return caveY
}
function lowerFloor(X,Z){
 const x=X-helenaX,z=Z-helenaZ
 if(x>=stairEnd-.001){
    if(x<9.001&&z<3.683||x<9.427&&z>5.115+.23*(x-8.55))return null
    if(x>9.426&&x<9.779&&z>5.266+(x-9.16)*2.134)return null
    if(rockFloor(...inGrotto(X,Z))===null)return null
    return bottomAt(x)
 }
 if(x>stepX[0]-.245&&z>4.032&&z<5.008)return bottomAt(x)
 if(x>stepX[0]-.245&&x<6.176&&z>=5.008&&z<5.212&&x>2.817)return bottomAt(x)
 if(x>stepX[0]-.245&&z>3.142)return null
 // The paving rises beside the grille on the north wall. Stay on the
 // narrow strip on the public side of the chancel’s iron return.
 if(x>1.894&&x<=4.882&&z>=-6.155&&z<=-5.797)
   return chapelY+.006+.141*between(2.139,2.536,x)
 if(x< -6.418||x>2.063||z< -6.16||z>6.074)return null
 if(x< -6.267&&abs(z-.221)>1.356)return null
 if(x< -5.982&&abs(abs(z)-2.75)<.926)return null
 for(let [a,b] of shafts)if(abs(x-a)<.799&&abs(z-b)<.792)return null
 for(let [a,b] of posts)if(hypot(x-a,z-b)<.322)return null
 // The modern ropes protect the tessellated field. Follow the two aisles.
 if(z> -3.118&&z<2.95+clamp((x+3.18)/4.08)*.934&&x> -3.893)return null
 if(z< -5.759&&x< -.171||z>5.628&&x< -1.13||z< -5.908&&abs(x)<.754)return null
 return chapelY+.006
}
import {westernFloor,westernName,westernHead,inWestern} from './western.mjs'
import {passageFloor,passageName,passageHead,inPassage} from './passage.mjs'
import {originX,originZ,yardLevel,courtLevel} from '../model/roofFrame.mjs'
import terraceRows from './roofWalk.json' with {type:'json'}
// The terrace is reached through the courtyard chapels. The
// indexed spans follow the outline of walls and columns at 5 cm spacing.
const aisle=[]
for(let k=0;k<terraceRows.length-1;k++){
 let [z,line]=terraceRows[k]
 for(;z<terraceRows[k+1][0];z++)aisle[z+300]=line
}
function roofFloor(x,z){
 const row=aisle[Math.round(20*z)+300]
 if(!row)return null
 const i=Math.round(20*x)
 for(let k=0;k<row.length;k+=2){
   if(i>=row[k]&&i<row[k+1])return yardLevel+courtLevel(x,z)
 }
 return null
}
function franciscan(x,z){
 // Door, its two leaves, the sign stand and the curved outer steps.
 // u runs parallel to the sill. v is positive toward the Rotunda.
 let u=(x-6.72)*.997263-(z+21.661)*.073932
 let v=(x-6.72)*.073932+(z+21.661)*.997263
 if(v< -1.393){
   if(x<1.181-.064*(-22.254-z)||x>9.216||z< -28.619-.037*x||z> -22.189-.093*x)return null
   // Sanctuary frame. Keep the tabletop and its overhanging linen,
   // side altar, cord and benches physically separate from both aisles.
   let s=z+26.208,d=9.531-x
   if(d<1.548&&abs(s)<.976||d<1.496&&s< -1.09)return null
   if(d<.722&&s< -1.024||d<.646&&s>1.759)return null
   if(d>.711&&d<1.756&&abs(s-1.547)<.257)return null
   if(d<4.794&&d>2.159&&s< -2.218)return null
   if(d>2.944&&d<3.923&&s>2.469)return null
   for(let i=1;i<=5;i++){
      if(abs(d-3.236-.722*i)>.343)continue
      if(abs(s-.018)<1.106||i<5&&abs(s-2.542)<.693)return null
   }
   if(d>5.919&&d<7.318&&s< -1.534)return null
   // The two sanctuary steps are outside the usable path, but
   // the single low altar dais can be approached from either side.
   const edge=abs(s)<1.494?2.021:1.813
   return .362+.149*(1-between(edge-.158,edge+.123,d))
 }
 if(v<.38){
    if(u<.189||u>.678)return null
    return .355
 }
 if(v<.61&&abs(u)<.127||hypot(v-.488,u+1.153)<.348)return null
 if(z< -18.705&&x<5.43||z< -20.603&&x>7.932)return null
 if(x<3.199||x>10.299||z> -9.173&&x>9.039)return null
 if(x<3.968&&z< -13.84&&z> -18.527||x>9.462&&z< -16.516&&z> -18.471)return null
 if(z< -13.499&&z> -16.307&&x>8.571||x>9.452&&z< -11.958&&z> -13.714)return null
 if(x>9.726&&z> -16.903&&z< -16.19)return null
 if(x>9.694&&z> -19.423&&z< -18.611)return null
 let r=hypot(u/1.977,(v+.046)/1.531)
 return .022+.161*(1-between(.918,1.116,r))+.172*(1-between(.683,.913,r))
}
// Clear widths through the north transept and along the narrower,
 // sloping wall of the former portico. Heights are relative to the
 // paving of the main church. Box extents include a pedestrian margin.
const pierMargins=[
 [15.704,-13.791,1.282,1.296],[16.136,-13.152,.842,.785],
 [16.929,-13.987,.646,.571],[17.055,-14.723,.601,.605],
 [19.386,-14.876,.697,.879],[21.582,-14.108,.828,.813],
 [22.084,-15.159,.641,.639],[24.745,-15.423,.663,.658],
 [26.836,-15.592,.658,.666],[26.492,-14.337,.794,.765],
 [27.786,-14.477,1.352,1.552],[26.163,-13.107,1.05,.824],
 [30.497,-15.745,.639,.653],[33.441,-15.959,.752,.873],
 [16.354,-7.359,.772,.781],[25.819,-7.411,.764,.787]
]
function byzantine(x,z){
 if(x<12.684){
   if(z< -18.636||z> -9.456||z< -13.021&&z> -16.831)return null
   if(x<10.421&&z< -16.864&&z> -18.471)return null
   if(x<10.498&&z> -13.881&&z< -11.967)return null
   return .013
 }
 if(x>33.115){
   if(x<33.34&&z< -16.897&&z> -19.987)return .009
   if(x<35.65&&z>=-10.465&&z<=-8.089)return .006
   return null
 }
 if(z> -7.833||x<15.028&&z> -9.336||x>14.916&&x<16.368&&z> -8.672)return null
 if(x>27.169&&x<30.424&&z> -8.812||x>32.006&&z> -8.424)return null
 if(x>32.591&&z< -11.031&&z> -15.296)return null
 let d=z+18.964+(x-10.63)*.06278
 if(d<.331||x>19.514&&x<21.99&&d<.926||x>23.634&&x<32.365&&d<.879)return null
 if((abs(x-14.548)<.517||abs(x-31.836)<.517)&&d<.683)return null
 for(let [X,Z,w,h] of pierMargins)if(abs(x-X)<w&&abs(z-Z)<h)return null
 return .009
}
// The small rail either side of the chapel entrance leaves a central
// passage. Two shallow steps lead down through the narrower doorway.
// Coordinates here follow the local frame of model/bonds.mjs.
function chapelOfBonds(x,z){
 const u=z+18.322,v=38.644-x
 if(v>5.236){
   if(u< -1.677||u>1.417||u>1.257&&v<5.471)return null
   return .009
 }
 if(v>=4.213)return u>-.421&&u<.218?.009:null
 if(v>1.351){
   if(u< -2.013||u>2.076)return null
   return .011
 }
 if(v>.456){
    if(u<-.688||u>.695)return null
    if(v<.72&&abs(u+.027)>.347)return null
    return .009
 }
 if(v> -1.454){
   if(abs(u+.03)>.242)return null
   let t=between(-.336,.023,v),r=between(-.752,-.365,v)
   return -.328+.169*r+.168*t
 }
 if(v< -4.004||u< -2.216||u>1.964)return null
 if(u>=-1.339&&u<-.425&&v< -1.593||u>=.348&&u<=1.268&&v< -1.951)return null
 // Reach the two side bays from the wider space at the entrance.
 return -.328
}
// Virtual access only. A separate collision layer keeps the passage
// around the ring independent of the door and the stairs below it.
const gallerySupports=galleryBays.map(a=>[sin(a),cos(a)])
function galleryAt(x,z){
 const d=hypot(x,z)
 if(x<2.796||x>(z<9.352?9.827:9.212)||z<5.238||d<11.256||d>15.068||atan2(x,z)>.995)return null
 for(let [i,[s,c]] of gallerySupports.entries()){
   const u=abs(x*c-z*s),v=x*s+z*c
   if(u<(i===0?1.317:.958)&&v<12.367||u<.579&&v>14.829)return null
 }
 return galleryFloor
}
export function floorAt(x,z,hint=1.67){
 if(hint>8&&x<18)return galleryAt(x,z)
 if(z>22.6&&z<49.14&&x<16.504){
   const h=westernFloor(x,z)
   if(h!==undefined)return h
 }
 if(z>15.36&&x>30.777){
   const h=passageFloor(x,z,hint)
   if(h!==undefined)return h
 }
 if(x>54&&hint>3.5)return roofFloor(x-originX,z-originZ)
 const rect=(a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d
 const circle=(a,b,r)=>(x-a)**2+(z-b)**2<r*r
 if(trench(x,z))return excavationFloor(x,z,hint)
 if(x>=61.957)return lowerFloor(x,z)
 if(x>45.81&&x<62.093){
    let y=flightAt(x,z)
    if(y!==null)return y
 }
 if(z< -20.185&&x>=.612&&x<10.721)return franciscan(x,z)
 if(z< -10.634&&x>1.076&&x<10.24){
    if(pier(x,z))return null
    return franciscan(x,z)
 }
 if(z< -11.496&&x<=1.076&&x>=-1.295){
   // Beneath the organ bridge, leave the wall returns and door handles clear.
   if(z< -15.712||x>.812||x< -1.063||pier(x,z))return null
   return .028+.014*between(11.881,12.092,-z)
 }
 if(x>=33.115&&x<44.572&&z< -15.144)return chapelOfBonds(x,z)
 if(x>=10.24&&x<35.461&&z< -7.144)return byzantine(x,z)
 if(x>=35.461&&x<51.523&&abs(z)<12.107)return apse(x,z)
 if(x>37.601)return null
 // Parvis, open portal and vestibule.
 if(z>=21.245){
  // The low, stepped bench projects beyond the reveal at St Michael.
  if(x>30.638&&z>28.358&&z<29.334)return null
  if(rect(14.735,31.143,29.693,47.794)&&(z<32.85||x>15.559-.048*(z-34.912))||rect(15.764,30.953,27.483,30.58)||rect(15.781,23.781,24.558,27.756))return .012
  if(rect(16.524,18.441,20.954,24.83))return .008
  // A folded door leaf projects into the vestibule on each side.
  if(z>=21.672||abs(x-17.49)>.935&&abs(x-17.49)<1.884)return null
 }
 // Both flights climb to the gallery. The entrance of the lower
 // chapel passes below the return flight. A visitor's current eye
 // level disambiguates the overlapping parts of the plan.
 if(rect(24.075,24.789,9.892,14.431)&&(z<12.58||hint>3.27)){
    return northHeight(z)
 }
 if(rect(21.025,23.114,19.331,21.149)){
   let dx=x-21.025
   if(z<19.591+dx*.329||dx>1.59&&z<20.264)return null
   if(x>22.896&&z>20.863)return null
   return stairBase(x,z)
 }
 if(rect(23.092,23.849,20.335,20.794))return stairBase(x,z)
 if(rect(23.831,24.851,19.957,20.939)){
   let d=hypot(x-S.x,z-S.z)
   if(d<.521||d>1.242||z<20.157&&x<24.179)return null
   return stairBase(x,z)
 }
 if(rect(24.17,24.861,18.746,20.008)&&hint>3.47)return stairBase(x,z)
 if(hint>3.791&&rect(23.113,36.9,12.766,22.13)){
  if(rect(23.951,24.923,14.365,18.878))return calHeight
  if(rect(34.719,35.866,13.993,14.413))return calHeight+.011
  if(x>34.892&&(z<13.996||z>14.411)&&abs(z-14.206)<.524&&x>35.071)return null
  if(!rect(24.589,z<15.721?35.114:z<17.861?35.035:35.755,12.829,21.212))return null
  if(x>33.381&&z>16.084&&z<18.269&&x<33.72||x>35.02&&z>16.041&&z<18.193)return null
  if(x<25.449&&(z<14.382||z>18.74))return null
  if(rect(25.079,27.288,15.439,17.837)||rect(25.739,27.366,15.122,18.223))return null
  if(rect(25.66,27.436,20.81,22.349))return null
  if(x>27.252&&z>20.722&&!(x>30.758&&x<31.482))return null
  if(rect(31.89,33.338,15.29,16.302)||rect(31.408,32.163,15.833,16.389))return null
  if(circle(33.124,13.071,.451)||circle(33.153,15.146,.451))return null
  if(rect(26.696,28.423,16.145,17.868)||rect(31.208,33.572,16.177,17.88))return null
  return calHeight+.011*between(25.37,26.006,x)
 }
 // The narrow vaulted entry is set north of the apse. Leave room
 // for open door leaves, benches and the clustered supports.
 if(hint<3.18&&x>=21.22&&z>12.482){
  if(rect(21.222,23.028,13.772,15.526)||rect(22.892,25.306,13.792,14.198))return .008
  if(rect(25.171,28.724,13.515,14.812))return .008
  if(rect(28.582,32.754,12.944,16.63)){
    if(x<28.996&&(z<13.461||z>16.215))return null
    if(x>31.985&&(z<13.367||z>16.292))return null
    return .008
  }
  if(x>22.994)return null
 }
 // Station of the Holy Women. The shuttered gallery and door to
 // the sacristy are seen at the end of their approach, from the hall.
 if(z>9.181&&z<18.607&&x>1.118&&x<14.78){
    if(x<2.848&&z>10.241||x<3.267&&z>10.162)return null
    if(z>15.263||x<10.42&&z>14.479||x<11.529&&z>14.04)return null
    if(x>10.111&&x<11.997&&(z<9.914||z>14.294))return null
    if(rect(4.983,6.924,12.592,14.536)||circle(7.201,12.366,.48))return null
    if(rect(4.051,6.273,10.246,11.474)||circle(2.961,11.163,.59))return null
    if(x>9.644&&x<12.12&&z>14.01||x>12.081&&z>14.584)return null
    if(x>6.114&&x<8.623&&z>14.196)return null
    if(x>2.45&&x<9.883&&z>9.943&&!pier(x,z))return .018
 }
 // Stone and southern aisle.
 if(x>20.311&&z>21.229)return null
 if(rect(19.739,21.516,14.991,17.797)||rect(22.486,23.167,15.696,19.239))return null
 if(rect(14.571,16.79,15.311,17.821))return null
 if(rect(14.764,21.727,16.172,21.678)){
  if(x>20.792&&z>=19.043&&(z>21.114||x>21.026&&z>19.145))return null
  return 0
 }
 if(rect(8.969,21.412,8.763,16.55)||rect(21.381,22.94,10.329,18.824)||rect(21.035,24.489,8.161,9.828)){
  if(rect(16.057,20.849,10.866,12.912))return null
  if(pier(x,z))return null
  if(x>10.015&&x<11.966&&z<9.44||x>8.766&&x<10.14&&z<9.068)return null
  if(circle(13.949,17.87,1.158))return null
  return .008
 }
 if(rect(23.888,25.586,8.298,10.004)||rect(25.531,35.623,8.298,10.263)||rect(23.02,24.29,8.361,9.199))return .004
 if(rect(5.24,10.24,-10.635,-8.176)){
   if(pier(x,z)||x>10.015&&x<11.966&&z> -9.44)return null
   return 0
 }
 // Keep heads, including seated visitors, clear of the inclined
 // service ladders behind the triple arch.
 if(rect(14.348,15.961,-4.365,4.365)&&abs(z+.046)>2.507)return null
 if(rect(9.318,15.226,-3.05,3.05)){
  const u=abs(z+.046)
  if(x<11.716&&u<3.123)return .032+.207*between(9.471,9.812,x)
  if(x<=14.562&&u>.538)return null
  if(x<14.99&&u>1.45)return null
  return .239+.436*between(12.423,13.689,x)
 }
 if(rect(14.632,26.018,-4.361,4.361)||rect(17.422,24.708,-5.548,5.548)){
  if(x<15.176&&abs(z)>3.308)return null
  if(x>24.537&&abs(z)>2.332&&x>royalX-6.634-Math.min(1.254,(abs(z)-2.33)*.65))return null
  if(x>25.81&&abs(z)>.635&&abs(z)<1.05)return null
  if(circle(royalX-offerZ,.044,.64)||circle(royalX-navelZ,centreX,.485)||rect(royalX-navelZ-.68,royalX-navelZ,-.45,.425))return null
  if(abs(x-16.11)<1.267&&abs(z)>4.031)return null
  return .675
 }
 // Edicule and small approaches, including the narrow door to the bench.
 {
 const xLocal=x+shrineWest
 const rect=(a,b,c,d)=>xLocal>=a&&xLocal<=b&&z>=c&&z<=d
 if(rect(-3.22,4.78,-1.927,1.927))return shrine(xLocal,z)
 if(rect(3.14,9.85,-3.062,3.062))return shrine(xLocal,z)
 if(rect(-3.188,4.623,-3.168,3.168))return null
 if(rect(-4.48,-2.771,-2.763,2.763))return null
 if(rect(-7.326,-5.98,-.202,.272))return .037*clamp((-xLocal<6.805?1:(7.04+xLocal)/.235))
 if(rect(-7.269,-3.466,-1.563,1.605))return null
 if(xLocal>8.319&&xLocal<10&&abs(abs(z)-2.543)<.3)return null
 }
 // Syriac chapel, west of the Coptic altar. Go round either side of the
 // table. Keep the low passage clear of the jutting limestone.
 if(x< -10.007&&abs(z)<4.052){
   const d=-12.013-x,u=z+.071
   if(z>2.442&&x< -15.081){
     if(rect(-17.421,-17.228,2.43,3.611))return .081+.081*between(2.528,3.168,z)
     if(rect(-18.499,-17.367,3.634,3.782))return .157
     if(rect(-17.539,-17.331,3.554,3.711))return .154
     return null
   }
   if(d<-.817&&abs(u)>.927){
     if(pier(x,z))return null
     return hypot(x,z)<11.372?.078:null
   }
   if(d<=-.793)return pier(x,z)?null:.029+.052*between(-1.992,-1.633,d)
   if(d<.297)return abs(u)<.34?.081:null
   if(d<.491&&abs(u)>1.282)return null
   if(d>4.88&&hypot(u,d-4.88)>2.682)return null
   if(abs(u)>min(2.639,1.465+.242*d))return null
   if(d>.654&&d<2.29&&abs(u-.06)<.973)return null
   if(d>.87&&d<2.041&&u< -1.368)return null
   return .08
 }
 if(x< -1.161&&abs(z)>1.202){
   let radius=hypot(x,z)
   if(radius>11.409)return null
   if(radius>9.949&&!pier(x,z))return .032+.067*between(9.949,10.401,radius)
 }
 if(rect(-17,-12.798,-13.46,-8.683))return null
 if((circle(0,0,15.91)&&x<11.527)||rect(3.484,9.816,9.719,15.562)){
   if(pier(x,z)||abs(z)<9.474&&x>10.011&&abs(z)>3.282)return null
   if(abs(z)<6.431&&abs(z)>3.749&&x>8.829||x>8.766&&z>6.126&&z<9.068)return null
   if(z>14.1&&x>7.198)return null
   return .032
 }
 return null
}
export function headroom(x,z,eye){
 if(x<14.32&&z>39.55&&z<43.16)return westernHead(x,z,eye)
 if(x>31.66&&z>15.67&&z<30.06)return passageHead(x,z,eye)
 // The clear height diminishes partway up the steps, under the arch.
 if(z>20.09&&z<21.012&&x>22.19&&x<24.3){
   const bow=between(22.584,23.27,x)*(1-between(23.423,24.062,x))
   return eye-bow*(eye>1.39?eye-1.262:.146)
 }
 if(x>23.659&&x<25.201&&z>10.41&&z<12.446){
   return eye*(1-.101*between(10.41,11.104,z)*(1-between(11.312,12.353,z)))
 }
 if(x>37.401&&x<40.3&&z< -15.144){
    const fraction=between(37.699,38.484,x)*(1-between(39.437,40.186,x))
    return lerp(eye,min(eye,1.512),fraction)
 }
 if(x< -15.421&&z>1.57)return min(eye,1.686-.686*between(1.751,2.615,z))
 x+=shrineWest
 // The two connected chambers require the lowest eye level.
 if(x<4.48&&x> -3.22&&abs(z)<1.595){
  let h=1.019+.582*between(.488,1.32,abs(x+.405))
  return min(eye,h,1.49+(x<-.11?0:.067))
 }
 return eye
}
export function eyeAt(x,z,hint=1.67,eye=1.67){
 let floor=floorAt(x,z,hint)
 if(floor==null)return null
 // A visitor approaches the opening beneath the altar on their knees.
 // Only lower the eye in the central channel on the upper floor.
 if(floor>4.5&&x>34.367&&x<36.12&&abs(z-14.204)<.623){
   let factor=between(34.429,35.309,x)*(1-between(.204,.62,abs(z-14.204)))
   return floor+lerp(eye,.882,factor)
 }
 return floor+headroom(x,z,eye)
}
export function moveFeet(pos,dx,dz,eye=1.67){
 const n=max(1,ceil(hypot(dx,dz)/.046))
 let moved=false
 function tryPoint(a,b){
  const x=pos.x+a,z=pos.z+b,y=eyeAt(x,z,pos.y,eye)
  if(y==null||abs(pos.y-y)>.223)return false
  pos.x=x;pos.y=y;pos.z=z;moved=true;return true
 }
 dx/=n;dz/=n
 for(let i=0;i<n;i++){
  if(tryPoint(dx,dz))continue
  if(abs(dx)>abs(dz)){
   if(abs(dx)>.0001&&tryPoint(dx,0))continue
   if(abs(dz)>.0001)tryPoint(0,dz)
  }else{
   if(abs(dz)>.0001&&tryPoint(0,dz))continue
   if(abs(dx)>.0001)tryPoint(dx,0)
  }
 }
 return moved
}
export function levelName(x,y,z){
 if(y>8&&x<18)return 'Rotunda gallery'
 if(inWestern(x,y,z))return westernName(x,z)
 if(inPassage(x,y,z))return passageName(x,z)
 if(x>54&&y>3.5)return z>15?'Monastery lane':'Deir es-Sultan'
 if(z>23.47)return 'Courtyard'
 if(trench(x,z))return y<vy-.53?'Quarry floor':'St Vartan'
 if(y< -5.749)return 'Lower grotto'
 if(y<-.81)return 'Lower chapel'
 if(y>3.7&&x>19&&z>8)return 'Calvary'
 if(x+shrineWest<4.415&&x+shrineWest> -3.436&&abs(z)<1.756)return x+shrineWest>.05?'Chapel of the Angel':'Burial chamber'
 if(abs(z)<6&&x>=12.42&&x<30)return 'Catholicon'
 if(x< -16.29&&z>2.946)return 'Rock-cut chamber'
 if(x< -12.037&&abs(z)<3.12)return 'Syriac Chapel'
 if(z< -21.744&&x<11)return 'Chapel of the Apparition'
 if(z< -10.933&&x>2.66&&x<10.634)return 'Mary Magdalene'
 if(x<10&&hypot(x,z)<16.47)return 'Rotunda'
 if(x>23.494&&x<35.672&&z>12.53&&z<17.31)return 'Chapel of Adam'
 if(x>33.832&&z< -15.144)return x>39.221?'Prison of Christ':'Chapel of the Bonds'
 if(z< -14.647&&x>11.45&&x<33.692)return 'Arches of the Virgin'
 if(z< -7.129&&x>15.994&&x<26.251)return 'North transept'
 if(x>36)return 'Ambulatory'
 if(z< -6)return 'North aisle'
 return 'Entrance hall'
}
