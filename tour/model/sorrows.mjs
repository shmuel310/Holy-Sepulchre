import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {readFileSync} from 'node:fs'
import {withSeed} from './geom.mjs'
import {rect,h} from './latin.mjs'

// The visible form behind the glazing is a sampled relief. A single
// close view supplies the colour. The separate case and door are
// taken from the recess and foreground tie points, respectively.
const iron='latIron',onyx='roughmarble',ag='latAg'
const base=5.632,cx=36.29,mz=17.09,top=6.58
function effigy(){
 const raw=readFileSync(new URL('sorrows.bin',import.meta.url))
 const d=new Uint16Array(raw.buffer,raw.byteOffset,raw.length>>1),[n,m]=d
 const ix=(i,j)=>2+5*(clamp(i,0,n)+(n+1)*clamp(j,0,m))
 function p(i,j){
   let k=ix(i,j)
   return [d[k]/1e4+36,d[k+1]/1e4+5,d[k+2]/1e4+16]
 }
 const slope=(i,j)=>unit(crossP(minus(p(i+1,j),p(i-1,j)),minus(p(i,j+1),p(i,j-1))))
 tint(1.213,()=>grid('veilLining',n,m,(u,v,i,j)=>{
    let a=ix(i,j)
    const N=unit(plus(mul(slope(i,j),.768),[-.232,0,0]))
    return [p(i,j),N,(d[a+3]-3640)/5700,1-(d[a+4]-2440)/10340]
 }))
 // Velvet lining beneath the jewellery. A dark return closes the
 // blind sides of the insert, set back from the chased brass door.
 for(let i of [0,n])grid('porphBase',4,m,(u,v,_,j)=>{
    let a=p(i,j),b=[36.817,a[1],mz+(i?.338:-.339)]
    return [interp(a,b,u),[0,0,i?-1:1],u*.39,v*.933]
 },!!i)
 box('latDark',36.827,6.389,mz,.034,1.124,.761)
 box('veilVelvet',36.515,5.895,mz,.443,.081,.596,'B')
 for(let j=0;j<24;j++){
   let r=rand(.006,.011),a=rand(-.221,.198),x=rand(36.343,36.382)
   ellipsoid(j%5?'gold':'whitegold',x,5.941,mz+a,r,.006,1.45*r,7,4)
 }
}
function sword(){
 // Endpoints reconstructed independently. The hilt stands in front
 // of the wall of the case. The tip disappears between the hands.
 let a=[36.527,6.232,17.167],b=[36.498,6.429,17.325],c=[36.488,6.469,17.356]
 let side=unit([0,.156,-.195]),up=unit(minus(b,a)),ridge=unit(crossP(up,side))
 let T=(t,f,s)=>plus(interp(a,b,t),plus(mul(side,f*(.0031+t*.0036)),mul(ridge,s*.002)))
 for(let f of [-1,1])for(let s of [-1,1]){
   quad(s*f<0?'latAg':'latBronze',T(0,f,0),T(1,f,0),T(1,0,s),T(0,0,s),.03)
 }
 for(let f of [-1,1]){
   let alc=plus(b,mul(side,f*.0297))
   rod('gold',b,alc,.0042,8,.0036,true)
   sphere('latBright',...alc,.0053,9,5)
   for(let j=0;j<5;j++)sphere('gold',...interp(b,alc,(j+1)/6),.0048,7,4)
 }
 rod('gold',b,c,.005,8,.004,true)
 for(let j=0;j<8;j++)sphere('latBronze',...interp(b,c,(j+1)/10),.0055,7,5)
 sphere('whitegold',...b,.009,9,5)
 sphere('gold',...c,.0102,11,7)
 sphere('latDark',c[0]-.009,c[1],c[2],.0044,9,5)
}
function casework(){
 let floor=5.848
 box(onyx,0,5.744,-.22,.837,.225,.58)
 box('cassis',0,5.723,-.211,.841,.016,.577)
 box('grigio',0,5.781,-.209,.856,.034,.59)
 box('blackH',0,5.808,-.21,.84,.015,.579)
 box('latDark',0,5.828,-.224,.801,.015,.566)
 for(let [r,w,Z,t,m] of [[.31,.105,-.265,.535,onyx],[.334,.048,.002,.033,'cassis'],[.368,.018,.009,.03,'blackH'],[.303,.019,.002,.024,'latDark'],[.26,.046,.007,.017,'latBright'],[.254,.009,.005,.025,'latBronze']]){
   frame(m,0,floor,Z,r,top-floor,w,t,0,48)
 }
 for(let [r,z,a,m] of [[.37,.02,.016,'grigio'],[.393,.012,.004,'blackH'],[.305,.013,.0045,'whitegold'],[.262,.016,.005,'gold']]){
   mould(m,0,top,z,r,0,a,48,8)
   for(let j of [-1,1])cyl(m,j*r,floor,z,a,top-floor,8)
 }
 box('latBright',0,5.857,.005,.617,.042,.023)
 box('whitegold',0,5.874,.013,.517,.005,.012)
 box('latBronze',0,5.831,.002,.618,.007,.023)
 ellipsoid('latBright',-.288,6.231,.024,.011,.015,.007,10,6)
 ellipsoid('night',-.288,6.23,.03,.003,.004,.003,6,5)
 panel('plateGlass',0,(5.87+top)*.5,.008,.512,top-5.87,.124)
 tympanum('plateGlass',0,top,.008,.257,0,44)
 lamp(0,6.589,-.063,.168,.326,[1,.85,.682])
 lamp(-.076,6.167,-.025,.117,.272,[1,.821,.748])
}
function support(){
 let b=h+.012
 box('calPaper',0,b-.006,-.007,1.156,.017,1.54,'B')
 box('sectile',0,b+.006,.173,1.092,.014,1.236,'B')
 box('crownGold',0,b+.015,.175,1.064,.014,1.186,'B')
 box('jerusalemrose',0,b+.026,.103,.472,.048,.468)
 profile('crema',0,b+.05,.103,[[0,.215],[.016,.215],[.024,.19],[.047,.185],[.064,.174,'calPillar'],[.071,.163,'breccia'],[.751,.163,'calPillar'],[.763,.174],[.776,.197],[.799,.212],[.819,.211]],28)
 box('calPaper',0,5.532,.103,.421,.087,.424)
 // The large glazed inspection cover runs under the north edge of
 // the mensa and continues below its grille.
 let a=-.402
 box('crema',a,h+.066,.203,.286,.124,.978)
 for(let f of [-1,1]){
  box('blackH',a,h+.148,.203+f*.48,.289,.047,.013)
  box('blackH',a+f*.138,h+.137,.203,.013,.065,.961)
  box(iron,a+f*.138,h+.027,.203,.018,.026,.953)
 }
 box('plateGlass',a,h+.151,.203,.27,.009,.943,'BLRFK')
 for(let f of [-1,1])for(let g of [-1,1])box('cassis',a+f*.137,h+.098,.203+g*.47,.021,.133,.021)
 box('sugar',0,base-.042,.107,1.205,.081,1.102,'T',.13)
 box('latCloth',0,base-.009,.11,1.211,.013,1.108,'T',.161)
 box('latAg',0,base-.006,.11,1.219,.007,1.117,'BT',.156)
 box('opaline',0,base-.003,.109,1.212,.006,1.109,'B',.121)
 box('sugar',-.59,base+.058,-.046,.026,.136,.826)
 box('latAg',-.591,base+.134,-.046,.026,.009,.833)
 // A fabric border hangs under the silver edge.
 const m='veilRail', [a1,b1,c1,d1]=rect(m,[173,1043,551,1111])
 for(let f of [-1,1])for(let j=0;j<2;j++){
   tint(1.774,()=>grid(m,16,4,(u,v)=>{
     let x=f*(j+u)*.299,y=base-.069+(v-.5)*.117
     return [[x,y,.668+.007*(1-v)+.006*sin(42*x)],[0,0,1],mix(a1,c1,j?1-u:u),mix(b1,d1,v)]
   },f<0))
 }
 for(let f of [-1,1])grid('latCloth',13,8,(u,v)=>{
   let z=.655-.716*u,t=1-v
   return [[f*(.594+.057*t+.009*cos(27*z)*t),base-.017-t*(.239-.111*u),z],[f,0,.161*cos(27*z)*t],u,v]
 },f<0)
}

function light(x,z){
 group(x,base,z,0,()=>{
   let m='latBright'
   profile(ag,0,0,0,[[0,.041],[.005,.049],[.009,.051],[.015,.043],[.018,.034],[.025,.022],[.033,.025],[.037,.03]],18)
   profile(m,0,.033,0,[[0,.026],[.006,.029],[.009,.036],[.014,.037],[.02,.039],[.035,.041]],18)
   ring(0,.057,0,.041,9,()=>{
      ellipsoid(m,0,.008,0,.011,.016,.0025,6,5)
      ellipsoid('gold',0,.024,0,.005,.011,.003,5,4)
   })
   profile('veilBowl',0,.055,0,[[0,.038],[.067,.043],[.093,.042],[.127,.043,'veilFire'],[.143,.044],[.149,.046,'veilFire'],[.152,.049],[.155,.049],[.158,.043]],24)
   tube('veilFire',0,.208,0,.045,.042,.005,24,'T')
   ellipsoid('flame',0,.219,0,.008,.017,.007,8,4)
   halo(0,.208,.046,.129,[1,.092,.146],.324)
   lamp(0,.247,0,.048,.15,[1,.149,.087])
 })
}
function stick(x,z,j){
 group(x,base,z,0,()=>{
  let m='latAg'
  ring(0,.002,0,.05,3,()=>{
   ellipsoid(m,0,.01,0,.012,.01,.012,8,4)
   rod(m,[0,.011,0],[0,.083,-.021],.0077,6,.006)
   ellipsoid(m,0,.078,-.019,.006,.022,.006,8,4)
   rod('whitegold',[0,.084,-.019],[0,.102,-.049],.0047,5)
  },PI)
  profile(m,0,0,0,[[.012,.07],[.021,.066],[.025,.058],[.029,.061],[.032,.047],[.082,.04],[.09,.044],[.092,.028],[.119,.014],[.125,.024],[.132,.025],[.141,.014],[.235,.014],[.244,.018],[.264,.022],[.272,.035],[.282,.034],[.29,.047],[.294,.045]],12)
  cyl('waxen',0,.289,0,.017,.071+.004*j,12,'T')
  for(let i=0;i<4;i++){
    let a=i*1.31
    ellipsoid('waxen',.017*sin(a),.338+.004*j,.017*cos(a),.003,.018,.003,5,4)
  }
  rod('night',[0,.357+.004*j,0],[.002,.37+.004*j,0],.0025,5)
 })
}
function metalwork(){
 let m=iron
 // Three adjacent circles. Open spirals in the lateral panels
 // and a central radiating sun with alternating long and short rays.
 group(0,5.036,.737,0,()=>{
   for(let f of [-1,1]){
      box(m,-.031,f*.305,-.004,1.098,.014,.017)
      box(m,0,f*.135,0,.824,.008,.023)
      box(m,-.002,f*.257,0,.831,.016,.021)
   }
   box(m,-.031,-.353,-.004,1.098,.093,.045)
   box('latDark',-.031,-.324,.014,1.099,.016,.024)
   for(let x of [-.568,-.418,-.14,.14,.418]){
      box(m,x,0,0,.017,.636,.027)
   }
   for(let j=1;j<5;j++)box(m,-.557+.03*j,0,-.005,.005,.588,.012)
   for(let k=-2;k<7;k++)box(m,-.498,k<2?k*.134:.171+.021*(k-2),.001,.145,.005,.008)
   function curl(x,y,r,f,s,n=19){
     let a=Array.from({length:n+1},(_,i)=>{
       let t=i/n,b=9.381*t
       return [x+s*sin(b)*r*(1-t*.888),y+f*cos(b)*r*(1-t*.888),.013]
     })
     coil(m,a,.0054,4)
     ball(...a[n])
   }
   const ball=(x,y,z)=>ellipsoid('latDark',x,y,z,.007,.007,.006,6,4)
   for(let j of [-1,0,1]){
      let x=j*.278
      coil(m,Array.from({length:39},(_,i)=>[x+.133*sin(tau*i/38),.13*cos(tau*i/38),.01]),.008,5)
      for(let s of [-1,1])for(let f of [-1,1]){
        if(j)curl(x+s*.051,f*.052,.047,f,s)
        ellipsoid(m,x+s*.048,.189*f,0,.02,.018,.013,9,4)
        let curve=Array.from({length:12},(_,i)=>{
          let t=i/11
          return [x+s*.124*t,f*(.186-.03*sin(t*PI)+.029*t),.009]
        })
        coil(m,curve,.006,4)
        ball(x+s*.112,f*.117,.008)
      }
      for(let f of [-1,1])box(m,x,.213*f,.011,.256,.01,.022)
   }
   for(let i=0;i<20;i++){
     const p=(a,r,t)=>[r*sin(a),r*cos(a),t],a=i*PI/10,r=i%2?.092:.127
     let a1=p(a-.186,.033,.017),a2=p(a+.186,.033,.017),b=p(a,r,.016)
     tri(m,a1,b,[0,0,.029]);tri(m,b,a2,[0,0,.029])
   }
   ellipsoid('latDark',0,0,.021,.035,.035,.012,12,6)
 })
}
export function sorrows(){
 withSeed(54871,()=>{
   effigy();sword()
   group(cx,0,mz,-PI/2,()=>{
     casework()
     support()
     metalwork()
     for(let s of [-1,1]){
        light(s*.174,.158)
        stick(s*.324,.155,s>0?2:0)
        stick(s*.49,.146,s>0?3:1)
     }
     lamp(-.162,5.189,.684,.082,.355,[1,.822,.69])
     lamp(.009,6.127,.521,.519,.619,[1,.826,.641])
   })
 })
}

