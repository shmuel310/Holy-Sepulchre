import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {cast,scroll,sample} from './greekLights.mjs'
const gold='golCast',bright='golLip',palest='golScallop',dark='calBrass',oxide='latDark',jet='latBronze',F=4.65
const path=(m,knots,w,step=13,n=6,low=false)=>scroll(m,t=>sample(knots,t),w,step,n,low)
const tapering=(v,r)=>r*(1-.672*v+.195*sin(PI*2*v))
const point=(r,t,h)=>[r*sin(t),h,r*cos(t)]
function surface(m,cols,rows,f,flip=false,uv=(u,v)=>[u,v]){
 grid(m,cols,rows,(u,v)=>{
   let a=minus(f(u+.0001,v),f(u-.0001,v)),b=minus(f(u,v+.0001),f(u,v-.0001))
   return [f(u,v),unit(flip?crossP(b,a):crossP(a,b)),...uv(u,v)]
 },flip)
}
// Cast feet support a lobed body and a stem with two knops. The chased
// leaves are repeated in pairs on the three buttresses of each foot.
function paw(){
 const S=[[0,.023,.185],[0,.039,.155],[0,.078,.167],[0,.119,.14],[0,.159,.115],[0,.176,.129],[0,.162,.139]]
 path(dark,S,t=>.026-.018*t+.011*sin(PI*t),17,8,true)
 for(let f of [-1,1]){
    let T=S.map(([x,y,z],i)=>[f*(.009+.007*sin(PI*i/6)),y,z+.015])
    path(gold,T,t=>tapering(t,.011),14,5)
    path(bright,[[0,.092,.164],[f*.022,.116,.164],[f*.031,.15,.145],[f*.027,.172,.123],[f*.013,.183,.111]],t=>tapering(t,.008),10,5)
 }
 for(let j=-1;j<=1;j++)ellipsoid(bright,.018*j,.026,.19-.004*abs(j),.012,.018,.027,8,4)
 disk(oxide,0,.001,.174,.027,9,false)
}
function stem(){
 cast(gold,[[.021,.024],[.028,.065],[.039,.102],[.065,.126],[.095,.137],[.139,.12],[.169,.082],[.189,.054],[.198,.067],[.21,.073],[.22,.052],[.233,.038],[.238,.051],[.248,.05],[.275,.036],[.294,.036],[.301,.054],[.31,.049],[.323,.05],[.335,.068],[.383,.085],[.408,.081],[.452,.06],[.475,.048],[.487,.054],[.508,.044],[.516,.059],[.538,.065],[.556,.05],[.57,.034],[.615,.021],[.62,.056],[.631,.113],[.646,.173]],32,true,.032,8)
 for(let [h,r] of [[.192,.067],[.235,.053],[.307,.055],[.483,.056],[.508,.057],[.612,.071]])cyl(bright,0,h,0,r,.007,22,'')
 ring(0,0,0,0,3,paw,.681)
 ring(0,0,0,0,6,i=>{
   const S=[[0,.186,.062],[0,.151,.114],[0,.116,.132],[0,.077,.14],[0,.042,.112],[0,.059,.099],[0,.08,.121]]
   const P=[[0,.47,.049],[0,.441,.076],[0,.432,.093],[0,.46,.113],[0,.474,.095],[0,.457,.087],[0,.441,.108],[0,.404,.092],[0,.379,.095],[0,.349,.076],[0,.316,.048]]
   path(i%2?dark:bright,S,t=>.009+.0074*sin(t*PI),16,6)
   path(gold,P,t=>.009+.005*sin(t*PI*2),19,5)
   for(let a of [-1,1]){
    path(bright,[[0,.329,.063],[a*.027,.366,.087],[a*.022,.404,.083],[a*.011,.395,.087],[a*.022,.383,.088]],.005,10,5)
    path(gold,[[0,.16,.111],[a*.033,.122,.138],[a*.041,.084,.13],[a*.029,.075,.138],[a*.024,.092,.144]],t=>tapering(t,.012),12,5)
   }
   ellipsoid(bright,0,.156,.119,.014,.021,.014,7,4)
 },.681+PI/6)
 cast(bright,[[.51,.055],[.524,.064],[.541,.066],[.556,.059],[.57,.032]],48,false,.074,16)
}
// Greek key below the lip. The narrow upstand holds the bed of sand
// when it is full and obscures the bottom of the tapers from eye level.
function keyBand(){
 const n=20,r=.2248
 const course=[[0,4],[1,4],[1,1],[4,1],[4,2],[2,2],[2,3],[5,3],[5,0],[6,0],[6,4]]
 const draw=(i,l,h,b,t)=>{
    const x=(u,v)=>(tau/n)*(i+(l+(h-l)*u)/6),y=v=>.657+(b+(t-b)*v)*.0108
    grid(gold,max(1,ceil((h-l)*.62)),1,(u,v)=>[point(r,x(u),y(v)),point(1,x(u),0),r*x(u),y(v)])
 }
 for(let i=0;i<n;i++){
    for(let j=1;j<course.length;j++){
       const [x,y]=course[j-1],[X,Y]=course[j]
       if(X===x)draw(i,x-.244,x+.244,min(y,Y)-.25,max(y,Y)+.25)
       else draw(i,min(x,X)+.244,max(x,X)-.244,y-.25,y+.25)
    }
 }
}
function tray(x,z,N){
 group(x,F,z,0,()=>{
   stem()
   cast(jet,[[.637,.148],[.643,.21],[.647,.226],[.651,.224],[.71,.224],[.716,.219],[.719,.217],[.754,.215],[.758,.209],[.751,.207],[.702,.211]],52,true)
   cast(bright,[[.642,.217],[.644,.228],[.651,.228],[.653,.222]],48)
   cast(bright,[[.703,.222],[.704,.228],[.713,.228],[.714,.218]],48)
   cast(oxide,[[.654,.2243],[.704,.2243]],80)
   cast(gold,[[.752,.214],[.756,.217],[.761,.215],[.761,.208],[.758,.205],[.753,.207]],56)
   keyBand()
   disk('sandwax',0,.731,0,.211,48)
   cast(bright,[[.727,.036],[.742,.031],[.755,.026],[.766,.032],[.775,.026],[.774,.016],[.767,.02]],16,true)
   disk(gold,0,.772,0,.019,16)
   for(let i=0;i<51;i++){
      let t=i*2.4,r=rand(.052,.188)
      ellipsoid(pick(['sandwax','waxen']),r*sin(t),.731,r*cos(t),.009,.0024,.006,5,3)
   }
   for(let j=0;j<N;j++){
      const a=tau*(j+rand(-.12,.12))/N+.361*(j%4===0),r=rand(.128,.189)
      const s=.006*rand(.819,1.158),h=rand(.129,.197),t=.731+h
      const b=point(r,a,.727),top=point(r+rand(-.018,.044),a+rand(-.147,.136),t)
      rod('golCotton',b,top,s,6,s*.859,true)
      const [x,y,z]=top
      rod(oxide,top,[x+.002,y+.01,z],.0015,4)
      const L=rand(.026,.039),d=rand(-.012,.012)
      group(x,y+.002,z,a,()=>{
        surface('golWhiteHot',6,4,(u,v)=>{
           const q=.00059+sin(PI*v)*.0063*(1.691-1.568*v)
           return [q*sin(u*tau)+v*v*d,L*v,q*cos(u*tau)]
        })
        halo(0,L*.46,0,.079,[1,.765,.441],.69)
        if(j%3===0)halo(0,L*.13,0,.175,[1,.541,.213],.193)
      })
   }
   lamp(0,.921,0,.639,.281,[1,.473,.173],.188)
   for(let j of [0,1,2])lamp(...point(.21,j*2.094,.84),.084,.145,[1,.59,.16])
 })
}
export function votiveTrays(){
 withSeed(65138,()=>{
   // Movable furnishings. Positions based on the clear chapel view
   // in 1273, with the pair of lit trays as seen in 1289 and 12126.
   tray(33.124,13.071,19)
   tray(33.153,15.146,16)
   group(32.607,F,15.885,PI+.069,chair)
   textile(1)
   textile(-1)
   barriers()
   sideCover()
 })
}


// The gilt chair against the south pier. A cambered back is inset
// in a moulded frame. A fan and open scrolls rise above the top rail.
function back(){
 const mid=.955
 const depth=h=>-.213-(h-.518)*.105
 function outline(u,d=0){
    let a=tau*u
    let z=cos(a),x=sin(a)
    let h=mid+(.392+d)*z
    return [x*(.315+d-.034*z+.014*cos(5*a)),h,depth(h)+.061*x*x]
 }
 // Face, moulding, outer thickness and reverse.
 for(let s of [1,-1]){
   const f=(u,v)=>{
     let [x,h,z]=outline(u)
     let H=mix(mid,h,v)
     return [x*v,H,depth(H)+s*.019+.061*sin(u*tau)**2*v*v]
   }
   surface(s===1?'golVerdigris':oxide,59,11,(u,v)=>f(u,.001+.999*v),s===-1)
 }
 surface(oxide,63,2,(u,v)=>plus(outline(u),[0,0,mix(-.019,.019,v)]))
 for(let [m,w,t,z] of [[dark,.027,.012,.008],[bright,.013,-.016,.023],[gold,.009,.024,.015],['golPiping',.006,-.003,.031],[bright,.007,.031,.011]]){
    const f=u=>plus(outline(u,t),[0,0,z])
    // For a planar ornament, a quarter-turn swaps the local
    // x and z axes of the sweep.
    group(0,0,0,-PI/2,()=>scroll(m,u=>{let [x,y,z]=f(u);return [z,y,-x]},w,68,7,w>.02))
 }
 function where(x,h,d=0){return [x,h,depth(h)+.026+.057*(x/.315)**2+d]}
 function curl(knots,w=.006,m=bright,n=13){
   const P=knots.map(([x,y,h])=>{let [a,b,c]=where(x,y,h);return [c,b,-a]})
   group(0,0,0,-PI/2,()=>path(m,P,typeof w==='number'?t=>w*(1-.41*t):w,n,5))
 }
 function petal(x,y,d,e,w,rise=.008,m=gold){
   let L=hypot(d,e)
   let f=(u,v)=>{
     const k=w*(v-.5)*(.11+.987*sin(PI*u)),h=rise+.006*sin(PI*v)
     return where(x+u*d-e*k/L,y+u*e+d*k/L,h)
   }
   surface(m,5,2,f)
 }
 ellipsoid(bright,...where(0,mid,.012),.086,.124,.015,25,9)
 ellipsoid(dark,...where(0,mid,.016),.069,.111,.017,25,9)
 for(let j=0;j<20;j++){
   const a=tau*j/20,v=sin(a),s=cos(a)
   petal(.062*v,mid+.095*s,.059*v,.07*s,.035,.015,j%2?bright:gold)
 }
 for(let t of [1,-1]){
   for(let s of [1,-1]){
     let r=(x,h,dy=0)=>[x*s,mid+t*h,dy]
     curl([r(.02,.16),r(.12,.245),r(.185,.218),r(.195,.164),r(.138,.159),r(.155,.19)],.006)
     curl([r(.226,.015),r(.196,.129),r(.12,.178),r(.097,.138),r(.132,.124)],.009,gold)
     curl([r(.043,.185),r(.067,.256),r(.15,.281),r(.168,.261),r(.142,.254)],.008)
     curl([r(.02,.298),r(.109,.34),r(.16,.313)],.006,dark)
     curl([r(.008,.156),r(.019,.22),r(.053,.238),r(.069,.221),r(.049,.211)],.005)
     curl([r(.264,.029),r(.25,.12),r(.222,.13),r(.21,.088),r(.237,.096)],.007)
     petal(.003*s,mid+t*.212,.061*s,t*.118,.032,.017,bright)
     petal(.145*s,mid+t*.08,.066*s,t*.038,.026)
     // Sprigs along the edge of each side rail.
     for(let j=0;j<4;j++){
       const a=t*(.079+j*.2),x=s*.317*cos(a),y=mid+.394*sin(a)
       petal(x,y,.066*s*cos(a),.114*t,.047,.004,bright)
     }
   }
 }
 for(let s of [1,-1]){
    curl([[s*.093,mid],[s*.133,mid+.013],[s*.20,mid-.022],[s*.25,mid+.03],[s*.229,mid+.067],[s*.194,mid+.057],[s*.205,mid+.037]],.009)
    curl([[s*.031,1.354],[s*.104,1.403],[s*.163,1.38],[s*.181,1.323],[s*.206,1.305],[s*.227,1.342],[s*.205,1.352],[s*.203,1.329]],.024,gold,22)
    curl([[0,1.375],[s*.028,1.449],[s*.094,1.472],[s*.106,1.443],[s*.088,1.432],[s*.079,1.447]],.018,bright,16)
    curl([[s*.338,.93],[s*.377,1.016],[s*.352,1.113],[s*.381,1.156],[s*.404,1.131],[s*.388,1.119]],.024)
    curl([[s*.342,1.071],[s*.333,1.197],[s*.296,1.225],[s*.278,1.187],[s*.304,1.182],[s*.304,1.203]],.022)
    for(let i=0;i<3;i++){
       let a=i*.37+.093
       petal(.009*s,1.404,.137*s*sin(a),.126*cos(a),.061,.017,i%2?gold:bright)
    }
    ellipsoid(bright,...where(s*.24,1.273,.016),.033,.039,.031,8,5)
    ellipsoid('golRipple',...where(s*.24,1.273,.035),.019,.026,.021,8,5)
    path(gold,[[.256*s,.416,-.171],[.254*s,.591,-.187],[.222*s,.731,-.214],[.266*s,1.02,-.232]],.029,13,8,true)
 }
 ellipsoid(gold,...where(0,1.46,.025),.037,.062,.032,9,6)
}

function chair(){
 // A high, narrow seat with upholstery rising above an
 // undulating apron. The back sits in a shallow mortise.
 back()
 function rim(u,w,y){
   let t=u*tau
   let z=.267+w,x=.362+w
   let r=sin(t)**4+cos(t)**4
   return [x*sin(t)*r**(-.25),y,z*cos(t)*r**(-.25)]
 }
 for(let [m,y0,y1,r0,r1,k] of [[dark,.396,.446,-.015,.009,.039],[bright,.394,.402,-.012,-.012,.039],[gold,.429,.465,.006,.012,0],[bright,.462,.476,.014,.013,0],['golRipple',.472,.546,.006,.001,0],[gold,.486,.495,.012,.014,0]]){
    surface(m,52,3,(u,v)=>rim(u,mix(r0,r1,v),mix(y0,y1,v)-k*cos(u*tau*6)**2*(y0<.3961&&y1>.411?1-v:1)))
 }
 surface('golRipple',52,8,(u,v)=>{
    let r=.998-v*.997
    const [x,y,z]=rim(u,.001,.541+.04*abs(sin(PI*.5*v))**.69)
    return [x*r,y,z*r]
 })
 ellipsoid(oxide,0,.408,0,.387,.056,.284,21,7)
 for(let i=0;i<6;i++){
    const a=i/6,p=rim(a,.016,.405)
    group(...p,atan2(1.4*p[0],p[2]),()=>{
      ellipsoid(bright,0,0,0,.037,.039,.013,9,6)
      ellipsoid('golRipple',0,0,.012,.021,.029,.009,8,5)
      for(let f of [-1,1])path(gold,[[f*.007,-.036,.012],[f*.031,-.019,.01],[f*.043,.015,.003],[f*.029,.035,.008]],.009,8,5)
    })
 }
 for(let s of [1,-1]){
    for(let t of [1,-1])group(.301*s,0,.196*t,atan2(s,t),()=>{
       // Cabriole legs, feet and acanthus at the knee.
       let S=[[0,.019,.05],[0,.018,.029],[0,.043,.016],[0,.204,.012],[0,.291,.039],[0,.348,.052],[0,.405,.01],[0,.431,-.008]]
       path(gold,S,u=>.02+.018*max(0,sin((u-.39)*5))+.007*cos(u*23),17,10,true)
       for(let f of [-1,0,1]){
         path(bright,S.map(([x,y,z])=>[.013*f,y,z+.014]),.005,12,5)
         path(bright,[[0,.267,.052],[f*.022,.315,.079],[f*.038,.371,.072],[f*.029,.418,.048],[0,.44,.027]],u=>.006+.007*sin(u*PI),11,5)
       }
       ellipsoid(gold,0,.026,.032,.032,.025,.042,9,5)
       ellipsoid(dark,0,.372,.056,.032,.049,.027,9,6)
       ellipsoid(bright,0,.333,.077,.017,.037,.012,8,5)
    })
    group(s*.284,0,0,0,()=>{
      // Scroll and fluted rest terminate in two downward volutes.
      let L=[[0,.456,.154],[0,.567,.123],[0,.641,.113],[0,.69,.154],[0,.756,.162]]
      path(dark,L,t=>.041-.015*sin(t*PI),13,8,true)
      for(let j of [-1,1])path(bright,L.map(([x,y,z])=>[x+j*.02,y,z+.014]),t=>.009+.004*cos(t*2*PI),12,5)
      const S=[[0,.746,.245],[0,.761,.227],[0,.738,.205],[0,.721,.242],[0,.748,.272],[0,.786,.247],[0,.785,.199],[0,.765,.081],[0,.763,-.022],[0,.79,-.138],[0,.856,-.188],[0,.889,-.196]]
      path(gold,S,t=>.012+.029*t,34,8,true)
      for(let j of [-1,1]){
          path(bright,S.map(([x,y,z],i)=>[j*(.014+.0016*i),y+.006,z]),.007,23,5)
          path(oxide,S.slice(5).map(([x,y,z])=>[j*.025,y-.011,z]),.011,23,5)
          for(let i=0;i<13;i++){
             const [x,y,z]=sample(S,.531+i*.03)
             ellipsoid(palest,j*.029,y+.004,z,.006,.014,.009,5,4)
          }
      }
      path(gold,L.slice(2).concat([[0,.713,.127],[0,.713,.095],[0,.666,.044],[0,.652,.066],[0,.677,.077],[0,.686,.042]]),.013,12,5)
    })
 }
}

function textile(s){
 // Drawn curtains, gathered nearly two thirds of the way down. The
 // sliders are attached to the second brass rail under the arch.
 let z0=s>0?12.057:16.305
 const x0=33.183
 const f=(u,v)=>{
    let t=(v-.351)
    const pinch=.093+.193*(1-Math.exp(-14*t*t))
    const edge=sin(t*PI*1.59)
    const a=tau*(u*5.43+.103*sin(13*u+5*v)+.071*sin(18*u-2*v))
    const w=(.021+.017*sin(PI*v)+.008*edge)*(.46+5.99*pow(abs(pinch),1.25))
    let z=z0+s*((u-.31)*pinch+.063*edge+.008*cos(a))
    let x=x0+(w*sin(a)+.021*sin(6*u)*sin(v*PI))*(1-.893*pow(clamp(v),17))-.016+v*.015
    let y=mix(4.742+.016*sin(a)+.012*(u-.5),6.83-.009*(z-14.182)+.007*cos(a),v)
    return [x,y,z]
 }
 // Pigment darkens where indirect light cannot reach the fold.
 const T=(u,v)=>tau*(u*5.43+.103*sin(13*u+5*v)+.071*sin(18*u-2*v))
 grid('golRipple',91,36,(u,v)=>{
   let a=minus(f(u+.0001,v),f(u-.0001,v)),b=minus(f(u,v+.0001),f(u,v-.0001))
   let n=unit(s<0?crossP(b,a):crossP(a,b))
   return [f(u,v),n,.928*u-.017*sin(T(u,v)),v*2.124]
 },s<0)
 for(let i=0;i<5;i++){
    let L=t=>{let u=(i+.721)/5.43;for(let k=0;k<6;k++)u+=(i+.721-T(u,t)/tau)/5.43*.82;return f(u,t)}
    scroll('golPiping',L,t=>.003+.003*sin(PI*t),24,4)
 }
 for(let u of [0,.991])for(let ds of [0,.007])scroll(ds?'golPiping':'braid',t=>f(u+ds,t),ds?.003:.005,35,5)
 for(let v of [.008,.018,.982])scroll('braid',t=>f(t,v),.003,50,4)
 const p=f(.5,.353)
 for(let j of [-2,-1,0,1,2]){
   const c=t=>plus(p,[.048*sin(t*tau),.0078*j+.009*cos(t*tau),.069*cos(t*tau)])
   scroll(j%2?'braid':'velvetsouth',c,.006,21,5)
 }
 for(let j of [0,1,2,3,4,5,6]){
    let z=f((j+.414)/7,1)[2]
    for(let d of [-1,1])rod(gold,[x0+.016*d,6.862-.009*(z-14.182),z],[x0,6.818-.009*(z-14.182),z],.0035,6)
    group(x0,6.862-.009*(z-14.182),z,PI/2,()=>scroll(bright,t=>[0,.019*cos(t*tau),.019*sin(t*tau)],.004,11,5))
 }
 for(let j of [0,1]){
    let [x,y,z]=plus(p,[-.033,.009,s*.051]),length=j?.226:.269
    const fn=t=>[x-.053*sin(PI*t*.606)+.023*j,y-t*length,z+s*(.057*sin(PI*t*.74)+.031*j)]
    scroll('braid',fn,.0048,13,5)
    group(...fn(1),0,()=>{
      cast('braid',[[-.096,.016],[-.031,.011],[-.023,.009],[-.017,.014],[-.008,.015],[0,.005]],16,false,.12,6)
      cyl(gold,0,-.027,0,.012,.006,13)
      disk('velvetsouth',0,-.095,0,.016,12,false)
    })
 }
}
function post(x,z,h=.88){
 group(x,F,z,0,()=>{
   let m='golSheen'
   cast(m,[[0,.101],[.002,.112],[.016,.115],[.024,.104],[.032,.052],[.041,.028],[.051,.021],[h-.086,.019],[h-.073,.026],[h-.01,.025],[h,.016],[h,.002]],18,true)
   cyl(oxide,0,h-.067,0,.033,.012,14,'')
   cyl(bright,0,h-.011,0,.027,.008,16)
   cyl(m,0,h-.079,0,.044,.008,13)
 })
 return [x,F+h-.068,z]
}
function rope(a,b,d,m='golPiping',r=.013){
 const p=minus(b,a),X=unit(crossP(p,UP))
 const f=(u,v)=>{
   let s=.5-.5*cos(PI*u),rad=PI*v*2
   let A=interp(a,b,s)
   // Use an analytic catenary-like curve with a flatter bottom.
   A[1]-=d*sin(PI*u)
   let T=unit(plus(mul(p,sin(PI*u)),[0,-2*d*cos(PI*u),0]))
   let Z=crossP(T,X)
   let q=r*(1+.127*sin(3*rad-27*tau*u))
   return plus(A,plus(mul(X,q*cos(rad)),mul(Z,q*sin(rad))))
 }
 surface(m,63,9,f,true,(u,v)=>[u,v*.118])
 for(let u of [0,1]){
    let a=f(u,.2),b=f(u?.94:.06,.2)
    rod(dark,a,b,.015,7,.013,true)
 }
}
function barriers(){
 const p=[post(31.687,12.246,.997),post(32.139,12.271,.977),post(32.944,12.259,.901)]
 const q=[post(31.685,16.12,.937),post(32.149,16.041,.931),post(32.221,15.486,.91),post(33.044,15.508,.912),post(33.086,15.981,.901)]
 for(let i=1;i<p.length;i++)rope(p[i-1],p[i],.578+i*.029)
 for(let i=1;i<q.length;i++)rope(q[i-1],q[i],[0,.71,.682,.249,.381][i])
}

function sideCover(){
 // Low green table against the north pier and projecting sloped box.
 group(35.081,F,11.916,-.008,()=>{
   const w=.632,h=.603,d=.69
   for(let i of [-1,1])for(let j of [-1,1]){
      const x=i*(w-.109)*.5,z=j*(d-.109)*.5
      box('walnut',x,h*.5,z,.041,h,.043)
      box('rood',x+.004,.026,z,.044,.052,.045)
      box('walnut',0,h-.049,z,w-.129,.082,.052)
      box('walnut',x,h-.049,0,.044,.082,d-.111)
      box('rood',0,.192,z,w-.121,.026,.024)
   }
   box('walnut',0,h-.021,0,w,.047,d,'T')
   plane('golDamask',0,h+.004,0,w+.016,d+.016,.092)
   for(let n=0;n<4;n++){
     group(0,0,0,n*PI/2,()=>{
       let D=n%2?w:d,W=n%2?d:w
       const drape=(u,v)=>{
         let k=.5-u
         let a=.32+.115*pow(2*abs(k),6)+.026*sin(11*k)
         let t=(1-v)
         let z=D*.5+.007+t*(.045+.013*sin(10*PI*u+.151*t)+.046*k**2)
         let x=(u-.5)*(W+.016+.169*t)
         return [x,h+.004-t*a,z]
       }
       surface('golDamask',39,13,drape)
       surface('braid',39,3,(u,v)=>plus(drape(u,.034+.129*v),[0,0,.003]))
       for(let i=1;i<39;i++)rod('braid',drape(i/39,.037),plus(drape(i/39,0),[.003,-.025,.006]),.0024,4)
     })
   }
   box('walnut',0,h+.029,.064,.352,.045,.34)
   box('calRedWood',0,h+.101,.041,.344,.122,.276)
   box('rood',0,h+.161,.041,.351,.019,.292)
   box('calRedWood',0,h+.178,.041,.331,.013,.277)
   box(oxide,0,h+.187,.069,.15,.005,.009)
   box(dark,0,h+.122,.181,.038,.057,.013)
   sphere(bright,0,h+.12,.191,.009,7,4)
 })
}

