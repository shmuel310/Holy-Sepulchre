import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {laneUV} from './flagstones.mjs'
import {courtLevel} from './roofFrame.mjs'
import {fabric,smooth,field,simple,shade,hammerStone} from './courtKit.mjs'

const zFront=x=>10.66514+.08829*x
const zBack=x=>12.20476+.07528*x
const front=field('yardGate',145,105,-11.5,-.25,32)
const Z=(x,y)=>{
 let t=smooth(max(abs(x+9.26)-.352,y-1.315),.091,-.027)
 return zFront(x)-front(x,y)+t*.204
}
function plank(w,h,grated=true){
 box('pitch',0,.5*h,-.077,w+.093,h+.146,.071,'K')
 box('pine',0,.5*h,-.026,w,h,.048,'K')
 box('cypressDoor',0,.5*h,.013,w-.103,h-.117,.031,'K')
 for(let s of [-1,1]){
    box('stained',s*(.5*w-.048),.502*h,.036,.011,h-.064,.021,'K')
    box('pine',0,.5*h+s*(.5*h-.057),.026,w-.109,.023,.019,'K')
 }
 if(grated){
   let y=h*.761,W=w*.312,H=h*.213
   box('darkOak',0,y,.028,W+.029,H+.021,.027,'K')
   panel('night',0,y,.044,W,H)
   for(let j=-2;j<=2;j++)box('lead',j*W*.244,y,.051,.009,H,.013,'BT')
   for(let j=-1;j<=1;j++)box('iron',0,y+j*H*.474,.054,W+.024,.009,.012)
   box('loft',w*.379,h*.49,.041,.037,.213,.023)
   rod('loft',[w*.379,h*.512,.042],[w*.379,h*.518,.101],.018,8)
   rod('loft',[w*.379,h*.519,.102],[w*.257,h*.512,.101],.012,8,.014,true)
   sphere('lead',w*.382,h*.462,.057,.009,7,4)
 }
}
// Weathered plaster and the red cross above the low door.
function facade({courtPhoto}){
 let end=y=>-7.481-.056*cos(1.8*y)-.039*y
 const low=x=>2.839+.039*sin(3.422*x)+.012*cos(13.664*x)+.017*sin(x)
 function patch(a,b,m,tint0){
    const F=(u,v)=>{
      let x=mix(a,b,u),y=mix(-.238,low(x),v)
      x+=smooth(x,-7.913,-7.522)*(end(y)+7.543)
      return [x,y,Z(x,y)]
    }
    tint(tint0,()=>fabric(m,ceil((a-b)*32),93,F,p=>{
       let [x,y,z]=p
       y=min(y,low(x)-.041)
       if(m==='yardPortal'){x=min(x,-7.478);y=-.103+abs(y+.103)}
       else{x=clamp(x,-10.942,-7.733);y=-.064+abs(y+.064)}
       let h=clamp(1.359-y,0,1)*smooth(abs(x+9.267),.557,.343)
       return courtPhoto(m,[x,y,z-h*.13])
    }))
    // Carry the displaced top edge into the roof. Continue the last
    // edge down to the side wall, even where its plaster swells out.
    function cap(s,t){
       let [x,y,z]=F(s,1)
       return [mix(x,mix(a,b,s),smooth(t,0,.97)),y+.057*sin(PI*t)+.007*sin(t*23)-.071*t,mix(z,12.967,t)]
    }
    let n=ceil((a-b)*32)
    tint(.672,()=>fabric('ancient',n,22,cap,p=>[p[0],-p[2]]))
    let edge=(a===-7.543?0:1)
    fabric('yardSide',22,7,(s,t)=>{
      let [x,y,z]=cap(edge,s)
      return [x+(.5-edge)*(.128-.103*s)*(1-t),mix(2.51,y,t),z]
    },([x,y,z])=>courtPhoto('yardSide',[-7.597,2.24+.25*(y-2.438),10.413+.643*(z-9.84)]),edge===0)
 }
 patch(-7.543,-8.092,'yardPortal',1.041)
 patch(-8.092,-11.023,'yardGuard',1.037)
 const x=-9.26,y0=-.091,H=1.394
 group(x,y0,zFront(x)+.126,PI-.08806,()=>{
    plank(.67,H)
    for(let s of [-1,1])box('oldcut',s*.338,.702,.062,.03,1.402,.177,'BT')
    box('carving',0,-.035,.083,.838,.091,.227)
    box('dressing',0,H-.004,.143,.743,.029,.174)
    archBand('oldcut',0,H+.025,.183,.354,.027,.019,0,18,.108,.912,'K')
    cruciform('redwax',.007,H+.422,.217,.081,.086,.021,true)
 })
 let line=[]
 for(let j=0;j<=24;j++){
   let x=mix(-7.569,-11.019,j/24),y=1.858+.011*sin(j*.761)-.021*sin(j*1.71)
   line.push([x,y,Z(x,y)-.018])
 }
 coil('char',line,.007,5)
 coil('iron',[line[9],[-8.844,1.76,9.835],[-8.852,1.353,9.819]],.007,5)
 let east=z=>-7.711+.008*z
 for(let [x,W] of [[-11.017,-.041],[-7.568,-.064]]){
   const side=x< -9?-1:1
   const F=(s,t)=>{
     let y=mix(-.253,2.838,t)
     let v=side<0?s:1-s
     return [mix(side<0?x-.014:end(y)+.014,x+W,v)+sin(v*PI)*.015*sin(y*6.1+s*4.77),y,mix(Z(side<0?x:end(y),y),12.927,v)]
   }
   if(side>0)tint(.99,()=>fabric('yardSide',37,37,F,([x,y,z])=>{
     let a=1.417+abs(y-1.417)*.627
     let u=mix(10.334,12.424,(z-9.97)/2.998)
     return courtPhoto('yardSide',[east(u),a,u])
   }))
   else fabric('ancient',8,7,F,p=>[p[2],p[1]])
 }
 block('ancient',-10.968,-7.712,-.438,2.75,10.246,12.874,'K')
 const z=11.666,x1=east(z)
 cyl('pitch',x1+.091,1.174,z,.046,1.405,12)
 tube('tinshade',x1+.091,2.575,z,.051,.084,.031,11,'T')
 for(let y of [1.308,2.346])box('rust',x1+.078,y,z,.109,.023,.146)
 group(-7.456,0,11.748,-.06,()=>{
   box('oldcut',.113,.083,-.265,.601,.311,1.125,'B')
   box('pitch',.091,.24,-.292,.528,.016,.981)
   for(let j=0;j<4;j++)hammerStone(.397,.31,-.701+j*.267,.133,.149,.276)
   for(let s of [-1,1])hammerStone(.103,.307,-.262+.505*s,.632,.119,.136)
 })
}
function chapelDoor({courtPhoto}){
 let x=-11.951,z=zBack(x),a=PI-.07514
 const F=(u,t)=>{
   let x=u,y=t
   let r=.169*smooth(max(abs(x+11.953)-.422,y-1.329),.024,-.052)
   return [x,y,zBack(x)+.021*sin(6*x-2.1*y)+r]
 }
 // Expose the original stone reveals and leave the threshold open.
 const patch=(right,left,lo,hi)=>tint(1.188,()=>fabric('yardPortal',ceil((right-left)*16),ceil((hi-lo)*15),(s,t)=>{
   let q=mix(right,left,s)
   return F(q,mix(lo,hi+(hi>2.66?.035*cos(q*3):0),t))
 },([x,y,z])=>{
   if(x< -13.719)x=-13.719+(-13.719-x)*.58
   y=clamp(y,-.061,2.631)
   return courtPhoto('yardPortal',[x,y,zBack(x)])
 }))
 patch(-10.942,-11.557,-.251,2.683)
 patch(-11.557,-12.345,1.319,2.683)
 patch(-12.345,-14.481,-.251,2.683)
 group(x,0,z,a,()=>{
    block('ancient',-1.111,2.547,-.469,2.658,-5.522,-.339,'FB')
    box('oldcut',.72,2.651,-2.621,3.679,.117,5.597)
    for(let s of [-1,1]){
       box('pitch',s*.408,.592,-.089,.062,1.527,.258,'BT')
       for(let j=0;j<4;j++)box('grout',s*.436,.079+j*.359,-.064,.071,.353,.18,'B')
    }
    box('oldcut',0,1.374,.021,1.003,.077,.137)
    box('grout',0,1.738,.116,1.397,.065,.363)
    box('oldcut',-.018,1.855,.03,.343,.199,.047,'K')
 })
}

function secondHouse({courtPhoto}){
 const flank=z=>-6.149-.055*z
 const top=z=>2.891-.059*(z-12.598)+.068*sin(z*3.686)+.031*cos(z*7.837)
 // The small projection beside the drain is about 0.75 m deep.
 const F=(u,v)=>{
   let z=mix(17.861,12.608,u),x=flank(z)
   let y=mix(-.229,top(z),v)
   x+=.017*cos(2.136*z+1.034*y)+.022*cos(y*1.711-z*3.258)-.177*smooth(y,2.093,top(z))
   return [x,y,z]
 }
 tint(1.124,()=>fabric('yardSide',70,41,F,([x,y,z])=>{
   y=.913+abs(y-.913)
   return courtPhoto('yardSide',[x,y,z])
 }))
 fabric('limeplaster',28,17,(s,t)=>{
   let [x,y,z]=F(s,1)
   return [x-5.976*t,y+.167*sin(t*PI),z]
 },p=>[p[0],-p[2]])
 fabric('ancient',12,9,(s,t)=>{
   let [x,y,z]=F(1,t)
   return [x-1.197*s,y,z-.04*sin(s*3)]
 },p=>[p[0],p[1]])
 for(let u of [0,1])fabric('era',18,4,(s,t)=>{
    let [x,y,z]=F(u,1)
    return [x-5.976*s,mix(2.416,y+.167*sin(s*PI),t),z+.009*u]
 },p=>[p[0],p[1]],!u)
 block('ancient',-12.742,-7.249,-.579,2.416,12.619,17.797,'R')
 group(flank(14.098),.663,14.098,1.517,()=>{
    box('grout',0,.306,.033,.31,.692,.127)
    panel('pitch',0,.309,.109,.217,.629)
    panel('ochreDoor',0,.309,.132,.166,.619)
    box('carving',0,.679,.125,.327,.032,.259)
 })
 function hood(x,z,y,w,h,d){
   group(x,y,z,1.516,()=>{
      shade(0,w,d,.191,'tinshade','pine')
      for(let s of [-1,1]){
        let q=s*(w*.481-.027)
        rod('pine',[q,.029,0],[q,-.222,d],.043,4)
        box('pine',q,-h*.5,.044,.057,h,.059)
        rod('pine',[q,-h*.907,.06],[q,-.126,d*.843],.043,4)
      }
   })
 }
 group(flank(16.287)+.034,-.025,16.287,1.503,()=>{
   box('oldcut',0,.881,.045,.809,1.923,.149)
   box('night',0,.736,.115,.694,1.718,.161)
   group(0,0,.191,0,()=>plank(.629,1.486))
 })
 hood(flank(16.214)+.092,16.218,2.277,1.316,.812,1.218)
 for(let i=0;i<2;i++){
    let z=i?15.583:13.269
    let x=flank(z)
    hammerStone(x+.147,.025,z,.436,.261,.832,'ash')
 }
 let end=x=>19.006+.20161*x
 fabric('yardHouse',19,28,(s,t)=>{
    let x=mix(-5.804,-7.201,s)
    return [x,mix(-.221,2.68,t),end(x)+.025*cos(t*13.22)]
 },p=>courtPhoto('yardHouse',[p[0],clamp(p[1],.248,2.488),p[2]]))
 block('ancient',-12.089,-5.809,-1.113,2.651,17.906,22.581,'K')
 block('wash',-8.67,-7.113,.137,2.377,12.633,18.357,'B')
 box('dressed',-8.933,2.614,20.23,6.279,.119,4.806)
 for(let s of [0,1,2])hammerStone(-6.694+s*.239,.133,17.386,.263,.381,.519)
 // Shelter at the end of the passage, visible through the narrow turn.
 const rear=z=>-6.205-.1883*(z-21.113)
 const R=(s,t)=>{
    let z=mix(27.497,22.313,s)
    return [rear(z)+.021*sin(31*s+8*t),mix(-.154,3.017+s*.112,t),z]
 }
 tint(1.076,()=>fabric('yardEnd',36,37,R,([x,y,z])=>{
   let H=y>2.551?2.54-(y-2.551):y
   if(z>26.713)z=26.713-(z-26.713)
   return courtPhoto('yardEnd',[rear(z),H,z])
 }))
 block('era',-13.1,-7.503,-1.36,2.951,21.834,27.781)
 const Q=23.132
 group(rear(Q),.014,Q,1.416,()=>{
    box('wash',0,.633,.067,.88,1.339,.176)
    group(0,0,.161,0,()=>plank(.533,1.044))
    box('carving',0,.004,.184,.982,.086,.493)
 })
 hood(rear(Q)+.241,Q,2.306,1.233,.934,1.018)
 hood(rear(25.47)+.178,25.477,2.349,1.499,.912,1.023)
 // Sloping edge and a small masonry arch below the surviving corbel.
 let S=x=>27.892+.095*x
 const B=(s,t)=>{
    let x=mix(-3.566,-7.63,s)
    let h=simple(x,[[-7.648,3.832],[-5.425,3.946],[-5.287,3.832],[-5.265,2.917],[-4.721,2.621],[-4.052,1.957],[-3.593,1.161]])
    let y=mix(-.156,h,t)
    let a=.37*smooth(x,-4.977,-3.618)*smooth(y,.458,1.338)
    return [x,y,S(x)+.034*cos(4.23*x-t)+a]
 }
 tint(1.022,()=>fabric('yardEnd',53,32,B,([x,y,z])=>{
   if(x>-4.824&&y<1.947){
     let a=-4.82-.571*(x+4.824),b=1.847+.697*(1.947-y)
     x=a;y=b
   }
   let a=.091+abs(y-.091)
   if(a>3.684)a=3.684-(a-3.684)
   return courtPhoto('yardEnd',[x,a,S(x)])
 }))
 fabric('grout',29,6,(s,t)=>{
    let [x,y,z]=B(s,1)
    return [x,y+.018*cos(x*6.297),z+t*1.164]
 },p=>[p[0],-p[2]])
 for(let s of [0,1])fabric('wash',8,27,(u,v)=>{
    let p=B(s,v)
    p[2]+=u*1.805
    return p
 },p=>[p[2],p[1]],!s)
 const dome=(s,t)=>{
   let a=PI*(s-.5),b=(.014+.966*t)*PI*.5
   return [-5.81+.906*cos(b)*sin(a),.874+.799*sin(b),27.324-.543*cos(b)*cos(a)]
 }
 fabric('wash',24,12,dome,p=>[p[0],p[1]],true)
 let x0=-5.732
 group(x0,0,S(x0)-.158,PI-.095,()=>{
    block('wash',-.894,.906,-.189,.877,-.132,.258)
    archBand('oldcut',0,.81,.232,.818,.063,.224,.058,18)
    tympanum('wash',0,.81,.293,.818,.044,17)
    group(.243,1.184,.221,0,()=>shade(0,.793,.353,.113,'tinshade','darkOak',0))
    box('darkOak',.282,.546,.325,.662,1.01,.104)
    for(let j=-2;j<=2;j++)box('ashwood',.273+j*.126,.563,.394,.122,.836,.038)
    for(let y of [.117,.57,.968])box('oldcut',.267,y,.418,.669,.056,.036)
 })
 group(-3.314,0,27.021,PI-.062,()=>{
   block('rough',-.594,.704,-.097,.143,-2.27,.068)
   block('rough',-.631,.77,.117,.312,-2.281,-.374)
   for(let s of [-1,1]){
     hammerStone(s*.283,.123,-.168,.574,.151,.513,'grout')
     hammerStone(s*.244,.289,-.573,.593,.132,.471,'oldcut')
   }
   box('carving',0,.311,-1.439,1.257,.033,1.271)
 })
 group(-6.304,3.968,28.448,PI-.089,()=>shade(.427,2.14,1.562,.421,'grout','oldcut'))
 // Temporary furnishings and loose objects here have not been included.
}
function lowerLane(){
 let mark=16.232
 fabric('wornFlags',46,79,(s,t)=>{
    let z=mix(mark-.179,29.427,t),x=mix(-8.668,-1.083,s)
    return [x,courtLevel(x,z)-.009*(1-smooth(t,0,.012)),z]
 },laneUV,true)
 for(let z of [23.107,24.465]){
   let x=-3.326,y=courtLevel(x,z)
   group(x,y+.031,z,-.083,()=>{
     box('char',0,-.013,0,.981,.034,.891)
     box('night',0,.008,0,.869,.031,.801)
     for(let j=-6;j<=6;j++)box('iron',.065*j,.028,0,.017,.031,.799)
     for(let j=-2;j<=2;j++)box('garnish',0,.041,j*.154,.875,.018,.014)
   })
 }
}
export function houses(deps){
 withSeed(1541,()=>{
   facade(deps)
   chapelDoor(deps)
   secondHouse(deps)
   lowerLane()
 })
}

