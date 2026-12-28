import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing,cutRecord} from './geom.mjs'
import {ringStations as stations,shafts} from './ring.mjs'
import {panachranta} from './panachranta.mjs'
import {capital} from './capital.mjs'

// Course heights and the principal shaft diameters follow Coüasnon,
// Plates XI and XIX. Profiles of the current plinths, cornices and arches
// interpolate visible features in the photographic record. Refer to the
// guide's evidence register for the distinction between these sources.
const y0=.012,spring=6.664
const P=(a,r,y)=>[r*sin(a),y,r*cos(a)]
const dir=(a,x,z)=>[x*cos(a)+z*sin(a),0,z*cos(a)-x*sin(a)]
// A cross pattée emerges in shallow relief on three faces of many plinths.
function crossPlinth(z){
 let l=.243,a=.026,b=.077
 for(let i=0;i<4;i++){
   const R=i*PI*.5,x=cos(R),y=sin(R)
   const pos=(s,t,q=1)=>{
     let r=mix(a,l,t),k=mix(a,b,t**3.2)
     const v=r-.022*t*t*(1-s*s)
     return [v*x-k*s*y,.712+v*y+k*s*x,z+q*(.045-.016*s*s)]
   }
   grid('caramel',4,6,(s,t)=>{
     let n=2*s-1,o=pos(n,t)
     return [o,unit([-.476*n*y,.476*n*x,1]),o[0],o[1]]
   },true)
   for(let j of [-1,1])for(let k=0;k<5;k++){
     let t=k/5,u=(k+1)/5,L=pos(j,t,0),H=pos(j,t),C=pos(j,u),B=pos(j,u,0)
     if(j>0)quad('caramel',L,H,C,B)
     else quad('caramel',B,C,H,L)
   }
   for(let j=-2;j<2;j++)quad('caramel',pos(j/2,1),pos(j/2,1,0),pos((j+1)/2,1,0),pos((j+1)/2,1))
 }
 box('caramel',0,.712,z+.022,a*2,a*2,.046)
}
function squareCourses(m,rows){
 // Each line is a bed joint. Only the exposed surfaces are drawn.
 for(let i=1;i<rows.length;i++){
   let [a,x,top=m]=rows[i-1],[b,u]=rows[i]
   ring(0,0,0,0,4,()=>quad(top,[-x,a,x],[x,a,x],[u,b,u],[-u,b,u],.398))
   cutRecord(0,0,a,0,b-a,(x+u)*.5,(x+u)*.5)
 }
}
function plinth(index){
 const plain=index===3||index===10,ancient=index===2,g=plain?.747:ancient?.695:.71
 const M=plain?'caramel':'sienna'
 let rows=plain?
   [[-.012,.819],[.201,.819],[.238,.812],[.356,g],[.837,g],[.98,.816],[1.016,.839],[1.436,.839],[1.473,.802],[1.533,.799],[1.552,.779]]:
   [[-.014,.849],[.144,.849],[.149,.816],[.184,.815],[.206,.776],[.241,.741],[.291,.718],[.332,.732],[.345,g],[.994,g],[1.014,.729],[1.057,.729],[1.081,.755],[1.161,.81],[1.198,.815],[1.225,.839],[1.391,.839],[1.402,.785],[1.413,.788],[1.53,.785],[1.558,.76]]
 if(ancient)rows=[[0,.774],[.237,.774],[.284,.732],[.351,g],[1.024,g],[1.122,.726],[1.157,.805],[1.532,.805],[1.559,.748]]
 squareCourses(M,rows)
 const [Y,w]=rows.at(-1)
 plane(M,0,Y,0,2*w,2*w,.374)
 const r=plain?.596:.561
 profile('caramel',0,0,0,[[Y,.727],[1.595,.729],[1.638,.714],[1.651,.685],[1.661,.632],[1.694,.629],[1.716,.612],[1.751,r],[1.78,r]],36)
 if(!plain&&!ancient)for(let a of [-PI/2,PI,PI/2])group(0,0,0,a,()=>crossPlinth(g-.001))
}
// Diameters are specified in full in the measured register. The amount
// of inclination is an estimate consistent with the restoration account.
function shaft(index){
 const type=index===2?2:index===3||index===10?3:0
 const spec=shafts[index]||{length:3.543+.021*cos(.931*index),diameters:type===3?[1.166,1.119,1.104]:[1.128,1.084,1.061]}
 let [r,m,t]=spec.diameters.map(v=>v*.5),Y=spec.length,dz=index===3?.051:index===2?.042:.013
 let shape=type===2?
   [[0,r],[.031,r],[.061,r+.009],[.087,r+.009],[.116,r],[.302,r-.003],[Y-.259,m],[Y-.228,m],[Y-.209,m+.018],[Y-.181,m+.019],[Y-.157,t],[Y,t]]:
   [[0,r],[.148,r],[.167,r-.004],[.205,m],[Y-.057,t],[Y,t]]
 const b=1.775
 for(let j=1;j<shape.length;j++){
   let [lo,d]=shape[j-1],[hi,f]=shape[j]
   let dp=hi-lo,dr=f-d
   grid('shaft',40,ceil(dp/.267),(s,v)=>{
     let a=tau*s,y=mix(lo,hi,v),q=mix(d,f,v),x=sin(a),z=cos(a)
     return [[q*x,b+y,q*z-dz*y/Y],unit([dp*x,-dr+dp*z*dz/Y,dp*z]),s*PI*(r+t),y]
   })
   cutRecord(1,0,b+lo,-dz*(lo+hi)/(2*Y),dp,d,f,40,0)
 }
 for(let h of type===2?[.148,.371]:[.062,.224,.456]){
   let u=h<.182?r:m+(t-m)*h/Y
   if(type===2)u=r-.001
   profile('fossil',0,h+b,-dz*h/Y,[[0,u-.008],[.009,u+.011],[.027,u+.013],[.037,u+.002],[.043,u-.003]],40)
 }
 group(0,0,-dz,0,()=>capital(b+Y-.003,t,spring-b-Y+.005,1.557))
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
  const stone='basilica',q=.046
  let pts=[[-w,far-q],[-w,near+q],[-w+q,near],[w-q,near],[w,near+q],[w,far-q],[w-q,far],[-w+q,far]]
  let joins=[-.02,.169,.687,1.229,1.779,2.314,2.845,3.417,4.071,4.816,5.465,6.058,spring+.018]
  for(let j=0;j<joins.length-1;j++){
   let y=joins[j],u=joins[j+1]
   uv(rand(),rand(),()=>tint(rand(.958,1.042),()=>poly(stone,pts,y,u,j===joins.length-2?'B':'TB')))
   if(j>0)poly('pool',pts.map(([u,v])=>[u*1.0023,v*1.002]),y-.0038,y+.0048,'BT')
  }
 })
}
function gallery(a,b,R){
 let A=a+.0246,B=b-.0246
 web('ligature',a,b,R+.044,R+.381,upperY-.072,upperY+.464,'U')
 web('caramel',a,b,R+.013,R+.41,upperY+.402,upperY+.51,'UD')
 web('alabaster',a,b,R-.016,R+.485,upperY+.486,upperY+.537,'UD')
 let ca=(a+b)*.5
 for(let y of [upperY+.614,upperY+.83])profile('bronze',0,0,0,[[y-.019,R+.199],[y-.019,R+.138],[y+.016,R+.138],[y+.022,R+.199],[y-.008,R+.199]],8,a,b-a)
 for(let j=0;j<=14;j++){
   let u=mix(a,b,j/14)
   let r=R+.161
   cyl('bronze',sin(u)*r,upperY+.532,cos(u)*r,j%7?.01:.022,.316,6,'')
 }
}
function bay(A,B,l,r,ends=false){
 let R=bore,d=back,edge0=ends&&l===0,edge1=ends&&r===0
 let L=l?l/R:0,H=r?r/R:0
 let a=A+L,b=B-H
 const m='basilica'
 web(m,A,a,R,d,spring,corniceY,'D')
 web(m,b,B,R,d,spring,corniceY,'D')
 head(m,a,b,R,d,spring,corniceY)
 // Open upper level and recessed low balustrade. The last bay at each
 // end is framed by a slender shaft on the side of the great arch.
 R=upper
 a=A+(l?l+.091:.03)/R
 b=B-(r?r+.091:.03)/R
 let y=13.333,T=15.513
 web(m,A,a,R,higher,upperY,T,'R')
 web(m,b,B,R,higher,upperY,T,'L')
 head(m,a,b,R,higher,y,T,17)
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
 let x=9.59,z=5.184*f
 for(let i=0;i<2;i++){
  let X=x+i*.952,Z=z-f*i*.266
  box('caramel',X,.199,Z,1.068,.394,2.037,'B')
  box('shaft',X,.581,Z,.989,.488,1.955)
  box('cloudstone',X,.896,Z,1.034,.189,1.992)
  for(let j of [-1,1]){
    let v=Z+j*.491
    group(X,0,v,0,()=>{
     profile('shaft',0,0,0,[[.99,.47],[1.047,.503],[1.117,.503],[1.163,.475],[1.211,.434],[1.276,.433],[1.332,.467],[1.4,.468],[1.422,.422],[1.641,.422],[1.649,.434],[1.689,.434],[1.696,.421],[1.763,.421],[1.779,.439],[1.854,.439],[1.864,.416],[1.915,.416],[1.951,.45],[2.011,.451],[2.074,.414],[5.431,.388]],27)
     capital(5.393,.392,.934,.996,'alabaster',false)
     // Tapered impost, bevelled to support the flowing outer wall.
     squareCourses('basilica',[[6.314,.53],[6.438,.574],[6.56,.659],[6.713,.68]])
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
   web('basilica',min(u,v),max(u,v),R,S,6.659,T,f>0?'LD':'RD')
   twins(-f)
   // Ashlar reveal runs from the columns to the open choir screen.
   let pts=[[10.284,3.821],[11.277,4.114],[11.24,3.557],[14.83,3.557],[14.907,6.974],[11.13,6.974],[10.552,5.436],[10.376,4.881]]
   poly('dressed',pts.map(([x,z])=>[x,z*f]),.026,10.294)
   poly('dressed',[[10.005,4.185],[11.526,4.156],[11.841,6.958],[10.512,6.957],[9.811,5.668]].map(([x,z])=>[x,z*f]),6.56,14.26)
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
 const arcs=[{a:PI/2+.469,half:.537},...stations.map(p=>({...p,half:p.index?.544:.828})),{a:2.5*PI-.469,half:.537}]
 for(let i=0;i<arcs.length-1;i++){
   const {a,half:L}=arcs[i],{a:b,half:H}=arcs[i+1]
   bay(a,b,L,H)
 }
 balcony(arcs[0].a-.012,arcs.at(-1).a+.012)
 triumph()
 panachranta()
}

