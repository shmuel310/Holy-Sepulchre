import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
import {posy,altarCandle} from './ornament.mjs'
import {wineLight} from './appRelics.mjs'
mat('apTessera',0xa8cdff,'appBronze',1,{art:true,metal:.107,glow:.32,mosaic:[0,0]})
mat('apTint',0xeaffff,'appBlue',1,{art:true,metal:.204,glow:.149,mosaic:[0,0]})
mat('apSun',0xffffeb,'appAmbry',1,{art:true,metal:.621,glow:.264})
mat('apCloth',0xfff6ee,'appBlue',1,{art:true,glow:.17,variation:.793})
mat('apSilk',0xfff4dd,'appAmbry',1,{art:true,metal:.088,glow:.091,variation:.84})
mat('apMadonna',0xffecdb,'appAmbry',1,{art:true,metal:.131,glow:.208,variation:.78})
mat('apOak',0x733d29,'veneer',.529,{variation:1.363,metal:.173,matte:.521})
mat('apCream',0xf3e1c5,'marble',.537,{variation:.256,matte:.242,metal:.124})
mat('apWool',0x941d2e,'grain',.057,{matte:.413,variation:.938})
mat('apWax',0xe8c083,'grain',.08,{variation:.743,glow:.056})
mat('apEdge',0xf8ede2,'grain',.138,{matte:.589,variation:.35,glow:.092})
mat('apFringe',0xeecc8b,'grain',.089,{metal:.166,variation:.485,glow:.067})
const wood='apOak',dark='organWalnut',cream='apCream',p='appPitted',g='apGilt',b='calBrass',br='latBronze',cloth='apEdge',red='apWool'
const m='apTessera',ca='apTint'
const crop=(x,y,u,v,W=1280,H=590)=>[x/W,1-v/H,u/W,1-y/H]
function blue(){
 // The raised joint of each arch block and the back wall are separate
 // from the blue field. Use a clear patch of mosaic from the older
 // side-view to avoid baking the newer tabernacle into the recess.
 frame('appAxial',0,.123,-1.753,1.009,3.829,.302,.097,.014,45)
 for(let f of [-1,1])for(let j=0;j<11;j++){
   let z=rand(-.002,.003)
   uv(rand(),rand(),()=>tint(rand(.884,1.126),()=>box(p,f*1.159,.158+(j+.5)*.3448,-1.708+z,.3,.341,.049,'K')))
 }
 for(let j=0;j<15;j++){
   tint(rand(.894,1.076),()=>archBand(p,0,3.952,-1.694,.998,.319,.045,.014,4,(j+.008)/15,(j+.991)/15,'K'))
 }
 const W=2.008,H=4.83,y0=.168
 let q=[859,62,1072,613]
 function fill(a,h){
  let u=1-Math.abs(1-(a%2)),v=1-Math.abs(1-(h%2))
  return [mix(q[0],q[2],u)/1280,1-mix(q[3],q[1],v)/1707]
 }
 // Staggered inlay matched with five bands per square metre.
 // Independent glints are evaluated at render time.
 tint(1.627,()=>grid(m,79,112,(s,t)=>{
   let x=(s-.5)*W,y=mix(y0,3.959+sqrt(max(0,(.502*W)**2-x*x)),t)
   let d=.0012*sin(y*19.86+x*11)
   let a=(x+1.107)*2.053+.139*cos(y*3.22)+.081*sin(y*13+.3*x)
   let c=(y+.038)*.854+.044*sin(x*15.27)+.036*cos(y*7.531+x*6)
   return [[x,y,-1.748+d],[0,0,1],...fill(a,c)]
 }))
 for(let j of [-1,1]){
   lamp(j*.624,3.447,-1.157,2.113,.674,[.428,.751,1])
   lamp(1.017*j,4.294,-.332,1.893,.459,[.731,.871,1])
 }
 lamp(-.207,2.627,-1.318,3.377,.531,[.753,.888,1])
}
function holyBox(){
 group(0,2.076,-1.729,0,()=>{
   box(b,0,.027,.126,.566,.055,.354)
   box(g,0,.016,.147,.577,.019,.365)
   box(g,0,.182,.139,.556,.269,.277)
   archBand(g,0,.24,.171,.156,.119,.251,-.213,31)
   panel('apSun',0,.179,.286,.548,.258,.051,crop(669,284,722,308))
   // The radiating metal fins surround an oval enamel panel.
   for(let j=0;j<17;j++){
     let a=j*PI/16,cv=cos(a),sv=sin(a)
     let R=.268+rand(-.014,.014)
     let A=[cv*.127,.191+sv*.127,.3],B=[cv*R-.023*sv,.191+sv*R+.014*cv,.283]
     let C=[cv*(R+.015),.191+sv*(R+.014),.331],D=[cv*R+.023*sv,.191+sv*R-.014*cv,.283]
     tri(g,A,C,B);tri('latBright',A,D,C)
   }
   ellipsoid(g,0,.216,.318,.117,.142,.024,19,13)
   grid('apSun',25,9,(s,t)=>{
    let a=s*tau,u=cos(a)*t,v=sin(a)*t
    return [[.103*u,.206+.119*v,.345-.014*t*t],unit([.227*u,.186*v,1]),(695.9+9.81*u)/1280,1-(291.47-10.86*v)/590]
   },true)
   lamp(-.245,.451,.549,.461,.282,[1,.842,.531])
 })
 for(let j of [-1,0,1]){
   let x=-.721+j*.166,y=j===0?2.334:2.161
   box(cream,x,y*.5+.104,-1.297,.13,y-.284,.136)
   posy(x,y-.168,-1.298,.213,.049,5,br)
   cyl(g,x,y+.007,-1.299,.093,.019,17)
   wineLight(x,y+.026,-1.298,.046,.756)
 }
 group(-1.294,2.05,-1.244,PI/2,()=>{
  box('apBand',0,0,.012,.059,.276,.044)
  for(let f of [-1,1])rod(g,[.061*f,-.078,.034],[0,.078,.14],.012)
  wineLight(0,.084,.109,.046)
 })
}
function ceremonialBench(){
 group(0,.306,-1.161,0,()=>{
   box(wood,0,.374,-.041,2.117,.073,.438)
   for(let f of [-1,1])box(dark,1.02*f,.198,-.021,.073,.373,.398)
   for(let i of [-1,0,1]){
    let x=.686*i
    box(wood,x,.768,-.257,.685,.711,.069)
    box(dark,x,.934,-.221,.631,.242,.021)
    box(wood,x,.988,-.212,.61,.104,.026)
    for(let j=0;j<6;j++)box(wood,x+.1*(j-2.5),.617,-.216,.092,.356,.039)
    box(red,x,.427,-.021,.656,.076,.398)
    ellipsoid(red,x,.469,-.019,.322,.033,.175,14,6)
    box('apCord',x,.418,.174,.642,.02,.015)
   }
   for(let f of [-1,1]){
    box(wood,.346*f,.451,-.008,.057,.87,.403)
    box(wood,.346*f,.928,-.151,.058,.361,.183)
    rod(wood,[.346*f,.906,.17],[.346*f,1.104,-.232],.043,10)
    sphere(g,.346*f,.879,.165,.041,8,6)
   }
   for(let z of [-.194,-.27])tri(wood,[-.402,1.116,z],[.402,1.116,z],[0,1.322,z])
   for(let f of [-1,1])rod(wood,[0,1.324,-.237],[.391*f,1.101,-.237],.049,9)
 })
}
function credence(){
  group(-1.116,.156,-.163,0,()=>{
   let q='appStone'
   profile(q,0,0,0,[[0,.151],[.074,.157],[.115,.126],[.128,.135],[.189,.115],[.204,.093],[.655,.09],[.704,.118],[.726,.144],[.757,.142]],23)
   box(q,0,.764,0,.402,.058,.416)
   box(cloth,0,.801,0,.426,.021,.43)
   box(cloth,.21,.744,0,.014,.123,.438)
   box(cloth,0,.738,.206,.431,.13,.014)
   for(let i=0;i<2;i++)profile('chased',.096*i,.811,.043,[[0,.041],[.031,.036],[.078,.042],[.109,.024],[.113,.023]],15)
  })
}
function crucifix(){
 let m='latDark'
 group(-1.375,.004,.207,0,()=>{
  cyl(b,0,.006,0,.126,.031,20)
  profile(m,0,.017,0,[[0,.121],[.029,.099],[.056,.032],[.157,.017],[1.5,.016],[1.522,.03],[1.551,.031],[1.573,.013],[2.446,.015]],12)
  cruciform(m,0,2.028,0,.514,.336,.023,true)
  let h='oxidised'
  ellipsoid(h,0,2.266,.034,.038,.068,.023,9,6)
  sphere(h,.007,2.323,.048,.025,9,6)
  for(let f of [-1,1]){
   rod(h,[f*.026,2.292,.041],[f*.134,2.356,.012],.018,7,.011)
   rod(h,[f*.013,2.217,.028],[f*.018,2.166,.054],.018,7,.012)
   rod(h,[f*.018,2.166,.054],[0,2.096,.017],.012,8,.009)
  }
  sphere('latCloth',0,2.202,.024,.033)
 })
}
export function appEncounter(){
 blue()
 holyBox()
 ceremonialBench()
 credence()
 crucifix()
 slab()
 side()
}

function foot(m,x,y,z,r,lh){
 // Tripod candlestick. Each foot splits into two turned curls
 // below the knop. A small sleeve slips over the wax.
 group(x,y,z,0,()=>{
  const tall=lh>.555,met=tall?'latBronze':br
  const H=lh*(tall?.496:.407)
  let R=r*(tall?4.25:3.97)
  profile(m,0,0,0,[[.013,R*.378],[.022,R*.642],[.037,R*.666],[.067,R*.39],[.082,.017],[.101,.014],[.104,.022],[.113,.019],[.143,.013],[.147,.018],[.163,.018],[.171,.012],[H-.021,.011],[H-.015,r*.87],[H-.007,r*2.076],[H,r*2.214]],14)
  cyl(m,0,H,0,2.193*r,.012,20)
  ring(0,0,0,0,3,()=>{
   let legs=[[.921,.005,.011],[.763,.018,.009],[.876,.041,.013],[.734,.059,.018],[.562,.071,.015],[.292,.076,.021]]
   for(let i=1;i<legs.length;i++){
    let u=legs[i-1],v=legs[i]
    rod(m,[0,u[1],u[0]*R],[0,v[1],v[0]*R],u[2],7,v[2])
   }
   ellipsoid(g,0,.012,.842*R,.018,.012,.018,7,4)
   group(0,.069,R*.231,PI*.118,()=>{
     let at=t=>[.004,.011+.013*sin(t),.01+.014*cos(t)]
     for(let j=0;j<7;j++)rod(m,at(j*.876),at((j+1)*.876),.0037,4)
   })
  })
  cyl('apWax',0,H+.012,0,r,lh-H-.012,15)
  cyl(b,0,H,0,r*1.625,.028,12)
  if(tall){
    cyl(g,0,H+.089,0,r*1.056,.042,12)
    for(let i=0;i<2;i++)cyl(b,0,H+.089+i*.041,0,r*1.073,.0058,12)
  }
  rod('latDark',[0,lh,0],[0,lh+.013,0],.002,4)
 })
}
function slab(){
 let H=.858,w=1.359,d=.789,X=w/2,z=.885
 group(0,.004,z,0,()=>{
  box(cream,0,.059,0,.993,.119,.541)
  box('appAxial',0,.137,0,.927,.058,.463)
  box(cream,0,.461,-.067,.437,.656,.307,'',.172)
  for(let f of [-1,1]){
   let x=f*.295
   box('appStone',x,.469,-.091,.204,.652,.328,'',.156)
   box(cream,x,.761,-.067,.25,.078,.364)
   for(let j=0;j<9;j++){
     let a=(j-4)*.29
     ellipsoid('appStone',x+f*.043*cos(a),.476+.14*sin(a),.087+.013*cos(a*3),.064,.056,.041,9,5)
   }
   box(cream,f*.426,.183,-.067,.097,.187,.364)
  }
  cruciform('apOak',0,.168,.102,.533,.282,.045)
  box(cream,0,.788,0,1.279,.068,.704)
  box(cream,0,.824,0,w-.012,.04,d-.014)
  box(cloth,0,.85,0,w,.016,d)
  // The red and ochre embroidery comes from the 2021 view.
  function fringe(s,t){
    let f=sin(s*PI*18)
    let x=(s-.5)*w,y=H-(.148+.013*f*f)*(1-t),z=.399+.0048*sin(s*38.69+t*.286)
    return [[x,y,z],unit([-.114*cos(s*38.69+t*.286),0,1]),mix(327,949,s)/1188,1-mix(1707+f*f*6,1631,t)/2576]
  }
  tint(1.404,()=>grid('apCloth',89,6,fringe))
  box('apEdge',0,H-.009,.397,1.368,.019,.015)
  for(let j=0;j<103;j++){
   let x=(j-51)*.01321
   ellipsoid('apFringe',x,H-.019,.403,.0051,.0091,.0053,5,3)
  }
  for(let f of [-1,1]){
    grid(cloth,21,14,(s,t)=>{
     let z=(s-.5)*d,v=1-t,y=H*t+.011*v*(1+sin(s*13))*2
     let x=(X+(.047+.016*sin(s*21.97+v))*v)*f
     return [[x,y,z],unit([f,.076,.143*f*cos(s*21.97+v)]),s*.8,t*.84]
    },f===1)
    let at=[[-.095,.449],[.291,.54]]
    for(let [z,x] of at)foot('calBrass',x*f,H,z,.0188,.568)
  }
  lamp(-.528,.563,.689,.164,.33,[1,.768,.479])
 })
}
function lady(){
 // A small polychrome devotional figure in front of the textile.
 // The 2021 view supplies colour and folds. Turned forms and
 // triangulated drapery supply the volume from other directions.
 let robe='apCream',veil='appStone',body='apMadonna'
 group(0,.118,.121,0,()=>{
  box('apBand',0,.031,0,.289,.067,.197)
  box('appStone',0,.077,0,.248,.068,.165)
  box('apCream',0,.117,0,.206,.064,.151)
  box('apCream',0,-.048,0,.348,.121,.218)
  lamp(-.093,.796,.41,.374,.348,[1,.913,.82])
  let ringGrid=(m,n,levels,ext=[-PI,PI],image=false)=>{
    let J=levels.length-1,S=ext[1]-ext[0]
    grid(m,n,J,(s,t,i,j)=>{
     let [h,R,Z,off=0]=levels[j],a=ext[0]+s*S
     let q=.93+.093*cos(9*a+.656*h)
     let x=R*sin(a)*q+off,y=h,z=Z*cos(a)*q
     let u=362+81*x-2*y,v=360-111*y
     return [[x,y,z],unit([sin(a)-.219*cos(7*a),j===J?.435:.1,cos(a)]),...(image?[u/1280,1-v/590]:[s*.5,t*.968])]
    })
  }
  ringGrid(body,31,[[.143,.102,.08],[.204,.099,.082],[.269,.095,.078],[.491,.08,.071],[.63,.071,.059],[.665,.069,.056],[.711,.075,.064],[.751,.084,.056],[.777,.064,.051],[.807,.031,.033]],[-PI,PI],true)
  ringGrid('apOak',22,[[.622,.071,.061],[.634,.072,.061],[.643,.071,.061]])
  ellipsoid('apBand',0,.835,.018,.053,.077,.053,16,10)
  ringGrid(veil,34,[[.177,.134,.101],[.283,.119,.105],[.489,.103,.078],[.632,.091,.068],[.74,.115,.071],[.78,.093,.065],[.833,.073,.062],[.884,.067,.063],[.91,.045,.041],[.922,.006,.003]],[.943,tau-.943])
  ellipsoid('apEdge',0,.909,-.009,.058,.02,.062,13,6)
  grid(body,22,13,(s,t)=>{
   let a=(s-.5)*2.513,b=(t-.5)*1.944
   let x=.058*sin(a)*cos(b),y=.834+.082*sin(b),z=.018+.057*cos(a)*cos(b)
   return [[x,y,z],unit([x,y-.834,z-.018]),mix(353,370,s)/1280,1-mix(277,258,t)/590]
  })
  for(let f of [-1,1]){
   let sh=[.079*f,.737,.009],e=[.119*f,.622,.048],p=[f*.179,.568,.114]
   rod('apCream',sh,e,.043,13,.054);rod('apCream',e,p,.053,13,.031)
   ellipsoid(robe,e[0],e[1],e[2],.056,.075,.062,10,6)
   ellipsoid('apBand',p[0],p[1]-.01,p[2]+.013,.023,.041,.017,9,6)
   for(let i=0;i<4;i++)rod('latBright',[p[0]+.008*i-.012,p[1]-.026,p[2]+.015],[p[0]+.009*i-.013,p[1]-.064,p[2]+.025],.0039,5)
   tri(veil,[p[0],p[1],p[2]],[f*.112,.375,.044],[f*.111,.612,.069])
  }
 })
}
function side(){
 group(-2.162,.002,.128,0,()=>{
  // Textile repeats staggered ornaments, visible above the figure.
  box(dark,0,1.854,-.018,1.273,1.915,.125)
  for(let j=0;j<10;j++)for(let i=0;i<6;i++){
   let a=sin(.32*i+.414*j),x=(i-2.5)*.211
   let s=.067+.01*sin(x*33)
   let col=i%2?crop(357,153,401,212):crop(359,186,403,243)
   tint(.788+a*.066,()=>panel('apSilk',x,2.752-j*.181,s,.214,.183,.096,col))
  }
  for(let f of [-1,1])box('latDark',f*.646,1.909,.007,.046,1.914,.142)
  box('appStone',0,.467,.321,1.062,.953,.709)
  box('apFringe',0,.435,.33,1.091,.806,.748)
  box('apEdge',0,.929,.37,1.198,.064,.821)
  box('apEdge',0,.879,.783,1.194,.122,.022)
  // Crimson and gold lozenge in the centre of the antependium.
  bar(0,.43,.716,.149,8,g)
  bar(0,.43,.724,.132,8,'appRusset')
  bar(0,.43,.731,.106,8,'apCord')
  function bar(x,y,z,R,n,m){
   grid(m,n,3,(s,t)=>{
    let a=tau*s+PI/8
    return [[x+R*t*sin(a),y+R*t*cos(a),z],[0,0,1],t*R,s*R]
   })
  }
  for(let j=0;j<3;j++)tint(1.339,()=>panel('apSilk',(j-1)*.399,.824,.799,.404,.229,.106,crop(301,447,373,485)))
  for(let f of [-1,1]){
    box(cloth,f*.604,.788,.377,.015,.31,.838)
    altarCandle(.365*f,.964,.687,.367,.018,1,g)
    for(let i=0;i<2;i++)foot(b,(.328+.181*i)*f,.971,.273-.081*i,.017,.796)
    posy(f*.361,.974,.38,.443,.043,14,'apBand')
    posy(f*.317,.006,.908,.313,.062,8,'apGilt')
    posy(.622*f,.002,.621,.716,.06,9,br)
  }
  group(-.042,.957,.087,.256,lady)
  posy(0,.974,.591,.288,.043,9,br)
  posy(.792,.583,.484,.462,.061,11,b)
  for(let f of [-1,1]){
   rod(wood,[.777+f*.134,0,.548],[.784+f*.088,.548,.497],.03,10)
  }
  cyl(wood,.79,.52,.502,.172,.067,18)
  lamp(-.397,2.412,.479,.806,.449,[1,.841,.596])
  lamp(.467,1.574,1.194,.714,.394,[1,.779,.536])
 })
}

