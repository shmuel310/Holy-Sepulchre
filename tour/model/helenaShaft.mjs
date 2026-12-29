import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,cutRecord} from './geom.mjs'
import {rows} from './helenaFrame.mjs'
const chalk='carving',old='shellstone',shade='oldcut'
// The reused capitals are different. On the east side a tight plait
// wraps the swelling lower bell. Each thread dips under the next one.
function plait(y,h,R){
 const n=43,angle=tau/n,m=1.962
 const p=(a,u,r)=>[(R+r)*sin(a),y+u*h,(R+r)*cos(a)]
 // A narrower stone cylinder is visible in the holes of the band.
 profile(shade,0,y,0,[[0,R-.032],[.222*h,R-.049],[.694*h,R-.041],[h,R-.016]],38)
 for(let f of [-1,1])for(let j=0;j<n;j++){
   const base=angle*(j+rand(-.031,.031))
   const size=rand(.905,1.085)
   tint(rand(.826,1.013),()=>{
     grid(chalk,4,18,(s,t)=>{
       const k=s*2-1
       const a=base+angle*(f*(t-.5)*m+.204*k)
       const b=PI*t
       // w is periodic over 1/(2m). An opposite phase produces the crossing.
       const u=cos(b*m*2+.239)
       const r=-.017+.033*sin(b*.849+.134)+size*(.013*f*u-.0084*k*k)
       const dir=unit([sin(a)+k*.728*cos(a),-.223-f*k*.736-.341*cos(b)+f*.309*sin(b*m*2+.239),cos(a)-k*.728*sin(a)])
       return [p(a,t,r),dir,a*R,t*h]
     })
   })
 }
 profile(chalk,0,y+h,0,[[-.019,R+.017],[.009,R+.031],[.024,R+.011],[.039,R-.017],[.056,R-.016]],38)
 grid(old,92,3,(s,t)=>{let x=s*tau,k=t*PI,r=R+.008+.013*sin(k)+.006*cos(x*37+k*.735)
  return [[sin(x)*r,y+h+.005+t*.029,r*cos(x)],unit([sin(x),-cos(k),cos(x)]),s*R*tau,t*.03]})
}
// Curving leaves carved in high relief. The edge parameter is measured
// circumferentially, with a second sine rib just beyond the spine.
function branches(y,h,r,a,n,phase,kind){
 const width=tau/n
 const round=q=>min(1.354,1/max(abs(cos(q)),abs(sin(q))))
 for(let j=0;j<n;j++){
   const root=width*j+phase,dh=h*rand(.956,1.038)
   let low=kind===0
   const core=(t,x)=>mix(r*.996,a*(low?1:round(x)),clamp(t)**1.741)
   const pt=(u,v)=>{
     const q=root+u*width
     return [q,core(v,q),dh*v]
   }
   const strip=(U,V,begin,end,sweep,surf,w,e,rot=1)=>{
     const pos=(s,t)=>{
       const k=2*s-1,mag=.82+.18*sin(t*PI)
       const u=U+V*t+sweep*sin(PI*t*.993)+k*w*mag
       const top=mix(begin,end,t)-pow(abs(k),1.61)*.061*t
       let [q,A,b]=pt(u,top)
       let radius=A+e*(.259+.716*sin(PI*top*.941)+.248*t)*(.62+.348*cos(k*PI*.793))
       radius+=h*(.008*cos(k*PI*2)+.014*max(0,cos(k*PI)))*sin(t*PI)
       return [radius*sin(q),y+b,radius*cos(q)]
     }
     grid(surf,4,6,(s,t)=>{
       let ds=minus(pos(s+.0011,t),pos(s-.0011,t)),dt=minus(pos(s,t+.0011),pos(s,t-.0011))
       return [pos(s,t),unit(crossP(ds,dt)),s*.122,t*dh]
     })
   }
   tint(rand(.846,1.021),()=>{
     strip(0,0,-.014,1.019,0,chalk,.083,.047)
     for(let f of [-1,1]){
       strip(f*.048,f*.358,.012,.528,-f*.078,chalk,.084,.039)
       strip(f*.068,f*.416,.237,.807,-f*.085,old,.067,.05)
       strip(f*.064,f*.346,.403,.922,-f*.045,chalk,.069,.059)
       strip(f*.217,f*.199,.447,.526,f*.096,chalk,.06,.032)
       if(!low){
         let [u,v,w]=pt(f*.34,.734)
         ellipsoid('carving',sin(u)*(v+.023),y+w,(v+.023)*cos(u),.052,.061,.052,7,5)
       }
     }
   })
 }
}
function bell(y,Y,v,e){
 const h=Y-y,w=e?.586:.608,a=e?.531:.505
 const level=e?.567:.3
 const skip=level*h
 group(0,y,0,0,()=>{
  profile(chalk,0,0,0,[[-.02,v*.902],[0,v*.932],[.038,v*1.038],[.078,v*1.12],[h*(e?.251:.231),a*.968],[h*(e?.306:.26),a]])
  if(e){
    plait(.296*h,.235*h,a)
  }else{
    profile(chalk,0,0,0,[[.226*h,a*.969],[.256*h,a+.004],[.289*h,a+.008],[.31*h,a-.012]],29)
    branches(.277*h,.221*h,a-.007,a+.021,12,.043,0)
  }
  // The bell broadens to the square abacus above. Its face is set
  // back behind the open carving, including the diagonals.
  const B=(e?.552:.27)*h,T=.872*h
  grid(shade,64,8,(s,t)=>{
    let b=s*tau,c=cos(b),u=sin(b)
    let r=mix(a-.041,(w-.019)*min(1.35,1/max(abs(c),abs(u))),t*t)
    return [[r*u,mix(B,T,t),r*c],unit([u,-.217-.39*t,c]),s*3.11,t*.671]
  })
  cutRecord(1,0,B,0,T-B,a,w,28,0)
  let rest=e?.289:.407
  let start=e?.552:.448
  branches(h*start,h*rest,a-.016,w-.022,e?12:16,0,1)
  if(!e)branches(.298*h,.179*h,a-.036,a-.007,10,.291,0)
  // Upper angle points and four shallow cavetto curves.
  for(let j=0;j<4;j++)group(0,0,0,j*PI*.5,()=>{
    const profile=[[.807,.903],[.817,.968],[.853,.986],[.858,1.048],[.885,1.054],[.915,1.003],[.949,.991],[.978,1.089],[1,1.09]]
    for(let i=1;i<profile.length;i++){
      let [p,l]=profile[i-1],[q,r]=profile[i]
      grid(i%4===0?old:chalk,9,1,(s,t)=>{
        let u=2*s-1,d=mix(l,r,t)*w,b=.084*(1-u*u)
        return [[u*d,mix(p,q,t)*h,d-b],unit([-.126*u,-(r-l)*w/(h*(q-p)),1]),d*u,t*.081]
      })
    }
    quad(old,[-.483,.813*h,.495],[.483,.813*h,.495],[.538,.813*h,.558],[-.538,.813*h,.558])
  })
  box(old,0,h*.889,0,1.042,h*.157,1.041,'TKLRF')
  box(chalk,0,h*.992,0,1.168,h*.015,1.168,'B')
 })
}
function rosso(x,y,z,r,n,H,m,b){
 group(x,y,z,0,()=>{
   const a=r*1.525+(b?.056:.006)
   // Low plinths have irregular wide joints and recut top edges.
   box('shellstone',0,.038,0,2*a+.025,.076,2*a+.031,'B')
   box('coquina',0,.211,0,2*a,.283,a*2.023)
   box('oldcut',0,.356,0,a*2.03,.039,a*2.04)
   box('shellstone',0,.398,0,a*2.12,.071,a*2.12)
   box('sienna',0,.437,0,a*2.037,.028,a*2.037)
   profile('coquina',0,0,0,[[.441,r*1.368],[.48,r*1.339],[.542,r*1.138],[.558,r*1.167],[.571,r*1.18],[.61,r*1.125],[.641,r*1.064],[.657,r*1.065]],24)
   let t=n-.682
   // Slight entasis. A different stone and a faint spiral across one shaft.
   grid(m,41,16,(s,u)=>{
      const a=s*tau,L=.655+u*(n-.655),size=r*(1-.042*u+.003*sin(PI*u))
      const q=sin(a),w=cos(a),k=b?u*2.168:.053*u
      return [[size*q,L,size*w],unit([q,.018,w]),2.329*s+.136*L,L+k+.043*sin(a*3.86)]
   })
   cutRecord(1,0,.653,0,n-.653,r,.958*r,34,0)
   profile(m,0,0,0,[[.608,r*1.026],[.655,r*1.038],[.671,r*1.012],[.727,r*1.003]],35)
   profile(m,0,n,0,[[-.046,r*.956],[-.014,r*.984],[.024,r*1.012],[.044,r*1.022]],36)
   if(b){
     grid('veinstone',229,3,(s,u)=>{
        const a=4.577*tau*s,L=.584+s*(n-.62)+.038*u+.013*sin(s*21)
        const v=(L-.655)/(n-.655),radius=r*(1-.042*v+.003*sin(v*PI))+.00413
        return [[radius*sin(a),L,radius*cos(a)],unit([sin(a),.018,cos(a)]),s*3.78,L]
     })
   }
   bell(n,H,r,n<2.6)
 })
}
export function helenaSupports(){
 withSeed(44556,()=>{
  const stones=['easternred','greenstone','luna','luna']
  let j=0
  for(let row of rows)for(let [x,z,r,n,h] of row){
     rosso(x,0,z,r,n,h,stones[j],j===1)
     j++
  }
 })
}
