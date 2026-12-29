// Burial chamber. The springers, stepped piers, painted recesses and
// small fluted cupola are seen in the 2022 NTUA section. Only the lower
// wall heads are observable with any clarity in the visitor photographs.
// Do not read the ornamental profile as a survey of the dark upper zone.
import {PI,tau,sin,cos,sqrt,abs,max,min,atan2,mix,group,ring,rod,
  profile,disk,keepGrid,tint,uv,withSeed,rand} from './geom.mjs'
import {sheet,bead,section,ease,course} from './shrineKit.mjs'
import {sepulchreRim,atticProfile,atticRadius,sepulchreSpring,sepulchreHead,
  sepulchreCap,sepulchreTop,vaultRadius,throat,drum,tombFrame} from './measures.mjs'

const ash='shrineAsh',iv='bedVein',soot='shrineGrey',joint='bedSeam',dark='chapelDepth'
const pi8=PI/8,rise=.434,bayR=drum,lower=4.056
function head(){
 // The last straight course is a transition from the irregular floor
 // plan to the eight lunettes above. Its narrow underside overlaps the
 // high point of the marble relief. No horizontal lid behind the vault.
 const rows=[[2.67,1.123],[2.67,.941],[2.69,.937],[2.719,.928],[2.728,.916],
  [2.746,.906],[2.752,.906],[2.771,.927],[2.777,.927],[sepulchreRim,.903]]
 for(let i=0;i<8;i++){
   const pos=(s,t)=>{
     const [y,w]=section(rows,t),a=(i-.5+s)*2*pi8,c=cos(a),b=sin(a)
     const r=w/max(abs(c),abs(b)),k=atticRadius(a,y,w)
     const d=mix(r,k,ease(2.689,sepulchreRim,y))
     return [c*d,y,b*d]
   }
   keepGrid(16,8,()=>sheet(iv,24,rows.length-1,pos))
   for(const [u,r,m]of [[2,.004,ash],[5,.008,'shrineIvory'],[7,.004,soot]]){
     bead(m,t=>pos(t,u/(rows.length-1)),r,21,6)
   }
 }
}
function springer(){
 const h=lower
 // Half-octagonal post on an ogee shoe and a small, square abacus.
 const base=[[2.889,.082],[2.896,.095],[2.903,.101],[2.917,.101],
  [2.922,.101],[2.927,.095],[2.931,.083],[2.94,.082],
  [2.972,.117],[2.989,.121],[3.004,.118],[3.037,.101],[3.061,.082],
  [3.08,.073],[3.092,.072],[3.1,.079],[3.115,.078],[3.118,.069]]
 keepGrid(7,13,()=>profile(iv,0,0,0,base,12))
 keepGrid(7,3,()=>profile(ash,0,0,0,
   [[3.113,.069],[3.143,.068],[h-.215,.06],[h-.201,.062],
    [h-.193,.066],[h-.184,.064],[h-.179,.061],[h-.168,.069]],12))
 const cap=[[-.179,.061],[-.163,.069],[-.157,.067],[-.143,.077],
  [-.127,.073],[-.11,.083],[-.089,.099],[-.059,.107],
  [-.054,.114],[-.037,.117],[-.028,.107],[-.02,.118],[.002,.118],[.011,.109]]
 keepGrid(6,11,()=>course('shrineSeam',cap.map(([y,w])=>[y+h,w,.908*w,.433*w]),{steps:2,cap:'T',cut:false}))
 for(let a of [.41,-.41]){
   let a0=sin(a),c=cos(a)
   rod(joint,[.068*a0,3.136,-.068*c],[.062*a0,h-.192,-.062*c],.0037,6)
 }
}
function lunette(i){
 // Stepped reveals inside the eight arches. Barely distinguishable
 // red/blue paint survives in the study. Preserve the colour fields
 // without assigning particular figures or texts to them.
 const radius=.461,paint=.425
 const col=i%3===1?'sootBlue':'sootRose'
 const path=(s,radius,deep=0)=>[
   -cos(PI*s)*radius,lower+sin(PI*s)*(rise+radius-.461),deep]
 const patch=(s,t)=>[mix(-paint,paint,s),
    mix(3.252,lower+(rise-.025)*sqrt(max(0,4*s*(1-s))),t),.003]
 uv(rand(-1,1),rand(-1,1),()=>sheet(col,32,17,patch))
 for(const [r,d,m] of [[.419,.0031,'shrineSeam'],[.429,.004,soot]]){
   let left=path(0,r,d),right=path(1,r,d)
   bead(m,t=>path(t,r,d),.0048,28,6)
   for(const pt of [left,right])rod(m,[pt[0],3.25,d],pt,.005)
   rod(m,[left[0],3.25,d],[right[0],3.25,d],.0051)
 }
 const arch=[[0,-.003],[0,.064],[.009,.074],[.019,.073],[.024,.065],
  [.029,.054],[.041,.048],[.046,.048],[.051,.057],[.061,.06],[.068,.057],
  [.079,.046],[.091,.044],[.115,.038],[.13,.022],[.145,.019],[.166,-.004]]
 const face=(s,t)=>{
   let [dx,z]=section(arch,t)
   let [x,y]=path(s,radius+dx,z)
   return [x,y,z-.205*ease(.509,.721,abs(x))]
 }
 keepGrid(21,11,()=>sheet(soot,42,arch.length-1,face,true))
 for(let [j,m,r]of [[1,ash,.005],[3,soot,.006],[7,dark,.004],[11,ash,.003]]){
   bead(m,s=>face(s,j/(arch.length-1)),r,38,6)
 }
}
function attic(){
 const profile=(s,t)=>{
   const [y,d]=section(atticProfile,t),a=s*tau,R=atticRadius(a,y,d)
   return [R*cos(a),y,R*sin(a)]
 }
 // The profile has comparatively long straight areas at the bottom.
 for(let i=0;i<8;i++){
   const f=(s,t)=>profile((i-.5+s)/8,t)
   for(const [lo,hi,m,k]of [[0,8,iv,8],[8,9,'shrineSeam',12],[9,10,soot,5],[10,atticProfile.length-1,soot,13]]){
     keepGrid(8,max(2,hi-lo),()=>sheet(m,20,k,(s,t)=>f(s,mix(lo,hi,t)/(atticProfile.length-1))))
   }
   for(const [j,m,r]of [[2,ash,.006],[6,joint,.006],[11,dark,.008],[16,ash,.006]]){
     bead(m,s=>f(s,j/(atticProfile.length-1)),r,22,6)
   }
 }
 ring(0,0,0,bayR,8,(i)=>group(0,0,0,PI,()=>lunette(i)))
 ring(0,0,0,1.358,8,springer,pi8)
}
function canopy(){
 const centre=sepulchreSpring,head=sepulchreHead
 function arc(a,t,d=0){
   const c=cos(t*PI/2),s=sin(t*PI/2),r=vaultRadius(c)-d*c
   return [cos(a)*r,mix(centre,head,s)-d*s,sin(a)*r]
 }
 for(let i=0;i<8;i++){
   const at=(u,t,d)=>arc((i-.5+u)*2*pi8,t,d)
   const patch=(s,t)=>at(s,t,.006*cos(s*tau)*sin(t*PI))
   tint(.859+rand(-.067,.07),()=>keepGrid(6,10,()=>sheet(soot,17,28,patch,false,
     ([x,y,z])=>[x+.711*y,z-.525*y])))
   // Pairs of inclined mouldings framing the centre of each web.
   const sectionRib=[[-.077,-.004],[-.066,.017],[-.051,.024],[-.039,.013],
     [-.028,.022],[-.021,.038],[-.013,.044],[.013,.044],
     [.021,.038],[.028,.022],[.039,.013],[.051,.024],[.066,.017],[.077,-.004]]
   keepGrid(6,11,()=>sheet('shrineSeam',sectionRib.length-1,26,(s,t)=>{
     let [u,d]=section(sectionRib,s)
     return at(u,t*.802,d*(1-.55*t))
   }))
   for(const f of [-1,1]){
     bead(dark,t=>at(f*.082,.812*t,.005),t=>.008-.004*t,24,6)
     bead(ash,t=>at(f*.134,.812*t,.005),t=>.013-.008*t,24,7)
   }
 }
 keepGrid(40,1,()=>profile(soot,0,0,0,sepulchreCap,80,0,tau,true))
 for(let [i,m,r]of [[1,ash,.009],[5,joint,.007],[8,ash,.008],[11,soot,.01]]){
   const [y,R]=sepulchreCap[i]
   bead(m,s=>[R*cos(s*tau),y,R*sin(s*tau)],r,66,7)
 }
 // Short converging sleeve. The camera is allowed a sightline through
 // both rings, with the upper rim centred on the external lantern.
 const c=cos(tombFrame.yaw),s=sin(tombFrame.yaw)
 keepGrid(36,4,()=>sheet(soot,64,7,(u,t)=>{
   const y=mix(sepulchreHead,sepulchreTop,t),[X,Z,r]=throat(y)
   const x=X-tombFrame.x,z=Z-tombFrame.z
   return [c*x-s*z+r*cos(tau*u),y,s*x+c*z+r*sin(tau*u)]
 }))
}
export function tombVault(){
 withSeed(220217,()=>{head();attic();canopy()})
}
