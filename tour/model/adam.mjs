import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing,cutDome,withSeed} from './geom.mjs'
import {adamUV,photograph,pane,rockWindow} from './adamRock.mjs'
import {adamPassage} from './adamPassage.mjs'
import {adamVestibule} from './adamVestibule.mjs'
import {adamGate} from './adamGate.mjs'

// Aligned to the apse on the upper sheet of plate I. All component
// dimensions are estimates from the registered photographs and the plan.
export const origin=[34.697,0,14.873]
const Y=2.2934,Z=-.0145
function arch(){
 // A masonry semi-dome fitted to the brick remnant, with a slightly
 // larger vertical radius. The wall below departs from plumb.
 cutDome(.0988,Y,Z,1.691,1.807,1.386,0,1.467,56,0,PI)
 grid('adamArch',68,30,(u,v)=>{
   let a=PI*(u-.5),b=v*PI/2
   let P=[.0988+1.386*cos(b)*cos(a),Y+1.467*sin(b),Z+1.386*cos(b)*sin(a)]
   let N=unit([-cos(b)*cos(a),-sin(b)*1.386/1.467,-cos(b)*sin(a)])
   return [P,N,...adamUV('adamArch',P)]
 })
 group(.0988,Y,Z,PI/2,()=>{
   // Thin backing for cut views above the cap.
   grid('wash',44,12,(u,v)=>{
     let a=PI*(u-.5), b=PI*v/2
     let p=[1.64*cos(b)*sin(a),1.745*sin(b),1.64*cos(b)*cos(a)]
     return [p,unit(p),a,b]
   })
 })
 const r=y=>1.488-.069*clamp((y-1.07)/1.2)
 const wall=(a,y)=>[.05+r(y)*cos(a),y,Z+r(y)*sin(a)]
 const limit=(z,y)=>Math.asin((z-Z)/r(y))
 cutRing(.05,0,Z,Y,1.45,1.821,56,0,PI)
 function masonry(a0,a1,y0,y1,key,n,m){
   grid(key,n,m,(u,v)=>{
     let y=mix(y0,y1,v),a=mix(a0===null?-PI/2:limit(a0,y),a1===null?PI/2:limit(a1,y),u)
     let P=wall(a,y),N=unit([-cos(a),y>1.07?-.057:0,-sin(a)])
     return [P,N,...(key==='adamPlaster'?[a*1.48,y]:[a/PI+.5,y/Y])]
   })
 }
 masonry(null,null,-.021,1.111,'adamPlaster',72,9)
 masonry(null,null,1.111,1.19,'adamAshlar',72,2)
 masonry(null,.004,1.19,2.05,'adamAshlar',36,8)
 masonry(.856,null,1.19,2.05,'adamAshlar',24,8)
 masonry(null,null,2.05,Y,'adamAshlar',72,4)
 const lip=(a,b)=>{
   let y=mix(1.19,2.05,b),z=mix(.004,.856,a)
   return wall(limit(z,y),y)
 }
 // Butt joints along the arched recess and around the tilted opening.
 for(let f of [0,1]){
   for(let v of [false,true]){
     grid('dressing',16,2,(s,t)=>{
       let [a,b]=v?[f,s]:[s,f],P=lip(a,b),Q=pane(P[2],P[1],.019)
       return [interp(P,Q,t),v?[0,0,1-2*f]:[0,1-2*f,0],s,t*.099]
     },v?!!f:!f)
   }
 }
 grid('dressing',68,2,(u,v)=>{
   let a=(u-.5)*PI,P=wall(a,Y),Q=[.0988+1.386*cos(a),Y,Z+1.386*sin(a)]
   return [interp(P,Q,v),[0,-1,0],a,v]
 },true)
 // Inner and outer faces of the heavy plastered return
 function curve(s,r,x){let a=(s-.5)*PI;return [x,Y+r*cos(a),Z+r*sin(a)]}
 function archSkin(r,R,x,X,t){
  grid('adamArch',44,4,(s,v)=>{
    let a=(s-.5)*PI,p=curve(s,mix(r,R,v),mix(x,X,v))
    return [p,unit([r-R,(x-X)*cos(a),(x-X)*sin(a)]),...adamUV('adamArch',p)]
  },r>R)
 }
 archSkin(1.407,1.386,-.127,.099)
 archSkin(1.407,1.64,-.127,-.127)
 for(let f of [-1,1]){
  block('dressing',-.126,.103,0,Y,Z+1.51*f-.111,Z+1.51*f+.111,'BT')
  block('rough',-.084,.22,-.014,Y,Z+1.574*f-.13,Z+1.574*f+.13,'BT')
 }
}
function icons(){
 for(let [x,y,z,a,w,h,k,rect,m] of [
   [1.428,2.202,-.019,-PI/2,.178,.211,'adamWall',[635,188,663,225],'gold'],
   [.478,2.134,-1.312,-.356,.167,.239,'adamCloth',[336,53,373,107],'night'],
   [.402,2.139,1.302,-PI+.314,.174,.242,'adamArch',[972,517,990,569],'night']]){
   group(x,y,z,a,()=>{
     box(m,0,0,0,w,h,.028)
     for(let f of [-1,1]){
       box(m,f*(w-.014)/2,0,.017,.014,h,.009,'K')
       box(m,0,f*(h-.014)/2,.017,w-.026,.014,.009,'K')
     }
     panel(k,0,0,.015,w-.022,h-.022,.075,photograph(k,rect))
   })
 }
 // Small votive cavity north of the window
 group(1.319,1.645,-.589,-1.146,()=>{
   box('dressing',0,-.122,.009,.159,.021,.063,'K')
   rod('bronze',[-.039,-.118,.041],[.039,-.117,.041],.005,6)
 })
}
function lantern(entry=false){
 // The three suspension points converge at the pulley above the arch.
 group(-1.801,2.313,-.076,0,()=>{
   let silver='silvered'
   profile(silver,0,0,0,[[0,.014],[.009,.011],[.02,.004],[.027,.019],[.046,.031],[.055,.017],[.06,.035],[.065,.036],[.071,.031],[.082,.034],[.091,.046],[.098,.042],[.135,.054],[.176,.084],[.201,.091],[.213,.092],[.218,.094],[.232,.089],[.259,.061],[.268,.047],[.272,.053],[.281,.048],[.288,.029],[.312,.026],[.329,.041],[.341,.047],[.347,.046]],22)
   for(let [y,r] of [[.059,.031],[.096,.044],[.208,.09],[.273,.052],[.338,.045]])profile('karat',0,y-.004,0,[[0,r-.001],[.003,r+.004],[.006,r+.003],[.009,r-.001]],22)
   ring(0,.178,0,.072,12,(i,a)=>{
     coil(silver,[[0,-.079,-.027],[0,-.045,-.011],[0,.026,.022],[0,.063,.012]],.004,5)
     ellipsoid('karat',0,.046,.019,.009,.011,.006,6,4)
   })
   ring(0,0,0,.094,3,(j,a)=>{
     let trail=Array.from({length:29},(_,i)=>{
       let a=tau*i/28
       return [0,.262+.047*sin(a),sin(2*a)*.024]
     })
     coil(silver,trail,.0048)
     let points=Array.from({length:17},(_,i)=>[0,.308+i*.046,-.094*(i/16)**1.83])
     coil('karat',points,.0029,5)
     for(let k=0;k<17;k++)sphere('karat',...points[k],.0054,5,4)
   })
   profile('garnet',0,.343,0,[[0,.043],[.052,.056],[.065,.057],[.071,.055]],18)
   ring(0,.398,0,.053,10,()=>ellipsoid('amber',0,.008,0,.006,.013,.004,6,4))
   ellipsoid('glazed',0,.414,0,.017,.037,.015,12,8)
   lamp(0,.447,0,.503,.254,[1,.621,.331],.117)
   halo(0,.418,0,.36,[1,.52,.27],.203)
   profile('karat',0,1.045,0,[[0,.01],[.021,.024],[.042,.014],[.054,.006],[.071,.038],[.104,.048],[.121,.013],[.153,.006]],16)
   cyl('bronze',0,1.191,0,.0033,entry?.32:.402,6)
   let A=entry?[-.239,1.117,.082]:[-.21,1.541,.123],B=entry?[-.619,-.675,1.558]:[.082,-.82,1.802]
   rod('iron',[0,1.194,0],A,.0043,5)
   rod('iron',B,plus(B,[.056,0,0]),.015,7,.007,true)
   sphere('bronze',...B,.019,9)
   coil('iron',Array.from({length:34},(_,i)=>plus(interp(A,B,i/33),[0,-.116*sin(PI*i/33),0])),.004,5)
 })
}
function niche(){
 // Narrow northern cupboard and cloth returning over its shelf.
 block('ancient',-1.645,-.124,-.014,Y,-1.942,-1.788)
 group(-.911,0,-1.621,0,()=>{
   archWall('ancient',0,0,0,1.493,2.342,.256,.461,1.777,0,20,'B')
   frame('dressing',0,.979,.132,.46,.798,.071,.039,0,20)
   block('ancient',-.486,.486,-.012,.968,-.196,.15)
   block('lime',-.51,.51,.969,1.045,-.184,.172)
   panel('adamCloth',0,.981,.179,.935,.127,.153,photograph('adamCloth',[5,401,92,430]))
   box('amberstone',0,1.049,-.002,.921,.014,.349,'BK')
 })
}
function barrelBay(){
 const r=1.517
 grid('adamBarrel',29,82,(u,v)=>{
   let a=PI*(v-.5),b=.009*sin(17*a-29*u)*cos(5*a+11*u)+.009*cos(24*a)*sin(17*u)
   let p=[mix(-1.685,-.111,u),Y+(1.588+b)*cos(a),Z+(r+b)*sin(a)]
   let N=unit([-.053*sin(17*u),-r*cos(a),-1.588*sin(a)])
   return [p,N,u,v]
 })
 niche()
 block('ancient',-1.647,-.097,-.02,Y,1.495,1.954,'TB')
 grid('adamEdge',14,19,(u,v)=>{
   let p=[mix(-1.641,-.111,u),-.004+v*2.307,1.462-.009*sin(u*18-2*v)*cos(v*15)]
   return [p,[0,0,-1],...adamUV('adamRoom',p[1]<.908?[p[0],1.371-.456*cos(PI*p[1]/.908+PI),p[2]]:p)]
 },true)
 for(let f of [-1,1])group(-.925,Y,f*1.519,f<0?0:PI,()=>{
   for(let [h,d,w] of [[-.074,.064,.093],[-.026,.058,.139],[.024,.049,.096],[.067,.04,.073]]){
     box('carving',0,h,0,1.496,d,w)
   }
 })
 group(-1.527,0,Z,-PI/2,()=>{
   archWall('burn',0,0,0,4.847,4.175,.217,1.597,Y,0,44,'B')
 })
 // Slightly projecting returns and the battered outer arch.
 for(let f of [-1,1]){
   let base=1.518
   for(let i=0;i<7;i++){
     let y0=[-.01,.371,.749,1.104,1.423,1.756,2.095][i]
     let y1=[.371,.749,1.104,1.423,1.756,2.095,2.319][i]
     let a=-1.704-.039*(y0/Y)+rand(-.008,.008)
     block('carving',a+.023,-1.594,y0,y1,Z+f*1.936-.411,Z+f*1.936+.411,'F')
     tint(1.48,()=>grid('adamCorner',11,5,(u,v)=>{
       let h=mix(y0,y1,v),e=.011*(abs(2*u-1)**8+abs(2*v-1)**7)
       let p=[a+e-.0025*cos(19*u-8*v),h,Z+f*(base+.795*u)]
       return [p,unit([-1,.184*(2*v-1)**5,f*.128*(2*u-1)**7]),.5+f*(.002+.496*u),h/2.36]
     },f<0))
   }
   box('carving',-1.73,Y-.088,Z+f*1.904,.121,.142,.839)
   box('dressing',-1.704,Y+.005,Z+f*1.904,.154,.059,.868)
 }
 group(-1.69,0,Z,-PI/2,()=>{
   archBand('carving',0,Y,.016,1.529,.247,.109,0,56)
   for(let j=0;j<21;j++){
      let a=(j+.011)/21,b=(j+.989)/21
      let R=1.525+rand(-.012,.014),th=rand(.018,.042)
      grid('adamOuter',4,4,(u,v)=>{
        let t=PI*mix(a,b,u),r=R+.248*v,x=-1.757-th+.0058*(2*u-1)**6
        let p=[x,Y+r*sin(t),Z+r*cos(t)]
        return [[p[2]-Z,p[1],-x-1.69],[(u-.5)*sin(t)*.17,(.5-u)*cos(t)*.17,1],...adamUV('adamReturn',p)]
      },true)
   }
   mould('carving',0,Y,.083,1.749,0,.016,42,5)
 })
}
function chapel(){
 arch();barrelBay();rockWindow();adamVestibule()
 tag('furnish',()=>{icons();adamGate();lantern();group(-4.115,.096,-.509,0,()=>lantern(true))})
 lamp(.409,.788,-.792,1.412,.695,[1,.76,.518])
 lamp(.601,.83,.794,1.797,.635,[1,.782,.526])
 lamp(-.796,2.088,.031,2.591,.93,[1,.884,.769])
 lamp(-3.541,2.587,-.818,3.69,1.624,[1,.856,.715])
 lamp(-2.717,1.411,1.162,.643,.879,[1,.823,.699])
 lamp(-1.324,.41,-.208,.38,.376,[1,.666,.329])
 groin('adamFacing',-4.219,2.239,.0,5.102,4.629,1.795,28)
 block('adamGrey',-6.854,-1.682,-.01,4.28,-2.828,-2.33)
 adamPassage()
}
export function adam(){
 group(...origin,0,()=>withSeed(5614728,()=>grain(.328,chapel)))
}
