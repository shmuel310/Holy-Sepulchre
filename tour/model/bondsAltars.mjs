import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
import {grille} from './bondsGrilles.mjs'
import {capital,foot,floret} from './bondsStone.mjs'
const low=-.182,high=.645,slab=.546
const white='bondsPale',vein='bondsFace',ash='bondsAsh',deep='bondsWalls',rock='bondsPoros',step='bondsStep'
mat('prisonChrist',0xfff0da,'prisonChrist',1,{art:true,metal:.259,glow:.168})
mat('prisonMary',0xffe6cf,'prisonMary',1,{art:true,metal:.219,glow:.182})
mat('prisonSaints',0xffecd3,'prisonSaints',1,{art:true,metal:.21,glow:.194})
mat('prisonFrieze',0xfff3dc,'prisonFrieze',1,{art:true,stone:true,variation:.376})
mat('prisonOchre',0xe5ae64,'marble',.54,{variation:.723,metal:.165})
mat('prisonFoil',0xd89944,'bronzed',.397,{metal:.34,glow:.117})
const metal='prisonFoil'
// The uneven central back wall is revealed under the mensa.
// Grades of relief are inferred from the shadow edge, not surveyed.
function rockFace(w,z){
 const fn=(s,t)=>{
   let x=(s*2-1)*w,y=mix(low-.012,.634,t)
   let a=.027*sin(x*12.4+y*7.41)+.018*cos(y*14.743-x*9.07)+.018*sin(18.53*x+21.45*y)*sin(x*17-y*15)+.009*cos(x*56.53-y*24)+.008*cos(x*39+y*41)*sin(x*40-y*7)+.006*sin(y*97+x*83)
   return [x,y,z+.071+a]
 }
 grid(rock,55,31,(s,t)=>{
   let p=fn(s,t),n=unit(crossP(minus(fn(s+.002,t),fn(s-.002,t)),minus(fn(s,t+.002),fn(s,t-.002))))
   return [p,n,p[0],p[1]]
 })
}
function inlaidCross(z){
 // Marble inset under the middle gate. A tessellated cross, flanking
 // spears and alternating pairs of small black tesserae.
 const black='charcoal',lim='ivory',Y=low+.0058
 group(-.013,0,z,0,()=>{
  box(lim,0,Y-.002,0,.444,.005,.349)
  let bar=(m,x,z,w,d)=>box(m,x,Y+.001,z,w,.0032,d,'B')
  for(let i of [-1,1]){
    bar('honey',i*.222,0,.003,.352)
    bar('honey',0,i*.175,.448,.0037)
    bar(black,i*.103,-.047,.088,.044)
    for(let j of [-1,1]){
       group(i*.1165,0,-.0497+j*.0188,-j*i*.63,()=>bar(black,0,0,.021,.024))
    }
    group(i*.053,0,0,i*.117,()=>{
      for(let j=0;j<8;j++){
         bar(j%2?black:ash,0,-.141+.04*j,.009,.041)
         if(j%2)bar('nero',.011*i,-.136+.04*j,.004,.029)
      }
      bar(black,0,-.121,.026,.034)
    })
  }
  for(let j=0;j<5;j++)bar(j%2?lim:black,0,-.106+j*.058,.041,.058)
  for(let i of [-1,1])for(let j of [-1,1]){
    group(.019*i,0,-.137+j*.0058,.418*i*j,()=>bar(black,0,0,.019,.012))
  }
  for(let j=0;j<14;j++){
    let a=tau*j/14
    bar(black,.058*cos(a),.008+.077*sin(a),.006,.007)
  }
 })
}
function ornament(w,D,m){
 let Z=-D+.049,k=w*.512,lo=high+.019,y=1.465,r=.079
 let top=x=>y+r*(1-x*x)
 let A=w-.043
 box(white,0,1.046,Z-.013,2*w-.013,.836,.029)
 // Straight and segmental, not a semicircle. Restrict the photographed
 // tympanum to its actual cutout. Raised mouldings cast their own shade.
 const P=(x,y,zz)=>[[x,y,zz],[0,0,1],.5+.492*x/A,.058+.942*(y-1.188)/.671]
 const crest='prisonFrieze'
 let upper=x=>1.829-.161*x*x
 for(let f of [-1,1]){
   let a=f<0?-A:k,b=f<0?-k:A
   grid(crest,9,8,(u,v)=>{
      let x=mix(a,b,u)
      return P(x,mix(1.184,upper(x/A),v),Z+.034)
   })
   // Small engaged pilasters with yellow shafts in the upper frame
   let X=f*(k+A)*.5
   foot(X,high+.019,Z+.046,1.198,.046,'prisonOchre',false,white)
   box(white,X,1.19,Z+.04,A-k-.016,.022,.09)
   box(white,X,1.306,Z+.018,A-k-.004,.232,.047,'F')
   floret(X,1.311,Z+.036,min(.081,(A-k)*.354),white)
   box(white,f*(A+.013),1.151,Z+.009,.036,1.038,.073)
   box(white,f*(k+.011),1.057,Z+.043,.022,.826,.029)
   box(metal,f*(k-.018),1.054,Z+.043,.029,.821,.046)
   for(let i=0;i<22;i++){
     let h=.686+i*.0356
     ellipsoid(white,f*(k+.014),h,Z+.063,.008,.012,.004,5,3)
   }
 }
 grid(crest,29,7,(u,v)=>{
   let x=k*(u*2-1)
   return P(x,mix(top(x/k),upper(x/A),v),Z+.034)
 })
 for(let [W,T,F,M]of [[A,.034,upper,white],[k,.026,top,white],[k-.016,.018,v=>top(v)-.024,metal]]){
   for(let j=0;j<24;j++){
     let u=j/12-1,v=(j+1)/12-1
     let z=Z+(W===A?.029:.052)
     let a=[u*W,F(u),z],b=[v*W,F(v),z]
     rod(M,a,b,T*.49,7)
     if(W===k)sphere(white,a[0],a[1]+.013,a[2]+.014,.0053,6,4)
   }
 }
 let bottom=lo-.008
 grid(m,24,19,(u,v)=>{
   let s=u*2-1,t=mix(bottom,top(s)-.021,v)
   return [[s*(k-.016),t,Z+.026],[0,0,1],.007+.985*u,.003+.991*(t-bottom)/(top(0)-.021-bottom)]
 })
 // Projecting course above the rear recess and a shallowly lit
 // reveal around the sculpted upper panel.
 let archw=w-.021
 grid(ash,23,5,(u,v)=>{
   let X=u*2-1,Y=upper(X)+.004
   return [[X*archw,mix(Y,1.996,v),Z+.012],[0,0,1],X*archw,v*.331]
 })
 lamp(0,1.828,-D+.336,.122,.244,[1,.812,.542])
 // A stepped sill runs down to the projecting table edge.
 for(let j=0;j<2;j++)box(j===0?white:metal,0,high+.005+.012*j,Z+.089-j*.025,2*k+.031,.014,.127-.032*j)
}
export function altars(){
 // Half widths and steps of three independently fitted bays. From
 // prisonFit.py, the gate planes differ by up to six centimetres.
 let spec=[
  [-1.826,.699,-4.649,.614,'prisonSaints'],
  [-.042,.603,-4.691,.641,'prisonChrist'],
  [1.644,.593,-4.71,.593,'prisonMary']]
 for(let [i,[x,w,z,D,m]]of spec.entries())group(x,0,z,0,()=>{
   let mid=i===1,k=w-.166
   block(vein,-w-.021,w+.018,low-.077,2.291,-D-.399,-D,'',.228)
   if(mid)rockFace(w,-D+.045)
   else{
    for(let b=0;b<3;b++){
      let e=rand(-w*.48,w*.437)
      for(let [a,c] of [[-w,e],[e,w]])box(pick([vein,ash,'ntLight']),(a+c)*.5,low+.154+b*.306,-D+.004,c-a-.003,.301,.05,'',.095)
    }
   }
   box(white,0,low-.065,-D*.5,w*2.005,.131,D+.067,'',.107)
   let a=w+(mid?.076:.006)
   if(mid){
     let top=[[-a,-.011],[a,-.011]]
     for(let j=0;j<=34;j++){
       let f=1-j/17
       top.push([a*f,.273+.264*(.5+.5*cos(PI*f))])
     }
     let bottom=top.map(([x,z])=>[x*.989,z*.977])
     poly('bondsDeep',bottom,-.331,low-.01)
     poly(step,top,low-.037,low)
     poly('honey',top.map(([x,z])=>[x*1.002,z*1.002]),low-.026,low-.014)
     inlaidCross(-.16)
   }else{
     box('bondsDeep',0,-.258,.206,2*a-.04,.151,.421)
     box(step,0,low-.019,.209,2*a+.013,.039,.431)
     box('honey',0,low-.023,.422,2*a+.011,.013,.009)
   }
   for(let f of [-1,1]){
     foot(k*f,low,-.075,slab,.053,'bondsRose',true)
     foot(k*f,low,-D+.136,slab,.051,'bondsRose')
   }
      for(let [y,h,a,r]of [[.557,.027,.008,.046],[.591,.057,.019,.064],[.623,.012,.014,.058],[.637,.017,.023,.081]]){
     box(white,0,y,(r-D)*.5,w*2+2*a,h,r+D,'',.126)
   }
   let n=Math.round(w*2/.044)
   for(let j=0;j<n;j++){
     let xx=w*(2*(j+.5)/n-1)
     ellipsoid(white,xx,.579,.062,.018,.011,.009,6,4)
     ellipsoid(white,xx,.569,.062,.005,.011,.007,6,3)
   }
   grille(0,w,0,i===0)
   ornament(w,D,m)
   let light=i===1?[1,.921,.489]:i===0?[1,.989,.793]:[1,.852,.643]
   for(let f of [-1,1]){
     lamp(f*w*.509,.394,-D*.548,mid?.939:.817,.244,light)
     lamp(f*w*.649,.998,-D+.288,.232,.307,[1,.778,.406])
     box('bondsWax',f*w*.419,.531,-D*.571,.355,.016,.032)
   }
   lamp(.014,1.496,-D+.269,.25,.374,[1,.826,.617])
 })
}
