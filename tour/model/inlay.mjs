import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {centreZ,centreX,spacing,navelZ,offerZ} from './choirFrame.mjs'
// The three paths of touching circles were fitted on the rectified floor
// using views 21, 24, 26, 40. Stone cuts and polychromy follow 21 & nav10.
// Individual marble triangles for the two colours of each comb.
const d=spacing/2,w=d*3,h=d*9
const wine='sectile',black='obsidian',cream='white'
function inlay(m,points,y){
 // Polygon vertices are CCW as seen from above.
 let [a,...pt]=points.map(([x,z])=>[x,y,z])
 for(let i=0;i<pt.length-1;i++){
   let b=pt[i],c=pt[i+1]
   if((b[0]-a[0])*(c[2]-a[2])>(b[2]-a[2])*(c[0]-a[0]))tri(m,a,c,b)
   else tri(m,a,b,c)
 }
}
function teeth(ro,ri,n,ma,mb,delta=0){
 const p=(i,r)=>[r*sin(i*tau/n+delta),r*cos(i*tau/n+delta)]
 for(let k=0;k<n;k++){
  let a=p(k,ro),b=p(k+.5,ri),c=p(k+1,ro),f=p(k-.5,ri)
  tint(rand(.887,1.096),()=>inlay(ma,[a,b,c],.0003))
  tint(rand(.917,1.054),()=>inlay(mb,[a,b,f],.0003))
 }
}
function cutRoundel(navel){
 const R=navel?.211:.16 // disc under the omphalos is larger
 disk('serpentine',0,.001,0,R,48)
 if(!navel)disk(wine,0,0,0,.214,48,true,.158)
 teeth(.253,.212,39,cream,wine)
 teeth(.297,.252,39,black,wine,PI/39)
 disk(cream,0,-.0011,0,.384,64,true,.296)
}
function octagram(scale){
 // Wine-red corners surround a black octagon. Each little star is
 // constructed from eight triangular pieces of white marble.
 const p=(k,r)=>[sin(k*PI/4)*r*scale,cos(k*PI/4)*r*scale]
 disk(black,0,-.0005,0,.141*scale,8,true,0,PI/8)
 for(let i=0;i<8;i++){
  inlay(cream,[p(i-.5,.061),p(i,.126),p(i+.5,.061)],.0008)
 }
 disk(wine,0,.001,0,.062*scale,8,true,0,PI/8)
}
function border(u,v,r,t,make){
 // Four sides of a mitred rectangular border in clockwise order.
 for(let i=0;i<4;i++){
  let x=i%2?v:u,z=i%2?u:v
  group(0,0,0,i*PI/2,()=>make(x+r,x+t,z+r,z+t))
 }
}
function band(r,t,m,y=-.0037){
 border(w,h,r,t,(a,b,z,p)=>{
  let n=ceil(2*b/.36)
  grid(m,n,1,(s,t)=>{
   const X=(2*s-1)*mix(b,a,t),Z=mix(p,z,t)
   return [[X,y,Z],UP,X,Z]
  })
 })
}
function zigzag(r,end){
 band(r,end,black)
 border(w,h,r,end,(a,b,z,p)=>{
  const ends=[.078,.163,.239,.32,.398]
  const n=Math.round(2*b/.208),A=mix(a,b,.5)
  // Each extreme is stretched into the mitre rather than crossing
  // over its neighbour at the corner.
  function xy(x,y){
    return [x+(a+(y-z)-A)*(x<0?-1:1)*clamp((abs(x)-A+.58)/.58),y]
  }
  for(let i=0;i<n;i++){
    let l=mix(-A,A,i/n),h=mix(-A,A,(i+1)/n),m=mix(l,h,.5)
    let e=0
    for(let [k,t] of ends.entries()){
      let mat=[wine,cream,black,cream,wine][k]
      let Y=z+e,P=z+t
      tint(rand(.945,1.073),()=>{
        inlay(mat,[xy(l,Y),xy(m,Y+.066),xy(m,P+.066),xy(l,P)],-.0007)
        inlay(mat,[xy(m,Y+.066),xy(h,Y),xy(h,P),xy(m,P+.066)],-.0007)
      })
      e=t
    }
  }
 })
}
function rhombus(r,end){
 band(r,end,black)
 border(w,h,r,end,(a,b,z,p)=>{
  let q=(p-z)*.5,A=mix(a,b,.5),n=Math.round(A/q)
  for(let i=0;i<n;i++){
   let l=mix(-A,A,i/n),h=mix(-A,A,(i+1)/n),m=(l+h)/2
   tint(rand(.78,1.12),()=>inlay(wine,[[l,z+q],[m,p],[h,z+q],[m,z]],-.0002))
   for(let f of [p,z]){
    if(i>0||f===p)inlay(cream,[[l,z+q],[m,f],[i===0?-b:l,f]],-.0002)
   }
  }
 })
}
function carpet(){
 group(centreX,0,centreZ,0,()=>{
   plane(wine,0,-.0051,0,w*2,h*2,.41)
   for(let i=-1;i<=1;i++)for(let j=-4;j<=4;j++){
     uv(rand(),rand(),()=>group(spacing*i,0,spacing*j,0,()=>{
       // A low-cost backing carries the colour at a distance.
       disk('nero',0,-.003,0,.296,24,true,.158)
       cutRoundel(i===0&&j===3)
     }))
   }
   for(let i=-1.5;i<=1.5;i++)for(let j=-4.5;j<=4.5;j++){
    let xx=spacing*i, zz=spacing*j
    let edges=+(abs(i)===1.5) + +(abs(j)===4.5)
    let offset=(i,k)=>abs(i)<k?0:i/k*(edges===2?.058:.094)
    group(xx-offset(i,1.5),0,zz-offset(j,4.5),0,()=>{
      octagram([1,.672,.412][edges])
    })
   }
   // Match the straight band and paired combs around the centre field.
   band(0,.126,wine)
   band(.126,.246,cream)
   zigzag(.246,.713)
   band(.713,.827,cream)
   rhombus(.827,1.008)
   band(1.008,1.153,wine)
   band(1.153,1.274,cream)
   band(1.274,1.33,black)
 })
}

// Surface of revolution with changing radial and vertical modulation.
// A meridian is a sequence of height, radius, radial & vertical relief.
function relief(m,n,facets,sections){
 const shape=(a,t)=>{
   let q=fn(a, t)
   return [q[1]*sin(a),q[0],q[1]*cos(a)]
 }
 const p=(a,i)=>{
   let [v,b,c=0,d=0]=sections[i]
   let power=.75*cos(a*n)+.25*cos(a*2*n)
   return [v+power*d,b+power*c]
 }
 const fn=(a,t)=>{
   let i=clamp(floor(t),0,sections.length-2)
   let [h,r]=p(a,i),[H,R]=p(a,i+1)
   return [mix(h,H,t-i),mix(r,R,t-i)]
 }
 grid(m,n*facets,sections.length-1,(s,t,i,j)=>{
   let a=s*tau,b=shape(a,j)
   let N=unit(crossP(minus(shape(a+.001,j),shape(a-.001,j)),minus(shape(a,j+.04),shape(a,j-.04))))
   return [b,N,s*.816,t*.176]
 })
}
function acanthusPetal(x,y,z,dx,dy,dz,width,depth,colour){
 // A pair of folded leaves, with a raised central rib.
 const p=(u,v)=>{
  let b=pow(max(0,sin(v*PI)),.783)
  return [x+dx*v+width*b*u,y+dy*v,z+dz*v+depth*(1-abs(u))*(.4+b*.6)]
 }
 grid(colour,2,5,(s,t)=>{
   let u=2*s-1,v=.018+.964*t
   let a=p(u,v)
   let n=unit(crossP(minus(p(u+.015,v),p(u-.015,v)),minus(p(u,v+.015),p(u,v-.015))))
   return [a,n,a[0],a[1]]
 })
}
function linkChain(a,b,r,count,sag=0){
 // A short chain. Each oval goes through its two neighbours.
 const u=unit(minus(b,a)),x=unit(crossP(u,UP))
 const half=hypot(...minus(a,b))/count*.782
 for(let i=0;i<count;i++){
  let t=(i+.5)/count,h=interp(a,b,t)
  h[1]-=4*t*(1-t)*sag
  let d=i%2?UP:x
  const p=(s,t)=>{
    let k=tau*s,l=r*.32*cos(t*tau)
    let h0=plus(h,plus(mul(u,(half+l)*cos(k)),mul(d,(r+l)*sin(k))))
    return plus(h0,mul(crossP(u,d),r*.32*sin(tau*t)))
  }
  grid('rail',8,4,(s,t)=>{
   let n=unit(crossP(minus(p(s+.01,t),p(s-.01,t)),minus(p(s,t+.01),p(s,t-.01))))
   return [p(s,t),n,s,t]
  })
 }
}
function omphalos(){
 group(centreX,0,navelZ,0,()=>{
  profile('amberstone',0,0,0,[[0,.153],[.016,.155],[.03,.151],[.039,.146],[.055,.125],[.071,.12],[.073,.111],[.11,.08],[.139,.071],[.145,.071],[.151,.088],[.169,.088],[.177,.074],[.181,.06]],36)
  relief('crema',10,4,[[.179,.041],[.204,.07,.007,-.003],[.224,.086,.007,-.003],[.258,.107,.01,-.006],[.279,.121,.008,-.007],[.317,.148,.01,-.007],[.389,.167,.012,-.007],[.446,.18,.011,-.007],[.464,.196,.008],[.473,.198]])
  ring(0,0,0,0,10,(i,a)=>{
    group(0,0,0,PI/10,()=>{
      for(let sign of [-1,1]){
        acanthusPetal(0,.266,.117,.029*sign,.086,.047,.012,.009,'peach')
        acanthusPetal(0,.323,.15,.021*sign,.098,.035,.012,.012,'honey')
        acanthusPetal(0,.386,.168,.027*sign,.072,.024,.013,.016,'amberstone')
      }
      rod('ligature',[0,.289,.137],[0,.434,.189],.0037,5,.005)
    })
    for(let s of [-1,1])ellipsoid('peach',s*.021,.405,.18,.023,.012,.008,7,4)
    ellipsoid('crema',0,.406,.189,.016,.015,.009,8,4)
    sphere('amberstone',0,.406,.20,.009,7,4)
    ellipsoid('peach',0,.431,.187,.012,.021,.008,6,4)
  })
  relief('amberstone',24,5,[[.459,.192,.004],[.468,.206,.003],[.493,.208,.003,-.002],[.506,.213,.005,-.005],[.517,.201,.007,-.005],[.521,.181,.006,-.004],[.515,.152,.005,-.004],[.503,.138,.004,-.004],[.478,.123,.004,-.005],[.463,.101,.002],[.456,.063]])
  // The cross is cut into four quadrants of the rounded central boss.
  for(let i=0;i<4;i++)profile('amberstone',0,0,0,[[.456,.104],[.483,.102],[.501,.094],[.514,.072],[.522,.048],[.525,.022]],17,i*PI/2+.034,PI/2-.067)
  tint(.59,()=>profile('russet',0,0,0,[[.447,.108],[.484,.097],[.508,.071],[.52,.022]],32))
  cyl('charcoal',0,.514,0,.024,.015,24)
  // Adjacent box for offerings with a slot and a pocket of spare tapers.
  box('walnut',0,.187,.327,.233,.372,.231)
  box('wood',0,.376,.327,.242,.017,.242)
  box('rail',0,.385,.327,.12,.004,.106)
  box(black,0,.388,.327,.076,.003,.011)
  box('brass',-.139,.25,.327,.061,.074,.229)
  for(let i=0;i<15;i++){
    let x=-.116-(i%4)*.012,y=.292+floor(i/4)*.011
    let z=.327+rand(-.018,.018)
    rod('pearl',[x,y,z-.122],[x,y,z+.122],.006,5)
  }
  ring(0,.12,0,.081,8,()=>linkChain([-.034,0,0],[.034,0,0],.005,3,.001))
  linkChain([.022,.126,.062],[.088,.119,.216],.006,10,.021)
  linkChain([-.033,.122,.064],[-.065,.113,.219],.006,10,.032)
  box('iron',0,.118,.084,.038,.043,.021)
  lamp(-.663,.975,.215,.366,.537,[1,.839,.65])
 })
}


function foot(){
 group(0,0,.319,0,()=>{
   ellipsoid('brass',0,.034,.026,.047,.031,.086)
   for(let i=-1;i<2;i++)ellipsoid('gilt',i*.026,.018,.086-abs(i)*.015,.019,.018,.037,6,4)
   ellipsoid('bronze',0,.12,-.017,.077,.106,.047)
   for(let i=0;i<7;i++){
     let a=(i-3)*.424
     rod('brass',[.064*sin(a),.175,.038-.066*(1-cos(a))],[.057*sin(a),.044,.026-.047*(1-cos(a))],.015,6,.004)
   }
   ellipsoid('brass',0,.166,.031,.057,.066,.04)
   ellipsoid('gilt',0,.141,.061,.028,.019,.024)
   ellipsoid('antique',0,.153,.082,.018,.009,.009)
   for(let f of [-1,1]){
    sphere('antique',f*.022,.174,.064,.008,6,4)
    rod('gold',[0,.18,.069],[f*.047,.195,.052],.008,7,.012)
    ellipsoid('gilt',f*.051,.187,.018,.014,.024,.012)
    for(let j=0;j<3;j++)rod('brass',[f*.058,.091+j*.016,.003],[f*.17,.131+j*.017,-.132],.018,6,.012)
   }
   for(let i=-2;i<=2;i++)rod('gold',[i*.013,.201,.057],[i*.016,.226,-.013],.009)
 })
}
function taperStand(){
 group(.044,0,offerZ,0,()=>{
   ring(0,0,0,0,4,foot,PI/4)
   box('bronze',0,.132,0,.479,.109,.479)
   box('brass',0,.19,0,.508,.034,.502)
   profile('brass',0,0,0,[[.204,.211],[.223,.211],[.23,.196],[.233,.184],[.245,.189],[.256,.185],[.271,.163],[.288,.151],[.31,.139],[.324,.116],[.342,.104],[.344,.079],[.349,.092],[.396,.095],[.419,.078],[.427,.093],[.443,.103],[.45,.093],[.453,.148],[.462,.179],[.472,.179],[.478,.15],[.493,.23],[.503,.239],[.51,.342],[.522,.344],[.534,.339],[.677,.335],[.683,.34],[.693,.34],[.693,.331,'bronze'],[.633,.331]],40)
   relief('gilt',12,3,[[.351,.085,.009],[.374,.107,.008],[.397,.103,.008],[.419,.078,.001]])
   // Granular sand and remnants of wax. The centre tube is open at both ends.
   const top=.645
   disk('sandwax',0,top,0,.333,40)
   for(let k=0;k<86;k++){
     let t=rand(0,tau),d=sqrt(rand(.023,.91))*.34
     tint(rand(.673,1.062),()=>ellipsoid('sandwax',cos(t)*d,top,sin(t)*d,rand(.012,.024),rand(.004,.014),rand(.012,.019),5,3))
   }
   profile('bronze',0,0,0,[[top,.058],[.828,.051],[.84,.056],[.908,.053],[.923,.051]],16)
   cyl('gilt',0,.752,0,.06,.012,20)
   // A dark horizontal mouth for extinguishing tapers.
   rod('brass',[0,.912,-.088],[0,.912,.087],.061,24,.061,true)
   for(let f of [-1,1])rod('bronzeshade',[0,.912,f*.088],[0,.912,f*.089],.055,21,.055,true)
   for(let j=0;j<33;j++){
     let a=rand(0,tau),d=rand(.118,.317),l=rand(.088,.269)
     let start=[d*sin(a),top,d*cos(a)],end=[start[0]+rand(-.03,.03),top+l,start[2]+rand(-.024,.024)]
     tint(rand(.742,1.109),()=>rod(pick(['taper','taper','pearl']),start,end,.006,6,.005))
     rod('iron',end,plus(end,[0,.014,0]),.0017,4)
     const [x,y,z]=plus(end,[.002,.023,0])
     ellipsoid('flame',x,y,z,.008,.018,.009,6,4)
     halo(x,y,z,rand(.082,.156),[1,.376,.082],rand(.196,.297))
   }
   lamp(.076,.996,.198,.516,.29,[1,.33,.073])
   lamp(-.068,.947,-.171,.467,.305,[1,.351,.107])
 })
}
// The white pavement and surrounding bands use independent cut stones.
// Put their tops very close to the walking datum, over a recessed mortar bed.
export function inlayFloor(){
 const from=-.532,to=18.596
 const W=12.161/20,H=(to-from)/31
 plane('grout',0,-.019,(from+to)/2,13.592,to-from,.5)
 for(let i=0;i<22;i++)for(let j=0;j<31;j++){
   const x=(i-10.5)*W,z=from+(j+.5)*H
   if(abs(x-centreX)<2.131&&abs(z-centreZ)<4.469)continue
   tint(rand(.932,1.048),()=>uv(rand(),rand(),()=>plane('crema',x,-.011,z,W-.003,H-.003,.36)))
 }
 carpet()
 tag('furnish',()=>{
   omphalos()
   taperStand()
 })
}

