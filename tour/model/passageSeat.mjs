import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {low,high,entranceX,entranceZ,exitX,exitZ,exitSlope,exitLevel,stairZ,stairWidth,turnX,turnWidth,footX,lastX,rises,rise,tread,footY,treadX} from './passageFrame.mjs'
import {fabric,smooth,hammerStone} from './courtKit.mjs'

import {mount} from './passageScreens.mjs'
import {shield} from './passageFurnish.mjs'
const pink='angelRose',red='angelRose2',lip='angelRoseWood',G='angelGold',B='angelLeaf',C='angelCedar',D='angelDark',P='angelPearl'
// Raised bosses on the side panel of the bishop's chair. The squared
// outer plates and punched flowers reflect the oblique side photograph.
function boss(x,y,z,k=1,centre=false){
 const q=k*.047
 if(centre)box(G,x,y,z,.073*k,.143*k,.009)
 else{
   let a=[x-q,y,z],b=[x,y-q,z],c=[x+q,y,z],d=[x,y+q,z]
   quad(G,a,b,c,d)
   for(let [p,r] of [[a,b],[b,c],[c,d],[d,a]])rod(B,p,r,.0048*k,6)
 }
 for(let j=0;j<6;j++){
   let a=j*PI/3
   ellipsoid(B,x+.021*k*sin(a),y+.021*k*cos(a),z+.005,.009*k,.009*k,.007*k,6,4)
 }
 ellipsoid(G,x,y,z+.011,.016*k,.016*k,.008*k,9,5)
 ellipsoid(B,x,y,z+.018,.009*k,.009*k,.004*k,8,4)
 if(centre)for(let f of [-1,1]){
    for(let j=-2;j<=2;j++)ellipsoid(B,x+j*.014*k,y+f*(.055+.009*cos(j*.744))*k,z+.005,.008*k,.007*k,.006*k,6,4)
 }
}
function trace(m,P,k,b,d){
 // Ribbon of carved timber along a cubic spline in the chair plane.
 function at(t){
    let a=min(P.length-2,max(0,floor(t))),f=t-a
    let s=P[max(0,a-1)],u=P[a],v=P[a+1],w=P[min(P.length-1,a+2)]
    return u.map((x,j)=>x+.5*f*((v[j]-s[j])+f*((2*s[j]-5*x+4*v[j]-w[j])+f*(3*(x-v[j])+w[j]-s[j]))))
 }
 function rim(s,i,r){
   let t=(P.length-1)*s,v=at(t+.001),u=at(t-.001),dx=v[0]-u[0],dy=v[1]-u[1]
   let p=at(t),l=i*(p[2]||.018)/max(.00000001,hypot(dx,dy))
   return [p[0]+l*dy,p[1]-l*dx,b+r]
 }
 let n=k*(P.length-1)
 for(let sign of [-1,1]){
   fabric(m,n,1,(s,t)=>rim(s,(t-.5)*1.73,sign*d),([x,y])=>[x,y],sign>0)
   fabric(m,n,1,(s,t)=>rim(s,sign,(t*2-1)*d*.787),([x,y,z])=>[x+y,z],sign<0)
   for(let r of [-1,1])fabric(sign===r?lip:m,n,1,(s,t)=>rim(s,sign*mix(.865,1,t),r*d*mix(1,.787,t)),([x,y])=>[x,y],r===sign)
 }
}
function tracery(){
 // Branches run from the lower stile to the corner of the soffit.
 const paths=[
  [[.061,1.405,.014],[.11,1.456,.026],[.11,1.579,.023],[.141,1.716,.022],[.296,1.799,.027],[.358,1.895,.021],[.373,1.969,.018],[.469,2.178,.021],[.571,2.235,.034]],
  [[.113,1.568,.012],[.157,1.647,.02],[.246,1.686,.029],[.316,1.765,.018],[.301,1.86,.022],[.245,1.884,.026],[.219,1.831,.024],[.243,1.827,.018]],
  [[.082,1.824,.028],[.154,1.914,.022],[.209,1.967,.025],[.329,1.939,.022],[.433,2.015,.027],[.459,2.082,.022],[.419,2.154,.018],[.346,2.173,.023],[.256,2.221,.032]],
  [[.054,1.877,.027],[.1,2.025,.022],[.196,2.092,.028],[.306,2.067,.022],[.328,2.01,.019],[.263,2.003,.029],[.263,2.027,.023]],
  [[.078,1.956,.016],[.071,2.082,.031],[.143,2.211,.024],[.252,2.134,.022],[.367,2.208,.026],[.494,2.235,.031]],
  [[.079,1.73,.022],[.121,1.804,.018],[.193,1.781,.019],[.199,1.736,.019],[.156,1.725,.02],[.165,1.744,.017]],
  [[.353,1.915,.022],[.41,1.903,.013],[.472,1.949,.018],[.446,1.983,.022],[.43,1.954,.013]],
  [[.147,1.468,.017],[.181,1.521,.024],[.168,1.58,.016],[.112,1.62,.025],[.073,1.616,.019]],
  [[.481,2.109,.021],[.547,2.133,.019],[.555,2.176,.022],[.523,2.187,.024],[.491,2.173,.014]]]
 for(let [j,p] of paths.entries())trace(j===3||j===7?red:pink,p,5,(j%2)*.002,.019)
 for(let [x,y] of [[.075,1.571],[.13,1.95],[.365,2.157],[.299,1.719],[.147,2.174],[.105,1.377]]){
    ellipsoid(pink,x,y,.006,.022,.024,.027,8,5)
 }
}
function side(){
 // Horizontal position is positive from the high back to the front.
 box(red,.307,.879,0,.575,.89,.063)
 for(let a of [.077,.543]){
   for(let [y,w,d,h,m] of [[.471,.097,.103,.064,red],[.502,.076,.096,.055,pink],[.516,.063,.085,.029,lip],[.916,.064,.088,.8,pink],[1.317,.082,.084,.039,red]]){
     box(m,a,y,0,w,h,d)
   }
   box(G,a,.928,.047,.041,.718,.01)
   for(let j=0;j<16;j++){
     let y=.595+.044*j
     if(j%3)rod(B,[a-.014,y,.056],[a+.014,y,.056],.0041,5)
     else boss(a,y,.053,.35)
   }
 }
 box(pink,.32,1.335,.009,.61,.071,.109)
 rod(pink,[.61,1.34,-.056],[.61,1.34,.067],.049,14,.049,true)
 for(let v of [-1,1]){
   box(G,.305,.893+v*.342,.036,.341,.009,.011)
   box(G,.306+v*.171,.893,.036,.009,.681,.011)
   for(let j of [-1,1])box(B,.306+.161*v,.894+j*.329,.045,.016,.019,.015)
   boss(.302,.897+v*.208,.041,1.191)
   for(let j of [-1,1])boss(.302+.091*j,.897+.128*v,.043,.779)
 }
 boss(.302,.902,.039,1.107,true)
 tracery()
}
function canopy(){
 const y=2.266
 for(let [h,w,d] of [[.007,.727,.672],[.119,.699,.658],[.146,.752,.684]]){
   box(h===.119?red:lip,0,y+h,.287,w,.036,d)
 }
 box(pink,0,y+.071,.287,.719,.097,.657)
 for(let k of [-1,1]){
   group(.361*k,y,.303,PI*.5*k,()=>{
      for(let j=-3;j<4;j++){
        let x=j*.081
        trace(G,[[x-.041,.074,.004],[x-.021,.09,.006],[x,.092,.004],[x+.029,.064,.0054],[x,.047,.0042],[x-.034,.058,.005],[x-.041,.074,.004]],3,.001,.005)
        sphere(B,x,.07,.01,.009,6,4)
      }
   })
 }
 for(let j=-4;j<=4;j++){
   let x=j*.08
   sphere(B,x,y+.071,.615,.012,6,4)
   for(let sign of [-1,1])rod(G,[x,y+.071,.616],[x+sign*.041,y+.094,.618],.006,5)
 }
 box('angelTurquoise',0,y+.004,.291,.625,.047,.564)
 box('angelTurquoise',0,y-.011,.288,.528,.035,.492)
 box(G,0,y-.029,.289,.231,.028,.232)
 box(lip,0,y-.041,.289,.201,.018,.205)
 for(let sign of [-1,1]){
   profile(pink,sign*.332,y-.099,.601,[[0,.006],[.034,.023],[.061,.024],[.084,.013],[.137,.021],[.261,.011],[.29,.016],[.328,.001]],9)
 }
 tube(red,0,y+.128,.258,.341,.319,.146,8,'T',PI/8)
 ring(0,y+.157,.258,.311,8,()=>{
   boss(0,.052,.006,.916)
 })
 for(let i=0;i<11;i++){
    let a=i*PI/16
    rod(B,[.339*sin(a),y+.275,.258+.314*cos(a)],[.338*sin(a),y+.283,.258+.314*cos(a)],.012,6)
 }
 profile('angelNickel',0,y+.269,.258,[[0,.245],[.027,.239],[.087,.192],[.128,.132],[.183,.089],[.238,.067],[.253,.047],[.271,.046],[.285,.087],[.311,.064],[.323,.031],[.459,.017]],25)
 ring(0,y+.297,.258,.223,26,()=>{
   rod('angelNickel',[0,0,0],[0,.076,-.068],.008,5)
 })
 cruciform(G,0,y+.433,.256,.171,.092,.012,true)
}
function seat(){
 let x=1.621,z=1.938
 group(x,0,z,-PI/2+.045,()=>{
    let base=.048
    for(let [w,d,h,j] of [[1.056,1.091,.104,.421],[.889,.912,.14,.387],[.764,.759,.163,.349]]){
      box(red,0,base+h/2-.021,j,w,h+.032,d,'B')
      box(pink,0,base+h-.019,j,w+.014,.047,d+.008)
      base+=h
    }
    box(red,0,1.329,.031,.677,1.883,.082)
    box(pink,0,1.752,.074,.564,.977,.021)
    for(let q of [-1,1]){
       box(lip,q*.303,1.365,.056,.066,1.849,.122)
       box(G,q*.307,1.331,.132,.035,.343,.014)
       box(lip,q*.234,1.783,.097,.022,.866,.017)
       boss(q*.162,1.476,.115,1.21)
    }
    mount('tetraShepherd',0,1.842,.115,.326,.481,.017,D)
    boss(0,1.475,.111,1.192,true)
    for(let y of [.451,.898]){
       box(pink,0,y,.326,.64,.039,.523)
       let d=y===.451?.723:.57
       box('angelSateen',0,y+.041,d*.5+.048,.579,.039,d-.031)
       fabric('angelSateen',41,5,(u,v)=>[(u-.5)*.577,y-.025+.096*v+.006*cos(u*24),d+.023+.013*sin(u*92)-.017*v],([x,y])=>[x,y])
       for(let i=0;i<14;i++)rod('angelPearl',[-.256+.039*i,y-.026,d+.024],[-.244+.039*i,y+.041,d+.024],.002,4)
    }
    for(let sign of [-1,1]){
       group(sign*.301,0,0,-PI*.5,()=>{
         if(sign===-1)side()
         else{
           // Opposite side. The decorated face is on the outside.
           box(pink,.316,.893,0,.554,.878,.069)
           box(lip,.31,1.338,0,.595,.062,.085)
           box(G,.591,.901,0,.014,.858,.036)
           rod(pink,[.61,1.34,-.048],[.61,1.34,.048],.048,12,.048,true)
           tracery()
         }
       })
    }
    canopy()
 })
 // A much lower, draped chair stands adjacent to the high seat.
 group(1.553,0,2.519,-PI*.5+.038,()=>{
    let mat='angelWax'
    box(C,0,.258,.262,.517,.452,.443)
    box(C,0,.51,.052,.497,.893,.083)
    for(let s of [-1,1]){
       fabric(mat,24,8,(u,t)=>[s*(.227+.023*sin(u*24)-.008*t),mix(.014,.489+.47*(1-u)**4,t),.007+.499*u],([x,y,z])=>[-z,y],s>0)
    }
    fabric(mat,31,16,(u,t)=>{
       let x=(u-.5)*.536
       return [x,.947-.22*x*x-.469*t,.093+.443*t**4+.021*cos(u*36)*cos(t*4)]
    },([x,y])=>[x,y],true)
    fabric(mat,31,10,(u,t)=>[(u-.5)*(.546-.016*t),.017+t*.482,.548+.031*cos(27*u)*(.994-.627*t)],([x,y])=>[x,y])
 })
}
export function southWall(){
 group(1.68,0,0,-PI/2,()=>{
    // Two separate canvases with the wall pier and bracket between.
    mount('tetraCourt',2.492,2.228,.096,1.452,1.744,.052,D,[0,0,1,1],'angelGold')
    mount('solomon',5.413,2.211,.109,3.347,1.734,.084,D,[0,0,1,1],'angelGold')
    for(let s of [-1,1]){
     box(C,5.413,2.211+s*.919,.123,3.47,.026,.063)
     box(C,5.413+s*1.729,2.217,.125,.026,1.814,.063)
    }
 })
 seat()
 lamp(.791,2.123,2.77,.853,.842,[1,.899,.781])
 lamp(.442,2.154,5.514,1.513,.881,[1,.947,.864])
}
