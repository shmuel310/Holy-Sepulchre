import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'


import {withSeed,cutRecord} from './geom.mjs'
import {xLines,zLines,arches,southZ,northZ,westX} from './helenaFrame.mjs'
import {york,medal} from './helenaRail.mjs'
import {projectArt} from './ornament.mjs'
import {chapelUV} from './helenaPhotos.mjs'
import {khachkar} from './helenaCross.mjs'
const pale='aspen',edge='carving',joint='dressing',coal='blackiron'
const dark='bronzeshade',black='charcoal',bright='polished'
const slab='tufa',grainy='coquina',gold='chasedbrass'
const H=arches.H
const frameZ=.035
// The lower courses are larger and less regular than those above the
// springing lines. A rolled edge and shallow spalls break up the joints.
function ashlar(x,y,z,u,v,d,light){
 const seed=rand(0,6),r=rand(.006,.015),n=7,l=5
 const w=u-x,h=v-y
 let chip=rand(.24,.681),bk=rand(.329,.787)
 const pos=(s,t)=>{
   let X=mix(x,u,s),Y=mix(y,v,t),f=min(s,1-s,t,1-t)
   let b=sin(4.774*s+seed)*sin(9*t+.98*seed)
   let m=sin(17*t+3*s+.555*seed)*sin(13*s+seed*22)
   let i=clamp(1-abs(s-chip)*6)*(1-t)**9, j=clamp(1-abs(t-bk)*5)*s**7
   X+=.006*b+.017*j*(.145-m)
   Y+=.005*m+.012*i*(.447+b)
   return [X,Y,z+d+r*(.099+b*.46+m*.221)-.011*clamp(1-f*12)-.016*i-.015*j]
 }
 const m=light?pick([pale,slab,edge]):pick([slab,'mutedstone',edge,'roughcut',grainy])
 const mat=m==='roughcut'?'chisel':m
 const p=(s,t)=>pos((.3*s+.7*(.5-.5*cos(PI*s))),(.3*t+.7*(.5-.5*cos(PI*t))))
 uv(rand(),rand(),()=>tint(rand(.93,1.029),()=>{
   grid(mat,n,l,(s,t)=>{
     let a=minus(p(s+.005,t),p(s-.005,t)),b=minus(p(s,t+.005),p(s,t-.005))
     let g=p(s,t)
     return [g,unit(crossP(a,b)),g[0],g[1]]
   })
   // The backing face sits just behind the stones. Uneven corners
   // expose it in places.
   for(let i=0;i<4;i++){
      let n0=i%2?l:n
      grid('bedjoint',n0,1,(s,t)=>{
        let P=[p(s,0),p(1,s),p(1-s,1),p(0,1-s)][i]
        return [[P[0],P[1],mix(z-.066,P[2],t)],[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]][i],s*(i%2?h:w),t*d]
      })
   }
 }))
}
export function bed(a,b,height,z=0,base=0,light=false){
 let y=base,index=0
 while(y<height-.001){
   let v=min(height,y+(light?rand(.34,.485):[.493,.465,.555,.489,.54][index%5]))
   if(v>height-.221)v=height
   let q=a
   while(q<b-.01){
     let x=q+rand(.48,.948)*(light?.93:1)
     if(x>b-.256)x=b
     ashlar(q+.002,y+.002,z,x-.004,v-.003,rand(.043,.056),light)
     q=x
   }
   index++;y=v
 }
}
function pier(width=.941,height=H,d=.264){
 block('tufa',-width/2,width/2,2.456,height,-.3,d-.057,'T')
 box(joint,0,height-.337,d-.096,width,.15,.111,'TK')
 for(let [i,w,q,h,y] of [[0,.005,.032,.087,.203],[1,.045,.064,.049,.14],[2,.104,.089,.043,.102],[3,.117,.11,.069,.049],[4,.146,.133,.029,.009]]){
   box([pale,slab,pale,edge,slab][i],0,height-y,(q+d-.321)*.5,width+w,h,d+.34+q,'K')
 }
}
// Rectangular painting with an arch on top. Map using clear interior
// coordinates on the registered painting. The bevels cast their own shadows.
const span=5.28,high=4.722
function large(n){
 const tex=n?'river':'procession'
 const y=2.512,r=n?2.556:2.473
 const v=n?4.416:4.504,top=n?6.966:6.966,q=.5*(((top-v)/r)**2-1)
 const zs=.018
 const uv=(s,t)=>n?[mix(.044,.958,s),1-mix(.947,.087,t)]:[mix(.071,.954,s),1-mix(.956,.049,t)]
 const f=(x,Y)=>[[x,Y,zs],[0,0,1],...uv((x/r+1)/2,(Y-y)/(top-y))]
 // The surface and the bottom register are separated by a projecting
 // raised band. The latter follows the inscription.
 tint(n?1.238:1.058,()=>{
    grid(tex,42,14,(s,t)=>f((s*2-1)*r,mix(y,v,t)))
    grid(tex,42,17,(s,t)=>{
       let [x,h]=arc(r,q,1-s)
       return f(x,v+h*t)
    })
 })
 let Y=y+(n?.341:.358)
 box(coal,0,y-.023,-.043,r*2+.139,.066,.195)
 box(dark,0,y+.017,.064,r*2+.114,.021,.027)
 box(dark,0,Y-.011,.034,2*r,.019,.032)
 box('bronze',0,Y+.005,.029,2*r,.009,.019)
 for(let d of [-1,1]){
   let x=d*r
   box(black,x,(y+v)*.5,-.058,.097,v-y+.012,.247)
   box(dark,x-d*.054,(y+v)*.5,.054,.026,v-y+.004,.019)
 }
 archBand(black,0,v,-.038,r-.057,.116,.199,q,48)
 archBand(dark,0,v,.063,r-.065,.026,.024,q,48)
 if(n){
   // The stars in relief above the north picture. The upper part of
   // the frame is behind the older chandelier in most photographs.
   // Its radius is set from the less obstructed right side.
   archBand('walnut',0,v,.029,r-.405,.371,.049,q,48)
   archBand('bronze',0,v,.058,r-.41,.022,.021,q,48)
   for(let j=-2;j<=2;j++){
      const [x,h]=arc(r-.229,q,.5+.174*j)
      york(x,v+h,.068,j===0?.177:.132,bright)
   }
 }
 for(let j=0;j<84;j++)sphere('bronzeshade',mix(-r,r,(j+.5)/84),y+.012,.078,.0171,5,3)
}

function recess(north){
  const r=north?1.57:1.587
  let h=4.759,H=6.581,q=.5*(((H-h)/r)**2-1),y0=2.537
  let mat=north?'hdoor':'hcorner'
  function UV(x,y){
    if(north){
       let [u,v]=chapelUV('hdoor',[5.022+x,y,-6.707])
       let r=1-v
       return [clamp(u,.36,.579),1-clamp(r,.041,.627)]
    }
    let a=(x/r+1)*.5,t=(y-y0)/(H-y0)
    let u=mix(mix(17,591,a),mix(26,554,a),t)
    let v=mix(mix(697,691,a),152,t)
    return [u/633,1-v/828]
  }
  let Z=.024
  const f=(x,y)=>[[x,y,Z],[0,0,1],...UV(x,y)]
  tint(north?.964:.741,()=>{
    grid(mat,29,19,(s,t)=>f((s*2-1)*r,mix(y0,h,t)))
    grid(mat,36,17,(s,t)=>{
       let [x,w]=arc(r,q,1-s)
       return f(x,h+w*t)
    })
  })
  box(black,0,y0-.038,-.028,2*r+.096,.104,.205)
  box(dark,0,y0+.013,.066,2*r+.062,.024,.022)
  for(let d of [-1,1]){
    box(dark,d*r,(y0+h)*.5,-.052,.098,h-y0,.232)
    box(black,d*(r-.042),(y0+h)*.5,.046,.019,h-y0,.038)
  }
  archBand(black,0,h,-.045,r-.065,.139,.213,q,36)
  archBand(dark,0,h,.062,r-.068,.037,.021,q,36)
}

function northCorner(){
  // Painted frame and free-standing door with its black grille.
  group(5.022,0,.066,0,()=>recess(true))
  const W=.98,h=2.105
  group(4.981,0,.14,0,()=>{
     block('walnut',-W/2,W/2,0,h,.002,.041)
     for(let j=-3;j<=3;j++)box('blackiron',j*.138,h*.5,.049,.132,h-.075,.018,'B')
     box('iron',0,h,.055,1.166,.068,.166)
     box('bronzeshade',0,1.836,.103,1.021,.032,.047)
     for(let d of [-1,1]){
       box('charcoal',d*.54,h/2,.056,.068,h,.172)
       box('lead',d*.483,h/2,.111,.032,h,.039)
       for(let j=0;j<10;j++)sphere('bronzeshade',d*.479,.047+j*.221,.142,.019,6,3)
     }
     for(let j=0;j<2;j++)for(let k of [-1,1]){
        const x=k*.233,y=1.277-.764*j
        medal('lead',x,y,.092,.194,.213,.028,16)
        medal(dark,x,y,.091,.113,.129,.03,12)
     }
     for(let k=-1;k<=1;k++)medal('lead',k*.312,1.966,.117,.117,.132,.021,12)
     medal('iron',0,1.351,.12,.256,.277,.044,24)
     medal(dark,0,1.351,.127,.219,.232,.037,18)
     york(0,1.351,.149,.168,'bronze')
     for(let j=0;j<12;j++)box(coal,0,.075+j*.151,.107,.978,.019,.029)
     for(let j=0;j<6;j++)box(coal,(j-2.5)*.159,.901,.081,.017,1.783,.029)
  })
  // Angled reading desk just east of the door.
  group(6.029,0,.566,.038,()=>{
    box(coal,0,.719,0,.05,1.438,.063)
    for(let f of [-1,1]){
       rod(coal,[0,.184,0],[.219*f,.023,.009],.023,6)
       rod(coal,[0,.166,0],[0,.022,.19*f],.021,6)
    }
    for(let s of [-1,1]){
      let A=[-.252,1.424,0],B=[.252,1.424,0],C=[.253,1.177,.223*s],D=[-.253,1.177,.223*s]
      if(s>0)quad(coal,A,D,C,B)
      else quad(coal,A,B,C,D)
      rod('lead',D,C,.014,5)
    }
  })
}
function plaques(){
 const x=2.938,z=.286
 box(edge,x,3.031,z-.085,.861,1.076,.228)
 box('ivory',x,2.98,z+.079,.832,.957,.109)
 projectArt('inscriptionH',x,2.982,z+.136,.812,.94,[[361,325],[889,473],[968,1107],[357,1011]],.865)
 box('bronze',x,2.19,.119,.682,.472,.055)
 projectArt('inscriptionH',x,2.19,.153,.667,.46,[[413,1152],[923,1237],[951,1586],[409,1563]],1.011)
 for(let f of [-1,1])for(let k of [-1,1])sphere(coal,x+f*.274,2.19+k*.187,.159,.015,6,4)
 box('mutedstone',x,1.581,.087,.341,.427,.069)
 box(slab,x,1.583,.133,.312,.401,.05)
}
export function painting(x,y,z,width,height,key,uvs,gain=1){
 box(black,x,y,z-.031,width+.121,height+.167,.136)
 for(let s of [-1,1]){
   box(dark,x+s*width*.5,y,z+.041,.061,height+.119,.037)
   box('bronze',x+s*(width*.5-.038),y,z+.047,.012,height+.027,.026)
   box('charcoal',x,y+s*(height*.5+.051),z+.054,width+.122,.093,.073)
 }
 projectArt(key,x,y,z+.049,width-.031,height-.007,uvs,gain)
 box(dark,x,y+height*.5+.088,z+.082,width+.149,.023,.146)
}
function stoneBench(a,b){
 // Short polished limestone benches on paired balusters.
 let x=(a+b)*.5,w=b-a
 box(slab,x,.399,.268,w,.068,.384,'BT')
 box('dressed',x,.44,.268,w+.008,.03,.389)
 box('dressing',x,.359,.268,w-.021,.023,.353)
 for(let f of [-1,1]){
    let X=x+f*(w*.5-.269)
    box(slab,X,.036,.271,.181,.072,.317,'B')
    box(slab,X,.159,.271,.118,.264,.225)
    box(joint,X,.086,.271,.143,.028,.246)
    box(pale,X,.302,.271,.151,.053,.278)
    box(slab,X,.334,.271,.219,.037,.327)
    for(let s of [-1,1])tube(pale,X,.107,.271+s*.11,.039,.038,.159,10)
 }
}
function wall(north){
 // The stone facing and the boards above it follow different lines.
 // Local fits to Moshe Caine’s Chapel of St Helena, Zenodo 10308131.
 // Keep the web bearings and the returns at both ends of the room.
 let Z=north?-6.83:6.484
 group(0,0,Z,north?.0153:PI+.035,()=>{
   const face=north?.157:.036
   block('bedjoint',-7.223,7.83,-.129,2.553,-.763,face+.036,'B',.342)
   block('limeplaster',-7.228,7.843,2.544,7.915,-.822,.004,'B')
   block('dressing',-7.147,7.814,2.503,2.561,.006,face+.064,'TB')
   bed(-7.071,7.169,2.558,face)
   // Half piers either side of the large painting.
   for(let k of [-1,1]){
      let g=north===(k>0)?2.934:2.991
      group(k*g,0,0,0,()=>pier(.941,H,north?.347:.394))
   }
   if(north){
      group(-.067,0,.068,0,()=>large(true))
      group(-5.104,0,.081,0,()=>recess(false))
      group(0,0,0,0,northCorner)
      painting(-2.953,2.718,.369,.716,1.784,'hnorth',[[289,589],[406,580],[399,821],[275,817]],1.063)
      group(0,0,.114,0,plaques)
      group(0,0,.164,0,()=>{for(let j=0;j<3;j++)stoneBench(-5.977+1.697*j,-4.334+1.697*j)})
   }else{
      group(-.022,0,.133,-.002,()=>large(false))
      painting(2.917,2.713,.423,.765,1.672,'hking',[[352,246],[882,252],[937,1685],[116,1664]],.934)
      painting(-5.194,1.864,.113,2.034,1.343,'vesper',[[83,376],[311,346],[346,637],[109,629]],2.089)
      painting(-3.312,3.071,.404,.598,.539,'vesper',[[390,121],[478,115],[491,217],[395,230]],2.292)
      group(0,0,.028,0,()=>stoneBench(1.502,2.413))
   }
 })
}
// The two closed, stratified archways at the foot of the flight.
// The fanlight is set well back from the grille across the lower panels.
// Both rooms are labelled Oil Store on Harvey's plan of St Helena.
function storeDoors(r,q){
 const h=3.573,Y=.173,W=r-.035,D=2.912
 block('carving',-r-.06,r+.062,-.093,Y,-.925,.14)
 block(black,-r-.042,r+.042,Y,h+.051,-.682,-.584,'B')
 group(0,h,0,0,()=>{
    tympanum(black,0,0,-.606,r+.047,q,30)
    frame('bronzeshade',0,Y-h,-.494,r-.059,h-Y,.073,.171,q,27)
    for(let j=-3;j<=3;j++){
       let x=j*.368,A=r*sqrt(max(0,(1+q)**2-(abs(x/r)+q)**2))
       box(coal,x,A*.5-.216,-.428,.033,A+.439,.068)
    }
    box(dark,0,.783,-.429,2.18,.053,.067)
 })
 block('walnut',-W,W,Y,Y+D,-.533,-.401,'B')
 const w=W/2,d=D/5
 for(let j=0;j<4;j++){
    let X=(j-1.5)*w
    for(let i=0;i<5;i++){
       let y=Y+d*(i+.5)
       uv(rand(),rand(),()=>tint(rand(.957,1.154),()=>{
          box('cedar',X,y,-.384,w-.019,d-.018,.048)
          const h=.192
          for(let k of [-1,1]){
             box('wood',X+.417*w*k,y,-.354,.044,d-.055,.027)
             box('wood',X,y+k*d*.422,-.363,w-.088,.041,.046)
          }
          rod('walnut',[X,y,-.39],[X,y,-.351],h*.84,18,h*.823,true)
          medal('wood',X,y,-.339,h*.776,h*.945,.042,18)
          york(X,y,-.337,h*.858,'cedar')
       }))
    }
 }
 box('cedar',0,Y+D,-.389,2*W+.04,.075,.131)
 // Iron grid over the panelled doors. A small cross stands at each joint.
 for(let j=0;j<9;j++){
    let x=W*(j/4-1)
    for(let k of [-1,1])box(coal,x+k*.028,Y+D*.5,-.111,.018,D+.024,.038)
    for(let i=0;i<=7;i++){
       let y=Y+D*(i/7)
       if(!j){
         box(coal,0,y,-.091,2*W+.041,.032,.041)
         box('lead',0,y+.044,-.121,2*W+.036,.013,.019)
       }
       if(i===0||i===7||!j||j===8)continue
       box('blackiron',x,y,-.073,.089,.108,.069)
       box(brassGrid,x,y,-.034,.012,.076,.015)
       box(brassGrid,x,y+.011,-.03,.065,.013,.013)
    }
 }
 box('iron',0,Y+D+.011,-.099,W*2+.126,.076,.089)
 for(let f of [-1,1]){
    let z=.006
    box('iron',.141*f,1.234,-.072,.127,.252,.099)
    medal('brass',.141*f,1.23,z,.043,.06,.022,16)
    sphere('bronze',.141*f,1.267,z,.022,8,6)
 }
}
const brassGrid='bronze'
function west(){
 group(-6.899,0,.225,PI*.5,()=>{
    for(let s of [-1,1]){
       const a=s<0?-6.81:2.427,b=s<0?-2.553:7.112,u=s<0?-4.695:5.281
       const r=s<0?1.416:1.509,H=3.852,q=.367
       group(u,0,0,0,()=>{
          const v=2.532
          archWall('rubblebed',0,-.122,-.379,2*v,8.021,.824,r,H+.122,q,32,'B')
          archBand('shellstone',0,H,.041,r-.029,.225,.175,q,30)
          for(let i=0;i<15;i++){
             const m=pick(['tufa','chisel','coquina','dressing'])
             uv(rand(),rand(),()=>tint(rand(.823,.994),()=>archBand(m,0,H,.067,r-.034,.23,.178,q,2,(i+.007)/15,(i+.993)/15,'K')))
          }
          for(let j of [-1,1]){
             bed(j<0?-v:r,j<0?-r:v,H,.017)
             box('tufa',j*(r+.11),H-.096,.042,.361,.173,.344)
          }
          storeDoors(r,.391)
          // Deep backing to the two storerooms. Join the side wall of
          // the lower stairs and the ledge over the turn at their west.
          const L=s<0?3.556:3.857
          block('limeplaster',-L/2,L/2,-.371,-.092,-4.911,0)
          block('coquina',-L/2,L/2,-.243,6.178,-4.931,-4.542)
          block('rough',-L/2,L/2,6.062,6.431,-4.875,-.72)
          for(let f of [-1,1])box('rubblebed',f*L/2,2.995,-2.713,.387,6.52,4.338)
          if(s<0)tag('furnish',()=>{
             const X=-.255,z=.097,y=3.39
             cruciform('silver',X,y-.259,z,.655,.453,.018,true)
             for(let j of [-1,1]){
                box('brass',X+j*.235,y+.155,z,.022,.063,.032)
                sphere('castgold',X+j*.235,y+.174,z,.016,6,4)
             }
             profile('blackiron',X,y-.287,z,[[0,.197],[.057,.167],[.124,.093],[.182,.026]],13)
             box('wood',X,y-.311,.012,.575,.047,.348)
          })
          lamp(s>0?.461:-.483,2.345,1.661,1.737,1.239,[1,.861,.688])
       })
       group((s>0?3.091:-2.605),0,.215,0,()=>pier(.921,3.94,.174))
       box('tufa',s>0?2.665:-2.299,1.838,.088,.816,3.684,.494,'BT')
    }
    block('rubblebed',-2.83,2.871,6.929,7.922,-.811,.012)
 })
}
export function chapelWalls(){
 withSeed(26175,()=>{
   wall(true)
   wall(false)
   west()
   khachkar()
 })
}
