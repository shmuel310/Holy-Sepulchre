import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,cutRecord} from './geom.mjs'
import {greekWeb,dNormal,apex} from './greekSurface.mjs'
import {qcurve,smooth} from './latinSurface.mjs'
import {pulpit} from './pulpit.mjs'
import {coord} from './latin.mjs'
// Facing the altar the left side is the north. East is positive X.
// The slightly leaning ridge follows the diagonal bands in the
// photographs looking from the stairs towards the silver screen.
const gilt='golScallop',dark='latDark',foil='golLip',edge='calBrass'
const sill=6.672,spring=6.654
const sample=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n))
function blend(points,t){
 const s=clamp(t)*(points.length-1),i=min(points.length-2,floor(s))
 return points[i].map((a,j)=>mix(a,points[i+1][j],s-i))
}
function nrm(func,u,v){
 let e=.00018
 return unit(crossP(minus(func(u+e,v),func(u-e,v)),minus(func(u,v+e),func(u,v-e))))
}
function pixel(P,normal,p,w=1280,h=960){
 return [P,normal,p[0]/w,1-p[1]/h]
}
function web(){
 // One square mesh with a high sample count on the groins. UV grid
 // also used in the inverse projection pass, including the edge return.
 tint(1.031,()=>grid('golCeiling',106,106,(u,v)=>{
   let a=2*u-1,b=2*v-1
   return [greekWeb(a,b),dNormal(a,b),u,v]
 }))
 // The four groins carry a dark narrow welt under the gold leaf.
 for(let i of [-1,1])for(let j of [-1,1]){
   let path=t=>{
      const a=.046+.946*t,p=greekWeb(i*a,j*a)
      return [p[0],p[1]-.006,p[2]]
   }
   coil('green',sample(36,path),.011,6)
 }
}
export const westRib=32.084,eastRib=33.069
export function threshold(t,x=westRib,r=0){
 const a=t*PI,c=-cos(a),q=abs(c)
 const h=mix(1.767,1.683,t)
 const y=spring+sin(a)*(h+r)*(1-.129*q)
 return [x,y,14.181+c*((c<0?2.093:2.113)+.982*r)]
}
function intrados(){
 const P=(u,v)=>threshold(u,mix(westRib,eastRib,v))
 // The broad soffit shows a pair of pictures on each side and the
 // scrollwork of the painted centre. Use the closer perspective for
 // the inscription over the chair and the more oblique view to the left.
 for(let j of [-1,1]){
   let sign=j<0?1:-1
   const f=(u,v)=>P((j<0?0:1)+u*.5*sign,v)
   function patch(key,u0,u1,n,bright,cb){
     tint(bright,()=>grid(key,n,15,(u,v)=>{
       let k=mix(u0,u1,u),p=f(k,v)
       const pt=cb(u,v,p)
       return pixel(p,mul(nrm(f,k,v),-sign),pt,1280,key==='golArch'?1707:key==='golNorthChap'?850:960)
     },sign>0))
   }
   if(j>0){
     patch('golNorthChap',0,.373,21,1.686,(u,v)=>{
        let l=blend([[1242,248],[1208,171],[1157,91],[1106,31]],u),
            r=blend([[1048,335],[1003,247],[949,164],[886,104]],u)
        return blend([l,r],v)
     })
   }else{
     patch('golGate',0,.373,21,1.761,(u,v)=>{
        let l=blend([[212,487],[240,406],[292,339],[354,299]],u)
        let r=blend([[271,506],[301,425],[344,380],[403,342]],u)
        return blend([l,r],v)
     })
   }
   patch('golNorthChap',.373,.677,21,1.746,(u,v)=>{
      // Lower painted surface with a narrow gold edge at the back.
      const a=blend([[1135,112],[1106,78],[1082,45],[1042,21]],u)
      const b=blend([[992,191],[950,162],[912,122],[851,76]],u)
      return blend([a,b],v)
   })
   patch('golArchTip',.677,1,21,1.233,(u,v)=>{
      let a=blend([[297,123],[375,68],[451,38],[521,22],[582,15]],u)
      let b=blend([[404,264],[474,241],[542,216],[621,181],[728,175]],u)
      return blend([a,b],v)
   })
 }
 for(const [x,m,r] of [[eastRib,foil,.019],[eastRib-.031,dark,.011],[eastRib-.054,gilt,.007],[westRib+.093,edge,.018]]){
   coil(m,sample(64,u=>threshold(u,x)),r,6)
 }
 // A narrow overhanging fillet behind the scallops.
 const band=(u,v)=>threshold(u,mix(westRib-.038,westRib+.205,v),.045)
 grid('golSun',88,4,(u,v)=>[band(u,v),mul(nrm(band,u,v),-1),u*14,v],true)
 for(let t of [.1865,.3385,.5,.6615,.8135]){
   coil('golGold',sample(10,u=>threshold(t,mix(westRib,eastRib,u),-.006)),.012,7)
 }
 const a=sample(68,t=>threshold(t))
 for(let j=1;j<a.length;j++){
   let [x,y,z]=interp(a[j-1],a[j],.5)
   cutRecord(0,.5*(westRib+eastRib),y,z,9.915-y,.5*(eastRib-westRib),.5*(a[j][2]-a[j-1][2]))
 }
 for(let k of [0,1]){
   let x=k?eastRib:westRib
   const g=(u,v)=>{
      let [w,y,z]=threshold(u,x)
      return [x,y+v*(9.917-y),z]
   }
   grid('green',74,6,(u,v)=>[g(u,v),[k?1:-1,0,0],u*5,v*2],!!k)
 }
}
function galleryFront(){
 // The painted lip recesses slightly towards the crest. The bar at
 // the top of the cross lies in a separate bay several metres behind it.
 const T=(u,v)=>{
   let P=threshold(u,westRib-.018)
   let Q=greekWeb(1,2*u-1)
   return [P[0]-.015*v,mix(P[1],Q[1],v),mix(P[2],Q[2],v)]
 }
 const vol=(a,b,material,m,n,brightness,f)=>{
   tint(brightness,()=>grid(material,m,n,(u,v)=>{
     let t=mix(a,b,u)
     return pixel(T(t,v),[-1,0,0],f(u,v))
   }))
 }
 vol(0,.265,'golGate',24,8,1.348,(u,v)=>{
    let l=blend([[217,461],[229,415],[255,352],[292,310],[334,271]],u)
    let r=blend([[186,464],[201,397],[215,323],[255,262],[318,205]],u)
    return blend([l,r],v)
 })
 vol(.265,.763,'golGarland',49,14,2.495,(u,v)=>{
    let pixel0=blend([[116,650],[244,525],[394,455],[534,418],[711,418],[863,442],[1018,500],[1163,604]],u)
    let pixel1=blend([[114,596],[224,474],[383,347],[545,306],[698,302],[876,365],[1021,426],[1195,569]],u)
    let p=blend([pixel0,pixel1],v)
    if(p[0]>458&&p[0]<511&&p[1]<380)p[0]+=44*(1-smooth((p[1]-369)/11))
    return p
 })
 vol(.763,1,'golGate',24,8,1.398,(u,v)=>{
    let l=blend([[905,263],[961,319],[1004,378],[1035,437],[1069,499]],u)
    let r=blend([[917,174],[984,269],[1034,340],[1066,423],[1087,496]],u)
    return blend([l,r],v)
 })
 const line=t=>{let [x,y,z]=T(t,.976);return [x-.006,y,z]}
 coil('green',sample(52,line),.015,6)
 // Waved metal edging. There are about 3.5 corrugations between
 // two of the support points in the centre detail.
 const N=38*10
 const tooth=(u,v)=>{
   let phase=38*tau*u+.58, r=-.033+.0305*cos(phase)
   let p=threshold(u,westRib-.083+.224*v,r)
   p[0]+=.009*sin(phase)*(1-v)
   return p
 }
 grid(gilt,N,4,(u,v)=>[plus(tooth(u,v),mul(nrm(tooth,u,v),.005)),nrm(tooth,u,v),u*36,v])
 grid(gilt,N,4,(u,v)=>[tooth(u,v),mul(nrm(tooth,u,v),-1),u*36,v],true)
 for(let v of [0,1])coil(v?foil:'golGold',sample(N,t=>tooth(t,v)),v?.008:.006,5)
 const lip=(u,v)=>interp(tooth(u,0),threshold(u,westRib-.041,.066),v)
 grid('golSun',N,1,(u,v)=>[lip(u,v),nrm(lip,u,v),u*29,v*.2])
 for(let [z,t] of [[12.034,0],[16.369,1]]){
    let x=westRib-.131
    box(dark,x,6.638,z,.192,.054,.175)
    cyl(foil,x-.01,6.627,z,.059,.043,14)
    lamp(x-.077,6.697,z,.631,.434,[1,.644,.236])
 }
}
export function greekShell(){
 withSeed(170905,()=>grain(.389,()=>{
   web()
   archOpenings()
   pulpit()
   intrados()
   galleryFront()
 }))
}

const pale='golEnamel',sugar='golCream',stone='calPillar',rock='basilica'
function pier(u,x,w,z,flat=0){
   // Pale painted panels over a book-matched rose marble plinth.
   group(x,0,z,u,()=>{
     let end=w/2
     box('golRose',0,4.815,0,w,.338,.048,'K')
     box('porphBase',0,4.690,.026,w,.076,.012,'K')
     box('calBrass',0,4.98,.024,w,.026,.019,'K')
     box(flat?sugar:pale,0,5.808,0,w,1.631,.046,'KT',.284)
     for(const [y,h,d,m] of [[6.612,.051,.076,'latDark'],[6.642,.019,.097,'latBright'],[6.66,.027,.087,'gold']]){
       box(m,0,y,.002,w,h,d,'K')
     }
     for(let k of [-1,1]){
       box(flat?pale:sugar,k*(end-.04),5.802,.024,.079,1.624,.019,'K')
       box(foil,k*(end-.077),5.798,.039,.012,1.632,.009,'K')
     }
   })
}
// Front wall of each opening seen from within the western bay. End
// coordinates are deliberately different at the two springing points.
function paintedRing(n){
 const west=n===0,north=n===1
 const mid=west?13.983:north?29.485:29.789
 const edgeL=west?12.608:north?27.545:28.162
 const edgeR=west?15.358:north?31.425:31.483
 const point=t=>{
    if(west){
       let [a,b]=arc(1.375,.251,1-t)
       return [26.952,6.653+b,mid+a]
    }
    if(north){
       let [a,b]=arc(1.94,.104,1-t)
       return [mid+a,6.453+b,11.977]
    }
    let i=-cos(PI*t),v=mid+i*(i<0?mid-edgeL:edgeR-mid)
    return [v,6.704+(1.92-.065*abs(i)+.089*i)*qcurve(abs(i),.204),16.435]
 }
 const outer=u=>{
   let p=west?greekWeb(-1,2*u-1):greekWeb(2*u-1,north?-1:1)
   if(west)p[0]=26.964
   else p[2]=north?max(11.989,p[2]+.008):min(16.421,p[2]-.017)
   p[1]+=.061
   return p
 }
 const pos=(u,v)=>interp(point(u),outer(u),v)
 // Rotating to the side maintains the painted angels and crosses
 // upright around the spandrels. Close and open the border at the crown.
 for(let k of [0,1]){
   let V=k?1:-1,M=west&&k?'golArchW':'golArchN'
   let f=(t,v)=>pos(k?1-.5*t:.5*t,v)
   tint(M==='golArchW'?1.109:1.387,()=>grid(M,44,12,(u,v)=>{
        let lp=M==='golArchW'?[[1069,752],[1047,567],[1012,408],[965,272],[904,190],[808,126],[696,98]]:
       [[185,931],[208,690],[243,493],[303,339],[368,239],[472,171],[593,154]]
     let rp=M==='golArchW'?[[1190,740],[1167,544],[1121,373],[1061,225],[975,111],[848,42],[712,12]]:
       [[11,948],[37,680],[109,459],[183,286],[303,151],[449,65],[603,45]]
     let uv=blend([blend(lp,u),blend(rp,u)],v)
     let normal=west?[1,0,0]:north?[0,0,1]:[0,0,-1]
     return pixel(f(u,v),normal,uv)
   },west?!k:north?!!k:!k))
 }
 const line=v=>sample(84,t=>pos(t,v))
 coil('green',line(.974),.017,5)
 coil('golGold',line(.012),.013,6)
 coil('latDark',line(.032),.022,5)
 if(west||north){
   // The paintings visible on the inner face of each arch are separate
   // compositions from the band on its front. Match four measured side
   // edges to the rectified panels.
   const spec=(t,v)=>{
     const p=point(t)
     return west?[mix(26.119,26.953,v),p[1]-.014,mid+(p[2]-mid)*.99]:
                 [mid+(p[0]-mid)*.993,p[1]-.014,mix(11.097,11.976,v)]
   }
   for(let k of [0,1]){
     let sign=k?-1:1
     let f=(t,v)=>spec(k?1-t*.5:t*.5,v)
     const part=(m,t0,t1,N,lum,cb)=>{
        tint(lum,()=>grid(m,N,14,(u,v)=>{
           let t=mix(t0,t1,u)
           let dir=(west?-1:1)*sign
           return pixel(f(t,v),mul(nrm(f,t,v),dir),cb(u,v),1280,m==='golPierW'?2775:m==='golArchL'||m==='golArchTip'?853:960)
        },(west?-1:1)*sign<0))
     }
     let panel0=(u,v)=>{
        let A=blend([[1113,2109],[1015,1735],[929,1289],[900,898],[886,513]],u)
        let B=blend([[236,2182],[323,1756],[395,1285],[407,913],[377,495]],u)
        return blend([A,B],v)
     }
     const reverse=(u,v)=>panel0(u,1-v)
     if(west&&k){
        part('golPierW',0,.719,39,1.153,panel0)
     }else if(west){
        part('golArchL',0,.719,39,1.724,(u,v)=>{
          let A=blend([[187,811],[233,673],[278,510],[341,369],[405,233],[484,76]],u)
          let B=blend([[4,766],[7,598],[12,421],[34,251],[72,116],[106,8]],u)
          return blend([A,B],1-v)
        })
     }else if(!k)part('golPierW',0,.719,39,1.401,reverse)
     else part('golArchN',0,.719,39,1.522,(u,v)=>{
        let A=blend([[872,935],[832,759],[763,546],[698,390],[613,280]],u)
        let B=blend([[1102,940],[1020,725],[901,515],[814,317],[718,213]],u)
        return blend([A,B],v)
     })
     part('golArchTip',.719,1,16,1.123,(u,v)=>{
        let A=blend([[352,83],[410,64],[511,30],[599,14]],u)
        let B=blend([[418,276],[473,247],[548,214],[637,196]],u)
        return blend([A,B],k?1-v:v)
     })
   }
   for(let v of [.015,.961])coil(foil,sample(68,t=>spec(t,v)),.014,6)
 }
}
function archOpenings(){
 // The opening to the dark gallery carries a cut through the wall.
 archWall(rock,29.485,4.615,11.486,5.227,5.48,.95,1.94,1.838,.104,48,'BT')
 block('basilica',31.902,33.356,4.615,10.143,10.617,12.028,'BT')
 block('basilica',31.51,32.511,4.615,10.143,11.676,12.008,'BT')
 // The narrow returns of both chapel piers.
 block('golCream',32.075,33.094,4.636,sill,11.961,12.095,'BT')
 block('golCream',32.071,33.081,4.64,sill,16.286,16.475,'BT')
 block('green',31.977,33.096,sill-.021,9.892,11.901,12.109,'BT')
 block('green',31.983,33.111,sill-.029,9.897,16.266,16.51,'BT')
 // Close the wall returns above the corbel where the ceiling tapers.
 for(let z of [12.02,16.379]){
   let k=z<14?1:-1
   grid('green',63,3,(u,v)=>{
     let [x,y,a]=greekWeb(2*u-1,-k)
     let s=k>0?11.839:16.592
     return [[x,mix(y-.031,y+.088,v),mix(s,a+.037*k,v)],[0,0,k],u*4,v]
   },k<0)
 }
 for(let n of [0,1,2])paintedRing(n)
 pier(0,32.582,1.03,12.097)
 pier(PI,32.586,1.028,16.287)
 pier(PI,31.757,.572,16.41,1)
 pier(PI,27.522,1.292,16.354,1)
 pier(PI/2,26.941,.923,12.146,1)
 pier(PI/2,26.945,1.074,15.887)
 pier(-PI/2,32.07,.461,16.477,1)
 pier(-PI/2,32.066,.405,11.899,1)
 pier(0,31.745,.644,12.016)
 pier(0,27.218,.691,11.978,1)
 pier(PI/2,27.569,.934,11.499,1)
 for(let [x,z,dir,w] of [[27.29,16.316,PI,.789],[31.774,16.386,PI,.626],[32.111,12.032,0,.667],[26.962,12.312,PI/2,.687]]){
    group(x,0,z,dir,()=>{
      tint(1.465,()=>grid('golArchN',15,28,(u,v)=>{
        let a=blend([[16,904],[68,595],[129,382],[211,242]],v)
        let b=blend([[173,912],[217,633],[267,396],[351,246]],v)
        return pixel([(u-.5)*w,6.652+v*1.75,-.008-.49*v*v],[0,0,1],blend([a,b],u))
      }))
    })
 }
 // The western jambs retain a narrow tail of the painted border.
 for(let z of [12.604,15.361])pier(z<14?0:PI,26.526,.859,z,1)
 // Gallery floor and backdrop behind the pulpit. Its inner end and
 // the course of the stairs are partly hidden in the photographs.
 block('floor',27.124,32.343,4.123,4.646,7.204,11.765,'B')
 block('floor',26.895,27.394,4.123,4.646,7.204,11.871,'B')
 block('dressed',26.693,32.519,4.618,10.204,6.929,7.338,'BT')
 block('calPillar',26.939,32.298,4.631,4.648,7.24,11.881,'BRLKF',.366)
 block('dressed',26.872,32.539,9.258,9.949,7.236,11.954,'T')
 groin('dressed',29.58,6.684,9.194,5.596,4.167,2.538,32)
 for(let k of [0,1])group(28.202+2.763*k,4.669,7.426,0,()=>{
    archWall('ash',0,-.022,.048,2.771,4.938,.302,1.064,2.611,.158,30,'BT')
    windowArch(0,.626,.019,1.468,2.831,{m:'calPaper',glass:'charcoal',nx:6})
    box('dressed',0,.454,.183,2.103,.911,.295,'KB')
    mould('basilica',0,2.589,.229,1.067,.158,.067,28)
    for(let j of [-1,1])box(stone,j*1.163,1.286,.16,.141,2.576,.254)
 })
 // The old inner handrail can be seen through the opening.
 group(28.471,4.645,10.791,0,()=>{
    box('calPaper',0,.117,0,1.991,.222,.198,'B')
    for(let j=0;j<11;j++)baluster('calPillar',-.925+j*.183,.22,0,.71,.081,10)
    box('calPillar',0,.943,0,2.029,.117,.218)
    for(let k of [-1,1])box('sugar',k*.988,.514,0,.147,1.035,.226)
 })
 lamp(29.263,6.98,8.774,1.031,1.336,[.671,.765,.964])
}

