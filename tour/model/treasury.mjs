import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {abraham} from './abraham.mjs'
import {withSeed} from './geom.mjs'
// Southeast group. The private rooms are closed at the gallery, see
// Harvey 1935 II and §§18–19 on p.25. Plan centres constrained by
// the small crosses in the views of Taylor, Yunker and Eichmann.
// All levels are approximate. Metal stairs and screens change over time.
const b=14.512,top=16.827,deck=17.471
const I=2.803,ap=PI/8,R=I/cos(ap),W=2*R*sin(ap)
const batten='twrBand'
function finial(y,h,q){
  group(.013,y-.004,.017,0,()=>{
    profile('aspen',0,0,0,[[0,.077],[.12,.064],[h*.352,.042],[h*.398,.073],[h*.449,.064],[h*.504,.024]],12)
    sphere('latBronze',0,h*.432,0,.082,12)
    rod('rail',[0,h*.483,0],[0,h,0],.019,8,.013,true)
    rod('rail',[-q,h*.815,0],[q,h*.815,0],.021,8,.019,true)
    for(let v of [-1,1])rod('rail',[q*v,h*.815-.043,0],[q*v,h*.815+.043,0],.012,6,.012,true)
    rod('rail',[-.036,h,0],[.036,h,0],.014,6,.014,true)
  })
}
const course=(h,w,y,m='ash')=>tube(m,0,y,0,w/cos(ap),w/cos(ap),h,8,'BT',ap)
function opening(x,y,dx,dy,z){
 // The terracotta pipes have deep reveals, even at oblique angles.
 let r=.095,d=.117
 group(x,y,z,0,()=>{
    function rim(a,h,l){
      return [cos(a)*l,sin(a)*l,h]
    }
    const n=16
    for(let j=0;j<n;j++){
       let theta=k=>atan2(dy*sin(k*tau/n),dx*cos(k*tau/n))
       let a=theta(j),c=theta(j+1)
       const side=t=>rim(t,0,min(dx/(abs(cos(t))||.001),dy/(abs(sin(t))||.001)))
       quad('chalk',rim(a,0,r),side(a),side(c),rim(c,0,r))
       quad('honey',rim(a,0,r),rim(c,0,r),rim(c,-.021,r-.013),rim(a,-.021,r-.013))
       quad('twrRed',rim(a,-.021,r-.013),rim(c,-.021,r-.013),rim(c,-d,r-.018),rim(a,-d,r-.018))
       tri('night',[0,0,-d-.002],rim(a,-d-.002,r),rim(c,-d-.002,r))
    }
 })
}
function light(f){
 const y=.106,Z=-.105,s=1.182,r=.459
 const q=.039
 archWall('rough',0,.006,Z,W+.003,top-b-.005,.212,r,s+y,q,28,'TKB')
 for(let v of [-1,1])group(v*W*.5,0,0,0,()=>{
   quad('rough',[0,0,-.222],[0,0,0],[0,2.31,0],[0,2.31,-.222])
 })
 box('wash',0,.052,.013,.915,.107,.43,'KB')
 // In the 2010 Werner view the openings look empty. Follow the
 // pierced screens visible in the Yunker and Taylor photographs.
 windowArch(0,.031,-.388,1.117,1.954,{glass:'night',nx:0,m:null})
 const w=.544,h=.39,zz=-.18
 for(let i=0;i<2;i++)for(let j=0;j<4;j++)opening((2*i-1)*w*.5,y+h*(j+.5),w*.5,h*.5,zz)
 block('chalk',-.24,.24,y+4*h,y+4*h+.134,zz-.058,zz,'K')
 // Closely spaced bricks and flat white stones, with a second order
 // of wider alternating voussoirs. Irregular ends at the spring line.
 let Y=y+s
 frame('era',0,y,-.064,r-.009,s,.208,.246,q,32)
 archBand('twrAsh',0,Y,.009,r+.218,.316,.07,q,38,0,1,'K')
 for(let i=0;i<53;i++){
   let d=rand(.06,.095)
   tint(rand(.619,1.132),()=>archBand(i%2?'twrRed':'tufa',0,Y,.067,r-.012,.23,d,q,1,(i+.025)/53,(i+.976)/53,'K'))
 }
 for(let i=0;i<29;i++){
   let d=rand(.091,.128),m=i%2?'dressing':'wash'
   if(i%2) tint(rand(.82,1.119),()=>archBand('twrRed',0,Y,.022,r+.22,.292,d*.73,q,1,(i+.33)/29,(i+.646)/29,'KRL'))
   else tint(rand(.724,1.082),()=>archBand(m,0,Y,.004,r+.219,rand(.276,.325),d,q,2,(i+.04)/29,(i+.97)/29,'K'))
 }
 for(let j=0;j<12;j++)for(let v of [-1,1]){
    let H=s/12,z=rand(.066,.114)
    tint(rand(.698,1.163),()=>box(j%3===1?'twrRed':j%2?'twrAsh':'lime',v*(r+.104),y+H*(j+.5),z*.42,.218,H-.004,z*1.364,'K'))
 }
 box('lime',0,y-.055,.034,1.489,.105,.363)
 for(let v of [-1,1]){
   let a=v*.951
   // Two shafts in a re-entrant nook on each corner of the octagon.
   for(let j=0;j<16;j++){
     let h=.138,y=j*h+.019
     let m=j%4===1?'twrRed':j%4===2?'lime':'twrAsh'
     tint(rand(.634,1.092),()=>block(m,v<0?-W*.5:.723,v<0?-.723:W*.5,y,y+h-.004,-.057,rand(.051,.081),'K'))
   }
   for(let i=0;i<2;i++){
      let x=v*(.831+i*.215)
      let y=.049
      for(let j=0;j<19;j++){
        let h=(j%3===1?.066:.123)
        let m=j%3===1?'twrRed':j%3===0?'aspen':'wash'
        tint(rand(.796,1.077),()=>tube(m,x,y,.121,.079+rand(-.004,.011),.083,h-.003,9,''))
        y+=h
      }
      profile('honey',x,y-.015,.122,[[0,.087],[.041,.105],[.077,.104],[.088,.091],[.145,.131]],9)
   }
   box('wash',a,2.211,.078,.477,.121,.328,'K')
 }
 box('wash',0,2.233,.017,W,.109,.159,'KB')
}
function cupola(){
 group(40.584,0,20.736,-.025,()=>{
   course(.165,I+.039,b-.158,'twrAsh')
   course(2.217,I-.396,b-.013,'rough')
   ring(0,b,0,I,8,light)
   course(.081,I+.217,top-.074,'twrBand')
   course(.068,I+.251,top-.006,'wash')
   // Uneven lime roof over the drum. A faint, nearly vertical rib
   // runs up from each angle. Continuous meridian texture coordinates.
   let rx=I+.031,ry=3.068
   grid('domeWash',96,30,(s,t)=>{
      let a=t*tau,u=s*PI*.5,c=cos(u),k=sin(u)
      let rib=(.004+.014*cos(8*a+PI))*c+.004*sin(5*a+16*u)*k
      let r=rx*c+rib*c+rand(-.004,.006)*c*k
      let dy=.004*sin(11*a+5*k)+.009*cos(7*a-2*k)
      let y=top+.04+ry*k+dy*c
      return [[r*sin(a),y,r*cos(a)],unit([sin(a)*c,.939*k,cos(a)*c]),a*1.943,4.778*s]
   },true)
   finial(top+.04+ry,.924,.144)
 })
}
// Tiled truncated pyramid on the plan's smaller octagon.
function treasury(){
 group(34.892,0,14.299,.039,()=>{
    course(.291,1.819,deck-.019,'ash')
    course(.09,1.912,deck+.203,'wash')
    course(.096,1.864,deck+.281,'lime')
    for(let i=0;i<8;i++)group(0,deck,0,i*PI/4,()=>{
       let at=(u,v,d=.0)=>{
          let a=mix(1.872,.698,v)
          return [(2*u-1)*a*Math.tan(ap),.371+.718*v+d,a]
       }
       quad('grout',at(0,0),at(1,0),at(1,1),at(0,1))
       for(let j=0;j<4;j++){
         let n=[4,3,3,2][j]
         let v=j*.25,w=v+.249
         for(let k=0;k<n;k++){
           let s=(k+.006)/n,t=(k+.995)/n,d=rand(.009,.027)
           uv(rand(0,1),rand(0,1),()=>tint(rand(.77,1.139),()=>quad('twrAsh',at(s,v,d),at(t,v,d),at(t,w,d),at(s,w,d),.41)))
         }
       }
    })
    course(.075,.691,deck+1.075,'twrAsh')
    course(.061,.35,deck+1.137,'aspen')
    finial(deck+1.183,1.073,.184)
 })
}

// Three levels of flat roofs meet the octagon. The first structure
// supports the drum. The second rises behind it, with a drain at the
// southeast corner, and a stair up to the apse walk.
function lowerDeck(){
  let wall=[[37.118,11.516],[43.986,11.377],[44.041,19.486],[43.636,23.153],[42.511,23.366],[37.152,23.397]]
  let back=[[37.069,11.377],[44.109,11.156],[44.188,18.989],[43.184,18.957],[42.464,18.371],[41.047,17.713],[39.127,17.914],[38.195,18.791],[37.25,18.991]]
  poly('rough',wall,10.24,b-.087,'B')
  poly('terrace',wall,b-.114,b+.011,'B')
  // A low stone apron, rectangular at the toe of the octagon.
  block('sunstone',38.113,43.391,11.019,b-.041,21.354,23.828,'B')
  box('tufa',40.748,b-.024,23.337,5.39,.112,1.097)
  poly('sunstone',back,b-.086,16.789,'B')
  poly('terrace',back,16.747,16.916,'B')
  for(let j=0;j<3;j++){
     link(...back[j],...back[j+1],w=>{
       box('sunstone',0,16.972,.079,w+.207,.238,.319)
       box('wash',0,17.119,.081,w+.231,.091,.346)
     })
  }
  // tall eastern flank toward the former refectory
  link(...wall[1],...wall[2],w=>{
     // The wall of the octagon steps back below the flat roof.
     block('sunstone',-w*.5,w*.5,3.867,12.236,-.629,.005,'B')
     block('sunstone',-w*.5,w*.5,12.138,14.41,-.124,.018,'B')
     for(let i of [-1,1]){
       box('twrAsh',2.13*i,10.872,.033,.555,10.145,.293)
       box('tufa',2.13*i,15.944,.054,.587,.226,.349)
     }
  })
  // drain down the outer face and a few remaining coping stones
  coil('twrBand',[[43.983,17.011,17.794],[44.32,16.711,17.797],[44.32,6.361,17.797],[44.34,6.158,18.038]],.057,7)
  for(let y=7.183;y<16.7;y+=1.571)box('iron',44.312,y,17.79,.254,.061,.147)
}
function roofDeck(){
 // The wet edge of the gallery is thinner than it looks from the court.
 // A lower course of masonry bridges to the chamfered east end.
 let polyline=[[27.263,7.521],[37.59,7.361],[37.688,11.431],[37.37,11.84],[37.373,15.54],[37.774,16.366],[37.253,17.101],[37.534,21.567],[27.269,21.718]]
 poly('sunstone',polyline,15.665,deck-.16,'B')
 poly('terrace',polyline,deck-.194,deck,'B')
 block('sunstone',34.999,37.419,10.149,16.139,11.401,22.718,'B')
 block('tufa',26.586,35.13,15.852,16.341,11.493,22.863,'B')
 block('sunstone',27.273,37.488,15.052,18.008,21.356,23.197,'B')
 block('sunstone',37.27,37.676,11.354,18.002,18.942,23.185,'B')
 block('tufa',37.111,37.75,18.001,18.103,18.841,22.777)
 // The raised strip and the short flight of stone steps at the east.
 const z0=12.381,z1=15.528,y=18.877
 for(let j=0;j<6;j++){
    let zp=mix(z0,z1,j/6),zq=mix(z0,z1,(j+1)/6)
    let Y=mix(y,deck,j/6)
    block('sunstone',35.964,37.373,deck-.021,Y-.101,zp,zq,'B')
    block('tufa',35.907,37.417,Y-.142,Y,zp-.043,zq+.051,'B')
 }
 block('sunstone',35.939,37.979,15.688,y-.118,7.581,z0,'B')
 block('terrace',35.915,38.034,y-.162,y,7.381,z0+.012)
 block('sunstone',37.348,37.942,11.276,y+.023,11.189,16.891,'B')
 block('tufa',37.271,38.021,y+.006,y+.122,11.179,16.961)
 // Triangular returns to the small stairs
 box('sunstone',35.984,18.143,12.308,.331,1.491,.567)
 group(36.207,y,13.017,PI*.5,()=>{
   for(let f of [-1,1])rod('rail',[f*.568,0,0],[f*.568,.989,0],.019,6)
   rod('rail',[-.571,1.002,0],[.577,1.002,0],.021,6)
 })
 for(let j=0;j<3;j++) {
   let p=[29.237+j*.38,17.462,12.229-j*.293]
   box('twrAsh',p[0],p[1]+.17,p[2],.414,.341,.43)
   box('wash',p[0],p[1]+.352,p[2],.459,.082,.512)
 }
}
function ironStair(x,z,y,h,run,width,steps,rails){
 group(x,y,z,0,()=>{
    let pt=(i,dx=0,d=0)=>[dx,h*i+d,run*(1-i)]
    for(let f of [-1,1]){
      let w=width*f*.5
      // rolled channels, with a thin flange on both edges
      quad('iron',pt(0,w),pt(0,w,.201),pt(1,w,.201),pt(1,w))
      quad('rust',pt(1,w),pt(1,w,.201),pt(0,w,.201),pt(0,w))
      for(let d of [-.015,.2])rod('iron',pt(0,w,d),pt(1,w,d),.035,6)
      if(rails){
        for(let t of [.028,.503,.989])rod(batten,pt(t,w,.019),pt(t,w,1.043),.016,7)
        rod(batten,pt(.009,w,1.016),pt(1,w,1.044),.023,6)
      }
    }
    for(let j=0;j<steps;j++){
      let [x,u,v]=pt((j+.387)/steps)
      box(j%3?'iron':batten,0,u+.069,v,width+.083,.047,run/steps+.084)
      box('rust',0,u+.041,v+.5*run/steps+.039,width+.096,.062,.033)
    }
 })
}
function clerestory(){
 // The arched aperture to the south of the bema. The opening in
 // highChoir is deeper than the weathered facing added here.
 let left=27.611,right=36.037,x=32.113
 let Y=22.411,Z=7.586
 archWall('sunstone',x,17.287,Z,2*min(x-left,right-x),Y-17.287,.458,.863,1.493,.251,28,'B')
 block('sunstone',27.266,28.211,17.057,Y,7.222,7.82,'B')
 block('sunstone',35.928,38.148,18.011,Y,7.224,7.837,'B')
 windowArch(x,17.412,7.681,1.762,2.472,{m:'ash',nx:5,gridMat:batten,q:.233,trim:.153})
 frame('tufa',x,17.287,7.831,.863,1.493,.186,.074,.251)
 box('tufa',32.212,Y-.091,7.619,8.874,.248,.554)
 // Outer wall to the southern arm. Two narrow openings are visible
 // above the roof, with the decorative release just catching sunlight.
 group(27.458,deck,12.281,PI/2,()=>{
    let x1=-5.27,x0=-1.49
    for(let j=0;j<2;j++){
      let k=-1.819+2.244*j
      archWall('sunstone',k,0,.058,2.244,5.229,.398,.551,1.678,.312,26,'B')
      frame('ash',k,0,.246,.553,1.678,.086,.119,.312)
      windowArch(k,0,.079,1.109,2.388,{q:.312,nx:1,m:null,glass:'night'})
    }
    block('sunstone',-5.179,-2.937,.01,5.226,-.128,.267,'B')
    block('sunstone',1.544,4.823,.018,5.229,-.164,.266,'B')
    for(let x of [x1+.697,-3.728]){
        let P=(a,y,v)=>[x+a,y,v]
        block('sunstone',x-.238,x+.238,.005,3.833,.176,.583,'B')
        quad('wash',P(-.248,3.808,.611),P(.246,3.81,.611),P(.246,4.431,.223),P(-.248,4.431,.223))
    }
 })
 ironStair(28.317,7.608,deck,5.019,3.516,1.045,22,false)
 ironStair(36.833,7.551,18.873,3.424,4.388,1.09,16,true)
 // Drain & wear at the junction with the conch
 for(let [x,z,y] of [[29.005,7.908,22.422],[37.906,8.023,22.491]]){
    rod('twrBand',[x,deck-.018,z],[x,y,z],.059,8)
    for(let h=deck+.721;h<y;h+=1.223)cyl('rail',x,h,z,.079,.071,8)
    coil('rail',[[x,y,z],[x,y+.283,z-.279],[x,y+.294,z-.723]],.065,7)
 }
}
export function treasuryRoofs(){
 abraham()
 withSeed(340146,()=>zone('east',()=>tag('roof',()=>{
   terraceEdge()
   lowerDeck()
   roofDeck()
   treasury()
   cupola()
   clerestory()
   fittings()
 })))
}

// The ledge behind the south entrance, its high wall seen by Arad
// from above, and the broad shallow curb around the transept.
function terraceEdge(){
   block('sunstone',12.364,15.837,15.651,18.663,17.312,22.391,'B')
   block('sunstone',25.044,27.431,15.214,18.522,17.312,22.396,'B')
   block('tufa',15.147,25.129,15.81,16.368,17.412,22.124,'B')
   block('terrace',12.384,27.312,16.111,16.531,17.646,22.087)
   block('sunstone',12.299,17.999,16.467,18.719,17.441,22.201,'B')
   block('sunstone',23.741,27.425,16.469,18.721,17.435,22.214,'B')
   block('terrace',12.259,18.023,18.674,18.869,17.47,22.117)
   block('terrace',23.703,27.465,18.675,18.857,17.48,22.113)
   block('sunstone',17.937,23.787,16.437,18.705,19.391,22.155,'B')
   block('terrace',17.994,23.752,18.651,18.859,19.378,22.14)
   // Light well for the deep lower jambs.
   group(20.841,18.827,19.537,0,()=>{
      railing('rail',0,0,.027,5.845,.612,22)
      for(let f of [-1,1])group(f*2.753,0,-.773,PI/2,()=>railing('rail',0,0,0,1.706,.591,7))
   })
   block('sunstone',27.021,27.492,17.346,18.781,17.237,22.208,'B')
   block('tufa',27.001,27.556,18.731,18.893,17.146,22.344)
   // The two dark circles on the south arm. No opening is inferred
   // in the vault, which has no visible oculus from below.
   for(let [x,z] of [[18.36,14.16],[23.22,13.88]])group(x,22.522,z,0,()=>{
     cyl('tar',0,0,0,.997,.018,32,'T')
     cyl('twrAsh',0,.017,0,.908,.029,32,'T')
     tube('rail',0,.018,0,.881,.883,.061,30,'')
     rod('lead',[-.886,.081,.017],[.886,.081,.017],.018,5)
     rod('lead',[.006,.088,-.897],[.006,.087,.884],.017,5)
     rod('tar',[.008,.021,-.017],[.008,.153,-.017],.075,7,.055,true)
   })
   // Lamp brackets and low vent at the right-hand corner.
   group(25.772,22.502,16.608,-.16,()=>{
      box('lead',.059,.147,-.058,.406,.266,.45,'B')
      cyl('rail',.061,.293,-.059,.083,.147,9)
      tube('twrBand',.061,.397,-.059,.189,.199,.088,12,'T')
      box('rail',.745,.109,.089,.533,.149,.299)
      for(let i of [-1,1])rod('iron',[.736+.166*i,.177,.084],[.736+.166*i,.518,.026],.023,6)
      box('chalk',.737,.52,.058,.554,.296,.169)
      box('aspen',.737,.534,.156,.49,.219,.045)
      coil('iron',[[.712,.168,.139],[.859,.069,.49],[1.114,.104,.598],[1.036,.511,.733],[1.091,.157,1.054]],.018)
   })
}
function fittings(){
  // An old hoist on a steel beam beside the Treasury. Nearby iron
  // screens and timber lean against the side wall. Only the general
  // placement of the frames is recoverable in the photographs.
  group(32.932,deck,16.111,-.023,()=>{
    box('tar',0,.181,0,.208,.249,6.921)
    for(let h of [.033,.299])box('rust',0,h,0,.363,.064,7.085)
    for(let i=0;i<6;i++)box('twrBand',0,.214,i*1.343-3.34,.303,.238,.071)
    box('rail',0,.37,-1.361,.671,.148,.833)
    box('twrAsh',.011,.533,-1.34,.49,.341,.62)
    box('rail',.013,.812,-1.306,.296,.359,.509)
    rod('iron',[-.291,.63,-1.176],[.298,.63,-1.176],.194,12,.195,true)
    for(let f of [-1,1])rod('twrBand',[.267*f,.63,-1.176],[.315*f,.63,-1.176],.236,14,.236,true)
    for(let i=0;i<3;i++)box('sunstone',.463+.218*i,.292,1.423,.215,.572,.287,'B')
  })
  group(28.571,deck,14.513,.032,()=>{
    for(let k=0;k<3;k++){
       let y=.128+k*.191
       let z=rand(.476,.786)
       for(let f of [-1,1])box(k%2?'rust':'iron',f*.446,y,z,.057,.063,4.203-k*.24)
       for(let j=0;j<15-k*2;j++)box('iron',0,y+.033,z-2+j*.279,1.013,.032,.028)
    }
    for(let j=0;j<4;j++){
       rod(j%2?'twrBand':'iron',[-.871,.65,.963-j*.564],[.298,.083,.888-j*.514],.05,7)
       rod('iron',[-.793,.072,.853-j*.53],[-.29,1.716,.453-j*.637],.026,5)
    }
    for(let j=0;j<3;j++)box('twrAsh',rand(-.413,.45),.293,2.365+j*.244,.55,.597,.248)
  })
}

