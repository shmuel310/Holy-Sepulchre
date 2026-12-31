import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {low,high,entranceX,entranceZ,exitX,exitZ,exitSlope,exitLevel,stairZ,stairWidth,turnX,turnWidth,footX,lastX,rises,rise,tread,footY,treadX} from './passageFrame.mjs'
import {fabric,smooth,hammerStone} from './courtKit.mjs'

// Front elevations. The centre line of each door, rather than the
// centre of the whole room, is the origin of the local mesh.
// The proportions are measured in photographs. The height transfer
// from the plan, and the depths of the altar recesses, are approximate.
const C='angelCedar',D='angelDark',A='angelGesso',B='angelLeaf',S='angelNickel',W='angelEdge',L='angelLinen',K='angelRelief',F='angelFelt'
function fillet(x,y,z,a,w,d,m=C){
 box(m,x,y,z,a,w,d,'K',.371)
}
// A bronze or gilt image frame with a stepped inner lip. Measurements
// use the visible extent of the painting, excluding the frame.
export function mount(m,x,y,z,w,h,k=.036,wood=A,rect=[0,0,1,1],rim=B){
 const d=k*.782
 box(D,x,y,z-d*.87,w+2*k,h+k*2,d*1.511,'F')
 panel(m,x,y,z,w+.005,h+.005,.174,rect)
 for(let sign of [-1,1]){
   for(let [r,b,c,H] of [[.63,.71,wood,.42],[.85,.16,rim,.542],[.253,.17,rim,.632],[.095,.127,wood,.493]]){
     let X=x+sign*(w*.5+r*k),Y=y+sign*(h*.5+r*k)
     fillet(X,y,z+d*H*.524,k*b,h+2*k*(r+.5*b),d*1.346*H+.011,c)
     fillet(x,Y,z+d*H*.515,w+2*k*(r-.5*b),k*b,d*1.332*H+.011,c)
   }
 }
}
function pearl(x,y,z,r,m,seed=0){
 let C=[x,y,z+r*.271]
 const p=i=>[x+r*sin(i*PI/2+seed),y+r*cos(i*PI/2+seed),z]
 for(let i=0;i<4;i++)tri(m,p(i+1),p(i),C)
}
function architrave(upper){
 let r=upper?.332:.347,s=upper?1.394:1.425,H=upper?1.882:1.885,R=r+.083,q=-.076
 // Clear opening in the screen. The spandrels above it take over
 // from a flat inlay panel. Small silver leaf plaques follow the arch.
 archWall(C,0,-.012,.044,R*2,H+.012,.15,r,s+.012,q,34,'BT')
 archBand(upper?S:K,0,s,.132,r,.042,.038,q,36,0,1,'KLR')
 mould(upper?'angelPearl':W,0,s,.155,r+.008,q,.007,32,6)
 for(let j=0;j<=24;j++){
    let p=archPt(0,s,.154,r+.025,q,(j+.32)/25)
    pearl(...p,.013,upper?'angelJewel':'angelEdge',j*.178)
 }
 for(let sign of [-1,1]){
    fillet(sign*(r+.022),s-.089,.13,.036,.178,.03,upper?S:K)
    for(let i=0;i<4;i++)pearl(sign*(r+.023),s-.032-.04*i,.146,.011,upper?'angelPearl':W)
    box(upper?S:K,sign*(r+.022),s-.172,.129,.056,.038,.061)
    for(let [X,w,d,m] of [[R+.008,.032,.033,D],[R+.037,.032,.064,C],[R+.066,.014,.047,K]]){
     box(m,X*sign,1.062,.099,w,2.113,d)
    }
    box(C,(R+.035)*sign,.063,.118,.137,.105,.101)
    box(D,(r+.025)*sign,1.031,.174,.026,.063,.069)
    ellipsoid('iron',(r+.025)*sign,1.04,.209,.018,.021,.009,7,4)
 }
 for(let a of [[H+.017,.039,.057,K],[H+.041,.016,.059,D],[2.074,.026,.045,C],[2.096,.014,.049,D]]){
   let [y,h,d,m]=a
   fillet(0,y,.132,R*2+.063,h,d,m)
 }
 for(let x of [-R+.055,R-.055])fillet(x,H+.123,.139,.08,.126,.046,upper?S:K)
 if(upper)mount('tetraTomb',0,2.06,.186,.401,.249,.029,A)
 else{
   fillet(0,1.997,.13,.487,.121,.028,'angelLeaf')
   for(let sign of [-1,1])fillet(sign*.26,2.001,.137,.043,.148,.028,K)
 }
}
function doorLeaf(x,right){
 let w=.789,h=1.919
 group(x,0,.051,right?-.022:.034,()=>{
   box(C,0,h*.5,.006,w,h,.051,'F')
   panel('mikaelInlay',0,h*.431,.033,w-.053,h*.798,.178,[-.389,.107,.348,1.64])
   for(let sign of [-1,1]){
     for(let [a,b,m] of [[w*.5,.029,K],[w*.5+.032,.054,C],[w*.5-.053,.069,C]]){
       box(m,sign*a,h*.5,.043,b,h,.042)
     }
     for(let y of [.107,h-.13,h-.416]){
       fillet(0,y,.045,w,.102,.062,C)
       fillet(0,y+.052,.071,w,.018,.024,D)
     }
     let X=sign*.147
     fillet(X,1.618,.051,.273,.2,.041,C)
     fillet(X,1.616,.071,.209,.116,.016,D)
     for(let k=0;k<4;k++)for(let j=0;j<5;j++){
       pearl(X+(j-2)*.039,1.617+(k-1.5)*.027,.082,.016,j+k===4?'angelPearl':B)
     }
   }
   fillet(0,1.944,.043,w+.168,.098,.101,C)
   fillet(0,1.987,.078,w+.192,.021,.056,K)
   let q=right?-.279:.279
   fillet(q,1.101,.089,.054,.104,.022,D)
   sphere('iron',q,1.126,.119,.018,9)
   rod(S,[q-.013,1.121,.118],[q+.064,1.121,.121],.008,8)
 })
}
function mainRow(){
 // A small colonnade separates thirteen gilded panels. The frieze is
 // 5.2 m wide here, scaled from the plan. Rects address the two rows
 // of the packed photograph with replicated borders between images.
 let base=2.851,step=.4
 box(C,0,3.147,-.025,5.277,.64,.202)
 for(let [y,d,h,m] of [[-.041,.093,.051,C],[-.017,.154,.018,A],[.004,.181,.022,W],[.025,.159,.026,B],[.048,.118,.016,'angelGarnet'],[.063,.17,.016,B],[.106,.117,.053,A],[.545,.106,.038,A],[.566,.131,.019,B],[.589,.152,.036,A],[.615,.177,.017,B]]){
   box(m,0,base+y,.068,5.296+(d-.12)*1.116,h,d)
 }
 for(let i=0;i<13;i++){
   let x=(i-6)*step,u=i%7*170,v=floor(i/7)*200
   let rect=[(u+5)/1190,1-(v+195)/400,(u+165)/1190,1-(v+5)/400]
   mount('mikaelRow',x,base+.322,.117,.313,.366,.023,A,rect)
 }
 for(let i=-6.5;i<7;i++){
   let x=i*step
   box(A,x,base+.141,.113,.067,.046,.086)
   profile(B,x,base+.155,.144,[[0,.031],[.011,.031],[.02,.021],[.043,.019],[.32,.014],[.327,.017],[.339,.02],[.353,.029],[.37,.032]],8)
   box(A,x,base+.528,.127,.065,.037,.083)
 }
 for(let x of [-2.242,-.917,1.049,2.367]){
   rod('iron',[x,3.441,.021],[x,3.638,-.025],.011)
   rod('iron',[x,3.4,.122],[x,3.584,-.026],.009)
 }
}
function timepiece(x,y,z,r){
 // Radial UV coordinates are referenced to the small enamel dial.
 let rim=(a,k)=>[x+r*sin(a)*k,y+r*cos(a)*k,z+.037]
 grid('mikaelHour',48,4,(s,t)=>{
    let P=rim(tau*s,1-.999*t)
    return [P,[0,0,1],.5+(P[0]-x)/r*.483,.5+(P[1]-y)/r*.483]
 },true)
 grid(S,48,8,(s,t)=>{
   let a=tau*s,b=t*PI*1.184-.413
   return [[x+(r+.008+.011*cos(b))*sin(a),y+(r+.008+.011*cos(b))*cos(a),z+.026+.012*sin(b)],[cos(b)*sin(a),cos(b)*cos(a),sin(b)],s*tau*r,t*.04]
 })
 box(D,x,y,z-.013,r*.892,r*1.116,.091)
}
function redCurtain(){
 const y0=.023,y1=2.461
 for(let sign of [-1,1]){
   let x=sign*.698
   for(let i=0;i<7;i++){
     let X=x+(i-3)*.049
     rod('angelGarnet',[X,y1-.046,.22],[X,y1+.026,.236],.011,6)
   }
   function at(s,t){
      const a=tau*(s*5.92+.016*sin(t*7+s*3)),f=.856+.189*(1-t)+.042*sin(8*t)
      let y=mix(y0+.012*sin(13*s),y1+.015*sin(s*41),t)
      let X=x+(s-.5)*.369*f+sign*.009*sin(t*8+.14)
      let z=.243+.032*cos(a)+.022*cos(PI+2*a)+.013*sin(s*43+t*7)
      return [X,y,z]
   }
   fabric('angelRuby',101,19,at,([x,y,z],s,t)=>[.55*s,y])
   for(let side of [0,1])fabric('angelGarnet',4,36,(s,t)=>{
     let [x,y,z]=at(side+(side?-s:s)*.048,t)
     return [x,y,z+.005]
   },([x,y])=>[x,y],!!side)
   fabric('angelGarnet',87,3,(s,t)=>{
     let [x,y,z]=at(s,t*.044)
     return [x,y,z+.006]
   },([x,y])=>[x,y])
 }
 rod(K,[-1.009,2.413,.211],[1.009,2.413,.211],.021,10)
 for(let x of [-1.012,1.012]){
   sphere(W,x,2.413,.211,.033,10,6)
   rod(D,[x,2.413,.066],[x,2.413,.208],.012)
 }
}
function upperTriptych(){
 const base=2.251
 for(let [u,h,d,m] of [[-.042,.065,.157,A],[-.007,.013,.188,B],[.023,.051,.195,A],[.064,.036,.228,B],[.108,.044,.256,A],[.139,.018,.27,B],[.167,.039,.261,A]]){
  box(m,-.086,base+u,.073,3.161+.23*(d-.175),h,d,'K')
 }
 for(let i=-39;i<=39;i++){
    const x=-.086+i*.0398
    pearl(x,base+.074,.197,.018,B,PI/4)
    if(i%3===0)pearl(x,base+.007,.17,.023,D)
 }
 // The large Crucifixion sits just behind the two side panels.
 mount('tetraCross',-.271,3.506,.087,1.205,2.079,.046,A)
 mount('tetraRising',-1.245,2.937,.105,.814,.924,.04,A)
 mount('tetraMary',.761,2.935,.114,.733,.923,.04,A)
 for(let sign of [-1,1]){
   let xc=-.289+sign*.316,y=4.588
   rod('iron',[xc,y,.023],[xc,4.996,-.015],.009)
 }
 box('angelOld',-.245,3.388,-.072,2.991,2.332,.14)
 for(let i=0;i<10;i++)group(-.371,base+.082,.211,i*tau/10,()=>{
   rod(B,[0,0,.009],[0,(i%2===0?1:-1)*.068,.072],.014,6,.007)
 })
 fillet(-.357,2.399,.255,.082,.102,.091,A)
 ellipsoid('angelLamp',-.357,2.474,.229,.011,.026,.011,7,5)
 lamp(-.357,2.506,.262,.138,.156,[1,.476,.169],.1)
}
function lowerSide(){
 group(2.594,0,1.352,-PI/2,()=>{
   box(D,0,1.536,.038,2.647,3.08,.184)
   // Three lower bays beneath four smaller round-headed ones.
   // The near shrine is painted. In the central one is a hanging lamp.
   for(let [i,n,y,H] of [[0,3,.067,2.104],[1,4,2.08,.878]]){
     let step=2.562/n
     for(let j=0;j<n;j++){
       let X=step*(j-(n-1)/2)
       if(!i&&j===1){
        for(let s of [-1,1])fabric('angelGarnet',28,9,(u,t)=>[X+.362*s+(u-.5)*.198-.07*s*(1-t),y+t*1.906,.175+.029*sin(32*u+4*t)],([a,b])=>[a,b])
       }else{
        let a=(j+.084)/n,b=(j+.924)/n
        if(!i){
          a=j?.717:.044;b=j?.941:.282
        }
        panel('mikaelSide',X,y+H*.484,.149,step-.073,H*.977,.169,[a,i?.722:.041,b,i?.946:.612])
       }
       let r=step*.433,S=y+H-r*.768-.075,q=-.161
       frame(A,X,y,.191,r,S-y,.066,.106,q,21)
       mould(B,X,S,.253,r+.009,q,.008,22,5)
       for(let k=0;k<8;k++)pearl(...archPt(X,S,.246,r+.035,q,(k+.5)/8),.014,B)
     }
     for(let j=0;j<=n;j++){
       let x=(j-n/2)*step
       for(let side of [-1,1]){
        profile(A,x+side*.024,y+.022,.25,[[0,.022],[.077,.023],[.109,.016],[H-.364,.015],[H-.303,.029],[H-.284,.024]],8)
       }
       for(let h=0;h<H-.31;h+=.087){
        pearl(x,y+h+.109,.27,.024,B)
       }
     }
   }
   for(let [y,m] of [[.084,D],[2.115,W],[2.155,A],[2.98,A],[3.045,B],[3.076,A]])fillet(0,y,.208,2.684,.053,.147,m)
   for(let j=-25;j<=25;j++){
      let x=j*.051
      pearl(x,2.943,.244,.025,B)
      rod(A,[x,2.993,.247],[x,2.912,.237],.016,6,.005)
   }
   rod(D,[0,2.079,.264],[0,1.586,.319],.006,5)
   profile(S,0,1.454,.319,[[0,.012],[.062,.044],[.082,.037],[.123,.068],[.152,.066]],11)
   sphere('angelLamp',0,1.609,.316,.024,8)
   lamp(.022,1.651,.367,.099,.193,[1,.713,.363])
   box(K,0,.244,.379,2.627,.111,.505)
   for(let j of [-1,0,1])box(C,j*1.203,.164,.437,.078,.303,.37)
 })
}
export function screen(upper){
 // A single UV alignment over all leaves and the area around the door.
 let a=upper?-1.732:-2.654,b=upper?1.367:2.647,m=upper?'tetraInlay':'mikaelInlay',width=upper?.836:.861,H=upper?2.252:2.873
 let r=width/2
 uv(upper?.273:.102,upper?.045:-.125,()=>{
   block(m,a,-r,-.009,H,-.157,.068,'B')
   block(m,r,b,-.009,H,-.157,.068,'B')
   block(m,-r,r,1.837,H,-.146,.067,'BLR')
 })
 for(let x of [a,b])fillet(x,H/2,.071,.092,H,.084,C)
 architrave(upper)
 if(!upper){
   doorLeaf(-2.182,false)
   doorLeaf(2.178,true)
   mainRow()
   redCurtain()
   mount('mikaelWing',-1.281,1.393,.132,.595,.946,.045,C,[0,0,1,1],K)
   timepiece(-1.377,2.314,.143,.155)
   lowerSide()
 }else{
   doorLeaf(.983,true)
   upperTriptych()
   mount('mikaelMary',-.891,1.224,.129,.237,.346,.026,D)
 }
}
