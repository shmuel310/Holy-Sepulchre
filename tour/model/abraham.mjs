import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {tuft} from './parvis.mjs'
// Private rear terraces. The little green bell, iron gable, railings
// and the raised adjacent roof appear in photos by Eichmann and Taylor.
// The buildings in this corner mask one another. Inaccessible sides,
// the passage under the roofs and the distant rooms are approximations.
const y=13.115
function bell(x,z){
 group(x,y,z,.014,()=>{
    let rough='twrBand'
    for(let f of [-1,1]){
       const u=f*.557
       rod(rough,[u,0,.018],[u,1.573,0],.021,6)
       rod('rust',[u*.9,.019,.865],[u,1.311,0],.018,6)
       rod('rust',[u*.9,.022,-.771],[u,1.311,0],.019,6)
       rod('twrBand',[u,.115,-.036],[-u,1.175,.033],.022,6)
       box('rail',u,.042,.008,.161,.074,.211)
       for(let a of [.053,.651,1.486])box('tar',u,a,-.01,.083,.042,.081)
    }
    for(let v of [1.104,1.723])box(rough,0,v,0,1.135,.055,.059)
    for(let i=0;i<2;i++){
       let a=i*.064-.021
       coil(rough,Array.from({length:19},(_,j)=>[cos(PI*j/18)*.558,1.523+sin(PI*j/18)*.532,a]),.019,6)
    }
    group(0,1.18,.024,0,()=>{
       profile('golVerdigris',0,0,0,[[0,.326],[.052,.312],[.074,.289],[.096,.267],[.121,.236],[.262,.165],[.417,.146],[.471,.116],[.5,.065],[.52,.061]],28)
       tube('golVerdigris',0,-.027,0,.336,.332,.051,28)
       disk('night',0,-.009,0,.302,24,false)
       for(let [k,r] of [[.027,.327],[.088,.281],[.441,.146]])tube('latBronze',0,k,0,r,r-.012,.015,24)
       cyl('tar',0,-.113,0,.03,.111,6)
       sphere('iron',0,-.1,0,.049,9,6)
       box('tar',0,.517,0,.213,.093,.189)
       cyl('rail',0,.561,0,.038,.349,7)
    })
    coil('twrBand',[[.031,1.569,-.047],[.567,1.554,.014],[.691,1.349,.018],[.75,.233,.064]],.012,4)
    for(let f of [-1,1])coil('twrBand',[[0,2.164,0],[.1*f,2.111,.011],[.166*f,1.986,.011],[.103*f,1.892,.012],[0,1.971,0]],.019,6)
    cruciform('rust',0,2.106,0,.679,.403,.031,true)
 })
}
function rails(x1,z1,x2,z2,iron='rail'){
 link(x1,z1,x2,z2,w=>{
    const n=ceil(w/.174)
    for(let j=0;j<=n;j++){
       let x=w*(j/n-.5),r=j%6===0||j===n?.021:.011
       rod(iron,[x,y,0],[x,y+.971,0],r,5)
       if(j%6===0||j===n)box('twrBand',x,y+.078,0,.066,.161,.068)
    }
    for(let h of [.097,.953])box(iron,0,y+h,0,w,.043,.05)
 },0)
}
function deck(){
   const pts=[[32.204,23.537],[37.76,23.539],[37.888,30.981],[32.309,30.731],[32.211,27.89],[32.163,27.754],[32.143,26.89],[32.188,26.965]]
   poly('sunstone',pts,9.148,y-.138,'B')
   poly('terrace',pts,y-.149,y)
   block('tufa',32.344,37.619,7.79,10.193,23.314,30.234,'B')
   rails(32.359,30.692,37.683,30.905)
   rails(32.331,27.881,32.398,30.634)
   rails(32.192,26.898,32.331,27.881)
   rails(32.241,23.701,32.273,26.912)
   // Grille around an opening, with a wave pattern in the middle tier.
   const a=35.237,b=37.517,z=26.628,q=28.75
   block('lead',a+.153,b-.156,y-.014,y+.037,z+.157,q-.115)
   for(let j=0;j<7;j++)box('twrBand',a+.276+.291*j,y+.045,(z+q)/2,.027,.033,2.021)
   for(let j=0;j<8;j++)box('twrBand',(a+b)/2,y+.049,z+.188+.251*j,2.113,.039,.024)
   for(let i=0;i<3;i++){
      let corners=[[a,z],[a,q],[b,q],[b,z]]
      let [x0,z0]=corners[i],[x1,z1]=corners[i+1]
      rails(x0,z0,x1,z1,'tar')
      link(x0,z0,x1,z1,w=>{
        let n=ceil(w/.179)
        coil('rust',Array.from({length:n*4+1},(_,j)=>[w*(j/(4*n)-.5),y+.582+sin(j*PI*.5)*.073,.023]),.012,5)
      })
   }
   bell(34.634,30.26)
   // The ladder leans a little to the north beneath the smaller lights.
   group(35.142,0,23.697,.009,()=>{
     for(let j=0;j<15;j++){
        let x=-2.488+.351*j
        rod('rail',[x,y,.321],[x,y+.377,0],.019,5)
     }
     for(let p of [[y+.036,.288],[y+.391,-.008]])box('stoneRail',0,p[0],p[1],5.074,.051,.053)
   })
   box('tar',34.178,y+.148,25.048,.968,.241,.679)
   box('iron',34.179,y+.273,25.061,1.012,.092,.788)
   box('rust',34.179,y+.33,25.061,.851,.033,.586)
   for(let j=0;j<7;j++)tuft(36.632+rand(-.642,.613),10.927,31.866,rand(.363,1.042),18)
   tuft(38.144,13.363,30.968,.522,16)
   tuft(42.976,13.714,23.994,.417,21)
   coil('lead',[[32.806,13.112,30.479],[32.562,12.937,30.834],[32.482,10.698,30.836],[32.578,10.649,30.412]],.063,7)
}
const A=37.708,B=54.711,C=23.673,D=34.717
function gallery(){
   // The masonry arch beneath the long white roof. A shallow crown
   // runs roughly east-west across a number of smaller buildings.
   const hx=(s,t)=>13.178+.422*clamp(s*2.873)+(.432+.516*clamp(s*5.229))*sin(t*PI)**1.507+.081*clamp((t-.5)*3.081)+.672*s
   const p=(s,t)=>[mix(A,B,s)-t*.59,hx(s,t),mix(C,D,t)+s*.557]
   let edge=[p(0,0),p(1,0),p(1,1),p(0,1)].map(q=>[q[0],q[2]])
   poly('sunstone',edge,3.307,13.103,'B')
   grid('courtTile',41,30,(s,t)=>{
       let q=p(s,t)
       return [q,unit(crossP(minus(p(s,min(1,t+.002)),p(s,max(0,t-.002))),minus(p(min(1,s+.002),t),p(max(0,s-.002),t)))),q[0],-q[2]]
   },true)
   for(let j=0;j<4;j++){
      let f=[s=>p(1-s,0),t=>p(1,1-t),s=>p(s,1),t=>p(0,t)][j]
      let a=f(0),b=f(1)
      let N=unit([a[2]-b[2],0,b[0]-a[0]])
      grid('sunstone',36,3,(s,t)=>{
        let q=f(s)
        q[1]=mix(13.057,q[1]+.044,t)
        return [q,N,s*hypot(b[0]-a[0],b[2]-a[2]),q[1]]
      })
   }
   // A battered lower band beyond the doorstep and the semicircular
   // arch just visible between the two roof pitches in Werner's view.
   link(...edge[3],...edge[2],w=>{
      windowArch(-1.413,10.517,.034,1.284,2.333,{q:.004,m:'tufa',trim:.214,glass:'roofWalnut',nx:0})
      tympanum('night',-1.413,12.208,.133,.618,0,14)
      box('tufa',-1.413,12.227,.157,1.361,.075,.111)
      box('tufa',-1.413,10.496,.172,1.852,.142,.261)
      for(let f of [-1,1]){
        box('tar',-1.413+f*.318,11.356,.091,.57,1.633,.073,'K')
        box('roofWalnut',-1.413+f*.318,11.453,.141,.459,1.328,.038,'K')
        box('twrBand',-1.413+f*.082,11.267,.188,.052,.261,.075,'K')
      }
      for(let x of [-6.622,-4.272,1.264,3.713,6.082])windowArch(x,10.76,.039,1.102,1.896,{m:'ash',glass:'outsideGlass',nx:4,gridMat:'rail',q:.181})
      for(let k=0;k<3;k++){
        let y=12.727+.113*k
        rod('lead',[-w*.452,y,.098],[w*.473,y-.025,.089],k===2?.036:.019,7)
      }
      for(let i=0;i<2;i++){
        let f=i?w*.393:-w*.431
        coil('twrBand',[[f,13.366,.037],[f,13.225,.144],[f,12.879,.142],[f-.119,12.789,.148],[f-.094,10.481,.136]],.074,7)
      }
      for(let i=0;i<19;i++){
        let s=i/19,t=(i+1)/19,P=p(s,1),Q=p(t,1)
        let a=(s-.5)*w,b=(t-.5)*w
        let h=P[1],g=Q[1]
        quad('tufa',[a,h-.169,.057],[b,g-.169,.057],[b,g+.038,.057],[a,h+.038,.057])
        quad('dressing',[a,h+.038,.074],[b,g+.038,.074],[b,g+.038,-.112],[a,h+.038,-.112])
      }
   })
   link(...edge[2],...edge[1],w=>{
      // An eastern gable above the lower buildings toward Deir es-Sultan.
      box('tufa',0,12.815,.075,w+.14,.169,.233,'K')
      box('sunstone',0,8.398,.043,w+.207,.281,.324,'K')
      for(let t of [-3.331,-1.161,1.102,3.361]){
       windowArch(t,9.437,.047,1.018,2.141,{m:'tufa',q:.047,gridMat:'tar',glass:'outsideGlass'})
       box('dressing',t,9.401,.173,1.362,.147,.303,'KB')
      }
      for(let t of [-3.186,.002,3.133]){
       windowArch(t,5.162,.059,1.487,2.403,{m:'dressing',q:.112,gridMat:'rail'})
      }
      for(let t of [-w/2+.232,w/2-.215]){
        box('sunstone',t,8.909,.016,.503,10.792,.421)
        box('ash',t,13.928,.094,.507,.231,.522)
        rod('lead',[t-.388,14.189,.188],[t-.388,4.327,.187],.077,6)
      }
      for(let i=0;i<32;i++){
        let s=i/32,t=(i+1)/32,a=(s-.5)*w,b=(t-.5)*w,h=p(1,1-s)[1],g=p(1,1-t)[1]
        let v=rand(.88,1.11)
        tint(v,()=>quad('ash',[a,h-.242,.072],[b,g-.242,.072],[b,g+.048,.072],[a,h+.048,.072]))
        quad('tufa',[a,h+.048,.073],[b,g+.048,.073],[b,g+.048,-.189],[a,h+.048,-.189])
      }
   })
   // Low curb round the parapet on the side facing Deir es-Sultan.
   link(42.714,23.779,54.953,24.095,w=>{
     box('sunstone',0,14.113,0,w,.703,.371)
     box('tufa',0,14.471,0,w+.154,.102,.447)
     box('rail',0,14.092,-.191,w,.042,.038)
   })
   link(45.676,23.64,50.066,23.756,w=>{
     // Short run of hollow terracotta pipes in the screen.
     for(let j=0;j<4;j++)for(let i=0;i<11-j;i++)for(let k=0;k<3;k++){
        let x=-w*.5+.081+.156*i+.078*j+1.464*k
        let y=14.576+.131*j
        rod('clay',[x,y,.024],[x,y,-.255],.078,8,.078,true)
        rod('tar',[x,y,.028],[x,y,.033],.059,8,.061,true)
     }
   })
}
export function abraham(){
 withSeed(100969,()=>zone('chapels',()=>tag('roof',()=>{
   deck();gallery()
 })))
}
