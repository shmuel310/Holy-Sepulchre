import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,indexedSurface} from './geom.mjs'
import {greekWeb} from './greekSurface.mjs'
import {threshold} from './greek.mjs'
// Calvary, the western bay. Lower finial 6.69 m in our datum,
// outer blue cups at about 7.22, ring radius about .52 m. The
// hanging axis is a little to the north of the crown of the web.
const X=29.466,Z=14.047,F=6.689
const gold='golCast',bright='golLip',white='golSilver',dark='calBrass'
const facets='golCrystal',bowl='golCobalt',star='golStarlet',eb='deepgold'
const amber=[1,.751,.428],cool=[.919,.923,1.]
const at=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n))
const xy=(r,a,y)=>[r*sin(a),y,r*cos(a)]
export function sample(p,t){
  let u=clamp(t)*(p.length-1),i=min(p.length-2,floor(u)),v=u-i
  return p[i].map((a,q)=>{
    let b=p[i+1][q],c=p[min(i+2,p.length-1)][q],d=p[max(0,i-1)][q]
    return mix(a,b,v)+.5*v*(1-v)*((b-d-2*(b-a))*(1-v)-(c-a-2*(b-a))*v)
  })
}
// Single profile per casting. UVs follow the arc, including the
// outer edge and the underside, to keep the hammered finish continuous.
export function cast(m,pts,n=16,keep=false,mod=0,teeth=7){
  let v=[],f=[],low=[]
  let path=pts.map(([y,r],i)=>{
    let [a,b]=pts[max(0,i-1)],[c,d]=pts[min(i+1,pts.length-1)]
    let prev=hypot(r-b,y-a)||1,next=hypot(r-d,y-c)||1
    return unit([(y-a)/prev+(c-y)/next,(b-r)/prev+(r-d)/next,0])
  })
  let s=0
  for(let i=0;i<pts.length;i++){
    const [y,r]=pts[i]
    if(i)s+=hypot(r-pts[i-1][1],y-pts[i-1][0])
    const [a,b]=path[i]
    for(let j=0;j<=n;j++){
       const u=j/n,t=tau*u
       let amp=mod*min(1,i*.5,(pts.length-1-i)*.5),w=r*(1+amp*sin(teeth*t))
       let q=t-atan2(amp*teeth*cos(teeth*t),1+amp*sin(teeth*t))
       v.push([xy(w,t,y),xy(a,q,b),u*r*tau,s])
       const k=i*(n+1)+j,Q=k+n+1
       if(i+1<pts.length&&j<n)f.push(k,k+1,Q,k+1,Q+1,Q)
    }
  }
  if(keep){
    const p=min(5,pts.length-1),m=min(n,7)
    for(let a=0;a<p;a++)for(let j=0;j<m;j++){
       let i=(u,v)=>Math.round(u*(pts.length-1)/p)*(n+1)+Math.round(v*n/m)
       low.push(i(a,j),i(a,j+1),i(a+1,j),i(a,j+1),i(a+1,j+1),i(a+1,j))
    }
  }
  indexedSurface(m,v,f,low)
}
// A small scroll is drawn as a continuous tube in the local YZ plane.
// Share cross-sections, including the tips, for crisp close-up edges.
export function scroll(m,f,r,d=18,k=6,keep=false){
 let vertices=[],faces=[],small=[],l=0,last=f(0)
 for(let i=0;i<=d;i++){
   let t=i/d,p=f(t),w=typeof r==='function'?r(t):r
   let T=unit(minus(f(min(1,t+.002)),f(max(0,t-.002))))
   let X=unit(crossP(T,[1,0,0])),U=unit(crossP(T,X))
   l+=hypot(...minus(p,last));last=p
   for(let j=0;j<=k;j++){
     let a=tau*j/k,n=plus(mul(X,cos(a)),mul(U,sin(a)))
     vertices.push([plus(p,mul(n,w)),n,tau*w*j/k,l])
     let h=i*(k+1)+j,b=h+k+1
     if(j<k&&i<d)faces.push(h,h+1,b,h+1,b+1,b)
   }
 }
 if(keep){
   const D=ceil(d/3)
   for(let i=0;i<D;i++)for(let j=0;j<3;j++){
     let h=(a,b)=>Math.round(a*d/D)*(k+1)+Math.round(b*k/3)
     small.push(h(i,j),h(i,j+1),h(i+1,j),h(i,j+1),h(i+1,j+1),h(i+1,j))
   }
 }
 indexedSurface(m,vertices,faces,small)
}
function ornate(){
 cast(gold,[[0,.002],[.018,.012],[.022,.008],[.025,.02],[.034,.017],[.057,.029],[.069,.043],[.119,.049],[.133,.054],[.14,.048],[.15,.029],[.173,.031],[.204,.062],[.231,.071],[.239,.067],[.25,.082],[.259,.082],[.263,.049],[.297,.038],[.324,.073],[.362,.114],[.379,.146],[.395,.154],[.41,.162],[.427,.14],[.442,.077],[.471,.065],[.493,.028],[.527,.021]],36,true,.035,9)
 // Scalloped collars and boss under the lower vessel.
 for(let [y,r,n,K] of [[.067,.036,8,2],[.195,.062,14,1],[.381,.157,32,1],[.425,.168,28,1]]){
   const h=n<20?.044:.033
   grid(K===2?'golGold':bright,n*4,2,(u,v)=>{
      let s=sin(tau*u*n*.5),w=r-.007*(1-v)+.004*sin(PI*v)
      return [xy(w,tau*u,y-h*.31*(1-s*s)+v*h*.758),xy(1,tau*u,0),u,v]
   })
   ring(0,y+h*.754,0,r,n,()=>sphere(gold,0,0,.003,.006,5,4))
 }
 ring(0,.338,0,.102,8,()=>{
    const coords=[[0,.047,.045],[.021,.031,.031],[.021,-.001,-.004],[.014,-.021,-.022],[0,-.034,-.033],[-.014,-.021,-.022],[-.021,-.001,-.004],[-.021,.031,.031],[0,.047,.045]]
    coil(bright,coords,.004,6)
    rod(gold,[0,-.024,-.026],[0,.042,.035],.005,6)
    for(let s of [-1,1])rod(eb,[0,-.015,-.01],[.013*s,.015,.017],.0029,6)
 })
 // Baluster standard, shallow saucer, and the gold collar suspended
 // below the two chains.
 cast(gold,[[.484,.028],[.548,.034],[.595,.038],[.615,.043],[.625,.052],[.639,.05],[.652,.043],[.666,.056],[.68,.042],[.69,.057],[.699,.037],[.736,.032],[.745,.045],[.75,.037],[.766,.039],[.782,.029],[.801,.048],[.812,.043],[.826,.026],[.854,.021],[.865,.033],[.89,.037],[.902,.027],[.908,.041],[.934,.047],[.953,.031],[.986,.027],[1.025,.027],[1.058,.055],[1.073,.046],[1.104,.066],[1.15,.07],[1.167,.041],[1.204,.042],[1.212,.057],[1.273,.051],[1.304,.035],[1.335,.041],[1.404,.018],[1.43,.044],[1.483,.059],[1.513,.052],[1.527,.042],[1.551,.017],[1.667,.014],[1.696,.037],[1.745,.049],[1.828,.071],[1.85,.062],[1.886,.012]],26,true)
 for(let i of [.498,.646,.716,.896,1.048,1.18,1.233,1.324,1.472,1.832]){
    let r=i<1?.043:.058
    tube(bright,0,i,0,r+.006,r+.006,.009,16,'BT')
 }
 for(let k of [0,1])ring(0,k?1.632:.715,0,.019,6,()=>{
   scroll(bright,t=>[0,.248*(t-.462),.035+.084*sin(PI*t)*(.782+.198*sin(9*t))],.006,18,5)
   for(let i of [-1,1]){
     scroll(gold,t=>{
       let a=7.21*t,w=.034*(1-.7*t)
       return [0,.048*i+i*w*sin(a),.058-w*cos(a)]
     },.004,18,4)
   }
 })
 // Fine stem above the cup and suspension links.
 rod(gold,[0,1.78,0],[0,2.586,0],.007,7)
 for(let j=0;j<12;j++)group(0,1.852+.058*j,0,PI*.5*(j%2),()=>{
    scroll(gold,t=>[0,.037*sin(tau*t),.016*cos(tau*t)],.0037,12,4)
 })
 cast(eb,[[2.426,.01],[2.467,.041],[2.51,.052],[2.565,.145],[2.578,.153],[2.599,.137]],18)
}
function crystalCup(blue=true){
 cast(gold,[[-.131,.012],[-.12,.033],[-.109,.036],[-.105,.048],[-.096,.053],[-.09,.051],[-.085,.061],[-.074,.067],[-.067,.028],[-.056,.021]],20,false,.036,9)
 // Cut-glass bobeche under the blue laurel-patterned wick cup.
 cast(facets,[[-.074,.046],[-.069,.058],[-.044,.064],[-.043,.054],[-.052,.041]],24,false,.036,12)
 const m=blue?bowl:'rubyglass'
 cast(m,[[-.051,.026],[-.035,.033],[-.014,.037],[.006,.047],[.023,.057],[.043,.055],[.052,.049],[.055,.041],[.048,.039],[.015,.036],[-.022,.008]],20,true)
 for(let i=0;i<16;i++)group(0,0,0,tau*i/16,()=>{
    let x=.009
    let A=[0,-.068,.058],B=[-x,-.047,.064],C=[0,-.032,.069],D=[x,-.047,.064],E=[0,-.047,.071]
    tri(facets,A,E,B);tri(facets,B,E,C);tri(facets,C,E,D);tri(facets,D,E,A)
    if(i%2===0){
       let a=[0,.006,.0475],b=[-.005,.018,.055],c=[0,.029,.057],d=[.005,.018,.055],e=[0,.018,.0575]
       tri(star,a,e,b);tri(star,b,e,c);tri(star,c,e,d);tri(star,d,e,a)
    }else{
       quad('golSilver',[-.005,-.009,.042],[.005,-.009,.042],[.005,-.006,.043],[-.005,-.006,.043],.05)
       quad('golSilver',[-.0014,-.014,.04],[.0014,-.014,.04],[.0014,-.003,.045],[-.0014,-.003,.045],.05)
    }
 })
 for(let j=0;j<3;j++){
   let s=j*tau/3
   rod('golSilver',xy(.052,s,-.066),xy(.063,s,-.012),.0026,4)
 }
}
function arm(index,upper){
 const z=upper?.352:.532,H=upper?.809:.536
 const m=upper?.745:1,scale=upper?.805:1,Y=H-.12
 function coords(r,y,x=0){return [x,Y+scale*y,r*m+(z-m*.532)]}
 // Double branches and a recurved acanthus leaf.
 let p=[coords(.043,.036),coords(.147,.023),coords(.246,-.064),coords(.342,-.154),coords(.422,-.164),coords(.49,-.104),coords(.509,-.061),coords(.528,-.069),coords(.547,-.082)]
 const tbase=t=>{let [x,y,z]=sample(p,t);return [x,y,z]}
 scroll(gold,tbase,t=>.011-.004*t,26,7,true)
 for(let o of [-1,1]){
   const branch=t=>{
     const h=1-t
     return coords(.248*h*h*h+.96*h*h*t+1.6*h*t*t+.532*t*t*t,
       -.064*h*h*h-1.052*h*h*t-.174*h*t*t,o*(.017+.011*sin(t*PI)))
   }
   scroll(bright,branch,.0047,21,5)
 }
 const lip=(r,y,a,h=1)=>scroll(gold,t=>{
    let p=7.21*t,w=a*(1-.799*t)
    return coords(r+w*cos(p),y+h*w*sin(p))
 },.0056,17,6)
 lip(.5,-.087,.058)
 lip(.404,-.068,.043,-1)
 lip(.231,-.041,.039)
 scroll(gold,t=>coords(.532-.006*sin(11*t),-.075+.089*t),.008,8)
 sphere(gold,0,Y-.062*scale,z,.012,7,4)
 group(0,H,z,0,()=>crystalCup(true))
}
export function chandelier(){
 westRow()
 sideRows()
 eastRow()
 group(X,F,Z,0,()=>{
   ornate()
   ring(0,0,0,0,16,i=>arm(i,false),-1.664+.196)
   ring(0,0,0,0,8,i=>arm(i,true),-1.628+.393)
   lamp(0,.721,.18,.419,.846,[1,.838,.522])
   lamp(0,1.429,-.2,.394,.554,[.921,.804,.631])
 })
}

// Oil vessels, crossing bars and drops. Dimensions are taken from
// Fallaner's views of 25 Nov 2018. Other photographs show the same
// lamps at different heights, sometimes with different glasses.
const ruby='wineGlass', milky='golOpal',flame='lampOil', argent='golSheen'
function chain(m,a,b,r=.0026,jewels=false){
 let len=hypot(...minus(b,a)),n=max(1,Math.round(len/.033))
 // The highlight alternates between the open and edge-on links.
 // Use a triangulated braid for the long lengths seen from below.
 let tangent=unit(minus(b,a)),X=unit(crossP(tangent,abs(tangent[2])>.9?[1,0,0]:[0,0,1])),Z=unit(crossP(X,tangent))
 const v=[],f=[],sm=[]
 const steps=jewels?n*2:2
 for(let i=0;i<=steps;i++){
    let c=interp(a,b,i/steps),s=i%2
    for(let j=0;j<4;j++){
       let a=j*PI*.5+.707*(i%4>=2),d=plus(mul(X,sin(a)),mul(Z,cos(a)))
       let w=jewels?(s?(j%2?1.812:.681):.713):1.107
       v.push([plus(c,mul(d,r*w)),d,j*.006,len*i/steps])
       if(i<steps){let l=i*4+j,h=i*4+(j+1)%4;f.push(l,h,l+4,h,h+4,l+4)}
    }
 }
 if(r>=.003)sm.push(0,1,steps*4,1,steps*4+1,steps*4,2,3,steps*4+2,3,steps*4+3,steps*4+2)
 indexedSurface(m,v,f,sm)
}
function hangingCup(m,tall,burning,blue=false){
 const r=tall?.045:.033,H=tall?.071:.051,h=tall?.071:.061
 let w=tall?18:12
 cast(m,[[h-.012,.78*r],[h+.01,.875*r],[h+.75*H,1.08*r],[h+.896*H,1.084*r],[h+H,r],[h+H,.89*r],[h+.353*H,.747*r]],w,true,.012,6)
 if(tall||m===milky){
   for(let i=0;i<10;i++){
      let p=tau*(i+.5)/10,y=h+H*(i%2?.651:.43),sz=tall?.007:.0059
      let c=(a,d)=>xy(r*(i%2?1.066:.986)+.383*d,p+a,y+d)
      let e=blue?star:ruby
      quad(e,c(0,-sz),c(sz/r,0),c(0,sz),c(-sz/r,0))
      if(blue){
         quad(star,xy(r*1.085,p-.15,h+.778*H),xy(r*1.085,p+.15,h+.778*H),xy(r*1.09,p+.15,h+.82*H),xy(r*1.09,p-.15,h+.82*H))
      }
   }
 }
 disk(burning?flame:'latDark',0,h+H*.47,0,.838*r,10)
 if(burning){
    ellipsoid('flame',0,h+.68*H,0,.0059,.018,.0061,6,4)
    halo(-r*.673,h+H*.672,-r*.531,.123,[1,.158,.036],.533)
    lamp(-r*.591,h+H*.71,0,.063,.16,[1,.12,.018])
 }
}
function votive(x,y,z,top,large=false,m=ruby,burning=false,hue=0){
 const H=top-y,n=large?21:12
 group(x,y,z,hue,()=>{
   if(large){
     cast(white,[[-.171,.001],[-.162,.012],[-.153,.009],[-.14,.02],[-.122,.024],[-.117,.019],[-.101,.036],[-.095,.04],[-.087,.027],[-.076,.033],[-.062,.07],[-.047,.077],[-.042,.063],[-.03,.095],[-.014,.11],[-.007,.108],[.006,.132],[.018,.136],[.025,.126],[.029,.097],[.045,.073],[.057,.063],[.062,.077],[.065,.045]],n,true,.048,7)
     cast('latAg',[[-.103,.033],[-.094,.046],[-.091,.047],[-.086,.032]],n)
     cast('latAg',[[-.004,.12],[.001,.137],[.007,.14],[.011,.112]],n)
     for(let i=0;i<12;i++){
       let a=i*PI/6
       let tip=xy(.125,a,-.011),root=xy(.043,a,-.076)
       let p=xy(.098,a,-.055),b=xy(.084,a-.144,-.052),c=xy(.084,a+.144,-.052)
       tri(argent,root,p,b);tri(white,root,c,p)
       tri(white,b,p,tip);tri(argent,p,c,tip)
       let q=xy(.113,a+.262,-.024)
       ellipsoid(argent,...q,.0103,.0136,.0103,5,3)
     }
   }else{
     cast(white,[[-.102,.001],[-.097,.012],[-.091,.008],[-.082,.019],[-.072,.021],[-.064,.017],[-.056,.033],[-.039,.039],[-.028,.034],[-.02,.052],[.006,.062],[.024,.052],[.035,.034],[.043,.027],[.051,.044],[.059,.039]],n,true,.054,4)
     cast(argent,[[-.024,.045],[-.009,.063],[.008,.062],[.018,.04]],n,false,.09,5)
     // Cross pendent beneath the knop.
     let l=-.128
     rod(white,[0,-.094,0],[0,l-.025,0],.004,4)
     rod(white,[-.016,l+.002,0],[.016,l+.002,0],.0038,4)
   }
   hangingCup(m,large,burning,m===bowl)
   const R=large?.158:.068,w=large?.033:.015,G=large?.048:.025
   ring(0,0,0,0,3,(i,a)=>{
     scroll(large?white:argent,t=>{
        let u=6.87*t+.032,w0=w*(1-.747*t)
        return [0,(large?.012:.009)+w0*sin(u),R-w0*cos(u)]
     },large?.007:.0039,large?16:8,large?5:3)
     chain(large?white:argent,[0,G-.012,R-.003],[0,H-.064,large?.043:.019],large?.0038:.00257,large)
   },.193)
   const r=large?.048:.024
   cast(white,[[H-.077,r],[H-.069,r*1.12],[H-.064,r],[H-.051,r*.59],[H-.048,.008]],large?12:8)
   if(large){
     rod(gold,[0,H-.061,0],[0,H+.01,0],.0064,5)
     ellipsoid(gold,0,H-.012,0,.038,.044,.039,8,6)
   }
   else rod(white,[0,H-.053,0],[0,H+.004,0],.0035,4)
 })
}
function suspension(x,z,y,top){
 chain(eb,[x,y-.014,z],[x,top+.019,z],.0043)
 const f=[[0,.009],[.011,.028],[.039,.035],[.063,.021],[.071,.012]]
 group(x,y,z,0,()=>cast(gold,f,12))
 group(x,top,z,0,()=>cast(dark,[[-.089,.006],[-.062,.021],[-.05,.017],[-.011,.034],[.023,.051]],11))
}
function westRow(){
 for(let [x,z,y,h,m] of [[27.856,13.982,7.034,8.983,bowl],[29.964,12.622,7.142,9.096,bowl],[30.078,15.417,7.14,9.092,bowl],[30.926,14.169,6.934,9.073,ruby]]){
    let k=y+.73
    suspension(x,z,k,h)
    votive(x,y,z,k,true,m,m===ruby,x+z)
 }
 // The edge of the gilt wave projects slightly in front of the arch.
 // The little hooks have their own points of suspension. They are
 // separate from the rod for the curtain, on the far side of the bay.
 for(let j=0;j<13;j++){
   let s=(j-6)/6,x=31.716+.041*s,z=14.203+s*1.415
   let y=7.222-.347*abs(s)**1.579+.023*s*s+.009*sin(j*4.67)
   let u=.5+Math.asin((z-14.181)/2.096)/PI
   let a=threshold(u,32.069,-.074),h=y+.529-.069*abs(s)
   votive(x,y,z,h,false,ruby,false,1.373*j)
   rod(dark,[x,h-.009,z],a,.0056,5)
   sphere(gold,x,h-.006,z,.011,6,4)
   rod(gold,[a[0],a[1]-.018,a[2]],[a[0],a[1]+.081,a[2]],.0077,6)
   sphere(gold,...a,.014,6,4)
 }
 const x=32.438
 votive(x,7.071,14.176,7.744,true,'golRosy',true,1.44)
 suspension(x,14.176,7.744,8.394)
 // Second arc of silver cups, on the underside of the painted rib.
 const Z=[12.485,12.712,12.92,13.169,13.415,13.673,13.933,14.179,14.433,14.731,14.96,15.222,15.514,15.759,15.98]
 for(let j=0;j<Z.length;j++){
    let z=Z[j],s=abs(z-14.187)/1.864
    let y=7.284-.397*s**1.59+.014*cos(4.8*j)
    const [x,H]=threshold(.5+Math.asin((z-14.181)/2.103)/PI,33.05)
    let k=y+min(H-y-.016,.735-.367*s)
    votive(x,y,z,k,false,j===0||j===14?bowl:ruby,false,2.212*j)
    chain(white,[x,k-.02,z],[x,H+.054,z],.0028)
    ellipsoid(dark,x,k+.046,z,.027,.042,.027,8,5)
 }
 const xi=33.183,level=z=>6.862-.009*(z-14.182)
 rod('golGold',[xi,level(12.008),12.008],[xi,level(16.443),16.443],.0108,9)
 for(let z of [12.264,16.166]){
    let h=threshold(.5+Math.asin((z-14.181)/2.108)/PI,33.053)[1]
    chain(gold,[xi,level(z),z],[33.049,h+.021,z],.004,true)
    sphere(bright,xi,level(z),z,.023,7,5)
 }
}


function sideRows(){
 // Two additional parades of blue cups. The entry arch on the west
 // is narrower and lower than the gallery arch on the north.
 for(let i of [0,1]){
   const rad=i?1.94:1.375,q=i?.104:.251,sill=i?6.453:6.653
   const W=i?1.399:1.061
   for(let j=0;j<13;j++){
      let f=(j-6)/6,d=W*f,r=rad*(1+q),h=sill+sqrt(r*r-(abs(d)+q*rad)**2)-.042
      let x=i?29.485+d:26.894,z=i?11.911:13.983+d
      const y=(i?7.46:7.418)-abs(f)**1.433*(i?.545:.518)
      const t=min(h-.062,y+.579-.084*abs(f))
      votive(x,y,z,t,false,bowl,false,.41+j*1.257)
      rod(white,[x,t-.011,z],[x,h+.073,z],.003,4)
      ellipsoid(white,x,h,z,.011,.018,.011,6,4)
   }
 }
 // A larger vessel seen between the arch and the pulpit.
 votive(29.459,6.885,11.639,7.565,true,bowl,false,.907)
 suspension(29.459,11.639,7.56,8.585)
}


// The second chandelier is a different design. Shorter, open
// branches of foliage support cylindrical cups in pierced metal.
function wickArm(idx,upper){
 const h=upper?.487:.392,r=upper?.297:.413,s=upper?.724:1
 const stem=[[0,.175,.072],[0,.184,.117],[0,.13,.161],[0,.083,.253],[0,.081,.317],[0,.123,.381],[0,.182,.408],[0,.217,.414]]
 const p=(radius,y,x=0)=>[x,h-.178+(y-.217)*s,r+(radius-.414)*s]
 scroll(gold,t=>{
   let [x,y,z]=sample(stem,t)
   return p(z,y,x)
 },t=>.0105-.003*sin(t*PI),21,6,true)
 const flower=(z,y,r,side,u,delta=0)=>{
   scroll(bright,t=>{
      let a=side*7.624*t+u,w=r*(1-.78*t)
      return p(z+w*cos(a),y+w*sin(a),delta)
   },.0042,19,5)
 }
 flower(.253,.169,.072,-1,4.659)
 flower(.189,.118,.064,1,2.038,-.005)
 flower(.35,.21,.051,1,1.895)
 flower(.307,.268,.041,-1,4.575,.01)
 flower(.221,.299,.036,1,3.046)
 const q=[[.112,.15],[.171,.173],[.249,.248],[.286,.28],[.353,.252],[.358,.154],[.316,.092]]
 scroll(bright,t=>p(...sample(q,t)),.0057,21,5)
 let path=[[.204,.169],[.156,.228],[.162,.294],[.212,.333],[.273,.284],[.329,.259],[.385,.262],[.405,.223]]
 scroll(gold,t=>p(...sample(path,t),.002),.004,16,5)
 for(let i=0;i<9;i++){
    let a=i/8,f=sin(PI*a)
    let q=p(...sample(path,a))
    let P=p(...sample(path,a+.052),.004)
    let B=plus(q,[.014,.022*f,-.002]),A=plus(q,[.007,.034*f,-.018])
    tri(bright,q,B,P);tri(gold,A,B,q)
 }
 group(0,h-.175,r,.319*idx,()=>{
   cast(gold,[[0,.008],[.012,.019],[.019,.011],[.026,.033],[.033,.034],[.039,.015],[.057,.011],[.068,.021],[.078,.032],[.083,.029],[.089,.041],[.111,.044],[.131,.043]],15,true,.063,5)
   cast(ruby,[[.111,.033],[.136,.044],[.196,.044],[.207,.038],[.207,.033],[.132,.032]],16,true)
   for(let y of [.122,.142]){
     ring(0,y,0,.0443,8,(i,a)=>{
       let r=.0088,p=(u,v)=>[u,v,.0024]
       let m=idx%4===1?bright:eb
       if(i%2)quad(m,p(0,-r),p(r,0),p(0,r),p(-r,0))
       else quad(bright,p(-r,-.002),p(r,-.002),p(r,.002),p(-r,.002))
     },.022+y*3.406)
   }
   cast(bright,[[.141,.044],[.144,.047],[.148,.044]],16)
   disk('rood',0,.189,0,.033,10)
 })
}
function goldStandard(){
 cast(gold,[[0,.001],[.012,.012],[.034,.013],[.048,.009],[.051,.024],[.079,.03],[.091,.023],[.107,.029],[.133,.034],[.137,.077],[.154,.084],[.165,.067],[.188,.116],[.201,.108],[.223,.087],[.246,.052],[.263,.044],[.294,.024],[.327,.021],[.339,.043],[.351,.047],[.377,.027],[.393,.018],[.44,.027],[.481,.024],[.587,.021],[.656,.012],[.681,.03],[.692,.022],[.707,.009],[.781,.016],[.82,.024],[.839,.019],[.853,.035],[.883,.014]],27,true,.066,9)
 for(let h of [.136,.192,.349,.681,.854])cyl(bright,0,h,0,h<.21?.095:h<.411?.054:.036,.008,18,'')
 ring(0,0,0,0,6,()=>{
   scroll(gold,t=>[0,.194-.094*t,.103-.068*t+.008*sin(6*t)],.0076,8,6)
   scroll(bright,t=>[0,.228+.206*t,.039+.064*sin(PI*t)],.0059,13,5)
   scroll(gold,t=>[0,.51+.249*t,.012+.063*sin(PI*t)],.008,14,6)
   scroll(bright,t=>[0,.627+.054*cos(8*t)*(1-.786*t),.055+.055*sin(8*t)*(1-.786*t)],.0048,16,5)
 })
 ring(0,0,0,0,10,i=>wickArm(i,false),-.103)
 ring(0,0,0,0,5,i=>wickArm(i,true),.211)
 const H=1.274
 chain(eb,[0,.846,0],[0,H,0],.0052,true)
 ring(0,.827,0,0,4,()=>chain(gold,[0,.017,0],[0,.202,.447],.0041,true))
 for(let y of [.286,.675,1.009])lamp(0,y,.126,y<.3?.225:.134,.391,[1,.713,.359])
}
// A small silver drop on three dark chains. All three meet a cap
// below the gilded gourd and the bar that crosses the vault.
function drop(x,y,z,m=white,glass=ruby,k=1,upper=true){
 group(x,y,z,z*2.11,()=>{
   const M=h=>h*k
   const prof=(c,p,n,q=0)=>cast(c,p.map(([y,r])=>[M(y),M(r)]),n,true,q,5)
   prof(m,[[-.121,.002],[-.102,.014],[-.093,.007],[-.08,.016],[-.075,.012],[-.06,.031],[-.051,.028],[-.043,.046],[-.022,.037],[-.012,.051],[.003,.055],[.018,.049],[.027,.032],[.039,.04]],10,.037)
   prof(glass,[[.03,.031],[.044,.036],[.092,.041],[.107,.04],[.11,.034],[.082,.031]],10)
   prof(argent,[[-.014,.044],[-.009,.056],[.004,.056],[.009,.051]],10)
   disk('rood',0,M(.1),0,M(.034),8)
   let top=upper?.431:.349,r=M(.058)
   ring(0,0,0,0,3,()=>{
      tri(argent,[0,.033,r],[.008,0,r-.01],[-.009,0,r-.01])
      rod(m,[0,.021,r-.002],[0,top,.013],.00187,3)
   })
   cast(gold,[[top-.008,.019],[top+.006,.021],[top+.016,.008]],7)
   chain(eb,[0,top+.01,0],[0,upper?8.098-y:.506,0],.0023)
 })
}
function eastRow(){
 const s=14.258
 group(34.132,6.962,s,0,goldStandard)
 suspension(34.132,s,8.215,9.052)
 for(let x of [34.132,35.049]){
    let h=x<35?7.991:8.099
    rod(gold,[x,h,x<35?12.568:12.317],[x,h,15.966],.0077,6)
    if(x<35){
       rod(gold,[x-.449,h,s],[x+.45,h,s],.0065,5)
       for(let t of [-1,1])chain(gold,[x+t*.447,h,s],[x,8.288,s],.0032,true)
    }
    let w=x<35?.006:.004
    for(let z of [12.682,14.274,15.839])chain(eb,[x,h-.005,z],[x,9.126,z],w)
 }
 for(let [x,y,z] of [[34.312,7.079,13.114],[34.085,7.151,15.227]]){
    votive(x,y,z,7.831,true,ruby,true,1.846)
    chain(dark,[x,7.81,z],[34.129,7.998,z],.0049,true)
    for(let j of [-1,1]){
       let X=x+.035,Z=z+j*.262,Y=y+.062+.072*j
       votive(X,Y,Z,7.653,false,milky,false,Z)
       chain(dark,[X,7.629,Z],[34.134,7.991,Z],.003)
    }
 }
 // The lowest band is just above a visitor's head. The gap in the
 // middle is visible between the cups on either side of the cross.
 for(let i=-14;i<=14;i++){
   let z=s+i*.136*(i>0?.978:1),x=35.051+.009*sin(7.917*i)
   if(abs(i)<2)continue
   let y=6.94+.00136*i+.0053*sin(1.461*i)
   drop(x,y,z,i%4?white:argent,ruby,.877+.052*cos(i))
   if(i%2===0){
     let b=7.714+.034*cos(i)
     group(x,b,z,0,()=>{
       cast('golGold',[[-.057,.004],[-.041,.027],[-.016,.041],[.014,.042],[.036,.028],[.053,.004]],15,false,.118,5)
       cast(bright,[[-.034,.032],[-.023,.04],[.027,.041],[.039,.029]],12,false,.134,4)
     })
   }
 }
}

