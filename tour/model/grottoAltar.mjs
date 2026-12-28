import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutDome,cutRing,withSeed} from './geom.mjs'
import {projectArt} from './ornament.mjs'
import {bronzeHelena} from './grottoFigure.mjs'
// Local +X looks into the apse. Elevations relative to the exposed
// stone pavement below the altar. Contemporary state as in 2011 and 2019.
const apse='caveApse',chisel='whiteBush',base='pedestalBase',chalk='carving'
const level=.153,R=1.535,S=3.818,h=1.421,top=5.445
const half=PI/2
const pix=t=>.0008+.9984*t
function wall(){
 cutRing(0,0,0,S,R,1.944,36,0,PI)
 cutDome(0,S,0,1.944,6.143-S,1.491,0,h,36,0,PI)
 // The conch and walls share one unwrapped set of coordinates. Avoid
 // leaking an adjacent image at the edge of the UV rectangle.
 tube('rubblebed',0,0,0,1.946,1.946,6.136,43,'',0,PI)
 disk('rubblebed',0,6.136,0,1.946,36,true,0,0,PI)
 let k=3.665/(3.665+2.393)
 grid(apse,66,46,(s,t)=>{
   let a=PI*s,b=sin(a),c=-cos(a),y=mix(.145,S,t)
   let rho=R+.0081*sin(27*a)*sin(21*y+8.61*a)+.0052*sin(12.463*y+59*a)
   return [[b*rho,y,c*rho],unit([-b,.021*sin(y*13),-c]),pix(s),pix(k*t)]
 })
 grid(apse,72,30,(s,t)=>{
   let a=PI*s,b=sin(a),c=-cos(a),v=half*t
   let r=cos(v)*1.491*(1-.081*t**1.8)
   return [[b*r,S+h*sin(v),c*r-.013],unit([-b*cos(v),-sin(v),-c*cos(v)]),pix(s),pix(mix(k,1,t))]
 })
 // String course of darker limestone and a slightly chamfered lip.
 profile('chisel',0,S,0,[[-.223,1.548],[-.192,1.483],[-.027,1.466],[-.018,1.442],[.017,1.439],[.036,1.531]],53,0,PI,true)
 // A small projection in front of the half dome, with an ogival ring.
 let q=.5*(((top-S)/1.461)**2-1)
 group(0,0,0,-half,()=>{
    archWall('mutedstone',0,.031,.196,3.529,5.807,.409,1.487,S-.031,q,32,'B')
    let N=17
    for(let i=0;i<N;i++){
      let a=(i+.009)/N,b=(i+.991)/N
      let d=rand(.508,.541)
      uv(rand(),rand(),()=>tint(rand(.856,.999),()=>archBand(pick([base,'tufa','burn','coquina']),0,S,.212,rand(1.417,1.452),rand(.279,.339),d,q,2,a,b,'K')))
    }
    for(let f of [-1,1]){
      // Stone returns of slightly unequal width.
      let a=level
      while(a<S-.015){
        let l=a+rand(.294,.434)
        if(l>S-.203)l=S
        let d=rand(.52,.573)
        uv(rand(),rand(),()=>tint(rand(.879,1.057),()=>box(pick([base,'burn','tufa','coquina']),1.575*f,(a+l)/2,.214,rand(.235,.295),l-a-.007,d,'BT')))
        a=l
      }
      box('chisel',1.596*f,S-.077,.225,.316,.172,.559)
      let a0=[1.526*f,3.981,.357],b0=[1.291*f,3.769,.318]
      let l=interp(a0,b0,.642)
      rod('iron',a0,l,.014,8)
      rod('polished',a0,interp(a0,l,.21),.047,11,.05,true)
      rod('blackiron',l,b0,.031,11,.051,true)
      rod('spot',b0,interp(a0,b0,1.019),.046,11,.043,true)
      lamp(b0[0],b0[1]-.019,b0[2]-.245,1.884,.68,[1,.917,.799])
      halo(b0[0],b0[1]-.041,b0[2],.21,[1,.893,.793],.18)
    }
    // The front is slightly pointed while the top of the conch is rounded.
    grid(apse,44,12,(s,t)=>{
       let [u,v]=arc(1.462,q,1-s)
       let p=half+Math.asin(clamp(u/1.465,-1,1)),V=S+h*sin(p)
       let r=cos(p)
       return [[u,mix(S+v,V,t),.116-.146*t],unit([r,-sin(p),.392]),pix(s),pix(mix(.941,1,t))]
    },true)
    for(let f of [-1,1])block('coquina',min(1.419*f,1.834*f),max(1.419*f,1.834*f),0,3.872,-.279,-.006)
 })
}
function plate(f){
  // Small heraldic shields mounted on the wall.
  group(0,0,0,half-f*.546,()=>group(0,1.26,1.481,PI,()=>{
    const rim='polished',inset='castStatue',h=.249
    for(let m of [rim,inset])grid(m,14,13,(s,t)=>{
       let x=2*s-1,r=sqrt(1-(max(0,1-t*1.14)**1.42))
       let k=m===rim?1.015:.96
       return [[r*x*.103*k,(t-.51)*h*k,.021+r*.034*(1-x*x)+(m===rim?0:.004)],unit([x*.57,t-.77,1]),.121*s,.247*t]
    })
    for(let i=-3;i<=3;i++){
       rod('chasedbrass',[i*.022,.088,.062-.003*i*i],[i*.022,.003,.062-.003*i*i],.002,4)
       rod('bronze',[-.063,.048+.021*i,.047],[.063,.048+.021*i,.047],.0025,5)
    }
    box('bronze',0,.123,.028,.134,.04,.065)
    for(let j=-1;j<=1;j++){
       group(.041*j,.122,.079,0,()=>archBand(inset,0,0,0,.025,.008,.027,1.07,9))
    }
    sphere(rim,0,.188,.081,.011,8,4)
  }))
}
function marbleStep(){
 const tile=['honeyflag','sienna','crema','tufa','crema','honeyflag','crema','field']
 // First row overhangs the step. Corner continues to the arch in the
 // side wall. The rails and flat marker to the south are below this.
 poly('field',[[-1.196,-1.907],[-1.203,1.812],[-.406,1.832],[1.039,1.192],[1.536,.57],[1.544,-.69],[.156,-1.975]],-.088,.146,'B')
 disk('tufa',0,.148,0,1.556,43,true,0,0,PI)
 for(let j=0;j<8;j++){
   let r=-1.204+j*.329
   for(let k=-5;k<=5;k++){
     let l=.426*k-.235
     if(hypot(r+.34,l+.189)>1.802&&r>-.119)continue
     uv(rand(),rand(),()=>tint(rand(.893,1.017),()=>block(pick(tile),r,r+.327,j?level-.031:.002,level+rand(-.0005,.001),l,l+.424,'B')))
   }
 }
}
function bush(x0,x1,y0,y1,z0,z1,patch=false){
  // Roughly pecked faces, particularly on the monolithic upright.
  block(chisel,x0+.023,x1-.021,y0,y1,z0+.022,z1-.022,'B')
  for(let f=0;f<4;f++){
    if(f===2&&patch)continue
    let w=(f%2?x1-x0:z1-z0),d=(f%2?z1-z0:x1-x0),h=y1-y0
    let a0=rand(11,38)
    let front=f===0
    group((x0+x1)/2,y0,(z0+z1)/2,half*(f-1),()=>{
       const xy=(s,t)=>{
         let x=(s-.5)*w,y=t*h
         let e=clamp((.5-abs(s-.5))*w*47)*clamp(min(t,1-t)*h*57)
         let D=sin(a0+72*y-14*x)*sin(37*x+14*y)+.6*sin(159*x+78*y)+.17*sin(163*y+59*x)
         return [x,y,.5*d-.009*(1-e)+e*(.0035*D-.001+sin(45*y+14*x)*.0018)]
       }
       const F=(s,t)=>[xy(s,t),unit(crossP(minus(xy(s+.002,t),xy(s-.002,t)),minus(xy(s,t+.002),xy(s,t-.002)))),w*s,h*t]
       grid(chisel,ceil(w*33),ceil(h*33),F)
       for(let f of [-1,1])grid(chisel,2,5,(s,t)=>[[f*(.5*w-.009*s),t*h,d/2-.009+.009*s],unit([f,.011,1]),.021*s,h*t],f>0)
       for(let t of [0,1])grid(chisel,ceil(w*29),1,(s,u)=>[[(s-.5)*w,h*t,d/2-u*.022],[0,t*2-1,0],w*s,u*.022],!t)
    })
  }
}
function table(){
 // Chiselled pedestal with a flush inset. The inscription is from
 // the close-up instead of the overall altar view.
 block(base,.793,1.536,.147,.188,-.374,.374,'B')
 block(chisel,.817,1.496,.187,.268,-.358,.358,'B')
 block('tufa',.854,1.475,.267,.325,-.328,.328,'B')
 bush(.89,1.448,.323,2.581,-.314,.312,true)
 group(.89,.628,-.002,-half,()=>{
    box('tufa',0,0,.006,.514,.594,.021,'K')
    projectArt('donation',0,0,.017,.478,.564,[[165,413],[757,326],[692,815],[218,988]],.986)
 })
 block(base,-.711,.118,level,.278,-.745,.748,'B')
 for(let f of [-1,1]){
   bush(-.643,.048,.272,.862,f*.564-.149,f*.564+.149)
 }
 block('dressing',-.698,.078,.866,.934,-.734,.755,'B')
 for(let [w,d,y] of [[1.534,.805,.877],[1.588,.849,.899],[1.628,.889,.923]]){
    box('carving',-.315,y,.009,d,.029,w,'TB')
 }
 box('sienna',-.313,.954,.002,.931,.056,1.659)
 box('honeyflag',-.313,1.006,.002,.937,.06,1.674)
 for(let k of [-1,1]){
    for(let j of [-1,1]){
       group(-.308+.356*k,1.037,.652*j,0,()=>{
          for(let t=0;t<2;t++)box('oldcut',0,0,0,t?.008:.061,.002,t?.061:.008)
       })
    }
 }
 for(let f of [-1,1])plate(f)
 // Candlelight below, narrow fixtures overhead in the conch.
 lamp(.558,.293,.124,.289,.449,[1,.768,.368])
 lamp(.521,.341,-.847,.432,.521,[1,.726,.349])
 lamp(.637,.516,1.034,.34,.582,[1,.742,.32])
}
export function caveAltar(){
 withSeed(11793,()=>{
    wall()
    marbleStep()
    tag('furnish',()=>{
      table()
      bronzeHelena()
    })
 })
}
