// The Chapel of the Angel. Four close photographs and the wider axial
// view constrain the proportions of the central case. See pedFit.py.
// The mouldings and the unseen returns are interpretative. Two different
// inscriptions are retained only on the two faces that are photographed.
import {PI,tau,sin,cos,sqrt,abs,max,min,pow,hypot,mix,clamp,rand,unit,plus,
 tag,group,tint,grid,box,plane,rod,profile,cyl,ellipsoid,sphere,lamp,halo,cutRecord,withSeed,keepGrid} from './geom.mjs'
import {sheet,bead,section,course,project,cat,ease} from './shrineKit.mjs'
import {pedestal,chapelDatum} from './measures.mjs'

const white='shrineIvory',ash='shrineAsh',rose='caseRose',dark='caseDark',iron='caseIron'
const R=.193,D=.169,corn=.196,side=.175,floor=chapelDatum
const faces=cb=>{
 for(let n=0;n<4;n++)group(0,0,0,n*PI/2,()=>cb(n,n%2?D:R,n%2?R:D))
}
function plinth(){
 // Double ogee on a low dark marble square. The daylight photographs
 // show a fractured pink base step with a narrow neck above it.
 course(dark,[[floor,.208],[.124,.214],[.134,.214],[.139,.21],[.144,.199],[.146,.196],[.149,.196],[.154,.188],[.163,.186],[.167,.191],[.172,.192],[.179,.188],[.186,.174],[.196,.166],[.198,.165],[.201,.156],[.207,.156]],{cap:'T'})
 course(rose,[[.204,.151],[.208,.155],[.255,.155],[.259,.153],[.264,.146],[.265,.144],[.267,.144],[.268,.14],[.278,.133],[.281,.128],[.29,.118],[.297,.113],[.3,.111],[.303,.113],[.31,.113],[.313,.109],[.319,.104],[.33,.096],[.344,.091],[.349,.089],[.356,.089],[.389,.091],[.425,.097],[.464,.108],[.47,.11],[.475,.116],[.479,.117],[.484,.125],[.489,.125],[.493,.125],[.498,.128],[.503,.125],[.509,.124],[.516,.134]],{radius:.006})
 bead('shrineHoney',[[.013,.205,.152],[.012,.238,.155],[.006,.252,.155],[.009,.26,.15],[.007,.267,.144],[.016,.273,.136],[.026,.28,.13],[.051,.29,.118],[.072,.291,.117],[.096,.28,.13],[.115,.271,.138],[.14,.265,.138]],.0015,23,5)
 for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
   // Stylised trefoil in the expanding neck, beneath the lotus moulding.
   for(let f of [-1,1]){
    bead(rose,[[0,.448,.104],[f*.018,.445,.1],[f*.025,.429,.098],[f*.039,.423,.097],[f*.046,.408,.096],[f*.043,.397,.095],[f*.026,.389,.093],[0,.389,.092]],.0054,14,6)
    for(let j=0;j<3;j++)bead(rose,[[f*.03,.39,.091],[f*(.04+j*.005),.377,.092],[f*(.066-j*.008),.365,.093],[f*.031,.369+j*.004,.093],[0,.37+j*.005,.092]],t=>.0022+.0011*sin(t*PI),10,6)
   }
   ellipsoid(rose,0,.414,.098,.016,.014,.006,8,5)
   // Keep a solid core in the coarser representation between the lobes.
   for(let j=-5;j<=5;j++)ellipsoid(rose,j*.021,.493,.125,.0097,.017,.0081,7,4)
   const rows=[[.511,.126],[.522,.144],[.532,.154],[.55,.163],[.588,.174],[.603,.18],[.611,.189],[.619,.19],[.625,.197]]
   sheet(rose,9*8,14,(s,t)=>{
      let [y,a]=cat(rows,t),w=.0041+.0033*sin(t*PI)
      let b=w*(.34-.94*cos(9*tau*s)+.394*cos(18*tau*s))*(1-.71*pow(abs(2*t-1),6))
      return [(2*s-1)*a,y,a+b*sin(PI*s)**.15]
   })
 })
 cutRecord(0,0,.51,0,.115,.169,.169)
 course(rose,[[.615,.19,.181],[.62,.2,.184],[.625,.201,.184],[.631,.201,.185]],{radius:.006})
 course('shrineHoney',[[.627,.213,.188],[.631,.22,.194],[.635,.222,.196],[.675,.222,.196],[.679,.219,.194],[.681,.215,.19]],{cap:'TB',radius:.009})
}

const east=project([800,600],[[222,477],[556,470],[552,517],[226,526]])
const south=project([1555,1166],[[392,735],[701,894],[705,973],[398,800]])
function label(n,a,b){
 const w=a*.739,y=.789,z=b+.019
 // The short lugs on the ends have a second, smaller radius.
 const outline=x=>.0304*(1-.242*ease(.679,.882,abs(x)))*
  sqrt(max(0,1-clamp((abs(x)-.862)/.14)**2))
 const labelPoint=(s,t,f=1,q=z)=>{
   const x=2*s-1
   return [x*f*w,y+(t*2-1)*outline(x)*f,q+.0021*(1-x*x)]
 }
 const photo=n===0?east:n===3?south:null
 if(photo){
   tint(n===0?1.23:.927,()=>sheet(n===0?'caseEast':'caseSouth',48,9,labelPoint,false,
    ([x,h])=>photo(x/(2*w)+.5,(h-y)/.061+.5)))
 }else sheet(white,36,4,labelPoint)
 // Lower return and projecting double lip. Both rims return to the case.
 for(let j of [0,1]){
  sheet(white,48,4,(s,t)=>labelPoint(s,j,1+.039*t,z-.013*t),j===0)
  const path=(f,r)=>t=>labelPoint(t,j,f,r)
  bead(white,path(1.018,z-.003),.0039,44,6)
  bead(white,path(1.056,z-.01),.0051,44,6)
  sheet(ash,44,3,(s,t)=>labelPoint(s,j,1.062+.025*t,z-.011-.012*t),j===0)
 }
 for(let f of [-1,1]){
  ellipsoid(white,f*w*1.022,y,b+.011,.01,.008,.008,10,5)
  bead(white,[[f*w*1.016,.79,b+.008],[f*w*1.057,.797,b+.009],[f*w*1.008,.814,b+.009],
   [f*w*.874,.824,b+.011],[f*w*.778,.824,b+.012],[f*w*.73,.831,b+.011],[0,.831,b+.01]],t=>.006-.001*cos(4*t*PI),23,8)
  ellipsoid(ash,f*w*.824,.824,b+.012,.007,.005,.005,9,5)
  for(let i=1;i<=3;i++){
   const r=i*.139*a
   bead(white,[[f*r*.1,.755,b+.008],[f*r*.434,.737+i*.002,b+.011],[f*r*.802,.718+i*.003,b+.012],[f*r,.69+i*.003,b+.012]],
    t=>.0022+(.0081-.001*i)*pow(max(0,sin(PI*t)),.5),9,7)
  }
  bead(white,[[f*a*.321,.714,b+.005],[f*a*.47,.707,b+.005],[f*a*.899,.705,b+.004]],.0046,7,7)
  bead(white,[[f*a*-.014,.692,b+.006],[f*a*.601,.691,b+.006],[f*a*.97,.691,b+.006]],.006,6,7)
 }
 ellipsoid(white,0,.724,b+.011,.009,.029,.009,10,6)
 ellipsoid(white,0,.754,b+.008,.011,.012,.011,10,6)
}
function drapery(a,b){
 // Folds, chased grooves, rosette and pendant.
 for(let f of [-1,1]){
  let ribbon=[[.012,.938],[.026,.916],[a*.231,.898],[a*.42,.891],[a*.55,.894],[a*.686,.907],[a*.845,.928],[a*.956,.934]]
  const pt=(t,k=0)=>{let [x,y]=cat(ribbon,t);return [f*x,y+k*(.47+.53*sin(PI*t)),b+.008+.003*sin(t*PI)]}
  sheet(white,24,5,(u,v)=>{
    const p=pt(u,mix(-.011,.009,v))
    p[2]+=sin(v*tau)*.002-.004
    return p
  },f<0)
  for(let [k,width] of [[-.012,.0037],[-.005,.0031],[.004,.0052],[.013,.0062]]){
   bead(white,t=>pt(t,k),t=>width*(.53+.47*sin(PI*t)),28,6)
  }
  bead(white,[[f*a*.882,.7,b],[f*a*.9,.869,b],[f*a*.893,.948,b]],.004,6,6)
 }
 ellipsoid(ash,0,.889,b,.024,.054,.01,10,6)
 for(let i=0;i<3;i++){
   let y0=.842+i*.013
   bead(white,t=>{
    let u=sin(t*PI),s=(.021-.005*i)
    return [s*sin(t*tau)*(.63+.62*u),.93+u*u*(y0-.93),b+.006+i*.004]
   },t=>.0036+.0018*sin(t*PI),24,7)
 }
 ellipsoid(white,0,.903,b+.017,.008,.025,.009,9,6)
 bead(white,t=>{
    let r=.015+.003*cos(t*tau*4)
    return [r*sin(t*tau),.936+r*.897*cos(t*tau),b+.019]
 },.0047,32,8)
 ellipsoid(white,0,.936,b+.018,.006,.006,.007,9,6)
}
function shafts(){
 for(let i of [-1,1])for(let j of [-1,1])group(i*corn,0,j*side,0,()=>{
  profile(white,0,0,0,[[.68,.019],[.684,.022],[.69,.022],[.693,.019],[.694,.016],[.699,.015],[.702,.018],[.705,.019],[.709,.016],[.9,.0154],[.904,.016],[.907,.019],[.911,.019],[.915,.017],[.919,.019],[.932,.024],[.936,.026],[.94,.026]],14)
  for(let k=0;k<10;k++){
   let a=tau*k/10
   rod(white,[.016*sin(a),.916,.016*cos(a)],[.023*sin(a),.933,.023*cos(a)],.002,6,.006)
  }
  course(white,[[.934,.018,.019,.013],[.939,.025,.023,.012],[.946,.026,.024,.009],[.961,.026,.024,.011],[.968,.021,.021,.009]],{cap:'T',cut:false})
 })
}


function fittings(n,a,b){
 // The iron strap turns the SE column, with a single fastener at each end.
 if(n===0||n===3){
   const f=n===0?-1:1
   let path=[[.066,.85,b+.012],[a*.604,.841,b+.014],[a-.029,.832,b+.013],[a-.012,.829,b+.020],[a-.006,.829,b+.028],[a+.007,.828,b+.031]]
   const lip=(s,t,l=0)=>{let [x,y,z]=cat(path,s);return [f*x,y+.024*(t-.5),z+l]}
   sheet(iron,20,3,lip,f<0)
   for(let j=0;j<=1;j++)sheet(iron,20,2,(s,t)=>lip(s,j,-.008*t),j===(f<0?1:0))
   ellipsoid(iron,f*.079,.847,b+.012,.0075,.0074,.0068,10,6)
   if(n===0){
    profile(iron,-corn,0,side,[[.815,.024],[.816,.025],[.838,.025],[.84,.024]],9,PI*1.475,PI*.553)
    ellipsoid('shrineGrey',.058,.851,b+.002,.0052,.005,.0034,8,5)
   }
 }
 if(n===2||n===1)return
 for(let j of [-1,1]){
  let u=j*a*.61,e=b+.029
  let turn=[[b+.005,.723],[b+.008,.716],[b+.011,.695],[b+.015,.685],[e-.001,.682],[e+.003,.676],[e+.004,.639],[e+.002,.628],[e-.003,.625],[b-.003,.623]]
  let p=(s,t,r=0)=>{
    let [z,y]=cat(turn,t),v=.5*PI*ease(.235,.477,t)-PI*ease(.561,.98,t)
    return [u+(s-.5)*(.016+.002*cos(t*6.2)),y+r*sin(v),z+r*cos(v)]
  }
  sheet('iron',3,22,p,true)
  for(let k=0;k<=1;k++)sheet(iron,2,22,(s,t)=>p(k,t,-.004*s),!!k)
  ellipsoid('iron',u,.716,b+.008,.011,.008,.0063,9,6)
  ellipsoid('shrineGrey',u,.719,b+.011,.0052,.005,.005,9,5)
 }
}
function relic(){
 const w=.162,d=.136
 faces((n,a,b)=>{
  let x=n%2?d:w,z=n%2?w:d
  const strip=(m,x,z,q,r,y,h)=>{
   sheet(m,8,3,(s,t)=>[(2*s-1)*mix(x,q,t),mix(y,h,t),mix(z,r,t)],r>z)
  }
  strip(white,x-.001,z-.001,a+.004,b+.004,.9618,.963)
  strip('brass',x-.009,z-.009,x+.0003,z+.0003,.9621,.9626)
  strip('antique',x-.009,z-.009,x-.009,z-.009,.945,.962)
  strip(white,a+.002,b+.002,a+.002,b+.002,.941,.963)
  bead(white,[[-a,.953,b+.005],[-.51*a,.955,b+.006],[0,.954,b+.008],[.52*a,.956,b+.007],[a,.953,b+.005]],.012,16,10)
  bead(white,[[-a,.944,b+.005],[0,.943,b+.004],[a,.944,b+.005]],.0038,8,7)
 })
 // Surface visible under the brass edge. A shallow rise under glass is
 // inferred from the photograph. The underside and full stone are unknown.
 const tex=project([800,600],[[236,165],[528,165],[565,301],[213,305]])
 sheet('caseRelic',29,24,(s,t)=>{
   let x=2*s-1,y=2*t-1
   return [x*(w-.007),.945+.004*max(0,1-x*x-y*y)+.00082*(sin(x*22+t*5)*cos(13*y)+sin(x*41+17*y)), -y*(d-.007)]
 },false,(_,s,t)=>tex(s,t))
 plane('plateGlass',0,.961,0,2*w-.015,2*d-.015)
}
function taper(x,z,h,seed){
 group(x,.963,z,0,()=>{
  const wax='caseWax'
  for(let i=0;i<17;i++){
   let a=rand(0,tau),r=rand(.006,.023),k=rand(.0022,.006)
   ellipsoid(wax,r*sin(a),rand(.0002,.0038),r*cos(a),k*1.13,k*.61,k,6,4)
  }
  profile(wax,0,0,0,[[0,.009],[.006,.0105],[.011,.0082],[h-.019,.0073],[h-.01,.0072],[h-.008,.0069],[h-.004,.0072],[h,.0074],[h+.0006,.006],[h-.0019,.003],[h-.0019,.0001]],12)
  for(let i=0;i<7;i++){
   let a=i*tau/7+seed,r=rand(.0045,.027)
   ellipsoid(wax,.0065*sin(a),h-r,.0065*cos(a),.0016,r,.0018,6,4)
  }
  rod('nero',[0,h-.002,0],[.002,h+.008,0],.0013,6,.0009)
  sheet('flame',10,10,(s,t)=>{
    const r=.005*(.07+sin(PI*pow(t,.638)))*(1.12-.47*t)
    return [r*sin(tau*s)+.004*sin(PI*t*.93)-.006*t*t*seed,h+.006+.028*t,r*cos(tau*s)+.003*t]
  })
  lamp(0,h+.028,0,.018,.082,[1,.517,.172])
  halo(0,h+.014,0,.114,[1,.37,.074],.48)
 })
}
export function stoneCase(){
 group(pedestal[0],0,pedestal[1],PI/2,()=>withSeed(4201,()=>{
  keepGrid(8,7,plinth)
  box(white,0,.813,0,2*R,.264,2*D,'BT',.067)
  faces((n,a,b)=>{
   keepGrid(6,4,()=>label(n,a,b))
   keepGrid(4,5,()=>drapery(a,b))
   keepGrid(4,6,()=>fittings(n,a,b))
  })
  keepGrid(8,2,shafts)
  keepGrid(6,2,relic)
  tag('portable',()=>keepGrid(5,3,()=>{
   taper(.174,.149,.097,.41)
   taper(.175,-.149,.141,-.87)
  }))
 }))
}
