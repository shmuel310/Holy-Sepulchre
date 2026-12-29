import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing,cutRecord} from './geom.mjs'
import {ringStations as stations,shafts} from './ring.mjs'
import {panachranta} from './panachranta.mjs'
import {capital} from './capital.mjs'
import {rotundaCapital} from './rotundaCapital.mjs'
import {pierSide,dressedBay} from './ashlar.mjs'
import {withSeed} from './geom.mjs'

// Two shaft lengths and their principal diameters follow Coüasnon,
// Plates XI and XIX. Profiles of the current plinths, cornices and arches
// interpolate visible features in the photographic record. Refer to the
// guide's evidence register for the distinction between these sources.
import {ringDatum as y0,shaftFoot} from './observations.mjs'
const spring=6.466
const P=(a,r,y)=>[r*sin(a),y,r*cos(a)]
const dir=(a,x,z)=>[x*cos(a)+z*sin(a),0,z*cos(a)-x*sin(a)]
// A cross pattée emerges in shallow relief on three faces of many plinths.
function crossPlinth(z,y,l=.204){
 const a=.023,b=.067
 for(let i=0;i<4;i++){
   const R=i*PI*.5,x=cos(R),u=sin(R)
   const pos=(s,t,q=1)=>{
     let r=mix(a,l,t),k=mix(a,b,t**3.2)
     const v=r-.021*t*t*(1-s*s)
     return [v*x-k*s*u,y+v*u+k*s*x,z+q*(.036-.012*s*s)]
   }
   grid('baseCarving',6,7,(s,t)=>{
     let n=2*s-1,o=pos(n,t)
     return [o,unit([-.472*n*u,.472*n*x,1]),o[0],o[1]]
   },true)
   for(let j of [-1,1])for(let k=0;k<7;k++){
     let t=k/7,u=(k+1)/7,L=pos(j,t,0),H=pos(j,t),C=pos(j,u),B=pos(j,u,0)
     if(j>0)quad('baseCarving',L,H,C,B)
     else quad('baseCarving',B,C,H,L)
   }
   for(let j=-3;j<3;j++)quad('baseCarving',pos(j/3,1),pos(j/3,1,0),pos((j+1)/3,1,0),pos((j+1)/3,1))
 }
 box('baseCarving',0,y,z+.015,a*2,a*2,.042)
}
function squareCourses(m,rows){
 // Each line is a bed joint. Only the exposed surfaces are drawn.
 for(let i=1;i<rows.length;i++){
   let [a,x,top=m]=rows[i-1],[b,u]=rows[i]
   ring(0,0,0,0,4,()=>quad(top,[-x,a,x],[x,a,x],[u,b,u],[-u,b,u],.398))
   cutRecord(0,0,a,0,b-a,(x+u)*.5,(x+u)*.5)
 }
}
// Widths and changes of profile read from P258–261. In particular
// columns 6 and 10 have plain faces and 9 has a taller cross panel.
// [half width at foot, die, projection, bottom bed, start and end
// of die, overhang, end of square, end of round base]
const lower={
  2:[.768,.653,.762,.201,.36,.877,1.122,1.45,shaftFoot],
  3:[.767,.645,.768,.226,.446,.808,1.013,1.459,shaftFoot],
  4:[.721,.607,.712,.155,.316,.747,.999,1.296,1.479],
  5:[.732,.618,.733,.183,.326,.795,1.019,1.312,1.476],
  6:[.732,.623,.727,.183,.327,.714,.897,1.232,1.456],
  7:[.728,.621,.73,.176,.307,.794,1.009,1.267,1.486],
  8:[.733,.615,.731,.175,.31,.791,1.036,1.319,1.489],
  9:[.715,.604,.708,.103,.265,.869,1.056,1.321,1.503],
 10:[.744,.623,.746,.172,.331,.667,.852,1.213,1.438],
 11:[.736,.595,.713,.182,.343,.781,.923,1.266,1.449]
}
function plinth(index){
 const plain=index===3||index===6||index===10,ancient=index===2
 const [w,g,u,shoe,L,H,Q,T,b]=lower[index]
 const M='baseMarble'
 const shoulder=(T-Q)*.53
 let rows=[
    [-.009,w],[shoe-.017,w],[shoe-.007,w-.003],[shoe,w-.011,'baseShadow'],
    [shoe+.012,w-.014],[shoe+.019,w-.014],[shoe+.027,w-.023],
    [L-.04,g+.027],[L-.031,g+.019],[L-.026,g+.017],
    [L-.013,g+.018],[L-.006,g+.015],[L,g],[H,g],
    [H+.023,g+.012],[H+.05,g+.012],[H+.068,g+.023],[Q-.061,u-.047],
    [Q-.031,u-.042],[Q-.017,u-.033],[Q-.009,u-.009],[Q,u],
    [Q+shoulder-.012,u],[Q+shoulder,u-.009,'baseSalt'],
    [Q+shoulder+.009,u-.011],[Q+shoulder+.014,u-.007],[T-.019,u-.011],
    [T-.007,u-.021],[T,u-.047]
 ]
 if(index===3)rows=[[0,w],[shoe,w],[shoe+.023,w-.011],[L-.041,g+.024],[L,g],[H,g],[Q-.071,u-.03],[Q-.035,u-.027],[Q,u],[1.247,u],[1.271,u-.011],[1.309,u-.011],[1.337,u-.032],[T,u-.032]]
 squareCourses(M,rows)
 const [,W]=rows.at(-1)
 plane(M,0,T,0,W*2,W*2,.273)
 const r=index===3?.585:ancient?.553:.563
 const ledge=min(W-.005,max(r+.077,.664))
 profile(M,0,T,0,[[0,ledge-.013],[.061,ledge],[.093,ledge-.004],[.113,ledge-.019],[.125,ledge-.043],[.133,r+.019],[b-T-.017,r+.018],[b-T-.006,r+.009],[b-T+.002,r]],48)
 if(!plain&&!ancient)for(let a of [-PI/2,PI,PI/2])group(0,0,0,a,()=>crossPlinth(g-.001,(H+L)*.5,min(.208,.457*(H-L))))
}
// Diameters are specified in full in the measured register. The amount
// of inclination is an estimate consistent with the restoration account.
// Paired charts each hold four cylindrical patches, sampled at the
// visible flanks. The reverse of each column is a texture extension.
const surfaces={
 2:['rotundaRose',1,0],3:['rotundaRose',0,0],
 4:['rotundaRose',3,.09],5:['rotundaRose',2,-.24],6:['rotundaHoney',3,.28],
 7:['rotundaHoney',0,-.28],8:['rotundaHoney',1,-.55],9:['rotundaHoney',2,.01],
 10:['rotundaRose',2,.36],11:['rotundaHoney',0,.48]
}
function shaft(index){
 const type=index===2?2:index===3?3:0
 const b=lower[index][8]
 const [stone,chart,offset]=surfaces[index]
 const spec=shafts[index]||{length:4.973-b+.023*cos(.931*index),diameters:[1.126,1.093,1.067]}
 let [r,m,t]=spec.diameters.map(v=>v*.5),Y=spec.length,dz=index===3?.051:index===2?.042:.013
 let shape=type===2?
   [[0,r],[.031,r],[.061,r+.009],[.087,r+.009],[.116,r],[.302,r-.003],[Y-.259,m],[Y-.228,m],[Y-.209,m+.018],[Y-.181,m+.019],[Y-.157,t],[Y,t]]:
   [[0,r],[.148,r],[.167,r-.004],[.205,m],[Y-.057,t],[Y,t]]
 for(let j=1;j<shape.length;j++){
   let [lo,d]=shape[j-1],[hi,f]=shape[j]
   let dp=hi-lo,dr=f-d
   grid(stone,56,ceil(dp/.221),(s,v)=>{
     let a=tau*s+offset,y=mix(lo,hi,v),q=mix(d,f,v),x=sin(a),z=cos(a)
     return [[q*x,b+y,q*z-dz*y/Y],unit([dp*x,-dr+dp*z*dz/Y,dp*z]),(chart%2)*.5+.002+.496*s, (chart<2?.5:0)+.004+.492*y/Y]
   })
   cutRecord(1,0,b+lo,-dz*(lo+hi)/(2*Y),dp,d,f,56,0)
 }
 const bands=type===2?[.148,.371]:index===11?[.071,.175]:[.073,.177,.408]
 for(let h of bands){
   let u=h<.183?r:m+(t-m)*h/Y
   if(type===2)u=r-.004
   profile(h<.1?'baseMarble':'baseSalt',0,h+b,-dz*h/Y,[[0,u-.008],[.006,u+.009],[.018,u+.012],[.024,u+.005],[.028,u-.007]],48)
 }
 // Small metal sockets and dowel holes just below the necking.
 if(index===2||index===7||index===5)group(0,b+Y-.076,-dz,PI+(index===7?.079:-.231),()=>{
    rod('pitch',[0,0,t-.008],[0,0,t+.006],.023,10,.022,true)
    rod('night',[0,0,t+.006],[0,0,t+.008],.016,10,.015,true)
 })
 group(0,0,-dz,0,()=>rotundaCapital(b+Y-.003,t,spring-y0-b-Y+.005,1.417))
}

// The inner faces run around the cylinder, including the spandrels above
// the apertures. Both the horizontal section and the reveals follow this
// same surface, so the cut moves through the actual opening.
function web(m,A,B,R,S,y,top,ends=''){
 if(B<=A||top<=y)return
 cutRing(0,y,0,top-y,R,S,max(2,ceil(42*(B-A))),A,B-A)
 let n=max(2,ceil(22*(B-A)))
 for(let [d,h] of [[R,-1],[S,1]]){
   grid(m,n,max(1,ceil((top-y)/.479)),(s,t)=>{
     let a=mix(A,B,s),u=mix(y,top,t)
     return [P(a,d,u),[h*sin(a),0,h*cos(a)],R*a,u]
   },d===R)
 }
 if(ends.includes('D'))disk(m,0,y,0,S,n,false,R,A,B-A)
 if(ends.includes('U'))disk(m,0,top,0,S,n,true,R,A,B-A)
 if(ends.includes('L'))quad(m,P(A,R,y),P(A,S,y),P(A,S,top),P(A,R,top))
 if(ends.includes('R'))quad(m,P(B,S,y),P(B,R,y),P(B,R,top),P(B,S,top))
}
// Circular head on an unwrapped ring of wall. A and B delimit the
// sides at the bore radius R. The joints continue into the soffit.
function head(m,A,B,R,S,y,top,n=21,mod=.04){
 let c=(A+B)/2,d=(B-A)/2,r=R*d
 cutRecord(6,0,y,0,top-y,R,S,c,d,r,n)
 function shape(i,s){
   let a=PI*((i+s)/n-.5)
   return [c+sin(a)*d,y+cos(a)*r,a]
 }
 for(let [D,f] of [[R,-1],[S,1]]){
   grid(m,n,ceil((top-y)/.348),(s,t)=>{
    let [a,z]=shape(0,s*n),u=mix(z,top,t)
    return [P(a,D,u),[f*sin(a),0,f*cos(a)],R*a,u]
   },f<0)
 }
 for(let i=0;i<n;i++){
   uv(rand(-1,1),rand(-1,1),()=>tint(rand(1-mod,1+mod),()=>grid(m,1,max(3,ceil((S-R)/.264)),(s,t)=>{
     let [a,h,g]=shape(i,s),D=mix(R,S,t)
     let N=unit([cos(a)*(-sin(g)),-cos(g)*D/R,sin(a)*sin(g)])
     return [P(a,D,h),N,D,g*r]
   })))
 }
}
const bore=10.301,back=11.698,upper=10.49,higher=11.962
const corniceY=8.462,upperY=8.984
function squarePier({a,x,z,i,r}){
 let near=bore-r,far=11.981-r,w=i===7||i===8?.869:.898
 // Dressed piers, in six main courses to the springer of the original
 // ambulatory arch. Shallow bevels retain the true rectangular pier outline.
 group(x,0,z,a,()=>{
  const stone='beamJoint',q=.032
  let pts=[[-w,far-q],[-w,near+q],[-w+q,near],[w-q,near],[w,near+q],[w,far-q],[w-q,far],[-w+q,far]]
  let joins=[-.02,.153,.619,1.084,1.534,1.995,2.463,2.932,3.392,3.861,4.342,4.82,5.283,5.724,6.109,spring+.013]
  for(let j=0;j<joins.length-1;j++){
   let y=joins[j],u=joins[j+1]
   uv(rand(),rand(),()=>tint(rand(.958,1.042),()=>poly(stone,pts,y,u,j===joins.length-2?'B':'TB')))
   withSeed(11041+j*9127+i*32701,()=>{
    for(let f of [2,4,6,0]){
      let A=pts[f],B=pts[f+1]
      pierSide([A[0],0,A[1]],[B[0],0,B[1]],y,u,j,i,({2:0,0:1,4:3,6:2})[f])
    }
   })
  }
 })
}
function gallery(a,b,R){
 let A=a+.0246,B=b-.0246
 web('ligature',a,b,R+.044,R+.381,upperY-.072,upperY+.464,'U')
 web('caramel',a,b,R+.013,R+.41,upperY+.402,upperY+.51,'UD')
 web('alabaster',a,b,R-.016,R+.485,upperY+.486,upperY+.537,'UD')
 let near=a>2*PI+.16
 let m=near?'loftBand':'bronze'
 for(let y of [upperY+.561,upperY+.83]){
   let h=y>upperY+.7
   profile(m,0,0,0,[[y-.018,R+.19],[y-.018,R+.138],[y+.011,R+.138],[y+.018,R+.145],[y+.02,R+.185],[y+.011,R+.19],[y-.018,R+.19]],near?28:8,a,b-a)
 }
 for(let j=0;j<=14;j++){
   let u=mix(a,b,j/14)
   let r=R+.161
   let X=sin(u)*r,Z=cos(u)*r
   if(near){
     let d=j%7?.0095:.0179
     profile(m,X,upperY,Z,[[.531,d*1.73],[.595,d*1.73],[.609,d],[.673,d],[.68,1.36*d],[.703,1.36*d],[.71,d],[.781,d],[.8,1.42*d],[.823,1.45*d]],8)
   }else cyl(m,X,upperY+.531,Z,j%7?.01:.022,.313,6,'')
 }
}
function bay(A,B,l,r,index){
 let R=bore,d=back
 let L=l?l/R:0,H=r?r/R:0
 let a=A+L,b=B-H
 const m='beamJoint'
 web(m,A,a,R,d,spring,corniceY,'D')
 web(m,b,B,R,d,spring,corniceY,'D')
 head(m,a,b,R,d,spring,corniceY)
 dressedBay(A,B,a,b,R,d,spring,corniceY,spring,index)
 // Open upper level and recessed low balustrade. The last bay at each
 // end is framed by a slender shaft on the side of the great arch.
 R=upper
 a=A+(l?l+.091:.03)/R
 b=B-(r?r+.091:.03)/R
 let y=13.333,T=15.513
 web(m,A,a,R,higher,upperY,T,'R')
 web(m,b,B,R,higher,upperY,T,'L')
 head(m,a,b,R,higher,y,T,17)
 dressedBay(A,B,a,b,R,higher,y,T,upperY,index,true)
 gallery(a,b,R)
}
function balcony(a,b){
 let m='ligature',p=[[8.412,10.34],[8.43,10.178],[8.523,9.959],[8.849,9.959],[8.906,10.221],[8.939,10.221],[8.952,10.163],[8.996,10.163],[9.011,10.531]]
 cutRing(0,8.443,0,.561,10.011,11.969,152,a,b-a)
 profile(m,0,0,0,p,164,a,b-a,true)
 for(let j=0;j<69;j++){
  let u=mix(a,b,j/68)
  rod('pool',P(u,9.959,8.524),P(u,9.959,8.851),.0062,4)
 }
 disk(m,0,8.439,0,back+.013,105,false,bore-.04,a,b-a)
 for(let [u,f] of [[a,-1],[b,1]]){
   let q=P(u,11.718,8.723)
   for(let j=1;j<p.length;j++){
     let [y,r]=p[j-1],[v,s]=p[j]
     let A=P(u,r,y),B=P(u,s,v)
     if(f===1)tri(m,q,B,A)
     else tri(m,q,A,B)
   }
 }
}


// Double supports of the two end bays. Groups of paired smaller shafts
// on stone bases support two projecting corbels at each shoulder.
function twins(f){
 let x=9.488,z=5.011*f
 for(let i=0;i<2;i++){
  let X=x+i*.952,Z=z-f*i*.266
  for(let j of [-1,1]){
    let v=Z+j*.491
    group(X,0,v,0,()=>{
     profile('twinMarble',0,0,0,[[-.007,.492],[.067,.49],[.686,.468],[.699,.466],[.707,.463,'baseShadow'],[.716,.465],[.722,.469],[1.083,.469],[1.109,.478],[1.13,.485],[1.172,.484],[1.197,.449],[1.226,.434],[1.286,.433],[1.312,.465],[1.386,.467],[1.412,.425],[1.641,.422],[1.649,.434],[1.689,.434],[1.696,.421],[1.763,.421],[1.779,.439],[1.854,.439],[1.864,.416],[1.915,.416],[1.951,.45],[2.011,.451],[2.074,.414],[5.32,.388]],36)
     capital(5.309,.392,.821,.985,'alabaster',false)
     // Tapered impost, bevelled to support the flowing outer wall.
     squareCourses('basilica',[[6.126,.53],[6.237,.574],[6.359,.659],[6.473,.68]])
    })
  }
 }
 const outer=f===1
 let a=PI/2-f*.469
 group(0,0,0,a+PI,()=>{
  let y=13.322
  group(0,0,-10.504,0,()=>{
    profile('shaft',0,0,0,[[8.952,.361],[9.106,.369],[9.148,.329],[9.183,.268],[9.223,.271],[9.251,.243],[y-.588,.218],[y-.56,.25],[y-.512,.251],[y-.498,.228],[y-.22,.333],[y-.162,.387]],23)
    box('ligature',0,y-.08,0,.758,.196,.792)
    box('ligature',0,y-.185,0,.737,.126,.819)
    for(let j=-1;j<=1;j++){
      box('alabaster',0,y-.16+j*.066,.421,.383,.02,.03)
      if(j)sphere('caramel',j*.25,y-.16,.419,.035,6,4)
    }
    box('basilica',0,y+.244,0,.629,.487,.614)
  })
 })
}
function triumph(){
 // At the springing the inner front of the great arch meets the cupola
 // cylinder. The rear of the opening passes east into the crossing vault.
 let a=PI/2,R=upper,S=back+.366,e=.356,T=15.53,y=10.27
 const l=a-.469,b=a+.469
 head('basilica',a-e,a+e,R,S,y,T,45,.056)
 for(let f of [-1,1]){
   let u=a+e*f,v=a+f*.469
   web('basilica',min(u,v),max(u,v),R,S,6.459,T,f>0?'LD':'RD')
   twins(-f)
   // Ashlar reveal runs from the columns to the open choir screen.
   let pts=[[10.284,3.821],[11.277,4.114],[11.24,3.557],[14.83,3.557],[14.907,6.974],[11.13,6.974],[10.552,5.436],[10.376,4.881]]
   poly('dressed',pts.map(([x,z])=>[x,z*f]),.026,10.294)
   poly('dressed',[[10.005,4.185],[11.526,4.156],[11.841,6.958],[10.512,6.957],[9.811,5.668]].map(([x,z])=>[x,z*f]),6.36,14.26)
   // The original cross wall has no opening to the side aisle below
   // the icon. This return supports the gold crest and lamp rods.
   block('basilica',10.246,11.773,.014,14.35,min(f*5.43,f*9.252),max(f*5.43,f*9.252))
 }
 // Closing wedges into the galleries west of the choir roof
 for(let [A,B] of [[116.6,133.12],[406.88,423.4]]){
  for(let [y,k,d,M] of [[8.442,.549,14.63,'paving'],[15.538,.534,15.301,'terrace']]){
   cutRing(0,y,0,k,11.149,d,12,A*rad,(B-A)*rad)
   disk('basilica',0,y,0,d,12,false,11.149,A*rad,(B-A)*rad)
   disk(M,0,y+k,0,d,12,true,11.149,A*rad,(B-A)*rad)
  }
 }
 // Matching rear barrel, partly overlapping the curved wall.
 group(12.522,0,0,PI*.5,()=>{
  archWall('basilica',0,10.224,0,13.971,5.489,2.578,4.231,.046,0,48)
 })
}
export function arcade(){
 for(let q of stations){
   let {a,r,x,z,index}=q
   if(!index)squarePier(q)
   else group(x,y0,z,a,()=>{
    plinth(index)
    shaft(index)
   })
 }
 const arcs=[{a:PI/2+.469,half:.505},...stations.map(p=>({...p,half:p.index?.496:.811})),{a:2.5*PI-.469,half:.505}]
 for(let i=0;i<arcs.length-1;i++){
   const {a,half:L}=arcs[i],{a:b,half:H}=arcs[i+1]
   bay(a,b,L,H,i-1)
 }
 balcony(arcs[0].a-.012,arcs.at(-1).a+.012)
 triumph()
 panachranta()
 // Soft return from the daylit floor and upper galleries. These are
 // diffuse sources for the light bake. They have no visible fixture.
 for(let a of [2.17,3.075,3.904,4.912,5.774,6.422,7.148]){
   const z=cos(a),x=sin(a)
   lamp(6.791*x,2.749,6.791*z,1.689,2.399,[.916,.928,1.])
   lamp(7.843*x,9.787,7.843*z,1.996,2.342,[.856,.904,1.])
 }
}

