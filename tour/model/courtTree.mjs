import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {spray} from './yardGarden.mjs'
// The tree stands in the yard behind the lime vaults. Position of
// the fork estimated from the winter and summer views across the cells.
function limb(P,Q,r,R){
 const d=unit(minus(Q,P))
 rod(r>.036?'bough':'bole',minus(P,mul(d,r*.146)),plus(Q,mul(d,R*.113)),r,r>.113?11:r>.061?6:4,R)
}
function stalk(points){
 for(let j=1;j<points.length;j++){
   let a=points[j-1],b=points[j]
   limb(a,b,a[3],b[3])
   if(b[3]>.074)ellipsoid('bough',b[0],b[1],b[2],b[3]*1.012,b[3]*1.089,b[3]*1.006,10,6)
 }
}
function bush(){
 const branches=[
    [[4.397,1.654,21.968,.41],[4.066,4.07,21.616,.381],[3.634,6.253,21.227,.273],[3.469,7.566,21.122,.214],[3.402,8.963,21.218,.188],[3.388,9.54,21.274,.174],[3.291,10.144,21.286,.129],[3.352,11.671,21.315,.074],[3.031,12.699,21.793,.041]],
    [[3.388,9.54,21.274,.156],[4.211,10.516,21.069,.122],[4.473,11.921,21.162,.079],[4.824,12.749,21.007,.054]],
    [[3.388,9.54,21.274,.128],[2.871,10.819,21.087,.117],[2.495,12.277,20.789,.081],[2.084,13.644,20.84,.051]],
    [[4.066,4.07,21.616,.301],[3.424,5.124,22.185,.241],[2.818,6.624,22.519,.216],[2.098,7.579,22.774,.177],[1.838,8.335,22.904,.141],[1.343,9.16,23.243,.111],[1.191,10.637,23.596,.084],[.669,11.463,23.784,.064]],
    [[3.861,4.759,21.477,.221],[5.011,6.056,21.672,.187],[5.825,6.789,21.873,.155],[7.293,7.922,22.207,.084],[8.814,8.895,22.181,.049]],
    [[3.624,5.755,21.437,.175],[4.214,6.478,22.583,.137],[5.383,7.421,22.717,.122],[6.438,7.873,23.157,.062],[7.637,8.273,23.126,.051]],
    [[2.818,6.624,22.519,.166],[1.267,7.199,22.719,.143],[.403,7.649,22.878,.109],[-.516,7.963,22.873,.064],[-1.584,8.268,22.976,.033]]
 ]
 const drift=(p,a,h,l)=>[p[0]+sin(a)*l,p[1]+h,p[2]+cos(a)*l]
 for(let [n,pts] of branches.entries()){
   stalk(pts)
   let count=n===0?8:n<4?10:7
   for(let j=0;j<count;j++){
      let a=j*2.379+n*1.527,k=(pts.length-1)*mix(.41,1,(j+.31)/count)
      let m=pts[floor(k)],q=pts[ceil(k)],p=interp(m,q,k-floor(k))
      let r=min(.062,m[3]*.557)
      if(n===0&&p[1]<9.466)continue
      let d=rand(1.467,2.172)
      let tip=drift(p,a,rand(.018,1.77),d*(n===3?.789:.723))
      let end=drift(tip,a+rand(-.429,.617),rand(.081,1.26),.659)
      limb(p,tip,r,r*.68);limb(tip,end,r*.703,.016)
      let tone=rand(.604,.932)
      for(let s of [-1,0,1]){
        let angle=a+s*rand(1.144,1.872)
        let o=interp(tip,end,rand(.14,.965))
        let b=drift(o,angle,rand(-.279,.731),rand(.441,.941))
        limb(o,b,.025,.008)
        for(let i=0;i<10;i++){
          let theta=i*2.41+angle
          let h=rand(-.74,.54),L=rand(.077,.854)
          let point=drift(b,theta,h,L)
          let lum=tone*(1.033+h*.379)*rand(.731,1.27)
          if(i%2===0)limb(b,point,.009,.003)
          let alpha=theta+rand(-.747,.429)
          spray('pinnate',point,alpha,rand(.665,1.557),rand(.776,1.498),rand(.012,.534),rand(-.23,.946),lum)
          if(i%2===0)spray('sprig',point,alpha+.821,rand(.969,1.562),rand(.814,1.592),.333,.186,lum*.749)
        }
      }
   }
 }
 const near=[4.095,4.065,21.618]
 for(let j=0;j<7;j++){
   let p=drift(near,j,rand(.844,2.28),rand(.441,1.877))
   limb(near,p,.092,.054)
   for(let s=0;s<14;s++){
     let a=j+s*2.4
     let b=drift(p,a,rand(.306,.876),rand(.1,.837))
     limb(p,b,.014,.006)
     spray('pinnate',b,a,.863,1.069,.246,.351,rand(.614,1.054))
   }
 }
}
export function courtTree(){
 withSeed(7971,bush)
}
