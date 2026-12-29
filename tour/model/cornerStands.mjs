import {PI,tau,sin,cos,sqrt,abs,max,min,mix,clamp,plus,minus,mul,interp,unit,crossP,
 group,ring,tint,grid,quad,box,block,plane,tube,cyl,profile,rod,ellipsoid,poly,keepGrid} from './geom.mjs'
import {course,sheet,bead,ease,cat} from './shrineKit.mjs'
import {altarCandle} from './ornament.mjs'

// Movable stands beside the outer door. Based on the 2022 photograph
// looking out past the table (PGPOICTS). The feet, concealed frames,
// folded textiles and unlit tapers are interpreted. Other dates differ.
// Positive Z on each stand faces the middle of the chapel.
const iron='agedFrame',red='seatClaret',cord='seatPiping',wood='sacristy'
function chair(){
 // Upholstered folding back. A welt follows the rounded edge.
 const H=.166,W=.381,mid=.976
 const rim=(s,w,h,d,y=mid,r=.071)=>{
   let a=tau*s,b=sin(a),c=cos(a)
   return [Math.sign(b)*w*abs(b)**.376,y+Math.sign(c)*h*abs(c)**.421,d]
 }
 const side=(s,t)=>{
   const a=PI*(t-.5),q=.023*cos(a)
   return rim(s,W+q,H+q,.043*sin(a))
 }
 keepGrid(26,4,()=>sheet(red,80,8,side))
 for(let f of [1,-1]){
   const front=(s,t)=>{
     let [x,y]=rim(s,W,H,0),p=1-t
     return [p*x,mid+p*(y-mid),f*(.043+.012*(1-p*p))]
   }
   keepGrid(24,2,()=>sheet(red,80,6,front,f<0))
   bead(cord,s=>side(s,f<0?.26:.74),.0032,79,6)
   for(let x of [.142,.325])ellipsoid(iron,x*f,1.169,-.022,.014,.021,.012,8,5)
 }
 for(let f of [-1,1]){
    const U=.228*f
    box(iron,U,.568,.077,.036,.911,.044,'B')
    box(iron,U,.42,-.251,.036,.606,.044,'B')
    box(iron,U,.618,-.104,.04,.046,.413)
    box(iron,U,.697,-.163,.046,.054,.288)
    box(iron,U,.701,-.278,.041,.086,.038)
    box(iron,U,.139,-.114,.058,.052,.452,'B')
    box(iron,U,.286,-.098,.035,.037,.332)
    rod(iron,[U,.415,-.239],[U,.709,.068],.014,8)
    rod(iron,[U,.451,.078],[U,.712,-.248],.016,8)
    rod('caseIron',[U-.025,.58,-.087],[U+.025,.58,-.087],.023,10)
    for(let y of [.985,.639])rod('vigilOxide',[U,y,.089],[U,y,.102],.007,8)
 }
 box(iron,0,.634,.066,.472,.051,.067)
 box(iron,0,.992,.066,.461,.057,.056)
 box(iron,0,.814,.064,.237,.351,.037)
 box(iron,0,.438,-.079,.469,.045,.039)
 box(iron,0,.589,-.097,.537,.044,.346)
 // Upholstered seat hiding behind the frame
 group(0,0,-.106,0,()=>{
  course('leatherSeat',[[.607,.252,.155,.032],[.62,.282,.168,.051],
   [.664,.27,.166,.046],[.678,.241,.157,.039]],{cap:'BT',steps:6})
 })
 for(let f of [1,-1]){
  rod(iron,[.216*f,.687,-.271],[.28*f,.955,-.128],.018,9)
  rod(iron,[.28*f,.955,-.128],[.301*f,1.086,-.062],.013,8)
  rod(iron,[.171*f,.131,.003],[.195*f,.531,-.127],.014,8)
 }
}
function board(){
 // Folded wooden surface propped in front of the south shelf
 const a=.356
 const hewn=(m,rows,steps=5)=>keepGrid(13,3,()=>course(m,rows,{cap:'BT',steps}))
 hewn('carvedGate',[[.115,a-.012,.015,.009],[.124,a,.019,.011],
    [1.062,a,.019,.012],[1.076,a-.011,.015,.01]])
 for(let y of [.211,.988]){
   box('shelterWood',0,y,.028,.516,.043,.019,'K')
   box('carvedGate',0,y+.002,.032,.511,.035,.018,'K',.091)
   for(let f of [1,-1]){
     rod('caseIron',[f*.208,y,.039],[f*.208,y,.044],.0054,8)
     rod('agedFrame',[f*.208-.003,y,.044],[f*.208+.003,y,.044],.00094,5)
   }
 }
 for(let f of [1,-1]){
   box(wood,.236*f,.59,-.047,.057,.929,.062)
   box(wood,.235*f,.345,-.121,.044,.456,.046,'B')
   rod('caseIron',[.234*f,.561,-.121],[.234*f,.851,-.043],.009,6)
 }
 box(wood,0,1.019,-.135,.656,.033,.243)
}
function cushion(w,d,f){
 const body=(s,t)=>{
  const u=2*s-1,v=2*t-1
  const X=w*u*(1-.083*v**6),Z=d*v*(1-.066*u**4)
  const Y=.02+.014*sin(u-v)+.013*sin(2*v+.7*u)
  return [X,Y,Z]
 }
 const soft=(s,t,k)=>{
  const [x,y,z]=body(s,t),a=sin(s*PI),b=sin(t*PI)
  const crease=sin(29*s+7*t)*.003*abs(t-.5)*2+.002*sin(17*s+19*t)*a
  return [x,y+(.008+.05*(max(a*b,0)**.519)+crease)*k,z]
 }
 for(let p of [-1,1])sheet('cushionSilk',23,16,(s,t)=>soft(s,t,p),p===1)
 for(let k=0;k<4;k++){
   const edge=(s,t)=>k<2?soft(s,k,t):soft(k-2,s,t)
   sheet('cushionSilk',23,3,(s,t)=>edge(s,t*2-1),k===0||k===3)
   bead('seatPiping',t=>edge(t,.01),.0031,22,5)
 }
 const fold=(s,t)=>{
   const u=s*f*.347+(f>0?.52:.457),v=t*.953+.041
   let [x,y,z]=soft(u,v,1),g=ease(.69,1,t)
   return [x,y+.007+.003*sin(19*s+.516*t)-.072*g,z+.057*g+.003*cos(t*8+s*6)]
 }
 sheet('cushionSilk',18,16,fold,f===1)
 for(let s of [.059,.114,.947])
    bead('seatPiping',t=>plus(fold(s,t),[0,.001,0]),.00174,18,4)
}
function pad(x,y,z,w,d,f){
 group(x,0,z,0,()=>{
   box('darkGate',0,y-.143,0,1.81*w,.262,1.756*d)
   box('shelterWood',0,.97,0,1.916*w,.062,d*1.847)
   box(wood,0,y-.021,0,1.926*w,.044,1.783*d)
   group(0,y+.003,0,0,()=>cushion(w,d,f))
 })
}
function books(){
 const cover='seatClaret'
 for(let j=0;j<2;j++)group(2.203+.021*j,.96+j*.036,-1.596+.013*j,.07-.175*j,()=>{
    box('linen',0,.017,0,.223,.028,.121)
    for(let k of [.002,.033])box(cover,0,k,0,.231,.005,.125)
    rod(cover,[-.115,.018,-.06],[.115,.018,-.06],.018,10)
    box('seatPiping',.043,.026,.071,.012,.0015,.036)
 })
}
export function cornerStands(){
 group(2.409,0,-1.073,-PI/4,()=>{
   chair()
   pad(-.011,1.194,-.404,.154,.124,1)
 })
 group(2.365,0,1.223,-3*PI/4,()=>{
   board()
   pad(-.116,1.226,-.284,.247,.149,-1)
   for(let i=0;i<3;i++)altarCandle(.043+i*.116,1.036,-.135,i===2?.296:.573+.012*i,i===2?.013:.016,0,'vigilSilver')
 })
 books()
}
