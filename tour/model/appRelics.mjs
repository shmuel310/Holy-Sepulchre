import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
import {posy} from './ornament.mjs'
mat('apColumn',0xfff9f6,'appColumn',1,{art:true,metal:.094,matte:.74,glow:.089})
mat('apWine',0x613837,'grain',.079,{matte:.827,variation:1.49,metal:.177})
mat('apBand',0xae8755,'bronzed',.374,{metal:.702,matte:.26,glow:.077,variation:.363})
mat('apGilt',0xe1bd81,'bronzed',.093,{metal:.843,matte:.39,glow:.102})
mat('apWineGlass',0x78051f,'metal',.07,{metal:.518,glow:.18})
mat('apCord',0x731a28,'grain',.104,{variation:.539,matte:.794,glow:.078})
const base='apBand',lip='apGilt'
const c='apColumn',cast='apWine',silver='chased'
export function wineLight(x,y,z,r=.044,intensity=1){
  profile('apWineGlass',x,y,z,[[0,.77*r],[.07*r,.895*r],[1.974*r,r],[2.043*r,1.022*r],[2.09*r,r]],16)
  disk('ruby',x,y+2.038*r,z,.972*r,14)
  profile('apBand',x,y,z,[[1.99*r,1.018*r],[2.022*r,1.04*r],[2.09*r,1.039*r],[2.096*r,.99*r]],16)
  sphere('flame',x,y+2.041*r,z,.173*r,7,4)
  halo(x,y+1.658*r,z+.818*r,r*3.03,[1,.097,.021],intensity*.494)
}
function stone(){
 // The rounded break in the top is interpreted from Fallaner's
 // camera views of 2018 and 2019. UVs sample the 2018 view.
 let R=.163
 const sample=(a,t)=>{
   let r=R*(1.027-.061*t)+.0014*sin(5*a+t*2.7)+.0018*sin(8*a-.58+t*.79)
   let dz=sin(1.115+a)*.013+sin(2.17-a*2)*.012+.005*sin(5.4*a-.879)+.004*sin(11*a+.371)
   let h=.464
   if(t>.893){
    let k=(t-.893)/.107
    h+=.049*(1-pow(abs(1-k),1.457))+dz*k
    r*=1-.05*k-.143*k*k
   }
   let x=r*sin(a),y=h*t,z=r*cos(a)
   return [x-.004*t,y,z+.005*t]
 }
 const texcoord=(p,a)=>[(708+158*sin(a)+p[1]*-27)/1280,1-(1267-p[1]*1049-13*(1-cos(a)))/1707]
 function uvn(s,t){
  let a=(s-.5)*PI*1.805
  let p=sample(a,t),n=unit(crossP(minus(sample(a+.005,t),sample(a-.005,t)),minus(sample(a,min(t+.003,1)),sample(a,max(0,t-.003)))))
  return [p,n,...texcoord(p,a)]
 }
 grid(c,56,23,uvn)
 grid(c,10,9,(s,t)=>uvn(1+s*(2/1.805-1),t))
 grid(c,54,7,(s,t)=>{
  let a=s*tau,p=sample(a,1),l=1-t
  let center=.526+.011*cos(7*a)*l*(1-l)+.003*sin(a*3-l*22)
  let q=[l*p[0],mix(p[1],center,sqrt(t)),p[2]*l]
  return [q,unit([.236*sin(a)*l,1,.231*cos(a)*l]),(687+q[0]*1000)/1280,1-(785+q[2]*211)/1707]
 })
}
function reliquary(){
 group(0,0,-.185,0,()=>{
   cyl(base,0,.008,0,.19,.018,34)
   disk(lip,0,.027,0,.187,36)
   ring(0,.049,0,.153,6,(i)=>sphere(i?base:lip,0,0,0,.024,12,8))
   profile(base,0,.074,0,[[0,.118],[.003,.172],[.011,.182,lip],[.016,.189],[.024,.189,base],[.031,.18],[.047,.173],[.067,.172],[.09,.174],[.109,.182],[.127,.192,lip],[.13,.194],[.135,.194,base],[.139,.178],[.158,.169],[.168,.17],[.171,.177,lip],[.177,.179],[.18,.178],[.186,.172]],39)
   cyl('latDark',0,.254,0,.176,.006,30)
   group(0,.258,0,0,stone)
 })
}
function guard(x,z){
 group(x,0,z,0,()=>{
   profile(silver,0,0,0,[[0,.137],[.007,.14],[.018,.136],[.03,.069],[.055,.041],[.064,.032],[.713,.028],[.727,.032],[.756,.029],[.784,.034],[.807,.032],[.818,.017]],20)
   sphere(silver,0,.841,0,.034,13,7)
   for(let j of [-.619,.821,2.437])group(0,.794,0,j,()=>{
     rod('latDark',[0,0,.028],[0,0,.058],.008,6)
   })
 })
}
export function appColumn(){
 group(2.241,0,-.002,0,()=>{
  archWall('appAxial',0,1.332,-.209,.984,1.288,.486,.308,.835,0,36,'BK')
  block('appStone',-.382,.38,1.312,2.491,-.513,-.383,'BK')
  // Rounded end of the recess, with luminous stone at the sill.
  block('appStone',-.303,.303,1.326,2.196,-.393,-.345,'K')
  tube('appReveal',0,1.337,-.119,.301,.301,.831,36,'',PI/2,PI,true)
  grid('appStone',31,14,(s,t)=>{
    let a=(s+.5)*PI,b=t*PI*.5
    let n=[sin(a)*cos(b),sin(b),cos(a)*cos(b)]
    let p=plus([0,2.167,-.111],mul(n,.303))
    return [p,mul(n,-1),s*.966,t*.48]
  },true)
  box('appAxial',0,1.324,-.121,.651,.049,.531)
  box('appTufa',0,1.354,-.118,.668,.019,.54)
  group(0,1.361,0,0,()=>{
   reliquary()
   wineLight(.223,.004,.04,.051)
   posy(-.213,.004,.038,.49,.028,8,lip)
  })
  lamp(-.021,1.888,.306,.453,.41,[1,.848,.676])
  lamp(.194,1.458,.069,.026,.167,[1,.036,.009])
  let u=.603
  box('appStone',u,2.093,.102,.173,.092,.213)
  for(let i=0;i<3;i++)box('appReveal',u,2.048-.032*i,.061,.121-i*.023,.049,.176-i*.032)
  wineLight(u,2.143,.142,.072)
  profile(base,u,2.141,.144,[[0,.081],[.019,.092],[.035,.091],[.051,.072]],19)
  box('latIron',u,2.306,.049,.034,.319,.042)
  rod('latIron',[u,2.442,.067],[u,2.442,.204],.009,8)
  cyl('latDark',u,2.417,.163,.033,.023,12)
  lamp(u,2.319,.176,.114,.128,[1,.449,.089],.137)
  guard(-.694,.985);guard(-.694,1.467)
  for(let j=0;j<2;j++){
   let f=t=>[-.7+(.073*j-.043)*sin(t*PI),.796-.697*sin(PI*t)**.55, .987+.483*t]
   for(let i=0;i<16;i++)rod('apCord',f(i/16),f((i+1)/16),.019,8)
  }
  box('apBand',.856,.858,.122,.212,.054,.224)
  posy(.835,.876,.183,.391,.071,9,'calBrass')
 })
}
