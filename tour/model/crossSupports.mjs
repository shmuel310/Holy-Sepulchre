import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {domeX,domeZ,angelWall,highCrossing} from './crossPhotos.mjs'
import {crossSpring as H} from './pendentives.mjs'
const limestone='aspen'
// Taper, fillets, acanthus and deeply cut flutes under a plain abacus.
// The angular crossing piers have one broad shaft to the east or west
// and a pair of slender ones to the transept. No two have identical offsets.
export function carving(x,z,r,y,h,rib){
 group(x,y,z,0,()=>{
   let s=r*1.395
   profile(limestone,0,0,0,[[0,r*.985],[.053*h,r*1.094],[.078*h,r*1.094],[.112*h,r],[.294*h,1.052*r],[.556*h,r*1.102],[.752*h,r*1.171],[.834*h,r*1.265]],20)
   for(let j=0;j<2;j++){
     ring(0,0,0,0,8,(i,a)=>{
       const wide=.404,tip=r*(j?(i%2?1.635:1.307):1.283)
       const pt=(u,t)=>{
         let v=2*u-1,A=v*wide*(1-.119*t)
         let f=sin(PI*t*.5),hang=max(0,(t-.689)*3.215)
         let rad=mix(r*(.986-.056*j),tip,t**1.373)*(1-.101*v**2*f)+(.071*cos(v*3.861*PI)+.07)*r*f
         let b=.042*cos(3.819*PI*v)
         let y=h*(.113+(.084*j)+(j?.641:.387)*t-.031*v*v+f*b-.104*hang**2)
         return [sin(A)*rad,y,cos(A)*rad]
       }
       grid(i%3||rib?'fossil':limestone,10,7,(u,t)=>{
         let p=pt(u,t),U=minus(pt(min(1,u+.009),t),pt(max(0,u-.009),t))
         let V=minus(pt(u,min(1,t+.009)),pt(u,max(0,t-.009)))
         return [p,unit(crossP(U,V)),u*.252,t*h]
       })
       grid(limestone,10,2,(u,t)=>{
         let p=pt(u,1)
         return [[p[0]*(1-.354*t),p[1]+.146*h*t,p[2]*(1-.352*t)],[0,1,.28],u*.252,t*h]
       })
       if(j&&i%2){
          let cr=.152*h
          for(let f of [-1,1]){
             let ps=[]
             for(let k=0;k<=9;k++){
               let a=1.987*PI*k/9.,length=cr*(1.07-.779*k/9)
               ps.push([f*(cr*1.04+length*sin(a)),.683*h+length*cos(a),1.412*r+cr*.066*k])
             }
             coil('aspen',ps,.035*h,4)
          }
       }
     },j?0:PI/8)
   }
   for(let [h0,h1,w] of [[.783,.842,.94],[.841,.91,.979],[.91,.973,1.009],[.972,1,1.037]]){
     box(limestone,0,h*(h0+h1)*.5,0,s*w*2,h*(h1-h0),s*w*2)
   }
 })
}
function shaft(x,z,r,y,top,cap,hue){
 let c=top-cap
 cyl(hue,x,y,z,r,c-y+.033,21,'')
 let count=ceil((c-y)/.617)
 for(let i=0;i<count;i++){
    let h=mix(y,c,i/count)
    tint(1-.14*(i%3?1:.51),()=>tube('pool',x,h,z,r+.0009,r+.0015,.012,21,''))
 }
 if(y<.8){
    profile('fossil',x,y,z,[[0,r*1.357],[.117,r*1.38],[.149,r*1.25],[.193,r*1.224],[.216,r*1.11],[.232,r*1.129],[.26,r]],18)
    box('honey',x,y+.033,z,r*2.86,.106,r*2.854)
 }
 carving(x,z,r,c,cap,r<.3)
}
function pierCourses(E,S){
 const e=E>0,s=S>0
 const X0=e?4.911:5.177,Z0=s?5.171:5.229
 const tx=e?(s?4.142:4.11):(s?4.441:4.41)
 const tz=(e?.151:0)+.029
 const zz=e?4.689-tz*S:4.759-.029*S
 const ux=e?5.306:5.508,wLong=e?6.399:6.217
 const za=s?5.558:5.643,zb=s?6.038:6.137,zt=s?7.037:7.117
 let dx=e?4.616:4.889
 const slabs=[
   [X0,6.918,Z0,8.021],
   [ux,6.927,zz,7.328],
   [dx,6.941,za,7.281],
   [tx,6.963,zb,7.991]
 ]
 // Offsets read from the springing corners in the registered vertical
 // and oblique photographs. Each shoulder is independently recessed.
 const blockAt=(m,x0,x1,z0,z1,y0,y1,spread=0)=>{
   const xb=(x0+x1)*E*.5,zb=(z0+z1)*S*.5
   box(m,xb,.5*(y0+y1),zb,x1-x0+2*spread,y1-y0,z1-z0+2*spread,'B')
 }
 for(let i=0;i<slabs.length;i++){
   const [l,r,a,b]=slabs[i]
   let lo=e?9.541:s?0:.665
   let left=l+(i===3?.324:i===1?.138:.065),front=a+(i===1?.319:.061)
   // The south face narrows to the sides of the entrance mosaic.
   if(s&&i===3&&!e)left=5.081
   // Small setbacks on the lower panels clear the fitted icon desks.
   blockAt(i===3?'dressed':'basilica',left,r,front,b,lo,H-.225)
   let base=e?9.624:.698
   for(let j=0;j<ceil((H-.257-base)/.628);j++){
      let y=base+j*.628
      blockAt('pool',left,r,front,b,y,y+.009,.0024)
   }
   // Return the continuous projecting impost course over each member.
   for(let [y0,y1,off,m] of [[-.368,-.292,-.067,'aspen'],[-.292,-.239,-.041,'palechalk'],[-.239,-.156,-.014,'aspen'],[-.156,-.127,.032,'dressed'],[-.127,-.053,.009,'ivory'],[-.053,.01,.039,'fossil']]){
     blockAt(m,l,r,a,b,H+y0,H+y1,off)
   }
   blockAt('wash',l+.07,r,a+.093,b,H+.004,H+.145)
 }
 // The broad shaft on the choir side and two on the aisle face.
 let c=H-.267,z=zz+.365
 shaft((ux+wLong)*.5*E,S*z,e?.372:.394,e?9.545:.681,c,e?.684:.739,'aspen')
 for(let k=0;k<2;k++){
   let Z=zb+.235+k*.471
   let X=tx+.226+.044*k
   shaft(X*E,Z*S,k?.186:.204,e?9.655:.681,c,.447,'fossil')
 }
 // The heavy ashlar above is hidden behind the arch rings.
 blockAt('dressed',X0+.23,6.63,Z0+.23,7.241,H+.012,22.26)
 if(!e){
   blockAt('basilica',6.034,7.042,3.873,6.831,.02,10.33)
   blockAt('dressed',6.113,7.07,4.111,6.962,10.138,14.416)
 }
}
function westernArch(){
 // The eastern face of the triumphal arch. Coordinates local to its
 // transept side. Local z extends westwards under the old opening.
 group(0,0,0,-PI/2,()=>{
   const r=4.196,x=-.069,spring=10.219,z=6.544
   const outer=5.401
   const upperArch=(a,rise,c,rx,q)=>{
     let k=abs(a-c)
     return rise+sqrt(max(0,(rx*(1+q))**2-(k+q*rx)**2))
   }
   archWall('dressed',x,spring-.036,6.935,11.041,5.481,.818,r,.036,.009,64,'KT')
   // Ring of pale dressed voussoirs running through to the dark barrel.
   for(let j=0;j<31;j++){
     const p=(s,t)=>archPt(x,spring,z-.062,r+.754*t,.009,(j+.009+s*.982)/31)
     tint(rand(.955,1.067),()=>grid('basilica',2,4,(s,t)=>[p(s,t),[0,0,-1],s*.399+.383*j,t*.721]))
   }
   archBand('pool',x,spring,z-.046,r-.016,.047,.076,.009,68)
   // Low back wall, then the gold field. The transverse beam occludes
   // the strip between them, as in the photographic evidence.
   let farY=a=>upperArch(a,spring,x,outer,.009)
   let high=a=>upperArch(a,H,-.029,4.759,.25)
   let low=a=>max(H,farY(a))
   let gpos=(s,t)=>{
      let a=mix(-4.76,4.712,s)
      let y=mix(low(a),max(low(a)+.015,high(a)+.005),t)
      return [a,y,6.23]
   }
   // The figures and vines meet the line of the painted soffit.
   tint(1.187,()=>grid('westangel',74,16,(s,t)=>{
      let p=gpos(s,t)
      let [u,v]=angelWall([-p[2],p[1],p[0]])
      return [p,[0,0,-1],u,clamp(v,.001,.999)]
   },true))
   // Projected front lip and returns.
   let p=(s,t)=>{
      let a=mix(-4.732,4.671,s),h=low(a)
      return [a,h,mix(5.957,6.61,t)]
   }
   tint(1.631,()=>grid('christ',64,5,(s,t)=>{
     let Q=p(s,t),N=unit([-(Q[0]-x),-(Q[1]-spring),0])
     let uv=highCrossing([-Q[2],Q[1],Q[0]])
     return [Q,N,...uv]
   }))
   grid('braid',64,2,(s,t)=>{
     let [x,y,z]=p(s,0)
     return [[x,y+t*.148,z],[0,0,-1],s*9.5,t*.148]
   },true)
   box('walnut',-.122,16.357,6.034,8.954,.213,.375)
   box('cedar',-.122,16.473,6.034,8.942,.036,.371)
   for(let f of [-1,1]){
      box('pool',-.078+f*2.046,18.731,6.051,.151,1.023,.37)
      box('dressed',-.078+f*2.046,18.341,6.029,.154,.128,.415)
   }
   lamp(0,16.851,4.435,4.664,1.214,[1,.836,.633])
 })
}
export function crossSupports(){
 group(domeX,0,domeZ,0,()=>{
   for(let E of [-1,1])for(let S of [-1,1])pierCourses(E,S)
   westernArch()
 })
}
