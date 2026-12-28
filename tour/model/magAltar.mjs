import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {readFileSync} from 'node:fs'
import {mat} from './geom.mjs'
mat('noli',0xffe5cd,'noli',1,{art:true,metal:.329,matte:.287,glow:.113})
mat('magSeal',0xfff2df,'magSeal',1,{art:true,metal:.075,glow:.064})
mat('magCross',0xfff7ea,'magCross',1,{art:true,metal:.196})
mat('magTimber',0x6f4129,'veneer',.851,{metal:.151,variation:1.23})
mat('magPorphyry',0x724b43,'marble',.238,{metal:.317,variation:2.08})
mat('magPatina',0x513627,'bronzed',.22,{metal:.28,matte:.335,variation:.747})
const wood='magTimber',cast='magPatina',g='golCast',b='karat',br='golGold',ox='oxidised',plain='latAg'
export const immobile={x:10.631,west:8.832,cz:-14.891}
// Altar on west face of pier. Local x increases southward. The panel's
// position, dimensions and its two figures are separate reconstructions.
function meeting(){
 const raw=readFileSync(new URL('latinBronze.bin',import.meta.url))
 const d=new Int16Array(raw.buffer,raw.byteOffset,raw.length>>1)
 const [n,m]=d
 const spline=(i,j)=>{
   let a=2+8*(j*(n+1)+i)
   let norm=unit([d[a+3]/32766,d[a+4]/32766,d[a+5]/32766+.281])
   return [[d[a]*.00005,d[a+1]*.00005,d[a+2]*.00005],norm,d[a+6]/20480,1-d[a+7]/(16*1280*4/3)]
 }
 // This grid follows photo rays. Its back and the mitred frame have
 // independent geometry so both sides of a projecting edge cast shadows.
 tint(1.573,()=>grid('noli',n,m,(_,__,i,j)=>spline(i,j)))
 for(let e=0;e<4;e++){
   let k=e%2?m:n
   for(let t=0;t<k;t++){
    const p=i=>e===0?spline(i,0)[0]:e===1?spline(n,i)[0]:e===2?spline(n-i,m)[0]:spline(0,m-i)[0]
    let A=p(t),B=p(t+1)
    quad(cast,B,A,[A[0],A[1],-.037],[B[0],B[1],-.037],.152)
   }
 }
 box(cast,0,.038,-.051,1.113,2.172,.059,'K',.23)
 box('latDark',-.012,-1.051,.024,1.12,.035,.159,'K')
 box('latDark',0,.012,-.085,1.651,2.752,.055,'K',.235)
 // Deeply bevelled planks. Successive rings increase inset into recess.
 let rows=[[.874,1.444,-.149],[.874,1.444,-.002],[.861,1.431,.011],[.843,1.413,.014],[.813,1.383,.026],[.799,1.369,.031],[.782,1.352,.026],[.744,1.314,-.013],[.728,1.298,-.019],[.728,1.298,-.079]]
 for(let j=1;j<rows.length;j++){
   const rect=([w,h,z])=>[[-w,-h,z],[w,-h,z],[w,h,z],[-w,h,z]]
   let a=rect(rows[j-1]),c=rect(rows[j])
   for(let k=0;k<4;k++){
    let f=(k+1)%4
    let dx=hypot(...minus(a[k],a[f])),dy=hypot(...minus(c[k],a[k]))
    tint([.652,.715,.939,.968,1.117,.911,.831,1.12,.654,.603][j],()=>quad(wood,a[k],a[f],c[f],c[k],.298,[1,j*.03,1+dx,j*.03+dy]))
   }
 }
}
function sticks(){
 for(let sx of [-1,1])for(let d=0;d<3;d++){
  group(sx*(.224+.253*d),1.132,.294,0,()=>{
    profile(b,0,0,0,[[0,.075],[.027,.081],[.034,.066],[.074,.057],[.088,.036],[.097,.032],[.156,.026],[.173,.035],[.181,.034],[.213,.018],[.274,.013],[.287,.028],[.309,.039],[.326,.037],[.338,.022],[.355,.019],[.431,.013],[.512,.022],[.528,.045],[.534,.048],[.54,.041],[.55,.031]],12)
    ring(0,0,0,.056,4,()=>{
      ellipsoid(br,0,.05,0,.018,.039,.019,7,5)
    })
    cyl('waxen',0,.548,0,.0317,.277,14,'T')
    cyl('golLip',0,.55,0,.0329,.087,14)
    cyl(b,0,.633,0,.0342,.011,14)
    cyl('rood',0,.823,0,.002,.012,5)
  })
 }
 group(0,1.132,.332,0,()=>{
  profile(g,0,0,0,[[0,.081],[.024,.077],[.035,.069],[.054,.053],[.062,.048],[.082,.027],[.104,.025],[.131,.037],[.158,.028],[.181,.017],[.242,.021],[.256,.035],[.274,.032],[.289,.019],[.368,.012],[.403,.027],[.425,.032]],14)
  cruciform(b,0,.395,0,.34,.231,.021,true)
  cruciform(br,0,.406,.014,.321,.204,.013)
  for(let [x,y] of [[0,.735],[.105,.612],[-.105,.612]])for(let i=-1;i<=1;i++){
    sphere(b,x+i*.013,y,.001,.012,7,4)
    sphere(g,x,y+i*.015,.001,.011,6,4)
  }
 })
}
function altar(){
 box('latinEbony',0,.076,.894,2.296,.139,1.789,'B',.217)
 box('latinBianco',0,.148,.894,2.318,.031,1.812,'B',.177)
 box('latDark',0,.194,.363,1.361,.061,.737,'B',.117)
 box('magPorphyry',0,.226,.365,1.317,.044,.691,'B')
 box('magPorphyry',0,.633,.35,1.265,.792,.628,'B',.143)
 box(cast,0,.598,.668,.83,.669,.029,'K',.132)
 tint(1.729,()=>panel('magCross',0,.569,.683,.783,.633,.1,[410/1280,1-1354/(1280*4/3),589/1280,1-1183/(1280*4/3)]))
 for(let f of [-1,1]){
   box('latDark',f*.41,.59,.686,.027,.681,.03)
   box('latDark',0,.59+f*.331,.69,.847,.024,.031)
   let p=i=>[f*(i*.586-.293),.279+.42*i,.707+.008*f+.011*sin(PI*i)]
   coil('oxidised',Array.from({length:7},(_,i)=>p(i/6)),.016,8)
   for(let k=-2;k<=2;k++){
    rod(ox,p(1),[.327*f+.010*k,.761-.005*abs(k),.718+.015*f],.006,6,.003)
   }
 }
 box('latinBianco',0,1.052,.416,1.942,.114,.844,'',.14)
 box('latCloth',0,1.118,.416,1.986,.023,.88,'K',.136)
 for(let j of [-1,1]){
   grid('latCloth',26,12,(s,t)=>{
     let d=.017*sin(s*31.46+.2*cos(t*6.28))*(1-t)
     return [[j*(.995+d+.031*(1-t)),.341+.778*t,.426+j*(s-.5)*.874],unit([j,.014,d*-23]),s*.93,t*.713]
   },true)
   box('latCloth',.019*j+.997*j,.363,.425,.033,.041,.878)
 }
 grid('latCloth',62,5,(s,t)=>{
   let v=sin(80*s)
   return [[(s-.5)*(1.993+.03*(1-t)),.982+.14*t+.003*sin(s*12),.863+.006*v*(1-t)],unit([-.111*cos(s*80),.014,1]),s*2,t*.154]
 })
 // Two rows of openwork along the overhang.
 for(let i=-28;i<=28;i++){
   const x=i*.03466
   sphere('latCloth',x,.981,.864,.011,5,3)
   for(let f of [-1,1]){
     rod('latCloth',[x,.974,.861],[x+f*.0173,.956,.863],.0038,4)
     rod('latCloth',[x,.958,.861],[x+f*.0173,.939,.864],.0032,4)
   }
 }
 sticks()
}

function bearer(){
 // Three cast figures support the six-sided body.
 group(0,1.023,0,0,()=>{
   let m='whitegold'
   for(let f of [-1,1]){
     rod(g,[.039*f,.01,.123],[.03*f,.149,.096],.019,6,.024)
     ellipsoid(b,.039*f,.012,.131,.021,.014,.032,7,4)
   }
   group(0,0,.117,0,()=>{
     profile(m,0,0,0,[[.031,.038],[.067,.053],[.124,.047],[.175,.054],[.236,.062],[.309,.055],[.351,.039],[.405,.055],[.437,.049],[.45,.02],[.472,.018]],12)
     for(let i=0;i<8;i++){
       let a=i*tau/8
       let p=(r,h,j)=>[r*sin(a+j),h,r*cos(a+j)]
       let pts=[p(.049,.068,.462),p(.047,.137,.424),p(.059,.24,.277),p(.049,.327,.064),p(.036,.369,0)]
       coil(g,pts,.0087,5)
     }
     ellipsoid(m,0,.483,.006,.037,.047,.037,10,7)
     ellipsoid(br,0,.499,-.007,.04,.041,.036,9,6)
     sphere(b,0,.483,.041,.0074,6,4)
     for(let f of [-1,1]){
       let h=.419
       let A=[f*.042,h,.004],B=[f*.087,h+.043,.026],C=[f*.082,.548,.013]
       rod(g,A,B,.024,8,.017)
       sphere(m,...B,.018,7,5)
       rod(b,B,C,.018,8,.012)
       sphere(b,...C,.014,7,5)
       const wing=(p,t)=>{
         let a=.028+.082*p
         let x=f*a*(1-.39*t),y=.253+p*.116+.125*t,z=-.024-.046*sin(p*PI)*t
         return [x,y,z]
       }
       for(let k=0;k<6;k++)
         rod(g,wing(.469+.067*k,1),wing(k/5,0),.0094,6,.0056)
     }
   })
 })
}
function stand(f){
 let bas=.009
 group(f*1.452,bas,.423,.017,()=>{
   // Scrolled tripod, raised by shallow concave chamfers at the corners
   profile('oxidised',0,0,0,[[.016,.34],[.058,.343],[.079,.318],[.133,.342],[.188,.337],[.263,.272],[.344,.227],[.446,.194],[.516,.233],[.583,.266],[.646,.281],[.697,.31],[.707,.31],[.737,.29]],3,PI/3)
   for(let [y,r] of [[.075,.345],[.151,.351],[.626,.282],[.664,.309],[.709,.323]]){
    group(0,0,0,PI/3,()=>cyl(br,0,y,0,r,.024,3))
   }
   disk(g,0,.734,0,.298,3,true,0,PI/3)
   ring(0,0,0,.293,3,()=>{
    let pts=[[0,.047,.017],[0,.1,.058],[0,.169,.047],[0,.25,.015],[0,.361,-.039],[0,.486,-.066],[0,.595,-.029],[0,.64,.006],[0,.624,.021]]
    coil(b,pts,.023,7)
    ellipsoid(g,0,.63,.022,.032,.038,.028,9,5)
    ellipsoid(br,0,.744,-.009,.054,.059,.054,10,6)
    for(let j of [-1,1]){
     let A=pts.map(([x,y,z],i)=>[j*(.006+.036*sin(i*.862)),y,z-.032])
     coil(g,A,.017,6)
     rod(plain,[0,.727,.015],[j*.046,.786,.024],.015,6)
     sphere(b,j*.046,.79,.024,.021,7,5)
    }
   },PI/3)
   ring(0,0,0,.137,3,()=>{
    ellipsoid('golLip',0,.331,.001,.079,.136,.032,10,7)
    ellipsoid(g,0,.333,.022,.064,.096,.023,9,6)
    sphere(b,0,.348,.046,.036,8,6)
    for(let i=0;i<10;i++)sphere(b,.066*sin(i*tau/10),.35+.106*cos(i*tau/10),.027,.013,6,4)
   })
   const rows=[[.709,.154],[.744,.172],[.793,.165],[.81,.158],[.838,.138],[.897,.095],[.92,.094],[.938,.102],[.954,.117],[.977,.121],[1.004,.136],[1.024,.12],[1.082,.104],[1.239,.109],[1.43,.084],[1.561,.057],[1.59,.148],[1.611,.169],[1.636,.151],[1.648,.154],[1.675,.124],[1.687,.087],[1.709,.062],[1.771,.058],[1.813,.086],[1.838,.098],[1.872,.108],[1.927,.087],[1.945,.098],[1.957,.099],[1.977,.081],[2.08,.071],[2.154,.042],[2.255,.047],[2.273,.072],[2.291,.078],[2.316,.055],[2.345,.047],[2.415,.048],[2.425,.065],[2.447,.089],[2.477,.115],[2.512,.126],[2.54,.117],[2.57,.081],[2.585,.056],[2.632,.072],[2.666,.15],[2.674,.207],[2.698,.225],[2.712,.221],[2.721,.214],[2.756,.206],[2.771,.219],[2.792,.215],[2.802,.109],[2.815,.081],[2.931,.08],[2.939,.088],[2.96,.086],[2.972,.069]]
   profile(g,0,0,0,rows,24)
   ring(0,0,0,0,3,bearer)
   ring(0,0,0,.043,4,()=>{
     let pts=[[0,2.035,.025],[0,2.066,.048],[0,2.108,.062],[0,2.155,.056],[0,2.219,.068],[0,2.254,.079],[0,2.29,.064],[0,2.299,.046],[0,2.283,.037]]
     coil(b,pts,.01,7)
     sphere(g,...pts.at(-1),.016,6,4)
     ellipsoid('whitegold',0,2.372,.009,.03,.036,.041,8,6)
     ellipsoid(b,0,2.628,.027,.03,.055,.032,8,6)
   })
   tube('waxen',0,2.965,0,.0691,.0624,.991,24,'T')
   cyl(b,0,2.987,0,.071,.005,26)
   cyl(b,0,3.036,0,.072,.009,26)
   cyl('latCloth',0,3.946,0,.066,.023,26)
   cyl('rood',0,3.97,0,.004,.033,6)
   ellipsoid('opal',0,3.978,0,.038,.032,.038,14,6)
   // Heraldic device and Jerusalem cross painted on the large candle
   grid('magSeal',18,14,(s,t)=>{
     let a=2.175*(s-.5),r=.0701-t*.0008
     return [[r*sin(a),3.334+.299*t,r*cos(a)],[sin(a),0,cos(a)],
       mix(1011/1280,1072/1280,s)+.009*(1-t),1-mix(503/1917,349/1917,t)]
   })
 })
}
export function magdaleneAltar(){
 group(immobile.x,0,immobile.cz,-PI/2,()=>{
   group(-.007,2.984,.154,0,meeting)
   altar()
   for(let k of [-1,1])stand(k)
 })
}

