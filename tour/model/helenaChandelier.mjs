import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {york,medal} from './helenaRail.mjs'
import {leafScroll} from './ornament.mjs'
// The suspended fixture seen in the recent photographs. A tripod of
// raised sockets grows from each of eight long outward-curling arms.
// Independent observations from the nave and the south aisle help
// relate the branching arms to the pair of wide turned central bands.
const gold='baroque',edge='castgold',deep='deepgold',light='gilt'
const band='brass',silver='chased',iron='bronze',black='blackiron'
const cx=-.236,cz=-.034
// Smooth path through a sequence of ribs. The outgoing tangent in one
// span is the incoming tangent in the next, including the width profile.
function curve(m,pts,w,n=6,count=0){
   let l=pts.length-1
   function at(t){
      let k=floor(t*l)
      k=clamp(k,0,l-1)
      const [a,b,c,d]=[pts[max(k-1,0)],pts[k],pts[k+1],pts[min(l,k+2)]]
      const u=t*l-k,v=1-u,A=-.5*v*v*u,D=-.5*u*u*v,B=v*v*(3-2*v)+.5*u*u*v,C=1-A-B-D
      return [0,1,2,3].map(j=>A*(a[j]??1)+B*(b[j]??1)+C*(c[j]??1)+D*(d[j]??1))
   }
   let X
   grid(m,n,count||l*3,(s,t,i)=>{
     const p=at(t),T=unit(minus(at(t+.0008),at(t-.0008)))
     if(!X)X=unit(crossP(abs(T[0])<.8?[1,0,0]:UP,T))
     const Z=unit(crossP(X,T))
     if(!i)X=crossP(T,Z)
     const N=plus(mul(X,sin(s*tau)),mul(Z,cos(s*tau)))
     return [plus(p,mul(N,w*p[3])),N,w*tau*s,t*.306]
   })
}
function socket(x,y,z,R,part){
 group(x,y,z,0,()=>{
    const pts=[[-3,.217],[-2.562,.272],[-2.361,.579],[-2.14,.811],[-1.879,1.032],[-1.716,.981],[-1.498,.526],[-1.323,.402],[-1.161,.36],[-1.121,.504],[-1.022,.419],[-.668,.414]]
    profile(part?edge:gold,0,0,0,pts.map(([v,r])=>[R*v,r*R]),10)
    for(let f of [-1,1])ring(0,-1.967*R,0,.769*R,4,()=>{
       ellipsoid(edge,0,.006,.061*R,.233*R,.361*R,.259*R,5,3)
    },f*PI/8)
    profile('crystal',0,0,0,[[-1.176*R,.266*R],[-1.03*R,.816*R],[-.937*R,.883*R],[-.741*R,.756*R],[-.663*R,.312*R]],9)
    tube(black,0,-R*.692,0,R*.346,R*.316,.346*R,8,'')
    // Unlit white candles. The reflective shades catch the skylight.
    profile('milkglass',0,0,0,[[-.38*R,.367*R],[-.032*R,.393*R],[.315*R,.304*R],[.79*R,.044*R]],8)
 })
}
function central(){
 let ringShape=[
   [2.656,.008],[2.692,.033],[2.738,.019],[2.755,.061],[2.773,.063],[2.8,.019],
   [2.821,.046],[2.847,.042],[2.875,.112],[2.911,.131],[2.934,.113],[3.021,.156],
   [3.041,.135],[3.062,.194],[3.087,.217],[3.111,.216],[3.128,.147],[3.169,.144],
   [3.182,.191],[3.193,.214],[3.226,.211],[3.269,.245],[3.291,.245],[3.298,.26],
   [3.328,.268],[3.347,.242],[3.388,.151],[3.446,.158],[3.473,.181],[3.495,.201],
   [3.506,.204],[3.528,.149],[3.573,.073],[3.608,.061],[3.671,.056],[3.704,.076],
   [3.733,.073],[3.747,.039],[3.968,.041],[3.981,.064],[4.029,.048],[4.188,.052],
   [4.241,.093],[4.257,.069],[4.279,.119],[4.308,.143],[4.336,.116],[4.351,.116],[4.416,.075],[4.453,.11],
   [4.497,.113],[4.523,.174],[4.59,.193],[4.614,.153],[4.638,.077],[4.695,.057],[4.758,.124],[4.81,.14],
   [4.892,.09],[4.966,.043],[4.979,.021]]
 profile(gold,0,0,0,ringShape.map(([y,r],i)=>[y,r,i%6===3?deep:i%3?gold:light]),25)
 // Raised shell, cabochons and grooved cuffs.
 for(let [y,r,w,n] of [[2.928,.127,.057,9],[3.041,.169,.081,11],[3.183,.183,.026,12],[3.307,.258,.021,19],[3.497,.192,.029,16],[4.304,.136,.031,12],[4.568,.189,.037,14],[4.83,.123,.062,12]]){
    ring(0,y,0,r,n,()=>{
       ellipsoid((y>4.4?edge:light),0,.01,0,w*.748,w*1.071,w*.591,6,4)
       if(w>.04){
         for(let f of [-1,1])leafScroll(deep,0,-w*.69,.03,w*1.584,w*.691,f*.496,.14)
         sphere(gold,0,w*.135,w*.61,w*.278,6,4)
       }
    })
 }
 for(let h of [3.277,3.322])ring(0,h,0,.254,35,()=>sphere(edge,0,0,0,.012,5,3))
 // Under the large basin hang eight reversed scrolls.
 ring(0,3.04,0,.112,8,()=>{
    curve(edge,[[0,-.11,-.016,.25],[0,-.128,.074,.741],[0,-.08,.098,1],[0,-.047,.07],[0,.053,.126],[0,.088,.031]],.014,5,11)
 })
 ring(0,4.336,0,.063,4,()=>{
    curve(gold,[[0,.248,.036],[0,.119,.082,1.48],[0,-.069,.096],[0,-.178,.221],[0,-.144,.261],[0,-.107,.217,.16]],.017,6,11)
    sphere(edge,0,-.229,.154,.028,6,4)
 },.219)
}
function branch(){
 // A round shaft, two wing arms and a hanging open scroll.
 curve(gold,[[0,3.198,.137,1.25],[0,3.259,.243,1.47],[0,3.197,.348,1.042],[0,3.128,.439,1],[0,3.158,.557,1.019],[0,3.249,.693,1.17],[0,3.273,.786,1.67],[0,3.213,.932,1.23],[0,3.174,1.046,.861],[0,3.21,1.176,.912],[0,3.3,1.225,.724],[0,3.374,1.225,.749]],.0221,7,31)
 curve(deep,[[0,3.206,.285,.412],[0,3.261,.33],[0,3.321,.301],[0,3.358,.367,1.508],[0,3.311,.414],[0,3.281,.402,.157]],.0112,5,12)
 curve(gold,[[0,3.178,.287],[0,3.055,.323],[0,3.016,.452],[0,3.041,.492],[0,3.083,.468,.36]],.0137,5,9)
 curve(edge,[[0,3.24,.702],[0,3.269,.62],[0,3.372,.544,.813],[0,3.419,.469,.703],[0,3.366,.407,.439]],.012,5,9)
 for(let f of [-1,1]){
    let w=.238*f
    curve(gold,[[0,3.245,.724,1.049],[.286*w,3.239,.858,1.26],[.724*w,3.188,.913,.93],[w,3.215,.96,.813],[w,3.273,1.017,.931],[w,3.361,1.017,.82]],.0187,6,14)
    curve(edge,[[.454*w,3.207,.851],[.745*w,3.131,.862],[w,3.129,.93],[.872*w,3.19,.973,.479]],.012,5,8)
    socket(w,3.534,1.017,.0571,true)
 }
 // S-shaped strap descending beneath the branch.
 curve(band,[[0,3.251,.745,.69],[0,3.182,.905,1],[0,3.129,1.057],[0,3.088,1.065],[0,3.049,1.006,.877],[0,3.088,.961,.366]],.013,5,11)
 socket(0,3.534,1.227,.063,false)
 for(let z of [.328,.74])ellipsoid(edge,0,3.238,z,.036,.031,.045,7,4)
 for(let f of [-1,1])leafScroll(light,.038*f,3.157,.732,.129,.036,f*-.332,.141)
}
function upper(){
 curve(gold,[[0,3.452,.121,1.095],[0,3.523,.259,1.383],[0,3.583,.382],[0,3.547,.549,1.231],[0,3.532,.664],[0,3.565,.732],[0,3.642,.739]],.022,7,20)
 curve(edge,[[0,3.571,.356],[0,3.764,.411],[0,3.891,.382,1.437],[0,4.057,.286],[0,4.126,.143],[0,4.323,.109]],.023,6,16)
 curve(deep,[[0,3.679,.257,.47],[0,3.699,.337],[0,3.809,.324],[0,3.88,.209],[0,3.818,.151],[0,3.755,.171],[0,3.743,.219,.57]],.015,5,14)
 curve(band,[[0,3.554,.464],[0,3.411,.533,1.03],[0,3.412,.597],[0,3.505,.611,.54]],.016,6,10)
 for(let y of [3.647,3.81,3.941])sphere(gold,0,y,y>3.926?.354:.41,.035,7,4)
 socket(0,3.83,.739,.061,false)
}
function pendant(){
 group(cx,0,cz,.08464,()=>{
    central()
    ring(0,0,0,0,8,branch)
    ring(0,0,0,0,6,upper,.57)
    // Plaited chain follows the underside of the dome.
    let base=4.955,H=13.013-base
    for(let j=0;j<3;j++)grid('silver',5,141,(s,t)=>{
       let a=s*tau,b=t*H*16+j*tau/3
       return [[.012*sin(b)+.008*sin(a),base+t*H,.012*cos(b)+.008*cos(a)],unit([sin(a),.088*cos(b-a),cos(a)]),s*.1,H*t]
    })
 })
}
export function helenaChandelier(){
 withSeed(5051,()=>{pendant();pendants()})
}

// Suspended votive vessels and pierced egg-shaped separators. Position
// their lower cups first and allow the chains to take up the difference
// in height along each of the four main arches.
export function vessel(x,y,z,r,top,style=0){
 const tall=style===2,lampglass=style===0?'rubyglass':tall?'milkglass':'crystal'
 group(x,y,z,0,()=>{
    let n=tall?11:9
    const m=style?gold:band
    let k=tall?1.667:1
    profile(m,0,0,0,[[-2.641,.021],[-2.099,.169],[-1.718,.291],[-1.545,.593],[-1.212,.498],[-.79,.969],[-.36,1.048],[-.217,1.08],[-.129,.931]].map(([t,s],i)=>[r*(k*t-.129),r*s,i%2?m:edge]),n)
    let R=r*(tall?.651:.911)
    tube(lampglass,0,-r*.425,0,R*.706,R,1.068*k*r,n,'T')
    cyl(m,0,r*(1.065*k-.447),0,R+.005,r*.106,n,'BT')
    if(tall){
      for(let j=0;j<4;j++){
        const a=tau/4*j
        group(0,-r*1.671,0,a,()=>{
           curve(edge,[[0,-r,.48*r],[0,-.065*r,1.039*r],[0,.37*r,1.191*r],[0,.576*r,.876*r],[0,.142*r,.758*r]],.006,4,6)
        })
      }
    }
    const h=top-y
    const d=(tall?.61:.548)
    const u=h-d
    const disk='polished'
    ring(0,-.471*r,0,.977*r,3,(_,a)=>{
       sphere(edge,0,.017,0,.0131,6,4)
       rod(disk,[0,.014,0],[0,h-.157,-.977*r],.0037,4)
    })
    tube(m,0,h-.254,0,.016,.029,.047,7,'T')
    cyl(iron,0,h-.222,0,.005,.223,6,'')
    ellipsoid('enamel',0,h-.105,0,.038,.057,.038,8,5)
    ring(0,h-.108,0,.037,4,()=>{
       ellipsoid('lapis',0,0,0,.009,.013,.0033,5,3)
    },.14)
    ellipsoid('bronze',0,h-.031,0,.015,.018,.015,6,4)
 })
}
function festoon(points,m=iron){
  for(let i=1;i<points.length;i++){
    let p=points[i-1],q=points[i]
    let d=hypot(...minus(p,q)),n=ceil(d/.057)
    const path=t=>{
      let A=interp(p,q,t)
      A[1]-=.066*t*(1-t)*d
      return A
    }
    for(let k=1;k<=n;k++){
       let a=path((k-1)/n),b=path(k/n)
       rod(k%2?m:'bronze',a,b,k%2?.006:.005,4)
       if(k%2===0)sphere(silver,...a,.008,5,3)
    }
  }
}
function curtain(kind){
 let e=kind===0,W=kind===2
 // The span to the west is higher than that at the front of the altar.
 let scale=e?.911:W?1.051:.972
 let lifts=e?0:W?.687:.381
 const bands=[[-2.511,3.798],[-2.125,3.407],[-1.794,3.23],[-1.317,3.242],[-1.024,3.511],[-.739,3.832],[-.498,4.235],[-.32,4.691],[0,4.733],[.32,4.692],[.537,4.27],[.765,3.823],[1.07,3.47],[1.428,3.199],[1.832,3.211],[2.149,3.388],[2.493,3.813]]
 const curve=bands.map(([x,y],i)=>[x*scale,y+lifts*(i===0||i===bands.length-1?.13:1),.012*cos(.86*i)])
 const h=4.754+lifts
 festoon(curve)
 for(let j=0;j<curve.length;j++){
   let [x,y,z]=curve[j]
   if([0,16,7,9,1,15].includes(j))continue
   let kind=!e||j===8?1:0
   if(W&&[3,4,12,13].includes(j))kind=1
   if(kind===1&&[3,13].includes(j)&&!e)continue
   let Y=y-[.77,.933,.823,.838,.887][j%5]
   vessel(x,Y,z,.085+(kind?.007:0),y,kind)
 }
 for(let j of [0,16]){
    let [x,y,z]=curve[j]
    rod(iron,[x,y,z],[x*1.023,4.357,z+.23],.007)
 }
 for(let f of [-1,1]){
   rod(iron,[f*.321,h-.055,.013],[f*.329,6.83,0],.008,5)
   if(!e&&kind!==2){
     vessel(f*1.258,2.351,0,.096,4.383,2)
     rod(iron,[1.258*f,4.336,0],[1.258*f,6.43,-.099],.006,4)
   }
 }
 if(e){
   for(let f of [-1,1]){
     let x=2.199*f
     vessel(x,2.4,-.022,.093,3.811,2)
     lamp(x,2.496,.008,.358,.242,[1,.742,.513],.393)
     rod(iron,[x,3.724,-.023],[2.265*f,5.309,-.08],.006,5)
   }
 }
}
function pendants(){
 group(2.984,0,.001,-PI*.5,()=>curtain(0))
 group(.007,0,-2.874,0,()=>curtain(1))
 group(-2.903,0,.043,PI*.5,()=>curtain(2))
 group(-.066,0,2.846,PI,()=>curtain(3))
 // Higher hooks outside the square carry their own short arcs.
 for(let f of [-1,1])for(let s of [-1,1]){
   let x=4.969*s,z=4.885*f
   let u=[x-s*1.326,3.743,z-f*1.671],v=[x+s*.864,3.987,z+f*1.146]
   let p=[x-.023,5.137,z-.036]
   festoon([u,p,v])
   rod(iron,p,[p[0],7.242,p[2]],.006)
   for(let i of [-1,0,1]){
     let P=interp(p,i<0?u:v,.391*abs(i))
     vessel(P[0],P[1]-.997,P[2],.103,P[1],1)
   }
   let d=[x-.791*s,3.427,z-.969*f]
   rod('bronzeshade',[d[0],d[1],d[2]],[d[0],7.186,d[2]],.006,4)
   vessel(...d,.089,5.062,2)
   halo(...d,.321,[1,.84,.563],.437)
 }
}

