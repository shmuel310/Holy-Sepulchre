import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {westLeaf} from './doorLeaf.mjs'
import {cutRecord} from './geom.mjs'
import {projectArt,leafScroll} from './ornament.mjs'
import data from '../src/portico.json' with {type:'json'}
// Plate V (Harvey, 1935) and the calibrated South Entrance cloud. The study
// frame is on the threshold between the two openings. Keep these offsets
// shared between the visit, the photographic comparison and the GLB.
export const [originX,originY,originZ]=data.frameOriginInChurch
import {portalOffset as A} from './observations.mjs'
const Y=4.985,H=14.88,lint=4.352,back=-2.117
const {params:[fx,cx,cy,lens],centre:O,R,width:W,height:Hpx}=data.ref
export function sourceUV(p){
 const [x,y,z]=minus(p,O)
 const [u,v,w]=R.map(([a,b,c])=>a*x+b*y+c*z)
 const d=fx*(1+lens*(u*u+v*v)/(w*w))/w
 return [(u*d+cx)/W,1-(v*d+cy)/Hpx]
}
// A stone face lit in 3D. Only the colour of the particular piece of
// visible masonry comes from the registered photograph. Intrados, returns,
// profiles, shadows on the stone and the wall behind it are independent.
function mapped(n,k,position,norm=[0,0,1],gain=1.035,flip=false){
 tint(gain,()=>grid('southface',n,k,(s,t)=>{
  let p=position(s,t)
  return [p,typeof norm==='function'?norm(s,t):norm,...sourceUV(p)]
 },flip,true))
}
function face(x0,x1,y0,y1,z,gain=1.05){
 mapped(max(2,ceil((x1-x0)/.38)),max(2,ceil((y1-y0)/.346)),(s,t)=>[mix(x0,x1,s),mix(y0,y1,t),z],undefined,gain)
}
function pebble(m,x,y,z,r,d=.44){
 ellipsoid(m,x,y,z,r,r*.928,r*d,6,4)
}
// Pointed arch, expressed as a pair of concentric circle families. The
// centre of each lies a little beyond the vertical centre line. The two
// bays meet only at the tangent seam. They never pass through one another.
function bay(side,dir,upper){
 const X=side*A, base=upper?H:Y, D=upper?.472:.487
 const middle=side!==dir
 const ang=r=>Math.acos(D/(D+r))
 const at=(r,t)=>t*ang(r)
 const seam=r=>middle&&r>A?Math.acos((A+D)/(r+D)):0
 const ext=(r,t)=>mix(seam(r),ang(r),t)
 const pt=(r,t,z)=>[X+dir*((r+D)*cos(t)-D),base+(r+D)*sin(t),z]
 const normal=t=>[dir*cos(t),sin(t),0]
 const tangent=t=>[-dir*sin(t),cos(t),0]
 const clampedPt=(r,t,z)=>{
  let p=pt(r,t,z)
  if(middle&&p[0]*side<0)p[0]=0
  return p
 }
 // A section is a list of [radius,projection] pairs. Both returned and
 // slanted surfaces get their correct normals here. Positive projection
 // is towards a visitor standing in the parvis.
 function section(m,profile,n=33,cut=true){
  for(let j=1;j<profile.length;j++){
   let [r0,d0,material=m]=profile[j-1],[r1,d1]=profile[j]
   let w=r1-r0,h=d1-d0
   if(abs(w)+abs(h)<.00003)continue
   let vert=max(1,ceil(hypot(w,h)/.35))
   grid(material,n,vert,(s,t)=>{
    let r=mix(r0,r1,t),u=cut?ext(r,s):at(r,s)
    let p=pt(r,u,mix(d0,d1,t))
    let N=unit(plus(mul(normal(u),-h),[0,0,w]))
    return [p,N,(r+D)*u,r+h*t]
   },dir===1)
  }
 }
 function bead(r,z,rr,m='lime',n=34){
  let arr=[]
  for(let i=0;i<=5;i++){
   let a=i*PI/5
   arr.push([r-rr*cos(a),z+rr*sin(a)])
  }
  section(m,arr,n)
 }
 function joints(r1,r2,z1,z2,count,rad=.005){
  for(let i=1;i<count;i++){
    let t=(i+rand(-.093,.093))/count
    rod('base',pt(r1,ext(r1,t),z1),pt(r2,ext(r2,t),z2),rad,4)
  }
 }
 function mouldings(){
   if(!upper){
    // The two tympana differ in profile as well as masonry. Surviving
    // voussoirs have subtle shade and joint variations.
    if(side<0){
     section('lime',[[1.428,-.967],[1.438,-.885],[1.473,-.86],[1.53,-.836],[1.565,-.858],[1.646,-.847],[1.671,-.835],[1.708,-.809],[1.749,-.79],[1.76,-.617],[1.804,-.598],[1.891,-.572],[1.932,-.551],[2.032,-.486],[2.166,-.39],[2.29,-.386]])
     bead(1.472,-.861,.036);bead(1.687,-.826,.03)
     bead(1.835,-.594,.042)
     for(let i=0;i<3;i++)bead(1.957+.087*i,-.549+i*.054,.044)
     joints(1.46,1.73,-.863,-.797,7)
     joints(1.765,2.18,-.594,-.39,8,.004)
    }else{
     section('lime',[[1.545,-.972],[1.58,-.896],[1.609,-.881],[1.635,-.897],[1.662,-.844],[1.704,-.823],[1.747,-.797],[1.8,-.785],[1.831,-.604],[1.88,-.539],[2.004,-.531],[2.09,-.5],[2.135,-.421],[2.188,-.397],[2.278,-.386]])
     bead(1.612,-.903,.027)
     bead(1.719,-.816,.022)
     bead(2.053,-.512,.031)
     joints(1.875,2.103,-.54,-.5,8,.005)
    }
   }else{
    section('lime',[[.724,-1.25],[.747,-1.1],[.828,-.975],[1.029,-.966],[1.082,-.817],[1.14,-.771],[1.215,-.727],[1.31,-.725],[1.388,-.718],[1.445,-.681],[1.586,-.628],[1.708,-.568],[1.831,-.452],[1.877,-.388],[1.941,-.332],[1.981,-.302],[2.052,-.274],[2.104,-.275],[2.136,-.296],[2.25,-.275]])
    bead(1.186,-.768,.097)
    bead(1.369,-.729,.035);bead(1.434,-.677,.046)
    bead(1.808,-.48,.036);bead(1.976,-.34,.059)
    bead(2.113,-.285,.036)
    joints(.757,1.063,-1.119,-.929,7)
    joints(1.89,2.128,-.384,-.269,10,.004)
    // Small pierced palmettes on the upper order.
    for(let j=0;j<18;j++){
     let R=1.58, a=at(R,(j+.5)/18)
     let p=pt(R,a,-.616),T=tangent(a),U=normal(a)
     let v=(x,y,z)=>plus(plus(plus(p,mul(T,x)),mul(U,y)),[0,0,z+.16*y])
     for(let f of [-1,1])grid('chalk',4,4,(s,t)=>{
       let x=f*(.058*(1-s*s)+(.025+.019*s)*t)
       let y=-.074+.177*s+.016*t
       let d=.004+.023*sin(t*PI)
       return [v(x,y,d),unit([U[0]*s*.4,U[1]*s*.4,1]),s*.17,t*.04]
     },dir*f>0)
     pebble('lime',...v(.0,-.014,.008),.018)
     let b=pt(1.728,at(1.728,(j+.44)/18),-.544)
     pebble('lime',...b,.026)
    }
   }
 }
 // Raised gadroons with deep radial soffits. The lower and upper tiers have
 // different counts. Erosion deliberately affects a selection at the crowns.
 function gadroons(){
  const n=upper?28:30,r0=upper?side<0?2.163:2.206:side<0?2.205:2.248,r1=upper?2.627:2.632
  const depth=upper?side<0?.003:.018:-.016, rear=upper?-.275:-.39
  
  section('ash',[[r0-.015,rear],[r0+.015,depth-.073],[r1+.04,depth-.073],[r1+.091,depth+.017]])
  const xSection=[[-1,-.059],[-.83,-.022],[-.45,.005],[0,.018],[.45,.005],[.83,-.022],[1,-.059]]
  for(let i=upper?0:-4;i<n;i++){
    let gz=depth+rand(-.008,.007)
    let old=(i>n-6&&rand()<.41)||(upper&&i>9&&rand()<.165)
    let colour=rand(.936,1.033)*(old?.875:1)
    const t0=i/n,t1=(i+1)/n
    const point=(s,t,z)=>{
      let r=mix(r0,r1,t),v=mix(t0,t1,s),a=at(r,max(0,v))
      let p=pt(r,a,z)
      if(v<0)p[1]+=v*n*(upper?.14:.151)
      if(middle&&p[0]*side<0){
        // At the centre the chevrons continue up a common vertical stem.
        p[0]=0
        p[1]=base+((i+s)<0?(i+s)*.151:(A+D)*Math.tan(max(v,0)*ang(A)))
      }
      return p
    }
    tint(colour,()=>{
     // Every flute has its own rounded face and trapezoidal reveal.
     grid(old?'ancient':'lime',6,2,(s,t,k)=>{
       let [a,z]=xSection[k],u=at(r0,max(0,mix(t0,t1,s))),d=old?.029*(1-cos(6*t+3*i+8*s))*.5:0
       let h=point(s,t,gz+z-d)
       return [h,unit(plus([0,0,1.03-.31*abs(a)],mul(tangent(u),a*.92))),s*.135,t*.438]
     },dir===1)
     grid(old?'ancient':'lime',6,1,(s,t,k)=>{
       let [a,z]=xSection[k],u=at(r0,max(0,mix(t0,t1,s)))
       return [point(s,0,mix(rear,gz+z,t)),unit(plus(mul(normal(u),-1),mul(tangent(u),a*.339))),s*.136,t*.389]
     },dir===1)
    })
  }
 }
 function flowerBand(){
   const r=upper?2.923:2.919,w=upper?.22:.18
   const count=middle?10:14
   const n=count*5
   let lo=r-w-.02,hi=r+w+.005
   section('lime',[[lo-.1,-.128],[lo-.091,.006],[lo-.017,.021],[lo+.004,.035],[lo+.063,.091],[hi-.04,.116],[hi,.096],[hi+.023,.056],[hi+.036,-.022]],n)
   // Continuous carved frieze, individual convex rounds and lobed petals.
   // Deeply cut whorls are visible in the macro view of the blocked gate.
   let dl=(r+D)*(ang(r)-seam(r))/count
   for(let j=0;j<count;j++){
    let C=ext(r,(j+.5)/count),p=pt(r,C,upper?.131:.122)
    let worn=upper&&(j>=count-3||((j===4||j===1)&&!middle))
    let g=worn?.27:upper?.9:1
    let T=tangent(C),N=normal(C)
    const face=(x,y,z)=>plus(plus(plus(p,mul(T,x)),mul(N,y)),[0,0,z])
    let h=upper?.064:.046
    let original=[[920,174],[873,144],[718,101],[775,112],[535,124],[586,111]][(j+count+(dir+side))%6]
    if(!upper)tint(rand(1.012,1.127),()=>grid('carvedarch',8,8,(s,t)=>{
       let u=s*2-1,v=t*2-1
       let d=h*max(-.31,1-(u*u*.18+v*v))+.024*v
       let pos=face(u*dl*.506,v*w,d)
       return [pos,unit(plus(plus(mul(T,u*.553),mul(N,v*.806)),[0,0,1])),(original[0]+dir*u*24)/1280,1-(original[1]-v*24)/853]
    },dir>0))
    if(worn){
      tint(.957,()=>grid('ancient',7,5,(s,t)=>{
       let a=s*2-1,b=t*2-1
       return [face(a*.491*dl,b*w,.003+.045*sin(t*PI)*sin(PI*s)+.026*sin(7*s+4*t)),unit([.2*sin(t*5),b*.66,1]),s*dl,t*.321]
      },dir>0))
    }
    let turns=upper?5:9
    for(let k=0;k<turns&&!worn;k++){
      let phi=tau*k/turns
      grid(upper?'ash':'lime',2,5,(s,t)=>{
        let d=phi+(upper?1.983:.917)*t
        let b=(2*s-1)*sin(t*PI)*(upper?.294:.109)
        let R=.073+.831*t
        let x=cos(d)*R-sin(d)*b,y=sin(d)*R+cos(d)*b
        let h0=h*max(0,1-.21*x*x-y*y)+.024*y
        let zz=h0+((upper?.028:.013)+(upper?.046:.019)*sin(t*PI))*g*sin(s*PI)-(upper?.016:.02)
        let norm=unit(plus(plus(mul(N,y*.81+(s-.5)*cos(d)),mul(T,x*.634-(s-.5)*sin(d))),[0,0,1]))
        return [face(x*.5*dl,y*w,zz),norm,s*w*.4,t*w]
      },dir<0)
    }
   }
 }
 return {section,bead,mouldings,gadroons,flowerBand,pt,ang,middle,ext}
}

// Backing wall and graded arched voids, cut-capable at all levels.
const outer=2.643
function envelope(side,dir,upper){
 let center=A*side,base=upper?H:Y,top=upper?19.327:10.166
 let D=upper?.472:.487,inner=side!==dir,edge=side>0?7.41:7.773
 let xLimit=inner?A:edge-A
 // Broad plain ashlar above the double arch and between the wings.
 const z=upper?side<0?-.021:.006:side<0?.014:.026
 let a0=inner?Math.acos((A+D)/(outer+D)):0,a1=Math.acos(D/(outer+D))
 const path=(s,t)=>{
  let u=mix(a0,a1,s)
  return [center+dir*((outer+D)*cos(u)-D),mix(base+(outer+D)*sin(u),top,t),z]
 }
 mapped(34,12,path,undefined,1.035,dir===1)
 if(!inner){
  let a=center+dir*outer,b=side*edge,left=min(a,b),right=max(a,b)
  // The tower obscures the western end of the wall below the lower return.
  if(side<0&&!upper){
   block('era',left,right,base,top,-.549,z,'BL')
  }else if(!upper){
   projectArt('southface',(left+right)*.5,(base+top)*.5,z,right-left,top-base,[1010,864,1141,1125],1.042)
  }else face(left,right,base,top,z)
  let x=side*edge
  if(dir>0)quad('ash',[x,base,z],[x,base,-.72],[x,top,-.72],[x,top,z])
  else quad('ash',[x,base,-.72],[x,base,z],[x,top,z],[x,top,-.72])
 }
 // The broad arch orders front a continuous rubble core. Core branches
 // stay behind the carved surfaces, including where the two arches meet.
 let f=bay(side,dir,upper)
 let r=upper?.747:side<0?1.434:1.552
 const bands=upper?[[r,-1.17],[1.13,-.937],[1.48,-.735],[1.82,-.63],[2.07,-.51],[2.24,-.35],[2.654,-.18]]:[[r,-.895],[1.74,-.774],[1.866,-.551],[2.205,-.452],[2.623,-.147]]
 let lower=upper?12.278:lint
 for(let j=0;j<bands.length;j++){
  let [R,z1]=bands[j],z0=j?bands[j-1][1]:(upper?-1.396:-1.281)
  const x=center+dir*R
  const mid=(center+dir*xLimit+x)/2
  if(R<xLimit&&j>0){
    // Solid reveal and vertical returns below the springing.
    block('ash',min(x,center+dir*xLimit),max(x,center+dir*xLimit),lower,base,z0,z1,'TK'+(dir>0?'R':'L'))
  }
  // The openings must also be visible with the section slider positioned
  // within the curve. Register caps for the inner arched core once per bay.
  if(dir===1&&R<=A)cutRecord(2,center,base,(z0+z1)*.5,top-base,R,D/R,(z1-z0)*.5)
  if(j){
   let end=min(R,xLimit)
   if(end<xLimit){
    if(dir===1)cutRecord(0,(x+center+xLimit)*.5,base,(z0+z1)*.5,top-base,(xLimit-R)/2,(z1-z0)/2)
    else cutRecord(0,mid,base,(z0+z1)*.5,top-base,(xLimit-R)/2,(z1-z0)/2)
   }
  }
 }
 // Extended sides of the attachment give a solid silhouette at an angle.
 if(!inner){
   let r0=upper?2.56:2.63
   let start=(r0+A)*side,x=edge*side
   let y0=upper?10.162:0
   block(upper?'ash':'ancient',min(x,start),max(x,start),y0,base,-1.331,upper?z-.041:-.1,'TB')
   let a=min(x,start),b=max(x,start)
   if(side>0){
    if(!upper){
     face(a,b,2.843,base,-.063)
     // Water-worn stones leading to the stair landing.
     let v=-.018
     for(let j=0;j<6;j++){
       let high=min(2.85,v+rand(.476,.61))
       if(high<v)break
       let xx=a
       while(xx<b-.009){
         let ee=min(b,xx+rand(.549,1.114))
         if(b-ee<.24)ee=b
         tint(rand(.79,1.054),()=>block(j<3?'rough':'lime',xx+.004,ee-.004,v+.005,high-.002,-.11,rand(-.085,-.053),'K'))
         xx=ee
       }
       v=high
     }
    }else projectArt('southface',(a+b)*.5,(y0+base)*.5,z+.001,b-a,base-y0,[1003,452,1116,751],1.043)
   }else if(upper)face(a,b,y0,base,z+.001)
   let left=side===-1
   
   let y=upper?12.279:4.349
   let u=left?center-1.951:center+1.951
   block('ash',min(u,x),max(u,x),y,top,-1.27,-1.167,'BT')
   let ylo=upper?10.083:0
   let m=upper?4.59:4.278
   block('era',min(m*side,x),max(m*side,x),ylo,base,-1.321,-.647,'B')
 }
 // Closing web. Only the carved, deep shape is visible from outside.
 grid('ash',34,8,(s,t)=>{
  let r=upper?.743:side<0?1.436:1.562
  let theta=Math.acos(D/(D+r))*s
  return [[center+dir*((r+D)*cos(theta)-D),mix(base+(r+D)*sin(theta),top,t),upper?-1.21:-.958],[0,0,1],s*2.52,t*3.72]
 },dir===1)
}
function body(){
 // Interior face is a real wall, with one portal at the level of the parvis
 // and two glazed lights beginning at the gallery sill.
 block('inner',-7.77,-A-1.475,-.21,lint,back,-1.269,'BT')
 block('inner',-A+1.475,7.41,-.21,lint,back,-1.305,'BT')
 block('inner',-7.77,7.41,lint,12.351,back,-1.274,'T')
 for(let side of [-1,1]){
  let c=A*side
  archWall('inner',c,12.35,(back-1.23)/2,A*2,6.953,-1.23-back,.744,H-12.35,.472/.744,32,'TB')
  // Interstitial masonry at each stair of the archivolt.
  if(side<0){
   let r=1.472
   for(let f of [-1,1]){
    let x=c+f*r
    block('lime',f===-1?c-2.047:x,f===-1?x:c+2.047,-.005,lint,-1.294,-1.052,'TB')
   }
  }
  let x=side<0?-7.77:5.02,v=side<0?-5.02:7.41
  block('inner',x,v,12.35,19.332,back,-1.213,'TB')
  // Full section from sill to intermediate string course.
  block('era',c-A,c+A,10.156,12.352,-1.291,-.744,'B')
  if(side<0)face(c-1.915,c+1.915,10.164,12.356,-.707,1.069)
  else projectArt('southface',c,11.26,-.683,3.83,2.192,[561,633,311,741],1.028)
  box('lime',c,12.331,-.961,3.84,.063,.561,'KB')
  for(let dir of [-1,1]){
    let x=c+dir*1.748
    block('wash',x-.383,x+.383,12.331,H,-1.168,-.749,'BT')
    let j=c+dir*1.264
    block('ash',j-.517,j+.519,12.338,H,-1.253,-1.001,'BT')
    for(let upper of [false,true])envelope(side,dir,upper)
  }
  // Glazed interior face. A little golden light remains visible on the return.
  group(c,0,back-.004,PI,()=>windowArch(0,12.353,0,1.485,3.451,{m:'lime',glass:'opal',gridMat:'rail',nx:6,q:.61}))
 }
 // No central opening behind the sculptured chevrons.
 for(let y of [0,10.135]){
  let high=y?14.87:4.345
  for(let f of [-1,0,1]){
    let u=f*.419,b=abs(f)
    box('wash',u,(y+high)*.5,-.894-b*.073,.443,high-y,1.024-b*.564,'BT')
    if(!y&&b)box('lime',f*.832,2.171,-1.174,.431,4.352,.348,'BT')
  }
  for(let f of [-1,1]){
    let x=5.029*f
    for(let j=0;j<3;j++){
     let a=x-f*.419*j
     box('era',a,(high+y)*.5,-.896-j*.144,.457,high-y,1.049-j*.312,'BT')
    }
  }
 }
 // The main structure continues underneath the upper ornament.
 for(let b of [false,true]){
  let y=b?H:Y,high=b?19.331:10.171
  for(let side of [-1,1]){
   let c=side*A
   let r1=b?.743:1.432
   let W=2*A
   if(!b)archWall('inner',c,4.348,-1.125,W,high-4.348,.302,r1,y-4.348,.487/r1,34,'BT')
   let limits=b?[[1.067,-1.218,-1.041],[1.552,-1.052,-.822],[1.978,-.84,-.694],[2.244,-.782,-.404],[2.42,-.489,-.359]]:[[1.779,-1.13,-.844],[1.98,-.906,-.641],[2.175,-.761,-.568],[2.266,-.741,-.466],[2.456,-.586,-.435]]
   for(let [r,k,l] of limits)archWall('lime',c,b?12.364:4.349,(l+k)*.5,W,high-(b?12.364:4.349),l-k,r,y-(b?12.364:4.349),(b?.472:.487)/r,24,'TBK')
  }
 }
}


// Paired foliate scrolls rise under the blocks of the abacus. These can be
// seen from the pavement at arm's length, so their turns have real depth.
export function capital(x,y,z,r,upper,thin=false){
 const h=thin?.492:upper?.758:.628
 const w=thin?.171:upper?.304:.253
 const shaft=upper?'ash':'ivory',mat=upper?'lime':'chalk'
 group(x,y,z,0,()=>{
  profile(shaft,0,0,0,[[0,r*.976],[.027*h,r*1.01],[.054*h,r*1.105],[.092*h,r*1.104],[.109*h,r*1.018],[.36*h,1.024*r],[.593*h,w*.694],[.668*h,w*.888],[.701*h,w*.825]],18)
  // The acanthus fans are fluted in section and curl forward at their tips.
  let n=thin?6:9
  for(let tier of [0,1])ring(0,0,0,0,n,(i,a)=>{
    if(cos(a)<-.24)return
    let height=h*(tier?.242:.287),base=h*(tier?.26:.102),bw=tau*r/n
    let turn=rand(.9,1.087)
    grid('acanthus',6,5,(s,t)=>{
      let u=s*2-1,fluting=cos(3*PI*s)**2
      let X=u*bw*(.137+.512*t),Y=base+height*(t+.99*t*t*(1-t)-u*u*.114*t)
      let d=r*(1.021+turn*(.041*t+.34*t*t)-.087*u*u*t+.033*fluting)
      let N=unit([u*.448+sin(6*s*PI)*.2,-t*.967,1])
      return [[X,Y,d],N,(400+265*s)/1280,1-(1325-t*207+tier*59)/1920]
    })
  },-.5*tau/n*tier)
  let b=thin?.132:.159
  for(let f of [-1,1])group(0,0,0,(f-1)*PI/4,()=>{
    // An extra visible face on the east and west side of the cluster.
    for(let d of [-1,1]){
      let C=d*.373*w,cy=h*.552,rr=min(w*.213,h*.086)
      let path=[]
      for(let j=0;j<=12;j++){
        let u=j/12,R=mix(rr*.118,rr,u),p=u*2.282*PI+.719
        path.push([C+R*d*cos(p),cy+R*sin(p),r*1.04+tierComp(u)])
      }
      function tierComp(u){return .028+(1-u)*.016}
      path.push([.72*d*w,.591*h,r*.989],[.9*d*w,.618*h,r*.714])
      coil('lime',path,b*rr,4)
    }
  })
  
  box('ash',0,h*.826,0,w*1.96,h*.331,w*1.921)
  box('lime',0,h*.691,0,w*1.986,h*.043,w*2.01,'K')
  box('lime',0,h*.944,0,w*2.012,h*.103,w*1.989,'K')
  // Leaf-and-fruit relief and the egg-and-dart course.
  let xx=w*.992
  for(let f of [0,1,-1])group(0,0,0,f*.5*PI,()=>{
    let corners=[[467,461],[1067,445],[990,839],[401,833]]
    let d=1.019*w
    projectArt('acanthus',0,h*.842,d,xx*2,h*.305,corners,1.066,.014)
    for(let j=-1;j<=1;j++){
     let u=j*xx*.684
     ellipsoid(mat,u,h*.926,d+.012,w*.114,w*.103,w*.06,6,4)
    }
  })
  // One shadowed undercut between the leaf crown and the abacus.
  box('inner',0,h*.626,0,w*1.56,h*.098,w*1.593,'T')
  box(mat,0,h*.991,0,w*2.024,.028,w*2.05,'K')
 })
}
function shaft(x,z,start,stop,r,kind,index){
 const upper=kind==='upper',thin=kind==='slender'
 let h=thin?.492:upper?.758:.628
 let low=start+(thin?.144:upper?.167:.778),high=stop-h
 let m=upper||thin?'ash':abs(x)<.146?'green':index===1?'grey':index===2?'ivory':'cipollino'
 const left=kind==='lower'&&x<-4.03,cracked=left&&index===1
 if(!upper&&!thin){
   // Plinth stones are worn to different heights.
   let base=low-.188+rand(-.096,.019),w=index===0?.492:.432
   tint(rand(.933,1.095),()=>box(index===0?'ivory':'grey',x,(base+start-.04)/2,z,w,base-start+.04,.552,'B'))
   profile('ivory',x,base,z,[[0,r*1.357],[.029,r*1.34],[.081,r*1.19],[low-base-.072,r*1.08],[low-base-.031,r*1.112],[low-base-.011,r],[low-base+.002,r]],16)
   if(cracked)box('base',x-.078,.413,z+.278,.016,.172,.011)
 }else profile('ash',x,start,z,[[0,r*1.244],[.039,r*1.21],[.061,r*1.076],[low-start-.067,r*1.12],[low-start-.024,r*1.092],[low-start,r]],16)
 // Front half of the shaft carries its own patina. The rear is reconstructed
 // marble. Separate narrow bevels occupy the two sides of the fissure.
 tube(m,x,low,z,r,r*.987,high-low,16,'B',PI*.482,tau-PI*.964)
 let shot=left?'portalshaft':'southface'
 let [u0,u1,v0,v1]=left?[[211,313,165,1184],[347,468,90,1243],[531,660,29,1250]][index]:[0,0,0,0]
 
 tint(upper||thin?1.046:left?1.129:1.138,()=>grid(shot,cracked?30:14,cracked?27:12,(s,t,k)=>{
    let angle=(s-.5)*PI*.966
    let cut=cracked&&t<.627
    let line=.388+.044*cos(t*7.22)+.016*sin(t*51.32)
    let distance=abs(s-line)
    let deep=cut?.04*max(0,1-distance/(.062-.064*t))*(1-t):0
    let d=r*(1-.013*t)+.0023*sin(8.03*t)*sin(6.82*s)-deep
    let p=[x+sin(angle)*d,mix(low,high,t),z+cos(angle)*d]
    let U=[sin(angle),0,cos(angle)]
    let N=unit([U[0]+(s>line?-1:1)*deep*17,.002,U[2]])
    let coord=sourceUV(p)
    if(left){
      let q=clamp(.5+.52*sin(angle),.005,.994)
      coord=[mix(u0,u1,q)/1280,1-mix(v1,v0,t)/1707]
    }else if(!thin&&!upper&&x>4){
      // The lower east shafts were partly hidden by people. Use an
      // unobstructed strip of the shaft for its whole circumference.
      const s0=[[1012,1025],[968,987],[938,949]][index]
      coord=[mix(...s0,.5+.5*sin(angle))/1280,1-mix(1390,1255,t)/1584]
    }
    return [p,N,...coord]
 },false))
 if(cracked){
   let path=[[.0,-.073],[.083,-.051],[.186,-.052],[.27,-.064],[.372,-.059],[.481,-.068],[.617,-.093]]
   let pts=path.map(([t,u])=>[x+u,mix(low,high,t),z+sqrt(max(.001,r*r-u*u))+.0035])
   for(let j=0;j<pts.length-1;j++){
     let size=.0089*(1-j*.131)
     rod('nero',pts[j],pts[j+1],size,4,size*.859)
   }
 }
 capital(x,high,z,r,upper,thin)
}
function colonnettes(){
 // The two doors have a common central group of five, flanked by groups of
 // three. A second, narrower set of colonnettes belongs to the windows.
 for(let j=0;j<3;j++){
  let dx=[0,.41,.827][j],z=[-.311,-.701,-1.073][j],r=[.176,.157,.157][j]
  let x=2*A-dx
  for(let f of [-1,1]){
   if(j||f>0)shaft(f*dx,z,0,lint-.014,r,'lower',j)
   shaft(f*x,z-.008,0,lint-.009,r,'lower',j)
  }
 }
 for(let j=0;j<2;j++){
  let dx=[0,.427][j],z=[-.309,-.655][j]
  for(let f of [-1,1]){
    if(j||f===1)shaft(f*dx,z,10.153,H,.232-j*.046,'upper',j)
    shaft(f*(4.984-dx),z-.045,9.821,H,.22-j*.027,'upper',j)
  }
 }
 for(let f of [-1,1])for(let d of [-1,1]){
   let x=A*f+d*1.322
   shaft(x,-.981,12.34,H+.012,.106,'slender',d===1?0:1)
 }
}
// Follow the mitres of the mouldings in the source images, working in
// image pixels at the reduced texture size. Four corners for every full
// panel on the right (east) leaf in Israel Zeller's view. Top to base
// in the image, indexed bottom-up in the model. Djampa recorded two
// complete unadorned panels on the left leaf. Extend those over the top.
const eastLeaf=[
 [[[402,1191],[615,1191],[624,1429],[395,1433]],[[170,1188],[402,1191],[395,1433],[152,1436]]],
 [[[186,940],[617,944],[619,1186],[170,1188]]],
 [[[409,717],[614,725],[617,935],[404,931]],[[201,707],[409,717],[404,931],[187,932]]],
 [[[413,515],[614,525],[613,723],[407,713]],[[214,506],[413,515],[407,713],[201,708]]],
 [[[421,331],[612,343],[614,524],[414,515]],[[225,321],[421,331],[414,515],[214,507]]],
 [[[426,151],[611,163],[611,341],[420,331]],[[236,140],[426,151],[420,331],[224,321]]]
]
const westLeafSamples=[
 [[573,8],[763,13],[764,211],[574,209]],
 [[574,217],[766,224],[769,423],[577,420]]
]
function timberPanel(f,i,j,u,v,w,h){
 const west=f>0,wide=i===1,mat=west?'portalshaft':'portaldoor'
 const [A,B,C,D]=west?westLeafSamples[(i+j)%2]:eastLeaf[i][j]
 const Q=(s,t)=>[0,1].map(k=>mix(mix(D[k],C[k],s),mix(A[k],B[k],s),t))
 // On the east leaf the little hatch and its hardware are modelled
 // over the photograph. The register depths are estimates.
 const gain=west?[1.235,1.205,1.179]:[1.007,.978,.948]
 if(!west&&i===5)tint(1.602,panels)
 else if(!west&&i===4)tint(1.287,panels)
 else panels()
 function panels(){
  const outline=[[0,.104,0],[.019,.143,.026],[.042,.159,.057],[.063,.155,.082],[.081,.126,.114],[.101,.132,.141],[.12,.108,.171]]
  const corner=([x,y],[inset,z,p])=>{
   const [a,b]=Q(.5+x*(.5-p*.623/w),.5+y*(.5-p))
   return [[u+x*(w*.5-inset),v+y*(h*.5-inset),z],a,b]
  }
  function patch([a,x,y],[b,j,k],[c,l,m],[d,r,s]){
   let normal=unit(crossP(minus(b,a),minus(d,a)))
   grid(mat,max(1,ceil(hypot(...minus(b,a))/.121)),max(1,ceil(hypot(...minus(d,a))/.118)),(q,p)=>{
    const X=mix(mix(x,j,q),mix(r,l,q),p),Y=mix(mix(y,k,q),mix(s,m,q),p)
    return [interp(interp(a,b,q),interp(d,c,q),p),normal,X/(west?850:810),1-Y/(west?1134:1437)]
   })
  }
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  tint(gain,()=>{
   const banks=outline.map(a=>corners.map(p=>corner(p,a)))
   for(let n=1;n<banks.length;n++)for(let k=0;k<4;k++){
    const a=banks[n-1],b=banks[n],l=(k+1)%4
    patch(a[k],a[l],b[l],b[k])
   }
   patch(...banks.at(-1))
  })
 }
}
function eastFittings(){
 // Fixed annular boss, recessed hatch and slender strap on the second
 // register. The ring in the next row stands proud of its mounting.
 const iron='blackiron'
 const x=-.865,y=1.111,z=.119
 group(x,y,0,0,()=>{
  const w=.194,h=.176
  for(let g of [-1,1]){
   box(iron,g*w,0,z,.041,.386,.025)
   box(iron,0,g*h,z,.414,.036,.026)
   for(let f of [-1,1])pebble('iron',w*g,h*f,z+.013,.009)
  }
 })
 // Outer boss (nearly flush with the panel) and its round-headed nails.
 const X=-.414,Y=1.033
 function boss(a,z,r){
   return [X+r*sin(a),Y+r*1.038*cos(a),z]
 }
 for(const [a,b,c,d,n,m] of [[.12,.106,.12,.118,1,0],[.12,.118,.115,.123,.707,.707],[.115,.123,.078,.124,.03,1],[.078,.124,.072,.119,-.707,.707],[.072,.119,.072,.104,-1,0]]){
  grid(iron,40,1,(s,t)=>{
   let e=s*tau
   return [boss(e,mix(b,d,t),mix(a,c,t)),[n*sin(e),n*cos(e),m],s*.67,t*.026]
  },true)
 }
 for(let j=0;j<6;j++)pebble('iron',...boss(j*tau/6,.125,.093),.008)
 rod(iron,[-1.226,1.062,.139],[-.527,1.038,.146],.0068,8,.0068,true)
 for(let x of [-1.108,-.638])box('iron',x,x<-.9?1.058:1.043,.126,.014,.022,.043)
 // Annular movable ring and central fixing in the next register.
 rod(iron,[-1.021,1.738,.103],[-1.021,1.738,.122],.057,16,.053,true)
 rod('iron',[-1.021,1.802,.107],[-1.021,1.802,.164],.013,12,.017,true)
 grid('iron',36,9,(s,t)=>{
  const a=s*tau,b=t*tau,r=.066+.01*cos(b)
  return [[-1.021+r*sin(a),1.73+r*cos(a),.17-.017*cos(a)+.01*sin(b)],
    unit([sin(a)*cos(b),cos(a)*cos(b)+.244*sin(b),sin(b)]),s*.42,t*.06]
 },true)
 const cord=[[-1.068,1.191,.132],[-1.166,1.414,.174],[-1.179,1.494,.173],[-1.142,1.677,.168],[-1.09,1.864,.151],[-1.063,1.984,.128],[-1.173,2.008,.13],[-1.19,2.095,.185],[-1.127,2.245,.14],[-1.161,2.438,.146],[-1.171,2.532,.14],[-1.149,2.638,.169]]
 coil(iron,cord,.0055,6)
 for(let i of [0,6,11]){const [x,y,z]=cord[i];rod('iron',[x,y,.103],[x,y,z],.011,7,.017,true)}
}
// Six rows per leaf, with a photographed and scanned lower section
// on the west side. The open doors swing into the entrance hall.
function doors(){
 for(let f of [-1,1])group(-A-1.439*f,.034,-1.155,f*(PI/2-.034),()=>{
   let mid=f*.71,west=f>0
   box('doorframe',mid,2.132,0,1.423,4.253,.145)
   if(west)westLeaf()
   else eastFittings()
   const rise=west?2.087:0
   for(let a of [0,1]){
    let x=f*(a?1.372:.047),h=4.27-rise
    box('wornframe',x,rise+.5*h,.049,.112,h,.131,'FK')
    let samples=west?[[529,14],[563,16],[564,639],[534,640]]:a?[[203,642],[219,646],[194,893],[184,896]]:[[624,188],[648,191],[667,1081],[624,1081]]
    let W=west?850:810,H=west?1134:1437
    projectArt(west?'portalshaft':'portaldoor',x,rise+.5*h,.1145,.112,h,samples.map(([x,y])=>[x*1280/W,y*(west?1707:2271)/H]),west?1.224:1.046)
   }
   for(let i=west?3:0;i<6;i++){
    let v=.396+i*.69,wide=i===1
    for(let j=0;j<(wide?1:2);j++){
     let w=wide?1.257:.632,u=mid+f*(wide?0:(j-.5)*.632)
     timberPanel(f,i,j,u,v,w,.6898)
    }
   }
   // Back faces and strip hinges visible on the return from the church.
   for(let j=0;j<8;j++){
     let u=f*(j+.5)*1.417/8
     tint(rand(.78,1.084),()=>box('doorframe',u,2.127,-.087,.17,4.234,.046,'F'))
   }
   for(let y of [.243,1.117,2.126,3.316,4.046]){
     box('iron',f*.69,y,-.131,1.385,.058,.04,'F')
     for(let k=0;k<6;k++)pebble('iron',f*(k+.39)*.226,y,-.157,.021,.769)
     cyl('iron',0,y-.11,-.045,.049,.223,10)
   }
   cyl('iron',0,0,-.045,.025,4.254,10)
 })
 // Threshold and returns worn at pavement level
 box('cipollino',-A,.014,-.862,2.914,.033,.516,'B')
 for(let y of [.665,1.953,3.427])for(let f of [-1,1]){
   let x=-A+1.472*f
   box('era',x,y,-1.053,.037,y===3.427?1.57:1.286,.324,'B')
 }
}


// The blocked bay carries several quite different courses. Each stone has
// its own front depth, edge chamfers and a colour sample from that location.
function filling(){
 const p=-1.246
 block('inner',1.006,4.024,-.026,lint+.018,-1.37,p-.018,'BT')
 let edges=[.004,.334,.727,1.082,1.476,1.868,2.253,2.641,2.974,3.266,3.559,3.816,4.07,lint]
 let runs=[[.57,.63,.49,.74],[.39,.6,.64,.73],[.54,.6,.76,.62],[.38,.44,.56,.65,.61],[.48,.61,.66,.709],[.64,.5,.39,.538,.52],[.464,.54,.694,.439,.559],[.716,.48,.61,.47],[.466,.414,.469,.61,.568],[.38,.408,.462,.39,.53,.453],[.462,.433,.396,.47,.531,.423],[.609,.379,.472,.473,.474],[.47,.45,.461,.457,.519,.473]]
 function blockFace(x0,x1,y0,y1,z){
  if(x1-x0<.035)return
  let edges=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
  let chamfer=rand(.004,.01)
  for(let j=0;j<4;j++){
    let a=edges[j],b=edges[(j+1)%4],c=[[1,1],[-1,1],[-1,-1],[1,-1]]
    let T=(v,k)=>[v[0]-chamfer*c[k][0],v[1]-chamfer*c[k][1],p-.022]
    quad('lime',T(a,j),T(b,(j+1)%4),[...b,z],[...a,z])
  }
  let bias=y0<1.96?1.106:1.117
  let gain=rand(.948,1.044)*bias
  if(y0<.32){
   let u0=714+(x0-1.032)*66,u1=714+(x1-1.032)*66
   projectArt('southface',(x0+x1)*.5,(y0+y1)*.5,z,x1-x0,y1-y0,[u0,1492,u1,1510],gain)
  }else face(x0,x1,y0,y1,z,gain)
 }
 for(let j=0;j<runs.length;j++){
   let y=edges[j],h=edges[j+1],a=1.032
   for(let w of [...runs[j],4]){
    let b=min(3.993,a+w)
    if(3.993-b<.151)b=3.993
    blockFace(a+.005,b-.004,y+.005,h-.005,p+rand(-.008,.011)-(j<5?.003:0))
    a=b
    if(b>3.992)break
   }
 }
 // The intact replacement lintels have five small iron cramps each.
 for(let f of [-1,1]){
  let x=f*A,z=f===1?-.829:-.808,r=f===1?1.553:1.463
  block('lime',x-1.84,x+1.84,lint,Y+.033,-1.414,z-.007,'F')
  face(x-1.843,x+1.843,lint,Y+.026,z,1.112)
  for(let i=-2;i<=2;i++){
    let px=x+.37*i+f*.025
    box('iron',px,lint+.077,z+.01,.023,.155,.025)
    box('iron',px,lint-.009,z-.091,.022,.021,.219)
    rod('iron',[px,lint+.142,z+.021],[px,lint+.142,z+.037],.021,6,.018,true)
  }
  let lz=f===1?-.928:-.907
  let q=.487/r
  mapped(42,11,(s,t)=>{
   let [u,v]=arc(r+.038,q,s)
   return [x+u,Y+v*t,lz+.007*sin(u*6.17+3*t)]
  },undefined,1.111,true)
  // Fine incised geometric band surviving on the west tympanum
  if(f===-1){
    for(let i=0;i<6;i++)for(let k=-4;k<=4;k++){
      let y=.143+i*.28,u=(k+(i%2)*.503)*.387
      if(hypot(abs(u)+.487,y+.033)>r+.31)continue
      let points=[]
      for(let j=0;j<=8;j++){
        let a=(j+.5)*PI/4
        points.push([x+u+.151*cos(a),Y+y+.151*sin(a),lz+.006])
      }
      tint(.802,()=>coil('ash',points,.0048,4))
    }
  }
 }
}
function highWindow(side){
 let c=side*A,y=12.364,z=side<0?-1.205:-1.18,r=.75,q=.472/r,hh=H-y
 let top=x=>H+sqrt(max(0,(r+.472)**2-(x+.472)**2))
 let mm='chalk'
 windowArch(c,y,z-.018,2*r,hh+archRise(r,q),{m:null,nx:0,q,glass:'glass',n:30})
 let fw=.024
 frame('lime',c,y,z-.048,r,hh,.065,.145,q,28)
 // Six vertical lights and narrow transoms above the lower shutters.
 for(let i=-3;i<=3;i++){
   let x=i*r/3,b=i===0?y:y+1.068,h=top(abs(x))
   let m=i===0?.049:.025
   box(mm,c+x,(h+b)*.5,z,m,h-b,.045,'B')
   if(i===0)box('lead',c+x-.019,(h+b)*.5,z+.023,.009,h-b,.007,'B')
 }
 let brk=y+1.066,h=top(0)-brk
 box('chalk',c,brk,z+.007,2*r,.052,.054,'K')
 for(let j=1;j<8;j++){
  let h=brk+.266*j,v=h>H?sqrt((r+.472)**2-(h-H)**2)-.472:r
  if(v>=.033)box(mm,c,h,z-.004,v*2,.024,.037,'K')
 }
 let yy=y+.533
 box(side<0?'night':'glass',c,yy,z-.021,1.472,1.056,.033)
 box('rail',c,yy,z+.018,1.47,.028,.027,'K')
 for(let j of [-1,0,1]){
  let v=j*r
  box(mm,c+v,yy,z+.014,.038,1.085,.036)
 }
 // The mesh is behind the two stronger mullions at the base.
 for(let i=0;i<27;i++){
  let t=(i+.5)/27
  box('rail',c+(t-.5)*r*2,yy,z+.005,.008,1.058,.006,'K')
  if(i<19)box('rail',c,y+(i+.51)*.056,z+.003,1.48,.006,.006,'K')
 }
 for(let d of [-1,1]){
   let u=c+d*.872
   face(u-.128,u+.128,y,H,-.969,1.071)
   face(c+min(d*1.12,d*1.405),c+max(d*1.12,d*1.405),y,H,-.898,1.056)
   face(c+min(d*1.47,d*1.988),c+max(d*1.47,d*1.988),y,H,-.697,1.033)
 }
}
function centreJoin(upper){
 let y=upper?H:Y,base=y+(upper?1.528:1.436)
 // Crown the junction of the pointed arches with a folded leaf.
 block('ash',-.292,.292,y-(upper?.018:.647),base,-.436,-.137,'KBT')
 let h=upper?.622:.541
 let z=upper?.192:.176
 tint(1.023,()=>grid('carvedarch',11,9,(s,t)=>{
   let u=s*2-1,v=.055+.154*sin(t*2)+.031*t
   return [[u*v,base+h*t,z+.033-.097*u*u+.017*sin(t*PI)],unit([u*.84,-.26,1]),(237+u*(t*13+22))/1280,1-(344-71*t)/853]
 }))
 for(let k=-2;k<=2;k++){
  let a=k*.178
  leafScroll('ash',0,base,z-.002,h*(1-abs(k)*.057),.062,a,.074)
 }
 ellipsoid('ash',0,base+.033,z,.091,.057,.051,8,5)
}
export function frieze(x0,x1,y,large){
 const w=x1-x0,x=(x0+x1)*.5,n=Math.round(w/(large?.326:.302)),height=large?.764:.604
 const at=t=>y-height*t
 const z=large?.509:.493
 const shift=large?-.019:0
 // Recessed tray, brackets with acanthus fronts, egg-and-dart, bead and
 // continuous twist. The offsets step back sharply toward the lower edge.
 const bar=(m,from,to,d,extra=0)=>box(m,x,at((from+to)*.5),d*.5-.046,w+extra,height*(to-from),d+.092,'K')
 bar('era',0,1,.031)
 bar('lime',0,.061,z,.035)
 bar('ash',.06,.187,z-.032)
 bar('lime',.183,.211,z-.043)
 bar('base',.205,.563,.218+shift)
 bar('ash',.555,.612,.164+shift)
 bar('wash',.607,.686,.151+shift)
 bar('lime',.681,.744,.129+shift*.5)
 bar('era',.738,.853,.082+shift*.5)
 bar('lime',.847,.936,.061+shift*.5)
 bar('ash',.933,1,.045)
 const span=w/n
 for(let j=0;j<n;j++){
  let v=x0+(j+.5)*span
  let scale=rand(.936,1.023)
  // Several stones are missing from the upper edge of the sequence.
  if(!large&&abs(v+2.137)<.496&&y>9.84){
    projectArt('eggdart',v,at(.386),.192,span,.324*height,[620,189,679,233],1.025)
    continue
  }
  let mat=j%5===2?'ash':'lime'
  tint(scale,()=>{
   const lx=v-span*.254,rx=v+span*.245
   const depth=large?.372:.338,h=height*.313
   let p=[j%2?392:481,202,j%2?413:505,225]
   // The rose is set in a recessed square between scroll brackets.
   box('base',lx,at(.375),depth-.118,span*.493,h,.206,'KT')
   projectArt('eggdart',lx,at(.383),depth-.01,span*.49,h*.968,p,1.385,.021)
   box(mat,rx,at(.368),depth-.103,span*.481,h,.237,'K')
   box('ash',rx,at(.233),depth-.073,span*.594,height*.086,.202,'K')
   box('lime',rx,at(.48),depth-.114,span*.511,height*.098,.24,'K')
   projectArt('eggdart',rx,at(.375),depth+.017,span*.539,h,[417,201,462,239],1.071,.034)
   projectArt('eggdart',v,at(.127),z-.023,span*1.003,height*.134,j%2?[45,150,129,189]:[346,160,454,188],1.082,.014)
   // Individual undercut eggs, leaves, twist and the thin square dentils.
   projectArt('eggdart',v,at(.579),.174+shift,span*1.006,height*.152,[380,242,465,258],1.068,.014)
   projectArt('eggdart',v,at(.687),.162+shift,span*1.006,height*.056,[351,259,465,269],1.049,.009)
   for(let f of [-1,1]){
     let u=v+f*span*.25,zz=.08+shift*.5
     box(mat,u,at(.745),zz+.024,.084,.044,.056,'K')
     ellipsoid('ash',u,at(.831),zz+.019,.043,.051,.029,7,4)
     projectArt('eggdart',u,at(.837),zz+.011,span*.49,height*.147,[395,278,444,304],1.15,.041)
   }
  })
 }
}
function stringCourses(){
 // Projecting horizontal ends of the two framing orders.
 for(let f of [-1,1]){
  let c=6.301*f,w=2.226
  for(let base of [Y,H]){
   let m=base===Y?-.053:.034
   if(base===Y&&f<0)w=1.913
   box('era',c,base+.125,m+.039,w,.224,.178,'K')
   box('lime',c,base+.273,m+.092,w+.064,.054,.125,'K')
   for(let j=0;j<8;j++){
    let x=c+w*((j+.5)/8-.5)
    let tx=base===Y?'carvedarch':'acanthus'
    let p=base===Y?[1207,552,1272,608]:[455,548,1034,812]
    projectArt(tx,x,base+.127,m+.135,w/8,.238,p,1.13,.039)
   }
  }
  box('ash',6.162*f,4.208,-.052,2.521,.254,.236,'K')
  for(let j=0;j<8;j++)projectArt('acanthus',6.162*f+(j-3.5)*.315,4.204,.075,.318,.226,[402,465,1050,834],1.008,.012)
  let x=f*4.406
  block('lime',x-.238,x+.238,9.042,10.137,-.331,.39,'K')
  for(let j=0;j<4;j++)pebble('lime',x+f*.156,9.161+j*.223,.419,.067)
  let lo=f>0?4.569:-7.655,hi=f>0?7.502:-4.548
  frieze(lo,hi,9.536,false)
 }
 frieze(-4.655,4.646,10.166,false)
 for(let f of [-1,1]){
  block('lime',f*4.478-.074,f*4.478+.074,9.497,10.117,-.723,.166,'K')
 }
 // A walkable ledge under the ladder and a short, square masonry end stop.
 box('ash',-.008,10.051,-.226,9.379,.227,1.013,'F')
 group(4.427,10.142,-.09,-.026,()=>{
   for(let j=0;j<5;j++){
    let w=.684-j*.043,d=1.066-j*.052
    tint(rand(.875,1.042),()=>box('lime',.02*j,.216+j*.431,-j*.013,w,.432,d,'B'))
   }
 })
 // Side rails are timber uprights with square-cut rungs. Five rungs, as in
 // Djex93's 2016 photograph, on the sill of the eastern upper window.
 let a=[2.466,10.169,.025],b=[2.445,12.319,-.656]
 function stock(p0,p1,x,w,d,mat='weathered'){
   let d0=unit(minus(p1,p0)),dir=[0,-d0[2],d0[1]],v=mul(dir,d*.5)
   let p=plus(p0,[x,0,0]),q=plus(p1,[x,0,0]),h=[w*.5,0,0]
   let P=(p,f,g)=>plus(plus(p,mul(h,f)),mul(v,g))
   for(let f of [-1,1]){
    let n=P(p,-f,f),s=P(p,f,f)
    quad(mat,n,s,P(q,f,f),P(q,-f,f),.326)
    quad(mat,P(p,f,f),P(p,f,-f),P(q,f,-f),P(q,f,f),.325)
   }
   quad(mat,P(q,-1,1),P(q,1,1),P(q,1,-1),P(q,-1,-1))
 }
 for(let f of [-1,1]){
   stock(a,b,f*.224,.054,.081)
   let top=plus(b,[f*.224,0,.014])
   rod('rail',top,plus(top,[0,.084,-.015]),.009,5)
 }
 for(let i=1;i<=5;i++){
   let p=interp(a,b,(i-.26)/5.53)
   box('weathered',...p,.486,.056,.089,'')
   for(let f of [-1,1])pebble('iron',p[0]+f*.224,p[1]+.005,p[2]+.048,.01)
 }
 for(let j=0;j<=4;j++){
  let x=-.044+j*1.073
  cyl('rust',x,10.092,.322,.014,.885,6)
  cyl('iron',x,10.135,.322,.027,.086,6)
 }
 rod('rust',[-.063,10.969,.319],[4.276,10.969,.319],.012,6)
 // Main cornice and balustrade above the upper pointed arches.
 tag('roof',()=>{
   frieze(-7.712,7.478,19.479,true)
   box('terrace',-.13,19.402,-1.031,14.96,.278,2.258)
   railing('rail',-.133,19.536,-1.59,14.631,1.149,87)
   for(let f of [-1,1]){
     group(f*7.193,19.533,-1.013,PI/2,()=>railing('rail',0,0,0,1.15,1.12,7))
   }
   for(let i=-4;i<=4;i++)rod('rail',[i*1.776,19.526,-.526],[i*1.776,20.646,-1.587],.019,5)
 })
}
export function portals(){
 group(originX,originY,originZ,0,()=>{
  body()
  for(let side of [-1,1]){
    for(let dir of [-1,1])for(let upper of [false,true]){
     let o=bay(side,dir,upper)
     o.mouldings();o.gadroons();o.flowerBand()
    }
    highWindow(side)
  }
  colonnettes()
  centreJoin(false);centreJoin(true)
  filling()
  doors()
  stringCourses()
 })
}
