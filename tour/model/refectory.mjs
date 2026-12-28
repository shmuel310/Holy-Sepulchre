import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {fabric,shade,field,simple,smooth,hammerStone} from './courtKit.mjs'
import {spray} from './yardGarden.mjs'
// Above the south-west turn, the three windows are at the limit of
// available views. The back of the connecting range is a closed mass.
// X and Z are in metres from the crossing of the chapel below.
const edge=z=>-10.4518-.0693*z
const wall=x=>18.1618+.0639*x
const south=x=>29.3501+.2124*x
const attic=x=>25.3+.1188*x
const sideRelief=field('slope',188,177,18.5,4,22)
const northRelief=field('stepped',145,157,-18,5,24)
const rearRelief=field('attic',111,61,-12.25,3,20)
const frames=[[22.461,.554,7.748,9.021],[23.514,.612,7.711,9.043],[24.603,.629,7.757,9.081]]
function refectory({courtPhoto}){
 const top=z=>simple(z,[[18.633,9.878],[19.916,9.949],[22.012,10.382],[23.477,10.877],[23.805,11.326],[24.076,11.434],[25.172,11.309],[26.541,11.642],[27.731,11.598]])+.031*sin(3*z)+.021*cos(8.611*z)
 const face=(z,y)=>{
   let x=edge(z)+sideRelief(z,y)
   for(let [u,w,b,t] of frames){
     let mask=max(abs(u-z)-.5*w,y-t,b-y)
     x=mix(x,edge(z)-.427,smooth(mask,.022,-.069))
   }
   return [x,y,z]
 }
 const F=(s,t)=>{
   let z=mix(27.563,18.666,s),y=mix(3.169,top(z),t)
   return face(z,y)
 }
 tint(1.024,()=>fabric('yardSide',172,96,F,([x,y,z])=>{
    let u=z>25.978?25.978-(z-25.978):max(18.948,z)
    let h=5.267+.193*(u-19.242)
    if(y<h)y=h+1.149*(h-y)
    let H=top(u)-.243
    if(y>H)y=H-(y-H)
    let x0=edge(u)+clamp(sideRelief(u,y),-.138,.219)
    return courtPhoto('yardSide',[x0,y,u])
 }))
 // Full-depth window returns and thin rusted vertical guards.
 for(let [z,w,b,t] of frames)group(edge(z),b,z,1.50161,()=>{
   let h=t-b
   panel('night',0,h*.5,-.284,w+.003,h)
   for(let s of [-1,1]){
     box('oldcut',s*(.5*w-.017),.499*h,-.173,.044,h,.277,'KT')
     box('dressing',0,.5*h*(1+s),-.051,w+.126,.041,.392,'K')
     box('grout',s*(w*.5+.017),h*.533,-.011,.047,.97*h,.101,'BT')
     rod('rust',[s*w*.31,.03,-.187],[s*w*.31,h,-.187],.008,5)
   }
   box('iron',0,h*.551,-.19,w,.026,.028)
 })
 // The lip of the roof is pitched towards the north corner.
 fabric('rough',54,6,(s,t)=>{
   let p=F(s,1)
   p[0]-=(.747+1.234*smooth(p[2],22.448,23.843))*t;p[1]+=.046*t
   return p
 },p=>[p[0],-p[2]])
 let W=(s,t)=>{
   let p=F(1-s,1)
   p[0]-=.678;p[1]=mix(9.462,p[1]+.029,t)
   return p
 }
 fabric('grout',54,9,W,p=>[p[2],p[1]])
 const rim=[[19.05,9.947],[19.937,10.04],[21,10.27],[22,10.443],[23.198,10.862],[23.951,11.442]]
 for(let j=0;j<rim.length;j++){
   let [z,y]=rim[j],x=edge(z)-.056
   rod('iron',[x,y-.084,z],[x,y+.797,z],.016,5)
   if(j){
     let [q,r]=rim[j-1]
     for(let v of [.246,.763])rod('lead',[x,y+v,z],[edge(q)-.056,r+v,q],.015,5)
   }
 }
 for(let h of [5.143,5.199]){
   let path=[]
   for(let j=0;j<=39;j++){
      let z=mix(18.702,24.738,j/39)
      path.push([edge(z)+.108,h+.076*(z-19)+.027*cos(.793*j)-.114*sin(2.813*z),z])
   }
   coil('iron',path,.008,6)
 }
 for(let j=0;j<8;j++){
    let z=19.267+j*.097
    for(let q=0;q<6;q++)spray('sprig',[edge(z)-.03+.063*q,top(z)+.194-q*.289,z],.958+rand(-.916,.863),rand(.383,.552),rand(.481,.779),.077,.164,rand(.53,.966))
 }
}
function northFace({courtPhoto}){
 const line=x=>11.199+.037*sin(1.265*x)+.033*cos(4.628*x)-.374*smooth(x,-18.21,-19.834)
 const F=(u,v)=>{
    let x=mix(-12.33,-20.62,u),y=mix(3.106,line(x),v)
    let z=wall(x)-northRelief(x,y)
    let q=max(abs(x+14.751)-.614,7.463-y,y-8.923)
    return [x,y,mix(z,wall(x)+.343,smooth(q,.083,.007))]
 }
 tint(1.027,()=>fabric('yardGuard',110,108,F,([x,y,z])=>{
    let a=x> -12.49?-12.49-(x+12.49):x
    let h=6.816+smooth(x,-12.873,-17.857)*1.993
    if(y<9.033&&a>-13.944)a=-13.944+.263*(a+13.944)
    if(y<h){y=h+.461*(h-y);if(x< -15.478){a=-13.432+.099*(x+15.478);y=8.711+sin(.67*y)}}
    if(y<9.023&&abs(a+14.751)<.618)a=-13.958+.531*(a+14.751)
    if(y>10.875)y=10.875-(y-10.875)
    return courtPhoto('yardGuard',[a,y,wall(a)-northRelief(a,y)])
 }))
 // Soot-darkened twin apertures and projecting weather hats above the arch.
 let X=-14.751
 group(X,0,wall(X),PI-.06381,()=>{
    panel('darkOak',0,8.176,-.217,1.257,1.561)
    for(let s of [-1,1]){
      let u=s*.318
      box('grout',u,8.164,-.155,.614,1.495,.237,'BK')
      panel('night',u,8.231,-.023,.534,1.244)
      box('ancient',u,7.743,.027,.556,.419,.182)
      box('ash',u,8.275,-.028,.157,.661,.191)
      let a=[u-.292,9.017,-.071],b=[u-.292,8.877,.414],c=[u+.292,8.877,.414],d=[u+.292,9.017,-.071]
      quad('grout',a,b,c,d)
      box('grout',u,8.862,.403,.589,.039,.047)
      for(let x of [u-.284,u+.284])rod('oldcut',[x,9.018,-.071],[x,8.87,.424],.02,4)
    }
    box('inner',0,8.16,.025,.112,1.531,.224)
    box('carving',0,7.415,.031,1.321,.143,.124)
 })
 link(-12.361,wall(-12.361),-20.588,wall(-20.588),w=>{
   block('ancient',-w*.511,w*.515,-1.242,9.474,-10.512,-.357,'FB')
   box('ash',0,9.576,-5.319,w+.036,.248,9.891)
   block('grout',-w/2,w/2,9.364,10.827,-.647,-.221,'F')
   box('rough',-.117,11.043,-.504,w-.288,.267,.598)
   box('ancient',.018,1.503,-.129,w,5.825,.238,'B')
   rod('lead',[-3.981,9.734,.093],[3.673,9.623,.124],.016,7)
 })
 // The corner narrows at the small, blind, pointed opening. A return
 // kept deliberately shallow to preserve the partial surviving mouldings.
 const x=-12.051
 group(x,0,17.976,PI-.0931,()=>{
   block('rough',-1.053,1.061,1.217,9.661,-1.739,-.665,'F')
   archWall('wash',0,2.717,-.354,2.022,6.968,.737,.827,4.256,.291,23,'FK')
   panel('wash',0,5.561,-.684,1.697,4.969)
   for(let s of [-1,1]){
     box('ash',s*.887,5.393,-.024,.098,3.151,.119)
     box('oldcut',s*.877,7.011,-.112,.189,.087,.211)
   }
   archBand('dressing',0,6.973,-.049,.826,.156,.102,.291,21)
   mould('carving',0,6.973,-.007,.904,.291,.036,24)
   archBand('grout',0,6.973,-.403,.809,.14,.045,.291,22)
   box('ancient',.929,8.213,-.121,.172,2.847,.304,'RB')
   block('wash',-1.003,.959,8.166,9.741,-1.036,.033)
   box('wash',-.236,8.243,.139,.662,3.017,.518)
   for(let i=0;i<6;i++)box('oldcut',-.236,7.076+i*.494,.123,.687,.492,.608)
   box('grout',-.292,7.98,.215,.819,.34,.686)
 })
}

function upper({courtPhoto}){
 // The small silhouette and the single rectangular opening can be
 // sighted from both the central light and the wall across the court.
 let top=x=>simple(x,[[-13.181,11.636],[-11.276,11.451],[-10.609,11.565],[-9.901,11.814],[-9.85,12.103],[-9.203,12.173]])+.018*cos(5.72*x)
 let x=-10.185,z=south(x)
 const F=(s,t)=>{
   let a=mix(-9.212,-13.107,s),h=mix(8.133,top(a),t)
   let q=max(abs(a-x)-.192,10.865-h,h-11.348)
   return [a,h,south(a)+.017*sin(6.208*a-1.71*h)+.322*smooth(q,.024,-.031)]
 }
 tint(.844,()=>fabric('yardLights',67,55,F,([a,y,v])=>{
   if(y<9.692)y=9.692+.567*(9.692-y)
   if(y>top(a)-.149)y=top(a)-.147-.79*(y-top(a)+.147)
   if(a< -11.991)a=-11.991+(-11.991-a)
   return courtPhoto('yardLights',[a,y,south(a)])
 }))
 fabric('grout',43,4,(s,t)=>{
   let p=F(s,1)
   p[2]+=1.204*t;p[1]-=.13*t
   return p
 },p=>[p[0],p[2]])
 link(-9.218,south(-9.218),-12.908,south(-12.908),w=>{
   block('rough',-w*.5,w*.5,7.684,11.391,-1.32,-.452,'F')
   block('rough',-w*.5,-w*.5+.581,11.3,11.998,-.961,-.05)
   box('dressing',w*.042,10.344,.014,w+.271,.057,.104)
   rod('lead',[-1.204,11.102,-.047],[-1.212,12.49,-.079],.022,5)
 })
 group(x,10.845,z,PI-.21,()=>{
   box('dressing',0,-.044,.026,.522,.082,.156)
   panel('loft',0,.216,-.115,.394,.491)
   for(let j of [-1,1])box('oldcut',j*.204,.211,-.032,.03,.496,.211)
   box('carving',0,.442,.063,.488,.032,.097)
 })
 // Return face in shadow near the end of the roof range.
 block('rough',-12.68,-12.45,2.376,9.587,18.582,26.984,'R')
 // Fragment of the south-west vault disappearing into the long wall.
 const D=(s,t)=>{
   let X=mix(-10.311,-12.855,s)
   let Y=5.209+t*(4.166+.221*s)+.077*sin(s*9.716+t*6.84)
   let R=sqrt(max(0.,s-.079))
   let depth=.19+.978*smooth(Y,5.92+2.728*R,6.518+2.572*R)
   depth+=.476*smooth(X,-10.916,-10.631)*smooth(Y,6.227,7.668)+.035*cos(X*15.69)*sin(11.972*Y)
   return [X,Y,29.441+.0864*X-depth]
 }
 tint(1.035,()=>fabric('yardSide',39,39,D,([X,Y,Z],s,t)=>{
   // Surface beyond the original springer is hidden by the attics.
   let y=max(6.653,Y)
   X=max(-12.305,X)
   if(Y<6.653)y=6.653+.81*(6.653-Y)
   return courtPhoto('yardSide',[X,min(9.18,y),Z])
 }))
 fabric('rough',23,6,(s,t)=>{
    let p=D(s,1);p[2]+=t*2.012
    return p
 },p=>[p[0],p[2]])
 block('ancient',-12.913,-10.346,-1.937,8.967,28.281,31.173,'B')
 block('ash',-12.608,-10.536,4.995,6.248,28.201,29.661)
 // Missing stone behind the open gates sits in deep shadow.
 block('ancient',-13.912,-9.761,6.02,9.546,29.651,31.884)
 for(let s of [0,1])fabric('rough',6,31,(u,v)=>{
    let p=D(s,v)
    p[2]+=u*2.61
    return p
 },p=>[p[2],p[1]],!s)
 // Pale tan brickwork in the little open roof shelter.
 group(-7.662,0,30.392,PI-.061,()=>{
   box('darkOak',0,9.06,-1.042,2.232,2.174,2.304)
   box('cedar',0,9.823,.114,2.176,.37,.21)
   box('ashwood',0,10.169,-1.051,2.479,.115,2.728)
   box('darkOak',0,10.189,.251,2.534,.131,.143)
   for(let k of [-.949,.966])box('cedar',k,9.767,.218,.084,.866,.079)
   for(let i=0;i<18;i++){
      let x=mix(-.86,.799,i/17)
      rod('cedar',[x-.071,9.638,.219],[x+.071,9.994,.219],.012,4)
      rod('cedar',[x+.071,9.638,.222],[x-.071,9.994,.222],.012,4)
   }
 })
}
function topRooms({courtPhoto}){
 const top=x=>5.632-.373*smooth(x,-7.863,-6.801)+.041*cos(x*4.22)+.021*sin(13*x)
 const F=(s,t)=>{
   let x=mix(-6.87,-12.302,s),y=mix(2.222,top(x),t)
   let depth=rearRelief(x,y)
   return [x,y,attic(x)-depth]
 }
 tint(1.121,()=>fabric('yardSide',89,49,F,([x,y,z])=>{
   let a=max(3.899,4.321+.112*(-x-7.321))
   let b=top(x)-.032,q=a+abs(y-a)
   if(q>b)q=b-(q-b)*.648
   x=clamp(x,-11.891,-6.973)
   return courtPhoto('yardSide',[x,q,attic(x)])
 }))
 link(-6.876,attic(-6.876),-12.181,attic(-12.181),w=>{
   block('ancient',-w*.5,w*.5,-.712,5.051,-3.72,-.132,'F')
   box('ancient',.327,5.252,-1.735,w-.65,.524,3.332)
   box('grout',.328,5.487,-1.857,w-.581,.127,3.721)
   block('wash',-w*.505,-w*.258,4.797,5.13,-3.819,-.302)
   box('grout',0,2.283,-.004,w,.37,.112)
   for(let k of [-1,1])box('grout',w*.455*k,4.912,-.631,.469,.528,1.184)
 })
 const xx=-9.794
 group(xx,0,attic(xx),PI-.118,()=>{
   box('ash',0,4.143,.029,.994,.932,.192)
   box('pitch',0,4.066,.138,.828,.873,.074)
   panel('wood',0,4.068,.181,.759,.839)
   shade(4.717,1.29,.377,.115,'grout','oldcut')
 })
 // Television aerial above the low roof, conspicuous in oblique views.
 let c=[-9.39,6.253,23.854]
 group(...c,.252,()=>{
    cyl('rust',0,-2.151,0,.012,2.235,6)
    for(let j=0;j<4;j++){
       let y=j*.093
       let pts=[]
       for(let k=0;k<=22;k++){
         let a=tau*k/22
         pts.push([.364*(cos(a)>=0?1:-1)*pow(abs(cos(a)),.31),y+.03*sin(a),.019])
       }
       coil('iron',pts,.0058,4)
    }
    rod('iron',[0,.049,-.098],[.025,.211,.323],.015,4)
 })
}
function turn({courtPhoto,grille}){
 // The small return wall bridges the two non-coplanar facades.
 const line=z=>-13.903+.0611*(z-11.121)
 const crest=z=>5.978+.107*(z-10.86)+.051*sin(2.873*z)
 let W=(s,t)=>{
   let z=mix(17.499,11.026,s),y=mix(1.417,crest(z),t)
   let opening=max(abs(z-15.252)-.357,3.482-y,y-4.678+.463*pow(abs(z-15.251)/.357,2))
   let x=line(z)-.161*smooth(opening,.103,-.014)+.019*cos(8.8*z)*cos(y*.761)
   return [x,y,z]
 }
 tint(1.068,()=>fabric('yardGuard',66,34,W,([x,y,z])=>{
    let a=3.616+abs(y-3.616)*.671
    if(y>3.618)a=y
    return courtPhoto('yardGuard',[line(z),min(crest(z)-.064,a),z])
 }))
 link(line(17.511),17.511,line(11.021),11.021,w=>{
    block('ancient',-w*.51,w*.51,-.604,5.954,-2.136,-.211,'F')
    box('grout',0,5.86,-.161,w,.155,.299)
 })
 fabric('grout',36,8,(s,t)=>{
   let p=W(s,1)
   p[0]-=1.293*t
   return p
 },p=>[p[0],p[2]])
 group(line(15.249),0,15.249,PI/2-.062,()=>{
   windowArch(0,3.321,-.071,.693,1.36,{q:.04,m:'oldcut',trim:.051,nx:0,glass:'night'})
   grille(0,3.321,.69,1.311,.041,'lead',4,true)
   for(let i=0;i<3;i++){
      let x=-1.312
      box('grout',x,4.571+i*.086,.124+i*.043,.621+i*.094,.095,.293+i*.104)
   }
   block('oldcut',-1.704,-1.341,4.821,5.321,-.053,.238)
 })
}
export function range(deps){
 withSeed(5532,()=>{
    refectory(deps)
    northFace(deps)
    upper(deps)
    topRooms(deps)
    turn(deps)
 })
}

