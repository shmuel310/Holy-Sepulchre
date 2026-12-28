import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

// South of the parvis. Estimated against the steps and west apses in
// R. Botev and C. Yunker's photographs and checked from the Redeemer.
// The tower is seen from outside. Blind niches and deep reveals are mesh.
const r=1.472, z=r, y0=15.51, spring=17.144, y1=18.762, band=21.684, deck=25.34, roof=27.324
function dentils(x,y,z,R,n=22,whole=false,q=.086){
 let h=whole?tau:PI
 for(let j=0;j<n;j++){
  const p=(s,w,d)=>{
    let [u,v]=whole?[w*cos(s*h),w*sin(s*h)]:arc(w,q,s)
    return [x+u,y+v,z+d]
  }
  let a=j/n,b=(j+.917)/n,c=(a+b)*.5
  let A=p(a,R,0),B=p(b,R,0),C=p(b,R+.102,0),D=p(a,R+.102,0),E=p(c,R+.051,.084)
  tri('field',A,D,E);tri('field',D,C,E);tri('field',C,B,E);tri('field',B,A,E)
 }
}
function inset(j){
 let north=j===2,south=j===0,back=j===3
 const niche=(x,y,R,h,q,w=2*r)=>{
  archWall('minaret',x,y,z-.112,w,h+.523+R,.224,R,h,q,14,'BKT')
  tint(.878,()=>frame('minaretStone',x,y,z-.11,R,h,.102,.186,q,12))
 }
 // Arched vertical slit with a string of projecting lozenges across four walls.
 let R=.511,q=.091
 let H=spring-y0
 niche(0,y0,R,H,q)
 block('minaret',-r,r,spring+.523+R,y1,z-.208,z,'BKT')
 let through=j!==3
 if(through){
   let x=south?-.09:0
   box('night',x,y0+.749,z-.206,.198,.779,.048,'K')
   for(let f of [-1,1])box('minaretTrim',x+f*.145,y0+.746,z-.189,.083,.832,.092,'K')
 }
 archBand('field',0,spring,z+.016,R,.201,.098,q,15,0,1,'K')
 archBand('minaretStone',0,spring,z+.029,R+.193,.108,.13,q,16,0,1,'K')
 dentils(0,spring,z+.095,R+.195,23,false,q)
 for(let f of [-1,1]){
   box('minaretTrim',f*1.139,spring+.037,z+.036,.73,.113,.111,'K')
   for(let k=0;k<7;k++){
    let x=f*(.808+.104*k)
    tri('field',[x-.048,spring-.016,z+.094],[x+.048,spring-.016,z+.094],[x,spring+.085,z+.156])
    tri('dressing',[x-.048,spring-.016,z+.094],[x,spring+.085,z+.156],[x-.043,spring+.096,z+.094])
    tri('dressing',[x+.048,spring-.016,z+.094],[x+.043,spring+.096,z+.094],[x,spring+.085,z+.156])
   }
 }
 if(north||south){
   // North: two small lights and a trefoil recess. South: small high window.
   if(north){
    const l=.645
    archWall('minaret',0,y1,z-.112,2*r,band-y1,.224,.584,1.465,.061,18,'KBT')
    tint(1.072,()=>block('minaret',-l,l,y1,y1+2.32,z-.141,z-.09,'KBT'))
    for(let i of [-1,1]){
     let x=i*.146
     windowArch(x,y1+.35,z-.067,.207,.749,{nx:0,n:7,q:.085,m:'minaretTrim',trim:.041,glass:'night'})
     cyl('dressing',i*.56,y1,z-.049,.075,1.53,8)
     profile('field',i*.56,y1+1.48,z-.041,[[0,.082],[.12,.13],[.14,.11],[.18,.144]],8)
    }
    for(let k=0;k<2;k++)frame('minaretTrim',0,y1+1.454,z-.023+.067*k,.558-k*.084,.091,.082,.152,.113,10)
    for(let t of [-1,1]){
     mould('dressing',t*.238,y1+1.699,z+.016,.216,.043,.04,12,4)
     for(let x of [.15,.37,.581])profile('dressing',x*t,y1+1.835-.27*x,z+.008,[[0,.024],[.164,.09],[.252,.061]],5)
    }
   }else{
    block('minaret',-r,r,y1,band,z-.214,z,'KBT')
    box('minaretStone',0,y1+.787,z,.794,.926,.101,'K')
    box('cityglass',0,y1+.759,z+.042,.526,.625,.053,'K')
    for(let y of [.546,.672,.801,.932])box('citydark',0,y1+y,z+.073,.523,.029,.014)
   }
 }else{
   for(let f of [-1,1]){
    let W=.676,x=f*.362
    // Paired recessed arches, only one with a window.
    niche(x,y1,.309,1.438,.346,W)
    if(f==1&&!back||f==-1&&back)box('night',x,y1+.886,z-.202,.231,.773,.054,'K')
    block('minaret',x-W*.5,x+W*.5,y1+2.27,band,z-.213,z,'KBT')
    let a=.697
    block('minaret',...f<0?[-r,-a]:[a,r],y1,band,z-.224,z,'KBT')
   }
   box('minaret',0,y1+.921,z-.068,.081,1.911,.194,'K')
   box('minaret',0,y1+2.397,z-.084,.076,1.057,.168,'K')
 }
 // Annular boss and square ventilation slot turned on its point.
 let Y=23.614
 block('minaret',-r,r,band,deck-.015,z-.174,z,'KBT')
 const A=[0,22.995,z+.015],B=[-.122,22.867,z+.015],C=[0,22.74,z+.015],D=[.122,22.867,z+.015]
 quad('cityglass',A,B,C,D)
 for(let [a,b] of [[A,B],[B,C],[C,D],[D,A]])rod('minaretStone',a,b,.014,4)
 dentils(0,Y,z+.023,.308,21,true)
 rod('field',[0,Y,z-.024],[0,Y,z+.03],.32,19,.312,true)
}

function gallery(){
 // Eight projecting facets, supported on triplets of stepped brackets.
 const e=2.251
 ring(0,deck-.089,0,e,8,(i)=>{
  for(let k of [-1,0,1]){
   let x=k*.591
   let deep=i%2?1.181:.846
   let down=i%2?.614:.744
   let shape=[[.137,0],[.174,-.153],[.239,-.191],[.355,-.213],[.463,-.464],[.593,-.512],[.669,-down],[deep,-down],[deep,0]]
   let A=shape.map(([d,y])=>[x-.129,y,-d]),B=A.map(([x,y,z])=>[x+.258,y,z])
   for(let j=0;j<A.length-1;j++){
    let u=j+1
    tint(j==1||j===4?.877:1,()=>quad('minaretTrim',A[j],A[u],B[u],B[j]))
    if(j){
     tri('minaret',A[0],A[u],A[j])
     tri('minaret',B[0],B[j],B[u])
    }
   }
   box('minaretTrim',x,.014,-.398,.356,.148,.641,'BT')
  }
 })
 const c=cos(PI/8),R=e/c
 profile('dressing',0,deck,0,[[0,r],[0,R-.111],[.085,R],[.182,R],[.222,R-.058],[.222,1.109]],8,PI/8)
 ring(0,deck+.209,0,e-.087,8,j=>{
  let w=(e-.087)*.828427
  for(let k=1;k<10;k++)box('citydark',(k/10-.5)*w,.518,0,.022,1.036,.023,'BT')
  for(let y of [.065,1.036])box('cityblue',0,y,0,w,.037,.037,'LR')
  for(let y of [.04,.225,1.48,1.665])box('cityblue',w*.5,y,0,.103,.063,.103,'B')
  box('cityblue',w*.5,.857,0,.075,1.781,.081,'B')
  if(j%2===1)box('rail',-w*.5+.214,.769,-.006,.029,1.551,.028)
  if(j===4||j===0)for(let k of [-1,1]){
   let a=.46
   let Y=k>0?1.281:.706
   rod('citydark',[.346,Y,-.861],[.346,Y,-.567],.124,10,.243,true)
   rod('cityglass',[.346,Y,-.58],[.346,Y,-.538],.225,10,.203,true)
  }
 })
 // Round stairs enclosure and small projecting metal canopy.
 tube('minaretTrim',0,deck+.207,0,1.293,1.269,1.942,24,'T')
 ring(0,deck+.212,0,1.274,4,j=>{
   if(j===1||j===3)box('cityglass',0,.823,-.007,.706,1.643,.076)
   if(j===2)rod('cityglass',[0,.561,-.031],[0,.561,.021],.103,8,.111,true)
 })
 profile('cityblue',0,roof,0,[[.393,1.183],[0,R+.076],[.091,R+.066],[.486,1.203]],8,PI/8)
 ring(0,roof+.468,0,0,8,()=>{
   rod('rail',[0,.008,1.128],[0,-.356,R+.047],.022,5)
   for(let k of [-1,0,1])rod('citydark',[k*.422,-.019,1.172],[k*.936,-.371,R-.167],.024,4)
 },PI/8)
}
function lantern(){
 const y=roof+.412,q=PI/8, r=.993, W=2*r*Math.tan(q),D=1.429
 tube('minaretTrim',0,y-.017,0,1.072,1.072,.169,8,'B',q)
 tube('minaretStone',0,y,0,.867,.874,D+.34,16)
 ring(0,y+.133,0,r,8,i=>{
  archWall('minaretTrim',0,0,-.117,W,D,.243,.272,.874,.231,9,'BKT')
  if(!(i%2))archBand('minaret',0,.877,.037,.274,.108,.101,.215,10,0,1,'K')
  if(i===0||i===4)panel('night',0,.707,-.118,.164,.231)
  if(i===1||i===3){
    panel('cityglass',0,.423,-.114,.462,.794)
    box('minaretStone',0,.236,.048,.671,.136,.216)
  }
 })
 profile('minaret',0,y+1.53,0,[[0,1.082],[.133,1.063],[.154,1.127],[.229,1.127],[.262,1.069],[.263,.632]],8,q)
 ring(0,y+1.532,0,.989,8,i=>{
   for(let k=-3;k<=3;k++){
    group(k*.119,.031,.028,.475,()=>box('dressing',0,0,0,.079,.125,.139))
   }
 })
 profile('minaret',0,y+1.76,0,[[0,.798],[.191,.798],[.319,.757],[.428,.678],[.586,.587],[.596,.647],[.672,.635],[.676,.547],[.863,.476],[.967,.362],[1.034,.215],[1.061,.08],[1.074,.006]],20)
 profile('citydark',0,y+2.799,0,[[0,.108],[.107,.072],[.158,.049],[.182,.094],[.269,.076],[.306,.044],[.414,.047]],11)
 group(0,y+3.379,0,.268,()=>{
  // Open crescent, points turned up.
  const shape=t=>[.135*sin(t),-.135*cos(t),0]
  for(let i=0;i<22;i++){
   let a=-2.535+5.07*i/22,b=a+5.07/22,h=t=>.004+(1+cos(t*PI/2.535))*.022
   rod('citydark',shape(a),shape(b),h(a),6,h(b))
  }
 })
}
export function omar(){
 group(11.159,0,58.827,-.021,()=>{
   block('minaretStone',-r-.073,r+.073,0,10.03,-r-.073,r+.073,'B')
   block('minaret',-r,r,10,15.549,-r,r,'BT')
   block('minaretStone',-r+.232,r-.232,y0-.086,deck,-r+.232,r-.232,'B')
   for(let [y,w,h] of [[y0-.089,.049,.063],[y0,.091,.118],[y1,.062,.083],[band,.097,.111],[band+.111,.037,.038]]){
     box('minaretTrim',0,y,0,2*(r+w),h,2*(r+w))
   }
   box('citydark',.064,11.523,r+.031,.632,1.403,.067,'K')
   box('cityblue',.064,11.523,r+.074,.443,1.097,.063,'K')
   ring(0,0,0,0,4,inset)
   gallery()
   lantern()
 })
}


// Buildings beyond the southern enclosure. Photographs of the dome
// from the parvis, from the roof and from the Redeemer give good relative
// proportions. Its centre is an estimate: not enough common control is
// visible here to determine the position in the church's survey frame.
function prayerHall(){
 const m='minaretStone',pale='minaretTrim',base='minaret'
 const y=16.076,r=3.571
 group(2.588,0,65.266,-.064,()=>{
   // Closed base and a semicircular dome above the east and north lunettes.
   box(m,0,11.158,0,7.169,6.295,7.003,'BT')
   tube('cityash',0,13.052,0,r-.081,r+.007,y-13.052,30,'T')
   for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
    let z=3.347
    archWall('minaretStone',0,11.213,z-.227,7.312,4.77,.651,2.823,1.092,.079,20,'KB')
    archBand('twrAsh',0,12.296,z+.077,2.804,.174,.209,.079,18,0,1,'K')
    for(let f of [-1,1]){
     let x=f*3.343
     box(base,x,11.271,z,.823,6.192,.851,'B')
     box(pale,x,14.384,z,.976,.132,.883)
     box(m,x,14.729,z,.839,.654,.779)
     box(pale,x,15.103,z,1.063,.14,.947)
     let pts=[[-.473,.421],[.473,.421],[.473,-.421],[-.473,-.421]]
     for(let j=0;j<4;j++){
      let P=(k,y,s)=>[x+pts[k%4][0]*s,y,z+pts[k%4][1]*s]
      quad(m,P(j,15.147,1),P(j+1,15.147,1),P(j+1,15.684,.594),P(j,15.684,.594))
     }
     box(pale,x,15.684,z,.617,.096,.551)
     sphere('citywall',x,15.882,z,.166,8,5)
     for(let k=-1;k<=1;k++)box('dressing',x+k*.24,14.651,z+.412,.117,.558,.074,'K')
    }
    for(let k=-1;k<=1;k++){
     let x=k*1.65
     windowArch(x,10.436,3.611,.919,1.814,{m:'dressing',glass:'cityglass',q:.005,nx:0,trim:.064,n:10})
     box('citylime',x,10.926,3.631,.855,.937,.036)
     for(let j=-2;j<=2;j++){
      let u=j*.158,v=1.347+sqrt(.21-u*u)
      box('rail',x+u,10.469+.5*v,3.695,.031,v,.03,'BT')
     }
     for(let u of [0,1])box('rail',x,10.492+1.255*u,3.689,.932,.066,.084)
    }
    const front=3.602
    // Limewash in the blind tympanum surrounding the trefoil.
    tint([1.024,.981,.896],()=>tympanum('minaret',0,12.309,front,2.804,.079,24))
    archBand('citywall',0,12.309,front+.029,2.81,.114,.163,.079,24,0,1,'K')
    box('dressing',0,12.343,front+.023,5.734,.121,.09,'K')
    for(let [k,l] of [[0,.312],[-.338,-.24],[.338,-.24]]){
      let Y=13.567+l
      rod('citydark',[k,Y,front+.038],[k,Y,front+.097],.394,12,.396,true)
      rod('cityblue',[k,Y,front+.109],[k,Y,front+.13],.354,12,.346,true)
      box('tar',k,Y,front+.139,.023,.689,.021)
      box('tar',k,Y,front+.137,.704,.024,.023)
    }
    for(let j=-5;j<=5;j++){
     let X=.53*j
     tint(rand(.55,1.068),()=>box('cityash',X,15.812,3.11,.529,.199,1.134,'KBT'))
    }
   })
   profile(pale,0,y-.131,0,[[0,r-.052],[.044,r+.08],[.102,r+.192],[.189,r+.21],[.225,r-.122]],40)
   profile('cityblue',0,y+.08,0,[[.019,3.311],[.094,3.369],[.209,3.306],[.273,3.201]],32)
   const R=3.197,h=1.884
   ellipsoid('slate',0,y+.352,0,R,h,R,40,12,0,PI*.5)
   ring(0,y+.352,0,0,24,()=>{
     grid('cityblue',2,9,(s,t)=>{
       let a=s*PI,b=t*PI*.483
       return [[.028*cos(a),(h+.044*sin(a))*sin(b),(R+.039*sin(a))*cos(b)],unit([cos(a),sin(a)*sin(b),sin(a)*cos(b)]),s,t]
     },true)
   })
 })
}
function terraceScreen(x,Y,z,w,h,D){
 box('citywall',x,Y-.07,z,w+.126,.152,D+.103)
 box('twrAsh',x,Y+h*.5,z,w,h,D,'TB')
 box('citylime',x,Y+h+.062,z,w+.179,.149,D+.178)
}
function pairedWindow(x,y,z,w,h){
 let R=w/2
 windowArch(x,y,z,w,h,{nx:0,glass:'cityglass',m:'minaret',trim:.104,q:.018,n:10})
 for(let k=-2;k<=2;k++){
    let t=k*.162,v=h-R+sqrt(.25-t*t)*w
    box('rail',x+w*t,y+.5*v,z+.109,.028,v,.033,'BT')
 }
 for(let n=0;n<5;n++)box('rail',x,y+n*(h-R)*.25,z+.111,w+.043,.03,.041)
}
function apex(x,y,z,W,D,h){
 group(x,y,z,0,()=>{
  for(let f of [-1,1]){
   let m='oldTiles'
   quad(m,[-W*.5*f,0,D*.5*f],[W*.5*f,0,D*.5*f],[W*.5*f,h,0],[-W*.5*f,h,0])
   tri('citywall',[W*.5*f,-.112,D*.5*f],[W*.5*f,-.112,-D*.5*f],[W*.5*f,h-.026,0])
   rod('twrBand',[-W*.5*f,-.095,D*.5*f],[W*.5*f,-.095,D*.5*f],.116,7)
   box('citydark',0,-.133,D*.5*f,W+.119,.198,.181)
   for(let i=0;i<3;i++)box('minaretTrim',0,-.183-.091*i,(D*.5-.099-.08*i)*f,W+.061-i*.13,.107,.327,'K')
   for(let k=0;k<ceil(W/.582);k++)box('roofWalnut',W*(k/ceil(W/.582)-.471),-.297,D*.5*f,.141,.217,.201)
   for(let o of [-1,1]){
    rod('cityclay',[W*.5*o,0,D*.5*f],[W*.5*o,h,0],.068,7)
   }
  }
  rod('cityclay',[-W*.5,h,0],[W*.5,h,0],.091,7,.093,true)
 })
}
export function mosque(){
 prayerHall()
 // Gable to the immediate south. It turns through a right angle at
 // the long rear roof. Tile ridges and returned gutters are visible.
 group(1.127,0,65.539,-.086,()=>{
   box('citywall',0,6.063,8.238,23.74,12.486,4.812,'B')
   for(let v of [8.559,12.084])terraceScreen(0,v,8.238,23.831,.213,4.919)
   for(let a of [0,PI])group(0,0,8.238,a,()=>{
    for(let j=-5;j<=5;j++){
     let x=j*2.008
     for(let y of [5.113,9.562])pairedWindow(x,y,2.449,.976,2.048)
    }
    for(let x of [-10.837,-3.247,3.933,10.851])rod('twrBand',[x,2.559,2.508],[x,12.859,2.508],.06,6)
   })
   apex(0,12.496,8.238,24.076,5.188,1.242)
   group(4.214,0,4.918,PI/2,()=>{
    block('citywall',-1.471,1.535,5.038,12.953,-9.287,5.788,'B')
    group(-.034,0,-1.695,PI/2,()=>apex(0,12.967,0,15.409,3.551,.919))
    for(let x of [-.696,.704])pairedWindow(x,10.087,5.831,.866,2.142)
    box('citywall',.074,12.831,5.818,3.512,.112,.467)
    for(let j of [0,1])group(-1.464,0,-2.117,-PI/2,()=>{
      pairedWindow(j*2.663,9.397,.096,1.097,2.16)
    })
   })
   block('citylime',-11.972,-1.984,-.091,14.453,-3.46,3.957,'B')
   box('citywall',-7.041,14.416,.297,9.962,.218,7.499)
   for(let a of [0,PI])group(-7.041,0,.297,a,()=>{
     for(let k=0;k<4;k++)pairedWindow(-3.376+2.181*k,11.127,3.762,1.117,2.06)
     parapet('minaret',0,14.521,3.582,9.941,.612,.23,false)
   })
   for(let x of [-11.903,-2.188])parapet('minaret',x,14.521,.226,.239,.636,7.44,false)
   // Below-grade rooms behind the minaret are unobserved.
   block('citywall',-9.618,5.834,0,11.225,-3.422,4.357,'B')
   block('citywall',8.396,16.211,0,8.103,-8.486,-1.837,'B')
   block('twrAsh',7.934,16.196,8.08,8.371,-8.417,-1.912,'B')
   block('cityash',13.122,17.361,0,9.916,-8.474,-4.183,'B')
   block('citywall',13.133,17.466,9.894,10.041,-8.598,-4.26)
   group(17.265,0,-6.443,PI/2,()=>{for(let f of [-1,1])pairedWindow(f*.933,7.503,.128,1.101,1.923)})
 })
}

