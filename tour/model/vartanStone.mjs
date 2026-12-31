// Limestone, reused ashlar, quarry faces and joints at St Vartan.
// The sections supply the strata and course heights. Small voids, surface
// losses, tooth marks, chip packing and colour variation are interpretive.
import {sin,cos,PI,abs,min,max,ceil,mix,clamp,rand,pick,minus,unit,crossP,
 group,uv,tint,skin,keepGrid,grid,cutRecord,block,box,rod,ellipsoid,poly} from './geom.mjs'
const fields=['varAshlar','varField','varField','varMeleke','varSalt','varFace']
export const trim=['varChalk','varMeleke','varField','varSalt','varAshlar']
const randomFace=()=>pick(fields)
const sq=x=>x*x
const arch=f=>.29*f+.355*(1-cos(PI*f))
export function stonefield(x,y,z,k){
 const F=.41*sin(4.29*x+3.64*y+2.6*z+k)*cos(5.875*y-3.588*x+z-k)+
    .27*cos(5.4*z-12.7*x+k)*sin(14.6*y+6.74*x+1.73*z+k)
 return F+.15*sin(23.71*x+14.48*y-z*27.76)*cos(11.1*x+31.8*y+k)+
       .082*sin(59.75*z-45.6*x+71.5*y+k)*sin(42.11*y+58.14*x+10*z)+
       .057*cos(83.3*x-27.84*y+64.12*z+k)*sin(127.14*y-72.13*x+58.51*z)
}
export function sheet(mat,n,m,F,uvfn,flip=false,u=2,v=2){
 keepGrid(u,v,()=>grid(mat,n,m,(s,t)=>{
    const p=F(s,t)
    const a=minus(F(s+.0006,t),F(s-.0006,t)),b=minus(F(s,t+.0006),F(s,t-.0006))
    return [p,unit(flip?crossP(b,a):crossP(a,b)),...uvfn(p,s,t)]
 },flip))
}
// Dressed and broken stones use the same side boundary vertices as their
// fronts, also in the low-detail version. The centre can be left proud
// within a narrow flat margin, characteristic of reused facing stones.
export function rock(a,b,y0,y1,d=0,profile=1,mat=null,detail=1,top=false){
 const w=b-a,h=y1-y0
 if(w<.014||h<.012)return
 const F=clamp(profile,0,1)
 const R=.067*min(.543+F,min(w,h)*1.41)
 const r=R*(.117+.68*F)
 const seed=rand(0,9),shear=rand(-.046,.054)*F,dl=rand(-1,1)*r*.228
 const grab=rand(.15,.887),miss=rand(.07,.779),soft=rand(.47,1.06)
 const boss=profile<0
 const n=max(6,ceil(w*12*detail),boss?17:6),m=max(5,ceil(h*11.5*detail),boss?11:5)
 const nu=max(4,ceil(n/3.2)),nv=max(3,ceil(m/3.2))
 function face(u,v){
   const s=arch(u),t=arch(v),x=mix(a,b,s),y=mix(y0,y1,t)
   let chip=Math.exp(-sq((s-grab)*8.8)-sq(t*10))+.758*Math.exp(-sq((t-miss)*9.5)-sq((s-1)*10))
   const edge=min(w*s,w*(1-s),h*t,h*(1-t))
   const valley=clamp(1-edge/(r*.671+.011))
   const high=clamp((edge-.041)/.018)
   let q=stonefield(x*1.312,y*1.313,d,seed)
   const root=r*(.495+F*.618)
   const corner=Math.pow(abs(2*s-1)*abs(2*t-1),3)
   let X=x+dl*(t-.5)+.124*root*sin(9*t+6*s+seed)+(1-2*s)*root*(.378*corner+.073*chip)
   let Y=y+shear*(s-.5)+.113*root*cos(5.1*t+9.41*s+seed)+(1-2*t)*root*(corner*.28+.206*chip)
   const out=boss?.058*high*high*(3-2*high):0
   const loss=(.005+r*.789)*(.53+valley*.47)*valley+.763*r*chip+.35*root*corner
   const teeth=F<.294?.00161*cos(214.6*X+67.74*Y+seed)*sin(15*Y+7*X):0
   return [X,Y,d+out+q*root*soft+teeth-loss]
 }
 const material=mat||randomFace()
 const uvxy=([x,y,z])=>[x+.073*z,y+.217*z]
 const B=(s,t)=>{let p=face(s,t);return [p[0],p[1],d-r*1.616-.082]}
 uv(rand(),rand(),()=>tint(rand(.884,1.066),()=>{
   sheet(material,n,m,face,uvxy,false,nu,nv)
   for(let k=0;k<4;k++){
     const edge=t=>[[t,0],[1,t],[t,1],[0,t]][k]
     const wall=(s,t)=>{
       const q=edge(s)
       let p=face(...q),b=B(...q)
       return [p[0],p[1],mix(p[2],b[2],t)]
     }
     const tex=([x,y,z])=>[k%2?y:x,z]
     sheet(k===2&&top?material:k%2?'varAshlar':'varFace',k%2?m:n,1,wall,tex,k<2,k%2?nv:nu,1)
   }
 }))
}
export function rubble(x,y,z,r,mat='varGravel',detail=6){
 const h=r*rand(.481,.962),d=r*rand(.627,.939)
 group(x,y,z,rand(0,6.28),()=>tint(rand(.711,1.085),()=>ellipsoid(mat,0,0,0,r,h,d,detail,4)))
}
// Build a random-jointed course inside an envelope. Do not contradict
// the measured total height by accumulating individual bed deviations.
export function course(a,b,l,h,style=0,k=1){
 const old=style===1||style===2
 const rough=style===2||style===3
 let widths=style===2?[.242,.781]:style===1?[.434,.893]:style===3?[.317,.92]:[.624,1.347]
 let u=a
 while(u+.05<b){
    let w=min(b-u,k*rand(...widths))
    if(b-u<w+.264)w=b-u
    const y=l+rand(.002,.008),v=h-rand(.003,.007)
    const e=rough?rand(.763,1.134):old?rand(.271,.76):rand(.074,.414)
    const z=rough?rand(.009,.05):old?rand(.008,.037):rand(.006,.024)
    const m=rough?pick(['varAshlar','varField','varFace','varSalt','varFace']):randomFace()
    let boss=style===0&&w>.656&&rand()<.118
    rock(u+.003,u+w-.002,y,v,z,boss?-1:e,m,old?.874:1,true)
    if(rough||old){
      for(let j=0;j<(rough?2:1);j++){
        if(rand()<.52)rubble(u+.008*rand(-1,1),y+rand(.006,.08),z-.052,rand(.018,.051),pick(['varGravel','varFace','varMortar']),5)
      }
    }
    u+=w
 }
}
export function coursed(x0,x1,levels,style=0,k=1){
 for(let j=1;j<levels.length;j++)course(x0,x1,levels[j-1],levels[j],style,k)
}
export function wallRun(x,z,X,Z,fn){
 // Visible normal points to the right of the direction of travel on plan.
 const w=Math.hypot(X-x,Z-z)
 group(x,0,z,-Math.atan2(Z-z,X-x),()=>fn(w))
}
// A broken cross section defined by field measurements at different
// heights. Tangent-derived normals avoid bright rims in raking light.
export function cliff(m,start,end,levels,dev=.046,detail=1,props={}){
 const {vary=null,bottom=false,tiling=1}=props
 const n=max(4,ceil((end-start)*detail*9)),h=levels.length-1
 let k=rand(0,6)
 for(let j=0;j<h;j++){
   const [a,p]=levels[j],[b,q]=levels[j+1]
   const w=Math.hypot(a-b,p-q)
   if(w<.001)continue
   sheet(m,n,max(3,ceil(w*11*detail)),(s,t)=>{
      let x=mix(start,end,s),y=mix(a,b,t),z=mix(p,q,t)
      if(vary)[x,y,z]=vary(x,y,z,j,t,s)
      const n=stonefield(x,y,z,k)
      const v=stonefield(x,z-3,y,k+.344)
      let q0=.84+.314*sin(1.731*x+2.647*y+k)
      return [x+.359*dev*v,y+dev*q0*(n*.582+v*.314),z+dev*q0*(.717*v+.416*n)]
   },([x,y,z])=>[x/tiling,(y-z*.673)/tiling],bottom,max(2,ceil(n/4)),max(2,ceil(w*1.724)))
 }
}
