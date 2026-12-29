import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import fs from 'node:fs'
import {reliefParts,reliefSides} from './reliefParts.mjs'
import {indexedSurface} from './geom.mjs'
import {innerWall,passage,passageHeight} from './measures.mjs'
import {trumpeting} from './chapelCarving.mjs'
import {leafScroll,patera} from './ornament.mjs'
// Low doorway to the burial chamber. Coordinates are metres X north,
// Y above Rotunda floor, Z east. Estimated face from five views of the
// carved front. The middle of the passage and the north angel are inferred.
// See the Edicule study for calibration, masks and the supported regions.
const developed=fs.readFileSync(new URL('lintel.bin',import.meta.url))
const heightGrid=new Int16Array(developed.buffer,developed.byteOffset,developed.byteLength/2)
if(heightGrid.length!==517*539)throw Error('wrong door development')
function raised(x,y){
 const u=clamp((x+.686)*400,0,515.999),v=clamp((y-.992)*400,0,537.999)
 const a=floor(u),b=floor(v),i=a+517*b
 return mix(mix(heightGrid[i],heightGrid[i+1],u-a),mix(heightGrid[i+517],heightGrid[i+518],u-a),v-b)*.00005
}
function profileAt(x,p){
 for(let i=2;i<p.length;i+=2)if(x*1e3<=p[i]){
  return mix(p[i-1],p[i+1],clamp((x*1e3-p[i-2])/(p[i]-p[i-2])))*.001
 }
 return p.at(-1)*.001
}
const hem=x=>profileAt(x,[-398,1183,-377,1182,-358,1178,-332,1178,-328,1188,-325,1199,
 -306,1200,-266,1202,-251,1208,-246,1228,-241,1233,-207,1244,-193,1250,-189,1259,
 -186,1272,-166,1277,-141,1281,-128,1289,-124,1308,-119,1311,-96,1315,-75,1320,
 -66,1326,-62,1334,-60,1355,-56,1359,-31,1362,-3,1362,2,1359,5,1337,11,1328,
 19,1325,46,1328,67,1329,78,1327,81,1301,86,1296,124,1290,148,1287,154,1264,
 159,1257,195,1241,207,1236,212,1213,219,1209,250,1205,263,1198,267,1188,
 278,1181,291,1179,316,1184,328,1188])
const crown=x=>profileAt(abs(x+.056),[0,2315,42,2312,91,2302,141,2284,184,2252,221,2212,262,2146,281,2114,298,2090,312,2080,331,2074,362,2070,620,2069])+.029*x
const N=.32,S=-.396,drip=1.525
const ivory='shrineIvory',under='shrineAsh',dark='shrineSeam',red='shrineHoney'
const soft=(a,b,v)=>{let f=clamp((v-a)/(b-a));return f*f*(3-2*f)}
const headerH=x=>1.552+profileAt(abs(x+.048),[0,153,61,151,120,139,170,120,207,96,264,59,309,23,344,4,400,2])+.014*x
function Z(x,y){
 let r=abs(x+.037)
 let z=max(-.023+max(0,r-.512)*.253,raised(x,y))
 if(y>1.501){
  const band=headerH(x),v=soft(1.49,1.535,y)*soft(.19,.393,r)
  const limit=.127+.05*soft(.331,.093,r)+.028*soft(.454,.555,r)
  z=mix(z,clamp(z,.099,limit),v)
  const crownBlend=soft(.411,.286,r)
  const arch=soft(band-.077,band-.016,y)*crownBlend
  z=mix(z,corniceZ(x)-.005,max(arch,.92*soft(band-.031,band-.009,y)))
 }
 return z
}
// The top of the curved ivory moulding below the pair of palms. A
// narrow return rolls away from the eye where it meets the grey stone.
const corniceZ=x=>profileAt(x,[-421,106,-382,107,-323,118,-283,143,-241,163,-169,183,-116,196,-52,203,10,195,54,183,114,187,157,179,206,148,246,117,285,111,406,104])
const point=(x,y)=>[x,y,Z(x,y)]
function engraving(a,b,p,q,k,h){
 tint(1.044,()=>grid('angelDoor',k,h,(s,t)=>{
   const x=mix(a,b,s),y=mix(p(x),q(x),t)
   const f=.0051,n=unit([Z(x-f,y)-Z(x+f,y),Z(x,y-f)-Z(x,y+f),2.49*f])
   return [point(x,y),n,(x+.708)/1.344,1-(2.342-y)/1.36]
 }))
}
function patch(m,p,n,l,rev=false){
 const v=(x,y)=>p(clamp(x),clamp(y))
 grid(m,n,l,(s,t)=>{
   const a=v(s,t)
   let d=crossP(minus(v(s+.004,t),v(s-.004,t)),minus(v(s,t+.004),v(s,t-.004)))
   return [a,unit(rev?mul(d,-1):d),a[0]+a[2]*.427,a[1]+a[2]*.69]
 },rev)
}
const back=(x,y)=>[x,y,-.064]
const seal=(m,a,b,k,rev=false)=>patch(m,(s,t)=>interp(a(s),b(s),t),k,3,rev)
function sculptedFace(){
 const bottom=()=>.998,band=()=>drip
 const ranges=[[-.674,-.612,16],[-.612,S,60],[S,N,204],[N,.532,56],[.532,.592,16]]
 // Match samples on the boundaries of adjacent charts. All lower pieces
 // share the same top row, even where the mouth edge below is scalloped.
 for(const [a,b,n] of ranges){
  header(a,b,n)

  if(a===S)engraving(a,b,hem,band,n,104)
  else if(a===N||b===S)engraving(a,b,bottom,band,n,104)
  else seal(under,s=>point(mix(a,b,s),drip),s=>back(mix(a,b,s),drip),n,true)
 }
 for(let f of [1,-1]){
  let u=f<0?-.674:.592,d=f<0?-.612:.532,c=f<0?S:N
  seal(under,s=>point(u,mix(drip,headerH(u),s)),s=>back(u,mix(drip,headerH(u),s)),24,f>0)
  seal(under,s=>point(d,mix(.998,drip,s)),s=>back(d,mix(.998,drip,s)),104,f>0)
  seal(ivory,s=>point(c,mix(.998,hem(c),s)),s=>back(c,mix(.998,hem(c),s)),36,f<0)
  box(ivory,c+f*.069,1.343,-.017,.141,.35,.117)
  box(under,d-f*.077,1.25,-.012,.145,.49,.102)
  rod(under,[c+.008*f,1.023,.113],[c+.008*f,1.49,.102],.006,8)
  seal(under,s=>point(mix(c,d,s),.998),s=>back(mix(c,d,s),.998),42,f>0)
 }
}
function joinery(){
 // A-D on the sloping wall of the inner cell, B-C to the chapel.
 const [A,B,C,D]=passage
 const across=(a,b,s,h)=>[-mix(a[1],b[1],s),h,mix(a[0],b[0],s)]
 const outer=(s,y)=>across(C,B,s,y)
 const inner=(s,y)=>across(D,A,s,y)
 function arc(p,s){
  return p(s,passageHeight(s,p===outer?0:1))
 }
 const lip=s=>{
  const x=mix(S,N,s)
  return point(x,hem(x))
 }
 patch(ivory,(s,t)=>{
   const r=lip(s),x=r[0]
   const q=interp(r,arc(outer,s),t)
   const a1=sin(PI*t)
   q[1]-=a1*(.011+.005*sin(x*89))+.004*sin(t*5*PI)*sin(t*PI)
   q[2]+=.011*a1*cos(92*x)*sin(2.67*t)
   return q
 },204,12,true)
 // Return of the hem on the underside. The rolled ends can still be
 // seen as the visitor ducks under each fold of the carved drapery.
 patch(ivory,(s,t)=>{
  const [x,y,z]=lip(s),a=t*PI
  return [x,y-.0091*sin(a),z-.008*(1-cos(a))+.002*sin(a*2)]
 },204,4,true)
 for(let f of [-1,1]){
  let s=f===-1?0:1,x=s?N:S,front=outer(s,0)
  seal(ivory,t=>[x,mix(.123,hem(x),t),.023],t=>[front[0],mix(.123,passageHeight(s,0),t),front[2]],18,f<0)
  const upr=(t,g)=>interp(outer(s,mix(.093,passageHeight(s,0),t)),inner(s,mix(.093,passageHeight(s,1),t)),g)
  patch(ivory,(g,t)=>upr(t,g),10,10,s>0)
  for(let [y,h,m] of [[.158,.067,'shrineHoney'],[.202,.018,under],[.609,.0021,dark],[.904,.0022,dark]]){
   let p=(v,y)=>plus(interp(outer(s,y),inner(s,y),v),[-.002*f,0,0])
   patch(m,(g,t)=>p(g,mix(y-h/2,y+h/2,t)),6,1,s>0)
  }
 }
 patch('rosa',(s,t)=>interp(outer(s,.117),inner(s,.117),t),8,8)
 // A slightly offset lining following both mouths of the existing opening.
 const barrel=(s,t)=>interp(arc(outer,s),arc(inner,s),t)
 patch(under,barrel,56,16,true)
 for(let [a,b] of [[0,.022],[.131,.135],[.601,.604],[.953,.965],[.991,.999]]){
  patch(a===0?dark:'shrineAsh',(s,t)=>{
   let p=barrel(s,mix(a,b,t)),d=a===0?.006:.0031
   return [p[0]+d*(1-s*2),p[1]-d*sin(PI*s),p[2]]
  },56,2,true)
 }
 // Close only the angel side here. The other end belongs to the
 // lettered east wall of the inner chamber. Keeping a single skin
 // avoids a second arch intercepting the light inside the barrel.
 patch('ivory',(s,t)=>interp(arc(outer,s),outer(s,3.907),t),204,7)
 for(const [from,to] of [[C,innerWall[12]],[innerWall[1],B]]){
   patch('ivory',(s,t)=>across(to,from,s,mix(.061,3.907,t)),3,12)
 }
}
export function carvedDoor(){
 group(0,0,0,PI/2,()=>{
  joinery()
  sculptedFace()
  archRim()
  stoneOrnaments()
  pilasters()
  annunciation()
  trumpeting(crown)
  lamp(.152,1.812,.748,.394,.541,[1,.799,.602])
 })
}

const curve=(m,points,r,n=6)=>coil(m,points.map(([x,y,z])=>[x*.001,y*.001,z*.001]),r*.001,n)
function pilasters(){
 for(const f of [-1,1]){
  let cx=(f>0?.422:-.496),dx=f>0?.304:-.371
  cyl(red,dx,1.02,.067,.021,hem(dx)-1.008,18)
  cyl(under,dx,1.018,.067,.022,.018,18)
  cyl(ivory,dx,hem(dx)-.009,.068,.023,.021,18)
  group(cx,0,0,0,()=>{
   box(ivory,0,.56,.007,.199,.89,.156,'B')
   panel(ivory,0,.57,.089,.161,.704,.094)
   box(dark,0,.147,.04,.245,.063,.19,'B')
   box(ivory,0,.184,.04,.222,.031,.164,'B')
   for(let y of [.207,.224,.389,.925,.949,.98,1.002]){
    let cap=y>.962,lo=y<.235,med=y===.389
    let w=med?.196:cap?.233:lo?.215:.207
    box(y===.949||lo?under:ivory,0,y,cap?.036:.031,w,cap?.028:.019,cap?.204:.163,'B')
    if(y!==.925)rod(ivory,[-w*.495,y+.006,.033+(cap?.102:.081)],[w*.495,y+.006,.033+(cap?.102:.081)],.006,8)
   }
   for(let i=-4;i<=4;i++){
    ellipsoid(ivory,i*.022,.966,.111,.008,.015,.007,7,6)
    if(i<4)rod(under,[i*.022+.011,.959,.11],[i*.022+.011,.974,.111],.0029)
   }
   for(let r of [1,-1]){
    box(ivory,r*.089,.574,.088,.019,.713,.025,'K')
    rod(ivory,[r*.079,.241,.099],[r*.079,.92,.1],.004,8)
   }
   // Small red niche, acanthus fan and the fluted support below it.
   ellipsoid(red,0,.756,.086,.057,.082,.006,17,8)
   for(let i=-2;i<=2;i++){
    leafScroll(ivory,0,.73,.098,.086-.019*abs(i),.029,.476*i,.153*i)
    let a=.476*i
    rod(under,[0,.73,.101],[sin(a)*.042,.73+.042*cos(a),.114],.0028,5)
   }
   for(let r of [-1,1]){
    rod(ivory,[r*.033,.8,.092],[r*.034,.858,.092],.0046,6,.001)
    for(let i=0;i<3;i++){
      const dr=i*7*r
      curve(i==1?under:ivory,[[0,722,112],[24*r,718,117],[r*40+dr,703,115],[r*48+dr,670,112],[r*49+dr,584,107],[r*51+dr,489,106],[r*58+dr,440+i*8,109],[r*64+dr,435+i*8,118]],i===0?6:4)
    }
    leafScroll(ivory,r*.056,.414,.113,.091,.034,.131*r,.216*r)
   }
   cyl(ivory,0,.394,.085,.032,.318,15)
   profile(ivory,0,.394,.089,[[0,.037],[.01,.039],[.016,.032],[.03,.031],[.282,.031],[.287,.037],[.31,.038],[.323,.028]],15)
   // The long stem tapers in the older photographs. The lower plinth
   // disappears behind the foreground stone. Its small details are inferred.
   for(let i=-2;i<=2;i++)leafScroll(ivory,.007*i,.256,.092,.104-.01*abs(i),.028,i*.305,.192*i)
   ellipsoid(ivory,0,.721,.112,.027,.009,.009,12,6)
  })
 }
}
function annunciation(){
 // A single winged figure stands beneath the lettering on the right.
 // Only part is visible from the axial position. This low relief
 // indicates its outline and drapery without supplying further text.
 group(.425,1.026,.106,-.017,()=>{
  box(under,0,.008,.012,.158,.016,.032,'K')
  box(ivory,0,.017,.015,.14,.007,.036,'K')
  for(let r of [-1,1]){
   box(ivory,.098*r,.164,.002,.012,.324,.014,'K')
   rod(ivory,[.089*r,.024,.009],[.089*r,.35,.009],.0036)
   const pos=(x,y,z)=>[r*x*.001,y*.001,z*.001]
   const skin=(s,t)=>{
    const u=sin(PI*t)
    return [r*(.008+.017*u+t*.064+s*u*.009),.209+t*.079-.109*s*u,.002+.012*u*(1-s*.38)]
   }
   patch(under,skin,8,10,r<0)
   for(let i=0;i<7;i++){
    const s=i/7
    const line=Array.from({length:10},(_,k)=>{
      const p=skin(s,k/9)
      return [p[0],p[1]-.003,p[2]+.0023]
    })
    coil(ivory,line,i<2?.004:.0031,6)
   }
   ellipsoid(ivory,.014*r,.027,.016,.01,.012,.013,9,6)
   // Folded sleeves and arms.
   const ends=r<0?[46,209,36]:[17,166,34]
   rod(ivory,pos(14,202,23),pos(36,169,26),.013,10,.01,true)
   rod(ivory,pos(36,169,26),pos(...ends),.01,10,.006,true)
   ellipsoid(ivory,...pos(...ends),.006,.008,.006,8,6)
  }
  // A fine staff and nimbus, with the carved head turned toward the door.
  rod(under,[-.046,.025,.033],[-.046,.245,.032],.003,7,.002)
  sphere(ivory,-.046,.249,.032,.0044,8,5)
  let disc=Array.from({length:26},(_,j)=>[-.008+.035*sin(j*tau/25),.249+.035*cos(j*tau/25),.02])
  rod(under,[-.008,.249,0],[-.008,.249,.019],.035,24,.036,true)
  coil(ivory,disc,.0041,6)
  ellipsoid(under,-.009,.248,.024,.022,.025,.012)
  ellipsoid(ivory,-.012,.245,.03,.016,.021,.013,12,8)
  ellipsoid(under,-.019,.244,.043,.0027,.0043,.0022,6,5)
  for(let j=0;j<7;j++)sphere(under,.009+.003*cos(j*PI*.287),.236+j*.003,.028,.004)
  rod(ivory,[0,.197,.019],[-.008,.229,.027],.012,9,.009)
  patch(ivory,(s,t)=>{
   const a=tau*s,b=.011+.003*cos(8*a),h=.032+.191*t
   const w=.013+.016*(1-t)**3+.011*sin(t*PI*1.21)**2+.009*t*t
   return [w*sin(a)-.004*t,h,.016+b*cos(a)]
  },28,14)
  for(let i=-3;i<=3;i++){
   let a=i*.007
   curve(i%2?ivory:under,[[i*8,30,28],[i*7.5+3,44,29],[i*6,93,30],[i*4,143,32],[i*6-2,171,29],[i*4-7,207,28]],i%2?2.4:2)
  }
  for(let i of [-1,1]){
   ellipsoid('shrineSeam',i*.005-.014,.247,.042,.002,.0009,.0013,6,4)
   curve(under,[[-17,238,42],[-15,237,43],[-12,238,42]],.82)
  }
  curve(under,[[-21,184,34],[-9,167,36],[13,156,34],[17,154,33]],3.1)
  curve(ivory,[[13,204,32],[1,183,32],[-21,166,34]],3.7)
 })
}


function archRim(){
 const t=x=>mix(.51,1,soft(.396,.268,abs(x+.048)))
 const ridge=(s,d,z)=>{
  const x=mix(-.461,.363,s)
  return [x,headerH(x)+d*t(x)+.001,corniceZ(x)+z]
 }
 // The light lip on the dark ground runs behind the two vases.
 for(const [h1,z1,h2,z2,m] of [
  [-.014,-.019,-.009,-.003,under],[-.009,-.003,-.008,.001,ivory],
  [-.008,.001,.003,.004,ivory],[.003,.004,.007,0,ivory],
  [.007,0,.009,-.025,under],[.009,-.025,.01,-.069,dark],
  [.01,-.069,.01,-.2,'shrineGrey']]){
   patch(m,(s,v)=>ridge(s,mix(h1,h2,v),mix(z1,z2,v)),132,2)
 }
 // Crown below the foliate relief. Keep slivers of dark marble
 // visible between the leaves and the small projecting plinth.
 const support=(s,v)=>{
   let x=mix(-.414,.343,s),r=abs(x+.038)
   let front=corniceZ(x)-.025
   return [x,headerH(x)+mix(-.034,.103,v),mix(front,.067+.062*soft(.363,.049,r),soft(.375,1,v))]
 }
 patch('shrineGrey',support,106,9)
 seal('shrineGrey',s=>support(s,1),s=>back(support(s,1)[0],support(s,1)[1]),106)
 for(let j of [0,1])seal('shrineGrey',s=>support(j,s),s=>back(support(j,s)[0],support(j,s)[1]),15,j===1)
}
function header(a,b,n){
 engraving(a,b,()=>drip,headerH,n,46)
 seal('shrineAsh',s=>point(mix(a,b,s),headerH(mix(a,b,s))),s=>back(mix(a,b,s),headerH(mix(a,b,s))),n)
}
// Read the nine independently triangulated ornaments. Sculpted returns
// are estimated from the side photographs, then connected to the backing
// on the arch. The front mesh remains in camera coordinates.
const parts=reliefParts(fs.readFileSync(new URL('leaves.bin',import.meta.url)))
function stoneOrnaments(){
 // Grey stone back and the concentric moulding at its head.
 let lr=-.674,rr=.592
 const cp=s=>mix(lr,rr,s)
 let plane=(s,t)=>[cp(s),mix(1.479,crown(cp(s)),t),.014+sin(t*PI)*.006]
 patch('shrineGrey',plane,124,42)
 for(let f of [0,1]){
  seal(dark,t=>plane(f,t),t=>[cp(f),plane(f,t)[1],-.061],31,f===1)
 }
 seal('shrineAsh',t=>plane(t,1),t=>[cp(t),crown(cp(t)),-.058],124)
 for(let [off,r,m,d]of [[.012,.012,under,.018],[.032,.007,'shrineGrey',.026],[.041,.003,'shrineGold',.038],[.052,.009,'shrineGrey',.029]]){
  let route=Array.from({length:123},(_,k)=>{let x=cp(k/122);return [x,crown(x)-off,d]})
  coil(m,route,r,7)
 }
 // Coursed ledges run through the side posts. Behind the high shell
 // there is a rounded central boss, and a second plinth above the arch.
 for(let f of [1,-1]){
  const x=f>0?.436:-.505
  box(under,x,1.566,.046,.283,.036,.106,'K')
  box('shrineGrey',x,1.581,.057,.275,.006,.083,'K')
  box(ivory,x,1.59,.059,.274,.012,.095,'K')
  ellipsoid('shrineGrey',x,1.789,.047,.095,.175,.054,24,12)
  const vx=x-f*.117
  // Small return under each of the overhanging leaves.
  box('shrineGrey',vx,1.625,.054,.064,.115,.073,'K')
  ellipsoid('shrineGrey',vx,1.767,.041,.064,.155,.06,16,11)
  ellipsoid('shrineGold',x+.005,1.931+(f>0?.03:0),.125+.012*f,.021,.044,.017,15,12)
 }
 ellipsoid('shrineGrey',-.047,2.052,.045,.208,.171,.172,32,18)
 ellipsoid('shrineGrey',-.04,1.841,.046,.285,.19,.117,27,18)
 box(under,-.048,1.708,.124,.13,.013,.155,'K')
 box(ivory,-.046,1.707,.133,.144,.009,.163,'K')
 rod('shrineGold',[-.112,1.701,.207],[.022,1.701,.207],.004,7)
 // A thin cushion beneath the incised letters and the projecting
 // arms of the inlaid red cross.
 const xl=-.034
 for(const [y,w,h]of [[1.422,.0116,.078],[1.423,.074,.012]]){
  let pos=Z(xl,y)
  tint(.859,()=>box(red,xl,y,pos+.0005,w+.002,h+.002,.009,'K'))
  box('rubyStone',xl,y,pos+.006,w,h,.004,'K')
 }
 for(let r of [-1,1])box(red,xl+r*.034,1.423,Z(xl,1.423)+.006,.007,.016,.005,'K')
 box('rubyStone',xl,1.383,Z(xl,1.422)+.006,.032,.008,.006,'K')
 for(let k=0;k<parts.length;k++){
  const {front,faces,movement}=parts[k]
  const isGold=k===0||k>=3,edgeMat=isGold?'shrineGold':under
  tint(k===2?1.039:1.067,()=>indexedSurface('angelDoor',front,faces,movement))
  reliefSides(parts[k],edgeMat)
 }
}

