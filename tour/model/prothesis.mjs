import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,map} from './geom.mjs'
import {coord,rect,h} from './latin.mjs'
import {capital} from './capital.mjs'

const stone='calPillar',cap='sugar',buff='calPaper',g='latBright',dark='latDark',b='latBronze',edge='calBrass'
const amber=[1,.798,.538]
function projected(key,a,b,c,d,z,z0,t=1){
 tint(t,()=>grid(key,24,18,(u,v)=>{
   let p=[mix(a,b,u),mix(c,d,v),z]
   return [p,[0,0,1],...coord(key,map(p[0],p[1],z0)).map(s=>clamp(s,.003,.997))]
 }))
}
function hangingFrame(x0,x1,y0,y1,z,f=.76){
 let w=x1-x0,h=y1-y0
 for(let [v,r,d,m] of [[.019,.041,.039,dark],[.011,.026,.045,b],[.017,.011,.05,g],[-.001,.007,.049,edge],[.031,.006,.054,'whitegold']]){
  for(let i of [-1,1]){
    let x=x0+w/2+i*(w/2+v*f),y=y0+h/2+i*(h/2+v*f)
    box(m,x,y0+h/2,z+d*f*.287,r*f,h+(2*v+r)*f,d*f,'K')
    box(m,x0+w/2,y,z+d*f*.287,w+(2*v-r)*f,r*f,d*f,'K')
  }
 }
}
function northTablet(){
 // Lettering and the little octagonal tablet are set on two
 // distinct planes. The photograph was registered to the main slab.
 const mat='golBookend'
 block(stone,36.139,37.463,5.105,5.883,11.937,12.131,'BK')
 block(cap,36.134,37.36,5.127,5.751,12.082,12.146,'BKR')
 for(let y of [5.122,5.139,5.172,5.188]){
   let M=y===5.139?edge:y===5.172?g:dark
   box(M,36.763,y,12.164,1.227,.016,.038,'K',.182)
 }
 box(cap,36.154,5.442,12.151,.043,.616,.022)
 panel('golNorthSlab',36.752,5.46,12.148,1.223,.58,.105)
 const x=36.363,y=5.551
 for(let i=0;i<8;i++){
    let a=(i+.5)*PI*.25,j=(i+1.5)*PI*.25
    let p=(r,t,z)=>[x+.113*r*cos(t),y+.149*r*sin(t),z]
    for(let [r,R,d,e,m] of [[1.031,1.032,.15,.187,stone],[1.032,.983,.187,.198,buff],[.983,.897,.198,.198,cap],[.897,.831,.198,.189,buff]]){
       quad(m,p(r,a,12+d),p(r,j,12+d),p(R,j,12+e),p(R,a,12+e))
    }
    let A=p(.865,a,12.192),B=p(.865,j,12.192),D=[x,y,12.192]
    let f=l=>coord(mat,[l[0],l[1],12.134])
    tint(1.386,()=>tri(mat,D,A,B,f(D),f(A),f(B)))
 }
}
function southTablet(){
 // Horizontal icon above the southern floor case. Independently
 // measured in the wide photograph from the foot of the cross.
 let key='golTwoStones'
 group(0,0,0,PI,()=>{
   let a=-37.295,r=-35.938
   block(stone,-37.411,-35.818,5.104,5.352,-16.487,-16.345,'BK')
   block(cap,a-.062,r+.048,5.34,5.882,-16.417,-16.354,'KB')
   box(buff,a,5.615,-16.355,.083,.536,.112,'KB')
   box(cap,r,5.61,-16.36,.078,.537,.132,'KB')
   box(buff,(a+r)*.5,5.878,-16.358,r-a+.08,.051,.116,'KB')
   panel('golSouthSlab',-36.579,5.23,-16.342,1.547,.221,.106)
   box(g,(a+r)*.5,5.126,-16.335,r-a+.229,.019,.035,'K')
   let x0=-37.185,x1=-36.037
   projected(key,x0,x1,5.388,5.821,-16.342,-16.358,1.784)
   hangingFrame(x0,x1,5.388,5.821,-16.34,.983)
   box('calLight',(a+r)/2,5.349,-16.359,r-a+.083,.045,.085)
 })
}
function servingTable(){
 // West-facing side of the prothesis. The altar is set at right
 // angles to the long axis of the main chapel.
 let x=36.394,z=11.451,H=5.852
 box('sugar',x,5.725,z,.984,.062,1.252)
 box('calPaper',x,H-.056,z,1.088,.11,1.324,'B')
 for(let t of [-1,1]){
   for(let u of [-1,1]){
     let X=x+.382*t,Z=z+.523*u
     group(X,0,Z,0,()=>{
       box(stone,0,h+.029,0,.202,.063,.201,'B')
       profile(stone,0,h+.052,0,[[0,.109],[.029,.108],[.044,.086],[.072,.093],[.148,.08],[.647,.077],[.708,.076],[.71,.09,b],[.737,.089],[.753,.074]],19)
       capital(h+.787,.076,.243,.253,stone,false)
       box(buff,0,h+1.021,0,.248,.061,.245,'BT')
     })
   }
 }
 // Pierced stone grille and lower fillets.
 box('porphBase',36.257,5.188,z,.153,.993,.912)
 for(let m of [0,1,2])for(let f of [-1,1]){
   box(m===1?b:cap,36.173,5.185,z+(.395-m*.022)*f,.032,.962,.019)
   box(m===1?b:cap,36.173,5.185+(.456-m*.026)*f,z,.032,.017,.788)
 }
 for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){
   let a=[36.155,5.188+j*.111,z+i*.131]
   for(let k=0;k<4;k++){
     let p=angle=>[a[0],a[1]+sin(angle)*.057,a[2]+cos(angle)*.071]
     rod(buff,p(k*PI/2),p((k+1)*PI/2),.008,5)
   }
   ellipsoid(cap,...a,.026,.018,.018,6,4)
 }
 // Inscription continues around the south edge.
 tint(1.92,()=>grid('golTurn',40,6,(u,v)=>{
    let x=mix(245,513,u+.031*u*(1-u)),y=mix(1218-6*u,1188-7*u,v)
    return [[35.852+1.085*u,5.741+.108*v,12.116],[0,0,1],x/1280,1-y/1912]
 }))
 group(35.848,0,z,-PI/2,()=>{
    // Only the right end is legible in the close view. Continue the
    // plain stone at the end behind the pier.
    tint(1.153,()=>grid('golShelterView',55,5,(u,v)=>{
       let t=u+.106*u*(1-u)
       let x=233+396*t,y=mix(973-133*t,878-95*t,v)
       return [[mix(-.258,.659,u),5.743+v*.109,0],[0,0,1],x/1280,1-min(y,958)/960]
    }))
 })
 box('latSatin',36.377,H+.006,z,.987,.013,1.202)
 for(let f of [-1,1]){
   box(g,36.397,H+.013,z+f*.565,.96,.004,.016)
   box(g,36.397+f*.44,H+.013,z,.018,.004,1.098)
 }
 const m='golOffer'
 group(36.858,0,11.452,-PI/2,()=>{
   box('velvetsouth',0,6.381,-.086,1.342,1.171,.134,'KTB')
   box(dark,0,6.489,.002,.859,1.217,.055)
   // Shallow fluting uses the edges of the metal surround.
   tint(1.225,()=>grid(m,71,79,(u,v)=>{
      let a=.5-abs(u-.5),d=.007*sin(u*38+v*23)*sin(v*55-u*6)+.018*min(1,a*14)
      let n=unit([-.136*cos(u*38+v*23)*sin(v*55-u*6),-.24*cos(v*55-u*6)*sin(u*38+v*23),1])
      return [[.858*(u-.5),5.902+.989*v,.036+d],n,u,v]
   }))
   for(let i=0;i<4;i++){
     let y=5.908+i*.018
     box(i%2?g:dark,0,y,.045,.902,.017,.121)
   }
   for(let i of [-1,1])box('silvered',.405*i,6.184,.056,.013,.425,.034)
   let w=.234
   for(let f of [-1,1]){
      box(b,f*w,6.344,.069,.016,.22,.026)
      box(g,0,6.344+f*.115,.069,.498,.013,.026)
   }
   box('silvered',0,6.092,.063,.859,.011,.025)
 })
 // A single taper seen to the left of the silver panel.
 profile('latAg',36.153,H+.021,11.329,[[0,.072],[.011,.069],[.023,.044],[.059,.017],[.075,.032],[.118,.018],[.172,.015],[.185,.04],[.196,.013],[.248,.017],[.267,.047],[.276,.041]],16)
 cyl('latBright',36.153,H+.294,11.329,.011,.343,9)
 lamp(36.483,6.514,z,.518,.368,[1,.858,.701])
 lamp(35.678,6.779,z,.382,.463,amber)
}

function canopy(){
 for(let [X,Z] of [[36.045,10.988],[36.719,11.021],[36.768,11.963],[36.035,11.974]]){
   group(X,5.861,Z,0,()=>{
     for(let t of [0,.935]){
       box('porphBase',0,t+.044,0,.155,.093,.158)
       box(b,0,t+.002,0,.168,.009,.175)
       box(g,0,t+.092,0,.169,.009,.172)
       ring(0,t+.047,0,.079,4,()=>{
          for(let f of [-1,1])for(let i=0;i<5;i++){
            let a=i/4
            ellipsoid(i%3?g:edge,.052*a*f,.021*a*a-.017,.003,.014,.009+.006*sin(a*6.76),.007,7,4)
          }
       })
     }
     tube(buff,0,.105,0,.056,.051,.829,20)
     cyl(dark,0,.088,0,.065,.03,20)
     cyl(g,0,.106,0,.061,.017,24)
     cyl(b,0,.91,0,.061,.027,24)
     cyl(g,0,.906,0,.064,.008,24)
   })
 }
 const a=35.953,r=36.833,s=6.917,t=7.587
 box('rood',36.396,7.223,11.482,.894,.661,1.139,'T')
 box(b,36.397,6.898,11.464,.909,.033,1.183,'T')
 box('latIron',36.392,6.876,11.482,.801,.022,.993,'T')
 projected('golTurn',a+.045,r-.044,s+.041,t-.034,12.064,12.061,1.646)
 hangingFrame(a+.045,r-.044,s+.041,t-.034,12.061,1.039)
 box('velvet',36.425,7.738,11.433,.848,.363,1.067,'TB')
 box('latDark',36.4,7.753,11.969,.844,.421,.152,'BT')
 // The inscription above the little panel curves under the arch.
 tint(1.438,()=>grid('golTurn',32,6,(u,v)=>{
    let p=[36.033+.731*u,7.617+.026*sin(PI*u)+.213*v,12.051]
    let q=coord('golTurn',[p[0],p[1],12.063])
    return [p,[0,0,1],...q.map(s=>clamp(s,.0004,.992))]
 }))
 for(let y of [7.6,7.849]){
   let line=Array.from({length:25},(_,i)=>[36.024+.756*i/24,y+.03*sin(PI*i/24),12.067])
   coil(b,line,.018,6)
   coil(g,line.map(([x,y,z])=>[x,y,z+.017]),.004,4)
 }
 for(let x of [36.016,36.788])box(g,x,7.737,12.065,.027,.26,.03)
 // Carved outline and pleated curtain on the west fascia.
 group(35.94,0,11.464,-PI/2,()=>{
   const bottom=u=>6.879+.247*(1-u*u)**2
   for(let [y,m,w,d] of [[0,edge,.023,.038],[.068,g,.024,.097],[.202,dark,.051,.059],[.273,b,.036,.082],[.306,buff,.039,.09],[.348,g,.018,.115]]){
     let line=Array.from({length:41},(_,i)=>{let u=i/20-1;return [u*.586,bottom(u)+y,d]})
     coil(m,line,w,7)
   }
   grid('calPaper',100,8,(u,v)=>{
     let k=2*u-1,angle=15.64*PI*k
     return [[.587*k,bottom(k)+.254*v+.019*cos(angle),.052+.024*cos(angle)],unit([.749*sin(angle),-.24,1]),u,v]
   })
   for(let i=-7;i<=7;i++){
      let a=i/7.82
      rod(edge,[.586*a,bottom(a)+.057,.085],[.586*a,bottom(a)+.23,.085],.0076,6)
      ellipsoid(g,.586*a,bottom(a)+.012,.076,.027,.032,.014,7,5)
   }
   box(dark,-.047,7.562,-.061,1.202,.716,.128,'BKT')
   // Small crossed leaves and birds face the centre.
   for(let f of [-1,1]){
      for(let j=0;j<14;j++){
         let s=j/13,a=.042+.506*s
         ellipsoid(g,a*f,7.613+.17*sin(PI*.932*s),.018,.029,.061-.034*s,.026,8,5)
      }
      ellipsoid(b,.347*f,7.523,.037,.103,.069,.035,12,6)
      ellipsoid(g,.26*f,7.609,.052,.037,.037,.029,9,5)
      rod(b,[.316*f,7.553,.041],[.265*f,7.608,.052],.031,8)
      rod(g,[.25*f,7.612,.054],[.187*f,7.584,.067],.016,6,.003)
   }
 })
}
function passage(){
 // The west jamb and a square lintel open into the raised gallery.
 // Only the portion visible from the chapel is reconstructed.
 block('adamPlaster',33.186,33.891,4.544,9.811,10.434,12.024,'BT')
 block('ash',35.064,36.803,4.629,7.696,10.573,10.808,'BTK')
 block('inner',36.901,37.124,4.608,8.271,10.486,12.028,'BT')
 block('ash',33.724,35.713,6.631,8.114,10.309,10.765,'TK')
 block('basilica',33.691,35.176,6.635,7.059,10.243,10.858,'T')
 for(let i=0;i<4;i++)box('bedjoint',33.831+i*.364,6.855,10.858,.009,.424,.009,'KB')
 block('fossil',34.987,35.385,6.432,6.648,10.339,10.922,'K')
 for(let j=0;j<8;j++)box('basilica',35.034+j*.051,6.542,10.916,.032,.135,.025)
 for(let i=0;i<5;i++){
   let y=h+.39*i
   block('basilica',35.062,35.652,y,y+.382,10.351,10.878,'KT')
   box('grout',35.347,y+.386,10.862,.57,.014,.027)
 }
 // Broken face of the old masonry under the lamp. A continuous
 // profile instead of isolated stones where the wall has been cut back.
 let pts=[[35.29,7.058],[35.383,6.899],[35.388,6.69],[35.476,6.651],[35.472,6.517],[35.523,6.47],[35.613,6.128],[35.683,6.029],[35.701,5.791]]
 let side=i=>[pts[i][0],pts[i][1],10.913+.023*sin(i*16)]
 for(let i=0;i<pts.length-1;i++){
   let P=side(i),Q=side(i+1)
   let A=[35.13,P[1],10.911],B=[35.13,Q[1],10.911]
   quad('basilica',A,B,Q,P,.101)
   quad('shellstone',P,Q,[Q[0],Q[1],10.799],[P[0],P[1],10.799],.082)
 }
 // Small framed inscription to the left of the prothesis.
 box('rood',35.733,6.875,10.814,.53,.957,.033,'K')
 tint(2.053,()=>panel('golShelter',35.735,6.878,10.836,.47,.889,.138,rect('golShelter',[212,807,275,1101])))
 hangingFrame(35.506,35.967,6.434,7.318,10.835,.694)
 block('ash',33.306,35.786,7.346,8.442,10.144,11.956,'KT')
 block('ash',35.377,37.008,7.897,8.449,10.194,12.005,'KT')
 block('basilica',33.284,33.874,4.516,8.16,10.104,10.644)
 block('fossil',32.224,33.393,4.532,8.16,9.472,11.031)
 block('fossil',33.261,37.256,4.534,8.616,7.287,7.955)
 block('fossil',36.785,37.244,4.531,8.613,7.447,10.671)
 block('inner',32.448,36.961,8.011,8.318,7.375,10.819)
 block('floor',32.249,37.059,4.251,4.664,7.398,10.661)
 block('calPillar',33.31,36.888,4.639,4.668,10.27,10.708)
 block('rough',32.176,33.354,4.326,8.311,7.31,10.572)
 for(let i=0;i<18;i++)for(let j=0;j<11;j++){
   box((i+j)%2?buff:dark,33.188+i*.189,4.666,8.133+j*.189,.188,.008,.188,'BLRKF')
 }
 group(33.399,0,7.963,0,()=>{
    box('porphBase',-.063,5.964,-.032,1.065,1.929,.203,'K')
    for(let i of [-1,1]){
       cyl('basilica',.52*i,4.656,0,.117,1.696,15,'')
       capital(6.346,.126,.496,.45,'aspen',false)
       box('calPillar',i*.535,6.87,.02,.441,.106,.384)
    }
    box('inner',0,7.51,-.039,1.422,1.136,.151,'KT')
    lamp(-.056,6.149,.295,1.62,1.03,[.543,.786,1.])
    box('walnut',1.125,5.137,.084,.729,.925,.146,'BK')
    ellipsoid('calRedWood',1.119,5.191,.164,.163,.163,.008,17,11)
 })
 lamp(34.543,5.489,9.559,1.011,1.127,[1,.659,.438])
 // Two small devotional panels on the return.
 let key='golBookend'
 for(let [y,l,t,r,d] of [[6.061,157,305,218,366],[6.506,161,222,221,285]]){
   let x=36.382,z=10.921
   box(b,x,y,z-.031,.566,.453,.063)
   tint(1.124,()=>panel(key,x,y,z+.003,.511,.401,.081,rect(key,[l,t+116,r,d+116])))
   hangingFrame(x-.257,x+.257,y-.2,y+.2,z+.002,.672)
 }
}
export function prothesis(){
 withSeed(1925781,()=>grain(.337,()=>{
    passage()
    tag('furnish',()=>{
       servingTable();canopy();southTablet();northTablet()
    })
 }))
}

