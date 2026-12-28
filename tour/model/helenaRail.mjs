import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {leafScroll} from './ornament.mjs'
// White stone rail and pierced gate. Heights refer to the central
// pavement. Local z is toward the viewer at the foot of the stair.
const m='alabaster',edge='sugar',dull='ivory'
const iron='blackiron',brass='polished'
const P=(x,y,z,r,a)=>[x+r*cos(a),y+r*sin(a),z]
export function medal(m,x,y,z,r1,r2,d,n=19,turn=0,angle=tau){
  // A turned band with two bevels and a recessed back arris.
  const w=min(.009,(r2-r1)*.29,.19*d)
  let points=[[r1+w,-.5*d],[r2,-.5*d],[r2,.5*d-w],[r2-w,.5*d],[r1+w,.5*d],[r1,.5*d-w],[r1,w-.5*d],[r1+w,-.5*d]]
  for(let i=0;i<points.length-1;i++){
    const [r,a]=points[i],[R,b]=points[i+1],v=unit([b-a,r-R,0])
    grid(m,n,1,(s,t)=>{
     const A=turn+s*angle
     return [P(x,y,z+mix(a,b,t),mix(r,R,t),A),[v[0]*cos(A),v[0]*sin(A),v[1]],x+s*angle*r,y+t*(R-r)]
    },false)
  }
}
function face(m,x,y,z,r,n=17,h=.076){
  rod(m,[x,y,z-h],[x,y,z],r,n,r,true)
}
export function york(x,y,z,r,m='sugar',cut=false){
  // Spreading arms, wider terminals, and a raised cross at the heart.
  const pt=(j,u,v,w)=>[x+(u*cos(j)-v*sin(j))*r,y+(u*sin(j)+v*cos(j))*r,z+w*r]
  for(let i=0;i<4;i++){
    const j=PI/2*i
    const arm=[[-.188,.013],[-.13,.493],[-.371,.752],[-.273,.795],[0,.711],[.273,.795],[.371,.752],[.13,.493],[.188,.013]]
    for(let n=1;n<arm.length;n++){
      const a=arm[n-1],b=arm[n]
      let A=pt(j,...a,.161),B=pt(j,...b,.161)
      tri(m,pt(j,0,0,.239),B,A)
      quad(m,A,B,pt(j,...b,-.064),pt(j,...a,-.064))
    }
    if(cut)rod(m,pt(j,0,.01,.186),pt(j,0,.625,.167),r*.064,6)
  }
  ellipsoid(m,x,y,z+r*.21,r*.172,r*.172,r*.096,8,4)
}
function quart(x,y,r=.483){
 // Each aperture is an actual void. The four tangent returns are
 // carved into the medallion at their intersection.
 medal(edge,x,y,.011,r-.066,r,.148,30)
 medal(m,x,y,.065,r-.056,r-.032,.05,29)
 for(let j=0;j<4;j++){
    const a=j*PI*.5
    let [u,v]=P(x,y,0,.211,a)
    medal(m,u,v,0,.118,.202,.133,21)
    medal(edge,u,v,.066,.15,.178,.031,17,a-1.816,3.632)
    face(m,x+.147*cos(a+PI/4),y+.147*sin(a+PI/4),.013,.054,8,.08)
 }
 face(dull,x,y,.107,.153,20,.182)
 medal(m,x,y,.077,.133,.158,.031,21)
 york(x,y,.094,.151)
}
function sundial(x,y){
 // Interlacing arcs pass beneath the quatrefoil on alternating sides.
 const R=.485
 for(let j=0;j<2;j++){
   const theta=j*PI
   medal(m,x,y,-.009,R-.076,R,.144,19,theta+.871,1.3996)
   medal(edge,x,y,.061,R-.04,R-.022,.031,19,theta+.867,1.404)
   let a=P(x,y,0,R-.081,theta+PI/2),b=P(x,y,0,.146,theta+PI/2)
   box(m,x,(a[1]+b[1])*.5,.004,.089,.257,.126)
 }
 face(m,x,y,.027,.203,24,.13)
 medal(m,x,y,.011,.159,.213,.136,24)
 face('ivory',x,y,.117,.167,20,.128)
 medal(edge,x,y,.104,.131,.149,.043,23)
 york(x,y,.109,.162,m,true)
}
function stile(x){
 box(m,x,.707,.0,.183,1.103,.221)
 block(m,x-.131,x+.131,.157,.248,-.15,.149)
 block(m,x-.113,x+.113,.247,.286,-.127,.127)
 block(edge,x-.132,x+.132,.277,.301,-.138,.145)
 block(dull,x-.106,x+.106,1.219,1.288,-.145,.145)
 block(m,x-.119,x+.119,1.233,1.259,-.164,.161)
 box(m,x,1.333,.0,.144,.102,.146)
 sphere('white',x,1.447,0,.095,12,8)
 for(let n=0;n<11;n++)leafScroll(edge,x,1.116,.107,.067,.037,n*tau/11,.35)
 face(m,x,1.116,.132,.028,12,.039)
}
function stem(m,a,b,s,z,r,n=6){
 const p=(t)=>{
   const u=1-t
   return [u*u*a[0]+2*t*u*s[0]+t*t*b[0],u*u*a[1]+2*t*u*s[1]+t*t*b[1],z]
 }
 // Continuous strips along the forged curve.
 grid(m,n,5,(s,t)=>{
    let v=unit(minus(p(s+.0001),p(s-.0001)))
    let N=[v[1]*sin(t*tau),-v[0]*sin(t*tau),cos(t*tau)]
    return [plus(p(s),mul(N,r)),N,s*.37,t*tau*r]
 },true)
}
function scroll(m,x,y,z,r,s,a,ang=4.91){
 const path=t=>P(x,y,z,r*(1-.795*t),a+s*t*ang)
 grid(m,13,5,(b,t)=>{
   let v=unit(minus(path(b+.0001),path(b-.0001)))
   let N=[v[1]*sin(t*tau),-v[0]*sin(t*tau),cos(t*tau)]
   return [plus(path(b),mul(N,.0072)),N,b*.24,t*.041]
 },true)
 sphere(m,...path(1),.014,7,4)
}
function leaf(x,carved){
  const z=.048,y=1.063
  for(let d of [-1,1]){
    box(iron,x+.366*d,.63,z,.033,.88,.048)
    box('bronzeshade',x+.358*d,.654,z+.023,.005,.884,.012)
  }
  medal(iron,x,y,z,.342,.384,.043,21,0,PI)
  for(let i=0;i<18;i++)sphere('polished',...P(x,y,z+.023,.366,PI*(i+.5)/18),.008,5,3)
  box(iron,x,.213,z,.752,.043,.053)
  for(let j=-1;j<2;j++)box(iron,x+j*.351,.267,z,.033,.094,.054)
  // Flared and forked arms in brass, inside a pair of curls.
  face(brass,x,.963,z+.019,.056,10,.043)
  york(x,.963,z+.026,.047,iron)
  const gold='antique'
  for(let j=0;j<4;j++){
    let a=j*PI*.5,R=j%2?.28:.202
    const p=(u,v)=>[x+u*cos(a)-v*sin(a),.963+v*cos(a)+u*sin(a)]
    for(let s of [-1,1]){
      const T=(u,v)=>p(u,v*s)
      stem(gold,T(.021,.025),T(R,.099),T(R-.057,.022),z,.008,5)
      stem(gold,T(R,.099),T(R-.061,0),T(R*.857,.076),z,.0064,4)
      scroll(gold,...T(R+.028,.073),z,.041,s,a-1.56*s,5.8)
    }
  }
  for(let d of [-1,1]){
    let pt=(u,v)=>[x+d*u,v]
    // Mirrored S scrolls descending into the lower rail.
    for(let [u,v,w,t,a,b] of [
     [.338,.328,.047,.741,.307,.664],
     [.32,.249,.125,.403,.181,.224],
     [.326,.568,.03,.683,.261,.503],
     [.221,.855,.323,.622,.393,.765],
     [.103,1.163,.238,1.321,.286,1.165],
     [.321,1.094,.159,1.204,.284,1.268],
     [.079,.423,.339,.338,.243,.531]
    ])stem(iron,pt(u,v),pt(w,t),pt(a,b),z,.0098)
    for(let [u,v,r,s,a] of [
     [.129,.582,.092,-1,.49],[.112,.744,.055,1,.411],[.255,.538,.07,-1,2.05],
     [.256,.839,.085,1,3.37],[.247,.304,.071,1,-1.06],[.061,.291,.04,-1,.97],
     [.212,1.157,.065,-1,-.95],[.187,1.271,.044,1,.64]
    ])scroll(iron,...pt(u,v),z,r,d*s,d>0?a:PI-a)
    for(let [u,v] of [[.311,.763],[.255,.47],[.214,.955],[.322,.662],[.339,.303],[.194,1.25]])sphere(brass,...pt(u,v),z+.009,.015,6,4)
    const link=pt(.329,.602)
    rod(iron,[...link,z], [x+d*.463,.602,z],.014,6)
  }
  for(let j=-3;j<=3;j++)medal(iron,x+j*.064,.294+.039*(abs(j)%2),z,.024,.035,.019,9)
  for(let v of [.425,.621])box(gold,x,v,z,.206,.013,.017)
}
function doors(){
 leaf(-.387,true)
 leaf(.387,true)
 medal(iron,0,1.448,.055,.145,.167,.047,21)
 medal(brass,0,1.448,.069,.123,.136,.027,19)
 york(0,1.448,.057,.155,brass,true)
 for(let f of [-1,1]){
   box(iron,f*.039,.161,.165,.017,.161,.017)
   box(iron,f*.039,.119,.211,.018,.019,.152)
   rod(iron,[f*.039,.123,.263],[f*.068,.035,.361],.011)
   sphere(iron,f*.068,.029,.36,.027,7,4)
 }
}
export function chancel(){
 withSeed(257694,()=>group(2.506,0,-.031,-PI*.5,()=>{
   // dissimilar spans on either side of the central doors
   for(let [a,b] of [[-5.329,-3.09],[-3.09,-.877],[.877,3.171]]){
     let g=(a+b)/2
     for(let f of [-1,1])quart(g+f*.559,.667)
     sundial(g,.667)
     box(dull,g,.15,-.018,b-a+.008,.066,.229)
     box(m,g,1.161,.011,b-a+.056,.058,.198)
     box('white',g,1.196,.011,b-a+.03,.017,.183)
   }
   block('ivory',-5.506,3.371,0,.12,-.321,.216)
   block('white',-5.531,3.412,.115,.148,-.322,.218)
   for(let x of [-5.329,-3.09,-.877,.877,3.171])stile(x)
   doors()
   // The small gate turning around the north return.
   group(-5.41,0,-.534,PI*.5,()=>{
     group(-.328,0,0,0,()=>leaf(.096,false))
     stile(.225)
   })
 }))
}
