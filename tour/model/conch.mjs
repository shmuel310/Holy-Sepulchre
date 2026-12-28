import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing,cutRecord} from './geom.mjs'
import {rib} from './ribbed.mjs'
// Eastern exterior and conch. The old and the contemporary records
// diverge in height here. Use the trace of the present shell in the
// crossing adjustment, scaled to the span on the plan. +X is east.
// The lights are made in the cylinder and passed up into the semidome.
const R=6.595,r=4.431,step=PI/9,ground=8.741,H=14.937,rise=4.271
import {apseX,apseZ} from './ambulatoryFrame.mjs'
const point=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
const pos=(a,b)=>point(a,r*cos(b),H+rise*sin(b))
function face(m,U,V,pt,tex,inv=false){
 const d=.0006
 grid(m,U,V,(s,t)=>{
   let p=pt(s,t)
   let A=minus(pt(min(1,s+d),t),pt(max(0,s-d),t))
   let B=minus(pt(s,min(1,t+d)),pt(s,max(0,t-d)))
   let C=unit(inv?crossP(B,A):crossP(A,B))
   if(hypot(...C)<.01)C=inv?[0,-1,0]:[0,1,0]
   return [p,C,...tex(s,t,p)]
 },inv)
}
// Four tangent patches with a common round or oval perimeter.
function ovalWall(inside,a,b,radA,radB,p,top,base,mat){
 const shell=(u,v)=>{
    let ang=a+u*step/2,t=mix(base,top,v*.5+.5)
    return p(ang,t)
 }
 let hole=s=>p(a+radA*cos(s),b+radB*sin(s))
 for(let j=0;j<4;j++){
   let ang=s=>(j-.5+s)*PI/2
   let rim=s=>{
     let u=cos(ang(s)),v=sin(ang(s)),scale=max(abs(u),abs(v))
     return shell(u/scale,v/scale)
   }
   face(mat,10,7,(s,t)=>interpOn(p,hole(ang(s)),rim(s),t,inside),
     (s,t,pt)=>[atan2(pt[0],pt[2])*(inside?r:R),pt[1]],!inside)
 }
 return hole
}
function interpOn(p,A,B,t,inside){
 let a=mix(atan2(A[0],A[2]),atan2(B[0],B[2]),t)
 if(inside){
    let u=atan2((A[1]-H)/rise,hypot(A[0],A[2])/r)
    let v=atan2((B[1]-H)/rise,hypot(B[0],B[2])/r)
    return pos(a,mix(u,v,t))
 }
 return p(a,mix(A[1],B[1],t))
}
function oval(a){
 const y=17.376,b=.283
 const crown=(angle,alt)=>point(angle,R,alt)
 const outer=ovalWall(false,a,y,.045,.385,crown,18.238,15.522,'era')
 const inner=ovalWall(true,a,b,.112,.151,pos,.609,0,'rubblebed')
 const loop=(u,t)=>interp(inner(u*tau),outer(u*tau),t)
 face('lightbrick',40,7,loop,(s,t)=>[s*3.846,t*2.962],true)
 // The exterior frame projects on a cross of four bars.
 let state=point(a,R,y)
 group(...state,a,()=>{
    face('wash',36,7,(u,t)=>{
       const cosU=cos(u*tau),sinU=sin(u*tau)
       return [cosU*(.303+.048*cos(t*tau)),sinU*(.382+.048*cos(t*tau)),.031+.071*sin(t*tau)]
    },(u,t)=>[u*1.922,t*.29])
    for(let j=0;j<2;j++){
       box('aspen',0,.001,.011,j?.043:.613,j?.773:.047,.142)
    }
    for(let angle of [0,PI])group(0,-.012,-.134,angle,()=>{
       grid(angle?'opal':'glass',26,2,(u,t)=>[[cos(u*tau)*.391*(1-t),sin(u*tau)*.438*(1-t),0],[0,0,1],u,t])
    })
 })
 lamp(...point(a,R-.493,17.235),.651,.403,[1,.983,.938])
 lamp(...pos(a,.304).map((u,i)=>i===1?u-.3:u*.824),1.4,1.21,[.978,.971,1])
}
function semidome(){
 for(let i=0;i<9;i++){
   let a=i*step,b=(i+1)*step,k=a+step/2,light=i%2===0
   let high=light?.609:0
   if(light)oval(k)
   else tube('era',0,15.522,0,R,R,18.238-15.522,10,'',a,step)
   const pt=(s,t)=>pos(mix(a,b,s),mix(high,PI*.5,t))
   face('rubblebed',13,19,pt,(s,t,p)=>[mix(a,b,s)*r*cos(mix(high,PI*.5,t)),mix(high,PI*.5,t)*rise],true)
   let P=u=>pos(a,u*PI*.5)
   tint(.831,()=>rib(P,.127,22,.143,'basilica'))
 }
 rib(t=>pos(PI,t*PI*.5),.126,22,.149,'basilica')
 // Crown with the suspended fitting visible from the nave.
 profile('rubblebed',0,18.853,0,[[0,.705],[.076,.768],[.132,.795],[.227,.809],[.311,.721],[.474,.04]],42,0,PI)
 disk('basilica',0,18.864,0,.709,42,false,0,0,PI)
 rod('iron',[.232,18.638,.013],[.232,18.99,.013],.112,15)
 lamp(1.214,16.513,0,4.306,2.329,[.954,.934,1])
}
// The lower lights are round-headed. Their splayed openings widen to
// the exterior and have a smaller arch on the inner face.
function archedLight(j){
 const a=j*step,center=a+step*.5
 const half1=.147,half2=.136
 const sill=10.625,crown=14.304
 let h=crown-.875,ih=13.856
 let open=(j%2)===0
 function front(out){
    let radius=out?R:r
    let half=out?half2:half1,sy=out?h:ih
    let cap=out?1.021:.858,top=out?15.53:H
    let mat=out?'era':'rubblebed'
    if(!open){
       tube(mat,0,ground,0,radius,radius,top-ground,13,'',a,step,!out)
       return
    }
    let floor=sill+(out?.126:0)
    tube(mat,0,ground,0,radius,radius,floor-ground,13,'',a,step,!out)
    for(let f of [-1,1]){
       let A=f>0?center+half:a
       tube(mat,0,floor,0,radius,radius,top-floor,2,'',A,step*.5-half,!out)
       cutRing(0,floor,0,sy-floor,r,R,3,A,step*.5-half)
    }
    return function segment(s){
       let u=cos(s*PI),v=sin(s*PI)
       return point(center+u*half,radius,sy+v*cap)
    }
 }
 let exterior=front(true),inner=front(false)
 if(open){
    cutRing(0,ground,0,sill-ground,r,R,9,a,step)
    cutRecord(6,0,h-.007,0,H-h+.014,r,R,center,half2,1.021,16)
    for(let [rad,profile,top,out] of [[R,exterior,15.522,true],[r,inner,H,false]]){
      face(out?'era':'rubblebed',24,4,(s,t)=>{
        const [x,y,z]=profile(s)
        return [x,mix(y,top,t),z]
      },(s,t,pt)=>[rad*atan2(pt[0],pt[2]),pt[1]],out)
    }
    // Reveal, soffit and sloped sill.
    face('lightbrick',24,6,(s,t)=>interp(inner(s),exterior(s),t),(s,t)=>[s*3,t*2.31],true)
    for(let f of [-1,1]){
       let u=f>0?0:1
       let A=inner(u),B=exterior(u),C=[A[0],sill,A[2]],D=[B[0],sill+.126,B[2]]
       if(f<0)quad('basilica',D,C,A,B)
       else quad('basilica',C,D,B,A)
    }
    face('aspen',10,4,(s,t)=>interp(point(center+(2*s-1)*half1,r,sill),point(center+(2*s-1)*half2,R,sill+.126),t),(s,t)=>[s*1.592,t*2.164],true)
    group(0,0,0,center,()=>{
       let w=1.768,y=sill+.052,mid=R-.279
       windowArch(0,y,mid,w,h-y+1.065,{glass:'glass',m:'lead',nx:7,q:.169,trim:.059})
       // Internal lancets of the grille and crown fan.
       archBand('iron',0,h-.014,mid+.051,.713,.034,.049,.081,18)
       for(let i=0;i<=10;i++){
          let [x,y]=arc(.877,.142,i/10)
          rod('iron',[x*.162,h-.01+.161*y,mid+.067],[x,h+y,mid+.067],.012,5)
       }
       group(0,0,mid-.031,PI,()=>{
          windowArch(0,y-.068,0,w+.053,h-y+1.135,{glass:'opal',m:'bronze',q:.143,trim:.046,nx:7})
       })
       const rad=.665,Q=.308
       archBand('aspen',0,ih,r-.087,rad,.147,.226,Q,22)
       for(let f of [-1,1]){
          box('fossil',.734*f,(ih+sill)*.5,r-.073,.134,ih-sill,.211)
          box('aspen',.737*f,ih-.126,r-.127,.211,.198,.231)
       }
       lamp(0,12.983,r-.652,3.1,1.452,[1,.938,.831])
    })
 }else cutRing(0,ground,0,H-ground,r,R,11,a,step)
}

// Blind arches, iron leader and stone mouths in the external frieze.
function fringe(){
 profile('ash',0,0,0,[[15.216,R],[15.25,R+.088],[15.318,R+.104],[15.352,R+.017]],88,0,PI)
 tube('lead',0,15.451,0,R+.039,R+.043,.027,86,'',0,PI)
 profile('ash',0,0,0,[[18.021,R-.012],[18.097,R+.184],[18.332,R+.186],[18.461,R+.013]],88,0,PI)
 for(let i=0;i<9;i++){
   const a=step*(i+.5)
   const open=i%2===0
   group(0,0,0,a,()=>{
     let h=13.472
     // Projecting arch moulding laid on the cylindrical surface.
     const P=(s,t,d)=>{
       let [x,y]=arc(.932+t,.064,s)
       return point(x/R,R+d,y+h)
     }
     for(let [i0,i1,d,m] of [[.005,.119,.067,'era'],[.117,.213,.117,'ash'],[.211,.254,.175,'wash']]){
       face(m,28,2,(s,t)=>P(s,mix(i0,i1,t),d),(s,t)=>[s*3.458,t*.174],true)
       face(m,28,2,(s,t)=>P(s,i0,d*t-.003),(s,t)=>[s*3.458,t*.176],true)
       face(m,28,2,(s,t)=>P(s,i1,d*t-.001),(s,t)=>[s*3.458,t*.132])
     }
     for(let f of [-1,1]){
       let w=.982
       box('ash',f*w,12.063,R-.041,.118,2.808,.121)
       box('ash',f*w,13.449,R+.004,.21,.199,.179)
       if(!open)box('era',f*w,12.047,R-.018,.09,2.776,.126)
     }
     box('ash',0,h+1.031,R+.143,.227,.256,.22)
     box('wash',0,h+1.196,R+.173,.419,.157,.289)
     if(!open){
       group(0,0,R,0,()=>{
          tint(.874,()=>windowArch(0,h-.495,.001,1.652,1.441,{m:'era',glass:'era',trim:.042,nx:0,q:.13}))
       })
       rod('ash',[0,17.163,R-.072],[0,17.163,R+.111],.355,24,.337,true)
       rod('era',[0,17.163,R+.113],[0,17.163,R+.122],.313,24,.303,true)
     }
   })
 }
 for(let i=1;i<9;i++){
   group(0,0,0,i*step,()=>{
      // Hood over blind recesses. Rounded heads on narrow jambs.
      archBand('ash',0,17.116,R+.041,.404,.112,.179,.039,19)
      frame('era',0,15.664,R+.034,.427,1.455,.064,.159,.017,17)
      tint(.841,()=>{
        panel('era',0,16.415,R+.005,.862,1.493)
        tympanum('era',0,17.121,R+.009,.42,.011,16)
      })
      for(let s of [-1,1])box('era',s*.468,16.485,R+.054,.091,1.626,.155)
   })
 }
}
function roof(){
 // Low drains behind both shoulders. A raised ridge curves up to the
 // hanging central stone over the axial oculus. Photographs 3 and 7.
 const H=19.618
 const a0=.337,limit=PI/2
 const g=(r,a)=>H+.72*(1-r/R)+.311*cos(a)**2+1.703*(max(0,sin(a))**7)*pow(r/R,1.012)
 const z0=a=>g(R,a)
 const roof=(a,r)=>point(a,r,g(r,a))
 // upper outer surface
 face('terrace',108,18,(s,t)=>roof(s*PI,R*(1-t)+.035),(s,t,[x,y,z])=>[x,z])
 // Upper band. A small double arch lies in a recess at the centre.
 const cuts=[0,PI*.5-a0,PI*.5+a0,PI]
 for(let i of [0,2]) {
   face('sunstone',41,7,(s,t)=>{
      let a=mix(cuts[i],cuts[i+1],s)
      return point(a,R,mix(18.225,z0(a),t))
   },(s,t,p)=>[atan2(p[0],p[2])*R,p[1]])
 }
 // Sloped coping
 for(let [m,u,v,b,c] of [['ash',-.01,.106,-.186,-.08],['aspen',.106,.154,-.08,-.058],['ash',.154,.149,-.058,.04],['wash',.149,.016,.04,.056]]){
    face(m,100,2,(s,t)=>{
       let a=PI*s
       return point(a,R+mix(u,v,t),z0(a)+mix(b,c,t))
    },(s,t)=>[s*20.775,t*.176])
 }
 const are=t=>PI*.5+a0*(2*t-1)
 const end=t=>{let a=are(t),k=abs(t-.5)*2;return z0(a)-.391-.178*k**5}
 face('sunstone',40,4,(s,t)=>point(are(s),R,mix(end(s),z0(are(s))-.091,t)),(s,t,p)=>[s*4.423,p[1]])
 face('ash',40,4,(s,t)=>point(are(s),R-.897*t,end(s)),(s,t)=>[s*4.423,t*.89])
 face('era',40,8,(s,t)=>point(are(s),R-.899,mix(18.223,end(s)+.044,t)),(s,t,p)=>[s*4.423,p[1]])
 face('ash',40,3,(s,t)=>point(are(s),R+.05-.954*t,18.356),(s,t)=>[s*4.423,t*.823])
 for(let s of [0,1]){
    let a=are(s)
    face('era',3,7,(u,t)=>point(a,R-.908*u,mix(18.236,end(s)+.051,t)),(u,t,p)=>[u*.836,p[1]],s===0)
 }
 // Pendant and two shallow segmental arches.
 group(0,0,0,PI*.5,()=>{
    profile('ash',0,18.41,R-.415,[[0,.139],[.089,.156],[.367,.114],[.609,.306],[.751,.313],[.906,.137],[1.339,.112],[1.433,.261],[1.475,.305],[1.667,.285],[1.857,.441],[2.556,.231],[2.811,.201]],9)
    for(let f of [-1,1]){
       let pts=[]
       for(let j=0;j<=19;j++){
          let t=j/19,z=1.873*t+.214
          let y=20.139+.581*sin(PI*sqrt(t))-.91*t*t
          y=min(y,end(.5+.5*t)-.028)
          let r=sqrt((R-.068)**2-z*z)
          pts.push([f*z,y,r])
       }
       coil('wash',pts,.074,6)
       for(let [x,y,z] of pts.slice(1,-1).filter((p,j)=>j%3===0))rod('era',[x,y,z],[x,y+.046,z-.616],.041,5)
    }
 })
 for(let f of [-1,1]){
   let points=[]
   for(let j=0;j<12;j++){
      let a=.083+.063*j
      if(f<0)a=PI-a
      points.push(point(a,R+.192,18.633+.056*j))
   }
   let [x,y,z]=points.at(-1)
   points.push([x,y+.681,z],[x*.951,y+.711,z*.95])
   coil('lead',points,.066,7)
   let start=points[0]
   rod('lead',start,[start[0],10.409,start[2]],.072,7)
 }
}
export function conch(){
 group(apseX,0,apseZ,0,()=>{
   for(let i=0;i<9;i++)archedLight(i)
   semidome()
   fringe()
   tag('roof',roof)
   cutRecord(7,0,H,0,21.393-H,r,R,rise,19.618-H,1.703,.609,.283,.151,.112,17.376,.385,.045)
   cutRing(0,H-.092,0,.095,r,R,58,0,PI)
 })
}

