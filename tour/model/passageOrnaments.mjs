import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {low,high,entranceX,entranceZ,exitX,exitZ,exitSlope,exitLevel,stairZ,stairWidth,turnX,turnWidth,footX,lastX,rises,rise,tread,footY,treadX} from './passageFrame.mjs'
import {fabric,smooth,hammerStone} from './courtKit.mjs'

import {mount} from './passageScreens.mjs'
import {shield,bench,crossStand,rail} from './passageFurnish.mjs'
const C='angelCedar',D='angelDark',G='angelGold',B='angelLeaf',I='iron',S='angelNickel',A='angelBronze',P='angelPlaster',W='angelWorn',R='angelRuby',K='angelRib'
export function exteriorGate(){
 // The recess in the south court is only one door leaf deep. The
 // carved door is modelled open on the south reveal.
 group(entranceX+.041,.111,entranceZ+.441,PI-.034,()=>{
   let w=.906,h=1.805
   box(D,-w*.5,h*.5,0,w,h,.064,'F')
   panel('mikaelGate',-w*.5,h*.5,.034,w,h,.114)
   for(let f of [.082,w-.051])box(C,-f,h*.5,.039,.021,h-.054,.014)
   for(let y of [.087,.383,h-.029])box(C,-w*.5,y,.045,w-.119,.022,.018)
   let x=-.273,y=1.014
   box('angelTin',x,y,.047,.069,.101,.026)
   rod(I,[x,y,.043],[x,y,.133],.019,10)
   sphere('angelTin',x,y,.134,.036)
   for(let j=0;j<16;j++){
     let P=i=>[x+.051*cos(tau*i/16),y-.049+.056*sin(tau*i/16),.12]
     rod('angelTin',P(j),P(j+1),.006,6)
   }
   for(let h of [.151,.905,1.673])cyl(I,-.032,h,.041,.024,.108,8)
 })
 group(entranceX+.005,.108,entranceZ,-PI/2,()=>{
    for(let sign of [-1,1]){
       box(C,sign*.472,.945,-.083,.052,1.85,.12)
    }
    box(D,0,1.849,-.104,1.018,.072,.188)
    // Strings of small metal hinges and stops catch the light.
    for(let s of [-1,1]){
      for(let i=0;i<3;i++)box(I,.46*s,.171+i*.688,-.03,.024,.044,.032)
    }
 })
}
export function turnOrnament(){
 let x=41.538,y=4.918,z=stairZ-stairWidth/2
 // The photograph shows a recessed, hand-polished cross with a small
 // border. Only the visible face is measured. The relief is estimated.
 group(x,y,z+.004,0,()=>{
   function height(x,y){
    let R=hypot(x,y),d=smooth(R,.154,.179)
    let xw=.017+.017*smooth(abs(y),.091,.133),yw=.019+.013*smooth(abs(x),.082,.136)
    let mark=1-smooth(min(abs(x)/xw,abs(y)/yw),.416,1.231)
    let t=R-.175
    return .012+.039*d+.036*mark*(1-d)+.006*sin(54*x+7*y)*cos(71*y+3*x)+.006*Math.exp(-t*t/.00045)
   }
   fabric('angelRoundel',57,61,(u,t)=>{
     let x=.455*(u-.5),y=.439*(t-.5)
     return [x,y,height(x,y)]
   },(p,u,t)=>[u,t])
   for(let s of [-1,1]){
     box('angelWear',s*.239,0,.017,.034,.449,.081)
     box('angelWear',0,s*.225,.016,.507,.026,.08)
   }
   // Smooth rubbed plaster around the darker little incision.
   for(let i=0;i<4;i++){
      let t=i*PI/2
      fabric(K,17,8,(u,v)=>{
        let a=.225+.135*v,b=(u-.5)*2*a
        let x=a*cos(t)-b*sin(t),y=a*sin(t)+b*cos(t)
        return [x,y,.048-.044*v+.009*cos(17*x+11*y)]
      },([x,y])=>[x,y],true)
   }
 })
 group(turnX+turnWidth*.5-.031,high.level,stairZ,-PI/2,()=>{
   // Glazed devotional case under its small sky-blue half vault.
   let m='angelTurquoise',U=.656
   box(D,0,1.296,.015,U,1.122,.126)
   box(m,0,.831,.151,.734,.061,.382)
   for(let f of [-1,1]){
     box(C,.341*f,1.427,.149,.049,1.228,.326)
     box(A,.309*f,1.402,.303,.03,1.106,.023)
     box(G,.308*f,1.408,.094,.023,1.065,.017)
     box(I,.357*f,1.416,.326,.024,1.119,.042)
   }
   mount('angelTurn',0,1.303,.119,.545,.694,.025,A)
   barrel('angelTurquoise',0,1.67,.186,.31,.272,24,.276)
   grid('angelDove',33,9,(s,t)=>{
     let x=cos(PI*s),v=t*sin(PI*s)
     return [[x*.299,1.682+.268*v,.119],[0,0,1],.5+.496*x,v]
   },true)
   mould(A,0,1.681,.134,.298,-.092,.012)
   archBand(I,0,1.657,.334,.335,.029,.038,-.026,24,0,1,'K')
   box('angelTin',0,1.902,.329,.476,.037,.038)
   box('angelBulb',0,1.879,.332,.428,.014,.039)
   for(let y of [.911,1.547])box(I,0,y,.357,.722,.023,.019)
   for(let sign of [-1,1])rod(I,[0,1.476,.227],[sign*.274,1.858,.244],.002,4)
   profile(G,0,1.279,.242,[[0,.018],[.041,.029],[.052,.036],[.116,.021],[.153,.039],[.185,.038]],10)
   ellipsoid('glassRuby',0,1.477,.249,.033,.029,.035,12,7)
   lamp(.037,1.823,.35,.343,.346,[.852,.937,1],.114)
   halo(0,1.485,.272,.038,[1,.447,.187],.897)
   for(let i=0;i<4;i++){
     let x=-.238+i*.026,y=.956+.041*sin(i)
     rod('angelRail',[x-.011,.863,.278],[x,y,.239],.004,5)
     sphere(R,x,y,.241,.025,7,4)
   }
 })
 lamp(41.691,5.158,23.79,.302,.362,[1,.919,.802])
}
export function vestibule(){
 let x=exitX,z=exitZ,l=exitLevel
 group(x,l,z,PI-Math.atan(exitSlope),()=>{
    // A multilingual warning above the very low stone opening.
    box(C,-.026,1.687,.138,.425,.378,.032)
    panel('angelSign',-.026,1.691,.156,.414,.371,.089)
    rod(I,[-.029,1.793,.161],[-.026,2.061,.179],.004,5)
    for(let f of [1.553,1.825])sphere('rust',-.026,f,.162,.009,7)
    box('dressing',0,1.473,.096,.981,.077,.136)
    box(K,0,1.916,.054,1.168,.087,.174)
 })
 // Seen from the roof, the cabinet and open leaf are on the left.
 group(56.836,high.level,17.882,-PI/2,()=>{
   box(C,0,.533,.061,.793,1.074,.157)
   for(let q of [-1,1]){
     box('angelSateen',q*.217,.546,.162,.362,.954,.067)
     box('angelWear',q*.397,.564,.146,.05,1.035,.113)
   }
   box(D,0,1.098,.094,.756,.046,.191)
   for(let h of [.1,.617,1.039])box('angelWorn',0,h,.159,.744,.038,.041)
   box(C,0,.536,.194,.026,.984,.041)
   for(let u of [-1,1])box('angelNickel',u*.037,.638,.218,.014,.071,.02)
   box(C,.039,.863,.203,.768,1.697,.039)
   panel('mikaelGate',.038,.878,.225,.742,1.601,.172)
 })
 group(56.091,high.level,18.419,PI,()=>{
   let X=.018
   box(C,X,.337,.133,.544,.582,.23)
   fabric(R,30,7,(u,t)=>[X+(u-.5)*.567,.042+.593*t+.035*cos(u*7),.26+.016*sin(23*u+5*t)],([x,y])=>[x,y])
   mount('angelExit',X,1.004,.196,.461,.562,.041,C)
   box('angelLinen',X,1.314,.208,.536,.097,.186)
   box(C,X,1.31,.307,.086,.088,.013)
   shield(X,1.321,.318,.032,G)
   fabric('angelGarnet',27,9,(u,t)=>[-.431+(u-.5)*.31,.656+t*.563,.045+.014*sin(41*u)],([x,y])=>[x,y])
   for(let j=0;j<11;j++){
     let Y=.788+j*.054
     let x=X+.274+.018*cos(j)
     rod('angelFelt',[x,Y,.212],[x+.031,Y+.056,.223],.008,5)
     if(j%2===0)sphere(R,x,Y,.224,.023,9,4)
   }
 })
}
function wax(x,y,z,k=1){
 cyl('angelWax',x,y,z,.0061*k,.149*k,7)
 rod('angelChain',[x,y+.147*k,z],[x,y+.161*k,z],.0013*k,4)
 ellipsoid('angelLamp',x,y+.168*k,z,.0053*k,.018*k,.0053*k,6,5)
 halo(x,y+.168*k,z,.062*k,[1,.499,.192],.544)
}
function tray(x,z,r,h,base=A){
 let y=.024
 profile(base,x,y,z,[[0,.165],[.022,.165],[.043,.097],[.064,.076],[.082,.081],[.107,.052],[.166,.029],[h-.405,.028],[h-.271,.022],[h-.208,.041],[h-.177,.019],[h-.151,.043],[h-.137,.036],[h-.092,.052],[h-.042,r*.993],[h,r],[h+.008,r-.012],[h-.038,r-.022]],22)
 for(let j=0;j<5;j++)ellipsoid(base,x,mix(.193,h-.28,j/4),z,.046,.064,.046,10,7)
 disk('angelWax',x,y+h-.026,z,r-.011,24)
 for(let i=0;i<7;i++){
   let a=tau*rand(),R=rand(.024,r-.05)
   wax(x+R*cos(a),y+h-.032,z+R*sin(a),rand(.53,1.53))
 }
 lamp(x,y+h+.134,z,.144,r*.646,[1,.493,.229],.146)
}
export function ornaments(upper){
 if(!upper){
    // The copper stand on the south return and the cross on the wall.
    tray(1.645,1.059,.183,1.122)
    group(2.589,0,3.279,-PI*.5,()=>{
      box(C,0,1.874,.046,.089,1.156,.061)
      box(K,0,2.058,.066,.834,.079,.056)
      shield(0,2.054,.113,.136,G)
      bench(0,.286,1.119)
    })
    group(2.553,0,4.937,-PI/2,()=>{
      bench(0,.316,1.726,true)
    })
    // Narrow shelf set high on the whitewashed return.
    group(-2.645,0,.069,PI/2,()=>{
       box('angelOld',-.436,1.876,-.018,.726,3.668,.128)
    })
    group(.123,0,6.161,PI,()=>{
       bench(.826,.254,1.461,true)
       box(C,1.35,1.201,.031,.051,.447,.032)
       box(C,1.35,1.274,.036,.324,.052,.029)
    })
 }else{
    // A transversal screen between the visitors' lane and the choir.
    rail(-1.574,1.681,7.067,1.123,1)
    tray(.149,7.464,.281,1.031)
    bench(-.275,9.884,2.167,true)
    // Leave a clear approach from the head of the stair.
    for(let z of [11.795,13.727])group(-2.631,0,z,PI/2,()=>bench(0,.265,1.622,true))
    group(-.251,0,14.526,PI,()=>{
       box(D,0,1.521,.026,.061,.702,.036)
       box(C,0,1.58,.037,.532,.046,.047)
       box(C,0,.456,.206,2.544,.112,.401)
       for(let x of [-1,0,1])box(D,x,.223,.197,.071,.446,.287)
    })
    group(-1.869,0,.142,0,()=>{
       box(C,0,2.416,.011,.272,.388,.067)
       box(S,0,2.467,.056,.194,.201,.028)
       box(P,0,2.467,.073,.166,.175,.014)
       for(let i=0;i<12;i++){
         let a=tau*i/12
         sphere(D,.071*sin(a),2.467+.071*cos(a),.083,.004,4,3)
       }
       rod('angelTin',[0,2.47,.082],[.047,2.513,.082],.004,5)
       rod('angelTin',[0,2.467,.082],[-.042,2.49,.082],.005,5)
    })
 }
}
