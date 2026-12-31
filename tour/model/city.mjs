import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {omitContext,withSeed} from './geom.mjs'
import {omar,mosque} from './omar.mjs'
import {district,rowHouse} from './district.mjs'
import {redeemer} from './redeemer.mjs'
import fs from 'node:fs'
// Non-visitable surroundings. OpenStreetMap plans are licensed under the
// ODbL. The derivative footprint data is shipped separately in quarter.json.
// Heights, details, terrain and planting here are illustrative.
const {polygons}=JSON.parse(fs.readFileSync('assets/quarter.json'))
const sides=(p,fun)=>{for(let i=0;i<p.length;i++)fun(p[i],p[(i+1)%p.length],i)}
function bounds(p){
 let xs=p.map(t=>t[0]),zs=p.map(t=>t[1])
 return [(min(...xs)+max(...xs))/2,(min(...zs)+max(...zs))/2,max(...xs)-min(...xs),max(...zs)-min(...zs)]
}
function inside(p,x,z){
 let hit=false
 sides(p,([x0,z0],[x1,z1])=>{if(z0>z!==z1>z&&x<(x1-x0)*(z-z0)/(z1-z0)+x0)hit=!hit})
 return hit
}
function facade(w,H,close,m,floorH,off){
 // inset shutters and the occasional small balcony
 let n=floor(w/rand(2.431,3.947))
 if(n===0)return
 const W=rand(.708,1.041),h=rand(1.291,1.977)
 for(let y=H-2.863;y>1;y-=floorH){
   if(y+5.6<H&&!close)break
   const material=pick(['cityglass','cityglass','cityblue','citydark'])
   for(let i=0;i<n;i++){
     if(rand()<.18)continue
     let x=w*((i+.5)/n-.5),d=.027+off
     let arch=close&&rand()<.28
     panel(material,x,y+h/2,d,W,h)
     if(arch)tympanum(material,x,y+h,d,W/2,.05,7)
     if(close){
      for(let f of [-1,1])box(m,x+f*(W/2+.044),y+h*.49,d+.024,.131,h+.17,.171,'KTB')
      box('citylime',x,y-.072,d+.035,W+.25,.132,.276,'KB')
      if(!arch)box('citywall',x,y+h+.058,d+.039,W+.284,.147,.28,'KB')
      if(rand()<.49){
       box('citydark',x,y+h*.537,d+.02,.031,h,.052,'TLRB')
       box('citydark',x,y+h*.665,d+.044,W,.031,.041,'TKLRB')
      }
     }
   }
 }
 if(close&&w>7&&rand()<.23){
  box('citywall',0,H-3.127,.573,w*.634,.267,1.346,'K')
  for(let j=0;j<4;j++)box('cityblue',0,H-2.807+j*.209,1.232,w*.629,.042,.053,'KTB')
  for(let j=-4;j<=4;j++)box('citydark',j*w*.076,H-2.61,1.238,.044,.875,.052,'KTB')
  box('cityclay',0,H-.382,.877,w*.661,.066,1.684)
 }
 if(close&&w>3.8&&rand()<.25)rod('citydark',[-w/2+.44,0,.119],[-w/2+.44,H,.119],.053,5)
}
function hip(x,y,z,W,D,h,ang=0){
 group(x,y,z,ang,()=>{
  let u=W*.503,v=D*.509,dx=max(.009,u-v),dz=max(.009,v-u)
  for(let f of [-1,1]){
    quad('cityclay',[-u*f,0,v*f],[u*f,0,v*f],[dx*f,h,dz*f],[-dx*f,h,dz*f])
    quad('cityclay',[u*f,0,v*f],[u*f,0,-v*f],[dx*f,h,-dz*f],[dx*f,h,dz*f])
    for(let j of [-1,1])rod('cityclay',[u*f,0,v*j],[dx*f,h,dz*j],.071,4)
  }
  rod('cityclay',[-dx,h,-dz],[dx,h,dz],.105,4)
 })
}
function house(x,z,w,d,h,window=true,roof=false,mat='citylime',a=0){
 group(x,0,z,a,()=>{
  box(mat,0,h*.5-.3,0,w,h+.6,d,'B')
  box('cityroof',0,h,0,w+.051,.196,d+.052)
  if(window){
   for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
     let width=i%2?d:w,dd=i%2?w:d
     group(0,0,dd/2,0,()=>{
       facade(width,h,true,'citylime',3.811,0)
       box('citywall',0,h+.186,0,width+.097,.467,.28)
     })
   })
  }
  if(roof)hip(0,h+.377,0,w+.336,d+.336,min(w,d)*.217)
 })
}
function tank(x,y,z,r,h){
 group(x,y,z,0,()=>{
  const m=pick(['citydark','citylime','cityblue','citywall'])
  box('citydark',0,.143,0,r*1.49,.284,r*1.479,'B')
  tube(m,0,.282,0,r,r,h,8,'T')
  tube('citydark',0,.247+h,0,r*.293,r*.269,.097,8,'T')
  if(rand()<.45)quad('cityblue',[-r*2.311,.114,r*2],[r*2.312,.114,r*2],[r*2.315,r*2.2,-.158],[-r*2.315,r*2.2,-.158])
 })
}
function tv(x,y,z){
 let h=rand(1.442,3.241),m='citydark'
 rod(m,[x,y,z],[x,y+h,z],.032,4)
 rod(m,[x-.62,y+h,z],[x+.647,y+h,z],.018,4)
 for(let j=-2;j<=2;j++)rod(m,[x+j*.262,y+h,z-.344],[x+j*.262,y+h,z+.344],.017,3)
}
function foliage(x,y,z,w,H,d,m,detail,ripple=.144){
 // Lobed clusters retain an irregular silhouette when viewed from the roof.
 let n=detail?9:6,k=detail?8:5,seed=rand()*17
 tint(rand(.779,1.07),()=>grid(m,n,k,(s,t)=>{
   let a=s*tau,b=PI*(t-.5),u=sin(a)*cos(b),v=sin(b),l=cos(a)*cos(b)
   let q=1+ripple*(sin(10.3*u+seed)*cos(4.7*l-3.1*v)+sin(7.4*v+4.181*l)*.42)
   let N=unit([u+rand(-.37,.37),v+.261+rand(-.285,.348),l+rand(-.4,.4)])
   return [[x+w*u*q,y+H*v*q,z+d*l*q],N,s*6,t*3]
 }))
}
// A separate deterministic seed keeps the surrounding buildings in place
// while we change the tessellation or number of leaves on a tree.
let seed=4187524
function noise(a=0,b=1){
 seed=(Math.imul(22695477,seed)+1)>>>0
 return mix(a,b,seed/4294967296)
}
function branch(m,O,D,w,h,bend=0,angle=0){
 const d=unit(D),i=unit(crossP(abs(d[1])>.98?[1,0,0]:UP,d)),j=crossP(d,i)
 const U=plus(mul(i,cos(angle)),mul(j,sin(angle)))
 const V=plus(mul(j,cos(angle)),mul(i,-sin(angle)))
 tint(noise(.721,1.234),()=>grid(m,1,1,(s,t)=>{
   let uv=plus(mul(U,(s-.5)*w),mul(V,(t-.5)*h)),p=plus(plus(O,uv),mul(d,bend*(t-.5)))
   return [p,unit(plus(plus(d,mul(uv,.64/h)),[0,.138,0])),s,t]
 }))
}
export function cypress(x,y,z,h=10,r=1.3,court=false){
 if(court){
  // The open trunk in the Gethsemane courtyard is conspicuous when
  // looking back at the gate. Its branches fork well above the wall.
  const u=seed
  withSeed(1023,()=>gardenCypress(x,y,z,h,r))
  seed=u
  return
 }
 cyl('citydark',x,y,z,r*.144,h*.339,6)
 foliage(x,y+h*.483,z,r*.79,h*.313,r*.779,'cypress',1)
 foliage(x,y+h*.727,z,r*.49,h*.245,r*.578,'shadowleaf',1)
 for(let i=0;i<8;i++){
   let a=i*2.4,f=i*.084,v=r*(1-f)
   foliage(x+sin(a)*v*.68,y+h*(.302+f*.83),z+cos(a)*v*.68,.341*v,.137*h,.32*v,i%3?'cypress':'shadowleaf',0)
 }
 for(let i=0;i<266;i++){
   let a=i*2.4+noise(-.24,.24),b=i/266,v=.195+.799*b
   let w=r*(.246+.967*pow(1-b,.645))*min(1,.357+b*6.437)*noise(.728,1.092)
   let X=x+sin(a)*w,Z=z+cos(a)*w
   branch('needles',[X,y+h*v,Z],[sin(a),noise(-.27,.32),cos(a)],
     r*noise(.57,1.36)*(1-b*.39),h*noise(.079,.169)*(1-b*.26),noise(.02,.74)-b*.7,noise(-.489,.489))
 }
}
export function olive(x,y,z,w=3.2,h=5.8,detail=true){
 const m=pick(['olive','laurel','shadowleaf'])
 cyl('citydark',x,y,z,.229,h*.753,6)
 for(let i=0;i<(detail?14:5);i++){
   let a=i*2.397,q=i<(detail?10:4)?.744:.387,H=y+h*(.775+rand(-.168,.122))+(q<.7?w*.325:0),W=w*rand(.389,.648)
   let X=x+w*sin(a)*q,Z=z+w*cos(a)*q
   if(i<4)rod('citydark',[x,y+h*.312,z],[X,H,Z],w*.041,5,w*.023)
   let k=detail?.615:.72
   foliage(X,H,Z,W*k,W*.84*k,W*.968*k,m,detail,.199)
   let count=detail?17:6
   for(let j=0;j<count;j++){
     let a=j*2.4+i*.7+noise(-.21,.21),v=2*(j+.5)/count-1,u=sqrt(1-v*v),w=W*noise(.59,.811)
     let dx=sin(a)*u,dz=cos(a)*u
     branch('sprig',[X+dx*w,H+v*.813*w,Z+dz*w],[dx,v,dz],W*noise(1.217,1.925),W*noise(1.094,1.822),noise(-.38,.72),noise(-1.19,1.19))
   }
 }
}
export function palm(x,y,z,h){
 rod('citydark',[x,y,z],[x-.49,y+h,z],.314,9,.226)
 for(let i=0;i<57;i++){
   let t=.531+i*.0083
   tube('citydark',x-.49*t,y+h*t,z,.229,.29,.118,7)
 }
 for(let j=0;j<34;j++){
  let a=2.391*j,L=noise(2.704,4.368)*(j<6?.43+.081*j:1)
  group(x-.49,y+h,z,a,()=>{
   tint(noise(.717,1.12),()=>grid('frond',4,9,(s,t)=>{
    let u=(s-.5)*1.223,v=sin(PI*t)*1.044+(1.808-.129*j)*t
    return [[u,v-.54*abs(s-.5),t*L],unit([s-.5,.684,.083+j*.05-cos(t*PI)]),s,t]
   },true))
  })
 }
}
const abutting={1393928797:11.079,1022663498:1.193,1022663500:8.067,1022663503:7.32,1022663516:9.337,1022663519:11.815,1022663522:5.521,1022663523:7.415,1022672086:11.18,620113748:13.209,620113755:13.403,290821793:11.307,29268902:14.13,1392856696:6.903,1392856697:8.325,1392518624:8.886}
function surrounding(id,p,roof,type,x,z,w,d,dist){
 if(id===1022663516){
   // The baptistery well is cut out of the adjoining convent block.
   p=p.map(([u,v],i)=>({3:[-.067,18.11],4:[.067,20.811],5:[.316,31.326],6:[.142,32.063],7:[.229,38.072],8:[2.887,40.776],9:[7.665,41.118],10:[11.187,38.482],11:[11.384,38.533]}[i]||[min(u,11.413),v]))
 }
 if(id===1022663500||id===1022663523||id===1022663522)p=p.map(([u,v])=>[Math.max(u,34.017),v])
 if(id===1022663500||id===1022663523){
   // Step both duplicate plans back behind the vault of Suq ed-Dabbagha.
   let i=p.findIndex(([u,v])=>u===34.017&&v===49.58)
   p.splice(i,2,[34.017,49.286],[41.282,49.614],[41.164,51.946])
 }
 if(id===1022663519)p=p.map(([u,v])=>[min(u,-21.243),v])
 if(id===1022672084)return // same outline as the building parts
 // The church's below-ground volume continues beneath the east cloister.
 let orient=0
 sides(p,([x0,z0],[x1,z1])=>{orient+=x0*z1-z0*x1})
 if(orient>0)p=[...p].reverse()
 let close=dist<62&&w+d>12
 let m=pick(['citylime','cityash','cityash','citywall','citywall'])
 let y=abutting[id]??(rand(5.5,12.7)+clamp(-x*.047,-3,6)+rand(-1,2))
 // This outline covers the stair, chapel dome and monastic court.
 // Their actual walls and open spans are emitted by the cloister model.
 if(id===1022663498)return
 // The east end of this house is above St Vartan. Its western side
 // should stop on the rock roof instead of cutting through the chamber.
 const y0=id==1022663503?.13:id===1392518631?2.347:-2.773
 const shade=rand(.789,1.093),red=roof==='hipped',near=dist<94
 tint(shade,()=>poly(m,p,y0,y,'B'))
 if(!near){
   let block=rand()<.46
   if(dist<161)remote(p,y,x,z,w,d,block&&!red)
   else if(block&&!red)box('citywall',x,y+.474,z,w*.437,.956,d*.391,'B')
   if(id===290810608){
     hip(-139.9,y+.16,17.784,47.477,14.19,2.415,.226)
     hip(-153.609,y+.164,56.169,7.863,70.09,1.729,.216)
     hip(-149.052,y+.169,35.086,14.211,26.02,2.472,.21)
     hip(-128.55,y+.168,59.42,40.021,11.953,2.247,.218)
   }
   else if(red)hip(x,y+.015,z,w*.916,d*.907,min(w,d)*.201)
   return
 }
 const floorH=rand(3.208,4.008),lip=rand(.234,.801)
 poly('cityroof',p,y+.004,y+.113,'B')
 sides(p,(a,b)=>{
  link(...a,...b,len=>{
   if(len<.51)return
   box('citywall',0,y+.159+lip/2,0,len+.096,lip,.32,'B')
   if(close)box('citylime',0,y+.172+lip,0,len+.191,.105,.402,'B')
   if(rand()<.76&&id!==1022663500&&id!==1022663523&&id!==1392856696&&id!==1022663516)facade(len,y,close&&!red,m,floorH,.013)
  })
 })
 if(red){
  if(id===290821793)hip(1.709,y+.146+lip,69.032,24.454,11.84,2.433,-.086)
  else hip(x,y+.149+lip,z,w*.897,d*.878,min(w,d)*.212,.07)
 }else if(dist>49&&inside(p,x,z)&&min(w,d)>5.81&&rand()<.491){
  let u=w*rand(.321,.57),v=d*rand(.328,.59)
  if(rand()<.278){
    let r=min(w,d)*.31
    ellipsoid('cityroof',x,y+.091,z,r,r*.668,r,14,5,0,PI/2)
  }else{
    let h=rand(1.814,3.583)
    box('citywall',x,y+h/2,z,u,h,v,'B')
    box('cityroof',x,y+h,z,u+.134,.154,v+.125,'B')
    if(rand()<.243)hip(x,y+h+.112,z,u+.162,v+.177,min(u,v)*.219)
    else panel('cityglass',x,y+h*.524,z+v*.5+.011,.901,h*.678)
  }
 }
 if(close||dist<84){
  for(let j=0;j<min(5,ceil(w*d/69));j++){
   let X=x+rand(-.353,.353)*w,Z=z+rand(-.369,.369)*d
   if(!inside(p,X,Z))continue
   let q=rand()
   if(q<.422)tank(X,y+.152,Z,rand(.373,.589),rand(.721,1.468))
   else if(q<.799){
    let r=rand(.383,1.19)
    box('cityash',X,y+r*.51,Z,.718,r,.661,'B')
    box('citywall',X,y+r+.094,Z,.862,.239,.784)
   }else tv(X,y+.102,Z)
  }
 }
}
// Reduce fine street furniture to grouped roof and window profiles in
// the middle distance. Buildings are aligned to the sides of the outlines.
function remote(p,H,x,z,w,d,raised){
 sides(p,(a,b)=>{
  link(...a,...b,len=>{
   if(len<1.)return
   if(len>3.6){
    let n=floor(len/3.305),h=noise(1.21,1.938)
    let color=noise()>.46?'cityblue':'cityglass'
    for(let i=0;i<n;i++)if(noise()<.83){
      let u=len*((i+.5)/n-.5)
      panel(color,u,H-2.2,.048,.98,h)
      if(noise()>.29)panel('cityglass',u,H-5.54,.049,1.019,h)
      if(noise()>.773)box('citylime',u,H-3.144,.233,1.312,.163,.781,'KBT')
    }
   }
   box('citylime',0,H+.215,0,len+.05,.452,.36,'B')
  })
 })
 if(raised&&inside(p,x,z)){
   let u=min(w*.335,4.89),v=min(d*.399,6.12),h=noise(1.634,3.231)
   if(noise()<.29&&min(w,d)>5.67){
     let r=min(w,d)*.278
     ellipsoid('cityroof',x,H,z,r,r*.536,r,12,5,0,PI/2)
   }else{
     box('citywall',x,H+h/2,z,u,h,v,'B')
     box('cityash',x,H+h,z,u+.376,.21,v+.43,'B')
     panel('cityglass',x,H+.58*h,z+v*.5+.071,min(.62*u,1.431),1.326)
     if(noise()<.44)hip(x,H+h+.13,z,u+.447,v+.415,min(u,v)*.256)
     else if(noise()<.522){
       box('citydark',x,H+h+.719,z,.787,1.31,.857,'B')
       rod('citydark',[x-.048,H+h+.11,z],[x-.048,H+h+3.991,z],.048,3)
     }
   }
 }
}
function goldCupola(){
 // Western skyline as seen from the Redeemer. Estimate from bearings
 // and apparent span in the linked Jerusalem rooftop photographs.
 group(-41.91,0,-24.817,.135,()=>{
  box('cityash',0,14.584,0,8.227,7.192,7.926,'B')
  box('citylime',0,17.986,0,8.714,.484,8.592)
  for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
   archBand('citylime',0,14.388,4.136,2.471,.224,.259,0,16)
   for(let x of [-.732,0,.732])windowArch(x,13.05,4.129,.46,x?2.21:2.951,{m:'citylime',glass:'cityglass',nx:0,q:0})
   for(let f of [-1,1])box('citylime',f*3.744,14.411,4,.824,7.368,.59)
  })
  cyl('citywall',0,18.216,0,2.786,4.562,16)
  ring(0,18.253,0,2.866,8,()=>{
   box('citylime',0,1.727,-.213,2.367,3.46,.794,'B')
   tympanum('citylime',0,3.431,.182,1.186,0,12)
   archBand('citylime',0,3.431,.157,1.089,.184,.69,0,14)
   archBand('citywall',0,3.431,.15,.991,.125,.51,0,14)
   for(let f of [-1,1])box('citylime',f*.98,1.727,.288,.253,3.478,.428)
   windowArch(0,.027,.208,.847,3.721,{q:0,nx:0,glass:'cityash',m:'citywall',trim:.21})
  })
  ellipsoid('citygold',0,22.396,0,2.913,2.376,2.913,48,16,0,PI/2)
  ring(0,22.417,0,0,16,()=>grid('brass',3,8,(s,t)=>{
    let a=s*PI,b=t*PI*.49,r=2.913+.037*sin(a)
    return [[.046*cos(a),(2.371+.04*sin(a))*sin(b),r*cos(b)],unit([cos(a),sin(b),cos(b)]),s,t]
  },true))
  sphere('brass',0,24.961,0,.282,10,6)
  cruciform('citygold',0,25.044,0,1.349,.803,.076,true)
 })
}
function precinct(){
 // Ancillary terraces on the western and eastern edges of the parvis.
 omitContext(()=>house(-10.265,26.042,8.663,8.393,14.298,true,false,'cityash'))
 omitContext(()=>house(-12.397,19.097,10.571,6.936,14.17,true,false,'cityash'))
 house(-18.847,16.802,6.666,10.106,9.579,true,false,'cityash')
 house(-22.711,13.677,5.716,15.449,8.38,true,false,'citywall')
 omitContext(()=>house(-5.273,38.515,12.769,6.066,11.533,true,true,'citylime'))
 omitContext(()=>house(-7.496,45.77,8.211,4.391,13.64,false,false,'citylime'))
 omitContext(()=>house(40.677,32.012,9.388,12.931,9.533,true,false,'citywall'))
 omitContext(()=>house(48.912,38.971,8.902,6.046,7.525,true,false,'citywall'))
 omitContext(()=>house(54.829,46.554,9.983,6.649,9.063,true,true,'cityash'))
 omitContext(()=>house(62.253,21.536,9.679,5.92,6.276,true,false,'cityash'))
 omitContext(()=>house(-3.831,22.915,8.557,3.641,12.728,true,false,'cityash'))
 // church and monastery rooftop details
 for(let [x,z,Y,r] of [[51.301,30.178,5.545,2.559]]){
  cyl('cityash',x,Y,z,r,1.366,12)
  cyl('citylime',x,Y+1.349,z,r*1.069,.181,16)
  ellipsoid('cityroof',x,Y+1.51,z,r*1.035,r*.783,r*1.035,18,8,0,PI/2)
  ring(x,Y,z,r,8,()=>panel('cityglass',0,.783,.016,.39,.643))
 }
 withSeed(29341,omar)
 zone('redeemer',redeemer)
 goldCupola()
}
function growth(){
 for(let [x,z,h] of [[-23.24,8.724,16.78],[-25.81,16.931,13.17],[-18.373,39.32,15.01],[-14.931,39.336,12.481],[2.41,56.591,13.94],[61.77,-13.58,14.443],[81,31.345,12.362],[46.113,25.94,13.86],[48.73,26.06,15.397],[-46,-32,16.087],[-48,-38,18.519],[22.462,-48.883,18.092],[21.078,-46.438,13.819],[-23.629,-50.037,16.741]]){
  if(x>-21&&x< -11&&z>30||x>34&&x<52&&z>20)omitContext(()=>cypress(x,-.11,z,h,rand(.968,1.415)))
  else cypress(x,-.11,z,h,rand(.968,1.415))
 }
 for(let [x,z] of [[-24.92,5.446],[-18.27,35.261],[-17.616,42.526],[2.491,57.017],[7.029,57.362],[-36.381,-30.619],[21.158,-44.329],[-1.273,-39.723],[45.691,23.993],[55.672,28.489],[64.002,-13.652],[73.916,-13.333],[-29.435,52.431],[-45,46],[-49.11,33],[-51.81,31],[-45.413,-35.56]]){
  if(x> -21&&x< -11&&z>30||x>34&&x<52&&z>20)omitContext(()=>olive(x,0,z,rand(2.01,3.686),rand(7.651,13.836)))
  else olive(x,0,z,rand(2.01,3.686),rand(7.651,13.836))
 }
 omitContext(()=>palm(-22.163,0,32.183,16.073))
 palm(-15.627,0,-30.007,17.584)
 omitContext(()=>palm(52.882,0,25.171,13.047))
 for(let i=0;i<65;i++){
  let a=rand()*tau,r=rand(72,192)
  omitContext(()=>olive(r*sin(a),7,r*cos(a),rand(1.6,3.3),rand(4.5,8.6),false))
 }
}
// See northTerraces.mjs for the two northern blocks 620113748/755.
// The old OSM roof polygons overlap the measured walls. Retain street
// fronts outside the court, set back the adjacent roof edges on the inside.
function quarter(id,p,roof,b,x,z,w,d,dist){
 const prior=()=>surrounding(id,p,roof,b,x,z,w,d,dist)
 if(id===290821793){
   omitContext(prior)
   // The roof spans several smaller buildings in this map outline.
   // Keep the plan at street level and resolve the visible roof forms.
   poly('cityash',p,-1.02,7.024,'B')
   let j=seed
   withSeed(176432,mosque)
   seed=j
   return
 }
 if(id===1022663496||id===375040918||id===620113748||id===620113755){
   omitContext(prior)
   return
 }
 const revised={
   1022663522:[[54.176,21.342],[53.922,15.971],[53.131,13.562],[48.34,13.03],[47.7,25.36],[33.46,24.6],[33.32,28.37],[32.7,43.88],[41.21,44.47],[44.59,42.1],[63.43,43.26],[63.881,36.786],[58.411,36.272],[55.832,31.416],[55.624,21.594]],
   1022663503:p.map(([u,v])=>[u,u>53.8?min(v,-8.17):v]),
   1392518625:p.map(([u,v])=>[u,max(v,35.094+(u-66.289)*.087)]),
   1392518631:p.map(([u,v])=>[max(u,86+(u-80)*.767),v])
 }[id]
 if(!revised)return prior()
 omitContext(prior)
 const f=seed
 withSeed(id,()=>surrounding(id,revised,roof,b,...bounds(revised),dist))
 seed=f
}
export function city(){
 tag('context',()=>{
  withSeed(49417,district)
  zone('oldcity',()=>grain(15,()=>{
   // A recess avoids any intersection with the underground chapels.
   block('citywall',53.991,84.192,-1.24,3.017,15.794,35.533,'B')
   block('cityash',75.962,91.446,-.38,6.033,15.435,35.443,'B')
   block('citywall',-.431,33.087,.04,.668,49.708,53.441,'B')
  }))
  for(let [id,p,roof,b] of polygons){
    let [x,z,w,d]=bounds(p),dist=hypot(x-10,z-6)
    if(w<.43||d<.43)continue
    // Retain the bespoke building parts, flush against the surveyed
    // monument. New surrounding houses have a seed per footprint.
    let close=(id>=1022663490&&id<=1022672086&&id!==1022672086)
      ||[290821793,375040918,1392518625,1392518631,1392518626,1392856696,1392856697,620113755,620113748,620113754,1393928797,1392518624].includes(id)
    zone(dist<68?'precinct':'skyline',()=>grain(dist<64?2.78:80,()=>{
      const original=()=>quarter(id,p,roof,b,x,z,w,d,dist)
      if(close){original();return}
      if(dist<=192)omitContext(original)
      rowHouse(id,p,roof,b,dist)
    }))
  }
  zone('precinct',()=>grain(2.84,precinct))
  zone('gardens',()=>tint(.929,()=>grain(3.82,growth)))
 })
}

function gardenCypress(x,y,z,h,r){
 // Tall open trunk and a teardrop crown. Small upright sprays cover
 // the branching silhouette. The lowest limbs point towards the rail.
 let root=[x,y-.139,z],fork=[x-.192,y+h*.382,z+.071],tip=[x-.159,y+h*.986,z+.115]
 rod('citydark',root,fork,.26,9,.182)
 rod('citydark',fork,tip,.187,8,.048)
 for(let j=0;j<12;j++){
   let X=.224*sin(j*2.399),Z=.224*cos(j*2.399)
   tint(rand(.78,1.186),()=>rod('citydark',[x+X,y,z+Z],[fork[0]+X*.604,fork[1],fork[2]+Z*.604],.044,5,.021))
 }
 // Dense inner crown. Every twig outside the crown grows up and out.
 tint(1.17,()=>{
  foliage(x,y+h*.536,z,r*.756,h*.208,r*.694,'shadowleaf',1,.19)
  foliage(x,y+h*.737,z,r*.438,h*.219,r*.508,'cypress',1)
 })
 for(let i=0;i<46;i++){
  let a=i*2.399+rand(-.21,.21),f=i/46,F=pow(1-f,.546),R=r*(.92*F+.065)*min(1,.692+f*3.18)
  let A=interp(fork,tip,f),B=plus(A,[sin(a)*R*.618,rand(-.593,.231),cos(a)*R*.618])
  if(f<.86)rod('citydark',minus(A,[0,1.198,0]),B,.081,5,.039)
  let w=.418*R,v=h*(.028+.062*F)
  foliage(...B,w*.776,v*.716,w*.777,'cypress',0,.119)
  for(let j=0;j<48;j++){
   let b=j*2.397+rand(-.35,.35),t=(j+.54)/48,Y=2*t-1,S=sqrt(1-Y*Y)
   let W=w*rand(.926,1.417)*S,l=rand(.897,1.213),s=sin(b),c=cos(b)
   let D=plus(B,[W*s,v*Y,W*c])
   let N=unit([s*.918+sin(a)*.458,.188+.206*Y,c*.918+cos(a)*.458])
   if(j%3===1)branch('needles',D,N,(w+.121)*l*1.463,(v+.084)*l*.851,.137,rand(-.417,.421))
   else branch('cypressTip',D,N,(w+.119)*l*1.081,(v+.081)*l*.93,.613,rand(-.303,.305))
  }
 }
 // Sparse twigs along the upper edges soften the outline against the sky.
 for(let i=0;i<420;i++){
  let a=i*2.4,b=(i+.44)/420,v=.326+.658*b
  let w=r*(.16+.98*pow(1-b,.512))*min(1,.39+b*5.31)*rand(.892,1.122)
  let X=x-.159+sin(a)*w,Z=z+.092+cos(a)*w
  branch('cypressTip',[X,y+h*v,Z],[sin(a),rand(-.052,.31),cos(a)],
    r*rand(.31,.61)*(1-b*.39),h*rand(.071,.102)*(1-b*.48),rand(.23,.457),rand(-.396,.372))
 }
}

