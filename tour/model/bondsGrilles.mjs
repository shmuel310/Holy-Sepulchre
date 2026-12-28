import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {readFileSync} from 'node:fs'
import {ShapeUtils,Vector2} from 'three'
import {mat,indexedSurface} from './geom.mjs'
import {cast,sample} from './greekLights.mjs'
// Outline of a mirrored leaf with openwork. Derived from Fallaner’s
// two centre and side views of March 2019, CC BY-SA 4.0. See
// research/gateTrace.py and the photograph register.
const openwork=JSON.parse(readFileSync(new URL('bondsPanel.json',import.meta.url)))
const dark='bondsIron',rib='bondsLip',glint='bondsGilt'
mat(dark,0x392622,'bronzed',.197,{metal:.513,variation:.681,matte:.143})
mat(rib,0x906345,'bronzed',.059,{metal:.562,variation:.711,matte:.146})
mat(glint,0xb17d51,'metal',.074,{metal:.653,variation:.463})
export function cords(m,x,y,z,r,h,n=21,c=7,b=.062,pitch=.328){
 grid(m,n,max(4,ceil(h/.019)),(u,t)=>{
    let a=tau*u,v=c*(a+tau*t*h/pitch)
    let l=r*(1+(cos(v)-.26*cos(v*2))*b)
    let i=a+c*b*(sin(v)-.52*sin(2*v))
    return [[x+sin(a)*l,y+h*t,z+cos(a)*l],unit([sin(i),.189*sin(v),cos(i)]),u*r*tau,t*h]
 })
}
function bud(x,y,z,k=1){
 group(x,y,z,0,()=>{
   cast(rib,[[0,.021],[.004,.024],[.011,.017],[.017,.012],[.023,.022],[.041,.029],[.057,.024],[.08,.003]].map(([t,b])=>[k*t,k*b]),14,false,.086,7)
 })
}
// Cast wreaths have a bulging lattice inside the circular rim.
function jewel(x,y,R,z=.009){
 const d=R*.18
 group(x,y,z,0,()=>{
  grid(rib,32,7,(s,t)=>{
    let a=tau*s,b=tau*t,l=R*(.994+.084*cos(b))
    return [[l*cos(a),l*sin(a),R*.116*sin(b)],[cos(a)*cos(b),sin(a)*cos(b),sin(b)],R*tau*s,R*tau*t*.1]
  })
  for(let f of [-1,1])for(let i=-4;i<=4;i++){
    const c=i*.2152,L=sqrt(max(0,.978-c*c)),si=.448*f,co=sqrt(1-si*si)
    // Each diagonal is bowed at the centre, woven in front of
    // and behind its neighbours at alternate crossings.
    grid(i%2?rib:dark,5,10,(s,t)=>{
      let a=tau*s,v=(t*2-1)*L,u=c+.054*cos(a)
      let X=v*si+u*co,Y=v*co-u*si
      let q=.059*sin(a)+.291*(1-X*X-Y*Y)+.029*f*cos(PI*5.027*(v*.82+c*.472*f))
      return [[R*X,R*Y,R*q],unit([co*cos(a)+X*.52*sin(a),-si*cos(a)+Y*.52*sin(a),sin(a)]),s,t]
    },true)
  }
 })
}
function overlay(fn,m,path,r,n=12,res=5){
 const vert=[],faces=[]
 for(let i=0;i<=n;i++){
  let t=i/n,P=fn(...sample(path,t)),Q=fn(...sample(path,min(t+.004,1))),L=fn(...sample(path,max(t-.004,0)))
  const T=unit(minus(Q,L)),N=unit(crossP([0,0,1],T)),U=crossP(T,N)
  for(let j=0;j<res;j++){
   let a=tau*j/res,D=plus(mul(N,cos(a)),mul(U,sin(a))),k=i*res+j,g=i*res+(j+1)%res
   vert.push([plus(P,mul(D,typeof r==='number'?r:r(t))),D,j/res*.022,.252*t])
   if(i<n)faces.push(k,g,k+res,g,g+res,k+res)
  }
 }
 indexedSurface(m,vert,faces,[])
}
function wing(f,w,wide){
 // Put the extended scalloped border on the wider, left-hand gate.
 const start=-f*(w-.089-(wide?.078:0)),end=-f*.035
 const map=(x,y,z=0)=>[mix(start,end,x/517),1.301-y*.000936,z]
 const loops=openwork.map((c,i)=>{
   let l=c.map(([x,y])=>new Vector2(...map(.55*x,.55*y)))
   if(ShapeUtils.isClockWise(l)===(i===0))l.reverse()
   return l
 })
 const triangles=ShapeUtils.triangulateShape(loops[0],loops.slice(1))
 let v=[],t=[],b=[],idx=0
 const norm=(p,q)=>unit([q.y-p.y,p.x-q.x,0])
 for(let pts of loops){
  let N=pts.length
  for(let j=0;j<N;j++,idx++){
    let p=pts[j],l=pts[(j+N-1)%N],r=pts[(j+1)%N]
    let h=unit(plus(norm(l,p),norm(p,r)))
    let q=[p.x,p.y,.009],k=[p.x,p.y,-.011]
    v.push([q,unit([.431*h[0],.431*h[1],1]),p.x,p.y],[k,[0,0,-1],p.x,p.y],[q,unit([h[0],h[1],.239]),p.x,.009],[k,h,p.x,-.011])
    let a=idx*4+2,c=a+4*(j==N-1?1-N:1)
    b.push(a,a+1,c,c,a+1,c+1)
  }
 }
 let small=[]
 for(let [i,j,k]of triangles){
    let a=i*4,g=j*4,u=k*4
    t.push(a,g,u,a+1,u+1,g+1)
    small.push(a,g,u)
 }
 let shift=(k)=>{if(!k)return;for(let i=0;i<t.length;i+=3)if(t[i]===0){[t[0],t[i]]=[t[i],t[0]];[t[1],t[i+1]]=[t[i+1],t[1]];[t[2],t[i+2]]=[t[i+2],t[2]];return}
    let h=t.indexOf(0),a=h-h%3
    if(h<0)return
    let A=t[a],B=t[a+1],C=t[a+2]
    t.splice(a,3);t.unshift(...(B===0?[B,C,A]:[C,A,B]))
 }
 shift(t[0])
 indexedSurface(dark,v,[...t,...b],small)
 let p=map(261,419)
 jewel(p[0],p[1],.098)
 const lines=(points,r,c=rib,n=12)=>overlay((u,v)=>map(u,v,.0119),c,points,r,n)
 // Thin raised feather barbs, neck, eye and tail lie over the lower
 // casting. The narrow relief casts a shadow across the screen.
 for(let j=0;j<5;j++){
  let a=j*9
  lines([[164+a*.36,259+a*.48],[136+a*.46,275+a*.46],[114+a*.58,307+a*.57],[91+a*.89,335+a*.48]],t=>.0017+.0036*sin(PI*t))
 }
 lines([[194,271],[181,210],[147,196],[117,224],[111,241]],.0053)
 lines([[106,351],[73,403],[75,454],[92,494]],t=>.0036+.005*sin(PI*t))
 lines([[124,335],[96,402],[121,453],[144,456]],t=>.0022+.0058*sin(PI*t),rib)
 lines([[101,283],[143,260],[171,258],[200,278]],.0034)
 sphere(glint,...map(143,209,.017),.0047,6,4)
 lines([[16,15],[162,15]],.0047)
 lines([[166,18],[187,84],[223,124],[270,145],[314,148]],.0056)
 lines([[314,149],[336,226],[385,279],[441,308],[504,316]],.0053)
 lines([[9,584],[505,584]],.0039)
 lines([[9,611],[505,611]],.0039)
 bud(...map(74,11),.83)
 if(wide){
  let mid=start-f*.038
  box(dark,start-f*.074,.98,0,.018,.644,.026)
  box(dark,mid,.666,0,.064,.017,.026)
  box(dark,mid,1.291,0,.086,.017,.026)
  for(let k=0;k<8;k++){
     let S=.711+.075*k
     for(let i of [-1,1])overlay((u,v)=>[start-f*u,S+i*v,.002],rib,[[.01,.038],[.052,.029],[.067,.011],[.047,.003],[.032,.016],[.045,.022]],.0042,10,4)
  }
  for(let k=0;k<4;k++){
     let S=.689+.074*k
     for(let i of [-1,1])overlay((u,v)=>[-f*(.025+u),S+i*v,.021],rib,[[.01,.034],[.044,.027],[.051,.011],[.042,.003],[.031,.011]],.0034,9,5)
  }
 }
}
export function grille(x,w,z,wide=false){
 group(x,0,z,0,()=>{
  for(let f of [-1,1]){
    let X=f*(w-.034)
    if(wide)group(-f*.029,0,0,0,()=>wing(f,w-.029,true))
    else wing(f,w,false)
    cords(dark,X,.662,0,.024,.619,16,6,.067,.308)
    cyl(rib,X,.646,0,.029,.03,12)
    bud(X,1.276,0,1.398)
    for(let h of [.744,1.178]){
      box(dark,X-f*.032,h,0,.039,.04,.022)
      cyl(dark,X-f*.038,h-.048,0,.011,.096,7)
    }
  }
  // Raised centre strip with alternate nail heads.
  box(dark,0,.849,.007,.081,.396,.038)
  for(let f of [-1,1]){
    cords(rib,.031*f,.644,.026,.0057,.382,8,3,.127,.084)
    for(let j=0;j<7;j++)sphere(glint,.009*f,.684+.048*j+(f<0?.024:0),.027,.0049,7,5)
  }
  jewel(0,1.133,.093,.024)
  for(let f of [-1,1])overlay((u,v)=>[u*f,v,.032],rib,[[.044,1.045],[.082,1.07],[.107,1.139],[.129,1.145]],.0057)
  box(dark,0,1.245,.024,.012,.096,.016)
  box(rib,0,1.264,.024,.057,.012,.019)
  bud(0,1.288,.024,.25)
 })
}
