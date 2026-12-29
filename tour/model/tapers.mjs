// Furnishings on the burial bench. These can change between visits.
// The 2026 views give the single taper, four small Latin candlesticks,
// four fluted central ones and winged bearers on the eastern shelf.
// Dimensions follow benchFit and paired projections from 11 and 12.
import {PI,tau,sin,cos,abs,sqrt,atan2,hypot,mix,clamp,min,max,pow,keepGrid,withSeed,
 group,tint,box,block,quad,cyl,rod,disk,ellipsoid,ring,plus,mul,unit,crossP,rand,lamp,halo} from './geom.mjs'
import {sheet,bead,section,ease,cat,course} from './shrineKit.mjs'
import {patera,leafScroll} from './ornament.mjs'
import {raised} from './vessels.mjs'
import {slabDatum,imageRail,sideLip} from './tombSection.mjs'
const wax='votiveWax',bright='damascene',gilt='bezel',gold='brassLamp',warm='whitegold',silver='vigilSilver',dark='vigilOxide'
export function turn(m,mm,n=26,ribs=0,bulge=0,skew=0){
   raised(m,.001,mm,n,ribs,bulge,skew)
}
export function wire(m,d,y,w=.00145,n=20){
   bead(m,t=>[d*sin(tau*t),y,d*cos(tau*t)],w,n,6,1,[0,1,0])
}
export function taper(h,r,on=0,type=wax,slope=.0025){
 // Wick and scalloped top edge. The flame and warm spill have
 // separate extents. At reduced resolution retain the wax and wick.
 const roll=[[0,1],[.004,1.011],[h-.018,.976],[h-.003,.989],[h,.937],[h-.0014,.858],[h-.0034,.39],[h-.0031,0]]
 function pt(s,t){
   let a=tau*s,[y,d]=section(roll,t)
   let rise=ease(.24,.49,t),k=.043*cos(a+.296)+.06*cos(3*a+.43)
   return [d*r*sin(a)+slope*rise,y+k*r*rise*d,d*r*cos(a)]
 }
 keepGrid(8,5,()=>sheet(type,19,7,pt))
 keepGrid(6,1,()=>rod('burnTip',[slope,h-.004,0],[slope+.0014,h+.006,-.002],.00131,6))
 if(!on)return
 const Y=h+.018
 const plume=(s,t)=>{
    let w=.00551*pow(sin(PI*t),.672)*(1.39-t)
    return [slope+w*sin(tau*s)+.0027*sin(t*PI*1.61),h+.001+.032*t,w*cos(tau*s)-.0017]
 }
 keepGrid(6,5,()=>sheet('flame',13,10,plume))
 ellipsoid('glassHoney',slope,h+.004,-.002,.0034,.005,.003,8,6)
 halo(slope,Y,-.001,.104,[1,.391,.112],.558)
 if(on===1)lamp(slope,Y+.003,-.001,.064,.103,[1,.618,.286])
}
function silverCup(){
 // Published floor section is wholly independent of the movable cup.
 // The rim lies about 0.21 above the slab in both 2026 views.
 group(-.391,slabDatum-.0006,-.365,0,()=>{
   turn(silver,[[0,43],[1,47],[5,49],[11,49],[15,48],[133,50],[169,52],[175,54],[181,64],[186,87],[191,96],[198,101],[206,104],[210,102],[211,99],[208,98],[199,95],[195,89],[192,74],[188,72],[186,56],[182,49],[177,46],[147,45]],52)
   disk(dark,0,.187,0,.0511,40)
   wire(bright,.101,.209,.002,41)
   wire('reliefBorder',.048,.006,.00144,27)
   wire(bright,.072,.189,.0018,33)
   sheet('waxen',34,14,(s,t)=>{
      let a=s*tau,r=.046*(1-t)
      let y=.188+.017*(1-t)*t+.0016*cos(a*4)*t*(1-t)
      return [r*sin(a),y,r*cos(a)]
   })
   group(-.006,.189,.002,0,()=>taper(.127,.0039,1,'sandwax',-.0038))
 })
}
function smallStand(){
 turn(gold,[[0,46],[2,47],[5,46],[7,38],[11,33],[14,26],[20,19],[26,14],[34,11],[46,8],[59,7],[71,8],
  [77,12],[79,17],[81,22],[86,23],[89,17],[91,10],[94,9],[99,6],[142,6],
  [151,9],[156,17],[157,33],[162,37],[165,37],[167,34],[166,26],[164,19],[164,13]],32,6,1.27)
 for(let [d,y] of [[44,6],[22,84],[13,92],[8,139],[34,166]])wire(warm,d*.001,y*.001)
 ring(0,.084,0,.019,11,()=>ellipsoid(gilt,0,0,0,.0045,.0048,.0054,7,4))
 cyl(warm,0,.162,0,.019,.012,15)
 group(0,.166,0,0,()=>taper(.178,.0166,0,wax,.0006))
}
function centralStand(){
 turn(warm,[[0,43],[3,52],[9,53],[13,46],[17,43],[24,37],[29,27],[36,22],[41,15],[49,13],[53,11],
   [57,14],[61,11],[64,6],[71,6],[75,8],[86,14],[93,15],[102,14],[109,11],[123,8],
   [169,7],[178,9],[183,13],[188,10],[193,8],[198,13],[202,15],[206,11],[212,8],
   [224,11],[230,8],[238,6],[241,10],[244,15],[246,24],[249,28],[255,28],[256,15],
   [260,13],[265,15],[268,16],[275,14],[278,9],[281,10],[286,16],[290,17],[292,15],[292,0]],49,8,1.85,2.4)
 // Embossed leaves, lower knop, openwork foot.
 for(let [d,y,w]of [[42,11,2.3],[13,54,1.7],[12,92,2],[9,174,1.4],[10,190,2.4],[12,203,2.4],[27,252,1.7],[15,276,1.3],[17,289,1.6]]){
    wire(y===92?dark:bright,d*.001,y*.001,w*.001)
 }
 ring(0,.002,0,0,5,()=>{
   const pt=(s,t)=>{
     let a=(2*s-1)*.536*(1-.38*t),g=cos(a*5)
     let [y,r]=cat([[0,49],[6,56],[13,53],[22,42],[27,32],[33,27],[42,19],[49,11]],t)
     r+=g*(3.1+1.9*sin(t*PI))+1.3*t
     return [r*sin(a)*.001,y*.001,r*cos(a)*.001]
   }
   keepGrid(4,3,()=>sheet(gold,13,10,pt))
   for(let j of [0,.5,1])bead(j===.5?gilt:warm,t=>pt(j,t),t=>.0016+.0017*sin(PI*t),11,6)
   patera(warm,0,.013,.055,.008,6)
 })
 ring(0,.09,0,.0134,7,()=>{
   leafScroll(gold,0,-.011,0,.036,.011,-.122,.213)
   ellipsoid(bright,0,.095,0,.004,.005,.004,7,4)
 })
 cyl(gold,0,.286,0,.011,.008,13)
 group(0,.289,0,0,()=>taper(.167,.0108,0,wax,rand(-.0022,.0021)))
}
function wingBearer(f){
 // Sand-cast figure and candle socket. Small-scale folds and
 // pose interpreted from the views behind the separate travelling panel.
 group(-f*.012,0,.002,.282*f,()=>{
   // Two tangent lobes of a robe. Flutes fan out to the foot on the
   // kneeling side while the other knee comes forward under the staff.
   const P=(x,y,z)=>[f*.001*x,.001*y,.001*z]
   const limb=(m,p,r,n=14)=>{
      let q=p.map(x=>P(...x))
      keepGrid(4,5,()=>bead(m,q,t=>.001*cat(r.map(k=>[k]),t)[0],n,8))
   }
   const body=[[0,24,19,3,4],[3,24,18,3,4],[12,21,15,3,3],[25,19,14,3,5],
      [34,21,15,5,7],[39,20,17,5,8],[43,16,14,2,5],[48,12,11,0,1],
      [55,11,10,0,1],[59,11.4,10.7,0,1.3],[64,13,11.4,-.3,1.6],
      [69,15,12,-.7,2],[76,16,12.2,-1,2],[81,15,10.6,-1,1],[84,11,8,-1,0],
      [86,7,6,-1,0],[91,5,5,-1,0],[93,0,0,-1,1]]
   const form=(s,t)=>{
     let a=tau*s,[h,w,d,x,z]=section(body,t)
     let q=1-ease(29,44,h)
     let k=(.4+q)*cos(11*a+t*4)+.56*q*sin(7*a)+.37*cos(5*a-5*t)
     return P(x+(w+k)*sin(a),h,z+(d+k)*cos(a))
   }
   keepGrid(10,10,()=>sheet(warm,49,body.length-1,form,f<0))
   ellipsoid(gold,...P(15,37,21),.009,.0075,.0081,11,7)
   // Cascading fold over the raised knee and the hem below it.
   for(let j=0;j<4;j++){
       let d=j*3.6
       limb(j%2?gilt:gold,[[-13,48+d*.61,1],[-9,36+d,11],
           [-1,29+d,18],[8,30+d,23],[14,38+d*.45,26],[21,40+d*.23,23]],
          [1,1.45,1.78,1.66,1.57,1],15)
   }
   for(let j=0;j<5;j++){
       let x=7+j*4
       let y=34+4*sin(PI*j/5),z=20+6*sin(PI*j/5)
       limb(warm,[[x-1,y-1,z],[x,21,z-1],[x-.5,7,z],[x+1,1,z+2]],
         [1.8,2.66,2.7,2.4],12)
   }
   for(let k of [-1,1]){
      for(let l of [0,4]){
        limb(gold,[[k*10,84-l*.96,6],[k*7,80-l,11],[k*2,77-l,14],[0,76-l,14.7]],[.6,.92,1.22,.91],10)
      }
      const A=[k*11,80,1],B=k>0?[15,65,12]:[-15,62,7],C=k>0?[17,53,26]:[-4,58,13]
      limb(gold,[A,[k*16,70,5],B,C],[5.2,4.5,3.7,2.93])
      let hand=k>0?[18,50,27]:[3,60,14]
      limb(warm,[C,hand],[3.16,2.29],7)
      for(let j=0;j<3;j++){
         let b=hand[1]-1+j*1.01
         limb(gold,[[hand[0]-2,b,hand[2]],[hand[0],b,hand[2]+2.7],[hand[0]+3,b+.1,hand[2]+1.6]],[.613,.73,.48],6)
      }
      // The outer edge is one continuous arc. Shorter inner feathers
      // turn over the back of the shoulder, with a second row of coverts.
      for(let j=0;j<6;j++){
         let a=j/5
         limb(j%2?warm:gilt,[[k*10,61,-8],[k*(16+10*a),72,-14],[k*(20+7*a),83+14*a,-16],[k*(18+5*a),94+18*a,-15]],
           [1.7,3.33,3.53,1.23],15)
         limb(gold,[[k*10,64,-8],[k*(14+7*a),72+13*a,-8],[k*(17+5*a),78+17*a,-11]],
           [1.2,3,1],11)
      }
   }
   // Hair, shallow eye sockets, lids and small projecting chin.
   group(-.001*f,.097,.004,.094*f,()=>{
     ellipsoid(warm,0,0,0,.0091,.0113,.009,14,10)
     ellipsoid(gold,0,-.0027,.004,.0078,.0086,.0067,14,10)
     ellipsoid(gold,0,-.009,.0054,.0041,.00242,.0035,9,6)
     for(let k of [-1,1]){
        ellipsoid(dark,k*.0034,-.0013,.00984,.0021,.00073,.00062,8,4)
        bead(gilt,[[k*.00055,.00032,.0102],[k*.0034,.001,.01],[k*.0054,-.00021,.009]],.00081,7,5)
     }
     bead(gold,[[0,.0018,.0095],[0,-.0027,.0109],[0,-.0041,.0116]],.00114,7,6)
     ellipsoid(dark,0,-.00673,.00963,.0021,.00053,.00046,7,4)
     ring(0,.0048,0,.0076,13,(j,a)=>{
       ellipsoid(warm,0,-.0025+.0035*cos(a),0,.00251,.0056-.0024*cos(a),.00326,8,5)
       bead(gold,[[-.001,.0011,.0026],[0,.005,.0024],[.002,.005,-.002]],.00092,7,5)
     })
     ellipsoid(warm,0,.007,-.0008,.0071,.0058,.007,12,7)
   })
 })
 group(f*.013,0,.022,0,()=>{
   turn(gold,[[36,5],[41,6],[49,4],[56,4],[61,7],[68,5],[81,5],[87,7],[95,6],[109,4],[114,18],[116,21],[118,20],[119,9],[123,9],[125,14],[140,14],[141,9]],20)
   wire(bright,.02,.117,.0013)
   group(0,.14,0,0,()=>taper(.115,.0113,0,wax,.00087))
 })
}
function amphora(){
 turn(warm,[[0,18],[3,17],[7,8],[17,6],[24,8],[35,14],[42,19],[56,21],[65,16],[69,9],[77,8],[81,13],[84,15],[85,9],[80,7]],29,5,1.51,1.15)
 for(let f of [1,-1]){
   bead(gilt,[[.015*f,.063,0],[.021*f,.078,.001],[.018*f,.086,0],[.011*f,.081,0]],.0023,17,6)
 }
 for(let j=0;j<4;j++){
   let d=.01*j
   bead(gilt,[[.016,.029+d*.58,.012],[-.002,.033+d*.76,.018],[-.013,.051+d*.363,.016],[-.002,.057+d*.24,.022]],.00152,14,5)
 }
}
function pyx(){
 turn(gold,[[0,27],[4,29],[7,23],[12,19],[17,9],[24,7],[28,11],[34,9],[44,7],[48,17],[54,21],[65,20],[70,17],[71,14],[70,0]],27,4,.94)
 wire(bright,.019,.069)
 rod(warm,[0,.084,-.009],[0,.084,-.016],.021,22,.023,true)
 ellipsoid('reliefBorder',0,.084,-.009,.018,.018,.0026,12,9)
 bead(gilt,t=>[.021*sin(tau*t),.084+.021*cos(tau*t),-.008],.002,21,6)
}
export function altarLights(){
 silverCup()
 withSeed(342529,()=>{
    for(let i=0;i<4;i++){
      group(-.787+.143*i,imageRail,-.694,0,smallStand)
      let x=[-.221,-.113,.123,.232][i]
      group(x,imageRail+.001,-.681,i*.712,centralStand)
      let f=i%2?1:-1
      group(.351+i*.143,imageRail,-.697,0,()=>wingBearer(f))
    }
    group(.417,imageRail,-.684,0,amphora)
    group(.56,imageRail,-.687,.298,pyx)
    group(.703,imageRail,-.684,.419,amphora)
 })
}
