import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {courtLevel} from './roofFrame.mjs'

// Heights measured at the two ends of the low wall and at four drains.
// +Z along the garden, +X into the monastic quarter east of the cupola.
export const gardenLine=z=>10.228-.0854*z
const limit=(v,a,b)=>clamp((v-a)/(b-a))
const top=z=>2.99+.477*limit(z,-3.863,-8.449)+.422*limit(z,-10.36,-11.016)
                        -.0274*max(0,z-2.113)+.024*cos(z*6.899)+.017*sin(z*5.61)
const belly=(z,y)=>.012*sin(11.23*z+.37*y)*sin(y*15.42)+.014*cos(3.972*z-y*9.66)
const eastFace=(x,y,z)=>[gardenLine(z)+x,y,z]
function wall({courtPhoto}){
 let curves=[-12.883,-10.402,-7.204,-3.467,-1.205,3.453,6.793,8.904]
 // The spur near the north end records an earlier cap under a repair.
 for(let i=0;i<curves.length-1;i++){
    let a=curves[i],b=curves[i+1],m='yardGarden'
    const P=(s,t)=>{
      let z=mix(a,b,s),x=gardenLine(z)
      let y=mix(courtLevel(x,z)-.247,top(z),t)
      return [x+belly(z,y),y,z]
    }
    let step=ceil(13*(b-a))
    tint([1.193,1.133,1.146],()=>grid(m,step,28,(s,t)=>{
       let p=P(s,t)
       // Offset all samples clear of the lower front of the cupola and
       // the branches in the source. Reflect alternate returns.
       let v=(i&1)?1-s:s
       let z=i===4?p[2]:mix(-1.101,3.422,v),Y=mix(.274,2.883,t)
       let N=unit(crossP(minus(P(s+.0003,t),P(s-.0003,t)),minus(P(s,t+.0002),P(s,t-.0002))))
       return [p,N,...courtPhoto(m,eastFace(0,Y,z))]
    }))
    grid('rough',step,4,(s,t)=>{
       let p=P(s,1);p[0]+=.822*t;p[1]-=.052*sin(t*2.66)
       return [p,UP,p[0],-p[2]]
    })
    link(gardenLine(a)+.456,a,gardenLine(b)+.456,b,w=>{
       block('era',-w*.501,w*.501,-.871,min(top(a),top(b))-.087,-.312,.369,'F')
    })
 }
 let z0=curves[0]
 while(z0<curves.at(-1)){
   let z1=min(z0+rand(.248,.611),curves.at(-1)),y=top((z0+z1)*.5)-.036
   let d0=eastFace(-.014,y,z0),d1=eastFace(-.026,y,z1)
   link(d0[0],z0,d1[0],z1,w=>{
     tint(rand(.792,1.127),()=>box(pick(['oldcut','carving','grout','ancient']),0,y,-.224,w-.004,rand(.082,.153),rand(.47,.577),'K'))
   })
   z0=z1
 }
 for(let [z,y] of [[-8.825,.67],[-5.273,.627],[-1.658,.646],[1.941,.514],[4.357,.504]]){
    group(...eastFace(-.022,y,z),-PI/2-.085,()=>{
      box('oldcut',0,.008,0,.109,.235,.029)
      box('louvre',0,0,.019,.067,.228,.023)
      for(let s of [-1,1])box('grout',s*.05,.022,.021,.026,.229,.036)
    })
 }
 // Returns behind the wall. This raised garden sits over other cells.
 poly('rough',[[11.856,-12.704],[21.493,-12.673],[22.406,9.926],[10.043,8.813]],-.646,2.588,'B')
 for(let z of [-9.441,-7.242,-1.78,3.763,7.336]){
   let x=gardenLine(z)+1.467
   cyl('oldcut',x,2.565,z,.479,.371,10,'T')
 }
}
function houses({grille,parapetTines,courtPhoto}){
 const canon=x=>-12.948+.07168*x
 // Pale courses on the south face, above the projecting corner.
 // The east wing is largely screened by the trees.
 link(10.994,canon(10.994),19.311,canon(19.311),w=>{
    block('era',-w*.5,w*.5,2.237,12.469,-5.698,-.135,'F')
    box('terrace',0,12.483,-2.922,w+.148,.113,5.873)
    box('rough',0,3.995,-.141,w,4.858,.157,'B')
    group(0,12.531,-.014,0,()=>parapetTines(w))
 })
 tint(1.349,()=>grid('yardCorner',36,36,(s,t)=>{
   let x=mix(10.994,19.32,s),q=clamp(x,11.312,18.683),h=mix(6.316,12.486,t)
   let y0=7.23+limit(q,16.911,18.372)*.134,Y=y0+abs(h-y0)
   if(x<11.312)q=11.327+(11.312-x)
   if(x>18.683)q=18.68-(x-18.683)
   return [[x,h,canon(x)],[0,0,1],...courtPhoto('yardCorner',[q,Y,canon(q)])]
 }))
 for(let [x,y,w,h] of [[14.489,9.423,1.049,1.03],[17.919,9.424,1.209,1.038],[14.492,5.627,1.087,1.006],[17.939,5.636,1.28,.983]]){
   group(x,y,canon(x),-.072,()=>{
      box('carving',0,h*.49,.112,w+.211,h+.188,.216)
      panel('night',0,h*.5,.234,w,h)
      grille(0,0,w,h,.277,'loft',6)
      box('oldcut',0,-.021,.263,w+.254,.051,.18)
   })
 }
 for(let [x,z,y] of [[13.392,-15.178,12.489],[18.409,-12.448,12.492],[20.666,-3.274,12.227],[18.614,5.443,9.177]]){
   cyl('char',x,y,z,.308,1.347,14,'T')
   cyl('iron',x,y+.916,z,.337,.612,14,'T')
   rod('rail',[x-.307,y+.987,z],[x-.427,y,z],.039,7)
 }
 // West walls of the two garden houses, with their small barred windows.
 for(let [X,Z,D,H] of [[19.374,-8.731,7.794,12.336],[17.23,1.955,14.062,9.427]]){
   group(X,0,Z,-1.617,()=>{
     let m=H>10?'era':'ash'
     block(m,-D/2,D/2,2.142,H,-6.16,0)
     box('terrace',0,H,-3.074,D+.05,.175,6.198)
     box('dressing',0,H-.073,.03,D+.082,.127,.152)
     if(H>10)group(0,H+.076,-.118,0,()=>parapetTines(D))
     for(let i=0;i<(D>10?5:3);i++){
       let p=-D/2+1.473+2.694*i,h=H-(H>10?.892:1.926)
       if(H<10){
          windowArch(p,h-1.363,.052,.939,1.428,{glass:'night',m:'dressing',q:0,nx:0})
          grille(p,h-1.371,.949,1.386,.121,'lead',5,true)
       }else{
          box('oldcut',p,h-.368,.069,.831,.914,.214)
          panel('night',p,h-.39,.183,.663,.78)
          box('carving',p,h+.041,.211,1.025,.071,.41)
       }
       let base=H>10?5.681:3.374
       panel('night',p,base+.625,.02,.798,1.321)
       grille(p,base,.816,1.274,.086,'loft',5)
       box('dressing',p,base,.131,.94,.061,.296)
     }
   })
 }
 for(let [x,z,h] of [[11.722,-3.552,4.284],[12.661,-.479,4.68],[12.712,2.858,4.456],[12.953,6.836,3.976]]){
    group(x,h,z,-1.641,()=>{
       box('inner',0,-1.102,-2.107,3.616,2.209,4.216)
       quad('rough',[-1.932,-.076,.404],[1.911,-.076,.404],[1.88,.296,-4.21],[-1.944,.296,-4.21])
       for(let i=0;i<21;i++){
          let u=-1.93+i*.186
          rod('loft',[u,-.076,.408],[u,.296,-4.21],.044,5)
       }
       box('pine',.317,-1.168,.031,.715,1.737,.077)
       panel('night',.317,-.541,.074,.552,.345)
    })
 }
}
export function eastYard(api){
 withSeed(591571,()=>{
    wall(api)
    houses(api)
    plants()
 })
}
export function spray(m,p,a,w,l,tip,tilt,lum){
 const U=[cos(a),0,-sin(a)],V=[sin(a),0,cos(a)]
 let rows=m==='pepper'?3:1
 tint(lum,()=>grid(m,1,rows,(s,t)=>{
    let f=1-t,u=w*(s-.5)*(1-.074*t),b=tip*pow(f,1.412)+.12*sin(PI*t)
    let n=unit(plus(V,mul(UP,tilt+.238*sin(t*1.56))))
    let q=plus(p,plus(mul(U,u),mul(V,b)))
    q[1]-=f*l+u*.167*sin(a*5.28)
    return [q,n,s,t]
 }))
}
const drift=(p,a,h,l)=>[p[0]+l*sin(a),p[1]+h,p[2]+l*cos(a)]
function wood(a,b,r,R=r*.47){
 rod(r>.042?'bough':'bole',a,b,r,r>.12?8:r>.05?5:3,R)
}
function pepper(x,y,z,width,height,lean){
 const base=[x,y,z]
 let h=height*.218,q=drift(base,lean,h,.211)
 let A=drift(q,lean,height*.119,width*.149)
 wood(base,q,.256,.171);wood(q,A,.193,.144)
 for(let j=0;j<11;j++){
    let t=j/11,a=j*2.393+.713*cos(x-.261*j)
    let d=width*(1.-.583*t)
    let point=drift(A,a,height*(.38*t+.052),d*.514)
    let elbow=drift(point,a-.174,height*(.244-.025*t)+rand(-.661,.913),d*.392)
    let peak=drift(elbow,a+.046,-d*.062,d*.302)
    wood(A,point,.089,.061);wood(point,elbow,.064,.043);wood(elbow,peak,.043,.016)
    let tone=rand(.744,1.132)
    // Shadow volume under the finer leaves. Keep it broken up at the tips.
    wood(point,drift(elbow,a-.271,.351,.379),.022,.006)
    for(let side of [-1,1]){
      let bearing=a+side*rand(.983,1.454)
      let b=drift(elbow,bearing,rand(-.51,.11),d*.583)
      wood(elbow,b,.031,.009)
      let r=rand(1.251,2.352)*(.67+width*.148)
      for(let i=0;i<7;i++){
         let f=rand(-.37,1.261),g=a+rand(-1.603,2.021)
         let o=drift(interp(peak,b,f),a+side,rand(-.412,.314),rand(.017,d*.238))
         let fall=rand(.733,1.649)*r
         let bend=rand(-.145,.548),w=rand(.681,1.336)
         spray('pepper',o,g,w,fall,bend,rand(-.028,.604),rand(.716,1.148)*tone)
         if(i<3){
           let end=drift(o,g,-fall*.697,bend*.876)
           spray('pepper',end,g-1.261,w*.811,fall*.788,bend*.403,.191,tone*.793)
         }
      }
    }
 }
}
function barePine(){
 // The crown leans over the wall. Two converging views give the axis
 // of the same tree at its foot and at the distinctive fork above.
 const P=t=>[10.983-.977*t-.631*t*t,2.549+10.283*t,.033+.024*sin(12.63*t)]
 for(let i=0;i<11;i++)wood(P(i/11),P((i+1)/11),.226-.018*i,.219-.018*i)
 for(let j=0;j<34;j++){
    let t=.181+j*.0237,u=limit(t,.699,1)
    let a=j*2.413
    let o=P(t),w=mix(1.924,.918,u)*rand(.64,1.214)
    let e=drift(o,a,rand(.102,.417),w*.743)
    let b=drift(e,a+.174,rand(-.294,.262),w*.396)
    wood(o,e,.047-.026*t,.026-.021*t)
    wood(e,b,.024-.013*t,.005)
    for(let s of [-1,1]){
       let p=drift(e,a+s*.886,rand(-.418,.357),.484)
       wood(e,p,.021-t*.013,.004)
       if(j>23||s===1&&j%4===0||j<7)continue
       let k=rand(.723,1.352)
       wood(e,drift(p,a-.27,.194,.229),.016,.007)
       for(let h=0;h<7;h++){
          let q=drift(p,a+h*1.147,rand(.077,.516),rand(.084,.448))
          spray('needles',q,a+h*1.383,rand(.641,1.321),rand(1.046,1.666),rand(0,.373),.263,k)
       }
    }
 }
}
function vines(){
 // Long strands trail over the coping of the garden wall.
 for(let [z,l,w] of [[-5.793,.833,.58],[-4.281,.982,.884],[-2.442,1.132,.809],[-1.032,1.21,.864],[.237,1.416,.858],[2.76,.868,.471],[4.342,.622,.253]]){
    let x=gardenLine(z),y=top(z)
    for(let j=-2;j<=2;j++){
      let p=[x-.023,y+.421,z+w*j*.363]
      wood([x+.192,y+.064,p[2]],p,.019,.008)
      spray('sprig',p,-1.571+.366*j,.812,.791,.217,.164,rand(.671,.917))
    }
    for(let j=0;j<33;j++){
      let d=(j/32-.5)*w*2,a=-1.571+rand(-.613,.687),h=y+.113+rand(-l*.734,.112)
      let p=[x-.107+rand(-.102,.076),h,z+d]
      spray(j%4?'sprig':'pepper',p,a,rand(.463,.762),rand(.424,.86),.114,.136,rand(.564,.956))
    }
 }
}
function plants(){
 grain(2.3,()=>{
   barePine()
   pepper(11.96,2.548,-5.14,2.937,8.725,-1.102)
   pepper(11.233,2.547,3.166,2.711,8.416,-1.411)
   vines()
 })
}
