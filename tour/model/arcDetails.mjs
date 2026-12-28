import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat,withSeed} from './geom.mjs'
import {facing} from './magRoom.mjs'
import {votive} from './fixtures.mjs'
// Photographic quadrilaterals projected onto their measured surroundings.
// The doorway, frieze and two steps are estimated on the plane of the
// external face of the Catholicon from the 11 mm view (arcDoor.py).
for(let m of ['ntThrone','ntDoor','ntPanel','ntTriptych']){
 mat(m,0xfff8ed,m,1,{art:true,glow:m==='ntPanel'?.081:.153,metal:m==='ntDoor'?.086:.039})
}
mat('ntStain',0x533722,'wood',1.033,{metal:.103,variation:1.51})
mat('ntGlass',0x2b221b,'smut',.701,{variation:.805,metal:.043,matte:.171})
mat('ntBrass',0x9b693b,'metal',1.051,{metal:.516})
mat('ntIron',0x49342c,'bronzed',.421,{metal:.642,variation:.713})
const cap='ntBand',dark='ntStain',brass='ntBrass',light='ntLight'
function trim(m,x,y,z,w,h,r,d){
 for(let j of [-1,1]){
    box(m,x+w*.5*j,y,z,r,h+r,d,'K')
    box(m,x,y+h*.5*j,z,w-r,r,d,'K')
 }
}
export function gilded(m,x,y,z,w,h,I=-1){
 group(x,y,z,0,()=>{
  let ornate=I>=0,W=w+.12,H=h+.117
  let K=ornate?.072:.062
  box('walnut',0,0,.015,W,H,.072,'F')
  panel(m,0,0,.054,w+.012,h+.012,.182,ornate?[(I+.007)/3,.003,(I+.993)/3,.997]:[0,0,1,1])
  trim(ornate?'giltshield':dark,0,0,.067,w+K,h+K,K,.064)
  trim(ornate?'gilt':brass,0,0,.081,w+.012,h+.012,.023,.041)
  trim(ornate?'brass':'walnut',0,0,.086,W,H,.027,.044)
  trim(ornate?'karat':'ntBrass',0,0,.092,W-.024,H-.024,.013,.039)
  if(!ornate)return
  for(let j of [-1,1]){
    let N=ceil(w/.036),M=ceil(h/.036)
    for(let i=0;i<N;i++){
      let a=(i+.5)*w/N-.5*w,b=j*(h+K)/2
      rod('giltshield',[a-.011,b-.021,.104],[a+.013,b+.023,.104],.012,5)
    }
    for(let i=0;i<M;i++){
      let a=j*(w+K)/2,b=(i+.5)*h/M-.5*h
      rod('giltshield',[a-.021,b-.012,.104],[a+.021,b+.013,.104],.012,5)
    }
  }
  box(brass,0,-H*.5-.046,-.014,.079,.114,.124)
 })
}
export function arcIcons(){
 // The small central panel is markedly narrower in the procession views.
 let j=0
 for(let [X,Y,W,H]of [[25.81,2.977,.904,1.608],[28.109,2.895,.845,1.408],[30.234,2.938,.904,1.594]]){
   gilded('ntTriptych',X-27.961,Y,.052,W,H,j++)
 }
 // Cable and wall brackets
 rod('ntStain',[-3,4.541,.044],[3.466,4.544,.048],.008,6)
 for(let x of [-1.124,2.081]){
   box('ntWell',x,4.411,.058,.078,.291,.069)
   rod('blackiron',[x,4.27,.087],[x,4.407,.421],.022,5)
   rod('ntIron',[x,4.435,.038],[x,4.466,.376],.016,5)
   rod('iron',[x,4.526,.051],[x,4.45,.339],.007,4)
   cyl('lead',x,4.387,.378,.056,.096,9)
   ellipsoid('fieryWhite',x,4.537,.378,.049,.078,.057,10,6)
   halo(x,4.549,.379,.423,[1,.771,.462],.458)
   lamp(x,4.581,.472,2.885,.854,[1,.894,.789])
 }
}
// Bulb, dark bronze cup, ornamental suspension and lead wires.
export function arcLamp(x,y,z,ceil,lit){
 group(x,y,z,0,()=>{
   let m='ntIron'
   profile(m,0,0,0,[[-.438,.01],[-.396,.058],[-.348,.023],[-.299,.041],[-.272,.033],[-.244,.099],[-.201,.087],[-.161,.146],[-.036,.149],[.011,.211],[.046,.211],[.076,.126],[.114,.138],[.171,.113],[.207,.056]],18)
   for(let h of [-.245,-.158,-.091,.031,.086]){
      let r=h===.031?.207:h<-.211?.095:.148
      cyl('brass',0,h,0,r+.002,.009,21,'')
   }
   disk('ntGlass',0,.207,0,.053,14)
   for(let j=0;j<6;j++){
     let q=tau*j/6
     rod('ntBrass',[.037*sin(q),-.339,.037*cos(q)],[.156*sin(q),-.048,.156*cos(q)],.006,4)
   }
   let Y=lit?.95:.778
   ring(0,.026,0,.193,3,()=>{
      sphere(m,0,0,0,.029,7,5)
      sphere('brass',0,-.047,0,.013,6,4)
      let a=[0,0,0],b=[0,Y,-.193]
      rod('ntIron',a,b,.0069,5)
      for(let i=0;i<12;i++){
         let t=(i+.5)/12
         ellipsoid('ntBrass',0,Y*t,-.193*t,.011,.016,.011,4,3)
      }
   })
   ellipsoid('ntIron',0,Y,0,.086,.057,.089,9,5)
   rod('ntIron',[0,Y,0],[0,ceil-y,0],.011,5)
   if(lit){
     profile('ntBrass',0,.47,0,[[0,.043],[.048,.116],[.09,.107],[.124,.042],[.193,.037]],14)
     cyl('iron',0,.631,0,.046,.259,8)
     sphere('mercury',0,.415,0,.069,10,7)
     halo(0,.429,0,.72,[1,.892,.538],.729)
     lamp(0,.424,.023,3.285,1.158,[1,.849,.558])
   }
 })
}
function door(x,large){
 let w=large?1.213:.901,Y=large?.552:.128,H=large?2.687:1.549
 group(x,Y,.014,0,()=>{
   box('ntGlass',0,H/2-.014,.107,w+.126,H+.08,.221,'K')
   for(let f of [-1,1]){
     let X=f*(w+.116)/2
     box('fossil',X,H*.5,.131,.136,H+.108,.271,'K')
   }
   box('fossil',0,H+.084,.134,w+.244,.156,.267,'K')
   box('ntLight',0,-.069,.138,w+.224,.121,.265)
   if(large){
     panel('ntDoor',0,H*.5,.221,w,H,.139)
     // Geometric raised strapwork tracing the northern leaf.
     for(let v of [.11,.232,.818,.912]){
       box(dark,0,H*v,.23,w,.018,.022)
       for(let j=-3;j<=3;j++)sphere('ntIron',j*.166,H*v,.245,.014,6,4)
     }
     for(let f of [-1,1]){
       let X=f*.292
       trim('ntBrass',X,1.37,.226,.423,1.263,.014,.021)
       for(let j=0;j<3;j++)trim('ntStain',X,.987+j*.375,.23,.283,.277,.011,.016)
       for(let v of [.457,2.331]){
          for(let f0 of [-1,1]){
            let a=X+f0*.123
            for(let q of [-1,1]){
              rod('ntStain',[a-.111,v+.107*q,.233],[a+.111,v-.107*q,.233],.013,5)
            }
          }
       }
     }
     let a=-.342,b=1.423
     ellipsoid('ntIron',a,b,.25,.092,.10,.043,13,8)
     sphere('blackiron',a,b,.318,.048,9,7)
     coil('ntIron',Array.from({length:21},(_,j)=>[a+.081*cos(j*tau/20),b-.096+.111*sin(j*tau/20),.341]),.013,6)
   }else{
     for(let i=-3;i<4;i++){
        let a=i*w/7
        box(i%3?'walnut':'ntStain',a,H*.5,.208,w/7-.003,H-.012,.044)
        for(let j=0;j<7;j++)sphere('blackiron',a,.127+.21*j,.236,.011,5,4)
     }
   }
   let n=large?3:1
   for(let j=0;j<n;j++){
     let w0=large?2.407-j*.344:1.249,v=large?1.103-.271*j:.757
     let ht=(Y-.019)*(j+1)/n
     box(large?'ntBlock':'sienna',0,-Y+.01+ht*.5,v*.5,w0,ht,v,'KB')
     box(large?'ntDark':'ntLight',0,-Y+ht-.027,v*.5,w0+.018,.094,v+.037,'KB')
     box('ntBand',0,-Y+ht+.024,v*.5,w0+.028,.011,v+.061,'KB')
   }
 })
}
function entrance(){
 group(30.537,0,-7.362,PI,()=>{
   for(let h of [5.742,5.878,5.939]){
      box('fossil',-.338,h,.087,6.161,h===5.742?.238:.076,h===5.742?.185:.231)
   }
   block('ntBlock',-3.197,-2.846,.01,8.866,-.684,.064)
   for(let i=0;i<8;i++)box('fossil',-2.704+i*.701,5.491,.112,.695,.289,.057,'K')
   door(1.843,true)
   door(-2.239,false)
   gilded('ntPanel',-1.061,3.523,.068,3.819,2.884)
   for(let a of [-2.748,.619]){
     rod('iron',[a,4.921,.069],[a,5.262,.077],.008,5)
     box('iron',a,5.277,.079,.034,.047,.05)
   }
 })
}
function grille(X,Y,W,H,e){
 let q=.006
 group(X,Y,.106,0,()=>{
   windowArch(0,.02,.039,W,H,{q,m:'ntWell',glass:'ntGlass',trim:.053,nx:0})
   const R=W/2
   for(let j=-2;j<=2;j++){
       let k=j*.337*R,h=H-R+sqrt(R*R-k*k)
       box('blackiron',k,h*.5,.139,.024,h,.037)
   }
   let n=floor((H-R*.691)/.256)
   for(let j=0;j<n;j++){
      let h=.146+j*.256
      box('blackiron',0,h,.134,W+.038,.02,.03)
   }
   if(!e)return
   for(let f of [-1,1]){
     let x=f*(W*.5+.207)
     box('fossil',x,.5*(H-.18),.201,.337,H-.118,.331)
     for(let [Y,W,H,D] of [[.046,.38,.081,.371],[.145,.451,.068,.359],[1.113,.36,.049,.371],[1.226,.424,.192,.395],[1.342,.483,.057,.412]])box('ntBand',x,Y,.209,W,H,D)
     for(let y of [1.426,1.486]){
       rod('ntBand',[f*.991,y,.186],[0,y+.391,.186],.069,6)
     }
     tri('ntLight',[0,1.374,.254],[f*1.051,1.374,.254],[0,1.889,.254])
   }
   for(let i=0;i<3;i++)box('fossil',0,-i*.086,.174,2.118-i*.134,.113,.439)
   cruciform('blackiron',0,1.904,.199,.215,.143,.038,true)
 })
}
function portal(){
 group(33.675,0,-9.662,-PI/2,()=>{
   facing(-5.679,-1.971,.098,8.875,.031,.426,.646,.837,['ntBlock','ntSkin','ntLight'])
   block('ntBlock',-5.697,-1.894,.023,9.239,-.573,.027)
   gilded('ntThrone',-3.255,3.949,.113,1.193,1.911)
   // Backrests and two tiers of weathered stone benches
   for(let j=0;j<3;j++){
     let a=-4.612+1.046*j
     box('ntLight',a,.343,.189,1.017,.373,.331,'K')
     box('ntBlock',a,.186,.387,1.022,.29,.638,'B')
     box('sienna',a,.392,.429,1.018,.191,.682)
     box('ntLight',a,.487,.421,1.026,.033,.716)
     box('ntLight',a,.718,.18,1.028,.148,.203)
     for(let i of [-1,1])box('ntDark',a+i*.34,.605,.143,.091,.122,.069)
   }
   for(let i=0;i<2;i++)box('ntBand',-3.451,1.03+i*.044,.101,3.332,.043,.24,'K')
   for(let j of [-1,1]){
      box('ntBlock',j*1.964,1.595,.028,.224,3.206,.207,'K')
      box('ntLight',j*1.978,3.099,.064,.389,.171,.314)
      box('ntLight',j*1.986,.508,.087,.345,.982,.368)
      grille(j*1.267,5.087,.814,1.769,false)
   }
   grille(0,5.116,1.062,1.597,true)
   archBand('ntLight',0,3.149,.117,1.891,.258,.239,-.28,32,0,1,'K')
   for(let j=0;j<17;j++){
     tint(rand(.937,1.08),()=>archBand('ntLight',0,3.149,.244,1.889,.254,.038,-.28,3,(j+.014)/17,(j+.985)/17,'K'))
   }
   box('ntBand',0,4.917,.09,4.046,.076,.233)
   lamp(-1.492,5.267,2.326,4.537,.699,[1,.941,.867])
 })
 arcLamp(31.551,3.759,-10.126,8.988,true)
 arcLamp(32.669,3.29,-9.679,8.614,false)
}
export function arcDetails(){
 withSeed(7263,()=>{entrance();portal()})
}
