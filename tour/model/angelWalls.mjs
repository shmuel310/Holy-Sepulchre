import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {keepGrid} from './geom.mjs'
import {course,cat,bead,section,sheet,ease} from './shrineKit.mjs'
import {leafScroll,patera} from './ornament.mjs'
import {innerGate,urnRelief} from './chapelCarving.mjs'
import {ports,chapelDatum,innerWall,colonnettes,pedestal} from './measures.mjs'

const iv='shrineIvory',dust='shrineAsh',edge='shrineSeam',pearl='shrinePearl'
const red='chapelInlay',brown='shrineHoney',mild='caseRose',gold='shrineGold'
// The twelve axes marked on the plan give the position of the supports.
// The facing at the two western shafts projects beyond those axes. Its
// offset, the heights, capitals and pedestals are photographic estimates.
function footing(){
 const levels=[
   [.095,.167,dust],[.141,.167,iv],[.148,.16,dust],[.151,.142],
   [.161,.142],[.166,.149],[.188,.149],[.197,.142,dust],
   [.199,.127],[.209,.125],[.216,.137],[.231,.14],[.238,.133,dust],
   [.25,.119],[.266,.117],[.277,.124],[.291,.124],[.297,.11]]
 for(let j=0;j<levels.length-1;j++){
   let [h,r,m]=levels[j],[k,t]=levels[j+1]
   course(m||iv,[[h,r],[k,t]],{radius:.003,steps:2})
 }
 course(dust,[[.293,.109],[.856,.109],[.865,.12]],{radius:.007,steps:3})
 for(let a of [0,PI/2,-PI/2])group(0,0,0,a,()=>{
   box(iv,0,.573,.111,.183,.535,.012,'K',.135)
   for(let f of [1,-1])rod(pearl,[.092*f,.313,.116],[.092*f,.833,.116],.0039,6)
   for(let y of [.311,.834])rod(pearl,[-.093,y,.116],[.093,y,.116],.0039,6)
 })
 course(edge,[[.847,.116],[.854,.121],[.871,.137],[.88,.137]])
 course(brown,[[.876,.14],[.886,.153],[.9,.158],[.914,.159],[.923,.154]])
 course(red,[[.923,.154],[.93,.146],[.935,.146],[.938,.135],[.95,.135],[.961,.13]],{cap:'T'})
 course(mild,[[.933,.148],[.936,.148],[.94,.144],[.943,.131]])
 // Silvered foot rings, the lower one projecting over the marble.
 profile('chased',0,0,0,[[.957,.09],[.966,.09],[.973,.084],[.978,.08],
   [.982,.071,'caseIron'],[.989,.071],[.995,.077],[1.001,.076],[1.008,.064],
   [1.016,.064],[1.021,.066],[1.027,.062]],22)
}
function head(){
 profile(iv,0,0,0,[[3.278,.051],[3.282,.06],[3.294,.063],[3.307,.059,dust],[3.315,.059],
  [3.318,.074],[3.338,.074,dust],[3.342,.065],[3.408,.064],[3.48,.081],
  [3.528,.097],[3.535,.095,edge],[3.553,.095],[3.563,.108]],18)
 // Two offset ranks of curling leaves. A shallow rib folded back over
 // the cup keeps their silhouettes distinct when looking up the shaft.
 for(let level=0;level<2;level++)ring(0,0,0,0,8,()=>{
  let y=3.337+.069*level,h=level?.149:.116,w=level?.033:.022
  const leaf=(s,t)=>{
    let u=2*s-1,a=t*PI,q=.16+.84*pow(max(0,sin(a)),.687)
    let end=ease(.63,1,t)
    return [w*q*u*(.961+.1*cos(22*t)),y+h*(t*1.261-.355*end),
      .055+level*.017+.012*q*(1-abs(u))+.044*t*t-.003*cos(u*3*PI)*q]
  }
  sheet(level?iv:pearl,6,7,leaf)
  bead(iv,t=>plus(leaf(.5,t),[0,0,.002]),.0038,7,4)
 },level*PI/8)
 ring(0,0,0,.083,4,()=>{
   for(let s of [1,-1])bead(iv,[[.007*s,3.458,-.007],[.032*s,3.507,.012],[.079*s,3.537,.019],
    [.096*s,3.514,.022],[.087*s,3.495,.024],[.073*s,3.497,.024],[.074*s,3.508,.023]],
    t=>.01-.006*t,13,6)
   ellipsoid(pearl,0,3.515,.021,.014,.019,.01,7,4)
 })
 course(dust,[[3.541,.098],[3.552,.104],[3.572,.108],[3.59,.123],[3.607,.123]],{cap:'B'})
 course(iv,[[3.6,.124],[3.614,.131],[3.647,.131],[3.655,.143]],{cap:'T'})
}
function shaft(edge=false){
 footing()
 const q=edge?.869:1
 keepGrid(10,1,()=>profile(pearl,0,0,0,[[1.009,.061*q],[1.124,.0615*q],[1.819,.061*q],[2.45,.058*q],[3.249,.054*q],[3.29,.054*q]],24))
 if(edge)profile(iv,0,0,0,[[3.254,.045],[3.269,.048],[3.281,.053]],18)
 head()
}
// Thin polychrome panel beside the shaft. Narrow inlaid lines down
// either side, cross in a circlet, a second flourish above the arch.
function borders(x,z,w){
 for(let f of [-1,1]){
   const p=x+(w-.052)*.5*f
   box(iv,p,2.262,z,.077,2.611,.026,'K')
   for(let r of [-1,1]){
    box(red,p+.031*r,1.262,z+.015,.004,.491,.004)
    box(red,p+.031*r,2.084,z+.015,.004,.897,.004)
    box(red,p+.031*r,3.097,z+.015,.004,.921,.004)
   }
   for(let y of [1.57,2.579]){
     bead(red,t=>[p+.048*sin(t*tau),y+.048*cos(t*tau),z+.014],.0027,18,5)
     box(red,p,y,z+.014,.009,.067,.005)
     box(red,p,y,z+.014,.062,.011,.005)
     for(let v of [-1,1])box(red,p+.03*v,y,z+.014,.005,.021,.005)
   }
   for(let j of [0,1,2]){
    const h=2.774+j*.257
    leafScroll(red,p,h,z+.014,.075,.021,.119*f,.108)
    for(let g of [-1,1])leafScroll(red,p+.013*g,h,z+.015,.046,.017,.287*g,.109*g)
   }
   for(let y of [1.016,2.521,2.644]){
    box(red,p,y,z+.014,.061,.006,.004)
    box(red,p,y+(y<1.5?.034:y>2.6?.023:-.029),z+.014,.009,.063,.004)
   }
 }
}
function standard(i,X,Z,axis){
 const corner=[1,4,7,10].includes(i)
 group(X,0,Z,axis,()=>{
   const w=corner?.313:.343
   box(dust,0,2.291,-.109,w+.012,2.695,.192,'K')
   box(iv,0,2.287,-.082,w-.079,2.672,.139,'K')
   borders(0,-.007,w)
   for(let f of [-1,1])box(edge,f*(w+.027)*.5,2.287,-.042,.009,2.682,.052,'K')
   if(i===0||i===11){
    // With the visible shaft on the plan axis its two outlines disagree
    // by up to 46 px in the angled views. Retain the backing alignment
    // and project a facing, steered by the southern shaft outlines. The
    // north return is less well seen and is reflected across the door.
    const f=i===11?1:-1
    box(iv,.012*f,2.263,.019,.263,2.616,.116,'K')
    box(dust,.122*f,2.264,.034,.032,2.614,.082,'K')
    box(iv,.137*f,2.265,.031,.046,2.614,.075,'K')
    rod(edge,[.074*f,.96,.079],[.074*f,3.57,.079],.003,7)
    group(.017*f,0,.089,0,()=>shaft(true))
    box(iv,.011*f,3.623,.11,.332,.057,.244)
   }else shaft()
   box(iv,0,3.646,.018,w+.033,.037,.257)
   box(dust,0,3.668,.018,w+.076,.018,.289)
   box(iv,0,3.696,.021,w+.08,.045,.308)
 })
}
// Blind panels have a slightly ogival head, pointed pendant and two
// opposed curls. The aperture is cut separately through the stone skin.
function bay(mid,half,spring=1.909,z=.002,large=false){
 const r=min(.168,half*.937)
 group(mid,0,z,0,()=>{
  const top=spring+r
  const arch=(s,d)=>[(half+d)*(2*s-1),spring+r*(large?.66:1)*pow(max(0,1-(2*s-1)**2),large?1.87:.59)+d,.009+.211*d]
  for(let [d,material,w] of [[0,edge,.0045],[.007,iv,.007],[.013,dust,.004]]){
    bead(material,t=>arch(t,d),w,24,6)
    for(let f of [1,-1]){
     let u=f*(half+d)
     rod(material,[u,.956,.009],[u,spring+d,.009+.211*d],w,6)
    }
  }
  for(let f of [-1,1]){
    const x=(half+.027)*f
    const curl=(p,y,d)=>bead(dust,p.map(([u,v])=>[x+u*f,y+v,.011]),d,15,6)
    curl([[-.012,-.139],[.017,-.099],[.033,-.031],[.021,-.004],[-.004,.008],[-.014,-.018],[.003,-.026],[.008,-.016]],spring,.008)
    leafScroll(iv,x,spring+.019,.011,.094,.046,.365*f,-.076*f)
    leafScroll(iv,x,spring-.011,.018,.097,.026,2.83*f,-.159*f)
    leafScroll(iv,x,spring+.027,.01,.079,.038,-.499*f,-.036*f)
    leafScroll(iv,x,.968,.019,.074,.035,.396*f,.411*f)
    if(!large){
     bead(dust,[[.009*f,top-.021,.018],[.056*f,top-.081,.017],[.061*f,top-.127,.017],[.043*f,top-.179,.014],[.027*f,top-.169,.014]],.0065,14,6)
     leafScroll(iv,.013*f,top-.111,.018,.09,.028,2.753*f,-.07*f)
    }
  }
  if(!large){
    ellipsoid(dust,0,top-.102,.017,.036,.043,.009,12,7)
    ellipsoid(iv,0,top-.102,.022,.03,.033,.01,12,7)
    for(let j=-1;j<2;j++)leafScroll(pearl,0,top-.128,.032,.053,.018,j*.628,.146*j)
    ellipsoid(edge,0,top-.17,.023,.01,.034,.011,8,4)
  }
 })
}

// Set in from the broad courses of the cornice and the high plinth.
function bands(w,dx=0,low=true){
 const stip=low?[
  [.092,.145,.104,dust],[.145,.161,.097,iv],[.161,.183,.084,iv],[.183,.201,.072,dust],
  [.201,.221,.082,iv],[.221,.236,.073,iv],[.236,.259,.054,dust],[.259,.283,.063,iv],
  [.283,.864,.046,iv],[.851,.877,.058,dust],[.872,.889,.071,brown],
  [.887,.908,.098,red],[.907,.919,.103,mild],[.919,.934,.082,red],[.934,.947,.076,brown],[.947,.96,.069,mild]
 ]:[]
 for(let [a,b,z,m] of [...stip,[3.619,3.636,.061,iv],[3.636,3.651,.072,edge],
    [3.651,3.688,.081,pearl],[3.688,3.718,.098,iv],[3.718,3.735,.091,brown],[3.735,3.802,.097,dust],
    [3.802,3.817,.103,iv],[3.817,3.84,.123,iv],[3.84,3.856,.141,dust],[3.856,3.891,.162,iv]]){
   const half=w*.5+z*.515
   block(m,-half,half,a,b,-.052,z+dx,'K',.327)
 }
 for(let [y,z,r,m] of [[3.684,.084,.01,pearl],[3.731,.093,.013,iv],[3.811,.113,.009,iv],
   [3.862,.149,.015,pearl],...(low?[[.187,.077,.013,iv],[.914,.097,.009,mild],[.889,.081,.009,red],[.945,.069,.008,red]]:[])]){
    rod(m,[-w*.5-z*.396,y,z+dx],[w*.5+z*.396,y,z+dx],r,8)
 }
 if(low){
   const n=ceil(w/.604)
   for(let j=0;j<n;j++){
    let x=(j-(n-1)*.5)*(w/n)
    tint(.962+.037*sin(113*j),()=>panel(iv,x,.571,.047,w/n-.004,.552,.134,[x,.295,x+w/n,.847]))
   }
 }
}
// Face and bore meet along the same 48 radial cuts. Paint only the
// weathered stone around the port and the iron rim. No texture covers
// the opening through which the Holy Light is passed.
export function aperture(m,x0,x1,y0,y1,z,c,outer=false,offset){
 const [x,h,_,rx,ry]=c,d=rx*(outer?1.112:1.166),D=ry*(outer?1.117:1.146)
 // Keep the finish continuous over four surrounding stretches of stone.
 const patch=(a,b,p,q)=>{
   if(a<b&&p<q)panel(m,(a+b)/2,(p+q)/2,z,b-a,q-p,.172,[a,p,b,q])
 }
 patch(x0,x-d,y0,y1);patch(x+d,x1,y0,y1);patch(x-d,x+d,y0,h-D);patch(x-d,x+d,h+D,y1)
 keepGrid(24,2,()=>{
  grid(m,48,4,(s,t)=>{
    const u=cos(tau*s),v=sin(tau*s),l=1/max(abs(u),abs(v))
    let a=u*mix(rx,d*l,t),b=v*mix(ry,D*l,t)
    let p=[x+a,h+b,z]
    return [p,[0,0,1],p[0],p[1]]
  },true)
 })
 if(outer){
   bead('iron',t=>[x+rx*cos(t*tau),h+ry*sin(t*tau),z+.003],.007,48,6)
 }else{
   const section=[[1.085,.001],[1.013,.004],[1,.0049],[.982,.003],[.977,-.009],[.966,-.011],[.94,-.063]]
   sheet('portPatina',48,12,(s,t)=>{
     const i=min(5,floor(t*6)),a=interp2(section[i],section[i+1],t*6-i)
     const k=max(0,-a[1]/offset[2])
     return [x+offset[0]*k+(rx+k*offset[3])*a[0]*cos(s*tau),h+offset[1]*k+(ry+k*offset[4])*a[0]*sin(s*tau),z+a[1]]
   },false,(p,s,t)=>{
     let f=1.063-.376*t
     return [.514+f*.413*cos(s*tau),.485+f*.397*sin(s*tau)]
   })
   bead('iron',t=>[x+(rx-.002)*cos(t*tau),h+(ry-.002)*sin(t*tau),z+.005],.0026,48,6)
   // Joints visible in the close-up of the opening.
   for(let f of [-1,1]){
    rod(dust,[x+f*.19,h+.214,.002],[x+f*.104,h+.211,.002],.0018,4)
    if(f<0)rod(edge,[x-.084,h+.116,.002],[x-.092,h+.217,.002],.0014,4)
    rod(edge,[x+f*.042,h-ry,.002],[x+f*.044,.959,.002],.0015,4)
   }
 }
}
const interp2=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const around=(c,s)=>[c[0]+c[3]*cos(tau*s),c[1]+c[4]*sin(tau*s),c[2]]
function throughChannel({inside:a,outside:b,side}){
 for(let [l,r,m] of [[0,.072,'iron'],[.072,.181,'grille'],[.181,.664,'charcoal'],[.664,.936,'smoke'],[.936,1,'iron']]){
   keepGrid(24,2,()=>sheet(m,48,5,(s,t)=>{
     let f=mix(l,r,t)
     return interp(around(a,s),around(b,s),f)
   },side>0,(p,s,t)=>[s*tau*.151,mix(l,r,t)*.87]))
 }
}
function longWall(j){
 const e=ports[j],a=e.inside,f=e.side
 throughChannel(e)
 const X=1.536,w=2.226,px=(X-a[0])*f
 group(X,0,a[2],f>0?PI:0,()=>{
   let d=e.outside.map((q,i)=>q-a[i])
   aperture(iv,-w*.5,w*.5,.089,3.905,0,[px,a[1],0,a[3],a[4]],false,[-f*d[0],d[1],abs(d[2]),d[3],d[4]])
   block(dust,-1.166,1.166,.071,1.121,-.413,-.015,'FKBT')
   block(dust,-1.166,1.166,1.694,3.904,-.413,-.015,'FKBT')
   block(dust,f>0?-.559:-1.166,f>0?1.166:.559,1.12,1.695,-.413,-.015,'FKBT')
   // Outer port inclines eastwards. Keep the eastern face of this
   // backing away from the channel, all the way to the surface.
   bands(w)
   bay(px,.176,1.852)
   bay(f*.076,.304,1.906,.002,true)
   bay(f*.842,.138,1.867)
   urnRelief(f*.846,.365)
 })
}
function shortWall(i){
 let [a,b]=innerWall[i],[c,d]=innerWall[i+1]
 const corner=i%2===0
 const f=i===1||i===7?1:-1
 link(a,b,c,d,w=>{
   const z=corner?-.112:0,wide=corner?w+.211:w+.066
   block(iv,-wide*.5,wide*.5,.061,3.907,z-.241,z,'BTK')
   group(0,0,z,0,()=>{
     bands(wide)
     if(!corner){
       let x=f*(w/2-.221)
       bay(x,.139,1.894)
       urnRelief(x,.366)
       for(let g of [1,-1]){
         box(dust,x+.181*g,2.33,.003,.006,2.637,.009)
         box(iv,x+.184*g,2.336,.007,.009,2.623,.01)
       }
     }
   })
 })
}
// The standard is aligned to its own facet, including the small
// departures from a right angle on the west side.
export function angelWalls(){
 for(let i of [1,2,4,5,7,8,10,11])shortWall(i)
 for(let j of [0,1]){
   let f=j===0?-1:1
   longWall(j)
   // Preserve both jambs and keep the reveals clear of the outer recess.
   block(dust,2.973,3.239,.079,3.905,f*1.173-.6335,f*1.173+.6775,'B')
   tag('packing',()=>block('rosa',3.2315,3.7285,.079,5.061,f*1.483-.7795,f*1.483+.7995,'B'))
 }
 for(let i=0;i<12;i++){
   const j=[1,2,3,3,4,5,7,8,9,9,10,11][i]
   const [a,b]=innerWall[j],[c,d]=innerWall[j+1]
   standard(i,...colonnettes[i],atan2(b-d,c-a))
 }
 group(2.965,0,.023,-PI/2,()=>bands(1.48,.013,false))
 group(-.054,0,.033,PI/2,()=>bands(1.473,.021,false))
 innerGate()
}

