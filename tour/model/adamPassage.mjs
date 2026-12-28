import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

// Passage under the Calvary stairs. The doorway axis is north of
// the centre of the altar. The bench profile is taken from the return view.
const C=-.746
function passage(){
 const a=-10.484,b=-6.358,r=1.45,spring=1.663
 for(let f of [-1,1]){
   const z=C+f*r
   if(f===1)box('adamGrey',(a+b)*.5,2.073,z+f*.228,b-a,4.181,.436,'BK')
   else{
     block('adamGrey',a,b,-.014,2.182,z-.446,z-.01,'BK')
     block('adamGrey',-9.488,b,2.169,4.175,z-.446,z-.01,'BK')
   }
   group((a+b)*.5,0,z,f===1?PI:0,()=>{
     for(let i=0;i<5;i++){
       let h=(spring-.023)/5,x=-(b-a)/2
       for(let j=0;x<(b-a)*.5-.0001;j++){
         const w=min((b-a)*.5-x,j===0&&i%2?.467:rand(.637,.955))
         if(w>.008)uv(rand(),rand(),()=>tint(rand(.873,1.086),()=>box('adamGrey',x+w/2,(i+.5)*h,-.016,w-.0013,h-.0014,.043+rand(.002,.023),'K')))
         x+=w
       }
     }
     let length=3.743
     box('adamCornice',.114*f,.192,.243,length,.403,.464,'BK')
     for(let j=0;j<5;j++){
       tint(rand(.814,1.019),()=>box('adamFour',.114*f+(j-2)*length/5,.434,.255,length/5-.002,.083,.518,'K'))
     }
     box('adamCornice',.114*f,.38,.48,length,.031,.039,'K')
   })
 }
 group((a+b)/2,spring,C,-PI/2,()=>{
    barrel('adamFacing',0,0,0,r+.016,b-a,42,r+.017)
    for(let i=0;i<14;i++){
      let x=(a-b)*.5
      for(let j=0;x<(b-a)*.5-.0001;j++){
        let w=min((b-a)/2-x,i%2&&j==0?.263:rand(.57,.883))
        if(w>.006)tint(rand(.808,1.05),()=>archBand('adamGrey',0,0,x+w/2,r+rand(.0,.009),.103,w-.004,0,4,(i+.004)/14,(i+.996)/14,'TKF'))
        x+=w
      }
    }
    archBand('adamCornice',0,0,-.995,r-.041,.091,.231,0,36)
    archBand('adamGrey',0,0,1.319,r-.04,.097,.298,0,36)
 })
 // Wall and inscription separating the two bays.
 group(-6.692,0,C,PI/2,()=>{
    archWall('adamGrey',0,0,0,3.488,4.196,.217,r,spring,0,32,'B')
    archBand('adamFacing',0,spring,.157,r-.018,.204,.151,0,36)
    for(let f of [-1,1]){
      box('adamGrey',1.476*f,spring/2,.159,.107,spring,.179,'BK')
      cyl('adamGrey',f*1.606,.018,.223,.104,1.541,16)
      profile('adamCornice',f*1.606,.013,.223,[[0,.149],[.061,.149],[.071,.134],[.103,.118],[.152,.119],[.174,.104],[1.465,.104],[1.56,.123],[1.61,.161]],16)
    }
    box('adamFacing',0,3.52,.078,1.231,.511,.275)
    let uv0=[[650,466],[818,416],[818,542],[650,611]]
    grid('adamBenchWall',12,7,(u,v)=>{
       let [X0,Y0]=interp(uv0[3],uv0[2],u),[X1,Y1]=interp(uv0[0],uv0[1],u)
       return [[1.03*(u-.5),3.554+(v-.5)*.496,.224],[0,0,1],mix(X0,X1,v)/1280,1-mix(Y0,Y1,v)/1916]
    })
 })
 block('adamFacing',-7.117,-6.456,-.009,4.23,.705,2.517,'B')
 block('adamGrey',-7.293,-6.374,-.01,4.215,-2.644,-2.183,'B')
 lamp(-8.991,2.094,C,1.74,.989,[1,.875,.758])
 lamp(-6.353,2.016,C,1.489,1.04,[.992,.925,.858])
}
function front(){
 group(-10.711,0,-.878,-PI/2,()=>{
   let r=.481,h=1.663
   // The landing flight passes above the opening. Keep its soffit clear.
   archWall('adamFacing',0,0,-.068,3.291,2.443,1.273,r,h,0,28,'B')
   block('adamFacing',-1.645,1.645,2.392,4.213,.294,.572)
   block('adamGrey',-.831,.832,2.403,3.492,-.701,.321)
   for(let f of [-1,1]){

     box('walnut',f*(r+.037),h/2,-.729,.09,h,.124,'BK')
     group(.473*f,0,-.729,-f*PI/2,()=>{
       let a=.246*f
       box('sacristy',a,.801,0,.47,1.605,.074)
       for(let y of [.457,1.192]){
         box('carvedGate',a,y,.041,.354,.667,.043,'K')
         for(let side of [-1,1]){
           box('walnut',a+side*.168,y,.054,.017,.689,.024,'K')
           box('walnut',a,y+side*.324,.051,.351,.028,.024,'K')
         }
       }
       rod('karat',[a+.167*f,.859,.061],[a+.167*f,.859,.117],.022,10,.026,true)
     })
   }
   archBand('sacristy',0,h,-.72,r-.005,.074,.093,0,23)
   archWall('walnut',0,h,-.735,1.016,1.79,.084,r,.0,0,20)
   for(let z of [-.784]){
     let inside=z<0
     
     grid(inside?'milkglass':'glass',28,2,(u,v)=>{
       let t=tau*u
       return [[.197*cos(t)*v,2.851+.317*sin(t)*v,z],[0,0,inside?-1:1],u,v]
     },!inside)
     let path=Array.from({length:29},(_,i)=>[.197*cos(i*tau/28),2.851+.317*sin(i*tau/28),z])
     coil(inside?'walnut':'bronze',path,.019)
     let Z=z+(inside?-.012:.012)
     box('iron',0,2.851,Z,.026,.636,.025)
     box('iron',0,2.851,Z,.388,.021,.024)
     if(!inside)for(let f of [-1,1]){
        box('iron',.098*f,2.851,Z,.011,.553,.015)
        box('iron',0,2.851+.154*f,Z,.354,.013,.019)
     }
   }
   lamp(0,1.769,-1.09,.49,.728,[.882,.947,1])
 })
}
export function adamPassage(){passage();front()}
