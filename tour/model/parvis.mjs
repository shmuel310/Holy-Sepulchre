// Exterior of the parvis. Local coordinates in metres in the frame of the
// entrance study. The unobserved interiors of the adjoining chapels are
// intentionally closed. Their doors, grilles and mouldings have real depth.
import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,map,cutDome,cutRing} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {originX,originY,originZ,frieze,capital} from './portals.mjs'
import {projectArt,patera,leafScroll} from './ornament.mjs'
import cameras from './cameras.json' with {type:'json'}
const center=[originX,originY,originZ]
// Geometry is always local to a physical course. Project the calibrated
// image only on selected unobstructed, static surfaces.
export function match(tex,p){
 const {params:[f,cx,cy,k],width:w,height:h,R,centre}=cameras[tex]
 const X=minus(minus(map(...p),center),centre)
 const [a,b,c]=R.map(r=>X[0]*r[0]+X[1]*r[1]+X[2]*r[2])
 let d=f/c*(1+k*(a*a+b*b)/(c*c))
 return [(a*d+cx)/w,1-(b*d+cy)/h]
}
export function recorded(tex,x0,x1,y0,y1,z,gain=1.057,outline=null){
 const w=x1-x0,h=y1-y0
 tint(gain,()=>grid(tex,max(3,ceil(w/.162)),max(3,ceil(h/.17)),(s,t)=>{
  let p=outline?outline(s,t):[mix(x0,x1,s),mix(y0,y1,t),z]
  return [p,[0,0,1],...match(tex,p)]
 },false,true))
}
export function trim(x,y,z,w,h,d,mat='lime'){
 box(mat,x,y,z,w,h,d,'K')
 box('ash',x,y+h*.441,z+.018,w+.058,h*.192,d+.063,'K')
 box('wash',x,y-h*.445,z+.011,w+.043,h*.133,d+.035,'K')
}
export function pitted(m,x0,x1,y0,y1,z,row=.388,w=.71,grain=.095,fn=null){
 let y=y0,j=0
 quad('grout',[x0,y0,z-.006],[x1,y0,z-.006],[x1,y1,z-.006],[x0,y1,z-.006])
 while(y<y1-.004){
  let yb=min(y1,y+row*rand(.841,1.116))
  if(y1-yb<.245*row)yb=y1
  let u=x0
  while(u<x1-.006){
    let v=min(x1,u+rand(.661,1.338)*w)
    if(x1-v<w*.456)v=x1
    let d=rand(-.004,.006)
    let a=u+.00175,b=v-.00175,l=y+.002,h=yb-.00175
    let shade=rand(1-grain,1+grain)
    uv(rand(0,.81),rand(0,.82),()=>tint(shade,()=>block(m,a,b,l,h,z-.119,z+d,fn?'FK':'K')))
    if(fn)fn(a,b,l,h,z+d,shade,j)
    u=v
  }
  y=yb;j++
 }
}
function faceCrown(m,x,y,z,r,w,q,n,colour){
 // Undercut leaves along the archivolt of the Chapel of the Franks.
 archBand('ash',x,y,z-.094,r,w,.21,q,n*2,0,1,'K')
 mould('rough',x,y,z+.022,r+w*.131,q,.016,n*2)
 mould('lime',x,y,z+.013,r+w*.932,q,.02,n*2)
 for(let i=0;i<n;i++){
  let a=arc(r+w*.5,q,(i+.5)/n),[u,v]=a
  let L=(r+w*.5)*2*(1+q)*Math.acos(q/(1+q))/n
  let c=(i%3)*86+308
  tint(rand(.872,1.077),()=>grid(m,6,6,(s,t)=>{
    let [xx,yy,nx,ny]=arc(r+w*t,q,(i+s)/n)
    let bulge=sin(PI*s)*sin(PI*t),fold=.022*cos(s*PI*4)
    return [[x+xx,y+yy,z+.022+.072*bulge+fold],unit([nx*(t-.5),ny*(t-.5),1]),(c+s*83)/1280,1-(189-43*t)/960]
  },true))
  for(let f of [-1,1]){
   let pt=[]
   for(let k=0;k<=6;k++){
    let a=k*.661,R=.012+.079*k/6,dy=R*sin(a),dx=R*cos(a)*f
    pt.push([x+u+dx,y+v+dy,z+.091-.012*k/5])
   }
   coil(colour,pt,.009,4)
  }
 }
}
function narrowBars(x,y,z,w,h,n,m='grille'){
 box('night',x,y+h*.5,z-.049,w,h,.046)
 for(let i=1;i<n;i++)box(m,x+w*(i/n-.5),y+h*.5,z,.017,h,.024)
 for(let i=1;i<n*h/w;i++)box(m,x,y+w*i/n,z-.009,w,.016,.021)
}
function openwork(x,y,z,r,h,q,nx,m,front=false){
 let step=2*r/nx
 windowArch(x,y,z-.066,r*2,h+archRise(r,q),{m:null,nx:0,q,glass:'glass',n:32})
 // Two hanging folds visible behind the protective grille, following
 // the open sweeping form of the curtain in several courtyard photographs.
 if(front)for(let f of [-1,1]){
  grid('clouded',17,13,(s,t)=>{
   let stop=mix(.774,.063,s)*(1-.14*sin(3.14*s))
   let xx=r*f*mix(.071+.863*t*t,1,s)
   let h0=archRise(r,q)*.952
   let H=h+h0*sqrt(1-s*s)
   let yy=mix(.065,H,t)
   let z1=z-.036+.015*sin(17.23*s+.884*t)
   return [[x+xx,y+yy,z1],unit([.79*cos(17.23*s),-.11,1]),xx,yy]
  },f<0)
 }
 for(let i=0;i<=nx;i++){
   let xx=i*step-r,H=h+sqrt(max(0,r*r*(1+q)**2-(abs(xx)+q*r)**2))
   box(m,x+xx,y+H*.5,z+.032,i%4?.041:.072,H,.056,'BT')
 }
 let rh=step*1.073
 for(let i=0;rh*i<h+archRise(r,q)-.035;i++){
   let dy=i*rh-h,rx=dy<=0?r:sqrt(max(0,(r*(1+q))**2-dy*dy))-q*r
   box(m,x,y+i*rh,z+.019,rx*2,i%6?.044:.071,.05,'RL')
 }
 for(let d of [-1,1]){
  rod(m,[x+r*d,y+.077,z+.051],[x+r*d,y+h,z+.051],.028,7)
 }
}
function steps(){
 // Seven worn blocks lead to the solid cheek. The upper steps continue
 // behind the post to the former entrance on Calvary. No modern handrail.
 let start=4.291,step=.318,h=.287,d=2.321,top=3.155
 block('inner',4.62,8.18,-.035,.052,.052,2.3,'B')
 for(let j=0;j<11;j++){
  let x=start+(j+.5)*step,H=(j+1)*h
  let protrude=j>6?1.941:d-.087+.021*j
  let width=step
  if(j>6)width+=.035
  let upper=H-.159
  box('rough',x,upper/2,protrude*.5-.103,width+.004,upper,protrude+.208,'BR')
  for(let k=0;k<3;k++){
   let part=protrude/3-.006,s=protrude-(k+.5)*(part+.006)
   tint(rand(.859,1.03),()=>box(k===0?'ancient':'lime',x-.018,upper+.08,s,width+.042,.159,part,'B'))
   box('ash',x-.032,upper+.092,s,width+.053,.101,part+.002,'B')
  }
  if(j<7){
    let z=protrude+.026
    box('rough',x,H*.5-.012,z-.163,step-.003,H+.017,.327,'KRB')
    let n=1+floor(H/.355)
    for(let k=0;k<n;k++){
     let q=H/n-.004
     tint(rand(.917,1.081),()=>box(j>4?'ash':'ancient',x,H*(k+.5)/n,z,step-.007,q,.043,'K'))
    }
  }
 }
 // Round post set in a square foot on the left of the upper screen.
 box('ancient',6.57,.341,2.411,.483,.69,.546,'B')
 profile('lime',6.566,.653,2.423,[[0,.234],[.076,.232],[.117,.194],[.206,.19],[.246,.18],[2.44,.183],[2.49,.151]],16)
 disk('lime',6.566,3.144,2.423,.153,16)
 block('rough',6.732,8.188,-.046,top,1.919,2.679,'BT')
 pitted('ash',6.754,8.162,.04,top,2.731,.338,.684,.089,(a,b,l,h,z,g)=>{
  // Unlike the steps themselves, the upper screen is unobstructed.
  recorded('courtyardface',a,b,l,h,z,g*1.057)
 })
 block('wash',6.746,8.225,top-.025,top+.034,1.923,2.74)
 box('base',7.579,.249,2.744,.631,.42,.043,'KB')
 tympanum('base',7.581,.459,2.769,.318,.004)
}
function chapelBase(){
 // The lower arcade is east of the centre of the chapel above.
 const c=10.795,r=1.56,h=1.606,q=.125
 block('rough',7.92,12.5,-.15,4.354,-.852,1.812,'BT')
 block('inner',7.905,9.235,-.06,4.214,1.768,2.581,'BK')
 pitted('rough',7.948,9.238,.0,4.244,2.704,.42,.645,.09,(a,b,l,h,z,g)=>{
    recorded('courtyardface',a,b,l,h,z,g*1.085)
 })
 block('rough',12.354,12.63,0,4.199,1.76,2.653,'BT')
 archWall('rough',c,0,2.235,3.17,4.226,.948,r,h,q,28,'FKBT')
 recorded('courtyardface',c-r,c+r,h,4.267,2.718,1.124,(s,t)=>{
  const [u,v]=arc(r,q,1-s)
  return [c+u,mix(h+v,4.267,t),2.718]
 })
 // Deep, rough-sawn wedge stones on the intrados.
 for(let k=0;k<17;k++){
  let len=1/17,t=(k+.004)*len
  tint(rand(.804,.98),()=>archBand(k%4?'era':'rough',c,h,2.246,r-.029,.374,.965+rand(-.012,.018),q,2,t,t+len*.991,'K'))
 }
 pitted('ancient',9.327,12.238,.014,2.117,1.899,.337,.62)
 recorded('courtyardface',9.316,12.333,1.852,3.408,1.96,1.08)
 const D=10.953
 box('night',D,.855,1.974,.834,1.705,.039,'KB')
 for(let j=0;j<5;j++){
  let v=D+(j-2)*.138
  tint(rand(.862,1.061),()=>box('slateDoor',v,.834,2.009,.137,1.643,.035,'K'))
  for(let t of [.189,1.219])sphere('lead',v,t,2.031,.01,5,3)
 }
 for(let f of [-1,1]){
  let p=D+f*.477
  for(let j=0;j<5;j++)tint(rand(.851,.99),()=>box('rough',p,.177+.353*j,2.02,.24,.35,.234,'K'))
 }
 box('rough',D,1.802,2.023,1.209,.262,.297,'K')
 box('iron',D-.323,.829,2.08,.051,.184,.099)
 let win=10.963
 box('ash',win,2.655,2.067,1.086,.895,.22,'K')
 narrowBars(win,2.347,2.226,.686,.547,5,'grille')
 trim(win,2.247,2.148,1.01,.084,.143)
 for(let f of [-1,1]){
  box('lime',win+f*.4,2.641,2.211,.108,.674,.128)
  box('lime',win,2.657+f*.327,2.211,.911,.085,.117)
 }
 // The external walk has a return behind the base of the canopy.
 box('lime',7.874,3.197,1.062,1.162,.203,1.82)
 box('rough',7.981,3.721,1.027,.512,1.048,2.229)
 group(7.742,3.274,.943,-PI/2,()=>windowArch(0,0,.051,1.114,2.802,{m:'ash',q:.193,nx:0,glass:'vintage'}))
}

// The upper canopy is rectangular. The two pointed openings have different
// spans, and the corner was found clad in contrasting pale marble.
function chapelArcade(){
 const c=10.297,j=4.496,z=2.193
 const r=1.467,spring=6.881,q=.126
 const blind='grille'
 block('inner',7.927,12.721,j-.217,9.745,-.866,-.444,'B')
 block('rough',12.33,12.727,j-.217,9.74,-.859,2.578,'B')
 box('base',10.273,4.218,.885,4.776,.306,3.645,'B')
 const ribs=(x,z,L,y,cc=false)=>{
  let N=ceil(L/.245)
  box('ash',x,y-.11,z-.095,L,.188,.292)
  for(let jj=0;jj<N;jj++){
    let u=x+L*((jj+.5)/N-.5)
    let w=L/N
    projectArt('eggdart',u,y-.071,z+.066,w+.005,.149,[330,153,448,189],cc?.826:.945,.023)
    if(jj%2===0){
      box('rough',u,y-.238,z-.016,w*.65,.236,.202,'TK')
      projectArt('eggdart',u,y-.228,z+.092,w*.66,.224,[409,191,457,249],1.042,.026)
      ellipsoid('ash',u,y-.34,z+.016,w*.217,.054,.058,6,4)
    }else projectArt('eggdart',u,y-.213,z-.004,w*.73,.137,[479,194,507,232],1.032)
  }
  box('wash',x,y,z+.018,L+.064,.046,.245)
 }
 ribs(10.175,2.886,4.831,j)
 group(7.821,0,1.152,-PI/2,()=>ribs(0,.016,3.764,j))
 // Thin columns in pairs support the stone immediately before the glazing.
 function order(x,z,y,mat,count=2,pale=false){
  for(let n=0;n<count;n++){
   let X=x+.246*(n-(count-1)*.5)
   let m=n%2?'ivory':mat
   let h=spring-y
   box('wash',X,y+.039,z,.288,.078,.309)
   profile(m,X,y+.066,z,[[0,.141],[.066,.146],[.103,.119],[.176,.107],[h-.529,.109],[h-.483,.125],[h-.452,.11]],13)
   capital(X,spring-.489,z,.11,false,true)
  }
  box('lime',x,spring-.027,z,count*.297+.052,.081,.36)
 }
 // The visible wall starts beyond the carved leading edge.
 function archSide(X,width,radius,Z,front){
   let top=9.555,q0=front?q:.195
   let h0=spring-j
   archWall('era',X,j,Z,width,top-j+.088,.372,radius,h0,q0,28,'FBKT')
   let x0=X-width/2,x1=X+width/2,d=Z+.198
   let H=9.646
   if(front){
    for(let f of [-1,1]){
     let a=f<0?x0:X+radius,b=f<0?X-radius:x1
     if(a<b)recorded('courtyardface',a,b,j,H,d,1.17)
    }
    recorded('courtyardface',X-radius,X+radius,spring,H,d,1.115,(s,t)=>{
      let [x,y]=arc(radius,q0,1-s)
      return [X+x,mix(spring+y,H,t),d]
    })
   }else{
    box('ancient',X+radius+(width*.5-radius)*.5,j+h0*.5,Z+.155,width*.5-radius,h0,.119)
    archWall('ancient',X,j,Z+.18,width,top-j+.081,.065,radius,h0,q0,26,'KB')
   }
   archBand('era',X,spring,Z-.009,radius-.008,.291,.44,q0,28,0,1,'K')
   faceCrown('eggdart',X,spring,d+.068,radius+.283,.244,q0,30,'ash')
   for(let side of [-1,1]){
    let x=X+side*(radius+.187)
    order(x,d-.088,j+.032,side<0?'grey':'ivory')
    trim(x,spring-.066,d-.049,.619,.096,.443)
   }
   openwork(X,j+.043,Z-.311,radius+.041,h0-.043,q0,front?12:9,blind,true)
 }
 archSide(c,4.597,r,2.53,true)
 // West opening over the platform, with side screening and flanking shafts.
 group(7.952,0,.931,-PI/2,()=>archSide(0,3.464,1.024,-.019,false))
 // The square northwest pier disappears behind the central wall.
 block('rough',7.794,8.302,4.381,9.483,-.91,-.184)
 // Pale corner. Avoid a tiled block texture on the marble repair.
 let xx=8.169,zz=2.441
 block('white',7.839,8.544,j,6.824,2.077,2.778,'TB')
 for(let i=0;i<4;i++)for(let t=0;t<2;t++){
   let u=(i-1.5)*.171
   let y=j+.58+1.143*t
   for(let side of [0,1]){
    let random=rand(.807,1.086)
    let m=random>.9?'white':'grey'
    tint(random,()=>{
     if(side===0)box(m,xx+u,y,2.803,.17,1.141,.086,'K')
     else box(m,7.807,y,zz+u,.081,1.141,.17,'R')
    })
   }
 }
 box('ash',8.168,spring-.078,2.445,.921,.142,.891)
 ribs(8.163,2.834,.962,spring+.008,true)
 group(7.793,0,2.432,-PI/2,()=>ribs(0,0,.733,spring,true))
 ribs(10.146,2.942,4.856,9.526,true)
 group(7.838,0,1.236,-PI/2,()=>ribs(0,.013,3.558,9.526,true))
 box('rough',10.249,9.681,1.059,4.63,.36,3.588)
 recorded('courtyardface',7.906,11.947,9.541,9.856,2.87,1.052)
 for(let j=0;j<8;j++){
   let v=7.914+j*.529
   box('base',v,9.692,2.879,.01,.313,.022)
 }
}
function smallDome(){
 // Least squares fits to three horizontal slices of the drum, allowing for
 // occlusion by the small balcony to the east.
 const x=10.456,z=.708,r=1.746,h=1.806,y=11.313,D=1.834
 tag('roof',()=>{
  cutRing(x,9.845,z,1.523,1.401,r,44)
  profile('ash',x,9.816,z,[[0,r+.048],[.066,r+.046],[.081,r],[1.248,r],[1.277,r+.063],[1.338,r+.076],[1.349,r+.134],[1.389,r+.14],[1.409,r+.146],[1.433,r+.142],[1.491,r+.073]],44)
  ring(x,10.979,z,r+.036,38,(i,a)=>{
   box('rough',0,.025,0,.134,.125,.169)
   ellipsoid('ash',0,.018,.096,.048,.047,.028,6,4)
  })
  group(x,10.04,z,.233,()=>{
    box('night',0,.263,r+.002,.111,.521,.038)
    for(let k of [-1,1])box('era',k*.067,.263,r+.014,.028,.522,.046)
    box('ash',0,.527,r+.028,.19,.056,.074)
  })
  cutDome(x,y,z,D,h,1.59,.0,1.51,36)
  ellipsoid('slate',x,y,z,D,h,D,56,16,0,PI/2)
  ring(x,y,z,0,20,(i,a)=>{
   let R=D+.012
   let P=t=>[0,(h+.012)*sin(t),R*cos(t)]
   coil('roll',Array.from({length:16},(_,j)=>P(j*PI/30)),.019,5)
   let t=.78+(i%3)*.113
   let v=P(.018)
   box('slate',0,v[1]+.019,v[2],.563,.119,.057)
   for(let j=0;j<4;j++)rod('roofedge',[(j-1.51)*.135,.018,R+.034],[(j-1.51)*.133,.096,R+.032],.012,4)
   let path=Array.from({length:5},(_,j)=>{
    let u=j*PI/40
    return [sin(u)*cos(t)*R,(h+.006)*sin(t),cos(u)*cos(t)*R]
   })
   coil('roofedge',path,.011,4)
  })
  cyl('roofedge',x,y+h,z,.083,.071,14,'T')
  cyl('rail',x,y+h+.035,z,.027,.569,7)
  cruciform('brass',x,y+h+.254,z,.458,.312,.031,true)
 })
}


function galleryWing(){
 // Third arched window of the gallery behind the little chapel.
 const x=8.766,y=12.4,z=-.833,r=.915,H=2.395
 block('sunstone',7.373,17.61,-.082,18.006,-1.735,z-.058,'B')
 recorded('courtyardface',7.416,9.796,9.282,17.092,z+.035,1.134)
 block('era',7.414,10.797,0,9.353,z-.147,z+.019,'B')
 windowArch(x,y,z+.082,1.818,3.456,{m:'lime',glass:'glass',q:.19,gridMat:'chalk',nx:5,trim:.084})
 frame('ash',x,y,z+.072,r,H,.284,.147,.175,26)
 faceCrown('eggdart',x,y+H,z+.231,1.225,.245,.214,22,'ancient')
 for(let j=-1;j<=1;j++){
    box('chalk',x+j*.418,13.246,z+.13,.048,1.71,.046)
    box('lime',x,13.685+j*.391,z+.133,1.856,.06,.049,'K')
 }
 for(let j=0;j<5;j++){
   projectArt('eggdart',10.366+.311*j,14.915,z+.228,.316,.23,[333,147,460,190],1.164,.076)
 }
 block('wash',9.796,10.106,9.39,14.886,z-.087,z+.032)
 for(let j=0;j<2;j++)windowArch(13.441+j*1.942,12.489,-.839,1.113,2.067,{q:.044,m:'ash',nx:0,glass:'night',trim:.113})
 for(let j=0;j<3;j++)box('rail',15.383,12.857+.394*j,-.797,1.121,.025,.033)
 tag('roof',()=>{
   box('terrace',12.45,17.951,-1.521,10.533,.259,2.106)
   group(7.267,0,-.692,0,()=>frieze(0,5.834,18.019,false))
   railing('rail',12.34,18.068,-1.472,10.255,1.271,67)
   for(let i=0;i<6;i++)rod('rail',[7.276+i*2.039,18.071,-2.555],[7.276+i*2.039,19.303,-1.471],.021,6)
 })
 // A short gallery of the adjoining house projects above the grille.
 block('lime',11.942,12.694,9.441,12.579,1.718,3.662)
 box('terrace',12.207,12.609,2.578,.749,.13,2.199)
 group(11.864,12.669,2.621,PI/2,()=>railing('rust',0,0,0,2.282,.769,9))
 railing('rust',12.345,12.669,3.714,1.001,.769,4)
 box('wash',11.786,9.862,3.168,1.211,.184,1.647)
 railing('chalk',11.774,9.933,3.989,1.146,.93,8)
 group(11.201,9.928,3.141,PI/2,()=>railing('chalk',0,0,0,1.707,.918,12))
 group(11.943,9.937,2.764,-PI/2,()=>windowArch(0,0,.017,.805,1.791,{q:.006,glass:'weathered',nx:0}))
}
export function tuft(x,y,z,size,amount=16){
 // Small caper plants sprouting from limestone joints.
 group(x,y,z,0,()=>{
  for(let j=0;j<amount;j++){
   let a=rand(-1.44,1.44),v=rand(-.77,1.618),L=size*rand(.47,1.079),D=[sin(a)*cos(v),sin(v),cos(a)*cos(v)]
   let top=mul(D,L),knee=plus(mul(D,L*.502),[0,.155*L,0])
   let m=pick(['olive','leaf','laurel','cypress'])
   let w=L*.36
   rod('olive',[0,0,0],knee,L*.015,3)
   rod('olive',knee,top,L*.012,3)
   for(let n=0;n<6;n++){
    let t=(n+1)/7,pos=interp(knee,top,t)
    let V=[sin(a+.23),sin(v)-.45,cos(a-.21)]
    let U=[cos(a),0,-sin(a)],sw=(n%2===0?.79:-.79)*(1.21-.343*t)
    let tip=plus(plus(pos,mul(V,w*.342)),mul(U,w*sw))
    let ext=unit(crossP(minus(tip,pos),[.01,1,.812]))
    tint(rand(.82,1.218),()=>grid(m,3,2,(s,t)=>{
      let p=plus(interp(pos,tip,s),mul(ext,(t-.5)*sin(PI*s)*w*.769))
      p[1]+=.213*w*sin(s*PI)*(1-(2*t-1)**2)
      let N=unit(plus([0,.782,.463],mul(ext,(2*t-1)*.321)))
      return [p,N,s*w,t*w]
    },sw<0))
   }
  }
 })
}
function westButtress(){
 // Splayed wall adjoining the tower. The return just west of the portal
 // is slanted both in plan and in the thickness of the coping.
 const lower=[[-8.125,-.541],[-5.592,-.507],[-5.36,.171],[-4.784,.971],[-4.64,3.89],[-6.882,5.176],[-7.94,5.288]]
 const inset=lower.map(([x,z])=>[x-.034,z-.014])
 poly('rough',inset,-.016,7.399,'B')
 for(let j=3;j<=5;j++){
   let [x0,z0]=lower[j+1],[x1,z1]=lower[j]
   link(x0,z0,x1,z1,w=>{
     let middle=j===4
     let tex=middle?'courtyardface':'courtwest'
     if(middle){
       // Photographic sampling stops above the ground line. Stone is
       // modelled in individual shallow courses near the visitor.
       pitted('ash',-w/2,w/2,.02,4.58,.036,.387,.613,.086,(a,b,l,h,z,g)=>{
         if(l>.55&&a>-.69)recorded(tex,a,b,l,h,z,g*1.054)
         else projectArt(tex,(a+b)/2,(l+h)/2,z,b-a,h-l,[328+7*sin(22*a),749+31*cos(a*55),372,780+31*cos(a*55)],1.12)
       })
       recorded(tex,-w/2,w/2,4.572,7.42,.03,1.076)
       box('base',0,4.564,.035,w,.032,.03,'K')
       rod('iron',[-w*.52,4.595,.074],[w*.521,4.624,.068],.013,6)
       for(let k of [-1,0,1])box('rail',k*.669,4.635,.064,.03,.119,.026)
       for(let [u,v,s] of [[-.522,2.171,.157],[.516,1.442,.248],[-.318,4.449,.176],[.729,5.716,.114]]){
         tuft(u,v,.056,s,9)
       }
     }else if(j===3){
       pitted('ash',-w/2,w/2,0,7.398,.02,.45,.673,.085)
       let x=.124
       windowArch(x,2.798,.066,.636,1.506,{glass:'night',trim:.054,m:'era',nx:4,gridMat:'rail',q:.167})
       box('rough',x,2.788,.067,.802,.087,.103)
       box('iron',x,4.652,.12,.076,.317,.048)
       rod('lead',[x,4.713,.1],[x,4.713,.451],.038)
       box('iron',x,4.774,.399,.477,.314,.211)
       box('amber',x,4.723,.511,.36,.197,.045)
       lamp(x,4.633,.566,.56,.243,[1,.683,.322],.296)
     }else recorded('courtwest',-w*.5,w*.5,1.73,7.4,.044,1.129)
     trim(0,7.419,.004,w+.131,.161,.189,'ash')
     box('wash',0,7.566,-.009,w+.117,.119,.306)
     box('lime',0,7.671,-.017,w+.203,.097,.334)
    })
 }
 poly('terrace',lower,7.325,7.64,'B')
 tuft(-6.265,7.677,4.51,.512)
 tuft(-5.949,7.657,4.247,.324)
}
export function frontGroups(){
 group(originX,0,originZ,0,()=>{
   steps()
   chapelBase()
   chapelArcade()
   smallDome()
   galleryWing()
   westButtress()
 })
}

