import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import fs from 'node:fs'
import {outerCupola,yard} from './helenaCupola.mjs'
import {courtTree} from './courtTree.mjs'
import {range} from './refectory.mjs'
import {bells} from './bells.mjs'
import {houses} from './laneHouses.mjs'
import {cells} from './cells.mjs'
import {eastYard} from './yardGarden.mjs'
import {withSeed} from './geom.mjs'
// The internal origin is the vertical axis of the cupola, +Z towards
// the bells. Coordinates of the separate west survey face into the court.
import {faceOrigin,faceAngle,nAngle,nX,nZ,toWall,wallAxes,courtLevel as elevation} from './roofFrame.mjs'
const cameras=JSON.parse(fs.readFileSync(new URL('./cloisterViews.json',import.meta.url)))
const data=fs.readFileSync(new URL('./cloister.bin',import.meta.url))
const depth=new Int16Array(data.buffer,data.byteOffset,421*163)
const mapTex='cloisterFace'
const plate=(x,y)=>[(x+11.25)/17.5,y/6.75]
const sat=(t,a,b)=>clamp((t-a)/(b-a))
const smooth=(x,a,b)=>{let k=sat(x,a,b);return k*k*(3-2*k)}
export function courtPhoto(k,[x,y,z]){
 let [u,v]=wallAxes(x,z)
 return photo(k,[u,y,v])
}
function photo(k,p){
 let [t,R,[f,u,v,h],height]=cameras[k],d=minus(p,t)
 let [x,y,z]=R.map(row=>row[0]*d[0]+row[1]*d[1]+row[2]*d[2])
 x/=z;y/=z;let l=f*(1+h*(x*x+y*y))
 return [clamp((u+x*l)/1280,.001,.999),clamp(1-(v+y*l)/height,.001,.999)]
}
// Small inflected silhouette of the upper weathered course. The grid
// extends above it in the source, to include the flat return at the end.
const sky=x=>min(6.747,6.529+.0457*x+.027*sin(.622*x)+.014*cos(2.81*x))
const at=(x,y)=>depth[clamp(Math.round(24*(x+11.25)),0,420)+421*clamp(Math.round(24*y),0,162)]*.001
function adjusted(x,y){
 let d=at(x,y)
 // No reliable stereo on the projecting grille or on the bottom steps.
 // The relief of these elements is built in their own frames.
 if(x< -7.708){
   let a=smooth(x,-7.69,-8.181)*smooth(y,4.716,4.123)
   d=mix(d,(x< -10.527?.15:.092)+clamp((d-.092)*.178,-.023,.022),a)
 }
 if(x< -8.7&&y>4.25)d=clamp(d,-.146,.151)
 if(x< -5.52&&y>4.743)d=mix(d,clamp(d,-.174,.015),smooth(y,4.8,5.465))
 if(abs(x+5.363)<.573&&y<1.337)d=mix(d,.134,smooth(y,1.385,1.198))
 if(x> -7.76&&x< -6.983&&y<1.452)d=clamp(d,.043,.096)
 for(let [s,t,b,w,h,D] of holes){
   let k=max(abs(x-s)-w*.5,abs(y-t-h*.5)-h*.5)
   if(k>=.073)continue
   d=mix(d,b-.016,smooth(k,.073,-.022))
   if(D<0&&k<.045)d=min(d,b+.023)
 }
 for(let [a,b,t,g] of shelves){
   if(y<b-.018||y>t+.055||abs(x-a)>.506)continue
   let k=max((abs(x-a)-.321),b+.051-y,y-t)
   d=mix(d,min(d,g+.115),smooth(k,.097,-.041))
 }
 // Small cap and sill of the exposed lancet in the south infill.
 if(x< -7.655&&x> -7.998&&y>1.203&&y<1.816){
    let k=max(abs(x+7.832)-.092,abs(y-1.534)-.236)
    d=mix(d,-.172,smooth(k,.048,-.021))
 }
 // Do not let the edge of the new north timber porch distort the surface.
 if(x>5.742&&y>4.159)d=mix(d,.286,smooth(x,5.697,6.117))
 if(y<.283&&x<3.91)d=mix(d,max(.106,d),smooth(y,.281,.06))
 if(x>3.938&&y<.38)d=min(d,y>.235?at(x,.434):.081)
 return d
}
const shelves=[[-6.539,1.413,3.198,.161],[-1.602,1.473,2.615,.069],[3.422,1.528,2.264,.124]]
// Centre, bottom, setback, width, height and model pattern. Exposed edges
// of these recesses belong to the continuous measured plaster surface.
const holes=[
 [-9.113,2.624,-.214,.936,1.655,0],[-10.242,1.111,-.216,.528,1.071,0],[-9.162,1.139,-.245,.816,1.046,0],
 [-5.367,1.25,-.068,.731,1.423,1],[-2.479,.301,-.084,.658,1.174,2],[-.623,.213,-.137,.676,1.289,3],
 [-.724,2.344,-.151,.349,.679,4],[.884,3.384,-.113,.569,1.064,5],[-2.413,1.748,.013,.511,.238,6],
 [-4.046,4.011,-.263,.268,.493,-1],[-2.649,3.331,-.143,.096,.167,-1]
]
function courtFabric(){
 
 function sample(x,y){
   let b=y*24,k=floor(b)
   let z=adjusted(x,k/24)
   return mix(z,adjusted(x,(k+1)/24),b-k)
 }
 let face=(i,j)=>{
   let x=i/24-11.25,m=sky(x),b=j/24,y=b-mix(0,6.75-m,smooth(b,4.832,6.75))
   return [x,y,sample(x,y)]
 }
 let A=Array.from({length:163},(_,j)=>Array.from({length:421},(_,i)=>face(i,j)))
 tint([1.111,1.092,1.054],()=>grid(mapTex,420,162,(u,v,i,j)=>{
   let p=A[j][i],a=minus(A[j][min(i+1,420)],A[j][max(0,i-1)])
   let b=minus(A[min(j+1,162)][i],A[max(j-1,0)][i])
   let n=unit(crossP(a,b))
   return [p,unit([n[0],n[1],n[2]+.097]),...plate(...p)]
 }))
 // Continue the base into the small fall in the paving beside the corner.
 grid('oldcut',420,2,(u,v,i,j)=>{
    let [x,y,z]=A[0][i];return [[x,mix(-.412,.007,v),z-.0015],[0,0,1],x,y+v*.231]
 })
 // Cap the non-level crest and join it to the narrower roof behind.
 for(let side of [0,420]){
    grid('rough',4,162,(u,v,i,j)=>{
     let p=A[j][side],q=[p[0],p[1],-1.109]
     return [interp(p,q,u),[side?1:-1,0,0],mix(p[2],q[2],u),p[1]]
    },!side)
 }
 grid('oldcut',420,5,(u,v,i,j)=>{
    let p=A[162][i],q=[p[0],p[1]+.076,-1.112]
    return [interp(p,q,v),UP,p[0],mix(-p[2],1.112,v)]
 })
 block('ancient',-11.25,6.25,-.604,5.798,-1.319,-.51,'F')
 grid('rough',57,3,(u,v)=>{
   let x=mix(6.25,-11.25,u),h=mix(5.551,sky(x)+.069,v)
   return [[x,h,-1.081],[0,0,-1],-x,h]
 })
 let x0=-11.247
 while(x0<6.247){
   let x1=min(6.256,x0+rand(.322,.641)),x=(x0+x1)*.5
   let y0=sky(x)-.091,y1=y0+rand(.143,.17)
   let z1=clamp(at(x,sky(x)-.231)+.082,-.29,.393),z0=min(-.371,z1-.498)
   tint(rand(.768,.968),()=>block(pick(['carving','grout','lime','oldcut']),x0,x1-.004,y0,y1,z0,z1,'B'))
   x0=x1
 }
}

// The three broken springers have the same paired necks, gadroons and
// pierced abacus. Their rib stumps have been broken off at different levels.
function brace(c,b,t,z,index){
 group(c,b,z,0,()=>{
   let m=index===0?'dressing':'carving'
   tint(index===0?1.093:.946,()=>{
    for(let s of [-1,1]){
      let x=s*.116,d=.218
      profile(m,x,0,d,[[0,.038],[.008,.063],[.021,.074],[.037,.082],[.079,.087],[.126,.086],[.154,.078],[.161,.091],
        [.181,.094],[.191,.101],[.281,.118],[.337,.107],[.354,.111]],16)
      // A shallow split down the face of every fluted lobe.
      ring(x,.183,d,.092,10,(i,a)=>{
        
        grid(m,7,9,(u,v)=>{
           let f=tau*u,w=PI*v,h=pow(max(0,sin(w)),.54)
           return [[sin(f)*.036*h,.093+cos(w)*.093,cos(f)*.029*h+.008],unit([sin(f)*sin(w),cos(w)*.41,cos(f)*sin(w)]),u*.181,.179*v]
        },true)
      })
      box('oldcut',x,.373,.209,.236,.041,.277)
      box(m,x,.413,.19,.253,.064,.317)
    }
    box('grout',0,.321,.025,.382,.588,.187,'K')
    box('char',0,.477,.135,.469,.093,.298)
    for(let j=-2;j<=2;j++)box(m,.114*j,.479,.323,.058,.086,.094)
    for(let s of [-1,1])box(m,.222*s,.483,.158,.073,.081,.063)
    box('oldcut',0,.535,.136,.582,.043,.418)
    box(m,0,.569,.155,.611,.033,.445)
    box('grout',0,.596,.159,.633,.034,.469)
    box(m,0,.646,.141,.657,.072,.543)
    box(m,0,.614,.014,1.027,.075,.264,'K')
    if(index>1)return
    let top=t-b
    box('oldcut',0,.715,.152,.504,.077,.426)
    box(m,0,.772,.142,.491,.036,.419)
    block(m,-.238,.227,.766,top-.046,-.142,.206)
    block('grout',-.142,.112,.77,top+(index===1?-.065:-.231),.157,.287)
    cyl(m,0,.776,.253,.114,top-.791-(index===1?.157:.192),14,'T')
    for(let s of [-1,1]){
      cyl('oldcut',s*.199,.789,.191,.047,top-.891,10,'T')
      block('grout',s*.228-.049,s*.228+.048,.795,top-rand(.007,.089),-.128,.149)
      if(!index)box('carving',.202*s,top-.39,.047,.161,.034,.213)
    }
    ellipsoid(m,0,top-.193,.232,.125,.048,.135,9,5)
   })
 })
}
function southGuard(){
 let p=-9.102,y0=2.651,y1=3.929,H=y1-y0
 // Quoin and two recessed diamond-pattern guards under the balcony.
 for(let [x,y,z,w,h] of holes.slice(0,3)){
   panel('night',x,y+h*.5,z+.026,w,h)
   let top=y+h
   for(let s of [-1,1])box('dressing',x+(w*.5-.003)*s,y+h*.5,-.092,.047,h,.312,'TB')
   box('oldcut',x,top-.004,-.073,w,.039,.325)
   if(y>2.5){
     for(let s=-4;s<=4;s++)box('iron',x+s*.098,y+.829,.009,.021,1.641,.035)
     for(let j=0;j<4;j++)box('iron',x,y+.069+j*.45,.002,.903,.021,.054)
   }else{
     block('oldcut',x-w*.49,x+w*.49,y-.026,y+.022,z-.012,.142,'B')
     for(let j of [1,-1])for(let i=-14;i<=14;i++){
       let c=i*.066
       let start=max(-h*.494,(-w*.5-c)/.353),end=min(h*.494,(w*.5-c)/.353)
       if(end<=start)continue
       let pt=k=>[x+j*(c+.353*k),y+h*.5+k,z+.108+j*.004]
       rod('iron',pt(start),pt(end),.006,4)
     }
     box('lead',x,y+.471,z+.128,w,.023,.022)
     box('lead',x,y+.818,z+.12,w,.021,.022)
   }
 }
 block('oldcut',p-.819,p+.822,2.468,2.569,-.057,.456)
 block('carving',p-.852,p+.857,2.556,2.655,-.02,.52)
 for(let i=-6;i<=6;i++){
   let x=p+.121*i
   tint(1.245,()=>box('loft',x,y0+H*.5,.444,.028,H,.031))
 }
 for(let y of [y0,y0+.646,y1]){
   tint(1.245,()=>box('loft',p,y,.451,1.492,.03,.047))
   for(let s of [-1,1]){
     tint(1.245,()=>box('loft',p+.733*s,y,.239,.033,.033,.444))
     box('iron',p+.744*s,y,.068,.104,.082,.098)
   }
 }
 for(let s of [-1,1]){
   tint(1.245,()=>box('loft',p+s*.731,y0+H*.5,.204,.017,H,.025))
   rod('iron',[p+s*.541,2.461,.088],[p+s*.541,2.564,.41],.032,6)
 }
}
function doors(){
 for(let [x,y,z,w,h,id] of holes.slice(3)){
   let u=x-w/2,v=x+w/2,H=y+h
   let m=id<0?'night':'pine',d=z+.024
   if(id<0){
     panel('night',x,y+h*.5,z+.029,w,h)
     continue
   }
   block(m,u,v,y,H,z-.046,z+.025,'K')
   // Use the registered facade as the face of the wood panels. Keep
   // paint and small incisions within the opening with a narrow margin.
   tint([1.17,1.25,1.134],()=>panel(mapTex,x,y+h*.5,d+.005,w-.006,h-.004,.191,[...plate(u+.026,y+.022),...plate(v-.027,H-.024)]))
   for(let s of [-1,1])box('pine',x+(w*.5-.021)*s,y+h*.5,d+.012,.036,h,.042)
   for(let j of [y+.024,H-.018])box(m,x,j,d+.016,w,.04,.045)
   switch(id){
    case 1:
     box(m,x,y+h*.5,d+.017,.044,h,.049)
     box('lead',x+.009,y+h*.5,d+.044,.0021,h,.007)
     for(let s of [-1,1]){
       let k=x+s*.165
       
       for(let l of [y+.101,y+.722,y+.783,y+1.361])box(m,k,l,d+.018,.232,.017,.023)
       for(let k2 of [-1,1])box(m,k+.109*k2,y+.739,d+.014,.017,1.264,.021)
       let t=y+1.107
       box('linen',k,t,d+.025,.013,.284,.008)
       box('linen',k,t+.046,d+.026,.124,.016,.009)
       for(let j of [-1,1])sphere('linen',k+.059*j,t+.046,d+.031,.012,6,4)
     }
     break
    case 2:
     for(let k=0;k<4;k++)rod('antique',[x-.019+.005*k,y+.352,d+.055],[x+.018-.006*k,y+.793,d+.044],.011,4)
     sphere('iron',x-.002,y+.811,d+.041,.031)
     for(let j of [0,1])box('lead',u+.019,y+.21+j*.756,d+.043,.053,.051,.026)
     break
    case 3:
     for(let s of [-1,1])box('lead',x+s*.103,y+h*.5,d+.01,.006,h,.008)
     box(m,x,y+.627,d+.036,w,.062,.032)
     box('rail',u+.053,y+.753,d+.037,.121,.053,.033)
     sphere('iron',u+.124,y+.741,d+.059,.027)
     break
    case 4:
     box(m,x,y+.367,d+.016,w,.034,.031)
     break
    case 5:
     for(let s=-1;s<=1;s++)box(m,x+.177*s,y+h*.5,.039,.017,h,.021)
     for(let i=0;i<=7;i++)box(m,x,y+.033+i*.144,.051,w,.022,.031)
     block('grout',u-.043,v+.037,y-.036,y-.013,z-.027,.069,'B')
     break
    case 6:
     for(let i of [-1,1])box(m,x,y+.118+i*.143,.172,w+.113,.051,.06)
     for(let s of [-1,1])box(m,x+.285*s,y+.119,.171,.05,.337,.056)
   }
 }
}
function shortFlight(){
 let x=-5.367,dx=.414,pine='stained'
 let h=[.203,.361,.596,.821,1.042,1.253],z=[1.214,.997,.775,.572,.382,.107]
 let shift=d=>.042*d
 // Each arris has a small depression in the middle and a different
 // broken leading corner. Risers and tops reference the same image.
 for(let j=0;j<5;j++){
   let y=h[j+1],d=z[j],v=h[j],d0=z[j+1]
   let xm=x+shift(d),n=13
   let top=(u,f)=>{
     let depth=mix(d,d0,f)
     let dip=.014*pow(sin(PI*u),2)+.005*cos(u*23+j)
     let corner=.016*pow(abs(u*2-1),8)
     return [x+shift(depth)+(2*u-1)*(dx-.014*(j%3)),y-(1-f)**1.4*(dip+corner),depth-(1-f)*(.009*sin(j*4+u*38)+corner)]
   }
   
   tint(rand(.872,.974),()=>grid('carving',n,3,(u,t)=>{
      let p=top(u,t)
      return [p,unit([-.047*cos(PI*u),1,.117*(1-t)]),p[0],-p[2]]
   }))
   let rise=(u,t)=>{
     let p=top(u,0)
     p[1]=mix(v-.037,p[1],t);p[2]-=.012*(1-t)
     return p
   }
   tint(1.141,()=>grid('yardLeft',n,4,(u,t)=>{
     let p=rise(u,t)
     return [p,[0,.012,1],...photo('yardLeft',p)]
   }))
   for(let k of [0,1]){
     grid(j%3===2?'doorframe':'mutedstone',4,5,(u,t)=>{
       let p=top(k,u);p[1]=mix(.077,p[1],t)
       return [p,[2*k-1,0,.023],p[2],p[1]]
     },!k)
   }
   block('grout',xm-.386,xm+.386,.107,y-.036,.119,d-.041,'B')
 }
 for(let s of [-1,1]){
   let f=(d,y)=>[x+s*(.438+.006*d)+shift(d),y,d]
   let hand=(t,dy=0)=>f(mix(1.187,.214,t),mix(1.511,2.102,t)+dy)
   rod(pine,hand(0),hand(1),.013,7)
   rod(pine,hand(0,-.947),hand(1,-.947),.011,6)
   for(let t of [0,.161,.331,.494,.674,.835,1]){
     let a=hand(t,t===0?-.014:0)
     let b=t===0?f(1.197,.181):hand(t,-.957)
     rod(pine,a,b,t===0?.015:.008,6)
     if(t===0||t===1)sphere('iron',...a,.022,7,5)
   }
   rod(pine,hand(1),f(-.045,2.104),.016,7)
   rod(pine,hand(1,-.947),f(-.02,1.161),.012,6)
   let p=hand(0,-.917)
   rod(pine,p,[x+s*.298,.598,1.015],.012,6)
 }
}
function westWall(){
 courtFabric()
 shelves.forEach(([x,b,t,z],j)=>brace(x,b,t,z,j))
 southGuard()
 doors()
 shortFlight()
 group(nX,0,nZ,nAngle,north)
}


import {paving} from './flagstones.mjs'
function court(){
 paving()
 group(faceOrigin,0,0,faceAngle,westWall)
 eastYard({courtPhoto,grille,parapetTines})
 cells({courtPhoto,grille,parapetTines})
 houses({courtPhoto,grille,parapetTines})
 bells({courtPhoto,grille,parapetTines})
 range({courtPhoto,grille,parapetTines})
 courtTree()
}
export function terrace(){
  withSeed(337,()=>{
    outerCupola(courtPhoto)
    group(-.034,yard,-.012,0,court)
  })
}


const inYard=(k,p)=>photo(k,toWall(...p))
function surveyPatch(m,n,k,F,f=1,adjust=null){
 const N=(s,t)=>unit(crossP(minus(F(s+.00002,t),F(s-.00002,t)),minus(F(s,t+.00002),F(s,t-.00002))))
 tint(f,()=>grid(m,n,k,(s,t)=>{
   let p=F(s,t)
   return [p,N(s,t),...inYard(m,adjust?adjust(p,s,t):p)]
 }))
}
function landing(){
 // The door at ground level is displaced toward the measured projecting
 // edge of the stairwell. It has a pointed head and unequal metal crosses.
 const r=.443,y=.126,H=1.793,q=.143,b=H-archRise(r,q)
 const tone=[1.091,1.071,.996]
 archWall('chalk',0,-.118,-.365,2.193,2.294,.639,r,b+.118,q,24,'FB')
 block('grout',-1.054,1.11,-.24,2.261,-1.108,-.65)
 let front=(s,t)=>[mix(-1.08,-r,s),mix(.134,2.216,t),-.044]
 surveyPatch('yardSteps',7,17,front,tone)
 surveyPatch('yardSteps',7,17,(s,t)=>[mix(r,1.151,s),mix(.071,2.198,t),-.044],tone,([x,y,z])=>[.491+(x-r)*.579,y,z])
 surveyPatch('yardSteps',18,6,(s,t)=>{
    let [x,h]=arc(r,q,1-s)
    return [x,mix(b+h,2.221,t),-.044]
 },tone)
 block('pine',-r,r,.076,b,-.464,-.289)
 tympanum('pine',0,b,-.289,r,q)
 frame('green',0,y,-.261,r-.026,b-y,.031,.049,q,18)
 for(let i=1;i<8;i++){
    let x=mix(-r,r,i/8)
    let h=b+sqrt((r*(1+q))**2-(abs(x)+q*r)**2)
    box(i===4?'iron':'pine',x,(h+y)*.5,-.279,.012,h-y,.015)
 }
 cruciform('shelterWood',-.195,.826,-.227,.422,.244,.033)
 cruciform('shelterWood',.184,.793,-.221,.557,.28,.061)
 box('iron',0,1.174,-.248,.127,.027,.034)
 box('brass',0,1.139,-.232,.049,.052,.028)
 block('dressing',-.491,.491,.052,.196,-.416,.048)
 // Corrugated shelter with a small window at lintel height.
 block('shelterWood',-.941,1.256,2.137,4.014,-1.193,-.144)
 for(let j=0;j<24;j++){
   let x=mix(-.899,1.215,j/23),z=-.055+.026*cos(j*9.16)
   tint(rand(.782,1.12),()=>{
     box('porchClad',x,3.075,z-.052,.108,1.823,.036)
     box('porchClad',x,3.091,z-.024,.017,1.791,.038)
     box('pool',x+.019,3.079,z-.033,.025,1.795,.021,'K')
   })
 }
 let d=-.013
 box('shelterWood',-.055,3.553,d,.717,.53,.101)
 panel('night',-.055,3.553,d+.052,.644,.455)
 for(let s of [-1,1])box('doorframe',-.055+s*.293,3.561,d+.065,.032,.435,.024)
 // The upper door faces the lower end of the stair.
 block('shelterWood',1.218,1.305,2.127,4.099,-1.106,-.065)
 surveyPatch('yardHigh',11,16,(s,t)=>[1.314,mix(2.173,3.916,t),mix(-.156,-1.073,s)],1.22,([x,y,z])=>[x,y,min(-.176,z)])
 for(let s of [-1,1]){
   box('stained',1.321,3.028,-.621+s*.445,.032,1.772,.044)
   group(1.328,2.804,-.629+s*.146,PI/2,()=>cruciform('oldcut',0,0,0,.258,.17,.019))
 }
 for(let y of [2.184,3.915])box('shelterWood',1.325,y,-.623,.061,.043,1.022)
 box('pine',1.327,3.086,-.618,.029,1.697,.02)
}
function timberShade(){
 // Curved red pantiles follow a lean-to roof, with a half tile overlap
 // for each row and a narrow exposed eave.
 const fall=(z)=>4.626-.336*(z+1.08)
 for(let x of [-.809,.047,1.256,1.911]){
    let a=[x,fall(-1.143)-.148,-1.143],b=[x,fall(.891)-.148,.891]
    rod('darkOak',a,b,.067,5)
 }
 for(let j=0;j<5;j++){
    let z=-.997+j*.469
    box('shelterWood',.521,fall(z)-.057,z,2.876,.089,.077)
 }
 // Actual underside has projecting horizontal boards.
 const p=(x,z,e=0)=>[x,fall(z)+e,z]
 quad('shelterWood',p(-.966,.861,-.09),p(-.966,-1.192,-.09),p(2.027,-1.192,-.09),p(2.027,.861,-.09),.38)
 for(let x of [-.944,2.028]){
   let a=p(x,-1.169),b=p(x,.937)
   let c=plus(b,[0,-.147,0]),d=plus(a,[0,-.147,0])
   quad('oldcut',a,b,c,d)
   rod('shelterWood',d,c,.025,4)
 }
 box('shelterWood',.538,fall(.943)-.05,.932,3.01,.118,.118)
 for(let j=0;j<4;j++)for(let i=0;i<19;i++){
   let a=mix(-.942,2.013,i/19),b=a+.159,d=.975-.52*j+rand(-.021,.021)
   let change=rand(0,.029)
   tint(rand(.77,1.187),()=>grid(i%6===4?'tilecrest':'clay',8,2,(s,t)=>{
     let z=d-.538*t,h=.039*Math.sin(tau*s)+.014*(1-t)
     let n=unit([-1.578*cos(tau*s),1,.304])
     return [p(mix(a,b,s),z,h+.058+change),n,.41*i+s*.123,t*.231+.23*j]
   }))
 }
 box('darkOak',1.121,2.019,-.029,.093,3.948,.091)
 box('shelterWood',1.224,3.755,-.038,.072,.684,.082)
 rod('shelterWood',[1.175,3.513,.006],[1.727,4.165,.004],.053,5)
}
function longFlight(){
 const x0=3.967,y0=-.061,w=.974,depth=(x0-1.307)/12
 const H=[.012,.194,.361,.557,.763,.948,1.146,1.325,1.521,1.709,1.929,2.159]
 const point=(x,y,z)=>[x,y,z]
 let lower=-.082
 for(let i=0;i<12;i++){
   let x=x0-i*depth,y=H[i]
   let zl=-1.081,zr=-.093
   // Right-facing treads with separate darker mortar behind the chips.
   block('wash',x-depth-.006,x,-.341,y-.044,zl,zr,'RB')
   block('rough',x-depth-.003,x-.027,-.221,y-.027,zl+.009,zr-.112,'B')
   let u=zl-.026
   while(u<zr-.014){
     let v=min(zr+.036,u+rand(.262,.626));if(zr-v<.162)v=zr+.042
     let a=x-depth,b=x+rand(.002,.016),p=lower-.006
     let k=pick(['mutedstone','carving','carving','wear','oldcut'])
     let top=s=>y-.009*pow(sin(PI*(s-u)/(v-u)),2)
     tint(rand(.889,1.073),()=>{
       quad(k,[a,y,v],[b,y-.015,v],[b,y-.012,u],[a,y,u])
       // The dressed front faces on this stair survive particularly well.
       let m=i<3||u<-.934||v>-.215?'carving':'yardHigh'
       grid(m,5,2,(s,t)=>{
          let z=mix(v,u,s),xx=b+rand(-.007,.003)
          let P=[xx,mix(p,top(z)-.011,t),z]
          let q=[x,mix(p+.026,top(z)-.017,t),z]
          let uv=m==='yardHigh'?inYard(m,q):[-z,P[1]]
          return [P,[1,.059,0],...uv]
       })
       if(v>zr)quad('chalk',[a,p,v],[b,p,v],[b,y-.011,v],[a,y,v])
     })
     u=v+.003
   }
   lower=y
 }
 quad('limeplaster',[1.124,-.152,-.012],[3.769,-.206,-.012],[3.769,.147,-.012],[1.124,1.903,-.012],.292)
 block('wear',1.097,1.393,.136,2.131,-.949,-.028)
 let rail=(t,e=0)=>[mix(1.172,3.754,t),mix(2.976,1.379,t)+e,-.064]
 for(let y of [0,-.91])rod('shelterWood',rail(0,y),rail(1,y),.036,4)
 for(let j=0;j<=14;j++){
    let a=rail(j/14),b=rail(j/14,-.936)
    box('darkOak',a[0],(a[1]+b[1])*.5,a[2],.048,.962,.038)
 }
 for(let z of [-.087,-1.027])box('darkOak',3.764,1.489,z,.074,3.021,.071)
 box('shelterWood',3.76,2.995,-.561,.076,.083,1.084)
 box('darkOak',2.458,3.011,-.064,2.718,.077,.074)
 group(3.771,2.861,-.56,PI/2,()=>cruciform('shelterWood',0,0,0,.731,.548,.072))
}


function stairBuilding(){
 // Both orthogonal facets are visible from the court. Localized bulges
 // in the east face follow the dressed pier and the blocked opening.
 const edge=(z)=>3.691-.064*(z+1.06)+.348*smooth(-z,1.86,2.32)*smooth(-z,3.817,3.313)
 block('era',-1.711,3.572,-.579,6.031,-7.353,-1.232,'FRB')
 block('grout',-1.75,3.647,5.943,6.296,-7.312,-1.095)
 surveyPatch('yardSteps',29,27,(s,t)=>[mix(-1.268,3.685,s),mix(-.277,6.316,t),-1.109+.008*sin(s*31+t)],.945,(p,s,t)=>{
   // The very left portion is hidden by the porch. Use a quiet area
   // of plaster above the stair head behind the boards.
   let [x,y,z]=p
   if(x<2.06&&y<4.702)return [1.944+.741*s,4.19+.462*t,z]
   if(x<-.649&&y>4.522)return [.524,y,z]
   if(x>2.171&&y<3.419)y=3.442+.586*t
   return [x,y,z]
 })
 surveyPatch('yardTurn',47,39,(s,t)=>{
    let z=mix(-1.074,-6.693,s)
    let x=edge(z)+.0134*sin(z*11)*sin(t*41)
    return [x,mix(-.242,6.325-.407*s,t),z]
 },.942,(p,s,t)=>{
    let [x,y,z]=p
    x=3.626-.069*z
    return [x,mix(.063,6.086-.468*s,t),z]
 })
 for(let z of [-1.095,-6.654]){
    let x=edge(z)
    block('dressing',3.398,x+.051,-.327,5.957,z-.052,z+.068,'B')
 }
 for(let j=0;j<2;j++){
    let y=j?3.273:1.181,z=j?-4.298:-4.059
    let h=j?.781:.679
    box('oldcut',3.964,y+h*.5,z,.133,h+.097,.607)
    box('lead',4.039,y+h*.5,z,.026,h,.497)
    for(let s of [-1,1])box('shelterWood',4.066,y+h*.5,z+s*.244,.067,h,.044)
    box('dressing',4.044,y-.018,z,.207,.092,.669)
    if(!j)for(let i=0;i<14;i++)box('loft',4.099,y+.134,z-.224+i*.034,.024,.301,.011)
 }
 rod('rail',[4.115,.014,-5.12],[4.111,5.385,-5.143],.054,9)
 block('grout',3.89,4.318,5.325,5.568,-5.346,-4.975)
 group(4.012,0,-3.823,PI*.5,()=>{
    
    for(let j=0;j<3;j++){
      let r=2.553+.058*j
      archBand(['oldcut','grout','dressing'][j],0,2.264,-.004,r,.061,.14,.12,16,.011,.227,'K')
    }
    // Protected fragment of a bead and leaf arch in the old return.
    for(let i=0;i<8;i++){
      let [x,y]=arc(2.452,.127,mix(.02,.196,i/7))
      ellipsoid('oldcut',x,y+2.333,.072,.067,.088,.048,8,4)
    }
 })
 // The roof is partly hidden behind the weathered coping. Close the
 // ends, including the tapered shoulder of the old wall.
 grid('grout',39,5,(s,t)=>{
   let z=mix(-6.715,-1.074,t)
   return [[mix(-1.251,edge(z)+.012,s),6.345-.423*(1-t),z],UP,s*5.17,-t*5.621]
 },true)
 block('rough',-1.814,1.195,-.576,6.452,-2.14,-1.293)
 block('ash',-2.129,-1.218,-.372,6.626,-6.681,-.967)
 block('rough',-1.627,-.91,-.273,5.894,-1.824,-.094)
 block('wash',-1.341,-1.063,-.261,2.916,-.766,.049)
 block('limeplaster',1.321,3.654,-.31,3.831,-1.309,-1.066,'B')
 block('wash',-1.34,-.834,2.045,6.384,-1.547,-.076)
}
const curve=n=>n<13.733?-7.22+n*.1325:-6.649+n*.0909
function gateWall(){
 const left=5.37,right=6.967,middle=(left+right)*.5,R=(right-left)*.5,base=.373,spring=3.037
 const ceiling=x=>4.571-.022*(x-5)+.079*sin(x*1.19)-.035*cos(x*3.81)
 function body(a,b,m){
   let n=ceil((b-a)*7)
   const F=(s,t)=>{
      let x=mix(a,b,s)
      let y=mix(-.196,ceiling(x),t),z=curve(x)+.016*sin(21*x)*sin(14*y)
      return [x,y,z]
   }
   surveyPatch(m,n,23,F,m==='yardCliff'?.962:1.075,p=>{
     let [x,y,z]=p
     x=m==='yardCliff'?mix(7.108,22.589,(x-6.967)/16.724):mix(4.152,5.212,(x-3.615)/1.755)
     let l=m==='yardCliff'?-.147:.144
     y=m==='yardCliff'?mix(.473,4.162-.019*(x-6.2),(y+.196)/(ceiling(x)+.196)):max(l,y)
     return [x,min(y,4.385-.012*(x-6.2)),curve(x)]
   })
   grid('rough',n,4,(s,t)=>{
     let p=F(s,1)
     return [[p[0],p[1],p[2]-t*.701],UP,p[0],t*.701]
   })
   link(a,curve(a)-.418,b,curve(b)-.418,w=>{
      box('ash',0,1.948,0,w,4.708,.577,'F')
      box('grout',0,3.956,0,w,.336,.714)
   })
 }
 body(3.615,left,'yardDoor')
 body(right,13.68,'yardCliff')
 body(13.68,23.691,'yardCliff')
 block('rough',3.683,4.722,.033,5.632,-7.428,-6.639)
 block('oldcut',4.063,4.477,.016,4.406,-6.724,-6.297)
 // arch with decorated green lunette in the passage wall
 const d=curve(middle)
 const a=-Math.atan(.1325)
 group(middle,0,d,a,()=>{
   archWall('dressing',0,-.132,-.331,1.727,4.562,.695,R,spring+.132,0,36,'FBLR')
   surveyPatchDoor()
   for(let j=0;j<15;j++){
     tint(rand(.817,1.042),()=>archBand('carving',0,spring,.005,R-.021,.192,.104,0,3,(j+.011)/15,(j+.974)/15,'K'))
   }
   for(let s of [-1,1])block('ash',s*.844-.048,s*.844+.048,.302,spring,-.04,.074,'K')
   box('iron',0,2.989,-.339,1.697,.088,.097)
   box('oldcut',0,3.045,-.357,1.668,.051,.068)
   grid('yardDoor',22,9,(s,t)=>{
     let [x,h]=arc(.783,0,1-s)
     return [[x,spring+h*t,-.412],[0,0,1],(547+179*x/.783)/1280,1-(966-h*t*222)/1707]
   })
   // First leaf stands open. The second door is across the roof lane.
   group(-.797,.322,-.254,-1.441,()=>{
     box('pine',.762,1.237,0,1.53,2.468,.048)
     box('pine',.768,1.252,.028,1.525,2.451,.021)
     for(let j=0;j<8;j++)box('pine',.095+.189*j,1.248,-.019,.181,2.391,.034)
     for(let s of [-1,1]){
        box('pine',.758,1.229+s*1.178,-.031,1.554,.055,.052)
        box('iron',1.39,1.23,.079*s,.033,.333,.028)
     }
   })
   block('grout',-.858,.888,-.479,base,-3.531,.173)
   block('carving',-.947,1.021,-.314,.259,.087,.432)
   block('carving',-.948,1.064,-.324,.154,.414,.721)
   block('oldcut',-.873,.894,2.907,3.063,-.624,-.289)
   box('pine',0,2.927,-.278,1.644,.029,.051)
   for(let s of [-1,1]){
     box('grout',.827*s,1.642,-.532,.094,2.581,.331,'FB')
     box('pine',.724*s,1.917,-.647,.052,1.972,.057)
   }
   // Ring ties hinge the door to the reveal.
   for(let h of [.667,2.713]){
     box('lead',-.762,h,-.299,.079,.088,.207)
     cyl('iron',-.776,h-.068,-.199,.037,.152,9,'T')
   }
   group(0,3.546,.102,0,()=>cruciform('stained',0,-.134,-.477,.311,.254,.027))
   function surveyPatchDoor(){
     grid('yardDoor',23,8,(s,t)=>{
       let [x,y]=arc(R,0,1-s),h=mix(spring+y,4.563,t)
       return [[x,h,.008],[0,0,1],...inYard('yardDoor',[middle+cos(a)*x,h,d-sin(a)*x])]
     })
   }
 })
}
function north(){
 stairBuilding()
 longFlight()
 landing()
 timberShade()
 gateWall()
 highNorth()
 lane()
}


// The high building behind the gateway is a second wall, some five
// metres beyond. The positions and spacing of barred lights come from a
// fit to different sets of points from those on the near wall.
const skyline=n=>-12.842+.14789*n
function grille(x,y,w,h,d,m='loft',count=4,rounded=false){
 let a=w*.5,r=rounded?a:0
 for(let i=1;i<count;i++){
   let u=mix(-a,a,i/count),H=h-r+(rounded?sqrt(a*a-u*u):0)
   box(m,x+u,y+H*.5,d,.032,H,.038)
 }
 let n=ceil(h/(w/count*1.7))
 for(let j=1;j<n;j++){
   let v=h*j/n,L=v<=h-r?a:sqrt(max(0,a*a-(v-h+r)**2))
   box(m,x,y+v,d+.026,L*2,.037,.041)
 }
}
function parapetTines(w,height=.949){
 for(let j=0;j<=w;j+=.162){
   box('lead',j-w*.5,height*.51,0,.014,height,.014)
   rod('iron',[j-w*.5,height,0],[j-w*.5,height+.147,.021],.009,5,.002)
 }
 box('iron',0,height,0,w,.031,.028)
 box('iron',0,.237,0,w,.031,.028)
 for(let i=-.5;i<=.5;i+=.25)box('iron',w*i,height*.5,0,.039,height+.239,.038)
}
function highNorth(){
 const a=3.46,b=17.04,c=23.392
 let base=1.432
 for(let [p,q,h,l] of [[a,b,12.198,4.671],[b,c,16.155,5.741]]){
   let d=skyline(p),e=skyline(q)
   // Preserve the high stepped silhouette and continuous, irregular return.
   link(p,d,q,e,w=>{
     block('era',-w*.5,w*.5,-4.218,h-.18,-5.601,-.035,'F')
     block('terrace',-w*.5-.063,w*.5+.063,h-.189,h+.033,-5.681,.052)
     box('lime',0,h-.074,.11,w+.025,.124,.108)
     if(p===b){
       rod('iron',[w*.428,h,0],[w*.428,h+1.91,0],.019,5)
       rod('iron',[w*.284,h+1.85,0],[w*.599,h+1.85,0],.019,5)
     }
   })
   const F=(s,t)=>{
     let x=mix(p,q,s),y=mix(l,h,t)
     return [x,y,skyline(x)+.012*cos(12*x)*sin(8*y)]
   }
   surveyPatch('yardCliff',ceil((q-p)*6),31,F,[.948,.934,.952],(p,s,t)=>{
     let [x,y,z]=p
     let bottom=x>10?6.319:6.344+clamp((x-3.45)/6.55)*.196
     if(y<bottom)y=bottom+abs(bottom-y)
     let x1=clamp(x,4.144,23.021)
     return [x1,min(h-.194,y),skyline(x1)]
   })
   link(p,d,q,e,w=>box('ash',0,2.11,.049,w,5.128,.246,'B'))
 }
 for(let [x,y,w,h] of [[5.466,8.834,.753,1.387],[6.551,8.815,.734,1.399],[7.635,8.816,.752,1.381],[11.754,8.884,.755,1.423],[15.433,8.896,.729,1.404]]){
    group(x,y,skyline(x),-.14682,()=>{
      let r=w*.5
      windowArch(0,0,.026,w,h,{glass:'night',m:'dressing',nx:0,trim:.067,q:.031})
      grille(0,0,w,h,.094,'loft',5,true)
      for(let s of [-1,1])box('carving',s*(r+.03),h*.387,.087,.045,h-r,.074)
      block('carving',-r-.101,r+.101,-.073,.003,-.045,.189)
      archBand('lime',0,h-r,.049,r+.025,.112,.146,0,14)
    })
 }
 for(let [x,y] of [[19.724,14.312],[21.796,14.227],[19.711,11.834],[21.89,11.058]]){
    group(x,y,skyline(x),-.14682,()=>{
       box('oldcut',0,.446,.034,.704,.998,.097)
       panel('night',0,.438,.087,.569,.881)
       grille(0,0,.582,.881,.103,'iron',4)
       box('dressing',0,0,.087,.706,.038,.18)
    })
 }
 for(let [x,H] of [[9.401,8.814],[16.169,7.475]]){
   let z=skyline(x)
   group(x,H,z,-.147,()=>{
      let W=x<12?1.041:1.817
      box('ash',0,-2.659,.898,W,4.279,1.961)
      let a=[-W/2,0,0],b=[-W/2,-.724,1.887],c=[W/2,-.724,1.887],d=[W/2,0,0]
      quad('wash',a,b,c,d)
      box('dressing',0,-.764,1.824,W+.066,.097,.194)
      for(let s of [-1,1]){
        let u=W*.5*s
        let A=[u,0,0],B=[u,-.649,1.882],C=[u,-.734,0]
        if(s===1)tri('ancient',A,B,C)
        else tri('ancient',C,B,A)
      }
   })
 }
 let x0=23.813,x1=23.335
 surveyPatch('yardCliff',21,29,(s,t)=>[mix(x0,x1,s),mix(2.241,12.341,t),mix(-9.751,-3.774,s)],1.137,(p,s,t)=>[p[0],5.112+abs(p[1]-5.112),-9.128+abs(p[2]+9.128)])
 link(x0,-9.751,x1,-3.774,w=>{
    block('era',-w*.5,w*.5,-4.377,12.493,-7.789,-.024,'F')
    block('terrace',-w*.5,w*.5,12.405,12.568,-7.799,.047)
    box('era',0,1.876,.018,w+.044,4.633,.211)
    for(let b of [5.711,9.389]){
       box('grout',-.203,b+.845,.03,1.154,1.741,.16)
       panel('night',-.205,b+.847,.132,.944,1.549)
       grille(-.205,b+.097,.948,1.55,.165)
       box('lime',-.203,b+.017,.132,1.276,.142,.338)
    }
    box('grout',0,7.177,.031,w+.075,.091,.221)
    group(0,12.591,.008,0,()=>parapetTines(w))
    group(w*.5,12.591,-3.81,1.57,()=>parapetTines(7.62))
 })
 // Slender drain and roof fittings.
 rod('iron',[23.119,3.791,-9.375],[23.426,16.121,-9.244],.064,8)
 cyl('lead',25.071,12.517,-5.697,.361,1.313,14,'T')
 cyl('iron',25.071,13.821,-5.697,.372,.11,14,'T')
}


// Open lane separating the north side of the terrace from its upper
// houses. The camera looking west was on a higher part of the paving.
// Lower levels beyond the sill and the return street are inferred.
function lane(){
 const height=n=>.319+.136*max(0,n-6.72)
 const west=c=>3.813-.147*c
 const P=(s,t)=>{
   let n=mix(4.069,24.192,s),c=mix(curve(n),skyline(n)-.357,t)
   return [n,height(n)+.018*sin(c*1.764),c]
 }
 grid('oldcut',42,10,(s,t)=>{
   let p=P(s,t)
   return [p,unit([-.139,1,0]),p[0],-p[2]]
 })
 // Full-depth backing, and the wall of the Coptic entrance on the west.
 block('era',3.79,24.511,-3.54,.195,-12.25,-6.983,'B')
 for(let t of [0,1])grid('era',40,2,(s,u)=>{
    let p=P(s,t);p[2]+=t?.167:-.262;p[1]=mix(.092,p[1],u)
    return [p,[0,0,t?-1:1],p[0],p[1]]
 },!!t)
 const a=-6.817,b=-12.094
 surveyPatch('yardPatriarchate',33,37,(s,t)=>{
    let z=mix(a,b,s)
    return [west(z),mix(.267,7.218+.391*s,t),z]
 },1.143,([x,y,z],s,t)=>[x,mix(1.031,7.156+.243*s,t),z])
 link(west(a),a,west(b),b,w=>{
   block('rough',-w*.5,w*.5,-4.109,7.116,-3.172,-.061,'F')
   box('oldcut',0,7.253,-1.421,w+.027,.247,3.012)
   box('ash',0,.546,-.033,w,.435,.149)
   box('ash',0,5.761,.018,w+.017,.163,.131)
   cruciform('rail',.063,4.712,.197,1.079,.699,.081)
   archBand('carving',.254,3.733,.099,1.111,.078,.172,.167,16)
   mould('pine',.254,3.74,.132,1.011,.176,.042,22,6)
   for(let s of [-1,1]){
     box('grout',s*1.113+.267,2.068,.091,.211,3.421,.253)
     box('ash',s*1.113+.267,3.709,.102,.298,.139,.348)
   }
   panel('night',.287,1.979,.072,1.471,3.117)
 })
 // Opening slightly to the right when looking through the green gate.
 let n=7.377
 group(n,.315,skyline(n)+.113,-.147,()=>{
   windowArch(0,0,.109,1.416,2.508,{q:.251,trim:.17,m:'oldcut',glass:'night',nx:0})
   mould('pine',0,1.648,.24,.691,.25,.048,17,5)
   for(let s of [-1,1]){
     box('pine',s*.664,.819,.223,.051,1.655,.086)
     box('dressing',s*.826,.926,.129,.173,1.682,.119)
   }
   box('pine',0,1.767,.212,1.428,.079,.072)
   box('dressing',0,.037,.196,1.931,.113,.664)
   box('darkOak',.284,.932,.164,.77,1.57,.076)
   for(let j=0;j<5;j++)box('pine',j*.153-.061,.914,.206,.013,1.538,.031)
 })
}

