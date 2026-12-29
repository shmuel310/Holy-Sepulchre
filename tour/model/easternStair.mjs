import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {vigil,seasonedFrame,projectArt} from './ornament.mjs'
import {mouth,upperStep,lowerStep,flight,treadY,chapelY as Y} from './belowFrame.mjs'

// The axis turns before the first step, then runs obliquely into
// the groin vault. Plan sections from the two Caine clouds inform
// the exposed cheeks. The vault and head remain partly inferred.
const join=56.296,turn=5.704
// The cap of each limestone tread consists of several blocks. Upper arrises
// slope down to the centre with the heaviest wear near the step nosing.
const edge=(v,t,y)=>[mix(v[0][0],v[1][0],t),y,mix(v[0][1],v[1][1],t)]
function treads(){
 const N=flight.length
 const start=[[49.562,5.873],[49.033,7.642]]
 poly('floor',[mouth[0],mouth[1],start[1],start[0]],-.312,.0008)
 poly('sienna',[[48.951,4.277],[48.344,7.199],[49.68,7.414],[50.044,4.674]],-.416,-.053)
 for(let i=0;i<N;i++){
   const p=flight[i],y=treadY[i],T=treadY[i+1]-y
   const L=i===0?[[49.517,5.443],[48.975,7.417]]:i===upperStep.length?[[55.68,3.052],[55.636,8.425]]:flight[i-1]
   const width=hypot(...minus(edge(p,0,0),edge(p,1,0)))
   let amount=width>4?rand(.008,.029):rand(.004,.018)
   // Recessed core catches light at deeper chips and at the mortar joints.
   const wide=v=>[edge(v,-.021,0).filter((_,i)=>i!==1),edge(v,1.021,0).filter((_,i)=>i!==1)]
   const A=wide(L),B=wide(p).map(([a,b])=>[a-.035,b])
   poly('char',[...A,B[1],B[0]],y-.383,y-.053,'B')
   let count=max(2,Math.round(width/rand(.88,1.39))),low=-.017
   for(let j=0;j<count;j++){
     let hi=j===count-1?1.017:(j+1+rand(-.192,.192))/count
     const q=hi-low,m=pick(['wear','mutedstone','mutedstone','ochrestone','toph','mutedstone','wear'])
     const n=ceil(width*q/.095),levels=[],dy=rand(-.004,.002)
     const d=t=>edge(p,t,0),l=t=>edge(L,t,0)
     for(let k=0;k<=n;k++){
        let a=mix(low,hi,k/n)
        let dip=amount*clamp(1.-Math.pow((a-.48)*2,4))
        let e=d(a),b=l(a)
        let h=dy+y-dip
        let chipped=rand(0,.017)*rand(0,1)
        if(k===0||k===n)chipped+=.01
        let x=e[0]-chipped
        const R=(u,v)=>[u,v,e[2]]
        levels.push([[b[0]-.028,y-.006,b[2]],R(x-.092,y+dy-dip*.526),R(x-.018,h),R(x,h-.014-chipped),R(x+.001,y+T-.037)])
     }
     tint(rand(.81,1.104),()=>uv(rand(0,4),rand(0,1),()=>{
        for(let k=0;k<n;k++){
           let b=levels[k],c=levels[k+1]
           for(let F=0;F<4;F++)quad(m,b[F],c[F],c[F+1],b[F+1])
        }
        for(let j of [0,n]){
           let b=levels[j],a=b[0],c=b[3]
           quad(m,a,c,b[4],[a[0],b[4][1],a[2]])
        }
     }))
     low=hi+.0038/width
   }
 }
 let p=flight.at(-1)
 poly('floor',[...p,[61.939,7.859],[61.947,3.853]],Y-.413,Y)
}

// Orient all of the cheek walls with the inside surface facing local +Z.
const bent=[
 [[48.312,3.588],[47.242,5.782],2.751,1.202],
 [[49.069,5.644],[48.422,7.008],2.698,.741],
 [[50.231,5.649],[49.914,7.641],2.674,.748],
 [[51.447,5.59],[51.727,8.366],1.982,1.292],
 [[56.465,4.762],[56.577,7.648],-.067,1.485]
]
function cheek(p,q,i,f){
  const P=f? q[f]:p[f],Q=f?p[f]:q[f]
  const rise=(a,s)=>mix(f?q[2]:p[2],f?p[2]:q[2],s)
  link(...P,...Q,w=>{
    let H=max(p[2],q[2]),L= i<2?-.64:i===2?-1.527:-3.49
    // Exposed, varying courses of limestone underneath the lime plaster.
    block('ancientwall',-w/2-.017,w/2+.016,L,H+.16,-.39,-.006)
    let y=L-.061
    while(y<H+.081){
      let h=rand(.296,.425),x=-w/2
      while(x<w/2-.03){
        let t=min(w/2,x+rand(.482,1.264))
        if(w/2-t<.229)t=w/2
        let off=rand(-.001,.003)
        let a=min(y+h,rise(i,(x+w/2)/w)+.254),b=min(y+h,rise(i,(t+w/2)/w)+.254)
        if(max(a,b)>y+.02){
           let X=x+.0007,U=t-.0007
           a=max(a,y+.007);b=max(b,y+.007)
           let material=pick(['mutedstone','mutedstone','mutedstone','limeplaster','wear'])
           let u=f?w/2-(x+t)*.5:w/2+(x+t)*.5
           let a0=i===3?(.214-u*.447):1.942
           let marked=i===3&&y>a0-.789&&y<a0+(f?.092:.308)
           let r=rand(.787,.935)*(i===3&&y<a0+.34?.901:1)
           tint(r,()=>uv(rand(0,4),rand(-2,1),()=>{
              if(!marked)quad(material,[X,y,off],[U,y,off],[U,b-.0018,off],[X,a-.0018,off],.214)
              quad(material,[X,y,off],[X,a-.005,off],[X,a-.005,-.027],[X,y,-.027])
              quad(material,[X,y,off],[X,y,-.027],[U,y,-.027],[U,y,off])
           }))
           if(marked)graffiti(X,U,y,a-.002,off,f,u)
        }
        x=t
      }
      y+=h
    }
    if(i===2&&f){
      // A carved wood setting, with a shallow arched top.
      let y=1.638
      block('walnut',-.53,.53,y-.364,y-.076,.007,.047)
      tympanum('walnut',0,y-.113,.048,.527,0,22)
      projectArt('descent',0,y,.05,1.025,.689,[[273,122],[1002,122],[1086,701],[186,701]],1.85,0,(s,t)=>{
        let x=(s-.5)*1.019
        let top=.121+.886*sqrt(max(0,.271-x*x))
        return [x,y-.335+min(top+.084,t*.711),.053]
      })
      archBand('antique',0,y-.114,.051,.496,.043,.044,.019)
      box('walnut',0,y-.354,.045,1.061,.052,.089)
      lamp(-.142,1.773,.833,1.014,.628,[1,.788,.526])
    }
    if(i===3){
      const X=(f?-1:1)*(w/2-.77)
      const Y=.157
      box('wood',X,Y,.044,.836,1.02,.079)
      projectArt(f?'relic':'centurion',X,Y,.096,.72,.918,f?[436,276,790,771]:[519,655,715,911],.844)
      seasonedFrame(X,Y,.097,.704,.907,'antique',.05)

    }
  })
}
function graffiti(x,u,y,t,z,f,d){
  // The crosses are incised in the faces. Align their image bounds with
  // the adjacent courses. Neither a plaque nor an independent wall skin.
  const w=u-x,h=t-y
  const k=f?1:0
  const dir=(f&&d>2.3)||(!f&&d<1.31)
  const big=d<2.2&&(y>-.78||f)
  const ix=big?rand(17,47):rand(684,713),iy=rand(13,76)
  const c=dir?'pilgrimcut':'crosscut'
  const crop=dir? (y>-.72?[[152,91],[919,57],[884,457],[148,408]]:[[619,511],[1221,538],[1169,846],[588,744]]):[ix,iy,ix+553,min(714,iy+max(316,529*h/w))]
  projectArt(c,(x+u)*.5,(y+t)*.5,z+.0008,w,h,crop,dir?[.789,.938,.996]:[1.59,1.625,1.713])
}
function passage(){
  const point=(p,t)=>{
    let x=cos(PI*t),v=(1-x)*.5,u=sqrt(max(0,1-x*x))
    return [mix(p[0][0],p[1][0],v),p[2]+p[3]*u,mix(p[0][1],p[1][1],v)]
  }
  for(let i=0;i<bent.length-1;i++){
    let p=bent[i],q=bent[i+1]
    for(let f=0;f<2;f++)cheek(p,q,i,f)
    const length=hypot(...minus(point(q,.5),point(p,.5)))
    grid(i<1?'dressed':'limeplaster',31,ceil(length/.244),(s,t)=>{
       const P=(s,t)=>interp(point(p,s),point(q,s),t)
       let a=minus(P(s+.0001,t),P(s-.0001,t)),b=minus(point(q,s),point(p,s))
       return [P(s,t),unit(crossP(b,a)),s*4.026,t*length]
    },true)
  }
  group(50.093,0,6.637,1.414,()=>{
     archBand('rubblebed',0,2.687,0,1.019,.16,.259,-.183,26)
     archBand('aspen',0,2.676,.116,.986,.068,.099,-.188,26)
  })
  // The width increases abruptly at the threshold of the western bay.
  group(join,-.292,6.153,PI/2,()=>{
    archWall('rubblebed',0,-2.841,.087,5.994,5.972,.631,1.505,3.145,.051,27,'B')
    archBand('shellstone',0,.304,.414,1.468,.218,.168,.052,29)
    for(let f of [-1,1]){
       let x=f*1.585
       box('shellstone',x,-1.318,.448,.241,3.296,.197)
       cornice(x,.451,.342,.278,.189,'dressed')
    }
    for(let i=-1;i<=1;i++){
       projectArt('crosscut',1.841,-1.591+i*.342,.407,.416,.316,[123+179*(i+1),31,608+183*(i+1),608],.816)
    }
  })
}


function store(face){
 let X=58.645,Z=turn+2.511*face
 group(X,0,Z,face>0?PI:0,()=>{
    archWall('ancientwall',0,Y-.44,-.245,5.012,7.78,.525,1.804,4.193,.221,27,'B')
    archBand('shellstone',0,Y+3.753,.082,1.838,.229,.136,.22,26)
    archBand('dressed',0,Y+3.753,.057,1.773,.072,.087,.22,26)
    for(let f of [-1,1]){
      box('rubblebed',f*1.923,Y+1.753,.068,.294,4.009,.198)
      cornice(f*1.934,.097,Y+3.773,.249,.179,'shellstone')
      box('shellstone',f*1.923,Y+1.37,.084,.368,2.733,.277)
      sphere('bronze',f*1.76,Y+3.151,.119,.051,7,5)
    }
    // Offset the tall closed store doors behind the grilles.
    block('walnut',-1.944,1.943,Y,1.71,-.774,-.64)
    for(let i=-5;i<=5;i++){
       let s=i*.306,H=4.738+sqrt(max(0,3.4-s*s))*.505
       box('wood',s,Y+H/2,-.566,.296,H,.144)
       for(let j=1;j<3;j++)box('walnut',s,Y+.241+1.118*j,-.484,.202,.952,.025)
    }
    for(let i=-2;i<=2;i++){
       let s=i*.744,H=Y+3.61+sqrt(3.27-s*s)
       rod('iron',[s,Y,-.114],[s,H,-.114],.023,5)
       for(let n=-2;n<=2;n++){
          let x=s+n*.133
          box('lead',x,Y+1.413,-.127,.024,2.916,.039)
          if(n)box('iron',x,Y+1.546,-.093,.022,2.474,.045)
       }
       for(let j=1;j<=3;j++){
          let y=Y+.222+.794*j
          const m='bronzeshade'
          rod(m,[s-.366,y,-.097],[s+.371,y,-.097],.027,6)
          box(m,s,y-.142,-.061,.571,.021,.049)
          if(!j||!i||j===1)continue
          box('iron',s,y-.458,-.052,.274,.244,.077)
          cruciform('bronze',s,y-.541,.014,.18,.119,.027)
          for(let f of [-1,1])for(let g of [-1,1])rod(m,[s+f*.101,y-.458+g*.101,-.014],[s+f*.248,y-.458+g*.221,-.044],.012,4)
       }
    }
    for(let j=0;j<12;j++){
       let x=(j-5.5)*.298,h=sqrt(max(0,3.422-x*x))
       rod('lead',[x,Y+3.019,-.094],[x,Y+3.921+h,-.094],.023,5)
    }
    box('lead',0,Y+3.006,-.117,3.813,.106,.084)
    // Small platform and shallow treads filling the gap at the base of the grilles.
    for(let j=0;j<lowerStep.length;j++){
       let [[a],[b]]=lowerStep[j],h=treadY[j+upperStep.length],x=(a+b)*.5
       box('sienna',(x-X-.198)*(face>0?-1:1),h-.405,.019, .543,.806,.594,'B')
    }
 })
}
function hall(){
 // The expanding bay is covered by a four-part groin. Two store rooms
 // open off the sides. All access remains on the central stair.
 for(let f of [-1,1])store(f)
 groin('limeplaster',58.688,Y+3.86,turn,5.428,5.122,2.814,24)
 block('rough',56.112,61.746,2.327,2.594,2.963,8.667)
 group(60.893,0,5.686,PI/2,()=>{
    archWall('shellstone',0,Y-.044,.036,5.148,7.062,.824,1.911,3.958,.371,34,'B')
    archBand('rubblebed',0,Y+3.914,-.379,1.863,.29,.197,.371,29)
    archBand('dressed',0,Y+3.914,.394,1.883,.257,.182,.371,29)
    for(let f of [-1,1]){
      box('rubblebed',f*1.992,Y+1.921,-.39,.317,4.003,.219)
      cornice(f*2.01,-.213,Y+3.935,.35,.689,'dressed')
      box('shellstone',f*2.007,Y+.264,-.382,.514,.652,.366)
    }
 })
 // Masonry core behind the vaulted incline. Light is enclosed inside
 // the passage. The terrace above is modelled with the cloister.
 block('rubblebed',48.563,54.294,3.851,4.533,3.445,7.934)
 block('rubblebed',54.25,56.541,3.821,3.957,3.445,7.934)
 block('rubblebed',55.991,56.71,1.967,3.935,4.168,7.872)
}
function lightwell(){
 const cups=[[50.023,6.59,2.916,3.549,1],[51.435,6.941,2.363,3.601,0],
  [52.774,6.712,1.815,3.121,0],[53.811,6.571,1.329,2.729,0],
  [55.308,6.321,.941,2.37,1],[56.81,6.163,.397,2.472,0],[58.182,5.911,-.596,2.315,1],[60.447,5.743,-.974,2.286,0]]
 for(let [x,z,y,top,on] of cups){
    const r=.076+(on?.008:0)
    vigil(x,y,z,top-y,r,on?'chasedbrass':'antique',on?'opal':'smoke',true)
    if(on){
       const Y=y-.629
       rod('bronze',[x,y-.281,z],[x,Y,z],.013,6)
       profile('brass',x,Y,z,[[0,.048],[.051,.077],[.086,.048],[.146,.011]],11)
       cyl('opal',x,Y-.125,z,.061,.129,18)
       ellipsoid('opal',x,Y-.132,z,.062,.04,.062,13,6)
       lamp(x,Y-.059,z,x<55?2.321:3.628,.576,[1,.781,.46],.264)
    }else{
       lamp(x,y+.15,z,.847,.453,[1,.745,.411])
    }
 }
 lamp(49.252,2.347,6.392,1.468,.747,[1,.826,.572])
 lamp(59.421,.188,5.732,3.114,1.183,[1,.883,.679])
}
export function descent(){
 withSeed(33956,()=>{
   treads()
   passage()
   hall()
   tag('furnish',lightwell)
 })
}

