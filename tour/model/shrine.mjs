import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {candelabrum,candleTray,iconFrame,votive,marbleFloor} from './fixtures.mjs'

import {projectArt,leafScroll,seasonedFrame,patera,vigil} from './ornament.mjs'
import {entrance,gateColumns} from './measures.mjs'
// Facing the restored east elevation from the Katholikon. Coordinates below
// are in the shrine camera frame (x north, z east). Sections use the same
// 1.2 m tracing. Painted artwork and stone inscriptions retain photo UVs.
const datum=4.048,mid=-.043
const archCount=13, ribs=archCount*6
const stations=entrance.map(([[a,b],[c,d],h,r,f])=>[-b,-d,a-datum,c-datum,h,r,f])
const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
function surf(m,cols,rows,pos,uvs,flip=false){
 grid(m,cols,rows,(s,t,i,j)=>{
   let p=pos(s,t),ds=minus(pos(min(s+.001,1),t),pos(max(s-.001,0),t)),dt=minus(pos(s,min(t+.001,1)),pos(s,max(t-.001,0)))
   return [p,unit(flip?crossP(dt,ds):crossP(ds,dt)),...uvs(s,t,p)]
 },flip)
}
function shell(s,i){
 let [a,b,z,w,h,r,f]=stations[i],u=PI*s,t=.5-.5*cos(u)
 const bulge=f*abs(sin(u*archCount))**.68
 return [mix(a,b,t)+cos(u)*bulge,h+sin(u)*(r+bulge),mix(z,w,t)-bulge*.56]
}
function mouth(){
 const end=stations.length-1,[r,l,za,zb,h]=stations[end]
 // Behind the west ends of the two marble door jambs.
 for(let f of [1,-1]){
   block('ivory',f>0?.462:-1.23,f>0?1.23:-.467,.059,5.46,-.956,-.632,'BT')
   block('walnut',f>0?.368:-.472,f>0?.468:-.376,.121,2.34,-.815,-.654)
 }
 // Continuous shell, fluted inner lip and the two turns at the impost.
 // The exposed surfaces follow the changing section, down to the threshold.
 for(let i=0;i<end;i++){
   let m=i<2?'peach':i===2||i===10?'honey':i<10?'rosa':'peach'
   const p=(s,t)=>interp(shell(s,i),shell(s,i+1),t)
   const v=(s,t,q)=>[1.86*s,.37*q[1]+.69*q[2]]
   tint(i===2?1.09:i===10?1.13:1,()=>surf(m,ribs,2,p,v,true))
   for(let n=0;n<=1;n++){
     let A=shell(n,i),B=shell(n,i+1)
     for(let [a,b,shade] of [[.114,.284,.77],[.284,.993,.91],[.993,1.0,.77],[1,null,1]]){
       tint(shade,()=>surf(m,2,4,(s,t)=>{
         let q=interp(A,B,s)
         return [q[0],mix(a,b??q[1],t),q[2]]
       },(s,t,q)=>[q[0]+(n?-1:1)*q[2],q[1]],n===1))
     }
   }
 }
 // Fillets follow the flutes rather than crossing the opening.
 for(let j=0;j<=archCount;j++){
   let s=j/archCount
   coil('porphyry',stations.slice(0,11).map((q,i)=>shell(s,i)),.004,4)
 }
 for(let i of [0,2,3,9,11,16]){
   coil(i===0?'walnut':i===3?'honey':'rosa',seq(ribs,t=>shell(t,i)),i===0?.015:.0073,5)
 }
 for(let j=0;j<archCount;j++){
   let points=seq(8,(t)=>shell((j+t)/archCount,2))
   coil('porphyry',points,.005,5)
 }
 for(let n=0;n<2;n++){
   let p=shell(n,2)
   for(let [y,d,r] of [[-.017,.036,.055],[.018,.018,.051],[.042,.013,.045]]){
     cyl('peach',p[0]+(n?-1:1)*.052,p[1]+y,p[2]-.018,r,d,20)
   }
 }
 // The inner lintel terminates at the scalloped marble line.
 surf('walnut',ribs,5,(s,t)=>{
   let a=shell(s,0)
   return [a[0],mix(a[1],2.29,t),mix(a[2],-.737,t)]
 },(s,t,p)=>[p[0],p[1]])
 block('rosa',-.566,.577,2.216,5.52,-.975,-.664,'T')
 // Front facing cut round the outer curve.
 surf('rosa',ribs,12,(s,t)=>{
   let a=shell(1-s,end)
   return [a[0],mix(a[1],5.639,t),a[2]]
 },(s,t,p)=>[p[0],p[1]])
 for(let f of [-1,1]){
   let x=f<0?l:r,z=f<0?zb:za,b=f>0?1.478:-1.511
   block('peach',min(x,b),max(x,b),.115,5.642,-.683,z,'KBT')
   // Tall panels and return strips.
   for(let [a,k] of [[.118,.251],[.258,.969],[.973,1.69],[1.695,2.205],[2.21,3.031],[3.035,3.857]]){
    let width=abs(b-x)
    tint(rand(.87,1.043),()=>box(a<.26?'rosa':'peach',(x+b)*.5,(a+k)*.5,z+.001,width-.001,k-a,.008,'K',.27))
   }
   // small two step base follows both returns to the narrow passage
   for(let i=2;i<end;i++){
     let a=shell(+(f<0),i),b=shell(+(f<0),i+1)
     link(a[0],a[2],b[0],b[2],w=>box('rosa',0,.192,0,w+.005,.147,.038))
   }
 }
 // Threshold with a worn, convex nosing
 const lip=[[-1.36,-.753],[1.343,-.755],[1.33,.387],[.776,.39],[.766,.462],[.613,.48],[.566,.521],[.437,.53],[.282,.644],[.05,.683],[-.181,.665],[-.38,.603],[-.496,.547],[-.639,.526],[-.684,.48],[-.814,.48],[-.848,.408],[-1.366,.407]]
 poly('column',lip,.011,.115,'B')
 for(let i=3;i<lip.length-2;i++){
   let [x,z]=lip[i],[j,k]=lip[i+1]
   rod('cipollino',[x,.109,z],[j,.109,k],.0085,7)
 }
}

function tablet(f){
 let x=f<0?-1.991:1.946,z=f<0?-.075:-.002
 group(x,0,z,0,()=>{
   const base=f<0?-.042:-.032
   // The eastern return stops short of the flanking recesses. At each
   // corner the free shaft is silhouetted against the straight marble pier.
   let end=f<0?-.535:.598
   block('peach',f<0?end:-.749,f<0?.753:end,.015,5.662,-.68,-.217,'BT')
   block('honey',f<0?-.649:.502,f<0?-.5:.718,1.026,4.12,-.339,-.218,'BT')
   // Deep niches, flat central fields and multi-coloured arch rings.
   archWall('honey',0,.12,-.138,1.256,4.073,.195,.463,2.951,0,24,'B')
   for(let i=0;i<4;i++){
     let [k,s,w,mat]=[[-.113,.355,.038,'column'],[-.084,.389,.041,'peach'],[-.068,.43,.037,'rosa'],[-.063,.467,.072,'peach']][i]
     archBand(mat,0,3.087,k,s,w,.063,0,24)
     for(let n of [-1,1])box(mat,n*(s+w*.5),1.576,k,w,3.033,.069,'B')
   }
   box('honey',0,1.744,-.199,.822,3.302,.111,'B')
   tympanum('honey',0,3.039,-.141,.371)
   // The inscriptions in the shallow arcade are distinct from those in
   // the cornice. The swags below them are physically folded stone.
   let crop=f<0?[[315,788],[363,802],[364,885],[318,878]]:[[893,831],[941,841],[942,915],[885,904]]
   projectArt('inscribed',0,3.071,-.132,.548,.47,crop,1.57,0,(s,t)=>{
     const dx=(s-.5)*.54
     return [dx,2.839+t*(.41+.116*sqrt(max(0,1-(dx/.271)**2))),-.132]
   })
   const badge=(s,t)=>{
     let a=s*tau
     return [.348*sin(a)*t,2.381+.435*cos(a)*t,-.137+.014*sin(PI*t)+.016*t*t]
   }
   surf('rosa',32,6,badge,(s,t,p)=>[p[0],p[1]])
   coil('peach',seq(36,t=>badge(t,1)),.016,6)
   for(let n of [-1,1]){
    let u=n*.546
    block('honey',u-.085,u+.085,.02,3.97,-.271,-.032,'BT')
   }
   box('rosa',0,.473,-.047,1.371,.923,.29)
   lintel('honey',0,.934,-.041,1.238,.095,.303)
   box('honey',0,4.418,-.115,1.175,.686,.209,'K',.192)
   if(f<0)projectArt('portalicon',0,4.384,-.004,.805,.425,[240,430,373,503],1.221)
   else projectArt('inscribed',0,4.387,-.005,.83,.417,[[862,649],[966,667],[968,713],[863,701]],1.411)
   for(let f of [-1,1]){
     let x=.4*f
     coil('rosa',seq(20,t=>[x+f*.023*sin(PI*t*4),4.386+.414*(t-.5),.006]),.006,4)
   }
   swag(1.216,4.071,.174,.054,8,0)
 })
}
function swag(w,h,drop,z,n,curve){
 let shape=(s,t)=>{
  const a=s*tau*n
  let k=h+curve*(1-4*(s-.5)**2),m=.39+.61*(1-t)
  return [(s-.5)*w+m*.012*sin(a),k-(1-t)*(drop+.014*cos(a)),z+m*(.046*cos(a)+.008*cos(2*a))]
 }
 surf('honey',n*10,4,shape,(s,t)=>[w*s,drop*t])
 surf('smoke',n*10,2,(s,t)=>plus(shape(s,0),[.002,-.002,-.09+.089*t]),(s,t)=>[w*s,.099*t])
 for(let i=0;i<n;i++){
   surf('portalicon',5,3,(s,t)=>plus(shape((i+.017+.963*s)/n,.112+.823*t),[0,0,.0028]),(s,t)=>[(243+(i%6)*21+s*19)/1280,1-(545-21*t)/1706.667])
 }
}
function twist(index){
 const [p,k]=gateColumns[index]
 const x=-k,z=p-datum,edge=index===0||index===3
 const m=index===1?'rosa':'honey'
 group(x,0,z,0,()=>{
   const d=.118,ph=index===2?-.14:1.753,lo=1.103,hi=3.827
   box('peach',0,.493,-.032,.344,.981,.341,'B')
   box('porphyry',0,.951,0,.386,.061,.358)
   box('honey',0,.991,0,.415,.048,.386)
   profile(m,0,0,0,[[1.002,.146],[1.034,.14],[1.04,.17],[1.058,.177],[1.081,.125,'smoke'],[1.103,.121]],23)
   // Four rounded lobes with recessed arrises, rather than a perfect round.
   const P=(s,t)=>{
     const a=s*tau,theta=4*a+21.9*t+ph,phi=theta+.175*sin(theta)
     const r=d-.007*t+.018*cos(phi)-.005*cos(2*phi)
     return [r*sin(a)+.006*t,mix(lo,hi,t),r*cos(a)+.009*t]
   }
   surf(m,36,74,P,(s,t)=>[.741*s,2.67*t])
   // Rose and golden shafts. Use different marble grain for the left and
   // right sides, as seen just below the fan capitals in the detail view.
   tint(index===1?1.321:1.254,()=>surf('medallions',32,47,(s,t)=>{
     let q=(s-.5)*.607,p=P(q,t)
     return plus(p,[.0032*sin(q*tau),0,.0032*cos(q*tau)])
   },(s,t)=>{
     const k=sin((s-.5)*PI),y=1-t
     const l=index===1
     return [(mix(l?153:1070,l?101:1112,y)+k*(l?21:26))/1280,1-mix(171,l?648:644,y)/853.333]
   }))
   for(let i=0;i<4;i++){
     let t0=i/4+(.5-ph/tau)/4
     const Q=t=>P(t0-21.9*t/(tau*4),t)
     coil(index===1?'russet':'rosa',seq(35,t=>Q(t)),.0054,4)
   }
   profile('peach',0,0,0,[[3.818,.09],[3.828,.129,'column'],[3.84,.142],[3.861,.132,'honey'],[3.877,.164],[3.891,.172],[3.921,.18],[3.998,.208],[4.018,.243]],16)
   // Fan-shaped acanthus leaves and the incised face of the abacus.
   for(let f of [0,PI*.5,-PI*.5]){
    group(0,0,0,f,()=>{
     box('peach',0,3.949,.146,.338,.117,.093)
     projectArt('medallions',0,3.969,.197,.336,.125,edge?[1005,76,1149,138]:[82,74,209,129],1.258,.009)
     for(let i=-3;i<=3;i++)leafScroll('honey',0,3.91,.206,.111+.018*abs(i),.031,i*.343,.15)
    })
   }
   if(edge){cyl('iron',0,2.247,0,.143,.141,28,'');box('iron',-.109,2.314,.067,.106,.155,.111)}
   box('peach',0,4.043,0,.441,.052,.451)
   box('rosa',0,4.356,-.062,.294,.573,.29)
   const face=.071
   box('honey',0,4.357,face,.248,.502,.027)
   for(let [h,b,w] of [[4.62,.029,.316],[4.662,.061,.362],[4.702,.031,.423],[4.736,.047,.442]]){
     box(h<4.68?'peach':'honey',0,h,-.004,w,b,w*.826)
   }
 })
}
export function belt(x,w,z,square=false){
 // Block, ovolo and fillet. The piers carry a larger projecting profile.
 const a=[[4.712,.025],[4.749,.041],[4.771,.084],[4.797,.082],[4.811,.115],[4.879,.135],[4.933,.182],[4.954,.233],[4.972,.23],[4.992,.195],[5.029,.238],[5.062,.258],[5.109,.284],[5.176,.302],[5.213,.325],[5.305,.336],[5.35,.334]]
 const front=(s,t)=>{
   let u=t*(a.length-1),i=min(floor(u),a.length-2),h=mix(a[i][0],a[i+1][0],u-i),d=mix(a[i][1],a[i+1][1],u-i)-.057*(.18+.82*sin(PI*t))
   return [x+(s-.5)*(w+d*(square?1.296:.367)),h,z+d]
 }
 surf(square?'peach':'honey',max(3,ceil(w/.17)),a.length-1,front,(s,t,p)=>[p[0],p[1]+.19*p[2]])
 for(let f of [0,1])surf('rosa',3,a.length-1,(s,t)=>{
   let p=front(f,t)
   return [p[0],p[1],mix(z-.131,p[2],s)]
 },(s,t,p)=>[p[2],p[1]],f===1)
 box('peach',x,5.333,z+.112,w+(square?.428:.116),.056,.457)
 box('ferric',x,4.782,z+.101,w+.01,.047,.019)
 if(!square)for(let i=0;i<6;i++){
   let X=x+(i/5-.5)*w*.881
   coil('iron',[[X,4.801,z+.082],[X,4.797,z+.161],[X,4.828,z+.19]],.006,5)
 }
}
function parapetEast(){
 for(let f of [-1,1]){
   let a=f<0?-1.326:1.249,b=f<0?-2.639:2.682,c=(a+b)*.5,w=abs(b-a)-.411,z=f<0?-.084:-.04
   box('rosa',c,5.178,z-.164,1.344,.953,.36,'B')
   belt(c,w+.324,z)
   for(let [x,p] of [[a,.005],[b,.041]]){
     belt(x,.378,z+.123+p,true)
     box('honey',x,5.51,z+.023,.383,.388,.432)
     box('peach',x,5.686,z+.065,.525,.195,.473)
     box('honey',x,5.996,z+.018,.478,.447,.425)
     box('peach',x,6.349,z+.038,.561,.224,.49)
   }
   box('peach',c,5.55,z-.013,w+.068,.253,.389)
   box('honey',c,5.689,z+.041,w+.039,.07,.367)
   box('honey',c,6.259,z+.018,w+.076,.188,.375)
   for(let j=-1;j<=1;j++){
     let x=c+w*.298*j
     baluster('ivory',x,5.719,z+.034,.451,.102,14)
     profile('honey',x,5.736,z+.035,[[0,.115],[.057,.11],[.077,.078],[.096,.073],[.116,.081],[.166,.091],[.207,.082],[.253,.052],[.291,.065],[.304,.086],[.368,.119],[.394,.121]],14)
     for(let t of [5.742,6.125])box('honey',x,t,z+.033,.223,.098,.239)
   }
 }
 box('honey',0,5.74,-.156,2.531,.412,.371)
 box('peach',0,6.031,-.068,2.227,.774,.338)
}

// The small icon curves across the arch soffit. Its lower border meets
// the scalloped ring. This face is visible looking up while entering.
function soffitIcon(){
 const p=(s,t,offset=0)=>{
  let u=2*s-1
  return [mix(-.029,-.043,t)+u*mix(.303,.402,t),2.062+t*.319-u*u*.08+offset,mix(-.292,-.027,t)-u*u*.013]
 }
 tint(1.42,()=>surf('lunette',20,8,p,(s,t)=>[(mix(521,721,s)+t*(s*88-38))/1280,1-(787-136*t+10*(2*s-1)**2)/1012]))
 for(let t of [0,1]){
   for(let i of [0,1])coil(i?'gilt':'walnut',seq(28,s=>p(s,t,i?-.012:0)),i?.005:.023,7)
   rod('iron',p(.5,t,.014),p(.5,t,.08),.011,5)
 }
 for(let i of [0,1]){
   rod('walnut',p(i,0),p(i,1),.019,7)
   rod('gilt',p(i,0,-.018),p(i,1,-.018),.006,5)
 }
}
const rise=x=>1.157*(sqrt(max(0,1-(x/1.26)**2))-1)
export function medallions(){
 const faceUV=[[260,588],[311,552],[363,525],[421,499],[483,479],[541,466],[606,454],[669,466],[733,478],[788,496],[845,522],[898,555],[948,584]]
 const arc=x=>[mid+x,2.681+rise(x),.114+.022*cos(x*PI*.79)]
 let W=.984
 // Chased floral archivolt with fillets on the front and back.
 for(let h of [0,.097]){
  const P=(s,t)=>{
    let x=(2*s-1)*W,a=arc(x)
    return [a[0],a[1]+t*.116,a[2]-.083+h]
  }
  tint(1.131,()=>surf('medallions',48,3,P,(s,t)=>{
   let u=s*2-1
   return [(605+u*369)/1280,1-(535+143*(1-sqrt(max(0,1-.871*u*u)))/.654-37*t)/853.333]
  },h===0))
 }
 for(let t of [0,.103]){
   const P=(s,w)=>{
    let a=arc((2*s-1)*W);return [a[0],a[1]+t,a[2]-.083+w*.099]
   }
   surf('antique',46,3,P,(s,w)=>[s*2.124,w*.099],t>0)
   for(let j=0;j<=1;j++)coil('gilt',seq(44,s=>P(s,j)),.009,7)
 }
 for(let i=-18;i<=18;i++){
  const x=.0499*i,p=arc(x)
  let r=.03,h=p[1]+.059
  ellipsoid(i%2?'gilt':'gold',p[0],h,p[2]+.021,r*.47,r*.68,r*.263,7,3)
  for(let k of [-1,1])leafScroll('gold',p[0],h,p[2]+.023,.042,.016,k*.721-i/22,.67*k)
 }
 for(let i=-6;i<=6;i++){
   let a=i*.1417,x=1.187*sin(a),y=2.892+1.032*(cos(a)-1),z=.166+.025*cos(2*a)
   let [u,v]=faceUV[i+6],w=i===0?.073:.058,h=i===0?.09:.074
   group(mid+x,y,z,0,()=>{
    const frame=(s,t,off=0)=>{
     let x=(w+off)*sin(tau*s)*t,y=(h+off)*cos(tau*s)*t
     return [x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),.003+.012*(1-t*t)]
    }
    ellipsoid('antique',0,0,-.057,w+.024,h+.027,.057,14,7)
    tint(1.231,()=>surf('medallions',24,5,frame,(s,t)=>{
      let a=frame(s,t)
      return [(u+377*a[0])/1280,1-(v-380*a[1])/853.333]
    }))
    for(let off of [0,.013])coil('gilt',seq(21,s=>frame(s,1,off)),.0065,5)
    for(let j=0;j<13;j++){
      let p=frame(j/13,1,.009)
      sphere('gold',p[0],p[1],p[2]+.004,.008,5,3)
    }
    if(i%2===0&&i){
     let u=x*.058
     profile('antique',u,.061,-.027,[[0,.012],[.032,.021],[.043,.037],[.06,.041],[.071,.031],[.078,.034]],11)
     tube('claret',u,.131,-.027,.032,.047,.059,12,'T')
     cyl('chased',u,.192,-.027,.047,.005,12,'')
    }
   })
 }
 // Small votives below the gilt band. One central red light.
 let P=(s,t)=>[(s-.5)*.872,2.509+t*.161-.079*(2*s-1)**2,.063+.027*(1-(2*s-1)**2)]
 tint(1.123,()=>surf('medallions',24,6,P,(s,t)=>[(438+s*333)/1280,1-(603-46*t+27*(2*s-1)**2)/853.33]))
 for(let t of [0,1])coil('gilt',seq(24,s=>P(s,t)),.008,7)
 for(let j=-4;j<=4;j++){
   let x=mid+j*.094,z=.18+.122*cos(.245*j),H=j===0?2.209:2.132+.011*cos(j*.945)
   let top=arc(j*.094)
   rod('gilt',[x,top[1],top[2]],[x,top[1]-.013,z],.007,5)
   vigil(x,H,z,top[1]-H-.013,j===0?.04:.033,'silver',j?'claret':'lacquer')
   for(let i of [-1,1])rod('chased',[x+.027*i,H-.008,z],[x,top[1],z],.0019,4)
   if(j===0)lamp(x,2.238,z+.038,.137,.181,[1,.068,.009],.179)
 }
}
// Traces of raised figures, burial slab and laurel wreath on the metal sheet.
// Smooth height variations follow the relief. The artist's pixels preserve
// fine modelling that cannot be independently recovered from the cameras.
export function spandrelBlocks(){
 for(let i=-5;i<=5;i++)box('chased',mid+i*.053,3.071,.153,.041,.024,.043)
}
function silverPanel(){
 let knobs=[
  [612,135,43,47,.048],[612,197,41,63,.041],[555,241,27,46,.019],
  [764,278,29,42,.034],[761,338,30,55,.037],[833,333,18,23,.033],[832,391,37,45,.039],
  [383,349,25,43,.041],[435,282,21,27,.021],[463,310,26,52,.027],[584,362,108,22,.035],
  [549,391,86,17,.027],[362,408,31,42,.019],[574,303,33,13,.018],[436,357,29,29,.037]
 ]
 let P=(s,t)=>{
   let k=2*s-1,v=1-k*k,yl=2.655+.287*v,yh=3.864+.271*v
   let u=291+645*s,yp=mix(506-56*v,141-57*v,t)
   let h=.066+.018*v+.008*s
   for(let [a,b,c,d,g] of knobs){
    let e=((u-a)/c)**2+((yp-b)/d)**2
    if(e<4)h+=g*Math.exp(-e)
   }
   let band=abs(hypot((u-613)/109,(yp-217)/128)-1)
   h+=.034*Math.exp(-band*band*43)
   return [[mid+.886*k,mix(yl,yh,t),h],[u/1280,1-yp/853.333]]
 }
 let Q=(s,t)=>P(s,t)[0]
 tint(1.107,()=>surf('medallions',72,48,Q,(s,t)=>P(s,t)[1]))
 // The section of robe behind the central censer is visible in 2019
 // from the right. Give this repoussé field its own raised edge.
 const inset=(s,t)=>{
   let a=(s-.5)*2,k=(t-.5)*2
   const u=611+a*(59+15*cos(k*PI*.5)),v=mix(373,188,t)
   const U=(u-291)/645,m=4*U*(1-U),h=(506-56*m-v)/(506-56*m-141+57*m)
   return plus(Q(U,h),[0,0,.013+.017*cos(a*PI/2)*cos(k*PI/2)])
 }
 tint(1.473,()=>surf('gatepainting',22,24,inset,(s,t)=>{
   const a=(s-.5)*2,k=(t-.5)*2
   return [(mix(435,450,t)+a*(40+6*cos(k*PI/2)))/1280,1-mix(1444,1281,t)/1917]
 }))
 for(let f of [1,-1]){
   let arc=(s,t)=>{
     let a=.185+2.291*t,R=1+(s-.5)*.127
     return [mid+.32*f*R*sin(a),3.602+.438*R*cos(a),.132+.019*sin(a)+.003*cos(6*a)]
   }
   surf('green',5,23,arc,(s,t)=>[s*.058,t*.42],f>0)
   for(let i=0;i<11;i++){
     let v=arc(f<0?.39:.61,(i+.41)/11)
     let theta=(.26+2.27*(i+.4)/11)*f
     leafScroll('green',v[0],v[1],v[2]+.003,.113,.058,-PI*.58*f+theta,.223*f)
     rod('chased',arc(0,i/11+.014),arc(1,i/11+.053),.005,6)
   }
   // The chased decoration behind the lit row is almost always eclipsed
   // in photographs. A narrow separate wing and radiating embossed rays
   // break up the visually flattened lamp cups in that strip.
   const top=(s,t)=>{
     const x=.107+.77*s
     let h=3.793-.21*s*s+.055*sin(s*PI)
     return [mid+x*f,h+(t-.5)*.299,.133+.031*sin(PI*t)+.008*cos(s*23)]
   }
   for(let j=0;j<18;j++){
    let a=(j+.5)/18,p=top(a,.5)
    let m=j%3===0?'silver':'chased'
    ellipsoid(m,p[0],p[1],p[2]-.029,.038,.127,.018,7,5)
    leafScroll(m,p[0],p[1]-.074,p[2]-.009,.16,.059,-f*.311,.58*f)
   }
 }
 spandrelBlocks()

 for(let s of [0,1]){
   let h0=Q(s,0),h1=Q(s,1)
   rod('chased',h0,h1,.017,7)
   for(let i=0;i<14;i++){
     const b=Q(s,(i+.5)/14)
     sphere('chased',b[0],b[1],b[2]+.011,.012,6,4)
   }
 }
 for(let f of [-1,1]){
   // Side rope ties and tassel, at the two ends of the high support rail.
   let x=f*.978
   coil('iron',[[x,6.297,.88],[x,4.744,.345],[x+.032*f,3.692,.26],[x+.101*f,2.183,.093]],.006,5)
   if(f===1){
     for(let j=-3;j<=3;j++){
       let u=x+.101+.008*j
       rod('walnut',[x+.101,2.332,.093],[u,2.088+.017*cos(j*2),.097],.006,4)
     }
   }else for(let j=-2;j<=2;j++){
     let y=2.253+.0131*j
     coil('smoke',seq(17,s=>[x-.101+.143*sin(s*tau),y+.038*cos(s*tau),.089+.062*cos(s*tau)]),.009,5)
   }
 }
}

function brassLamp(x,y,z,drop,r=1,variant=0){
 // Three curled handles, pendant knob, beaded chains, drip tray and lid.
 group(x,y,z,0,()=>{
  let m=variant?'chased':'gilt'
  profile(m,0,0,0,[[-.219,.003],[-.206,.014],[-.192,.02],[-.168,.016],[-.165,.028],[-.154,.031],[-.143,.023],[-.139,.041],[-.126,.042],[-.117,.063],[-.093,.084],[-.081,.086],[-.065,.082],[-.054,.079],[-.044,.086],[-.037,.069],[-.016,.057],[-.008,.064]].map(a=>a.map(k=>k*r)),16)
  for(let t of [[-.143,.031],[-.119,.061],[-.07,.086],[-.046,.087],[-.021,.062],[-.014,.065],[.044,.058]]){
   cyl('gold',0,t[0]*r,0,t[1]*r,.0057*r,18,'')
  }
  tube(variant===2?'green':variant?'rubyglass':'wine',0,-.012*r,0,r*.049,r*.058,.099*r,16,'T')
  tube(m,0,.082*r,0,r*.063,r*.05,.012*r,16,'T')
  cyl(variant===2?'green':'amber',0,.023*r,0,r*.057,.009*r,14,'')
  let h=min(drop-.017,.544*r)
  ring(0,0,0,.08*r,3,()=>{
    let pts=seq(13,t=>[0,(-.091+t*.101)*r,(-.02+.065*sin(PI*t)+t*.061)*r])
    coil(m,pts,.008*r,5)
    let a=pts.at(-1),b=[0,h,-.052*r]
    rod(m,a,b,.0039*r,5)
    for(let j=1;j<13;j++){
      let q=interp(a,b,j/13)
      ellipsoid(m,...q,.0049*r,.0088*r,.0049*r,4,3)
    }
  })
  // Finial at chain junction
  profile(m,0,h,0,[[0,.047*r],[.009*r,.051*r],[.032*r,.028*r],[.038*r,.011*r]],13)
  rod('antique',[0,h,0],[0,drop,0],.0048,5)
  for(let j=1;j<ceil((drop-h)*23);j++){
   let k=h+j/23
   ellipsoid('antique',0,k,0,.006,.009,.004,4,3)
  }
  for(let i=0;i<12;i++){
   let a=i*PI/6
   ellipsoid(i%3?m:'gold',sin(a)*.063*r,-.103*r,.063*cos(a)*r,.014*r,.02*r,.014*r,6,3)
  }
 })
}
function lightCrown(){
 // Far crest and sloping frame, matching the relief, tilted icon and
 // lamps visible in the restored photographs (2018–22).
 const top=6.371,y0=4.783,z=.494
 const point=(s,t)=>[-.065+(s-.5)*1.53,mix(y0,top,t),mix(z,.784,t)]
 // Use a higher angle below the waist of the figure, where the other
 // photograph would project a second row of lamps onto the artwork.
 const seam=s=>.325+.049*(1-(2*s-1)**2)
 tint(1.436,()=>surf('portalicon',34,17,(s,t)=>point(s,mix(seam(s),1,t)),(s,t)=>[(mix(514,778,s)+1.5*t)/1280,1-mix(267-seam(s)*15,48,t)/1706.667]))
 tint(1.562,()=>surf('gatepainting',22,9,(s,t)=>point(s,seam(s)*t),(s,t)=>[(mix(mix(294,664,s),mix(307,660,s),t))/1280,1-mix(931,846-5*s,t)/1917]))
 for(let f of [1,-1])rod('antique',[f*.79,5.484,.668],[f*.856,6.403,.826],.009,5)
 for(let s of [0,1]){
   let A=point(s,0),B=point(s,1)
   rod('walnut',A,B,.054,9)
   for(let f of [-1,1]){
    const p=[f*.033,0,.042]
    rod('ferric',plus(A,p),plus(B,p),.012,6)
   }
   for(let h of [0,.5,1])patera('antique',...plus(point(s,h),[0,0,.049]),h===.5?.035:.059,7)
   let x=point(s,1)[0]
   for(let t of [0,.5,1]){
     let p=point(s,t)
     rod('iron',p,[x,mix(4.81,6.224,t),-.005],.016,6)
   }
   rod('iron',[x,6.219,-.053],[x,6.563,1.071],.016,7)
   rod('iron',[x,4.813,.003],[x,6.381,.68],.024,5)
 }
 for(let t of [0,1]){
  const a=point(0,t),b=point(1,t)
  rod('walnut',a,b,.062,11)
  for(let f of [-1,1]){
   let w=[0,.038*f,.041]
   rod('antique',plus(a,w),plus(b,w),.008,6)
  }
 }
 surf('wood',9,9,(s,t)=>plus(point(s,t),[0,0,-.041]),(s,t)=>[1.513*s,1.452*t],true)
 let r=1.071
 box('silver',-.065,6.416,r,1.643,.09,.087)
 for(let t of [6.374,6.41,6.45])rod('chased',[-.893,t,r+.045],[.77,t,r+.045],.008,6)
 for(let f of [1,-1])rod('iron',[-.065+f*.754,6.441,r],[-.061,6.812,.213],.009,4)
 for(let i=-3;i<=3;i++){
  let x=-.066+.255*i
  if(i)brassLamp(x,4.952,r,1.42,.932)
  else brassLamp(x,4.986,r,1.39,1.07,2)
 }
 // Small silver bird carried by the frame. Broad spread wings and layered
 // flight feathers derive their outline from the lower edge of the icon.
 group(-.061,4.801,.545,0,()=>{
  ellipsoid('chased',0,.056,0,.055,.139,.055,14,10)
  sphere('chased',0,.183,.014,.036,10,6)
  rod('gold',[-.017,.178,.013],[-.056,.178,.022],.014,7,.002)
  for(let f of [-1,1]){
   for(let i=0;i<11;i++){
    let t=i/10,x=f*(.294-.183*t)
    rod(i%3?'chased':'silver',[f*.049,.114+.046*t,-.009],[x,.027+.162*t+.021*sin(PI*t),-.017+.019*sin(PI*t)],.028,6,.004)
   }
   for(let i=0;i<4;i++)rod('chased',[0,.005,.012],[f*(i+1)*.012,-.113,-.009],.013,6,.005)
  }
 })
}
function pelmet(){
 const f=x=>.235*(1-x*x)
 box('honey',mid,4.039,-.091,2.026,2.253,.25,'B')
 // Two levels of the waving cornice. The text is from the actual band.
 let P=(s,t)=>{
   let k=2*s-1
   return [mid+.914*k,4.168+f(k)+.392*t,.081+.078*(1-k*k)]
 }
 tint(1.37,()=>surf('uppericon',33,8,P,(s,t)=>{
   let x=2*s-1
   return [(340+s*573)/1280,1-(804-66*(1-x*x)-132*t+18*(1-x*x)*t)/853.33]
 }))
 for(let j=0;j<4;j++){
  const a=[0,.044,.326,.386][j]
  let points=seq(35,t=>plus(P(t,0),[0,a,.015]))
  coil(j===2?'peach':'chased',points,j===1?.014:.021,6)
 }
 // Deeply scalloped scroll on the edge, split into individual folds.
 const wave=(s,t)=>{
    let a=36*PI*s,u=s*2-1
    return [mid+.912*u+.012*(1-t)*sin(a),3.864+.281*(1-u*u)+t*.312-.024*(1-t)*cos(a),.078+.041*cos(a)+.019*(1-u*u)]
 }
 tint(1.16,()=>surf('medallions',126,5,wave,(s,t)=>{
   let x=2*s-1
   return [(304+s*624)/1280,1-(129-.5*(1-x*x)*135-57*t)/853.333]
 }))
 for(let i=0;i<18;i++){
   let t=(i+.5)/18,x=t*2-1
   let p=wave(t,0)
   rod('smoke',p,plus(p,[0,.025,.003]),.033,9,.031,true)
   coil('column',seq(10,k=>[p[0]+.032*sin(k*tau),p[1]-.001,p[2]+.034*cos(k*tau)]),.004,5)
 }
 // Three devotional frames, supported by a thin bow over the silver lamps.
 for(let i=-1;i<=1;i++){
   let x=mid+i*.789,H=i?4.329:4.51,z=i?.229:.348
   let R=i<0?[343,705,400,773]:i?[885,714,933,775]:[614,646,663,702]
   box('walnut',x,H,z-.014,.214,.249,.044)
   projectArt('uppericon',x,H,z+.012,.176,.209,R,1.145,.002)
   seasonedFrame(x,H,z+.013,.178,.21,'gilt',.014)
   rod('iron',[x,H+.138,z],[x*.987,4.741,.107],.004,4)
 }
 coil('antique',seq(35,t=>{
   let a=t*2-1;return [mid+.842*a,4.263+.291*(1-a*a),.217+.115*(1-a*a)]
 }),.008,6)
 // Twelve lamps on a shallow curve in front of the embossed scene.
 for(let i=-6;i<=6;i++){
   if(i===0)continue
   const t=i/6,x=.1421*i-.019,z=.223+.188*(1-t*t)
   const y=3.735-.148*t*t
   const end=4.392-.194*t*t
   rod('gilt',[x,end,.082],[x,end,z],.006,5)
   vigil(x,y,z,end-y,.05,'chased','rubyglass',false)
   for(let k of [-1,1]){
     rod('silver',[x+k*.045,y-.018,z],[x,end-.006,z],.00185,4)
     coil('chased',seq(10,s=>[x+.047*k+.013*sin(s*tau),y+.014+.018*cos(s*tau),z]),.003,5)
   }
   for(let j=0;j<8;j++){
     let a=j*PI/4
     sphere('antique',x+.057*sin(a),y-.065,z+.057*cos(a),.004,4,2)
   }
 }
 // One central chalice in front of the twelve red votives.
 const z=.643
 vigil(mid,4.022,z,.793,.069,'silver','rubyglass',true)
 rod('gilt',[mid,4.814,z],[mid,4.814,.435],.008,6)
 brassLamp(mid,3.324,z,.558,1.136)
 ring(mid,3.221,z,.092,10,(_,a)=>{
  leafScroll('gold',0,-.064,0,.115,.045,.262,.448)
 })
 lamp(mid,3.36,.735,.159,.204,[1,.448,.124],.19)
}

function greatCandle(f){
 const t=f<0?-1.664:1.573
 group(t,0,f<0?2.622:2.539,0,()=>{
   // Square plinth and carved, concave pedestal beneath the turned stem.
   for(let [y,h,w,m] of [[.033,.15,.51,'peach'],[.183,.056,.523,'honey'],[.239,.046,.482,'peach'],[.285,.126,.357,'peach'],[.411,.037,.403,'rosa'],[.448,.104,.354,'charcoal'],[.551,.051,.328,'honey'],[.602,.198,.267,'peach'],[.795,.089,.434,'peach'],[.88,.044,.549,'peach'],[.922,.045,.613,'honey']]){
    box(m,0,y+h/2,0,w,h,.028+w)
   }
   for(let i=0;i<4;i++)group(0,0,0,PI/2*i,()=>{
     for(let side of [-1,1]){
      let a=side*.099
      leafScroll('honey',a,.593,.136,.226,.099,.305*side,.67*side)
      coil('honey',seq(17,t=>[a+side*(t*.075+.039*sin(t*tau)),.703-.1*cos(t*PI),.131+.083*t]),.015,6)
      leafScroll('honey',side*.049,.701,.152,.123,.066,side*.757,-.33)
     }
     leafScroll('honey',0,.602,.154,.189,.068,.014,.048)
   })
   profile('chased',0,0,0,[[.969,.164],[.983,.163],[.993,.122],[1.014,.107],[1.054,.08],[1.181,.068],[1.21,.083,'ferric'],[1.223,.127,'ferric'],[1.26,.133,'chased'],[1.305,.129,'ferric'],[1.328,.137,'ferric'],[1.395,.13,'ferric'],[1.434,.152,'iron'],[1.462,.14,'peach'],[1.496,.135,'peach'],[1.591,.11,'rosa'],[1.622,.123,'peach'],[1.661,.096,'honey'],[1.768,.084,'peach'],[1.796,.103,'honey'],[1.849,.091,'peach'],[1.888,.105,'peach'],[1.95,.159,'honey'],[1.983,.151,'peach'],[2.011,.184,'antique'],[2.056,.187,'gilt'],[2.071,.12],[2.082,.114]],21)
   // The four spreading scrolled feet of the silvery plinth. The lower
   // shell, fluted swelling and acanthus neck are separate profiles.
   for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
     for(let d of [-1,1]){
       coil('chased',seq(18,s=>{
         let a=-.45+s*PI*2.4,r=.052-.046*s
         return [d*(.122-r*cos(a)),1.028-r*sin(a),.127+.021*s]
       }),.012,6)
       coil('chased',seq(9,s=>[d*(.151-.092*s-.023*sin(s*PI)),1.063+.132*s,.124-.063*s]),.014,6)
       leafScroll('chased',d*.072,1.058,.084,.132,.053,-d*.384,-.26*d)
     }
     for(let d=-3;d<=3;d++)leafScroll('chased',0,.987,.147,.052+.022*cos(d*.29),.031,d*.364)
     for(let d of [-1,1]){
       let pts=seq(10,t=>{
         let a=t*PI*1.812,h=.033-.03*t
         return [d*(.114+h*cos(a)),.638+h*sin(a),.149]
       })
       coil('honey',pts,.013,6)
       coil('honey',seq(9,s=>[d*(.088+.063*s-.017*sin(s*PI)),.631+.157*s,.135+.073*s]),.014,7)
     }
     if(i===0)projectArt('portalicon',0,.836,.237,.393,.051,f<0?[123,1152,244,1166]:[1019,1158,1136,1173],1.72)
   })
   ring(0,1.229,0,.118,18,(i,a)=>{
     ellipsoid('iron',0,.049,-.007,.022,.053,.028,6,4)
     if(!(i%2)){
        leafScroll('iron',0,.093,.015,.12,.082,-.14,.225)
        ellipsoid('iron',.006,.188,.031,.024,.019,.012,6,4)
     }
     // Carved ribs trace each change in radius, including the lower cabochons.
     let p=[[1.464,.144],[1.489,.146],[1.54,.134],[1.583,.117],[1.616,.118]]
     for(let k=0;k<p.length-1;k++)rod('honey',[0,p[k][0]-1.229,p[k][1]-.118],[0,p[k+1][0]-1.229,p[k+1][1]-.118],k===0?.004:.009,5,k<3?.009:.011)
     ellipsoid('peach',0,.256,.026,.019,.024,.013,5,3)
     ellipsoid('honey',0,.407,.002,.012,.022,.015,5,4)
     ellipsoid('peach',0,.502,-.024,.015,.067,.015,6,4)
     if(!(i%2)){
       for(let f of [-1,1])coil('peach',seq(7,t=>[f*(.002+.032*t),.549+.172*t,-.034+.063*t*t]),.008,5)
       leafScroll('peach',0,.559,-.026,.154,.06,.004,.025)
       ellipsoid('honey',0,.69,.026,.031,.016,.022,7,4)
     }
     for(let d of [-1,1])rod('peach',[d*.018,.742,.04],[0,.779,.068],.008,4)
     ellipsoid('gilt',0,.802,.068,.009,.021,.01,5,4)
   })
   for(let [m,y,r,h] of [['gilt',2.044,.104,.053],['smalt',2.095,.096,.186],['gilt',2.159,.098,.034],['gilt',2.272,.099,.033],['polished',2.285,.092,2.717],['gilt',2.316,.094,.011],['gilt',3.371,.094,.019],['chased',3.613,.094,.013],['gilt',3.624,.095,.029],['chased',4.953,.099,.013],['antique',4.977,.098,.024]]){
     cyl(m,0,y,0,r,h,34,y>4.9?'T':'')
   }
   ellipsoid('chased',0,5.01,0,.076,.022,.076,14,5)
   tube('linen',0,5.013,0,.049,.042,.126,13,'T')
   cyl('ivory',0,5.132,0,.041,.026,13,'T')
 })
}
function wrapWax(x,z,lo,hi,r,source,kind){
 const w=hi-lo
 const [l,b,h,y]=source
 for(let rear=0;rear<2;rear++)group(x,lo,z,rear*PI,()=>{
   let wax=(s,t)=>{
     let a=(s-.5)*PI
     let rho=r*(1+.0065*sin(t*64))
     return [rho*sin(a),w*t,rho*cos(a)]
   }
   tint(1.215,()=>surf('portalicon',15,38,wax,(s,t)=>{
     let v=mix(l,h,t),u=sin((s-.5)*PI)
     return [(v+u*(kind===1?14:kind===2?13:9))/1280,1-mix(b,y,t)/1706.667]
   }))
 })
 for(let t of [.008,.989])cyl('antique',x,lo+w*t,z,r+.005,.013,16,'')
 disk('linen',x,hi,z,r,18)
 if(kind===2){
    tube('antique',x,hi,z,r,.045,.057,19,'T')
    cyl('ivory',x,hi+.051,z,.016,.112,9)
 }else{
    let f=kind===1?.046:.015
    tube('linen',x,hi,z,f*.913,.823*f,.115,13,'T')
    if(kind===1)ellipsoid('ivory',x,hi+.108,z,f*.858,.051,f*.858,11,5)
 }
}
function otherCandles(f){
 const x=f*2.44-.049
 group(x,0,1.661,0,()=>{
  profile('polished',0,0,0,[[.041,.23],[.061,.263],[.108,.201],[.132,.184],[.169,.198],[.192,.144],[.394,.082],[.655,.116],[.712,.126],[.774,.121],[.806,.077],[.919,.094],[.953,.117],[.981,.089],[1.523,.052],[1.726,.054],[1.792,.073],[1.806,.102],[1.832,.085],[1.873,.091],[1.902,.104],[1.92,.073],[1.963,.114],[2.012,.264],[2.067,.282,'chased'],[2.096,.234,'silver'],[2.122,.127,'gold'],[2.159,.104],[2.197,.103],[2.253,.164],[2.371,.16],[2.392,.095]],19)
  ring(0,0,0,.107,12,(i)=>{
   ellipsoid('gold',0,1.836,0,.03,.049,.021,6,4)
   if(i%3===0){
    const knee=seq(16,t=>{
      let d=PI*2.28*t
      return [0,.158-(.09-.076*t)*sin(d),.135+(.071-.064*t)*cos(d)]
    })
    coil('antique',knee,.019,7)
    coil('antique',seq(9,t=>[0,.169+.253*t,.185-.212*t+.013*cos(t*tau)]),.023,6)
    coil('polished',seq(8,t=>[0,.99-.195*t,.002+.023*sin(t*PI)]),.013,6)
    leafScroll('polished',0,.191,.086,.209,.084,-.013,.11)
   }
   rod('polished',[0,.404,-.028],[0,.716,.013],.009,4,.021)
   rod('polished',[0,.716,.013],[0,.789,-.014],.021,5,.009)
   for(let f of [-1,1])rod('gilt',[.029*f,2.261,.048],[-.029*f,2.369,.048],.006,4)
  })
  wrapWax(0,0,2.391,5.061,.085,[91,742,115,211],1)
 })
 // Second pair of cream wax shafts, further back on the return.
 let p=2.479*f-.039
 profile('antique',p,0,.683,[[.445,.187],[.586,.18],[.652,.099],[.81,.114],[.898,.127],[.997,.065],[1.224,.072],[1.259,.09],[1.303,.072],[1.597,.056],[1.83,.117],[1.987,.106],[2.081,.134],[2.121,.207],[2.161,.21],[2.177,.111],[2.245,.104],[2.311,.136],[2.337,.153],[2.445,.151],[2.56,.098]],16)
 wrapWax(p,.683,2.561,5.458,.087,[164,728,174,232],0)
 for(let y of [2.967,4.752])cyl('bronze',p,y,.683,.091,.046,19,'')
 const a=1.63*f-.036
 profile('gilt',a,0,.736,[[.42,.167],[.5,.169],[.533,.107],[.625,.096],[.683,.118],[.735,.083],[.802,.109],[.96,.061],[1.029,.105],[1.174,.074],[1.211,.101],[1.291,.091],[1.42,.048],[1.773,.04],[1.819,.069],[1.843,.046],[1.972,.061],[1.998,.103],[2.035,.108],[2.071,.15],[2.111,.181],[2.145,.129],[2.174,.062]],14)
 for(let y=1.28;y<1.796;y+=.065)profile('brass',a,y,.736,[[0,.038],[.022,.054],[.04,.052],[.053,.038]],12)
 wrapWax(a,.736,2.173,3.631,.059,[327,819,345,579],2)
 let b=1.322*f-.047
 profile('gilt',b,0,.98,[[.413,.201],[.455,.201],[.496,.142],[.537,.167],[.577,.119],[.643,.113],[.707,.085],[.749,.126],[.77,.082],[1.37,.049],[1.431,.09],[1.468,.069],[1.598,.063],[1.803,.044],[1.909,.061],[1.944,.117],[1.978,.117],[2.001,.066],[2.072,.143],[2.117,.149],[2.141,.072],[2.19,.074],[2.237,.041],[2.716,.026],[3.284,.023],[3.306,.043],[3.329,.077],[3.336,.063]],14)
 for(let j=0;j<9;j++){
    let a=tau*j/9,u=b+.129*sin(a),z=.98+.129*cos(a)
    rod('gold',[u,2.081,z],[u+.062*cos(a),2.194,z-.062*sin(a)],.009,5)
 }
 cyl('linen',b,3.334,.98,.016,.34,12)
 let w=f*1.751-.05
 profile('antique',w,0,1.26,[[.451,.14],[.534,.16],[.57,.107],[.812,.146],[.88,.119],[.946,.131],[.993,.081],[1.151,.096],[1.198,.083],[1.271,.115],[1.427,.054],[1.736,.038],[1.81,.076],[1.864,.099],[1.886,.143],[1.91,.134]],12)
 cyl('peach',w,1.91,1.26,.044,1.208,12)
 tube('iron',w,3.118,1.26,.081,.002,.143,12,'B')
}
function approach(){
 // Bicolour diagonal pavement. Smaller lobed quarries end at the candle
 // plinths. The larger lozenges run toward the iconostasis.
 block('column',-2.234,2.16,.001,.024,-.091,6.221,'B')
 // The first bands carry their real worn edges and veining. UVs
 // follow the lens over the pavement instead of an orthographic crop.
 const slab=(x,z)=>{
   let u=x+.0992064,v=.037-1.64227,w=z-7.97365
   let d=u*.0045158+v*.064115-w*.997932
   let a=(u*.9999874+v*.001899+w*.004647)/d,b=(u*.002193-v*.99794-w*.0641053)/d
   let r=3343.995*(1+.052529*(a*a+b*b))
   return [.5+a*r/3024,.5-b*r/4032]
 }
 block('obsidian',-1.237,1.047,.022,.033,2.852,6.161,'B')
 for(let j=0;j<13;j++)for(let i=-3;i<=3;i++){
   let x=(i+j%2*.5)*.45-.09,z=3.121+j*.236
   if(abs(x+.09)>1.111)continue
   let ref=j<7
   let m='pietra'
   let r=ref?1.137:rand(.982,1.169)
   tint(r,()=>grid(m,6,6,(s,t)=>{
     let X=x+.224*(s-t),Z=z+.235*(1-t-s)
     let V=Z-.472*(j>10?5:j>6?3:j>4?2:0)
     return [[X,.0337+.0038*min(s,t,1-t,1-s)*2,Z],UP,...slab(X,V)]
   }))
 }
 box('obsidian',-.09,.029,1.578,1.836,.013,2.165,'B')
 for(let j=0;j<13;j++)for(let i=-3;i<=3;i++){
   let x=i*.245-.09,z=2.509-j*.311
   if(abs(x+.09)>.835||z<.499)continue
   let m=pick(['ivory','column','honey','cipollino','column'])
   tint(rand(.821,1.061),()=>grid(m,24,2,(s,t)=>{
     let a=s*tau,R=t*(.098+.018*cos(4*a)-.003*cos(8*a))
     return [[x+1.062*R*sin(a),.041-.0034*t*t,z+1.351*R*cos(a)],UP,x+R*sin(a),z-R*cos(a)]
   },true))
 }
 for(let f of [-1,1]){
   box('ivory',1.268*f-.09,.031,4.596,.298,.021,3.497)
   box('ivory',1.07*f-.09,.032,1.617,.326,.021,2.189)
   for(let [y,h,w,m] of [[.114,.175,.949,'column'],[.224,.062,.961,'honey'],[.328,.147,.948,'peach'],[.412,.039,.998,'honey']]){
     box(m,1.721*f-.051,y,1.184,w,h,2.32,'B')
   }
   for(let i=0;i<=4;i++){
     let u=f*2.524-.029,z=2.889+i*.592
     cyl('iron',u,.021,z,.017,.858,8)
     if(i<4){
       rod('iron',[u,.871,z],[u,.87,z+.611],.018,7)
       rod('iron',[u,.138,z],[u,.138,z+.592],.012,6)
       for(let j=1;j<=4;j++)cyl('iron',u,.138,z+j*.118,.009,.731,5,'')
     }
     if(i===0||i===4)box('iron',u,.034,z,.421,.027,.089)
   }
 }
 box('honey',-.087,.031,2.766,2.489,.027,.218)
}
export function outerEntry(){
 group(datum,0,0,PI/2,()=>{
  tag('apron',approach);mouth()
  for(let f of [-1,1])tablet(f)
  for(let i=0;i<4;i++)twist(i)
  parapetEast();soffitIcon();silverPanel();medallions();lightCrown();pelmet()
  tag('apron',()=>{for(let f of [-1,1]){greatCandle(f);otherCandles(f)}})
  lamp(0,3.587,1.813,2.11,1.187,[1,.796,.627])
  lamp(-1.89,4.37,2.292,1.063,1.064,[1,.811,.732])
  lamp(1.872,4.447,2.074,1.177,1.091,[1,.829,.754])
  lamp(0,6.138,2.284,1.941,1.504,[1,.804,.626])
  lamp(0,2.42,.854,.241,.481,[1,.458,.221])
 })
}
