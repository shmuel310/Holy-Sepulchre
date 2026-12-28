import {cutRing,cutDome,PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
// Lead roofs, dressed stone drums and the two distinct intradoses.
export function leadRoof(r,y,h,n=72,opening=0,mat='leadSheet'){
 const span=Math.acos(opening/r),big=r>9,rows=big?11:12,segments=rows*4
 const f=(a,b,d=0)=>[sin(a)*(r+d)*cos(b),y+(h+d)*sin(b),cos(a)*(r+d)*cos(b)]
 const norm=(a,b)=>unit([sin(a)*h*cos(b),sin(b)*r,cos(a)*h*cos(b)])
 // The Rotunda has level cross joints. The Catholicon has alternate
 // staggered vertical strips on the smaller radius.
 for(let i=0;i<n;i++){
  const A=tau*i/n,B=tau*(i+1)/n,key=rand(.956,1.037),seed=i*2.4979
  const start=big||!(i%2)?0:-2,roll=big?.026:.022
  let side=floor(rand(0,6))
  for(let j=start;j<segments;j+=4){
    const l=max(0,j),m=min(segments,j+4)
    const k=.995+.035*cos(seed+j*1.367)-.082*(l===0)-.033*(l===4)
    const row=((j-start)/4+side)%6
    tint(key*k,()=>grid(mat,2,m-l,(s,t)=>{
      let a=mix(A,B,s),b=mix(l,m,t)*span/segments,u=(mix(l,m,t)-j)/4
      let v=unit(plus(norm(a,b),mul([cos(a),0,-sin(a)],.054*(s-.5)+.024*sin(seed+9*b))))
      return [f(a,b,.014*(1-u)+.0028*sin(s*PI)*sin(seed+18*b)),v,(s+i%8)/8,(row+u)/6]
    }))
    if(l>0)grid('roofedge',2,1,(s,t)=>{
      let a=mix(A,B,s),b=l*span/segments-.0006*(1-t)
      return [f(a,b,.014*t),norm(a,b),s,t*.017]
    })
  }
  grid('roll',4,segments,(s,t)=>{
   let b=t*span,k=PI*s,rn=roll*(.63+.37*cos(b))
   let p=f(A,b,rn*1.32*sin(k)+.009),off=cos(k)*rn
   p[0]+=cos(A)*off;p[2]-=sin(A)*off
   return [p,unit(plus(mul([cos(A),0,-sin(A)],cos(k)*.88),mul(norm(A,b),sin(k)+.21))),s*.13,t*h]
  },true)
 }
 tube('lead',0,y-.13,0,r+.085,r+.085,.19,n)
 tube('roofedge',0,y,0,r+.125,r+.065,.115,n)
 tube('seam',0,y-.092,0,r+.307,r+.117,.108,n)
}
function trefoilCross(y,h,w,t){
 group(0,y,0,0,()=>{
  const ybar=h*.64
  cruciform('gold',0,0,0,h,w,t)
  for(let j=0;j<=2;j++){
    const a=(j-1)*PI/2,dx=sin(a),dy=cos(a)
    let L=j==1?h-ybar:w*.5
    for(let i=-1;i<=1;i++){
      let u=L+.13*t-abs(i)*t*.96,v=i*t*.998,x=dx*u+dy*v,Y=ybar+dy*u-dx*v
      rod('gold',[x,Y,-t*.51],[x,Y,t*.51],t*.76,12,t*.76,true)
    }
  }
  for(let f of [-1,1]){
   let d=f*t*.553
   box('brass',0,ybar*.728,d,t*.319,h*.887,t*.117,'K')
   box('brass',0,ybar,d,w*.927,t*.34,t*.117,'K')
   rod('gold',[0,ybar,d],[0,ybar,d+f*t*.23],t*.87,19,t*.626,true)
  }
 })
}
// Position and base width traced from the stair on Plate II (1935).
// Four image stations constrain the shape of the lantern and the cross.
// The hatch, risers, curved haunch and railing follow the photographs
// from the southwest and from the Redeemer tower. All heights estimated.
const eaves=21.958,skinR=11.732,riseOuter=13.207,walk=16.201
function accessHatch(){
 group(0,0,0,.582,()=>{
  const P=eaves,D=12.087
  // Four fielded panels in a lead-clad door. Folded triangular hood.
  box('roofedge',0,P+1.093,11.681,1.352,2.22,.798,'KB')
  box('night',0,P+1.001,D,1.013,2.042,.047,'K')
  box('hatch',0,P+.987,D+.049,.831,1.953,.068)
  for(let f of [-1,1]){
   let x=f*.192
   for(let [a,b] of [[.104,1.57],[1.633,1.897]]){
     box('lead',x,P+(a+b)*.5,D+.091,.337,b-a,.032,'K')
     box('hatch',x,P+(a+b)*.5,D+.115,.306,b-a-.055,.037,'K')
     for(let g of [-1,1])box('roll',x+.145*g,P+(a+b)*.5,D+.137,.018,b-a-.058,.018,'K')
   }
   box('slate',f*.589,P+1.066,D+.052,.193,2.142,.267,'KB')
   box('roofedge',f*.523,P+1.031,D+.19,.061,2.067,.057,'K')
   box('seam',f*.67,P+1.057,D+.173,.032,2.097,.027,'K')
   let peak=[0,P+2.52,D+.286],corner=[.834*f,P+2.16,D+.286]
   for(let i of [0,1]){
     let back=q=>[q[0],q[1]-i*.041,11.157]
     quad(i?'roofedge':'seam',peak,corner,back(corner),back(peak))
   }
   rod('seam',peak,corner,.049,7)
   rod('roofedge',[0,P+2.386,D+.241],[.751*f,P+2.069,D+.241],.044,6)
   rod('lead',[.038*f,P+2.381,D+.25],[.038*f,P+2.142,D+.25],.017,6)
  }
  box('roofedge',0,P+2.105,D+.117,1.409,.175,.227)
  box('lead',0,P+2.061,D+.254,1.067,.043,.052)
  tri('slate',[-.824,P+2.152,D+.227],[.824,P+2.152,D+.227],[0,P+2.532,D+.227])
  rod('bronze',[0,P+2.236,D+.211],[0,P+2.236,D+.286],.125,16,.094,true)
  rod('brass',[0,P+2.231,D+.291],[0,P+2.231,D+.314],.094,16,.084,true)
  cruciform('iron',0,P+2.164,D+.316,.146,.084,.013)
  sphere('brass',.316,P+.953,D+.164,.029,8,5)
  // Support with a shallow arch. The landing and the projecting stair
  // are carried on one sloping web, a stone tread on each step.
  const L=13.14,R=17.77,N=25,w=1.117,run=(R-L)/N,dy=(P-walk)/N
  const step=i=>L+i*run,h=i=>P-i*dy
  const web=z=>{
   let q=max(0,(z-11.655)/(R-11.655))
   return max(walk-.181,P-1.142-4.146*q*q-1.762*q**4-.767*q)
  }
  const upper=z=>min(P-.147,P-.149-dy*(z-L)/run)
  for(let i=-2;i<N;i++){
    let a=i===-2?11.664:i===-1?12.315:step(i),b=i===-2?12.315:step(i+1)
    let X=w*.459
    const pt=(f,z,t)=>[f*X,mix(web(z),upper(z),t),z]
    quad('drumStone',pt(-1,a,0),pt(1,a,0),pt(1,b,0),pt(-1,b,0))
    for(let f of [-1,1]){
     let l=f>0?b:a,r=f>0?a:b
     quad('drumStone',pt(f,l,0),pt(f,r,0),pt(f,r,1),pt(f,l,1))
    }
    if(i>=0){
      let bot=h(i+1)-.16
      tint(.903+.076*sin(i*5.367),()=>block('wash',-w*.5,w*.5,bot,h(i)-.061,a,b,'B'))
      block('aspen',-w*.507,w*.507,h(i)-.079,h(i),a-.026,b+.012,'BK')
    }
  }
  block('drumStone',-.527,.527,walk-.1,walk+.904,R-.541,R-.212)
  block('dressing',-.668,.668,P-.232,P,11.805,L+.05)
  // Rust around iron fasteners, bent hand rail above the landing.
  for(let f of [-1,1]){
   let x=f*.545
   for(let i=0;i<=N;i++){
    let r=i%5?.0134:.0229
    cyl(i%5?'rustHand':'iron',x,h(i)-.062,step(i),r,.877,6,'')
    if(!(i%5))cyl('rustHand',x,h(i)-.022,step(i),.038,.083,8)
   }
   for(let i=0;i<5;i++)cyl('rust',x,P,12.256+.174*i,.014,.807,6,'')
   for(let k of [.659,.811]){
    coil('rustHand',[[x,P+k,12.228],[x,P+k,L-.022],[x,P+k-.021,L+.021],[x,walk+k,R],[x,walk+k,R+.119]],.023,6)
   }
  }
 })
}
function upperDrum(){
 const R=11.759
 profile('drumStone',0,0,0,[[15.25,11.985],[16.054,11.985],[16.148,11.996],[16.183,11.987],[16.295,R],[21.604,R],[21.683,11.812,'dressing'],[21.771,11.871],[21.876,11.967],[eaves,11.842]],128)
 // Continuous dark skirting along the foot of the drum, below
 // the outer wall of ashlar. Four flat returns under lead flashing.
 grid('drumDamp',314,2,(s,t)=>{
   let a=tau*s,y=mix(16.137,16.64+.053*sin(31*a)+.031*cos(84*a)+.092*sin(7*a),t)
   return [[sin(a)*(R+.009),y,cos(a)*(R+.009)],[sin(a),0,cos(a)],a*R,y]
 })
 ring(0,0,0,11.805,4,()=>{
    box('drumStone',0,18.883,0,4.791,5.677,.517,'KB')
    box('drumDamp',0,16.407,.251,4.801,.416,.027,'K')
    box('dressing',0,21.703,.021,4.91,.185,.764,'K')
    box('tufa',0,21.822,.013,4.954,.106,.819,'K')
    box('seam',0,21.903,-.097,5.011,.081,1.108,'K')
    for(let k=-4;k<=4;k++)box('roll',k*.539,21.956,.066,.018,.025,.782,'KB')
 })
 group(0,0,0,-.902,()=>group(0,16.167,R+.032,0,()=>{
   windowArch(0,0,.002,1.091,3.047,{glass:'grout',m:'drumFace',nx:0,q:.139,trim:.127})
   tympanum('drumStone',0,2.462,.038,.513,.138)
   box('lime',0,2.324,.024,1.076,.283,.069,'K')
   box('night',0,2.292,.062,.932,.084,.041,'K')
   box('drumFace',0,2.151,.103,1.232,.152,.187,'K')
   box('iron',0,1.038,.051,.871,2.073,.058,'K')
   for(let f of [-1,1])box('hatch',f*.209,1.034,.087,.384,1.978,.032,'K')
   for(let y of [.248,1.858])box('blackiron',0,y,.116,.864,.032,.029,'K')
   sphere('iron',.302,1.013,.141,.049,6,5)
 }))
}
function lantern(){
 // Louvered apertures below the crown's narrow, projecting brim.
 const n=32,r=2.631,Y=35.021
 profile('slate',0,0,0,[[34.407,3.635],[34.687,3.366],[34.82,3.019],[34.936,2.798],[34.976,2.736],[Y,2.717,'lead'],[35.081,2.697],[35.131,r-.07,'lanternVent'],[35.571,r-.07],[35.62,2.706,'roofedge'],[35.667,3.058,'lanternEdge'],[35.72,3.058,'lanternCap'],[36.387,.382]],96)
 ring(0,0,0,0,n,()=>{
    let x=r*Math.tan(PI/n)
    box('lanternVent',0,35.335,r-.041,x*2+.001,.469,.082)
    box('lanternEdge',x,35.338,r+.025,.058,.587,.126)
    box('seam',x,35.336,r+.079,.071,.493,.031,'K')
    for(let y=35.152;y<35.555;y+=.0684){
      quad('roll',[-x,y+.044,r-.024],[x,y+.044,r-.024],[x,y,r+.033],[-x,y,r+.033])
    }
    rod('lanternEdge',[x,35.518,r+.036],[x,35.674,2.982],.033,5)
    rod('lanternEdge',[0,36.393,.386],[0,35.733,3.084],.0375,6)
    rod('seam',[0,35.68,3.093],[0,35.72,3.093],.054,6)
    coil('roll',[[0,35.046,2.747],[0,34.919,2.803],[0,34.833,3.041],[0,34.636,3.438]],.029,5)
 })
 profile('crownGold',0,36.314,0,[[0,.606],[.061,.617],[.114,.568],[.173,.568],[.213,.395],[.291,.388],[.354,.287],[.645,.142],[.769,.117],[.816,.098]],32)
 group(0,0,0,PI*.5,()=>trefoilCross(36.941,2.888,1.416,.104))
 for(let y of [37.12,37.514,37.98,38.401]){
   profile('crownGold',0,y,0,[[0,.079],[.037,.097],[.053,.105],[.072,.1],[.104,.078]],12)
   disk('gold',0,y+.101,0,.084,12)
 }
}
import {drum,lining,liningWork} from './anastasis.mjs'
function anastasis(){
 liningWork()
 // Exterior cap
 cutDome(0,eaves,0,skinR,riseOuter,lining.R,lining.Y-eaves,lining.H,160)
 cutRing(0,33.39,0,1.669,2.148,2.506,64)
 cutRing(0,35.057,0,.71,2.084,2.641,64)
 leadRoof(skinR,eaves,riseOuter,124,2.724)
 accessHatch()
 lantern()
 lamp(0,30.4,0,57,4.71,[1,.942,.818])
}
export function rotundaTop(){
 zone('rotunda',()=>tag('roof',()=>{
  // drum at the top of two tiers of open arcades
  drum()
  upperDrum()
  anastasis()
 }))
}

import {crossingRoof} from './byzantineRoof.mjs'
import {mosaicDrum,capChrist} from './crossingArt.mjs'
import {domeX,domeZ,innerR,innerY,rise} from './crossPhotos.mjs'
export function cathDome(){
 zone('cath',()=>tag('roof',()=>group(domeX,0,domeZ,0,()=>{
   crossingRoof({base:21.18,sill:21.969,spring:24.652,crown:26.899,inside:innerR,innerRise:rise,innerY})
   mosaicDrum(21.355,innerY,5.034,24.151)
   capChrist()
 })))
}

