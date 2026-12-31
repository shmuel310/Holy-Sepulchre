import {cutRing,cutDome,PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {leadRoof} from './dome.mjs'
// Heights in this module are model estimates in metres. The modern crossing
// uses the round wall with four shallow salients in Harvey II. The leadwork,
// brackets and cross are read from the elevated photographs, especially
// Kyle Taylor (2009), Markus Bollen (1996) and Immanuel Giel (2018).
const gold='roofGold',face='crossFace',edge='crossEdge'
function crossbody(){
 // Outline in elevation of the splayed shaft, recessed decoration and
 // small openwork crosses. The outline follows Bollen’s face-on view.
 // Scale estimated from the independent oblique views of the lantern.
 const k=.008835,polyline=(pts,z,m,t)=>{
    const p=pts.map(([x,y])=>[(x-218)*k,(532-y)*k])
    // These slender extrusions are vertical, in a local XY plane.
    const F=(i,j)=>[...p[i],z+j*t*.5]
    let order=p.reduce((a,[x,y],i)=>a+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)
    if(order<0)p.reverse()
    // Only convex trapezoids or pointed hexagons are passed here.
    for(let i=2;i<p.length;i++){
       tri(m,F(0,1),F(i-1,1),F(i,1))
       tri(m,F(0,-1),F(i,-1),F(i-1,-1))
    }
    for(let i=0;i<p.length;i++){
       let j=(i+1)%p.length
       quad(edge,F(i,-1),F(j,-1),F(j,1),F(i,1))
    }
 }
 const slab=pts=>polyline(pts,0,gold,.222)
 slab([[192,504],[196,406],[241,406],[243,504]])
 slab([[196,429],[186,402],[198,381],[239,381],[251,402],[241,429]])
 slab([[196,389],[205,214],[231,214],[241,389]])
 slab([[205,218],[198,78],[238,78],[231,218]])
 for(let j of [-1,1])slab([[217,206],[218+142*j,199],[218+142*j,241],[217,234]])
 let fn=(u,v,s,j)=>[k*(u-218),k*(532-v),s*j]
 for(let j of [-1,1]){
    // Sunken bronze channels on both faces.
    let channel=(pts)=>polyline(pts,.127*j,'bronze',.029)
    channel([[208,361],[212,98],[218,91],[225,98],[228,361],[218,368]])
    channel([[91,212],[340,211],[347,220],[340,230],[91,228],[86,220]])
    rod('gilt',fn(218,403,.119,j),fn(218,403,.198,j),.198,24,.155,true)
    ellipsoid('roofGold',...fn(218,403,.191,j),.171,.172,.047,12,8)
    for(let i=-4;i<5;i++)for(let r of [1,0]){
       if(i===0&&r===0)continue
       let x=218+29*i*r,y=220+i*29*(1-r)
       let A=(du,dv)=>fn(x+du,y+dv,.154,j)
       rod('antique',A(-5,0),A(5,0),.017,6)
       rod(face,A(0,-7),A(0,7),.014,6)
       sphere('gilt',...A(0,0),.024,7,4)
    }
 }
 const point=(a,h,d,z=0)=>[k*(sin(a)*h+cos(a)*d),k*(312+cos(a)*h-sin(a)*d),z]
 for(let a of [-PI/2,0,PI/2]){
    // A ring and quatrefoil at the end of each arm.
    for(let j=0;j<20;j++){
       const loop=i=>point(a,166+20*cos(i*PI/10),20*sin(i*PI/10))
       rod(gold,loop(j),loop(j+1),.018,6)
    }
    rod(gold,point(a,138,0),point(a,185,0),.019,7)
    rod(gold,point(a,166,19),point(a,166,-19),.017,7)
    for(let i=0;i<4;i++){
       const u=i*PI/2+PI/4
       let F=s=>point(a,166+cos(u)*s,sin(u)*s)
       rod(edge,F(1),F(17),.007,5)
       sphere(gold,...F(11),.026,7,4)
    }
    for(let f of [-1,1]){
       let X=point(a,132,14*f),Y=point(a,152,32*f)
       rod(gold,X,Y,.045,8,.081,true)
       rod(face,point(a,144,27*f),point(a,155,36*f),.054,8,.043,true)
       sphere(gold,...point(a,152,32*f),.071,8,4)
    }
 }
 for(let [m,h,w,d,b] of [[gold,.077,.807,.811,.079],[face,.169,.562,.684,.104],[gold,.284,.496,.575,.126],[gold,-.079,1.425,.918,.284],[edge,.014,1.133,.888,.141]]){
   box(m,0,h,0,w,b,d)
 }
}
function lantern(y){
 // The gold ribs project above the convex metal cowl and terminate
 // at the first of the rectangular steps under the cross.
 group(0,y,0,0,()=>{
    profile('seam',0,0,0,[[0,1.716],[.074,1.69],[.169,1.684],[.205,1.839],[.269,1.777],[.364,1.231],[.425,1.165]],60)
    profile('pewter',0,0,0,[[.401,1.141],[.565,1.166],[.796,1.142],[.978,1.098],[1.177,1.021],[1.321,.897],[1.461,.738],[1.564,.573],[1.659,.317],[1.704,.021]],48)
    ring(0,0,0,0,24,i=>{
      let p=[[0,.409,1.158],[0,.58,1.187],[0,.828,1.155],[0,1.076,1.103],[0,1.298,.971],[0,1.497,.736],[0,1.619,.502],[0,1.668,.304]]
      coil(i%3===0?gold:'roofedge',p,i%3===0?.026:.017,5)
      rod('roofedge',[0,.384,1.154],[0,.26,1.831],.019,5)
    })
    group(0,1.686,0,PI/2,crossbody)
 })
}

function stoneArcade(base,r,at,height,top){
 // Eight glazed lights in the main circular core. The dressed opening
 // passes through the wall. Both faces of the glass are recessed.
 const dr=5.457,spring=at+height,a=Math.PI/8
 ring(0,0,0,0,8,i=>{
   let low=base-.13,W=1.566,w=W/2,q=.126
   const flat=Math.sqrt(r*r-w*w)
   // thick reveal through limestone, outside tangent to inner window
   archWall('aspen',0,low,(flat+dr)*.5,W+.041,top-low,flat-dr,w,spring-low,q,22,'BT')
   block('drumStone',-w-.034,w+.034,low,at,dr,flat,'B')
   // curved spandrel above the window
   grid('drumStone',24,3,(s,t)=>{
     let [u,v]=arc(w,q,1-s),X=u,F=Math.sqrt(r*r-u*u),Y=mix(spring+v,top,t)
     return [[X,Y,F],unit([X,0,F]),X+.49*i,Y]
   })
   // short radial soffit behind the upper curve
   for(let f of [-1,1]){
     // Dressed courses with a gradual change in radius. The jamb and
     // sill meet the upper curve on both sides.
     let t0=Math.asin(w/r),t1=a
     cutRing(0,low,0,top-low,dr,r,9,f>0?t0:-t1,t1-t0)
     let N=12
     for(let j=0;j<N;j++){
        let y0=mix(low,top,j/N),y1=mix(low,top,(j+1)/N)
        let n=j%2?3:2
        for(let u=0;u<n;u++){
          let D=(t1-t0)/n
          let a0=t0+D*u,a1=a0+D
          tint(rand(.935,1.051),()=>grid(pick(['drumFace','drumFace','drumStone','drumFace','drumStone']),4,2,(s,t)=>{
             let A=f*mix(a0,a1,s),R=r-.006*(1-Math.min(1,t*5,(1-t)*5))
             return [[sin(A)*R,mix(y0,y1,t),cos(A)*R],[sin(A),0,cos(A)],s*r*D+y1*3,t*(y1-y0)+a0*13]
          },f<0))
        }
     }
     box('field',w*f,at-.193,flat-.415,.138,.453,.792)
   }
   // Lower curved sill.
   grid('drumStone',8,3,(s,t)=>{
      let x=W*(s-.5),y=mix(low,at,t)
      return [[x,y,sqrt(r*r-x*x)],unit([x,0,r]),x,y]
   })
   const G=6.003
   windowArch(0,at,G,W,.001+height+archRise(w,q),{m:null,glass:'outsideGlass',q,nx:0,n:24})
   for(let j=-2;j<=2;j++){
      let x=j*W/5
      let len=height+sqrt(max(0,(w*(1+q))**2-(abs(x)+q*w)**2))
      box('rail',x,at+.5*len,G+.036,.018,len,.036)
   }
   for(let h of [.102,.842,1.543,2.223])box('rail',0,at+h,G+.069,W,.024,.039)
   box('field',0,at-.06,r-.091,1.674,.132,.42)
   archBand('field',0,spring,flat+.021,w,.127,.083,q,20)
   // Parapet stones, with a dark projecting keystone and radiating joints.
   for(let j=0;j<11;j++){
     const pt=(t,b)=>{let [x,y]=arc(w+b,q,t);return [x,y+spring,flat+.066]}
     let l=(j+.019)/11,h=(j+.981)/11
     let reach=rand(.211,.278)
     tint(rand(.936,1.056),()=>quad('lime',pt(l,.014),pt(l,reach),pt(h,reach),pt(h,.014)))
   }
   box('tufa',0,spring+archRise(w,q)+.137,flat+.089,.196,.297,.121)
 },a)
 // Projecting flat returns occur on the four sides between the lights.
 ring(0,0,0,r,4,()=>{
   box('drumStone',0,(base+top)*.5,-.081,2.675,top-base,.64,'KBT')
   for(let e of [-1,1]){
     box('field',e*1.272,(base+top)*.5,.205,.113,top-base,.124)
   }
   box('lime',0,base+.103,.118,2.741,.329,.585)
   // Dark downpipe at the return; clips at the bed joints.
   let x=1.395
   cyl('lead',x,base+.219,.127,.072,top-base-.224,11)
   rod('rail',[x,base+.273,.127],[x,base+.105,.31],.082,10)
   for(let h of [1.044,2.174,3.685,4.338])cyl('rail',x,base+h,.127,.085,.061,12,'')
   tube('lead',x,top-.405,.127,.079,.187,.296,10)
   box('lime',0,top-.037,.216,2.923,.193,.626)
   box('seam',0,top+.076,.191,2.954,.063,.678)
 })
}
function modillions(r,Y){
 // Roll mouldings over a row of 72 corbels and small dentils.
 let ring0=r+.031
 profile('drumStone',0,Y-.722,0,[[0,r-.043],[.199,r+.027],[.254,r+.061],[.401,r+.083],[.45,r+.174],[.495,r+.201],[.511,r+.275],[.572,r+.295],[.591,r+.218],[.629,r+.216],[.688,r+.318],[.731,r+.317]],88)
 ring(0,Y-.589,0,r+.093,72,(i,a)=>{
    let d=abs(sin(2*a))<.43?.152:0
    box('lime',0,.23,d,.208,.241,.283)
    box('tufa',0,.346,d,.238,.089,.357)
    box('drumFace',0,.07,d-.041,.161,.144,.186)
    rod('buff',[-.093,.132,d+.048],[.093,.132,d+.048],.091,7,.091,true)
    for(let f of [-1,1])box('ash',.152*f,.254,d-.032,.076,.146,.173)
 })
 profile('roofedge',0,Y,0,[[-.036,r+.324],[.021,r+.324],[.085,r+.128],[.122,r-.435]],88)
 disk('seam',0,Y+.041,0,r+.204,88,true,r-.763)
}
export function crossingRoof({base=21.265,sill=22.164,spring=24.596,crown=26.811,inside=5.298,innerRise=6.276,innerY=26.493}={}){
 const R=6.29,y=crown+.139
 stoneArcade(base,R,sill,spring-sill,crown-.167)
 modillions(R,crown)
 // Change the lead envelope independently of the registered inner mosaic.
 const radius=5.825,rise=6.609
 cutDome(0,y,0,radius,rise,inside,innerY-y,innerRise,96)
 leadRoof(radius,y,rise,72,1.40)
 lantern(y+6.262)
}

