import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
// Local z points from the sanctuary toward the benches. A foot of dark
// marble separates the sanctuary from the lower Cosmatesque floor.
mat('appOchre',0x94654a,'marble',.257,{metal:.174,matte:.312,variation:.912})
mat('appBottle',0x364340,'marble',.23,{metal:.197,matte:.281,variation:1.23})
mat('appTufa',0xd8c8b1,'marble',.62,{metal:.156,variation:.744})
mat('appRusset',0x85433c,'marble',.254,{metal:.154,variation:1.072})
mat('appSlate',0x86757e,'marble',.431,{metal:.157,matte:.514})
mat('appRunner',0xffe9dc,'appBlue',1,{art:true,glow:.065})
const r='appRusset',w='latinBianco',o='appOchre',g='appBottle',b='latinEbony',p='appTufa'
function detail(m,fn){
 uv(rand(),rand(),()=>tint(rand(.843,1.029),fn))
}
function strip(x,z,w,d,m,y){
 detail(m,()=>plane(m,x,y,z,w-.001,d-.001,.565))
}
function paviment(){
 strip(0,5.593,6.386,7.426,p,-.157)
 strip(3.396,6.338,.493,5.93,p,-.158)
 // The long curling ribbons border two lines of seats. Each band
 // is made of alternating cuts rather than a flat printed pattern.
 let y=-.149
 function ribbon(x,z,w,a,n){
  let u=w/n
  group(x,y,z,a,()=>{
   strip(0,0,w,.198,r,0)
   for(let f of [-1,1]){
     strip(0,.103*f,w,.022,w>.5?b:g,.001)
     strip(0,.123*f,w,.016,'latinBianco',.002)
   }
   for(let i=0;i<n;i++){
     let q=(i+.5-n/2)*u,s=i%2?1:-1
     strip(q,0,u*.71,.071,i%3?g:b,.002)
     strip(q,s*.062,.04,.043,i%2?'latinBianco':o,.002)
     strip(q,-s*.057,.064,.053,p,.002)
     for(let j of [-1,1]){
       let v=q-u*.37*j
       tri('latinBianco',[q,.003,.038*j],[v,.003,0],[q-u*.45,.003,-.031*j])
     }
   }
  })
 }
 for(let f of [-1,1]){
  ribbon(1.392*f,5.488,6.788,PI/2,81)
  ribbon(2.477*f,5.483,6.755,PI/2,78)
  for(let j=0;j<15;j++){
   let t=2.322+.452*j
   strip(1.931*f,t,.812,.451,w,y)
   strip(2.736*f,t,.252,.451,p,y)
   strip(1.162*f,t,.147,.451,p,y)
  }
 }
 // The removed central panel in Figure 80 is six units across
 // and seven deep. The four small roundels and central disk occur
 // at the head of the same pattern visible between the front seats.
 // We repeat the weave under the western seats where photos stop.
 const u=.3532,L=2.091,edge=6*u
 strip(0,5.43,2.151,6.739,g,y)
 strip(.045,8.976,5.796,.343,p,-.15)
 for(let j=0;j<11;j++)strip((j-5)*.511,8.743,.509,.628,p,-.136)
 for(let j=0;j<19;j++)for(let i=0;i<6;i++){
  if(j>0&&j<3&&i>1&&i<4)continue
  group((i-2.5)*u,y,L+(j+.5)*u,0,()=>{
   strip(0,0,u,u,(j+7*i)%3?b:'appBottle',.001)
   // A unit comprises one full and four quarter eight-point stars.
   // White arrowheads alternating with corner squares are separated
   // by a fret of almost black marble.
   let fit=x=>x*u
   function plate(a,d,l,h,c,k=.0025){strip(fit(a),fit(d),fit(l),fit(h),c,k)}
   function arrow(x,z){
    let pts=[[-.082,.33],[.082,.33],[.082,.211],[0,.139],[-.082,.211]]
    poly(w,pts.map(([a,d])=>[fit(x+a),fit(z+d)]),.00125,.0039,'SB')
   }
   for(let k=0;k<4;k++)group(0,0,0,k*PI/2,()=>{
    arrow(0,0)
    plate(.158,.153,.102,.105,w)
    plate(-.182,.294,.064,.062,p)
    plate(-.313,.191,.064,.066,o)
    plate(.371,.369,.102,.107,w)
    group(.5*u,0,0,PI/2,()=>arrow(0,0))
    group(.5*u,0,.5*u,PI,()=>{
      poly(w,[[.028,.156],[.083,.211],[.083,.316],[.006,.316],[.006,.155]].map(([a,d])=>[fit(a),fit(d)]),.0013,.0039,'SB')
      poly(p,[[.028,.156],[.083,.211],[.083,.316],[.006,.316],[.006,.155]].map(([a,d])=>[fit(d),fit(a)]),.0013,.0039,'SB')
    })
   })
   for(let f of [-1,1]){
    plate(.45*f,0,.083,.173,p);plate(0,.45*f,.172,.083,w)
    poly((i+j)%2?g:r,[[0,.47],[.075,.401],[0,.34],[-.075,.401]].map(([a,d])=>[fit(a),fit(d*f)]),.0012,.0045,'SB')
   }
  })
 }
 group(0,y,L+2*u,0,()=>{
  strip(0,0,2*u+.017,2*u+.017,b,.002)
  strip(0,0,1.792*u,1.792*u,w,.004)
  for(let j=0;j<4;j++)group(0,0,0,j*PI/2,()=>{
    let v=.717*u
    strip(v,v,.327*u,.327*u,g,.005)
    poly('appSlate',[[v+.158*u,v-.156*u],[v-.156*u,v+.158*u],[v+.158*u,v+.158*u]],.006,.007,'SB')
    disk(b,0,.007,.807*u,.186*u,24)
    disk(w,0,.008,.807*u,.086*u,24)
  })
  disk(b,0,.0075,0,.71*u,44)
  disk(p,0,.009,0,.621*u,44)
 })
}
// Walkable level is 35 cm above the adjoining pavement, with
// another modest change of level at the foot of the altar.
export function appPaving(){
 block('floor',-3.291,3.733,-.374,-.165,-2.286,9.317,'B')
 paviment()
 let step=[[-3.327,-.04],[3.561,-.04],[3.668,1.786],[1.484,1.786],[1.485,1.941],[1.381,2.044],[-1.461,2.044],[-1.529,1.939],[-1.529,1.864],[-3.259,1.864]]
 poly(b,step,-.185,-.035,'B')
 poly('appTufa',step,-.036,-.006,'B')
 for(let j=0;j<4;j++)for(let i=-4;i<=4;i++){
  let x=i*.677+(j%2)*.337,z=.224+j*.449
  if(x< -2.852||x>2.873)continue
  strip(x,z,.675,.445,p,-.003)
 }
 block(b,-1.405,1.38,-.163,.128,-1.923,.009,'B')
 block(w,-1.397,1.375,.124,.16,-1.923,.015,'B')
 block(b,-1.401,1.351,.154,.276,-1.931,-.387,'B')
 block(p,-1.386,1.358,.271,.309,-1.929,-.375,'B')
 // Carpet on the floor in the 2021 views. Keep perspective in the
 // weave and the border with a four-corner registration.
 quad('appRunner',[-.832,.002,1.97],[.832,.002,1.97],[.832,.002,1.152],[-.832,.002,1.152],.141,[.013,.094,.987,.19])
}
