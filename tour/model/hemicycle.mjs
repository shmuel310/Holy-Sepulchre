import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing} from './geom.mjs'
import {apseX,apseZ,wallR as R,supports} from './ambulatoryFrame.mjs'
import {votive} from './fixtures.mjs'
import {carving} from './crossSupports.mjs'
const top=8.891,lo=2.543,spring=6.37
const elevations=[[1.317,4.12],[1.482,4.457],[1.661,4.818],[1.841,5.143],[2.025,5.466]]
const ray=(a,r)=>[sin(a)*r,cos(a)*r]
function stages(){
 block('floor',34.442-apseX,.081,-.384,1.314,-5.266,5.266,'B')
 disk('floor',0,1.316,0,6.21,72,true,0,0,PI,.404)
 for(let j=1;j<elevations.length;j++){
   let [y,r]=elevations[j],[y0,r0]=elevations[j-1]
   disk('ivory',0,y,0,R-.12,78,true,r0,0,PI)
   tube('crema',0,y0,0,r0,r0,y-y0,78,'',0,PI,true)
   tube('honey',0,y-.052,0,r0-.016,r0-.016,.048,78,'',0,PI,true)
   cutRing(0,y0,0,y-y0,r0,R,44,0,PI)
 }
 cutRing(0,-.231,0,1.547,0,R,66,0,PI)
 cutRing(0,2.02,0,lo-2.02,5.826,R,69,0,PI)
 tube('shellstone',0,2.02,0,5.847,5.847,lo-2.02,76,'',0,PI,true)
 disk('fossil',0,lo,0,R,76,true,5.833,0,PI)
 // Bedding and capping stone, as seen looking back from the stairs.
 profile('rubblebed',0,0,0,[
    [-.163,R+.223],[.137,R+.223],[.182,R+.196],[.184,R+.124],
    [.313,R+.113],[.366,R],[lo-.249,R],[lo-.238,R+.077],
    [lo-.167,R+.084],[lo-.129,R+.131],[lo-.018,R+.13],[lo,R+.05],[lo,R-.109]
 ],84,0,PI)
 tube('basilica',0,top-.206,0,4.436,4.436,.176,75,'',0,PI,true)
 disk('fossil',0,top-.209,0,R+.05,75,false,4.357,0,PI)
 cutRing(0,top-.204,0,.193,4.391,6.595,61,0,PI)
 profile('fossil',0,0,0,[[8.423,4.676],[8.446,4.362],[8.514,4.359],[8.594,4.303],[8.645,4.304],[8.668,4.41],[8.729,4.437]],65,0,PI,true)
}
function pier([a,d,w,thick],i){
 group(...[sin(a*rad)*d,0,cos(a*rad)*d],a*rad,()=>{
   block('rubblebed',-w/2,w/2,.006,top,-thick/2,thick/2,'TB')
   // Wide cap with an asymmetric taper. Section III.
   for(let [y,h,v,m] of [[.052,.162,.117,'basilica'],[.213,.65,.08,'dressed'],[.858,.058,.11,'aspen'],[.914,.108,.064,'fossil'],[spring-.586,.101,.024,'basilica'],[spring-.463,.159,.091,'aspen'],[spring-.312,.161,.123,'dressed'],[spring-.153,.183,.162,'basilica']]){
      box(m,0,y+h*.5,0,w+2*v,h,thick+v*2)
   }
   // Adjacent engaged shaft, from the sanctuary side.
   const h=1.833
   cyl('basilica',0,h,-thick*.481,.266,spring-h-.664,18,'')
   carving(0,-.48*thick,.259,spring-.663,.681,true)
   // Lamp over the dark screen, high enough to clear the ambulatory.
   if(i===0||i===2)votive(-w*.5,3.608,thick*.5+.438,4.866,.119,'garnet','chased',1)
 })
}

function railingBay(a,b,index){
 const center=(a+b)/2,angle=(b-a)/2,w=2*angle*R
 const open=a===0||b===PI
 group(0,0,0,center,()=>{
   // The flat ends of the last bays tuck in behind the square returns.
   const r=open?1.078:1.022
   const q=.312,d=R-4.415
   archWall('rubblebed',0,spring-.156,R-d/2-.136,w+.312,top-spring+.158,d+.087,r,.157,q,24,'BT')
   for(let j of [R-.106,4.524]){
      archBand('dressed',0,spring,j,r-.036,.224,.148,q,24)
      mould('aspen',0,spring,j===R-.106?j+.096:j-.09,r+.162,q,.041,25)
   }
   const dz=R-.362
   // A timber grille above the low wall. Narrow turned balusters face
   // the head of the descent. A shadowed lining indicates the separation.
   for(let [m,y,h,f] of [['walnut',2.52,.225,.339],['wood',2.773,.086,.404],['cedar',2.859,.028,.421],['walnut',4.057,.122,.38],['wood',4.167,.075,.434],['walnut',4.231,.228,.292],['wood',4.454,.084,.452]]){
      block(m,-r-.113,r+.113,y,y+h,dz-f*.5,dz+f*.5)
   }
   panel('drapery',0,3.666,dz-.218,2*r+.267,2.163)
   for(let j=0;j<11;j++){
      let x=.19*(j-5)
      profile(j===0||j===10?'walnut':'wood',x,2.824,dz+.022,[[0,.076],[.127,.075],[.176,.051],[.242,.081],[.489,.062],[.617,.039],[.743,.048],[.828,.076],[.973,.046],[1.13,.047],[1.146,.078],[1.29,.079]],9)
   }
   for(let f of [-1,1]){
      let x=f*1.061
      box('walnut',x,3.68,dz+.052,.147,2.224,.223)
      sphere('gold',x,4.818,dz+.045,.092,10,5)
   }
   // Fine bronze bars and a half-round fan above the timber.
   for(let j=-6;j<=6;j++){
     let u=j*.154
     rod('ferric',[u,4.48,dz],[u,spring,dz],.014,6)
   }
   for(let y of [5.14,6.299])rod('bronzeshade',[-r,y,dz],[r,y,dz],.024,5)
   for(let j=1;j<=9;j++){
      let [x,y]=arc(r,q,j/10)
      rod('ferric',[0,spring-.081,dz],[x,spring+y+.043,dz],.013,5)
   }
   // Deep return of the soffit.
   for(let j=0;j<2;j++){
    let h=j?8.451:7.961,rr=j?4.371:4.443
    block(j?'basilica':'dressed',-w*.47,w*.47,h,j?8.69:8.463,rr-.185,rr+.296)
   }
 })
}
export function hemicycle(){
 group(apseX,0,apseZ,0,()=>{
   stages()
   supports.forEach(pier)
   let station=[0,...supports.map(q=>q[0]*rad),PI]
   station.slice(0,-1).forEach((a,i)=>railingBay(a,station[i+1],i))
   for(let f of [-1,1]){
     let s=(f>0?0:PI)
     group(0,0,0,s,()=>{
       block('rubblebed',f>0?-4.235:-.373,f>0?.374:4.211,-.23,1.362,4.418,7.268)
       block('dressed',-.439,.388,.067,8.951,4.384,6.537)
     })
   }
 })
}

