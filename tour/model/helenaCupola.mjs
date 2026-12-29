import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing,cutDome,withSeed} from './geom.mjs'
import {drumX as X,drumZ as Z,drumR as R,drumSpring as b} from './helenaFrame.mjs'
import {chapelY} from './belowFrame.mjs'
import {yardLevel} from './roofFrame.mjs'
import {chapelUV} from './helenaPhotos.mjs'
// Central figure facing the entry. Disk radius is proportional to meridian
// angle, so the polar region of the texture keeps its full resolution.
const painted='redOchre',red='deepOchre',sand='sugar',ebony='charcoal'
// Keep the court datum fixed as the chapel pavement is refined.
// The reveal joins the two height systems at the inner grille.
export const yard=8.523
const lift=yardLevel-yard-chapelY
const rOut=3.186,innerSill=8.024,innerArch=9.587,outSill=8.962,outArch=9.432
const innerW=.566,outerW=.498,innerP=0,outerP=.082
const d6=PI/6,N=108
const dir=(a,h,r=R)=>[r*sin(a),h,r*cos(a)]
const inward=a=>[-sin(a),0,-cos(a)]
const pos=([x,y,z])=>[x+X,y,z+Z]
const onDrum=['hdome','hapse','hapse','hlight','hlight','hdome']
const gains=[.859,1.201,1.201,.877,.865,.914]
function canopy(){
 let beta=Math.acos((b-10.0771)/2.964)
 tint(1.071,()=>grid('cupola',N,29,(s,t)=>{
   let a=tau*s,g=beta*(1-t),L=2.4459-.03*pow(1-t,4)
   let r=L*sin(g)
   let p=[r*sin(a)-.0108*t,10.0771+2.964*cos(g),r*cos(a)+.0055*t]
   let n=unit([-sin(a)*sin(g)/L,-cos(g)/2.964,-cos(a)*sin(g)/L])
   return [p,n,.5+.48*cos(a)*(1-t),.5-.48*sin(a)*(1-t)]
 },true))
 profile(painted,0,0,0,[[10.48,R],[10.521,R-.018],[10.557,R-.018],[10.568,R-.003],[10.618,R-.003],[10.659,2.408]],N,0,tau,true)
 profile('bronze',-.011,12.921,.005,[[0,.028],[.024,.086],[.077,.111],[.098,.124],[.137,.122]],21)
}
function uvFor(k,p){
   const m=onDrum[k]
   let [u,v]=chapelUV(m,pos(p))
   if(k===0){
     // A few links pass in front of the lower corner of the field.
     let s=clamp((.323-v)*17)*clamp((u-.511)*69)
     v=max(v,.235+.057*s)
     u-=.006*s
   }
   return [clamp(u,.001,.999),clamp(v,.001,.999)]
}
function figures(){
 for(let i=0;i<6;i++){
  const a=i*2*d6,g=d6-Math.asin(innerW/R)
  tint(gains[i],()=>grid(onDrum[i],16,21,(s,t)=>{
    let theta=a+(2*s-1)*g
    let p=dir(theta,mix(innerSill,10.493,t))
    return [p,inward(theta),...uvFor(i,p)]
  },true))
  // A gilded line runs across the pale lettered border at the sill.
  for(let j=0;j<2;j++){
    let k=(i+1-j)%6
    tint(gains[k],()=>grid(onDrum[k],10,6,(s,t)=>{
      const [x,h]=arc(innerW,innerP,(j+1-s)*.5)
      let alpha=a+d6+Math.asin(x/R),y=mix(innerArch+h,10.493,t)
      let p=dir(alpha,y)
      let d=alpha-(a+d6)
      // At the head of the window a narrow painted arc separates the
      // upper tendrils from the plaster. Keep the sample inside the border.
      let v=uvFor(k,dir(alpha,mix(y+min(.164,h*.23+.076),y,t),R))
      if(abs(d)<.054&&i===1)v=uvFor(k,dir(alpha+(j?-.054:.054),y+.031,R))
      return [p,inward(alpha),...v]
    },true))
  }
 }
}
function bands(){
 // A stepped corbel with a red lower arris and the cream line of type.
 profile(painted,0,0,0,[[7.562,2.408,red],[7.618,2.366],[7.65,2.365],[7.663,2.31,red],[7.707,2.315],[7.763,2.234],[7.811,2.217],[7.921,2.217],[7.957,2.263,'sugar'],[8.013,2.273],[8.015,2.382]],N,0,tau,true)
 tube('chalk',0,8.009,0,2.37,2.37,.015,N,'',0,tau,true)
 disk('sugar',0,8.024,0,2.418,N,true,2.272)
}
const yawOutside=-.05945
function reveal(){
 const {outSill,outArch}=opening()
 // In the exterior registration the openings lead the painted ribs by
 // 3.4 degrees. Each reveal splays to the measured outer station at
 // the iron bar. The thickness at the foot follows the rise of the court.
 const turn=([x,y,z])=>[cos(yawOutside)*x+sin(yawOutside)*z,y,cos(yawOutside)*z-sin(yawOutside)*x]
 const pt=(w,h,stage)=>{
    let p=[w,h,stage===1?2.838:sqrt((stage?rOut:R)**2-w*w)]
    return stage?turn(p):p
 }
 const points=(t,stage)=>{
   let w=[innerW,.516,outerW][stage]
   let [x,y]=arc(w,[innerP,.081,outerP][stage],t)
   return pt(x,[innerArch,9.481+lift,outArch][stage]+y,stage)
 }
 for(let i=0;i<20;i++){
   let a=i/20,b=a+.05
   for(let j=0;j<2;j++)quad(j?'dressing':'chalk',points(a,j),points(a,j+1),points(b,j+1),points(b,j),.141)
 }
 for(let s of [-1,1]){
   let a=pt(s*innerW,innerSill,0),p=pt(s*innerW,innerArch,0)
   let v=pt(.516*s,innerSill,1),f=pt(.516*s,9.481+lift,1),w=pt(.516*s,outSill,1)
   let g=pt(s*outerW,outSill,2),q=pt(s*outerW,outArch,2)
   if(s<0){
     quad(sand,p,f,v,a,.15);quad('dressing',f,q,g,w,.15)
   }else{
     quad(sand,p,a,v,f,.15);quad('dressing',q,f,w,g,.15)
   }
 }
 quad('chalk',pt(-innerW,innerSill,0),pt(-.516,innerSill,1),pt(.516,innerSill,1),pt(innerW,innerSill,0),.16)
 group(0,0,0,yawOutside,glass)
}
function opening(){return {outSill:outSill+lift,outArch:outArch+lift}}
function glass(){
 const {outSill}=opening()
 block('chalk',-.529,.529,8.014,outSill,2.833,2.957,'B',.19)
 block('grout',-.514,.514,outSill-.206,outSill,2.938,3.162,'B',.228)
 block('ash',-.527,.527,8.051,outSill-.203,2.925,3.157,'BT',.284)
 const h=9.449+lift
 // Plain lower lights and a semicircle within the pointed outer arch.
 let w=.513
 group(0,0,2.919,PI,()=>{
   panel('chapelWindow',0,(h+outSill)/2,0,1.063,h-outSill+.041,.211)
   tympanum('chapelWindow',0,h-.001,0,.532,.112,20)
   archBand('iron',0,h,.034,.486,.021,.031,.0,18)
   archBand('iron',0,h,.034,.257,.016,.032,.0,12)
   for(let s of [-1,1]){
     box('lead',.496*s,(outSill+h)*.5,.031,.025,h-outSill,.025)
     box('lead',.26*s,(outSill+h)*.5,.031,.013,h-outSill,.02)
   }
   box('iron',0,h,.025,w*2,.028,.037)
   box('lead',0,outSill+.475,.025,.027,.97,.04)
   for(let s of [-1,1]){
     rod('iron',[s*.193,h+.182,.028],[s*.353,h+.344,.028],.011,5)
     rod('iron',[s*.091,h+.033,.028],[s*.091,h+.212,.028],.011,5)
   }
 })
}
export function innerCupola(){
 group(X,0,Z,0,()=>{
   bands()
   figures()
   ring(0,0,0,0,6,reveal,d6)
   canopy()
   lamp(-.17,9.331,-.033,10.6,2.017,[.923,.958,1])
   lamp(.476,7.773,.207,5.23,1.995,[.964,.973,1])
   ring(0,0,0,1.915,6,()=>{
     lamp(0,9.529,.103,.812,.91,[.968,.971,1])
     halo(0,9.547,.278,1.27,[1,.900,.697],.103)
   },d6)
 })
}

// Exterior at Deir es-Sultan. The thickness of the sills, the small
// engaged shafts and the masonry cylinder use a separate reconstruction.
// Six registrations, from five images. The original exposures and
// the UV unfolding are described in bake/drum.cpp and bake/yard.cameras.
const base=yard-.259,band=10.345,outerAngle=Math.asin(outerW/rOut)
function masonryBay(i){
 const m='drumSkin'
 const uvSample=([x,y,z])=>[(i%3+.5+atan2(x,z)/1.103)/3,1-(floor(i/3)+(1.933-(y-yard))/2.168)*.5]
 const patch=(f,n,k)=>grid(m,n,k,(s,t)=>{
    let p=f(s,t)
    return [p,[p[0]/rOut,0,p[2]/rOut],...uvSample(p)]
 })
 tint(1.052,()=>{
   patch((s,t)=>dir(mix(-d6,-outerAngle,s),mix(base,band,t),rOut),14,11)
   patch((s,t)=>dir(mix(outerAngle,d6,s),mix(base,band,t),rOut),14,11)
   patch((s,t)=>dir(mix(-outerAngle,outerAngle,s),mix(base,outSill,t),rOut),12,4)
   patch((s,t)=>{
     let [x,y]=arc(outerW,outerP,1-s)
     return [x,mix(y+outArch,band,t),sqrt(rOut*rOut-x*x)]
   },20,6)
 })
 // Dressed voussoirs project from the weathered surface.
 const p=(s,t)=>{
    const [x,y]=arc(outerW+.216*t,outerP,s)
    return [x,outArch+y,sqrt((rOut+.019)**2-x*x)]
 }
 for(let j=0;j<10;j++){
   const a=(j+.017)/10,b=(j+.984)/10
   function p0(s,t){
      let v=p(mix(a,b,s),t);v[2]+=.004*j/9
      return v
   }
   tint(1.097*rand(.93,1.058),()=>grid(m,4,3,(s,t)=>{
      const P=p0(1-s,t)
      const [x,y]=arc(outerW+.017+t*.199,outerP,mix(a,b,1-s))
      return [P,[P[0]/rOut,0,P[2]/rOut],...uvSample([x,y+outArch,sqrt(rOut*rOut-x*x)])]
   }))
   let A=p0(0,0),B=p0(1,0),C=p0(1,1)
   let l=v=>minus(v,[0,0,.042])
   quad('grout',A,l(A),l(B),B)
   quad('grout',B,l(B),l(C),C)
 }
 const p0=(s,t)=>[s*outerW,outArch,sqrt(rOut**2-outerW**2)+t]
 for(let s of [-1,1]){
   let X=s*outerW
   let A=p0(s,.003)
   quad('char',A,[X,outSill,A[2]],[X,outSill,2.932],[X,outArch,2.932])
 }
 const W=.483
 const Z=3.088
 const key='oxidisedBars'
 // The interior glass is double skinned, dark toward the outside.
 panel('ironmesh',0,(outArch+outSill)*.5,2.963,1.087,outArch-outSill+.1,.169)
 block('grout',-.506,.506,outSill-.121,outSill+.012,2.954,3.146,'BF')
 tympanum('ironmesh',0,outArch-.003,2.962,.547,.207,18)
 // Fine screen lies behind the heavy bars.
 for(let d=-14;d<=14;d++){
   let x=d*.033
   let top=outArch+sqrt((W*1.082)**2-(abs(x)+W*.082)**2)
   quad('char',[x-.003,outSill,3.051],[x+.003,outSill,3.051],[x+.003,top,3.051],[x-.003,top,3.051])
 }
 for(let d=1;d<=28;d++){
   let y=outSill+d*.035
   let L=y<outArch?W:sqrt(max(.002,(W*1.082)**2-(y-outArch)**2))-W*.082
   panel('char',0,y,3.055,2*L,.005,2)
 }
 for(let j=-3;j<=3;j++){
   let x=j*W/3
   let v=outArch+sqrt(max(0,(W*1.086)**2-(abs(x)+W*.086)**2))
   box(key,x,(v+outSill)*.5,Z,.021,v-outSill+.039,.022,'BT')
 }
 for(let j=1;j<=6;j++){
   let y=outSill+j*.143
   let L=y<outArch?W:sqrt(max(.002,(W*1.082)**2-(y-outArch)**2))-.082*W
   box(key,0,y,Z+.009,2*L+.038,.019,.026)
 }
 for(let s of [-1,1]){
    box(key,s*.133,outSill+.458,Z-.019,.013,.925,.017,'BT')
    for(let j=1;j<=4;j++)sphere('rust',s*.279,outSill+j*.144,Z+.029,.011,6,4)
 }
 archBand(key,0,outArch,Z,.465,.019,.024,outerP,16)
}
function pilaster(i,a,photograph){
 // Two shafts flanking a broad, very weathered roll-moulding. The
 // north support has a flat front. One of the east supports retains
 // the rows of projecting buttons against a recessed vertical strip.
 const H=10.316
 let m=['yardDomeSE','yardDomeSE','yardDome','yardDomeN','drumwall','drumwall'][i]
 const out=(x,y,z)=>[cos(a)*x+sin(a)*z,y-yard,cos(a)*z-sin(a)*x]
 function face(X,Y,W,h,d,s=.01){
   grid(m,6,5,(s,t)=>{
      let x=X+(s-.5)*W,y=Y+t*h
      let Xp=ornament?.057+x*.969:x
      let Yp=max(yard+.017,min(H-.033,y+.019))
      const uv=photograph(m,out(Xp,Yp,d))
      return [[x,y,d],[0,0,1],...uv]
   })
   block('oldcut',X-W*.5,X+W*.5,Y,Y+h,3.134,d,'F')
 }
 block('grout',-.312,.312,base,H,3.114,3.312,'BT')
 let square=i===3,ornament=i===1,step=ornament?5:4
 for(let j=0;j<step;j++){
   let b=mix(yard-.094,H,j/step),h=(H-yard+.094)/step-.006
   let r=rand(.161,.178)
   tint(rand(.924,1.068),()=>{
     if(square){face(0,b,.573,h,rand(3.497,3.526));return}
     if(ornament){
       face(0,b,.621,h,3.429+.003*sin(j*4))
       face(0,b,.106,h,3.487+.006*cos(j*2))
     }else{
       block('grout',-r,r,b,b+h,3.24,3.362,'FTB')
       const d=j=>sin(j)*r
       grid(m,15,5,(u,t)=>{
         const v=(u-.5)*PI,x=d(v),z=3.358+cos(v)*r,y=b+h*t
         let p=out(x,clamp(y,yard+.033,H-.036),z)
         return [[x,y,z],[sin(v),0,cos(v)],...photograph(m,p)]
       })
       for(let q of [0,1])disk('grout',0,b+h*q,3.358,r,14,!!q,0,-PI*.5,PI)
     }
     for(let s of [-1,1]){
       if(ornament){
        let x=s*.099
        box('pitch',x,b+h*.5,3.454,.078,h,.031,'BT')
        for(let l=0;l<4;l++){
          let y=b+.055+l*.091
          if(y>b+h-.014)continue
          box('carving',x,y,3.48,.074,.088,.033,'K')
          ellipsoid('oldcut',x+rand(-.007,.007),y+.001,3.498,rand(.021,.029),.027,.018,8,5)
        }
       }else{
        box('oldcut',.221*s,b+h*.5,3.332,.105,h,.145,'K')
        tube('carving',.237*s,b,3.403,.047,.047,h,9,'',-PI/2,PI)
       }
     }
   })
 }
 block('dressing',-.268,.268,10.217,10.319,3.18,3.546)
 block('pitch',-.315,.315,10.317,10.346,3.167,3.564)
 block('oldcut',-.326,.326,10.346,10.416,3.14,3.574)
 block('carving',-.386,.386,10.416,10.496,3.162,3.641)
 for(let s of [-1,1]){
   box('grout',.23*s,10.182,3.391,.153,.078,.177)
   box('ash',.23*s,10.237,3.404,.168,.049,.201)
   box('oldcut',.23*s,10.271,3.454,.196,.03,.177)
 }
}
function coping(){
 disk('grout',0,10.912,0,3.078,N,true,2.812)
 profile('oldcut',0,0,0,[[10.388,3.167],[10.455,3.228],[10.477,3.238,'grout'],[10.501,3.266],[10.518,3.266],[10.536,3.332,'carving'],[10.585,3.332],[10.601,3.299],[10.604,3.023],[10.966,3.022]],N)
 // Upper blocks have no regular spacing. Some have been replaced.
 let angle=-.773,j=0
 while(angle < tau-.776){
   let end=min(angle+rand(.132,.337),tau-.773)
   if(end>tau-.867)end=tau-.773
   let r=rand(3.068,3.097),y=rand(10.926,10.998)
   let m=j===1||j===12||j===21?'carving':pick(['oldcut','pitch','char','grout'])
   uv(rand(.1,1),rand(.1,1),()=>tint(rand(.84,1.11),()=>profile(m,0,0,0,[[10.563,r-.021],[10.615,r],[y-.033,r],[y,r-.045],[y,2.795]],6,angle,end-angle-.0016)))
   angle=end;j++
 }
}
function rind(){
 // The upper tufts of quartz and gravel are much brighter than the
 // weathered limewash below. Add the darker repair along one meridian.
 const R=2.917,H=2.913,Y=10.538
 const p=(a,t,l=0)=>{
   let n=sin(a*17.5)*sin(2.4*a+t*4.8)*.002
   let h=cos(a*6+t)*.012
   let v=t*1.473+.063,r=(R+l+.003*sin(a*28)*cos(v*16))*cos(v)
   return [r*sin(a),Y+H*sin(v)+(h+n)*cos(v),r*cos(a)]
 }
 const n=(a,t)=>unit(minus(p(a,t),[0,Y,0]))
 // Sample a strip away from the trees around the first photographed bay.
 // Each quadrant follows the same radial courses but a different phase.
 for(let k=0;k<10;k++){
   let a0=k*tau/10
   tint(.931,()=>grid('crust',15,23,(s,t)=>{
     const a=a0+s*tau/10,u=k%2?s:1-s
     let V=mix(376,61,t)+10*sin(a*3.27)*sin(PI*t),W=mix(205,62,t)
     let X=584+W*(2*u-1)+.246*W*cos(a*2)
     return [p(a,t),n(a,t),X/1280,1-V/960]
   }))
 }
 ellipsoid('grout',0,13.423,0,.16,.041,.16,20,6)
 profile('oldcut',0,13.412,0,[[0,.092],[.085,.088],[.28,.079],[.304,.059],[.304,0]],12)
 let t=3.77
 grid('grout',2,22,(s,v)=>{
   let a=t+s*.017+.0027*sin(v*65)+.034*sin(3*v)
   return [p(a,v,.0055),n(a,v),s*.037,v*4.771]
 })
}
export function outerCupola(photograph){
 withSeed(1255,()=>group(X,0,Z,0,()=>{
   ring(0,0,0,0,6,masonryBay,d6+yawOutside)
   ring(0,0,0,0,6,(i,a)=>pilaster(i,a,photograph),yawOutside)
   group(0,-.107,0,0,coping)
   rind()
   cutRing(0,7.549-lift,0,8.074-7.549,2.241,rOut,N)
   for(let j=0;j<6;j++){
     let a=j*2*d6+yawOutside*.58
     cutRing(0,8.074-lift,0,10.186+lift-8.074,R-.01,rOut,21,a-d6+outerAngle,2*(d6-outerAngle))
     cutRing(0,8.074-lift,0,outSill+lift-8.074,2.844,rOut,13,a+d6-outerAngle,2*outerAngle)
   }
   cutRing(0,10.186,0,.46,R,rOut,N)
   cutDome(0,10.538,0,2.919,2.913,R,b-10.538-lift,2.41,N)
 }))
}

