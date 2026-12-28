import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

// Lantern and bell over the Gethsemane courtyard. In the frame of
// southwall(), positive U points west. Based on the two elevated views
// of May 2018 and July 2021. The neighbouring roofs obscure the walls
// below this parapet. They are closed to visitors in the reconstruction.
import {withSeed} from './geom.mjs'
const limestone='twrAsh',warm='field',white='minaretTrim',wire='rail'
function belfry(){
 group(-1.846,8.347,-5.878,PI+.361,()=>{
   box('dressing',0,.46,0,1.248,1.026,.695,'B')
   box('minaretTrim',0,1.023,0,1.516,.175,.684)
   for(let f of [-1,1]){
     let u=f*.467
     box('minaretTrim',u,1.583,0,.348,1.063,.454,'TB')
     for(let y of [1.19,1.256,2.014,2.092])box('dressing',u,y,0,.424,.052,.525)
   }
   archBand('minaretTrim',0,2.126,0,.296,.354,.474,0,16)
   for(let f of [-1,1])group(0,0,0,PI/2*(f+1),()=>{
    mould(limestone,0,2.128,.241,.556,0,.026,16,5)
    rod('dressing',[0,2.531,.226],[0,2.531,.264],.139,16,.154,true)
    rod('aspen',[0,2.531,.251],[0,2.531,.282],.111,16,.111,true)
   })
   archBand('tufa',0,2.127,0,.637,.073,.536,0,16)
   cyl('tufa',0,2.789,0,.117,.138,8)
   cruciform(white,0,2.897,0,.452,.342,.097,true)
   profile('citydark',0,1.596,.032,[[0,.182],[.036,.179],[.054,.165],[.091,.172],[.111,.145],[.25,.094],[.296,.099],[.342,.047],[.395,.051],[.424,.016],[.653,.018]],14)
   sphere('latBronze',0,1.561,.031,.038,7,4)
   rod('iron',[-.27,2.013,.029],[.27,2.013,.029],.032,5)
 })
}
function littleLantern(){
 group(-5.491,9.416,-4.058,.153,()=>{
   tube(limestone,0,-.035,0,.711,.695,.232,8,'T',PI/8)
   cyl('night',0,.116,0,.457,.636,12)
   ring(0,.185,0,.61,8,i=>{
     archWall('dressed',0,0,-.12,.501,.751,.243,.121,.43,.144,8,'BKT')
     if(i%2===0)for(let k=0;k<3;k++){
      let v=.082+k*.141
      for(let f of [-1,1])rod('rail',[-.109,v+.071*f,.005],[.111,v-.071*f,.005],.007,4)
     }
   })
   profile(white,0,.882,0,[[0,.657],[.047,.706],[.112,.715],[.156,.761],[.203,.761],[.203,.532]],8,PI/8)
   profile('dressed',0,1.076,0,[[.001,.626],[.109,.615],[.15,.591],[.229,.592]],24)
   ellipsoid('dressed',0,1.3,0,.592,.563,.592,24,8,0,PI/2)
   profile('dressing',0,1.837,0,[[0,.106],[.032,.136],[.105,.109],[.161,.089],[.183,.135],[.206,.106]],12)
   cruciform('stoneRail',0,2.014,0,.477,.339,.082,true)
   coil('twrBand',[[.643,.31,.07],[.869,1.041,.118],[.816,1.169,.103],[.503,1.277,.036]],.014)
 })
}
function railingWall(start,end){
 link(...start,...end,w=>{
   box('sunstone',0,9.53,0,w+.037,.426,.231,'B')
   box('limeplaster',0,9.689,.119,w+.036,.376,.034,'BK')
   box('field',0,9.902,0,w+.092,.076,.291)
   // Arched and triangular groups of dark openings along the street.
   let n=ceil(w/.547)
   for(let j=0;j<n;j++){
    let u=w*((j+.5)/n-.5)
    for(let k=0;k<11;k++){
      let a=k*PI/10
      let x=u+w*.403/n*cos(a), y=9.643+.186*sin(a)
      rod('citydark',[x,y,-.107],[x,y,-.128],.031,5,.024,true)
    }
    for(let k=0;k<2;k++)box('citydark',u+.387*w/n,9.513+k*.062,-.112,.062,.047,.023,'F')
    if(j>n*.507){
      for(let g=0;g<3;g++)for(let i=0;i<=g;i++)box('twrBand',u+.069*(i-g*.5),9.226-.078*g,-.12,.059,.054,.039,'F')
    }
   }
 })
}
function instruments(){
 // Exposed water heaters and a dish on the neighbouring flat roof.
 group(.093,8.511,-8.331,.09,()=>{
   for(let f of [-1,1]){
    rod('citydark',[f*.311,0,.069],[f*.311,.754,.109],.027,5)
    rod('citydark',[f*.332,0,.503],[f*.293,.689,.117],.021,4)
   }
   profile(white,0,.565,.064,[[0,.234],[.083,.278],[.967,.278],[1.011,.297],[1.106,.267],[1.137,.002]],14)
   for(let f of [-1,1]){
    let z=1.669*f
    rod('citydark',[-1.687,0,z],[-1.687,.644,z],.023,5)
    rod('citydark',[-2.987,0,z],[-1.687,.662,z],.021,5)
   }
   for(let k=0;k<3;k++){
    let z=(k-1)*1.083
    quad('stoneRail',[-1.621,.749,z+.531],[-1.621,.749,z-.531],[-3.149,.063,z-.531],[-3.149,.063,z+.531])
    for(let f of [-1,1])rod('rail',[-1.627,.749,z+.53*f],[-3.148,.072,z+.53*f],.031,5)
   }
   group(1.631,0,-.381,.837,()=>{
    rod('twrBand',[0,0,0],[0,.721,0],.042,6)
    rod('minaretTrim',[0,.814,0],[0,.875,.036],.484,18,.526,true)
    rod('twrBand',[0,.772,-.169],[0,1.211,-.266],.028,6)
    box('twrBand',0,1.196,-.262,.135,.134,.129)
   })
 })
}
export function metochion(){
 withSeed(251415,()=>grain(1.16,()=>{
  tag('roof',()=>{
    for(let [x1,z1,x2,z2] of [[-10.23,-.789,-2.541,-.789],[-2.541,-.789,-2.541,-5.523],[-10.232,-.721,-10.232,-5.587]]){
      link(x1,z1,x2,z2,w=>parapet('limeplaster',0,9.361,0,w,.548,.184,false))
    }
    block('sunstone',-10.422,-2.286,1.02,9.311,-6.039,-5.414,'B')
    railingWall([-10.416,-5.922],[-2.174,-5.922])
    group(-6.318,0,-5.849,PI,()=>{
      windowArch(-.962,7.168,.241,.816,1.038,{trim:.099,q:0,nx:3,m:'minaretStone',glass:'cityglass'})
      box('dressing',2.73,7.233,.424,1.168,.649,.493)
      box('citydark',2.73,7.233,.677,1.043,.546,.04)
      for(let k=-3;k<=3;k++)box('rail',2.73,7.242+k*.069,.711,1.078,.017,.033)
      rod('lead',[-4.016,8.49,.296],[3.908,8.113,.281],.024,4)
      rod('lead',[.891,9.858,.269],[1.297,6.844,.331],.016,4)
    })
    // Narrow stair well bounded by two flights of metal rail.
    box('twrAsh',-3.61,9.458,-4.841,2.128,.174,1.73,'B')
    for(let i=0;i<6;i++){
     let z=-5.437+i*.23
     box('dressing',-3.599,9.594+i*.062,z,1.986,.108,.219,'B')
    }
    railing('rail',-3.616,9.955,-4.076,2.197,1.201,19)
    for(let x of [-2.569,-4.674])group(x,0,-4.983,PI/2,()=>railing('rail',0,9.655,0,1.844,1.489,13))
    cruciform('latBronze',-3.681,9.737,-4.971,1.353,.809,.128,true)
    littleLantern()
    belfry()
  })
  block('sunstone',-2.663,6.121,0,8.394,-10.219,-5.881,'B')
  block('terrace',-2.699,6.184,8.387,8.516,-10.265,-5.836,'B')
  for(let [x1,z1,x2,z2] of [[6.127,-10.217,6.127,-5.996],[-2.369,-10.217,6.164,-10.217],[-2.612,-10.21,-2.612,-6.329]]){
   link(x1,z1,x2,z2,w=>parapet('minaret',0,8.456,0,w,.533,.157,false))
  }
  instruments()
  for(let x of [1.409,3.733,5.376])windowArch(x,6.311,-5.742,.814,1.592,{nx:5,n:12,m:'dressing',glass:'cityblue'})
  for(let f of [1]){
    let x=f*9.798
    group(x,0,-3.752,PI/2,()=>railing('rail',0,5.466,.023,3.774,.846,21))
  }
  for(let [x,z,r] of [[2.143,-2.81,.786],[-.638,-3.415,.601],[4.269,-3.37,1.09],[6.178,-2.911,.624]]){
    box('field',x,5.618,z,r*2.183,.189,r*1.938,'B')
    box('citydark',x,5.705,z,r*2.03,.073,r*1.749,'B')
  }
 }))
}
