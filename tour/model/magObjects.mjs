import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
mat('keyPlate',0xffce91,'apPair',1,{art:true,metal:.442,glow:.062})
mat('latinHigh',0xf1c698,'apPair',1,{art:true,metal:.196,glow:.053})
mat('brDoor',0x584230,'bronzed',.379,{metal:.476,matte:.40,variation:.798})
mat('brLight',0xb58a55,'bronzed',.313,{metal:.602,matte:.328,variation:.634})
mat('brOutline',0x382d27,'bronzed',.631,{metal:.342,variation:.982})
mat('brMap',0x665444,'bronzed',.45,{metal:.41,variation:.862})
mat('prayer',0xf5e9cc,'apPair',1,{art:true,glow:.079})
mat('nicheSill',0x353338,'marble',.725,{metal:.176,variation:1.093})
mat('mercury',0xffd777,'plain',1,{bake:2,glow:5.85})
mat('fieryWhite',0xfff7df,'plain',1,{bake:2,glow:4.464})
const light='brLight',metal='brDoor',dark='brOutline',plain='brMap'
function border(m,x,y,z,w,h,r,d,depth=.19){
 for(let j of [-1,1]){
   box(m,x,y+j*(h-r)/2,z,w,r,d,'K',depth)
   box(m,x+j*(w-r)/2,y,z,r,h-2*r,d,'K',depth)
 }
}
function doorSide(f){
 const x=0
 for(let [y,w,h]of [[.415,.799,.726],[1.629,.798,1.621],[2.847,.795,.689]]){
   for(let [d,m,r,z]of [[.0,metal,.03,.001],[.045,dark,.028,.01],[.093,metal,.018,.013],[.119,'brMap',.017,.026]]){
     border(m,x,y,z,w-d,h-d,r,.025)
   }
 }
 let part=(x,y,w,h,pts,gain=1.128,metal='keyPlate',z=.008)=>{
   let [a,b,c,d]=pts
   tint(gain,()=>panel(metal,x,y,z,w,h,.103,[a/872,1-d/1164,c/872,1-b/1164]))
 }
 part(x,2.848,.648,.545,f===-1?[229,205,381,349]:[467,178,630,327],1.363)
 // Bronze emblems have a subtly raised field inside the cast edge.
 part(x,.418,.647,.574,f===-1?[180,922,318,1068]:[430,926,613,1108],1.713)
 const rx=.264,ry=.28
 if(f===1){
   let rim=Array.from({length:49},(_,i)=>[.257*sin(i*tau/48),.41+.23*cos(i*tau/48),.021])
   coil(plain,rim,.009,6)
   cruciform(plain,.008,.225,.018,.374,.343,.029)
   for(let j of [-1,1])for(let s of [-1,1])cruciform(plain,.004+j*.084,.364+s*.085,.028,.057,.064,.009)
 }
 // A dark patinated middle field carries a low-relief line pattern.
 part(x,1.628,.641,1.462,f===-1?[235,422,335,754]:[468,428,597,763],.846,'latinHigh',.009)
 let p=-f*.333
 box(dark,p,.974,.059,.162,.234,.056)
 box(light,p,.987,.091,.141,.212,.032)
 box(plain,p,.98,.106,.128,.191,.016)
 cruciform(light,p,.922,.117,.103,.081,.012,true)
}
function leaf(f,angle){
 group(f*.997,.369,-.082,angle,()=>{
  group(-f*.461,0,0,0,()=>{
   // Paired door leaves. South side retains both the crossing keys
   // and the insignia of the Custody. The reverse has framed panels.
   box(dark,0,1.662,-.023,.924,3.318,.06,'',.234)
   box(metal,0,1.656,.002,.902,3.287,.009,'K',.279)
   for(let i of [-1,1]){
    let x=i*.423
    box(metal,x,1.656,.014,.066,3.279,.067)
    box(plain,x,1.658,.047,.022,3.26,.014,'K')
   }
   for(let y of [.052,.797,2.468,3.239])box(plain,0,y,.033,.866,.059,.036)
   doorSide(f)
   group(0,0,-.056,PI,()=>{
     for(let [y,w,h]of [[.415,.821,.726],[1.629,.821,1.621],[2.847,.821,.689]]){
       border(plain,0,y,.022,w,h,.022,.024)
       box(metal,0,y,.004,w-.099,h-.093,.014,'K')
     }
     box(light,f*.314,.958,.041,.128,.214,.03)
   })
  })
  for(let q of [.24,1.526,2.882])cyl('latIron',0,q,0,.031,.201,10)
 })
}
function stand(){
 group(-1.155,.347,.491,.287,()=>{
  profile('organWalnut',0,0,0,[[0,.168],[.021,.178],[.034,.174],[.048,.147],[.058,.122],[.064,.077],[.103,.067],[.117,.044],[.134,.05],[.263,.041],[.347,.046],[.391,.036],[.426,.029],[.437,.042],[.452,.044],[.468,.039],[.694,.031],[.761,.025],[.786,.037],[.817,.049],[.882,.041],[.897,.065]],14)
  cyl('brass',0,.455,0,.044,.009,14)
  let a=-.406
  const point=(s,t,d)=>[(s-.5)*.472,.984+.334*(t-.5)*cos(a)-d*sin(a),d*cos(a)+.334*(t-.5)*sin(a)]
  for(let k=0;k<4;k++){
   const X=[[0,0],[1,0],[1,1],[0,1]],j=(k+1)%4
   quad('organWalnut',point(...X[k],0),point(...X[k],-.048),point(...X[j],-.048),point(...X[j],0),.114)
  }
  grid('organWalnut',4,3,(s,t)=>[point(s,t,-.048),[0,sin(a),-cos(a)],.421*s,.329*t],true)
  grid('prayer',9,7,(s,t)=>{
   let l=mix(76,117,t),r=mix(303,317,t)
   return [point(s,t,0),[0,-sin(a),cos(a)],mix(l,r,s)/1280,1-mix(1276,1079,t)/1707]
  })
 })
}
function steps(){
 // White bullnoses over dark stone risers.
 for(let [j,h,w,d] of [[.012,.186,1.974,1.544],[.181,.354,1.641,1.186]]){
   const curve=(a,r,y)=>[sin(a)*w*r,y,-.047+cos(a)*d*r]
   for(let [y1,y2,a,b,m] of [[j,h-.032,.993,.993,'nicheSill'],[h-.032,h-.019,.991,1,'latinBianco'],[h-.019,h-.004,1,1,'latinBianco'],[h-.004,h,1,.995,'latinBianco']]){
    grid(m,48,1,(s,t)=>[curve((s-.5)*PI,mix(a,b,t),mix(y1,y2,t)),unit([sin((s-.5)*PI)*d,(a-b)*8,cos((s-.5)*PI)*w]),s*4.8,t*.171])
   }
   for(let k=0;k<12;k++){
    uv(rand(),rand(),()=>tint(rand(.926,1.023),()=>grid('latinBianco',4,6,(s,t)=>{
      let a=(k+s-6)*PI/12,r=(1-t)*.994,P=curve(a,r,h)
      return [P,UP,P[0],-P[2]]
    })))
   }
 }
}
export function apparitionDoor(){
 group(6.72,0,-21.661,.074,()=>{
  // Rough opening through the thick wall. Keep the upper part solid.
  block('inner',-1.098,1.099,3.807,8.58,-1.107,.016,'T',.39)
  block('dressed',-1.098,1.098,-.023,.351,-1.107,.003,'B')
  plane('latinBianco',0,.355,-.526,2.207,1.157,.217)
  for(let j of [-1,1]){
    box('buff',j*1.169,2.022,-.52,.188,3.567,1.15,'B',.266)
    for(let [x,z,w,m] of [[1.029,-.114,.062,'bronze'],[1.004,-.076,.039,dark],[.983,-.013,.028,'brDoor']]){
     box(m,j*x,2.046,z,w,3.4,.127,'',.338)
    }
  }
  box('brDoor',0,3.751,-.052,2.041,.098,.161)
  // The service photograph shows the doors open. Leave the western
  // leaf closed so both the decoration and the passage are legible.
  leaf(-1,0)
  leaf(1,-1.466)
  steps()
  stand()
  box('brLight',-1.281,1.955,.024,.226,.179,.021)
  panel('keyPlate',-1.281,1.955,.036,.207,.166,.14,[33/872,1-654/1164,89/872,1-608/1164])
 })
}
export function lantern(x,y,z,ceiling,r=.163){
 group(x,y,z,0,()=>{
   let m='organBrass',b='karat'
   let rows=[[-1.422,.067],[-1.362,.193],[-1.24,.154],[-1.161,.043],[-1.057,.146],[-.962,.45],[-.786,.54],[-.723,.38],[-.639,.217],[-.522,.34],[-.406,.774],[-.191,.948],[-.148,1.046],[-.054,1.029],[.017,.849]]
   profile(m,0,0,0,rows.map(([h,t])=>[h*r,t*r]),18)
   disk('brass',0,.023*r,0,.847*r,18)
   ring(0,0,0,r,4,()=>{
    ellipsoid(b,0,0,0,r*.106,r*.16,r*.155,8,4)
    let p=[0,2.213*r,-r]
    rod('karat',[0,.136*r,0],p,.0036,5)
    for(let i=0;i<8;i++)sphere(m,0,(.145+i*.26)*r,-r*i/8,.0075,5,4)
   })
   ellipsoid('mercury',0,.401*r,0,.636*r,.529*r,.624*r,14,9)
   cyl('fieryWhite',0,.183*r,0,.484*r,.555*r,16,'T')
   ellipsoid(m,0,r*2.16,0,.288*r,.148*r,.288*r)
   rod('blackiron',[0,2.16*r,0],[0,ceiling-y,0],.007,6)
   profile('opaline',0,0,0,[[2.303*r,.015],[2.458*r,.031],[2.636*r,.026],[2.693*r,.009]],10)
   halo(0,.446*r,0,.819,[1,.611,.177],.68)
   lamp(0,.573*r,.026,2.672,.446,[1,.648,.243])
 })
}
export function sitting(x,z,a=0,w=1.925){
 group(x,0,z,a,()=>{
  let m='organWalnut'
  box(m,0,.424,0,w,.061,.454,'',.466)
  for(let j of [-1,1]){
    let A=(w*.5-.061)*j
    box(m,A,.473,-.2,.062,.924,.063)
    box(m,A,.214,.193,.068,.416,.064)
    box('richOak',A,.731,.014,.076,.054,.496)
    box(m,A,.566,.182,.037,.302,.051)
    box(m,A,.21,0,.045,.057,.369)
  }
  box(m,0,.867,-.185,w-.081,.116,.044)
  box('richOak',0,.704,-.18,w-.106,.064,.038)
  box(m,0,.094,-.183,w-.111,.046,.044)
 })
}
