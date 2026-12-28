import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'

const upright='blackiron',steel='windowsteel'
function surround(x,z,width,depth,y,h,t,m){
 for(let f of [-1,1]){
   box(m,x+(depth-t)*.5*f,y+h*.5,z,t,h,width,'B')
   box(m,x,y+h*.5,z+(width-t)*.5*f,depth-2*t,h,t,'BRL')
 }
}
function slab(){
 const x=-.455,z=3.528
 const W=1.322,D=.856
 box('obsidian',x,.014,z,D+.093,.032,W+.094,'B')
 surround(x,z,W+.081,D+.082,.017,.019,.024,'ferric')
 surround(x,z,W+.073,D+.073,.032,.01,.023,'charcoal')
 surround(x,z,W+.035,D+.031,.033,.023,.072,'obsidian')
 surround(x,z,W-.021,D-.018,.051,.025,.094,'charcoal')
 surround(x,z,W-.014,D-.011,.072,.015,.047,'obsidian')
 surround(x,z,W,D,.085,.008,.074,'roughmarble')
 surround(x,z,W-.013,D-.015,.092,.011,.102,'roughmarble')
 box('obsidian',x,.063,z,D-.205,.064,W-.192,'B')
 // Four measured corners of the coloured inset in the Fallaner photograph.
 tint(1.096,()=>grid('nailstone',23,14,(s,t)=>{
   const u=mix(mix(91,1124,s),mix(100,1113,s),t)/1280
   const v=mix(mix(675,681,s),mix(149,155,s),t)/853
   return [[x+(D-.196)*(t-.5),.102,z+(W-.205)*(s-.5)],UP,u,1-v]
 }))
}
function guard(x1,z1,x2,z2,n,L,h){
 link(x1,z1,x2,z2,w=>{
   const y=h-.203,m=upright
   box(m,0,h-.009,0,w+.008,.018,.028)
   for(let j=0;j<=n;j++){
     let x=w*(j/n-.5),r=w/n*.5
     box(m,x,(L+h)*.5,0,.019,h-L,.018)
     box(m,x,L+.002,0,.07,.016,.044)
     if(j===n)break
     let c=h-r-.068
     archBand(m,x+r,c,0,r-.029,.018,.022,0,13)
     for(let f of [-1,1]){
       let u=x+r+f*(r-.02)
       box(m,u,(c+.325+L)*.5,0,.017,c-.325-L,.021)
       // Bent ends and small bindings on the curved stays
       rod(m,[u,.335+L,0],[u-f*.023,.303+L,0],.011,5,.008,true)
       box(m,u+.008*f,c-.049,0,.035,.024,.026)
       mould(m,x+r+f*.044,h-.066,0,.042,0,.009,8,5)
     }
   }
 })
}
function wax(x,y,z,h){
 for(let i=0;i<6;i++){
   ellipsoid('sandwax',x+rand(-.019,.023),y,z+rand(-.017,.017),rand(.007,.021),rand(.0021,.009),rand(.008,.025),7,4)
 }
 const q=x+rand(-.017,.013),r=z+rand(-.01,.009)
 rod('sandwax',[x,y,z],[q,y+h,r],.007,8,.0053,true)
 rod('blackiron',[q,y+h,r],[q+.001,y+h+.008,r],.0012,4)
 ellipsoid('flame',q-.001,y+h+.018,r,.006,.019,.006,8,6)
 halo(q,y+h+.018,r,.133,[1,.568,.128],.417)
 lamp(q,y+h+.022,r,.024,.207,[1,.586,.188])
}
function marker(){
 slab()
 guard(-.898,2.834,.224,2.834,3,.002,.907)
 guard(-.899,4.221,.206,4.221,3,.002,.907)
 guard(.203,2.408,.203,4.534,6,.001,.945)
 for(let i=0;i<3;i++)wax(-.799+rand(-.016,.017),.104,3.886+.045*i,rand(.174,.273))
 wax(-.441,.103,3.578,.016)
}
function panels(x1,z1,x2,z2,n,b,h,corner=false){
 link(x1,z1,x2,z2,w=>{
   const top=h-.011,H=h-b
   for(let i=0;i<=n;i++){
     let u=w*(i/n-.5)
     box(steel,u,(top+b)*.5,0,.017,H,.025)
     if(i===n)break
     // Hinges and stays appear on all the vertical joints.
     for(let t of [.14,.48,.819]){
        if(corner&&t===.48)continue
        let y=mix(b,top,t)
        box(steel,u,y,-.014,.124,.039,.014)
        box(steel,u,y,.013,.119,.038,.015)
        for(let x of [-.043,.043]){
          rod('chased',[u+x,y,-.029],[u+x,y,-.019],.009,7,.011,true)
        }
     }
     panel('plateGlass',u+w/(2*n),.5*(b+top),.008,w/n-.009,H-.017,.47)
     let a=u+w/(2*n)
     box(steel,a,b+.012,.001,w/n,.023,.029)
     box(steel,a,top,.001,w/n,.02,.035)
     if(!corner){
       box('spot',a,top-.016,.064,w/n-.09,.014,.023)
       lamp(a,top-.196,.194,.842,.672,[.786,.903,1.0])
     }
   }
 })
}
function paint(){
 block('whiteBush',-.503,.048,.003,.261,1.527,2.526,'B')
 block('dressing',-.518,.05,.257,.276,1.529,2.525,'B')
 block('untouched',-.132,.322,.203,1.652,1.584,2.496,'B')
 grid('grottoPaint',18,27,(s,t)=>{
   let d=.019*sin(t*9+s*21)*cos(t*19-s*23)+.015*sin(11*s-9*t)
   return [[-.186+d,.248+t*1.363,1.54+.96*s],unit([-1,-.185*sin(12*t),.23*sin(9*s)]),mix(.014,.986,s),mix(.018,.985,t)]
 })
 panels(-.301,1.551,-.301,2.491,1,.273,1.55,true)
 panels(-.31,2.492,.07,2.492,1,.272,1.55,true)
 for(let z of [1.576,2.469])box('silver',-.294,.917,z,.04,1.291,.032)
 box(steel,-.289,1.552,2.027,.045,.04,.972)
 box(steel,-.289,.296,2.027,.052,.044,.972)
 box('spot',-.251,1.479,2.016,.027,.024,.766)
 lamp(-.23,1.221,2.006,.394,.763,[1,.924,.84])
}
import {glassPath} from './grottoFrame.mjs'
export function caveRail(){
 withSeed(653513,()=>{
   paint()
   marker()
   const [a,b,c,d]=glassPath
   panels(...a,...b,3,.003,1.555)
   panels(...b,...c,3,.005,1.89)
   panels(...c,...d,4,.004,2.114)
 })
}
