import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'


import {calHeight as H} from './calvaryFrame.mjs'
import {balustrade} from './clerestory.mjs'
import {capital} from './capital.mjs'
import {withSeed,cutRecord} from './geom.mjs'

// Look north from the door. The pair at x=20.63 is offset from the
// higher arcade, and the two spans have different heights. The measured
// jamb points fit a tall curve with only a shallow point at the crown.
function highBay(x,r,y,high,z0,z1){
 const d=z1-z0,h=high-y,N=40,eps=.106
 function P(t,f=0){
    let a=PI*t,s=sin(a),c=cos(a)
    return [(r+f)*c,(h+f)*s*(1-eps*abs(c))]
 }
 group(x,y,(z0+z1)*.5,0,()=>{
   cutRecord(8,0,0,0,10.025-y,r,h,eps,d*.5)
   for(let a of [-1,1]){
     grid('dressed',N,8,(u,v)=>{
       let [x,y]=P(u)
       return [[x,mix(y,10.025-(high-h),v),a*d*.5],[0,0,a],x*a,y*(1-v)+v*(10.025-high+h)]
     },a>0)
     grid('basilica',N,2,(u,v)=>{
       let [x,y]=P(u,.173*v)
       return [[x,y,a*(d*.5+.013)],[0,0,a],a*x,y]
     },a>0)
     const edge=Array.from({length:N+1},(_,k)=>[...P(k/N,.148),a*(d*.5+.015)])
     coil('aspen',edge,.057,8)
   }
   for(let i=0;i<N;i++){
      let p=P(i/N),q=P((i+1)/N)
      uv((i%2)*.281,.16,()=>grid(i%3?'basilica':'dressed',1,4,(u,v)=>{
       let z=d*(v-.5),a=mix(p[0],q[0],u),b=mix(p[1],q[1],u)
       return [[a,b,z],unit([p[1]-q[1],q[0]-p[0],0]),(u+i)*.21,z]
      },true))
   }
 })
}
function pair(){
 const Z=15.846,D=17.509
 const left=16.481,right=25.411,p=20.227,q=21.034,Y=5.911
 block('dressed',15.01,left,-.032,10.045,Z,D)
 block('basilica',14.674,16.081,5.948,10.045,Z-.044,D+.038)
 block('dressed',right,26.245,H-.044,10.034,Z,D)
 block('dressed',p,q,5.904,10.025,15.837,17.446)
 block('dressed',20.326,20.933,5.903,9.821,15.61,17.402)
 // Rib rising from the shared abacus.
 block('basilica',20.34,20.912,5.896,9.805,15.532,15.962)
 highBay((left+p)*.5,(p-left)*.5,Y,9.357,Z,D)
 highBay((right+q)*.5,(right-q)*.5,Y,8.94,Z,D)
 for(let [x,w,f] of [[left,.819,-1],[right,.752,1]]){
   box('aspen',x+f*(w*.5-.055),Y-.09,(Z+D)*.5,w,.174,D-Z+.195)
   box('dressed',x+f*(w*.5-.086),Y-.235,(Z+D)*.5,w+.112,.093,D-Z+.218)
 }
 block('inner',21.955,29.592,11.99,12.374,17.416,22.78)
 block('basilica',25.932,27.355,9.952,12.203,17.48,22.732)
 block('basilica',22.633,27.128,9.94,12.226,21.531,22.698)
 groin('dressed',23.36,8.115,19.465,5.63,4.42,2.53,22)
 lamp(22.917,8.385,19.544,6.346,1.728,[1,.901,.773])
}
const G=13.983,R=1.375,S=6.653,Q=.251
function mosaic(){
 // Two sets of control points from the exposed part of the archivolt
 // in calmid8. Each parametric strip follows the ellipse of its own edge.
 group(G,S,0,0,()=>{
   archBand('karat',0,0,.009,R-.008,.384,.052,Q,48)
   tint(1.266,()=>grid('roseLetter',52,8,(t,v)=>{
     const c=cos(t*PI),s=sin(t*PI),a=c<0?1:0
     let U=969+mix(180,226,v)*c+s*(3+v*7)
     let V=mix(mix(763,816,a),mix(758,823,a),v)*(1-s)+mix(586,541,v)*s+12*s*abs(c)
     let pt=archPt(0,0,.038,R+.008+.354*v,Q,t)
     return [pt,[0,0,1],U/1280,1-V/1707]
   },true))
   for(let r of [R+.003,R+.363])mould('gold',0,0,.039,r,Q,.014,48,7)
   for(let f of [-1,1]){
     let x=f*(R+.175)
     box('calPillar',x,-.107,-.039,.372,.238,.159)
     box('calPaper',x,-.032,-.036,.39,.081,.219)
   }
 })
 // Lantern on the transept side. The thirteen blue cups on the inner
 // face of this arch are included in greekLights.
 tag('furnish',()=>{
   group(-.343,-.332,1.13,0,()=>{
   profile('vesselHot',G,7.102,.261,[[-.182,.05],[-.106,.102],[.033,.137],[.142,.116],[.18,.041]],14)
   for(let j of [-1,1]){
     cyl('brass',G,7.082+j*.167,.26,j>0?.082:.066,.063,10)
     sphere('gold',G,7.072+j*.216,.26,.042,10)
   }
   rod('gold',[G,7.221,.262],[G,8.457,.262],.012,6)
   cruciform('gold',G,7.322,.264,.174,.136,.019)
   rod('calCast',[G,8.454,.264],[G,9.377,-1.196],.011,7)
   sphere('brass',G,8.454,.264,.04,8,5)
   lamp(G,7.126,.425,2.333,.385,[1,.819,.422],.688)
   halo(G,7.107,.392,.84,[1,.836,.514],.472)
   })
 })
}
function chapels(){
 group(26.095,0,0,-PI/2,()=>{
    const base=4.575,l=7.091,u=11.605,d=.834
    let arch=(x,r,s,q,a,b,material)=>{
       let w=min(x-a,b-x)
       archWall(material,x,base,-d*.5,w*2,9.955-base,d,r,s-base,q,32,'BT')
       if(x-w>a+.002)block(material,a,x-w,base,9.955,-d,0,'BT')
       if(x+w<b-.002)block(material,x+w,b,base,9.955,-d,0,'BT')
    }
    arch(9.444,1.563,6.284,.249,l,u,'dressed')
    block('dressed',l,7.881,-.024,base,-d,0)
    block('dressed',11.007,u,-.024,base,-d,0)
    archBand('basilica',9.444,6.285,.017,1.53,.365,.088,.249,40)
    block('dressed',l,u,4.067,4.611,-3.99,-.006)
    block('basilica',l,u,3.941,4.078,-1.151,-.344)
    box('iron',9.444,5.082,-.298,3.148,.047,.042)
    box('iron',9.444,5.374,-.298,3.148,.055,.057)
    for(let j=0;j<24;j++)box('iron',7.946+3*j/23,4.981,-.295,.019,.777,.024)
    block('inner',l,u,9.614,10.084,-9.524,-.772)
    block('basilica',u,12.007,4.123,4.623,-7.733,-.238)
    arch(G,R,S,Q,u,16.421,'dressed')
    arch(19.512,1.605,6.378,.164,16.421,21.676,'dressed')
    archBand('basilica',19.512,6.378,.009,1.579,.203,.136,.164,36)
    mould('aspen',19.512,6.378,.073,1.781,.164,.047)
    block('inner',21.516,22.892,4.308,10.096,-10.986,-.246)
    block('inner',12.211,21.513,9.913,10.209,-11.162,-.582)
    mosaic()
    group(u,0,.038,0,()=>{
       tube('aspen',0,H-.01,0,.305,.289,4.847,30,'BT')
       profile('fossil',0,9.351,0,[[0,.296],[.041,.315],[.07,.314],[.109,.297],[.155,.315],[.371,.415],[.395,.42],[.43,.408]],28)
       box('aspen',0,9.814,-.076,.961,.176,.981)
       ring(0,9.447,0,.363,32,()=>ellipsoid('aspen',0,.167,.012,.019,.134,.057,6,7))
    })
    // The scrollwork projects in front of a blind gallery. Above are
    // the narrow barred recesses recorded from the transept floor.
    group(11.414,9.934,.348,PI,()=>balustrade(0,0,0,8.675,true))
    block('dressed',7.014,15.972,9.628,9.959,-.864,.328)
    block('dressed',7.029,15.954,9.901,15.932,-1.218,-.795)
    group(11.59,0,.113,0,()=>{
       tube('aspen',0,9.859,0,.266,.264,3.236,28,'BT')
       capital(13.016,.262,.71,.832,'aspen',true)
    })
    for(let x of [9.402,13.851]){
       archWall('dressed',x,9.938,-.362,4.36,5.934,.885,1.771,3.255,.096,32,'B')
       archBand('basilica',x,13.193,.03,1.773,.228,.263,.096,32)
       mould('aspen',x,13.193,.17,1.981,.096,.034)
       for(let i of (x>11?[-1,1]:[0])){
          windowArch(x+.316*i,10.022,-.766,i?.465:1.012,1.371,{q:.098,m:'aspen',trim:.084,glass:'walnut',nx:3})
       }
       windowArch(x+.014,12.42,-.769,.556,1.098,{m:'aspen',trim:.062,glass:'charcoal',nx:3})
    }
    block('dressed',11.515,11.731,9.923,15.875,-.922,-.012)
    for(let i of [7.378,15.687])block('dressed',i-.236,i+.236,9.934,15.89,-.897,.066)
 })
}
export function calvaryBays(){withSeed(227695,()=>grain(.489,()=>{pair();chapels()}))}
