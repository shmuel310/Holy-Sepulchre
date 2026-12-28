import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,cutRecord} from './geom.mjs'
import cameras from './altarCameras.json' with {type:'json'}
import {qcurve,ceiling,normal,smooth,western,eastern} from './latinSurface.mjs'
import {calHeight} from './calvaryFrame.mjs'
export const h=calHeight+.008
const base=4.963,cap=6.329,spring=6.703
export function coord(key,[x,y,z]){
 const {e,r,q,w,h}=cameras[key],v=[x-e[0],y-e[1],z-e[2]]
 const [a,b,d]=r.map(([i,j,k])=>v[0]*i+v[1]*j+v[2]*k)
 const f=q[0]*(1+q[3]*(a*a+b*b)/(d*d))/d
 return [(q[1]+a*f)/w,1-(q[2]+b*f)/h]
}
export function rect(key,[x0,y0,x1,y1]){
 const {w,h}=cameras[key]
 return [x0/w,1-y1/h,x1/w,1-y0/h]
}
const restrict=([u,v],c=.003)=>[clamp(u,c,1-c),clamp(v,c,1-c)]
function veneer(a,b,y=base,t=cap,f=0){
 const n=ceil((b-a)/.869),r=rect('navePier',[319,476,424,701])
 for(let i=0;i<n;i++){
   const x=mix(a,b,i/n),X=mix(a,b,(i+1)/n),W=X-x
   tint(rand(1.092,1.221),()=>panel('navePier',(x+X)*.5,(y+t)*.5,f+.006,W-.0017,t-y,.219,i%2?[r[2],r[1],r[0],r[3]]:r))
   if(i)box('porphBase',x,(y+t)*.5,f+.005,.002,t-y,.002)
 }
}
function dado(a,b,y=h,t=spring,w=0,opts={}){
 let X=(a+b)*.5,W=b-a
 if(W<=0)return
 if(y<base)block('porphBase',a,b,y,base,-.136,w,'BKT',.236)
 if(t>base&&y<cap){
   block('porphRed',a,b,max(base,y),min(cap,t),-.136,w,'BKTF',.297)
   veneer(a,b,max(base,y),min(cap,t),w)
 }
 if(t>cap){
   block('porphBase',a,b,max(y,cap),t-.048,-.136,w+.007,'BK',.216)
   box('oxidised',X,t-.042,w+.007,W,.076,.038,'K')
   if(!opts.dark)box('lumi',X,t-.001,w+.013,W,.012,.025,'K',.185)
 }
}
function core(x0,x1,z0,z1,sides='FLKR',height=spring){
 block('porphRed',x0+.037,x1-.037,h-.015,height,z0+.042,z1-.042,'BT',.29)
 for(let [letter,x,z,rot,w] of [['F',x0,z1,0,x1-x0],['K',x1,z0,PI,x1-x0],['L',x0,z0,-PI/2,z1-z0],['R',x1,z1,PI/2,z1-z0]]){
  if(sides.includes(letter))group(x,0,z,rot,()=>dado(0,w))
 }
}
function shell(){
 for(let east of [false,true]){
   let k=east?'naveVaultE':'naveVaultW',f=(u,v)=>ceiling(east,u,v)
   tint(1.034,()=>grid(k,92,80,(u,v)=>[f(u,v),normal(f,u,v),u,v]))
 }
 // A pair of limestone walls with the modern polished facing.
 block('porphRed',27.341,37.452,spring-.028,9.941,21.463,21.611,'BTK')
 block('porphRed',37.414,37.763,h,9.911,17.437,21.608,'BTR')
 // South, the panel of the Sacrifice. The texture
 // development increases along +X, so the displayed U runs backward.
 group(0,0,21.441,PI,()=>{
   for(const [k,l,r,y0,y1,t] of [['naveSacrifice',27.445,32.255,6.69,9.031,1.081],['naveJohn',32.512,36.923,6.69,8.801,1.059]]){
     tint(t,()=>panel(k,-(l+r)/2,(y0+y1)/2,0,r-l,y1-y0,.113,[1,0,0,1]))
   }
   dado(-36.892,-32.535)
   dado(-32.241,-31.741)
   dado(-30.599,-27.397)
   dado(-31.741,-30.599,h,5.718)
 })
 group(37.405,0,0,-PI/2,()=>{
   tint(1.132,()=>panel('naveNailing',(17.57+20.897)/2,(6.031+8.69)/2,0,20.897-17.57,8.69-6.031,.092))
   block('porphBase',17.586,20.866,h,6.048,-.096,.008,'BKR',.152)
   box('porphBase',19.226,6.042,.005,3.207,.025,.028,'K',.19)
 })
 core(36.861,37.532,20.846,21.524,'KL')
 block('porphBase',36.859,37.464,spring-.002,9.323,20.857,21.554,'BT')
 core(36.852,37.519,16.592,17.606,'FL')
 block('porphBase',36.89,37.525,spring-.009,9.322,16.576,17.585,'BT')
 core(32.178,32.579,21.387,21.567,'KL')
 group(0,0,21.393,PI,()=>{
   box('porphBase',-32.115,5.657,.002,.034,2.042,.023)
   box('porphBase',-32.604,5.657,.002,.031,2.042,.023)
 })
}
const curve=(u,q)=>{const s=-cos(PI*u);return [s,qcurve(abs(s),q)]}
function pointFn(x,s,a,b,l,r,q,c=.0){
 return t=>{
   let [i,y]=curve(t,q),v=x+i*(i<0?a:b)
   return [v,s+(l+(r-l)*abs(i))*y+c*i*y]
 }
}
const rgb=[1,.785,.487]
function southArch(east=false){
 const Z=17.602,back=east?16.427:16.47
 // The eastern opening is both lower and wider. Its crown leans towards
 // the icon of Our Lady. The lamps in the photographs hang below it.
 const X=east?35.083:29.789, left=east?33.287:28.162,right=east?36.852:31.483,
       start=east?32.869:27.702,end=east?37.297:32.046,
       s=6.704,rise=east?1.34:1.92,q=east?.209:.204
 const arc1=pointFn(X,s,X-left,right-X,rise,east?1.309:1.855,q,east?.083:.089)
 const arc2=pointFn(X,s,X-start,end-X,east?1.994:2.329,east?1.833:2.241,.19,east?.012:.053)
 const ground=t=>[...arc1(t),Z], N=60
 let M=east?'naveBand':'naveNW'
 const prof=(u,v)=>interp([...arc1(u),Z],[...arc2(u),Z],v)
 function sec(r,key,f){
  let m=roundN(r*N),n=roundN(N*(1-r))
  function range(A,B,L,K,bright){
    tint(bright,()=>grid(K,L,12,(u,v)=>{
       let t=mix(A,B,u),P=prof(t,v)
       let uv=restrict(coord(K,P))
       if(K==='naveRib'){
         // The end of MATER EIVS near the south side of the pier.
         let S=clamp((t-.655)/.345)
         let [p,q]=spline([[386,244],[405,291],[420,348],[428,407],[439,464],[446,502]],S)
         let [a,b]=spline([[460,251],[478,300],[483,358],[486,409],[488,464],[490,505]],S)
         uv=[mix(p,a,v)/1280,1-(800+mix(q,b,v))/1707]
       }
       return [P,[0,0,1],...uv]
    }))
  }
  range(0,r,m,M,f)
  if(n)range(r,1,n,key,1.461)
 }
 const roundN=a=>Math.round(a)
 if(east)sec(.655,'naveRib',1.527)
 else sec(1,M,2.011)
 // Return up into the solid fill. Intersect the vault by a small margin.
 grid('porphRed',N,3,(u,v)=>{
    let [x,y]=arc2(u)
    return [[x,mix(y,9.649,v),Z-.019],[0,0,1],x,y]
 })
 grid('porphBase',N,5,(u,v)=>{
   let [x,y]=arc1(u)
   return [[x,mix(y,9.627,v),back],[0,0,-1],-x,y]
 },true)
 const tubeP=(u,v)=>{
   let p=arc1(u)
   return [p[0],p[1]-.011*sin(v*PI),mix(back,Z,v)]
 }
 function nrm(t){
    let a=arc1(max(t-.001,0)),b=arc1(min(t+.001,1))
    return unit([b[1]-a[1],a[0]-b[0],0])
 }
 // Scale the overlapping shell pattern by distance around the soffit.
 for(let j=0;j<5;j++){
   let M=east?'naveRib':'naveNW'
   tint(east?1.648:1.031,()=>grid(M,14,8,(u,v)=>{
     let t=(j+u)/5,pt=tubeP(t,v)
     let a=j%2?1-u:u
     return [pt,nrm(t),...(east?[(242+93*v+26*a)/1280,1-(1028+123*a+41*v)/1707]:restrict(coord(M,tubeP(.703+.155*a,.067+.823*v))))]
   }))
 }
 for(let [v,m,r] of [[.011,'giltshield',.012],[.065,'porphBase',.009],[.089,'whitegold',.008],[.921,'porphBase',.011]]){
   let line=Array.from({length:N+1},(_,k)=>prof(k/N,v))
   coil(m,line,r,5)
 }
 coil('gold',Array.from({length:N+1},(_,k)=>[...arc1(k/N),back]),.018,5)
 for(let [a,b] of [[start,left],[right,end]]){
    block('porphBase',a,b,s-.007,9.722,back,Z-.028,'BT')
 }
 for(let i=0;i<N;i++){
    const [a,y1]=arc1(i/N),[b,y2]=arc1((i+1)/N)
    cutRecord(0,(a+b)/2,(y1+y2)*.5,(Z+back)/2,9.679-(y1+y2)*.5,(b-a)*.5,(Z-back)*.5)
 }
 for(let J of [left-.078,right+.076])lamp(J,6.891,Z+.059,.365,.393,rgb)
}

function springPier(){
 core(31.475,33.299,16.442,17.598,'FLKR')
 for(let [x,z,f] of [[32.196,17.622,1],[32.213,16.413,-1]]){
   box('porphBase',x,5.651,z,.029,2.014,.025)
   box('oxidised',x-.017,5.619,z+f*.013,.007,1.937,.011)
 }
 block('porphBase',31.997,32.936,6.639,9.659,16.436,17.566,'BT')
 core(26.925,28.168,16.395,17.598,'FRK')
 block('porphBase',26.927,27.718,6.68,9.651,16.362,17.502,'BT')
}
function rib(east=true){
 const w=east?32.194:26.903,d=east?.365:.58
 const p=east?pointFn(19.508,6.697,1.929,1.907,1.853,1.897,.091):pointFn(19.498,6.699,1.526,1.551,1.657,1.693,.153)
 const f=(u,v)=>[mix(w,w+d,v),...p(u).reverse()]
 function nrm(t){
   const a=p(max(t-.001,0)),b=p(min(1,t+.001))
   return unit([0,a[0]-b[0],b[1]-a[1]])
 }

 // The broad band on the western side and the soffit form one
 // continuous pattern across the central arch.
 function rim(u,v,left){
    let [x,y,z]=f(u,left?0:1)
    return [x,y+v,19.513+(z-19.513)*(1+.248*v)]
 }
 for(let side of [0,1]){
   let s=side?1:-1
   if(!east&&side)continue
   const key=east&&side===0?'naveMed':'naveVaultW'
   tint(key==='naveMed'?1.135:.971,()=>grid(key,64,10,(u,v)=>{
     let P=rim(u,1.428*v,!side),uv=key==='naveMed'?restrict(coord(key,rim(max(u,.139),.455*min(1,3.41*v),true))):[u,.934+v*.053]
     return [P,[s,0,0],...uv]
   },!side))
 }
 let arch=(a,b,k,amp)=>{
   tint(amp,()=>grid(k,Math.max(6,Math.round((b-a)*58)),8,(r,v)=>{
     let u=mix(a,b,r),P=f(u,v),map
     if(!east)map=[(.106+v*.045+.031*(.5-r)),.028+.27*r]
     else if(k==='naveRib'){
       let [x,y,z]=P
       map=restrict(coord(k,[x-.093-.004*v,y+.021,z]))
     }else{
       let [x,y,z]=f(u<.5?1-u:u,v)
       map=restrict(coord('naveMed',[x-.068,y+.079,z]))
     }
     return [P,nrm(u),...map]
   },true))
 }
 if(east){
    arch(.348,.879,'naveRib',1.482)
    arch(0,.348,'naveMed',1.898)
    arch(.879,1,'naveMed',1.893)
 }else for(let j=0;j<6;j++)arch(j/6,(j+1)/6,'naveWindow',1.319)
 for(let [v,m,r] of [[.018,'porphBase',.011],[.094,'oxidised',.009],[.865,'oxidised',.009],[.985,'porphBase',.013]]){
    coil(m,Array.from({length:61},(_,k)=>f(k/60,v)),r,6)
 }
 if(east){
  for(let t of [.5]){
    group(...f(t,.5),0,()=>{
      disk('oxidised',0,-.019,0,.148,28,false,.121)
      disk('giltshield',0,-.022,0,.12,26,false,.111)
      disk('wine',0,-.021,0,.113,24,false)
      sphere('whitegold',0,-.034,0,.035,10)
    })
  }
 }else{
   // Western lunette toward the stairs and transept
   group(26.937,0,19.512,PI/2,()=>{
     archWall('porphBase',0,h,-.039,4.352,4.548,.096,1.603,6.378-h,.164,44)
     archBand('porphBase',0,6.378,.004,1.602,.323,.028,.164,44)
     mould('oxidised',0,6.378,.028,1.616,.164,.011,40)
     mould('giltshield',0,6.378,.025,1.875,.164,.019,40)
     for(let s of [-1,1])dado(s>0?1.593:-2.21,s>0?2.21:-1.593,h,6.417,.023)
   })
   group(0,0,21.464,PI,()=>{
     dado(-27.47,-26.927)
     block('porphBase',-27.502,-26.916,6.599,9.401,-.195,.004,'BT')
   })
 }
}
function mullion(){
 const L=30.599,R=31.741,Y=5.718,T=6.699,z=21.476
 block('porphBase',L,R,T,7.126,z-.011,z+.035,'BT')
 group(0,0,z,PI,()=>{
   box('latWindow',-(L+R)/2,(Y+T)/2,-.012,R-L,T-Y,.013,'K')
   box('porphBase',-(L+R)/2,Y,.037,R-L+.068,.047,.148)
   for(let i=0;i<=6;i++){
     let A=-mix(L+.012,R-.012,i/6)
     box('iron',A,(Y+T)/2,.009,i%3===0?.025:.007,T-Y,.027)
   }
   for(let s of [-1,1])for(let j=-5;j<=7;j++){
     let span=.191,ox=j*span
     let l=max(0,s>0?-ox:ox-(T-Y)),r=min(R-L,s>0?T-Y-ox:ox)
     if(r<=l+.008)continue
     rod('iron',[-L-l,Y+ox+s*l,.026],[-L-r,Y+ox+s*r,.026],.0045,4)
   }
   for(let k=0;k<3;k++){
     lamp(-(L+.18+k*.396),6.144,.204,.334,.592,[.739,.819,1.])
   }
 })
}
function spline(points,t){
 let q=clamp(t)*(points.length-1),j=min(points.length-2,floor(q))
 return [0,1].map(k=>mix(points[j][k],points[j+1][k],q-j))
}
export function latinStructure(){
 withSeed(853918,()=>grain(.332,()=>{
   shell()
   springPier()
   southArch(false)
   southArch(true)
   rib(false)
   rib(true)
   mullion()
   seat()
   westernArch()
   pendants()
   for(let x of [29.943,34.927]){
     lamp(x,7.258,19.362,1.649,1.387,[1,.848,.662])
     lamp(x,5.914,19.419,.584,1.449,[.846,.847,1.])
     for(let dx of [-1.71,1.67])lamp(x+dx,6.774,21.326,.594,.363,rgb)
   }
   lamp(35.991,6.875,19.168,1.349,.872,[1,.935,.879])
   for(let z of [17.912,20.614])lamp(37.097,6.943,z,.393,.42,[.997,.789,.594])
 }))
}


function seat(){
 // Built-in marble seat. One bench stops at the shallow opening onto the
 // earlier porch. The seat there is narrower and the upper panel is timber.
 for(let [a,b] of [[31.671,36.851],[27.422,30.595]]){
    let q=(a+b)*.5,w=b-a
    block('porphBase',a,b,h+.001,5.043,21.062,21.406,'BT',.185)
    block('porphRed',a-.003,b+.008,5.029,5.077,20.99,21.422,'K',.18)
    rod('porphRed',[a,5.052,20.99],[b,5.052,20.99],.023,8)
    let n=Math.ceil(w/1.012)
    for(let j=0;j<n;j++){
       let x=mix(a,b,(j+.5)/n)
       let A=[x-.497*w/n,5.078,20.991],B=[x+.497*w/n,5.078,20.991]
       quad('navePier',B,A,plus(A,[0,0,.408]),plus(B,[0,0,.408]),.148,rect('navePier',[322,481,425,681]))
       if(b<31||j===0||j===3){
        // Thin cloth pads, slight sag between the hems
        tint(.923+j%2*.1,()=>grid('latSatin',19,10,(u,v)=>{
          let sx=smooth(min(u,1-u)*21),sz=smooth(min(v,1-v)*13)
          let y=5.079+sx*sz*(.016+.006*pow(cos(PI*u),2)+.004*cos(6.44*u+3*v)*sin(13*v))
          return [[x+(w/n-.049)*(u-.5),y,21.396-.377*v],UP,u*.321,v*.378]
        }))
       }
    }
 }
 for(let j=0;j<3;j++){
   let x=30.788+j*.377
   box('walnut',x,5.16,21.389,.374,1.113,.107,'K')
   for(let s of [-1,1])box('walnut',x+s*.146,5.137,21.324,.031,.953,.026,'K')
   box('walnut',x,5.548,21.318,.299,.028,.033)
   sphere('oxidised',x+.104,5.603,21.324,.013,7,4)
 }
 for(let i=0;i<=5;i++)for(let j=0;j<=4;j++){
   const cx=30.694+.193*i,cy=5.819+.192*j
   for(let s of [-1,1]){
      const points=[]
      for(let k=0;k<=6;k++){
        let a=PI*k/6
        points.push([cx+.094*cos(a),cy+.043*sin(a)*s,21.443])
      }
      coil('iron',points,.004,4)
   }
 }
 rod('porphBase',[30.591,5.711,21.394],[31.724,5.711,21.394],.018,7)
}
function westernArch(){
 let a=pointFn(19.498,6.699,1.526,1.551,1.657,1.693,.153)
 let b=pointFn(19.498,6.699,1.927,1.958,2.038,2.03,.191)
 let shape=(t,v)=>interp([27.492,...a(t).reverse()],[27.493,...b(t).reverse()],v)
 // The band above the west opening carries the words AD OCCISIONEM.
 // At the western end the lamp hides the bottom right-hand springing.
 // Reuse plain glass tesserae below the last visible word.
 for(let f=0;f<2;f++){
   let k=f?'naveWest':'naveBand'
   tint(f?1.768:1.264,()=>grid(k,f?60:7,10,(u,v)=>{
     let t=f?u*.877:u*.123+.877
     let P=shape(t,v),Q=P.slice()
     Q[0]=27.445
     let uv=f?restrict(coord(k,Q)):[.379+.032*(1-v),.492-.013*u]
     return [P,[1,0,0],...uv]
   }))
 }
 for(let [v,m,r] of [[.014,'giltshield',.013],[.087,'porphBase',.016],[.92,'porphBase',.013],[.969,'oxidised',.011]]){
   coil(m,Array.from({length:61},(_,j)=>shape(j/60,v)),r,6)
 }
 grid('porphBase',48,6,(u,v)=>{
    let [x,y,z]=shape(u,1)
    return [[x-.017,mix(y,9.787,v),z],[1,0,0],z,y]
 })
 for(let s of [-1,1]){
   let z0=19.501+s*1.555
   box('porphBase',27.188,6.514,z0+.159*s,.611,.355,.338,'BK',.173)
   box('oxidised',27.195,6.688,z0+.156*s,.62,.044,.342)
   box('lumi',27.216,6.713,z0+.156*s,.593,.009,.315)
   lamp(27.593,6.781,z0,.361,.34,[1,.722,.313])
 }
}
export function silverDrop(x,y,z,top,scale=1,blue=true){
 const m='latAg'
 group(x,y,z,0,()=>{
   let R=.118*scale,S=top-y
   const points=[[-2.109,.026],[-2.04,.06],[-1.937,.123],[-1.897,.196],[-1.834,.153],[-1.711,.199],[-1.681,.283],[-1.553,.372],[-1.409,.501],[-1.247,.496],[-1.149,.423],[-1.033,.335],[-.931,.323],[-.822,.373],[-.713,.481],[-.623,.671],[-.575,.753],[-.476,.944],[-.244,1],[-.123,.969],[.014,.797],[.126,.578],[.249,.473],[.312,.478],[.353,.564],[.401,.586],[.451,.483],[.55,.424],[.603,.386]]
   let meridian=(u,v)=>{
      let [a,r]=spline(points,v)
      let mag=r*(1+(.033+.026*cos(PI*v))*cos(tau*(u*12+.039*sin(v*12))))
      return [sin(tau*u)*R*mag,a*R,cos(tau*u)*R*mag]
   }
   grid(m,48,38,(u,v)=>{
      let a=meridian(u-.001,v),b=meridian(u+.001,v),c=meridian(u,v-.001),d=meridian(u,v+.001)
      return [meridian(u,v),unit(crossP(minus(b,a),minus(d,c))),u*.389,v*.205]
   })
   for(let [a,r] of [[-1.867,.19],[-1.687,.248],[-.748,.479],[-.606,.711],[-.49,.943],[.386,.555],[.591,.403]]){
     cyl('silvered',0,a*R,0,r*R,.039*R,20)
   }
   tube(blue?'latBlue':'rubyglass',0,.507*R,0,.456*R,.615*R,.631*R,22,'T')
   ring(0,0,0,.491*R,10,()=>{
     let q=[[0,.47*R,-.075*R],[0,.64*R,.01],[0,.931*R,.121*R]]
     coil('whitegold',q,.034*R,4)
     ellipsoid(blue?'latBlue':'rubyglass',0,1.085*R,.08*R,.153*R,.222*R,.104*R,6,5)
   })
   ellipsoid('amber',0,1.226*R,.011,.049*R,.198*R,.062*R,6,4)
   halo(0,1.063*R,0,.165*scale,[1,.41,.113],.42)
   let bottom=4.12*R
   ring(0,0,0,R,3,()=>{
      let a=[0,-.309*R,0],b=[0,bottom,-.826*R]
      rod('silvered',a,b,.0198*R,4)
      for(let j=0;j<11;j++){
         let p=interp(a,b,(j+.344)/11)
         ellipsoid(m,...p,.042*R,.075*R,.038*R,6,4)
      }
   })
   profile(m,0,bottom,0,[[0,.276],[.151,.224],[.307,.134],[.409,.182],[.506,.143],[.543,.066]].map(([a,b])=>[a*R,b*R]),12)
   let q=min(S-.137,bottom+R*1.84)
   rod(m,[0,bottom+.4*R,0],[0,q,0],.038*R,6)
   sphere('whitegold',0,q,0,.417*R,14,9)
   for(let i of [-1,0,1]){
     rod('whitegold',[.264*R*i,q,0],[.504*R*i,S,0],.021*R,4)
   }
   disk('oxidised',0,S-.024,0,.826*R,16,false)
   profile('whitegold',0,S-.06,0,[[0,.12*R],[.043,.851*R],[.05,.876*R]],14)
 })
}
function pendants(){
 silverDrop(29.884,6.876,19.521,8.967,1.038)
 silverDrop(27.196,6.862,19.484,8.358,.837)
 silverDrop(29.824,6.741,16.974,8.595,.778)
 // Rails and spotlights that wash the two side mosaics.
 for(let [x,z,rot] of [[35.211,17.704,0],[33.432,21.381,PI]]){
   group(x,0,z,rot,()=>{
      let y=z<20?8.45:6.758
      rod('porphBase',[0,y,.003],[0,y-.027,.171],.013,6)
      for(let f of [-1,1])group(f*.094,y-.035,.138,f*.322,()=>{
        box('iron',0,0,0,.162,.113,.044)
        panel('opal',0,0,.023,.133,.096,.16,[0,0,1,1])
        for(let i of [-1,0,1])for(let j of [-2,-1,0,1,2])sphere('spot',j*.026,.027*i,.028,.007,5,3)
      })
      halo(0,y-.032,.168,.35,[1,.933,.864],.69)
   })
 }
}

