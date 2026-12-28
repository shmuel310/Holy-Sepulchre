import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {h} from './latin.mjs'
// The front plane of the cast screen is about X=36.17 in the
// registration. Its two rows of four different scenes flank a
// cartouche. An iron screen stands beneath the gilt upper section.
const metal='latBronze',bright='latBright',iron='latIron',shadow='latDark'
function field(m,x,y,z,w,d,H,rect,gain=1.367){
   const [l,t,r,b]=rect
   tint(gain,()=>panel(m,x,y,z,w,d,.052,[l/1280,1-b/H,r/1280,1-t/H]))
}
function rim(x,y,z,w,d,a,r,m){
 for(let s of [-1,1]){
   box(m,x+s*(w+a)*.5,y,z,a,d+2*a,r,'K')
   box(m,x,y+s*(d+a)*.5,z,w,a,r,'K')
 }
}
function cast(x,top){
 let right=x>0,w=top?.261:.249,d=top?.267:.252
 let m=top?metal:iron,t=top?bright:'iron'
 let Y=top?.751:.224,z=top?-.007:.034
 group(x,Y,z,0,()=>{
   box(shadow,0,0,-.017,w+.026,d+.028,.031,'K')
   if(top){
     // Oblique highlights on the cast faces. Model only the broad relief
     // indicated in the close photographs. Fine chisel marks are colour.
     let k=right?'latinBronze':'latinRaising'
     let [l,b,r,a,H]=right?[750,1337,852,1235,1707]:[14,1658,1257,10,1707]
     const ridge=(u,v)=>{
       let hump=(y,t)=>Math.exp(-(((y-t)/.1)**2))
       let body=(s,b,A=.073,B=.188)=>Math.exp(-(((s-u)/A)**2+((b-v)/B)**2))
       let surface=right?body(.492,.536,.047,.391)+body(.628,.628,.133,.096)+body(.237,.328)+body(.778,.34)+body(.62,.342)+body(.252,.614,.063,.145):body(.769,.726,.096,.195)+body(.457,.407,.124,.15)+body(.725,.433)+body(.154,.322,.106,.19)+body(.212,.117)+body(.836,.26)+body(.317,.635)+.674*hump(v,u*.832+.21)
       return .0027+.0081*surface+.0014*sin(34*v+13*u)*cos(20*u)*sin(PI*u)*sin(PI*v)
     }
     tint(right?1.718:1.033,()=>grid(k,36,36,(u,v)=>{
       let f=.003,P=[(u-.5)*w,(v-.5)*d,ridge(u,v)]
       let n=unit([(ridge(u-f,v)-ridge(u+f,v))/(w*2*f),(ridge(u,v-f)-ridge(u,v+f))/(d*2*f),1])
       return [P,n,mix(l,r,u)/1280,1-mix(b,a,v)/H]
     }))
   }else{
     field('latinBronze',0,0,.003,w,d,1707,right?[765,1451,861,1547]:[395,1454,487,1550],1.701)
   }
   rim(0,0,.005,w,d,.006,.016,t)
   rim(0,0,.008,w+.012,d+.012,.009,.022,m)
   rim(0,0,.002,w+.03,d+.03,.006,.014,t)
   for(let s of [-1,1])for(let t of [-1,1])sphere(m,s*(w*.5+.011),t*(d*.5+.012),.016,.0064,7,4)
 })
}
function linkage(x){
 group(x,.749,-.002,0,()=>{
  box('night',0,0,-.029,.158,.292,.038,'K')
  rim(0,0,.003,.146,.278,.007,.022,metal)
  rim(0,0,.016,.15,.281,.0035,.008,bright)
  for(let side of [-1,1])for(let f of [-1,1]){
    let p=(a,b,z=0)=>[side*a,f*b,.013+z]
    let arc=[]
    for(let i=0;i<=10;i++){
      let t=i*(1.089*PI)/10
      arc.push(p(.0315+.033*cos(t),.093+.0335*sin(t)))
    }
    coil(metal,arc,.0067,5)
    coil(metal,[p(0,.012),p(.033,.051),p(.057,.08),arc[0]],.0064,5)
    coil(metal,[p(.064,.031),p(.037,.054),p(.017,.092),p(.0,.087)],.007,5)
    let A=Array.from({length:5},(_,k)=>p(.068-.013*sin(k*.371),.032-.008*k))
    coil(bright,A,.0048,5)
    sphere(bright,...p(.035,.054,.006),.0056,7,4)
  }
  ellipsoid(metal,0,0,.021,.031,.021,.008,12,6)
  for(let j=-2;j<=2;j++){
    rod(bright,[j*.007-.009,-.015,.027],[j*.007+.009,.015,.027],.0017,4)
    rod(bright,[j*.007+.009,-.015,.027],[j*.007-.009,.015,.027],.0017,4)
  }
 })
}
function wrought(){
 for(let c of [-.454,.454]){
   for(let side of [-1,1]){
     const p=(x,y,z=0)=>[c+side*x,y,.053+z]
     let sweep=(X,Y,R,T,s,d,k=9)=>{
       const pts=[]
       for(let j=0;j<=k;j++){
         let a=s+d*j/k,r=R*(1-j/k*.497)
         pts.push(p(X+r*cos(a),Y+T*r/R*sin(a)))
       }
       coil(iron,pts,.0083,5)
       sphere('iron',...pts[k],.011,6,4)
     }
     sweep(.244,.117,.1,.101,1.49,-7.714,17)
     sweep(.244,.336,.091,.098,-1.632,7.852,17)
     sweep(.167,.213,.045,.083,1.2,-5.32,9)
     let l=[p(.32,.067),p(.225,.224),p(.177,.339),p(.198,.381)]
     coil(iron,l,.008,5)
     for(let f of [-1,1]){
       for(let j=0;j<3;j++)sweep(.043+j*.053,f===1?.41:.034,.031,.019,PI,-5.22,7)
     }
     coil(iron,[p(.285,.238),p(.237,.221),p(.2,.26),p(.174,.249)],.0073,5)
     for(let f of [-1,1]){
       let r=.081
       coil(iron,Array.from({length:9},(_,i)=>p(.306-.11*sin(i*PI/8),.229+f*r*(i/8.0))),.0061,5)
     }
   }
   cast(c,false)
 }
 for(let X of [-.903,0,.903]){
   for(let f of [-1,1]){
     box(iron,X+.125*f,.224,.059,.018,.452,.022,'K')
     for(let y of [.062,.354])box('iron',X+.125*f,y,.064,.035,.016,.036,'K')
     for(let t of [-1,1]){
       let p=[]
       for(let j=0;j<=14;j++){
        let a=j/14*tau
        p.push([X+f*(.055+.05*sin(a)),.224+t*(.121+.077*cos(a)),.055])
       }
       coil(iron,p,.0072,5)
       rod(iron,[X+f*.032,.226,.054],[X+f*.097,.227+t*.075,.054],.008,5)
     }
   }
   ellipsoid(iron,X,.228,.056,.051,.036,.015,12,4)
 }
}
function metalwork(){
 box('night',0,.245,-.381,2.036,.481,.79,'T')
 box(iron,0,.022,-.368,2.093,.035,.83,'B')
 box(shadow,0,.715,-.391,2.046,.502,.764,'TB')
 box(metal,0,.731,-.342,1.987,.492,.646,'KBT')
 for(let [t,y,width,depth] of [
   [.026,.474,2.092,.019],[.022,.494,2.088,.012],[.015,.511,2.065,.026],[.009,.521,2.084,.029],[.01,.535,2.057,.016],[.009,.548,2.014,.008],
   [.026,.572,2.013,-.004],[.014,.91,2.041,.025],[.029,.936,2.072,.028],[.016,.961,2.087,.036]]){
   box(t<.017?bright:metal,0,y,depth-.411,width,t,.822,'K',.23)
 }
 for(let s of [-1,1]){
   box(metal,.911*s,.738,-.013,.129,.355,.04,'K')
   for(let x of [.371,.519,.843,.915,.964])box(bright,x*s,.729,-.014,.007,.391,.037,'K')
   cast(s*.455,true)
   linkage(s*.188)
   linkage(s*.742)
   // Reverse curves of each corner volute.
   let edge=(t,l=.0)=>[s*(.974+.029*sin(t*PI)+l),.577+.376*t,.003+.015*sin(t*PI)+.036*t]
   let A=Array.from({length:12},(_,j)=>edge(j/11))
   coil(metal,A,.028,7)
   coil(bright,A.map(([x,y,z])=>[x,y,z+.027]),.005,5)
   for(let j=0;j<7;j++){
     let a=edge(.08+j*.078)
     ellipsoid(bright,a[0]+.006*s,a[1],a[2]+.024,.012,.022,.006,6,4)
   }
   ellipsoid(metal,.955*s,.786,.025,.038,.062,.016,10,6)
 }
 box(metal,0,.744,-.003,.118,.49,.044,'K')
 for(let s of [-1,1])box(bright,.056*s,.722,.021,.004,.398,.01)
 // De-skew the lettering within its inset plane.
 tint(1.041,()=>grid('latinScript',4,12,(u,v)=>{
   let a=u+.026
   return [[.106*(u-.5),.548+.36*v,.0205],[0,0,1],mix(149+126*a,134+131*a,v)/426,1-mix(565-a*34,40+a*11,v)/568]
 }))
 wrought()
}

const table=1.045
function cloth(){
 box(metal,0,.986,-.368,2.144,.053,.884,'K')
 box('latCloth',0,1.022,-.349,2.179,.046,.901,'B',.138)
 // Scalloped edge bound in white tape. Motifs are mapped only to the
 // hanging edge. The folds down the sides continue to the cornice.
 let P=(u,v)=>{
   let N=36,wave=sin(tau*u*N),ebb=.5+.5*cos(tau*u*N)
   return [mix(-1.084,1.084,u),mix(.892+.012*ebb,1.046,v),.117+.0027*wave+.008*sin(4.781*PI*u)*(1-v)]
 }
 for(let j=0;j<9;j++){
   let f=(u,v)=>P((j+u)/9,v)
   grid('linenTrim',32,6,(u,v)=>{
     const p=f(u,v),n=unit(crossP(minus(f(u+.002,v),p),minus(f(u,v+.002),p)))
     return [p,n,mix(406,550,u)/1280,1-mix(1216-1.74*u,1186-1.11*u,v)/1707]
   })
 }
 box('latCloth',0,1.042,.107,2.179,.012,.043,'K')
 coil('latCloth',Array.from({length:145},(_,k)=>P(k/144,0)),.003,5)
 for(let s of [-1,1]){
    let f=(u,v)=>{
       let a=sin(tau*3.1*u+v*.961),b=sin(tau*8.403*u-v*1.263)
       let d=.037*a+.027*b
       let t=1-v
       return [s*(1.081+t*(.052+d)),1.045-t*(.604+d*.55+.031*sin(tau*2.03*u)),mix(.11,-.822,u)-(.021+.019*b)*t]
    }
    grid('latCloth',44,17,(u,v)=>{
      let p=f(u,v),n=mul(unit(crossP(minus(f(u+.001,v),f(u-.001,v)),minus(f(u,v+.001),f(u,v-.001)))),s)
      return [p,n,u,v]
    },s<0)
    for(let v of [.018,.035,.866]){
     coil('castwhite',Array.from({length:43},(_,k)=>f(k/42,v)),.0036,5)
    }
 }
}
function book(){
 group(-.31,table+.005,-.138,.031,()=>{
   let r=.238,w=.361,s=.172
   function p(x,z,t){return [x,s*z+t*r,z*(-r)+s*t]}
   for(let [t,m]of [[.0,'brass'],[.011,'castwhite'],[.111,'wine']]){
      let X=t>.0&&t<.1?w-.047:w
      let P=(x,z)=>p(x,z,t)
      quad(m,P(-X*.5,0),P(X*.5,0),P(X*.5,1),P(-X*.5,1),.12)
      if(t>.01){
       for(let f of [-1,1]){
        let x=X*.5*f
        rod(bright,p(x,.01,t),p(x,1,t),.0034,4)
        if(t<.02)quad('castwhite',p(x,0,t),p(x,0,.11),p(x,1,.11),p(x,1,t))
       }
       rod(bright,p(-X*.5,1,t),p(X*.5,1,t),.0034,4)
       rod(bright,p(-X*.5,0,t),p(X*.5,0,t),.0034,4)
      }
   }
   for(let f of [-1,1])rod('oxidised',p(f*w*.27,.861,.0),[f*w*.27,0,-r*1.111],.006,5)
   box('giltshield',0,.017,.021,.249,.035,.014)
   quad('castwhite',p(-.148,0,.011),p(.148,0,.011),p(.148,0,.111),p(-.148,0,.111))
 })
}
export function latinStick(x,y,z,seed=0){
 group(x,y,z,0,()=>{
   let mat='whitegold'
   profile(mat,0,0,0,[[0,.059],[.012,.062],[.017,.056],[.025,.052],[.033,.039],[.048,.032],[.059,.028],[.066,.039],[.074,.038],[.079,.03],[.187,.026],[.202,.029],[.213,.029],[.216,.024],[.222,.024],[.228,.019],[.281,.024],[.304,.028],[.31,.033],[.322,.047],[.331,.046],[.336,.035]],16)
   for(let j=0;j<5;j++){
     let a=j*tau/5
     let pts=Array.from({length:7},(_,k)=>[.026*sin(a+k*.253),.086+.018*k,.026*cos(a+k*.253)])
     coil(metal,pts,.0046,5)
     sphere(bright,...pts[j%2?2:4],.0066,6,4)
   }
   ring(0,.334,0,.036,10,()=>{
     ellipsoid(bright,0,.005,0,.0075,.014,.006,6,4)
   })
   let l=seed%2===0?.262:.273
   tube('waxen',0,.333,0,.029,.0277,l,16,'T')
   for(let [t,m,w] of [[.367,mat,.006],[.477,'oxidised',.006],[.489,mat,.009],[.505,mat,.004]]){
     cyl(m,0,t,0,.0296,w,16)
   }
   rod('night',[0,.329+l,0],[.002,.351+l,.001],.0025,4)
   ellipsoid('flame',0,.357+l,0,.0088,.021,.008,8,5)
   ellipsoid('spot',0,.35+l,.003,.0068,.013,.008,7,4)
   halo(0,.36+l,0,.172,[1,.603,.166],.526)
   lamp(0,.376+l,.006,.079,.217,[1,.684,.325])
 })
}
function altarCross(){
 group(0,table,-.684,0,()=>{
   profile('karat',0,0,0,[[0,.053],[.014,.068],[.024,.067],[.038,.046],[.052,.038],[.073,.043],[.09,.031],[.102,.024],[.118,.025],[.12,.015],[.192,.015],[.203,.032],[.218,.023],[.235,.015]],16)
   rod(metal,[0,.208,0],[0,.306,0],.012,8)
   group(0,.253,0,0,()=>{
      cruciform(metal,0,0,0,.288,.229,.012,true)
      cruciform('whitegold',0,.002,.006,.279,.226,.005,true)
      // A small cast figure and the title plaque.
      box(bright,0,.249,.016,.054,.018,.005)
      for(let j of [-1,1]){
         rod('karat',[0,.138,.023],[.051*j,.155,.021],.011,6,.006)
         rod('karat',[.051*j,.155,.021],[.093*j,.18,.015],.0064,6,.0044)
         sphere(bright,.093*j,.18,.015,.007,6,4)
         rod('karat',[.012*j,.091,.026],[.007*j-.007,.064,.03],.0098,6,.0074)
         rod('karat',[.007*j-.007,.064,.03],[.002*j+.003,.021,.016],.0074,6,.0038)
         ellipsoid('karat',.003,.016,.018,.005,.008,.007,6,4)
      }
      ellipsoid('karat',-.006,.169,.029,.014,.018,.015,10,7)
      ellipsoid('karat',0,.131,.022,.022,.036,.011,10,6)
      ellipsoid('karat',.003,.099,.026,.018,.028,.012,10,6)
      ellipsoid(bright,.001,.086,.025,.022,.012,.013,8,5)
   })
 })
}
function redLamp(x,y,z){
 group(x,y,z,0,()=>{
   profile('silvered',0,0,0,[[0,.061],[.02,.054],[.035,.04],[.043,.022],[.092,.018],[.106,.03],[.118,.035],[.127,.02],[.148,.04],[.159,.081],[.191,.104],[.207,.096],[.224,.06],[.257,.045],[.303,.062],[.343,.051],[.368,.035]],16)
   tube('rubyglass',0,.342,0,.033,.032,.143,14,'T')
   ring(0,.12,0,.043,6,()=>{
     ellipsoid('chased',0,.157,0,.014,.048,.011,8,4)
     rod('silvered',[0,.023,0],[0,.076,.067],.0063,5)
     sphere('silvered',0,.082,.070,.012,7,4)
   })
   for(let s of [-1,1])coil('silvered',[[.029*s,.302,.031],[.038*s,.343,.027],[.024*s,.378,.036],[.026*s,.413,.028]],.0041,5)
   cyl('flame',0,.439,.013,.012,.031,8)
   halo(0,.424,.023,.227,[1,.064,.018],.538)
   lamp(0,.462,.006,.079,.202,[1,.091,.046])
 })
}
function altar(){
 const location=[36.141,4.65,19.288]
 group(...location,-PI/2+.007,()=>{
   metalwork()
   cloth()
   book()
   for(let f of [-1,1])for(let j=1;j<=3;j++)latinStick(f*(.308*j+.003*(j-2)),table,-.623,j+(f===1?1:0))
   altarCross()
   redLamp(-.801,table,-.423)
   redLamp(.798,table,-.423)
   lamp(0,1.672,-.703,.611,.577,[1,.863,.646])
   lamp(.076,1.291,.87,1.012,.833,[1,.896,.709])
   for(let s of [-1,1])lamp(s*.631,.571,.698,.294,.477,[1,.87,.698])
 })
}
export function nailingAltar(){
 withSeed(17573,()=>tag('furnish',()=>grain(.17,altar)))
}

