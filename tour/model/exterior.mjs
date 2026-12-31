import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {portals} from './portals.mjs'
import {frontGroups,pitted,trim,recorded} from './parvis.mjs'
// Relative to the parvis pavement. Heights, depth setbacks and offsets
// estimated from the registered entrance photographs, Deror Avi's IMG 8011,
// Gerd Eichmann's view over the roofs and the 2012 aerial by Ilan Arad.
// The four sections of the tower are not quite concentric.
import {withSeed} from './geom.mjs'
import {match,tuft} from './parvis.mjs'
const sill=21.966,spring=24.393,underside=28.029,eave=28.218,peak=30.119
const Cx=6.742,Cz=26.912,rx=5.183,rz=4.912
function tiledCap(){
 // Tangent slope with sixteen broken courses, a low lip at each row
 // and interlocking rounded rolls. The hip tiles overlap the seams.
 group(Cx,0,Cz,0,()=>{
  for(let k=0;k<4;k++)group(0,0,0,k*PI/2,()=>{
   let across=k%2?rz:rx,run=k%2?rx:rz,dy=peak-eave,K=16
   let cover=across/22.43
   for(let j=0;j<K;j++){
     let q=j/K,r=min(1,(j+1.082)/K)
     let left=-(1-q)*across,right=-left
     let N=ceil(right/cover)
     for(let i=-N;i<=N;i++){
       let off=i*cover
       if(abs(off)-cover/2>=right)continue
       // Constrain each run to the hip and keep the azimuth of the
       // individually curved tiles parallel across the whole slope.
       const surf=(s,t)=>{
         let u=mix(q,r,t),end=(1-u)*across
         let x=clamp(off+(s-.5)*cover,-end,end)
         let a=(x-off)/cover*tau
         let ridge=pow((cos(a)+1)*.5,2),relief=.024*ridge
         let h=eave+dy*u+.035*(1-t)+relief
         return [[x,h,run*(1-u)],unit([sin(a)*(1+cos(a))*.164,1,(dy-.434)/run]),x+1.173*j,u*run]
       }
       tint(rand(.861,1.079),()=>{
         grid('twrRed',5,1,surf)
         grid('tilecrest',5,1,(s,t)=>{
           const [p,n,u,v]=surf(s,0)
           return [[p[0],p[1]-(1-t)*.026,p[2]],[0,0,1],u,v+.024*t]
         })
       })
     }
   }
   for(let j=0;j<17;j++){
     const P=t=>[across*(1-t),eave+dy*t+.037,run*(1-t)]
     tint(rand(.913,1.087),()=>rod('twrRed',P(j/17),P((j+1.067)/17),.095,10,.074,true))
   }
   box('wood',0,eave-.058,run-.037,across*2+.013,.147,.129,'KT')
   for(let i=-11;i<=11;i++){
     let x=i*across/11.66
     box('walnut',x,eave-.133,run-.419,.081,.104,.708)
   }
  })
  box('wood',0,underside+.11,0,2*rx-.079,.198,2*rz-.09)
  profile('roofedge',0,peak-.041,0,[[0,.306],[.101,.25],[.183,.231],[.272,.087],[.327,.061]],18)
  sphere('brass',0,peak+.468,0,.137,16,9)
  group(0,peak+.522,0,PI*.5,()=>cruciform('brass',0,0,0,1.011,.632,.032,true))
 })
}
function towerFlag(){
 // The parvis flagstaff and a small cross stand off-centre on the south hip.
 group(9.023,28.531,30.921,-.272,()=>{
  cyl('lead',0,-.302,0,.028,5.824,8)
  cyl('seam',0,0,0,.089,.185,9)
  profile('roofedge',0,.032,0,[[0,.209],[.073,.148],[.121,.078]],10)
  cruciform('brass',0,5.156,0,.654,.39,.024)
  let flag=(s,t,o=0)=>[s*2.173-.021*sin(PI*t)+.043*sin(3.865*s+1.49*t),3.087+1.42*t-.228*s+.156*sin(4.29*s+1.89*t)*s,
  (.258*sin(9.413*s+.914*t)+.047*sin(18.21*s+3.06*t))*s-.037*t+o]
  const U=[0,.328,.538,1],V=[0,.369,.632,1]
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    grid((i===1||j===1)?'flagred':'flagwhite',18,10,(u,v)=>{
      let s=mix(U[i],U[i+1],u),t=mix(V[j],V[j+1],v),p=flag(s,t)
      let n=unit(crossP(minus(flag(s+.001,t),p),minus(flag(s,t+.001),p)))
      return [p,n,s,t]
    })
  }
  // Rope, cleats and hems.
  for(let t of [.014,.986]){
    let prev=flag(0,t)
    for(let k=1;k<=38;k++){
       let next=flag(k/38,t)
       rod('flagwhite',prev,next,.006,5);prev=next
    }
    rod('rail',[.01,flag(0,t)[1],0],[.081,flag(0,t)[1],-.036],.017,6)
  }
  rod('cordBrown',[.068,.241,.0],[.064,4.866,0],.0068,5)
  // The Greek letters are worked into a single device in Djampa’s
  // close photograph. Follow the folds of the cloth on both faces.
  for(let f of [-1,1]){
    const A=(s,t)=>flag(s,t,f*.009)
    for(let k=0;k<32;k++){
      let F=a=>A(.433+.054*cos(a),.504+.083*sin(a))
      rod('roofGold',F(k*tau/32),F((k+1)*tau/32),.0123,5)
    }
    for(let j of [0,1]){
      const y=j?.652:.354
      const u=j?.053:.026
      rod('roofGold',A(.433-u,y),A(.433+u,y),.012,5)
      for(let k of [-1,1])rod('roofGold',A(.433+k*u,y),A(.433+k*u*1.113,y-(j?.033:-.019)),.01,5)
    }
    coil('roofGold',[A(.433,.354),A(.434,.408),A(.427,.521),A(.438,.654)],.0147,6)
  }
 })
}
function quatre(x,y,z){
 // Four intersecting lobes cut into a deeply moulded surround.
 const lobe=(s,r)=>{
   let a=s*tau,ang=(s*4+.5)%1,theta=PI*.5*(ang-.5)
   let d=.414,rho=d*cos(theta)+sqrt(r*r-(d*sin(theta))**2)
   return [sin(a)*rho,cos(a)*rho]
 }
 let cuts=[[.311,.03],[.325,.19],[.359,.212],[.37,.174],[.407,.264],[.444,.261],[.465,.187],[.498,.207],[.514,.23],[.541,.211],[.61,.063]]
 grid('night',72,3,(s,t)=>{
   let [X,Y]=lobe(s,.39)
   return [[x+X*t,y+Y*t,z+.026],[0,0,1],s,t]
 })
 for(let i=1;i<cuts.length;i++){
  let [a,b]=cuts[i-1],[c,d]=cuts[i]
  let shape=(s,t)=>{
    let [X,Y]=lobe(s,mix(a,c,t))
    return [x+X,y+Y,z+mix(b,d,t)]
  }
  grid(i===1?'grout':i===4?'field':'dressing',72,2,(s,t)=>{
   let p=shape(s,t),u=minus(shape(s+.0001,t),p),v=minus(shape(s,t+.0001),p)
   return [p,unit(crossP(u,v)),s*4.019,t*.097]
  })
 }
 for(let j=0;j<4;j++){
   let a=PI*.5*j+.25*PI
   rod('grout',[x+sin(a)*.443,y+cos(a)*.443,z+.056],[x+sin(a)*.824,y+cos(a)*.824,z+.133],.021,5)
 }
}
// Surface sampling uses only the appropriate face of the tower. Sloping
// blocks keep their own edges, end joints and outward surface normals.
function ashlar(a,b,l,h,z,photo='twr',row=.421,size=.748,gain=1){
 // Continuous bed joints share their vertices in depth. Taper the
 // face of each stone into the bed to avoid sub-pixel slits.
 const rows=max(1,roundCount((h-l)/row))
 let y0=l
 for(let j=0;j<rows;j++){
    let y1=j===rows-1?h:mix(l,h,(j+rand(.902,1.096))/rows)
    let x0=a
    while(x0<b-.0001){
       let x1=x0+rand(.689,1.253)*size*(x0===a&&j%2?.639:1)
       if(x1>b-.361*size)x1=b
       const dz=photo?rand(.003,.011):rand(.009,.022),dur=.032
       const T=(i,d)=>i===0?0:i===3?1:i===1?min(.294,dur/d):1-min(.294,dur/d)
       let f=photo?.31:.61
       tint(gain*(photo?rand(.951,1.051):rand(.851,1.093)),()=>grid(photo||'twrAsh',3,3,(s,t,u,v)=>{
          let i=T(u,x1-x0),k=T(v,y1-y0),edge=u===0||u===3||v===0||v===3
          let p=[mix(x0,x1,i),mix(y0,y1,k),z+(edge?0:dz)]
          let N=unit([(u===0?-1:u===3?1:0)*f,(v===0?-1:v===3?1:0)*f,1])
          return [p,N,...(photo?match(photo,p):[p[0],p[1]])]
       },false,true))
       x0=x1
    }
    y0=y1
 }
}
function slabFace(A,B,C,D,pic=null,reflectance=1){
 const n=unit(crossP(minus(B,A),minus(D,A)))
 if(!pic)return tint(reflectance,()=>quad('twrAsh',A,B,C,D,.514))
 let l=max(hypot(...minus(B,A)),hypot(...minus(C,D)))
 let h=max(hypot(...minus(A,D)),hypot(...minus(B,C)))
 tint(reflectance,()=>grid(pic,max(1,ceil(l/.409)),max(1,ceil(h/.416)),(s,t)=>{
   let p=interp(interp(A,B,s),interp(D,C,s),t)
   return [p,n,...match(pic,p)]
 },false,true))
}
function relieving(x,s,y,z,r,q,stone,intrados,n=18){
 // Deep voussoirs in the perimeter of the arch, with a darker inner order.
 for(let i=0;i<n;i++){
    let a=(i+.003)/n,b=(i+.997)/n
    let reach=rand(.968,1.051)
    tint(rand(.894,1.102),()=>archBand(i===n/2?'twrAsh':'dressing',x,s,z-intrados*.48,r,stone*reach,intrados,q,3,a,b,'K'))
 }
 for(let f of [-1,1]){
    let h=s-y
    let N=max(1,roundCount(h/.493))
    for(let j=0;j<N;j++){
       let m=mix(y,s,(j+.5)/N)
       tint(rand(.878,1.104),()=>box('twrAsh',x+f*(r+.497*stone),m,z-intrados*.495,stone*.985,h/N-.012,intrados,'K'))
    }
 }
}
const roundCount=n=>floor(n+.5)
function southArc(){
 // Inner plane, wall of the large arch, two orders over the opening and
 // the recessed grating. Thickness is visible from either oblique view.
 group(6.612,0,31.267,0,()=>{
    let Q=.301,r=2.556,s=16.288
    block('rough',-3.453,3.422,-.06,19.992,-1.861,-1.028,'BT')
    ashlar(-3.342,3.335,11.266,19.998,-.849,null,.436,.708)
    block('ash',-3.521,3.53,-.06,11.43,-1.016,-.079,'BT')
    archWall('twrAsh',0,11.162,-.219,7.12,8.86,.451,r+.079,s-11.162,Q,36,'BTK')
    relieving(0,s,11.237,.059,r,Q,.377,.54,18)
    relieving(0,s-.147,11.237,-.433,r-.155,Q,.227,.453,18)
    archWall('ash',0,11.451,-.65,5.754,8.58,.425,r-.119,s-11.585,Q,34,'BTK')
    for(let j of [-1,0,1]){
       const x=-.163+1.08*j,y=17.896-(j?.536:0),w=j?.323:.399,h=j?.591:.768
       box('grout',x,y,-.823,w+.091,h+.11,.088)
       panel('night',x,y,-.771,w,h)
       for(let f of [-1,1])box('pitch',x+f*w*.474,y,-.747,.042,h,.131)
       box('ash',x,y-h*.52,-.743,w+.117,.072,.13)
    }
    let x=-.141
    // The lower opening follows the apex of a shallow two-centred arch.
    windowArch(x,11.91,-.768,3.714,4.035,{nx:0,q:.214,m:null,glass:'night'})
    relieving(x,13.751,11.884,-.725,1.831,.214,.263,.113)
    for(let i=-12;i<=12;i++){
       let t=i/12,h=1.839+1.831*sqrt((1.214)**2-(.214+abs(t))**2)
       box('twrBand',x+t*1.828,11.916+h*.5,-.635,i%6===0?.035:.019,h,.025,'K')
    }
    for(let h of [12.163,13.821,14.147])box('rail',x,h,-.63,h>14?3.536:3.717,.041,.034)
    box('ash',x,11.9,-.591,4.011,.165,.265)
    block('rough',-2.831,2.622,10.854,11.927,-1.233,-.43,'B')
    for(let f of [-1,1]){
      let a=f===1?2.628:-4.92,b=f===1?3.114:-2.628
      block('rough',a,b,-.02,19.993,-1.844,-.07,'BT')
      ashlar(a,b,11.089,19.993,.005,'twr',.439,.693,1.041)
    }
 })
}
function eastArc(){
 group(11.558,0,26.986,PI/2,()=>{
    // Plane of the deeply set quatrefoil, behind the two buttresses.
    block('twrAsh',-3.146,3.377,-.043,20.027,-1.134,-.016,'BT')
    ashlar(-3.169,3.406,7.496,19.97,.033,'courtquatre',.416,.712,1.174)
    block('rough',-3.267,3.388,-.06,7.638,-1.426,.609,'BT')
    const s=15.382,r=2.843
    archWall('twrAsh',0,7.529,.156,6.49,12.44,.208,r+.062,s-7.529,.223,36,'KBT')
    relieving(0,s,7.54,.316,r,.224,.336,.242)
    quatre(-.031,17.619,.036)
    // Splayed stone apron below the lower grille
    const w=.917,y=9.231,h=2.197
    for(let f of [-1,1]){
     grid('night',12,5,(u,t)=>{
       let a=w*u*f,v=y+h-.358*u**1.32
       return [[a,mix(y,v,t),.112],[0,0,1],u,t]
     },f<0)
     for(let j=0;j<5;j++){
       let u=j*.2,a=w*u*f,b=w*(u+.2)*f
       const Y=t=>y+h-.358*t**1.32
       tint(rand(.79,1.112),()=>quad('ash',[a,Y(u),.139],[b,Y(u+.2),.139],[b*1.074,Y(u+.2)+.226,.123],[a*1.074,Y(u)+.226,.127]))
     }
     box('grout',f*(w+.046),y+.936,.112,.131,1.936,.193)
    }
    for(let j=-3;j<=3;j++){
     let u=j/4,H=h-.358*abs(u)**1.32
     box('rail',u*w,y+H*.5,.168,j===0?.072:.031,H,.082)
    }
    for(let j of [.123,1.281])box('lead',0,y+j,.16,w*2,.05,.091)
    slabFace([-1.024,8.847,.46],[1.024,8.847,.46],[1.024,9.091,.094],[-1.024,9.091,.094])
    box('twrAsh',0,8.736,.311,2.221,.229,.326)
    for(let i=0;i<9;i++)box('grout',.228*(i-4),8.692,.444,.121,.177,.081)
    for(let f of [-1,1]){
       const a=f===1?2.667:-2.732,b=f===1?4.33:-2.633
       block('rough',a,b,-.081,19.987,-.659,.501,'BT')
       if(f===1)ashlar(a,b,7.465,19.933,.603,'twr',.416,.732,.997)
       // Vertical iron pipe and masonry straps at the eastern return
       if(f===1){
         coil('lead',[[2.686,19.186,1.782],[2.682,18.913,.801],[2.767,18.936,.676],[2.761,8.264,.712],[2.717,7.863,1.433]],.058,8)
         for(let j=0;j<6;j++)box('rail',2.722,9.447+j*1.719,.712,.187,.04,.112)
       }
    }
 })
}
import {bay,belfrySupports,balcony} from './towerBells.mjs'
function lowerTower(){
 // The west and north sides abut the convent and the Rotunda gallery.
 const w0=1.726,e0=12.872,s0=31.7,n0=21.957
 block('rough',w0+.124,10.953,-.073,19.995,n0+.131,29.875,'BT')
 block('twrAsh',w0,e0,7.782,19.994,n0,n0+.844,'BT')
 block('twrAsh',w0,3.615,-.091,19.997,n0,s0-.174,'BT')
 ashlar(w0-.034,4.048,11.649,19.983,s0-.061,'twr',.444,.674,1.037)
 block('twrAsh',w0-.03,4.002,11.614,19.999,s0-.248,s0-.083,'BTF')
 for(let [x,z,a,W] of [[w0,26.707,-PI/2,9.514],[6.776,n0,PI,10.62]])group(x,0,z,a,()=>{
    ashlar(-W/2,W/2,15.826,19.987,.043,null,.451,.762)
    if(a<0){
      // Narrow slots on the Patriarchate side. The high masonry
      // slopes towards a ledge below them. Two different lens lengths
      // from the same terrace put the slots about 2.7 metres apart.
      ashlar(-W/2,W/2,12.976,15.842,.043,null,.446,.729)
      for(let [h,H] of [[14.216,.536],[16.922,.577]]){
        box('twrInner',.359,h,.076,.203,H,.037,'K')
        box('dressing',.357,h-H*.5-.046,.087,.344,.091,.111,'K')
      }
      const ledge=(x,h,d)=>[x,h,d]
      for(let j=0;j<14;j++){
        let x=W*(j/14-.5),t=x+W/14-.008
        quad('dressing',ledge(x,19.942,.244),ledge(t,19.942,.244),ledge(t,20.198,-.121),ledge(x,20.198,-.121))
        box('ash',(x+t)*.5,19.871,.102,t-x,.162,.289)
      }
    }else for(let y of [16.877,18.119])box('pitch',-.647,y,.067,.274,.514,.113)
 })
 southArc()
 eastArc()
 // The broad foot projects into the open court. Top of the return
 // diminishes below the lowest tie.
 const levels=[[0,13.184,29.45,31.698],[8.635,13.181,29.451,31.707],[9.291,13.028,29.509,31.723],[13.217,13.024,29.521,31.71],[13.674,12.827,29.601,31.706],[19.119,12.818,29.676,31.667],[20.012,12.358,29.751,31.696]]
 for(let j=1;j<levels.length;j++){
   let [y0,x0,d0,t0]=levels[j-1],[y1,x1,d1,t1]=levels[j]
   block('rough',9.112,min(x0,x1)-.067,y0,y1,min(d1,d0)+.088,min(t0,t1)-.059,'BTF')
   const pic=j<2?null:'twr'
   slabFace([9.103,y0,t0],[x0,y0,t0],[x1,y1,t1],[9.103,y1,t1],pic,1.097)
   slabFace([x0,y0,t0],[x0,y0,d0],[x1,y1,d1],[x1,y1,t1],pic,1.127)
   slabFace([x0,y0,d0],[11.656,y0,d0],[11.656,y1,d1],[x1,y1,d1],null,.848)
 }
 for(let i=0;i<6;i++)box('dressing',12.506-(i%2)*.048,19.433,31.513-i*.278,.268,.294,.179)
}
export function bell(){
 withSeed(158714,()=>{
   lowerTower()
   upperTower()
   tiledCap()
   towerFlag()
   baptistery()
 })
}
export function exterior(){
 zone('facade',()=>{portals();frontGroups()})
 zone('tower',bell)
}
// In plan the side facing the observer runs left to right, the next face
// returns away from the observer. The lower blocks do not align directly
// below the jambs, hence the short strip of battered masonry over the tie.
const section=[
 {x:6.641,z:31.265,l:-5.127,r:5.732,lip:.402,L:4.618,R:4.774,wall:2.638,post:1.353,span:1.002},
 {x:11.29,z:26.998,l:-4.669,r:4.792,lip:1.083,L:4.305,R:4.354,wall:2.781,post:1.34,span:1.018},
 {x:6.805,z:22.579,l:-5.568,r:5.291,lip:.373,L:4.575,R:4.669,wall:2.542,post:1.365,span:.933},
 {x:2.135,z:26.969,l:-4.763,r:4.698,lip:.621,L:4.382,R:4.264,wall:2.421,post:1.311,span:.921}
]
function pier(i,side,D){
 const {l,r,lip,L,R,wall}=D
 const x0=side===1?r:l,x1=side===1?R:-L,a=side*wall,depth=lip
 const pic=i===1?'twr':null
 const step=i%2===1?.038:.016
 const courses=[
  [19.983,x0,depth],[24.493,x0,depth],
  [24.642,x0,depth],[25.428,mix(x0,x1,.415),mix(depth,step,.454)],
  [26.092,mix(x0,x1,.854),mix(depth,step,.873)],[26.394,x1,step],[27.139,x1,step],[27.285,x1,step-.047],[28.078,x1,step-.047]
 ]
 for(let j=1;j<courses.length;j++){
   const [y0,b0,d0]=courses[j-1],[y1,b1,d1]=courses[j]
   let lo=min(b0,b1),hi=max(b0,b1),p=side===1?a:hi,q=side===1?lo:a
   const k=min(d0,d1)-.1
   if(j===1){
      block('twrAsh',p,q,y0,y1,-1.077,d0-.119,'BTF')
      ashlar(p,q,y0,y1,d0,pic,.401,.661,i===1?1.191:1.053)
   }else {
      block('twrAsh',p,q,y0,y1,-1.123,k,'BTF')
      let p0=[a,y0,d0],p1=[a,y1,d1],q0=[b0,y0,d0],q1=[b1,y1,d1]
      if(side===1)slabFace(p0,q0,q1,p1,pic,1.061)
      else slabFace(q0,p0,p1,q1,pic,1.057)
   }
   // Deep cheek facing into the bay. The lower corner blocks are
   // substantially closer to the court than the shaft faces.
   const end=(y,d)=>[a,y,d]
   if(d0>.008||d1>.008){
    let m=min(-.103,min(d0,d1)-.091)
    const before=[a,y0,m],after=[a,y1,m],A=end(y0,d0),B=end(y1,d1)
    let mat=(side===1&&i===0||side<0&&i===1)?null:pic
    if(side===1)slabFace(before,A,B,after,mat,1.04)
    else slabFace(A,before,after,B,mat,1.068)
   }
 }
 // The lower springing moulding crosses only the forward blocks.
 let u=min(x0,a),v=max(x0,a)
 for(let [y,h,d] of [[24.417,.094,.101],[24.493,.093,.074],[24.551,.067,.13]]){
    box('dressing',(u+v)*.5,y,lip+.019,v-u+d*1.408,h,2*d,'K')
    box('twrAsh',a-side*.038,y,lip*.517,d+.063,h,lip+.114)
 }
 // A stone corbel at each end of the slots for the roof supports.
 const b=side*2.94
 box('grout',b,27.551,.027,.213,.278,.208)
 box('twrAsh',b,27.604,.162,.291,.117,.362)
 box('twrAsh',b,27.699,.127,.378,.112,.414)
}
function paired(i,D){
 const {wall,post,span}=D
 const isEast=i===1,r=span,q=isEast?.16:.229
 // Light passes through both orders of the opening. The space behind
 // the outer shafts contains the darker limestone order and belfry.
 for(let dir of [-1,1]){
   let u=dir*post,z=isEast?-.133:0
   const inner=isEast?.846:.852,facade=26.73
   group(u,0,0,0,()=>{
     let w=2*min(wall-post,post)
     archWall('twrAsh',0,sill,z-.224,w,facade-sill,.424,r,spring-sill,q,26,'BT')
     archWall('grout',0,sill,z-.76,w,facade-sill,.682,inner,spring-sill-.116,q,28,'BT')
     for(let f of [-1,1]){
       let outside=f===dir,range=outside?wall-post:post
       if(range>w*.5)box('twrAsh',f*(range+w*.5)*.5,(sill+facade)*.5,z-.556,range-w*.5+.007,facade-sill,1.08,'BT')
       if(range>w*.5||!isEast){
         let l=min(f*r,f*range),h=max(f*r,f*range)
         if(h-l>.06)ashlar(l,h,sill,spring-.021,z+.002,null,.414,.534)
       }
     }
     relieving(0,spring,sill+.027,z+.023,r-.014,q,isEast?.245:.306,.416,14)
     relieving(0,spring-.116,sill+.016,z-.377,inner-.008,q,.19,.31,14)
     mould('dressing',0,spring,z+.059,r+.286,q,.063,28)
     mould('ash',0,spring,z+.036,r+.368,q,.032,28)
     archBand('twrAsh',0,spring,z+.032,r+.297,.067,.166,q,32,0,1,'K')
     if(isEast){
       mould('lime',0,spring,z+.194,r+.076,q,.117,32,10)
       mould('twrAsh',0,spring,z+.128,r+.294,q,.041)
       archBand('ash',0,spring,z+.075,r+.074,.242,.216,q,28,0,1,'K')
       mould('twrAsh',0,spring,z+.066,r+.471,q,.034)
     }
     bay(i,dir,sill,z,inner)
   })
 }
 if(isEast){
   for(let x of [-2.394,-.201,.201,2.394]){
     column(x,sill+.023,.037,.135,spring-sill-.106,'wash','dressing',2,16)
     trim(x,spring-.051,.101,.45,.191,.435)
   }
   box('ash',0,sill+.059,.03,.936,.148,.561,'K')
   box('lime',0,spring+.061,.17,.983,.082,.529,'K')
 }else{
   trim(0,spring-.032,.119,1.059,.149,.288)
   for(let f of [-1,1])trim(f*wall,spring-.029,.051,.437,.138,.341)
 }
 belfrySupports(i)
 // Vent band, a battered course and exposed steel supports at the eaves.
 const P=(u,y,z)=>[u,y,z]
 for(let [y0,d,y1,v] of [[26.676,-.004,27.129,-.295],[27.129,-.29,27.426,-.276]]){
   slabFace(P(-wall,y0,d),P(wall,y0,d),P(wall,y1,v),P(-wall,y1,v),i<2?'twr':null,1.05)
 }
 block('ash',-wall,wall,26.704,27.427,-1.09,-.316,'BT')
 for(let j of [-1,0,1]){
    let x=j*2.388,w=j===0?1.471:1.011
    box('twrAsh',x,27.737,-.662,w,.63,.842)
    if(j===0){
     for(let f of [-1,1]){
       let v=f*.478
       rod('rust',[v,27.188,.049],[v,28.103,.298],.055,6)
       if(f===1)box('twrAsh',0,27.158,-.098,1.295,.311,.389)
     }
    }else for(let k=0;k<6;k++)box('rail',j*(.763+.164*k),27.733,-.394,.029,.639,.029)
 }
}
// Battered apron below the pair of arches. The old projected
// photograph grazed this slope and repeated the grille on the stone.
// Use three inclined and two vertical courses with recessed joints.
function batter(w,west){
 const stations=[[19.963,.862],[20.486,.853],[20.994,.845],[21.302,.617],[21.635,.373],[21.954,.115],[21.993,.11]]
 const width=west?.594:.847
 for(let j=1;j<stations.length;j++){
   let [l,z]=stations[j-1],[u,d]=stations[j]
   const rise=u-l,run=z-d,n=unit([0,run,rise]),U=[1,0,0],V=[0,n[2],-n[1]]
   const a=[-w,l,z],b=[w,l,z],c=[w,u,d],e=[-w,u,d]
   quad('grout',a,b,c,e,.491)
   let x=-w
   while(x<w-.001){
     let W=min(w-x,width*rand(.813,1.284)*(j%2&&x===-w?.628:1))
     if(w-x-W<.197)W=w-x
     const f=rand(.011,.021)
     tint(rand(.866,1.08),()=>grid(west&&j===3?'drumStone':'twrAsh',3,3,(s,t,h,k)=>{
       const a=[.003,.022,W-.022,W-.003][h]
       const b=[.004,.023,rise-.023,rise-.004][k]
       const ang=h===0?-.551:h===3?.551:0,g=k===0?-.561:k===3?.561:0
       const depth=ang||g?.002:f
       const p=plus([x+a,l+b,z+(d-z)*b/rise],mul(n,depth))
       return [p,unit(plus(n,plus(mul(U,ang),mul(V,g)))),p[0],p[1]-.24*p[2]]
     },false,true))
     x+=W
   }
 }
 // Short returns where the slope dies into each pier
 for(let f of [-1,1])for(let j=1;j<stations.length;j++){
   const [l,z]=stations[j-1],[u,d]=stations[j]
   const x=f*w
   const D=[[x,l,-.03],[x,l,z],[x,u,d],[x,u,-.03]]
   if(f>0)D.reverse()
   quad('twrAsh',...D)
 }
}
function upperTower(){
 balcony()
 block('twrAsh',1.851,11.267,19.933,sill,22.432,31.204,'B')
 block('rough',2.355,10.852,19.856,21.713,23.425,30.486,'BT')
 for(let i=0;i<4;i++){
   let D=section[i],{x,z,l,r,lip,wall}=D
   group(x,0,z,i*PI/2,()=>{
      for(let f of [-1,1])pier(i,f,D)
      block('ash',-wall,wall,19.939,sill,-.975,-.147,'B')
      if(i===1||i===3){
        withSeed(7623+i,()=>batter(wall,i===3))
      }else ashlar(-wall,wall,19.939,sill,.009,null,.414,.679)
      box('twrAsh',0,sill-.118,-.166,wall*2,.213,.433)
      paired(i,D)
      for(let y of [20.021,22.075,24.032]){
        // Slightly deeper over the court-facing buttress. Low tie crosses
        // the blind arch underneath the belfry, upper tie runs above it.
        const A=(x,z)=>[x,y,z+.046]
        const pts=[A(l-.031,lip),A(-wall-.025,lip),A(-wall+.095,lip-.047),A(-wall+.167,lip-.177),A(0,lip-.187),A(wall-.167,lip-.177),A(wall-.095,lip-.041),A(wall+.015,lip),A(r+.03,lip)]
        for(let j=1;j<pts.length;j++){
          let [u,h,v]=pts[j-1],[U,H,V]=pts[j]
          link(u,v,U,V,w=>box('twrBand',0,h,0,w+.012,.077,.031))
        }
      }
   })
 }
}

function walkway(){
 // Footbridge over the north side of the small open court. Narrow sill at
 // the grating, horizontal beams, occasional mesh panels and iron uprights.
 let west=.284,east=9.167,Y=13.015
 for(let z of [31.61,32.252,33.053]){
   let x=(east+west)*.5
   box('rust',x,Y-.18,z,east-west,.251,.095)
   for(let h of [Y-.303,Y-.054])box('twrBand',x,h,z,east-west,.034,.172)
 }
 for(let j=0;j<24;j++){
   let x=mix(west,east,(j+.5)/24)
   box('rail',x,Y-.037,32.336,.354,.067,1.588)
   box('iron',x-.184,Y-.116,32.29,.056,.106,1.553)
 }
 for(let [a,b,z] of [[west,east,33.037],[1.467,4.085,31.637],[8.567,east,31.674]]){
    let n=ceil((b-a)*7.89)
    for(let j=0;j<=n;j++){
      let x=mix(a,b,j/n),post=j%10===0||j===n
      box('iron',x,Y+.475,z,post?.042:.017,post?1.112:1.041,post?.047:.016,'B')
    }
    for(let y of [.091,.888])box('twrBand',(a+b)/2,Y+y,z,b-a,.027,.034)
 }
 // Closer mesh at the corner and the gate to the adjacent terrace.
 box('iron',7.998,Y+.018,32.615,.828,.102,.611)
 for(let j=0;j<8;j++)box('rust',7.631+j*.103,Y+.079,32.625,.035,.03,.59)
 for(let j=0;j<5;j++)box('iron',8,Y+.083,32.399+j*.123,.802,.024,.029)
 for(let j of [1,2])group(.348,0,32.309,PI/2,()=>{
   if(j===1)railing('iron',0,Y,0,1.581,1.598,11)
   box('twrAsh',j===1?.895:-.895,Y+1.009,0,.305,2.08,.366)
   box('ash',j===1?.895:-.895,Y+2.079,0,.385,.164,.411)
 })
 // Shallow stone steps up to the lower door.
 for(let j=0;j<3;j++)box('twrAsh',6.282,Y-.078*(j+1),31.306+j*.161,3.872,.256,.477)
}
function baptistery(){
 // Harvey's Roof Plan II, no. 19. The octagonal wall encloses a lower
 // roof rather than a third drum. The eastern parapet retains a bow.
 const inside=[[2.273,32.696],[8.435,32.721],[10.216,34.401],[10.147,38.032],[7.672,40.331],[3.178,40.127],[.709,37.63],[.783,34.268]]
 let levels=[13.152,13.152,12.917,13.302,13.892,13.95,13.836,13.816]
 const top=12.931
 poly('rough',[[.079,31.672],[11.073,31.609],[11.574,41.839],[-.298,41.68]],8.092,8.646,'B')
 poly('wornFlags',inside,8.637,8.714,'B')
 for(let i=0;i<inside.length;i++){
    let A=inside[i],B=inside[(i+1)%8],u=levels[i],v=levels[(i+1)%8]
    link(...A,...B,w=>{
       // The inward face looks into the court. Build each panel beneath
       // the broken coping independently, including two blind arches.
       const l=-w*.5,r=w*.5,band=i>=3?.562:.468
       block('rough',l-.101,r+.101,8.6,min(u,v)-.088,-band,-.124,'BT')
       let y=min(u,v)-.36
       if(i===0||i===2||i===7){
          let x=.021,R=min(1.357,w*.404)
          archWall('rough',x,8.516,.043,w+.098,y-8.372,.416,R,2.126,.183,22,'TB')
          windowArch(x,8.593,-.105,2*R,2.107+archRise(R,.183),{m:null,nx:0,glass:'pitch',q:.183})
          relieving(x,10.642,8.549,.263,R,.183,.237,.263,14)
       }else{
          ashlar(l-.041,r+.04,8.695,y,-.037,null,.411,.754)
       }
       for(let j=0;j<2;j++){
          let low=Y=>j?Y-.293:y-.058,high=Y=>j?Y:Y-.293,d=band+j*.043
          let pt=(x,H,k,z)=>[x,k?high(H):low(H),z]
          const face=(a,b,c,e)=>quad(j?'twrAsh':'rough',a,b,c,e)
          face(pt(l,u,0,0),pt(r,v,0,0),pt(r,v,1,0),pt(l,u,1,0))
          face(pt(r,v,0,-d),pt(l,u,0,-d),pt(l,u,1,-d),pt(r,v,1,-d))
          face(pt(l,u,1,0),pt(r,v,1,0),pt(r,v,1,-d),pt(l,u,1,-d))
       }
       if(i===3||i===4||i===5||i===6){
          for(let z of [-.508,-.087])rod('wash',[l-.088,u-.03,z],[r+.136,v-.031,z],.111,6)
          slabFace([l-.064,u-.106,0],[r+.063,v-.106,0],[r+.063,v+.116,-.609],[l-.064,u+.116,-.609],null,1.137)
       }
    })
    cyl('twrAsh',A[0],8.557,A[1],.205,u-8.557,8)
 }
 // Buttress at the east return with a stepped reveal. The roof of the
 // chapel of St James and the west terrace adjoin the lower paved court.
 const bow=t=>[10.29+1.224*sin(t*PI*.9)+.502*t,32.162+6.33*t]
 const rise=t=>12.72+.608*cos(t*PI*1.708)+.618*pow(t,4)
 for(let j=0;j<20;j++){
    let t=j/20,k=(j+1)/20,[x0,z0]=bow(t),[x1,z1]=bow(k),l=rise(t),h=rise(k)
    let d0=11.242,d1=11.234
    const f=(x,z,y)=>[x,y,z]
    const A=f(x1,z1,d1),B=f(x0,z0,d0),C=f(x0,z0,l),D=f(x1,z1,h)
    slabFace(A,B,C,D,'twr',1.117)
    slabFace([x0-.487,l,z0],[x1-.487,h,z1],D,C)
    slabFace([x0-.487,d0,z0],[x1-.487,d1,z1],[x1-.487,h,z1],[x0-.487,l,z0])
    link(x1,z1,x0,z0,w=>tint(rand(.816,1.049),()=>box('dressing',0,(h+l)*.5,-.153,w+.036,.132,.507)))
 }
 const east=[[8.93,31.26],[12.882,31.278],[12.36,41.729],[8.198,41.416],[7.651,40.331],[10.173,38.045],[10.205,34.264]]
 poly('rough',east,8.178,11.271,'B')
 poly('wornFlags',east,11.221,11.347,'B')
 poly('rough',[...Array.from({length:21},(_,i)=>bow(i/20)),[8.017,40.355],[10.172,38.008],[10.214,34.391],[8.294,32.361]],11.339,11.876,'B')
 // South and west abutments fill the gap to the adjoining roofs.
 const terrace=[[-11.175,31.294],[1.941,31.625],[1.968,32.758],[.796,34.282],[.717,37.624],[3.178,40.133],[7.647,40.33],[10.176,38.042],[12.209,38.677],[12.09,41.493],[3.667,41.181],[3.443,47.802],[-11.375,47.36]]
 poly('twrAsh',terrace,9.211,top-.183,'B')
 poly('terrace',terrace,top-.184,top,'B')
 block('terrace',-11.505,1.911,11.521,12.951,30.521,31.757,'B')
 block('ash',1.797,9.731,8.203,12.967,31.247,32.603,'B')
 // Short parapet running back from the east bend to St James.
 let c=inside[3]
 link(12.173,38.757,...c,w=>{
    block('rough',-w/2,w/2,11.141,13.318,-.503,.243,'B')
    box('wash',0,13.409,-.089,w+.118,.164,.834)
 })
 for(let x of [-.087,.324,.673])tuft(10.731+x,11.39,32.018+abs(x)*.77,.27)
 for(let j=0;j<6;j++)tuft(10.49+rand(-.51,.344),12.997,32.391+rand(-.413,.36),rand(.156,.42))
 walkway()
}

