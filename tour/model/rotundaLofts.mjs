import {PI,tau,sin,cos,abs,max,min,mix,rand,withSeed,group,tint,grid,box,block,rod,cyl,tube,disk,profile,poly,coil,unit,lamp} from './geom.mjs'
import {groin,archBand} from './arch.mjs'
// Two partial views into the lofts. The pipe feet and tops pass behind
// masonry in the source photographs. Only their visible envelopes are
// intended here. The number of pipes and the casework are interpretive.
// The choir organ at the Magdalene altar has its own measured corners.
const dark='loftCase', oak='storeStile', gold='brass', silver='loftTin',black='blackiron'
function pipe(x,z,y,h,r,M=silver,front=true){
 const lip=y+.319+.513*r,mask=.895
 group(x,0,z,0,()=>{
   tube(M,0,y,0,r*.227,r,lip-y,10)
   if(!front){
    tube(M,0,lip,0,r,r,h-lip,10,'T')
    return
   }
   profile(M,0,0,0,[[lip-.019,r*.982],[lip-.009,r*1.043],[lip,r]],14)
   tube(M,0,lip,0,r,r,h-lip,12,'',mask,tau-2*mask)
   tube(M,0,lip+.047,0,r,r,h-lip-.047,7,'',-mask,2*mask)
   disk(M,0,h,0,r,19,true,r*.862)
   disk(black,0,h-.017,0,r*.876,15)
   box('pitch',0,lip+.031,r*.606,r*1.542,.062,r*.342)
   grid(M,7,3,(s,t)=>{
     let q=s*2-1
     return [[q*r*.774,lip+.034+t*(.067-.031*q*q),r*(.718+.305*t-.35*q*q)],unit([q*.67,-.095,1]),s*.081,t*.054]
   })
   box(gold,0,lip+.006,r*.903,r*1.402,.011,.014,'K')
 })
}
function west(){
 // Gary Todd, July 2018. Upper western opening over the Syriac door.
 // Screens extend into both neighbouring arches and sit well back.
 group(-12.037,0,-.069,PI/2,()=>{
  for(let wing of [-1,0,1]){
   let x=wing*3.505,A=-.299*wing
   group(x,0,wing?.431:-.119,A,()=>{
    const w=wing?3.173:3.824
    box(dark,0,11.418,-1.096,w,4.813,1.734)
    box('pitch',0,11.752,-.15,w-.117,4.31,.182)
    box(dark,0,9.432,.022,w+.048,.834,.377)
    for(let f of [-1,1]){
     box(dark,f*(w*.5-.055),11.576,-.122,.128,4.982,.577)
     box(oak,f*(w*.5-.059),11.576,.176,.071,4.861,.043,'K')
    }
    for(let q of [9.753,9.84,11.88,13.765]){
     box(q===11.88?'stain':oak,0,q,.133,w,.085,.106)
     box('loftBand',0,q+.049,.187,w+.01,.014,.029)
    }
    box(dark,0,13.873,.089,w+.091,.218,.374)
    box('loftBand',0,13.968,.234,w+.124,.021,.034)
    let n=wing?15:19
    for(let j=-n;j<=n;j++){
     const ds=(w-.224)/(2*n+1),a=abs(j)/n
     let q=abs(sin(j*.375))
     pipe(ds*j,-.004,9.841,10.22+.59*a+.827*q,ds*(.336+.106*a),silver,abs(j)>3)
     pipe(ds*j-.018,-.035,9.81,11.23+1.29*q+.467*a,ds*.36,'pewter',false)
    }
    for(let i of [-1,0,1])box(dark,i*w*.302,11.88,.179,.038,3.892,.041)
   })
  }
  lamp(0,11.55,.663,1.87,.938,[.799,.845,1])
 })
 // Floodlight on the face of the west sill.
 group(-10.436,9.441,.058,PI/2,()=>{
   let tilt=.408
   for(let f of [-1,1])rod('blackiron',[f*.179,-.031,-.21],[f*.179,-.131,.114],.019,7)
   const p=(x,y,z)=>[x,y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt)+.102]
   for(let a of [[.486,.377,.014,black],[.388,.293,.022,'galleryLens']]){
     let [w,h,z,M]=a
     grid(M,2,2,(s,t)=>[p(w*(s-.5),h*(t-.5),z),[0,-sin(tilt),cos(tilt)],w*s,t*h])
   }
   for(let f of [-1,1]){
    rod(black,p(f*.241,-.182,.012),p(f*.242,.182,.012),.024,7)
    rod(black,p(-.24,f*.187,.012),p(.24,f*.187,.012),.023,7)
   }
 })
 // Slender metal grille, window and cable just above the lintel of
 // the western door. The small dark roundel lies within the arch.
 group(-11.604,.078,-.071,PI/2,()=>{
   box('chalkReturn',0,6.656,-.153,3.806,2.981,.35)
   box('ligature',0,5.246,.068,3.854,.112,.215)
   box('pitch',0,5.568,.055,1.648,.704,.071)
   for(let j=0;j<7;j++){
    const x=(j-3)*.223
    box('galleryLens',x,5.562,.104,.199,.628,.041,'K')
    box(black,x+.109,5.559,.127,.009,.662,.046,'K')
   }
   for(let h of [5.243,5.551,5.897])box(black,0,h,.122,1.651,.023,.043)
   for(let f of [-1,1])box(black,f*.803,5.551,.126,.03,.691,.044)
   rod('pitch',[.063,6.496,.025],[.063,6.496,.059],.159,21,.154,true)
   coil('lead',[[-1.497,7.055,.062],[-.032,7.055,.052],[.207,7.019,.059],[.358,6.856,.067],[.607,5.237,.138]],.011,6)
 })
}
// The raised case in the July 2010 photograph is visible through the
// north arch, behind a much lower balcony than the western one.
// The side walls and tapered access follow the passage on Harvey I.
function north(){
 let left=[-1.284,-11.79],right=[-3.061,-19.728]
 poly('dressed',[left,[-1.614,-11.91],[-3.52,-19.754],right],-.038,8.184)
 block('inner',1.056,2.153,-.035,8.35,-16.876,-11.747)
 block('wash',-3.11,2.348,8.186,8.497,-17.365,-11.661)
 // Upper vault behind the curved wall seen in the 2022 view.
 groin('loftWash',-.496,5.786,-14.649,4.518,5.939,2.228,28)
 archBand('dressed',-.312,5.716,-13.912,1.992,.18,.348,-.043,28)
 // A bridge and its short parapet span the vaulted passage.
 block('wash',-1.97,1.685,2.822,3.084,-15.914,-11.69)
 box('loftWash',-.003,3.341,-11.772,3.573,.918,.269)
 box('ligature',-.003,2.893,-11.743,3.66,.093,.36)
 box('loftCase',-.003,3.841,-11.753,3.562,.096,.343)
 for(let j=-2;j<=2;j++)box('pool',j*.663,3.371,-11.632,.006,.807,.007)
 // The angle at left is the only well-documented end of this case.
 group(-.053,0,-12.461,0,()=>{
  box(dark,0,5.287,-.517,3.298,4.39,.826)
  box('pitch',0,5.821,-.096,3.118,3.314,.122)
  box(oak,0,3.905,.012,3.311,1.593,.226)
  for(let j=-3;j<=3;j++){
    let x=j*.447
    box(dark,x,4.146,.133,.43,.711,.032)
    box(oak,x,4.142,.153,.385,.661,.027)
    box('storeHeart',x,4.144,.171,.336,.561,.022)
  }
  for(let h of [3.757,4.568,4.653,7.468]){
    box(dark,0,h,.068,3.411,.074,.333)
    box('loftBand',0,h+.039,.24,3.397,.017,.026)
  }
  for(let i of [-1,1]){
   box(oak,i*1.613,5.334,.034,.124,4.302,.477)
   box(gold,i*1.613,5.361,.287,.021,4.173,.012)
  }
  for(let i=-16;i<=16;i++){
    const t=(abs(i)/16)**.838
    let r=.034+.011*t
    pipe(i*.094,.015,4.676,5.942+1.234*t**1.376,r,silver)
    pipe(i*.094,-.084,4.66,6.42+.733*(1-t),r*.78,'pewter',false)
  }
  for(let y of [5.054,5.231])box('loftBand',0,y,.158,3.186,.031,.037)
  for(let j=-15;j<=15;j++)box(dark,j*.104,4.92,.162,.009,.431,.022)
  lamp(-.68,6.238,.754,1.911,.766,[1,.73,.362])
  lamp(.734,4.077,1.05,.635,.589,[1,.784,.469])
 })
 // Dark, panelled recess and a closed door beyond the public path.
 block('dressed',-1.992,1.619,-.036,2.861,-16.541,-16.222)
 box('night',-.097,1.228,-16.188,1.682,2.439,.081)
 for(let f of [-1,1]){
   box(oak,-.097+f*.389,1.198,-16.148,.769,2.368,.091)
   for(let j=0;j<3;j++){
    let x=-.097+f*.393,y=.422+j*.773
    box(dark,x,y,-16.094,.634,.683,.033)
    box('storeHeart',x,y,-16.071,.591,.632,.027)
   }
   box('loftBand',-.097+f*.081,1.014,-16.028,.053,.267,.032)
   rod(gold,[-.097+f*.081,1.039,-16.024],[-.097+f*.081,1.039,-15.967],.021,9,.031,true)
 }
 block('floor',-2.659,1.351,-.042,.024,-16.472,-11.748)
 for(let j=0;j<8;j++)for(let k=-3;k<=2;k++){
   tint(rand(.94,1.061),()=>box('ligature',-.12+k*.586,.033,-12.078-.561*j,.578,.018,.553,'B'))
 }
 lamp(0,2.469,-14.586,1.477,.535,[.854,.886,1])
 box('lead',0,2.81,-14.46,.887,.021,.141)
 box('swan',0,2.769,-14.461,.866,.065,.118)
}
export function lofts(){
 withSeed(58916,()=>{west();north()})
}
