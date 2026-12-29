import {skin,cutRing,PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {candelabrum,candleTray,iconFrame,votive,marbleFloor} from './fixtures.mjs'
import {lanternBand,lanternRoof,upperCollar,baseCollar,upperRadius,upperSpring,upperRise} from './onion.mjs'
import {ventRoof} from './chapelVault.mjs'
import {shrineWest,ports,boundary as edge,lantern,footProfile} from './measures.mjs'
import {chambers,aperture} from './chambers.mjs'
import {projectArt,leafScroll,patera,seasonedFrame,vigil,altarCandle,posy} from './ornament.mjs'
// Georgopoulos et al. (2017, p.488), envelope approx. 8.30 × 5.50 × 6.70 m,
// with an upper stage of 6 m. The printed figures carry their own uncertainty.
// N1–N5 and S1–S5 follow the plan order. The raised ovals, zigzag
// voussoirs, Greek text, individual oil lamps and lower stone courses
// are reconstructed from the 2017–2020 views of both flanks.
const legends={
 4:['northstone',[[228,488],[397,490],[394,526],[224,521]],1.307],
 3:['northstone',[[458,488],[637,492],[637,528],[459,522]],1.404],
 2:['northstone',[[697,493],[881,497],[882,533],[695,529]],1.469],
 1:['northstone',[[935,508],[1038,525],[1039,559],[935,543]],1.78],
 6:['southstone',[[658,386],[844,334],[846,374],[655,426]],1.076],
 7:['southstone',[[469,450],[598,409],[594,441],[465,484]],1.15],
 8:['southstone',[[329,496],[423,467],[416,500],[324,527]],1.143],
 9:['marblereturn',[[903,850],[1068,958],[1069,1014],[900,899]],1.322],
 10:['marblereturn',[[484,802],[789,813],[790,879],[483,871]],1.363],
 11:['marblereturn',[[176,882],[359,820],[350,881],[169,933]],1.436]
}
function cornicePost(x,y,z,w,normal){
 let e=normal?1:.916
 for(let [b,h,r,m] of [[-.036,.068,.429,'rosa'],[.026,.055,.313,'honey'],[.064,.486,.257,'peach'],[.578,.074,.315,'rosa'],[.611,.06,.414,'honey'],[.663,.066,.441,'peach']]){
   box(m,x,y+b+h*.5,z,r*e,h,.319*e)
 }
}
function sidePier(v,axis,d=0){
 let [x,z]=edge[v]
 group(x,0,z,axis,()=>{
   // Two successive slab thicknesses keep the corners in plan.
   for(let i=0;i<3;i++){
      let a=[.916,1.951,2.931,3.902][i],b=[1.951,2.931,3.902][i]
      tint(rand(.91,1.048),()=>{
        box(i===0?'peach':'honey',0,(a+b)*.5,.018,.48,b-a-.003,.118,'K',.23)
        box(i===1?'rosa':'peach',0,(a+b)*.5,.068,.332,b-a-.002,.131,'K',.172)
        box('honey',0,(a+b)*.5,.122,.216,b-a-.002,.145,'K',.184)
      })
   }
   box('peach',0,.694,.108,.297,.747,.241,'K',.122)
   for(let [y,h,w,t] of [[.122,.087,.361,.246],[.268,.146,.34,.226],[.427,.115,.292,.219],[.843,.03,.313,.245],[.935,.076,.328,.249],[1.032,.049,.273,.23],[3.835,.063,.228,.211],[3.887,.048,.297,.219],[3.936,.068,.377,.258],[3.993,.056,.458,.273]]){
     box('honey',0,y,t-.155,w,h,.31,'K',.122)
   }
   cornicePost(0,4.037,.071,.345,v!==10&&v!==1)
   belt(0,.339,.164,true)
   let width=v===9||v===2?.437:.403
   box('peach',0,5.459,.095,width+.017,.253,.352)
   box('honey',0,5.647,.102,width+.085,.164,.417)
   box('peach',0,5.938,.091,width,.414,.397)
   box('honey',0,6.223,.125,width+.066,.181,.42)
   box('peach',0,6.347,.111,width+.119,.078,.49)
   if(v===3||v===8){
     // projecting drainage spout with carved support
     box('honey',0,5.576,.421,.156,.136,.463)
     for(let f of [-1,1])box('honey',f*.063,5.682,.459,.047,.144,.476)
     box('nero',0,5.646,.47,.08,.005,.378)
     for(let f of [-1,1])cyl('ivory',f*.059,5.559,.697,.034,.228,9)
     for(let i=0;i<3;i++)box('honey',0,5.391+i*.057,.331,.175+i*.016,.084,.14+.099*i)
     for(let j=-2;j<=2;j++)leafScroll('peach',0,5.411,.514,.094,.039,j*.32)
   }
 })
}
function basamento(w){
 let layers=[[.026,.072,.281,'column'],[.07,.116,.267,'honey'],[.116,.183,.238,'peach'],[.183,.215,.297,'honey'],[.215,.236,.305,'ivory'],[.236,.308,.267,'column'],[.308,.33,.243,'honey'],[.33,.387,.226,'peach'],[.388,.431,.175,'rosa'],[.432,.882,.106,'honey'],[.882,.904,.179,'rosa'],[.904,.967,.249,'peach'],[.967,.987,.27,'honey'],[.987,1.043,.181,'rosa'],[1.043,1.096,.13,'honey'],[1.096,1.122,.075,'peach']]
 for(let [a,b,z,m] of layers){
   box(m,0,(a+b)*.5,z-.223,w+.102+z*.31,b-a,.446,'B',.213)
 }
 for(let f of [-1,1])box(f<0?'honey':'travertino',f*w*.192,.655,.112,w*.382,.433,.014,'K',.149)
 for(let x of [-.27,.18])box('column',w*x,.316,.245,.009,.119,.048)
}
function parapet(w,i){
 // The shorter facets have four turned balusters. Five occupy a full bay.
 let n=w>1.81?5:4
 box('honey',0,5.401,-.101,w+.219,.374,.466,'',.276)
 box('peach',0,5.603,.034,w+.141,.209,.34)
 box('honey',0,6.21,.024,w+.162,.152,.336)
 box('peach',0,6.317,.022,w+.187,.078,.356)
 let q=(w-.426)/n
 for(let j=0;j<n;j++){
   let x=(j-(n-1)*.5)*q
   let a=rand(.951,1.042)
   tint(a,()=>{
     profile('honey',x,0,.026,[[5.699,.107],[5.736,.113],[5.753,.106],[5.77,.075],[5.791,.06],[5.808,.053],[5.84,.06],[5.888,.088],[5.919,.091],[5.951,.068],[5.966,.051],[6.016,.046],[6.039,.054],[6.052,.083],[6.069,.112],[6.103,.108]],10)
     for(let t of [5.724,6.112])box('honey',x,t,.025,min(.242,q-.011),.086,.244)
     if(i===2)rod('rail',[x,5.718,-.112],[x,6.192,-.112],.005,5)
   })
 }
}
function wallLamp(w,i){
 let height=1.938,hang=2.986,z=.415
 rod('iron',[0,hang,.007],[0,hang+.003,z+.017],.009,6)
 ellipsoid('iron',0,hang,.028,.034,.034,.043,8,5)
 cyl('iron',0,hang-.089,z,.017,.09,8)
 ellipsoid('iron',0,hang-.083,z,.026,.034,.025,7,4)
 let a=-(w*.298)
 for(let t of [hang-.04,height+.134])rod('iron',[a,1.616,.039],[0,t,z],.004,4)
 box('iron',a,1.616,.061,.062,.103,.028)
 for(let j=0;j<4;j++)rod('iron',[a+(j-.5)*.017,1.624,.069],[a-.038,1.581+j*.027,.114],.006,4)
 ellipsoid('silver',0,2.47,z,.029,.044,.029,10,6)
 vigil(0,height,z,hang-height,.052,'antique','rubyglass')
 ellipsoid('flame',0,height+.088,z,.01,.025,.008,7,4)
 lamp(0,height+.085,z,.102,.153,[1,.334,.135],.199)
}
function facePanel(w,i){
 let port=i===4?ports[0]:i===6?ports[1]:null,short=w<1.812,r=short?.457:port?.657:.601
 let spring=short?3.044:2.919
 // Masonry immediately behind the visible facing. Leave room for the
 // passages in the first bay on either side of the entrance.
 const back=short?-.331:-.327
 if(port){
    const [x,h,z,rx,ry]=port.outside,mid=(edge[i][0]+edge[i+1][0])/2
    let a=(x-mid)*port.side,b=(port.recess-mid)*port.side
    let dx=(a+b)/2
    for(let [low,high] of [[.124,1.195],[1.706,5.516]])block('peach',-w*.51,w*.51,low,high,back,-.011,'BT',.312)
    let c=a<0?1:-1
    block('peach',c>0?dx:-w*.53,c>0?w*.53:dx,1.171,1.725,back,-.183)
    aperture('honey',-w*.451,dx,1.101,1.761,0,[min(a,b),h,0,rx,ry],true)
    aperture('honey',dx,w*.451,1.101,1.761,0,[max(a,b),h,0,rx,ry],true)
    // Dark companion circle in the two restored views. The section does
    // not establish a second path to the interior.
    grid('iron',36,2,(s,t)=>{
      let u=tau*s,r=1-.19*t
      return [[b+rx*r*cos(u),h+ry*r*sin(u),-.182*t],unit([-cos(u),-sin(u),0]),u*.176,.197*t]
    },true)
    box('lead',b,h,-.184,.392,.472,.02)
    block('honey',-w*.45,w*.45,1.758,4.014,-.064,.001,'K')
 }else{
    block('honey',-w*.504,w*.504,.083,5.365,back,.001,'BT')
 }
 // Alternating panel stones and incised joints
 for(let j=0;j<5;j++){
   let z=j<3?.005:.007
   let a=[1.099,1.757,2.366,2.937,3.507,3.998][j],b=[1.099,1.757,2.366,2.937,3.507,3.998][j+1]
   if(j===0&&port)continue
   let q=(j%2?.121:-.286)*w
   for(let [l,h] of [[-.473*w,q],[q,.473*w]])tint(rand(.914,1.073),()=>block('honey',l+.001,h-.001,a+.001,b-.001,z-.031,z,'K',.166))
 }
 const pr=[[-.001,r-.006,.027,.068,'column'],[.046,r+.023,.031,.086,'peach'],[.082,r+.053,.024,.082,'honey'],[.106,r+.075,.052,.083,'peach'],[.144,r+.123,.107,.061,'honey']]
 for(let [z,u,wid,d,m] of pr){
    if(z<.14)archBand(m,0,spring,z,u,wid,d,0,30,0,1,'K')
    else for(let j=0;j<9;j++)archBand(j%3===1?'rosa':j%2?'honey':'peach',0,spring,z,u,wid,d,0,4,(j+.01)/9,(j+.99)/9,'K')
    for(let f of [-1,1])for(let j=0;j<4;j++){
      let a=mix(1.06,spring,j/4),b=mix(1.06,spring,(j+1)/4)
      box(j===2&&z>.1?'rosa':m,f*(u+wid*.5),(a+b)*.5,z,wid,b-a-.002,d,'K')
    }
 }
 let half=w/2
 for(let f of [-1,1])box('peach',f*(half-.104),2.411,.029,.172,2.983,.114,'K',.165)
 // Raised oval of a different marble held within the shallow arcade.
 let y=2.344,R=short?.276:.345,H=short?.469:.517
 grid('rosa',34,3,(s,t)=>{
   let a=tau*s,k=1-.057*t
   return [[R*k*sin(a),y+H*k*cos(a),.004+.024*t],[sin(a),cos(a),0],s*tau*R,t*.034]
 },true)
 let rose=i===7||i===3||i===10||i===1, pale=i===4||i===6
 let [l,u,rgt,bottom]=rose?[457,662,525,807]:[695,628,790,806]
 let tex=rose?'southstone':pale?'rosebay':i%2===0?'travertino':'breccia'
 tint(rose?1.27:pale?1.083:1.032,()=>grid(tex,38,7,(s,t)=>{
   let a=s*tau,U=t*sin(a),V=t*cos(a)
   let uv=pale||rose?[(mix(l+4,rgt-4,((i%2?U:-U)*.92+1)/2)+7*V)/1280,1-mix(bottom-6,u+6,(V+1)/2)/853.333]:[R*U+i*.295,H*V+i*.531]
   return [[.946*R*U,y+.946*H*V,.029+.004*(1-t*t)],unit([.014*U,.018*V,1]),...uv]
 },true))
 for(let [h,a,d] of [[3.936,.059,.157],[3.976,.024,.191],[4.017,.063,.148],[4.761,.042,.155]]){
   box('peach',0,h,d-.184,w+.053,a,.368)
 }
 block('honey',-.507*w,.507*w,4.041,4.782,-.19,.022,'',.192)
 for(let f of [-1,1])tint(rand(.929,1.052),()=>box('honey',w*.199*f,4.365,.023,w*.395,.616,.014,'K',.155))
 if(legends[i]){
    let [tex,crop,k]=legends[i]
    projectArt(tex,0,4.476,.034,w*.773,.266,crop,k)
 }
 belt(0,w+.071,.039)
 block('rosa',-w*.536,w*.536,4.782,5.433,-.448,.087,'BT')
 parapet(w,i)
 if(!port&&i!==0&&i!==10&&i!==11)wallLamp(w,i)
}
function chapelSkin(){
 for(let i=0;i<edge.length;i++){
  if(i===5)continue
  const a=edge[i],b=edge[(i+1)%edge.length]
  link(...b,...a,w=>{
    basamento(w)
    facePanel(w,i)
    if(i!==11){
      lamp(.127,2.479,2.17,.872,1.396,[1,.886,.783])
      lamp(-.231,.741,1.302,.385,1.372,[1,.898,.796])
      lamp(0,5.137,1.831,1.567,1.301,[1,.899,.781])
    }
  })
  if(i===6)continue
  const p=edge[(i+edge.length-1)%edge.length]
  const dir=(l,h)=>atan2(h[1]-l[1],l[0]-h[0])
  let r=dir(a,b),t=dir(p,a)
  let ang=atan2(sin(r)+sin(t),cos(r)+cos(t))
  if(i!==5&&i!==6)sidePier(i,ang)
 }
 // Paving is inside the balustrade. The eastern parapet has no solid
 // facing behind the shafts (the observer sees the Rotunda between them).
 ventRoof()
 // The octagonal upper chamber overhangs the rear casing by a half metre.
 poly('inner',[[-3.953,-.601],[-3.187,-2.153],[-1.862,-2.42],[-.677,-2.422],[-.627,-1.762],[-3.308,-1.421],[-3.623,-.574],[-3.473,.951],[-2.964,1.714],[-.61,1.522],[-.631,2.437],[-1.82,2.409],[-3.186,1.991],[-3.923,.744]],.023,2.86)
 poly('inner',[[-3.935,-.579],[-3.137,-2.091],[-1.849,-2.382],[-.552,-2.327],[-.588,-1.819],[-2.832,-1.849],[-3.644,-.648],[-3.56,.592],[-2.923,1.583],[-.621,1.549],[-.622,2.365],[-1.845,2.333],[-3.149,1.929],[-3.909,.744]],2.853,5.512)
}

import {belt,outerEntry} from './shrine.mjs'

function cupola(){
 // The ordinate fit y = 12.3993 - .0185663*pixel uses the four levels
 // 6, 8, 8.8 and 12 m identified in Georgopoulos et al. (2017, fig. 8).
 // Fig. 6 gives the open arches. Both are perspectives, so the lower boom
 // and the parapet have been adjusted against a photograph (lantern.py).
 group(lantern[0],0,lantern[1],0,()=>{
  // A circular opening within a square kerb is clear in the 2010 roof view.
  // Its connection to the narrow eye in the laser model is conjectural.
  profile('column',0,0,0,footProfile.slice(0,9),60)
  disk('floor',0,6.148,0,1.599,60,true,.682)
  disk('lead',0,6.156,0,.918,72,true,.201)
  for(let j=0;j<4;j++)group(0,0,0,j*PI/2,()=>{
    box('rail',0,6.181,.259,.571,.052,.053)
    box('bronzeplate',0,6.207,.265,.578,.006,.047)
  })
  disk('rail',0,6.208,0,.262,72,true,.2)
  tube('rail',0,6.154,0,.227,.233,.054,64,'',0,tau,true)
  lamp(0,5.883,0,.195,.151,[.887,.911,1])
  for(let r of [1.366,1.603]){
    skin(()=>tube('rosa',0,6.134,0,r,r-.051,.092,60))
    tube('rosa',0,6.149,0,r-.092,r-.122,.077,60,'',0,tau,true)
    disk('rosa',0,6.226,0,r-.051,60,true,r-.122)
    cutRing(0,6.149,0,.077,r-.108,r-.026,60)
  }
  const R=1.456,step=PI/6,A=step*.5
  ring(0,0,0,R,12,(i)=>{
   // Angular arrises, tall bevels below the impost and a square footing.
   for(let [y,h,w,m] of [[6.11,.153,.347,'honey'],[6.271,.087,.309,'peach'],[6.357,.052,.362,'honey'],[6.408,.058,.279,'peach'],[6.464,.054,.244,'honey'],[6.524,.057,.21,'peach'],[7.237,.022,.206,'honey'],[7.256,.059,.24,'peach'],[7.31,.052,.314,'peach'],[7.363,.053,.346,'honey']]){
     box(m,0,y+h*.5,0,w,h+.009,w*1.021,'B')
   }
   profile(i%3?'honey':'peach',0,0,0,[[6.512,.121],[6.612,.113],[6.671,.078],[6.749,.072],[7.143,.067],[7.169,.072],[7.218,.088],[7.251,.111]],8,PI/8)
   cyl('peach',0,7.185,0,.087,.041,12,'')
   box('honey',0,6.958,.002,.105,.585,.111,'TB')
   group(R*cos(A)*sin(A),0,-R*sin(A)**2,A,()=>{
     // Three concentric mouldings, continuous spring-to-spring
     const w=2*R*sin(A)
     archWall('travertino',0,7.383,0,w+.083,.651,.374,.277,.047,0,21)
     for(let [m,r,d] of [['peach',.277,.186],['honey',.315,.217],['peach',.347,.243]]){
       archBand(m,0,7.429,d,r,.036,.051,0,18,0,1,'K')
       mould('honey',0,7.429,d+.03,r+.034,0,.014,18,6)
     }
     rod('lead',[-.362,7.394,.031],[.362,7.394,.031],.012,5)
     let x=(i%2?.046:-.042)
     rod('iron',[x,7.147,-.046],[x,7.394,.031],.004,4)
     ellipsoid(i%3?'bronzeplate':'linen',x,7.182,-.05,.043,.065,.043,9,6)
     cyl('iron',x,7.231,-.05,.019,.036,8)
   })
   // Small upper balustrade. Two turned pieces between square piers.
   box('honey',0,8.404,.073,.211,.477,.24,'BT')
   for(let j of [-1,1]){
     let a=j*.171,r=1.544
     group(r*sin(a),0,r*cos(a)-R,a,()=>{
       profile(i%3===2?'breccia':'peach',0,0,0,[[8.182,.105],[8.219,.099],[8.234,.073],[8.249,.069],[8.271,.092],[8.317,.097],[8.361,.082],[8.389,.052],[8.406,.042],[8.464,.046],[8.491,.076],[8.53,.086],[8.543,.078],[8.565,.104],[8.608,.109]],12)
       for(let y of [8.198,8.59])box('honey',0,y,0,.213,.061,.216)
     })
   }
  })
  disk('column',0,7.974,0,1.574,60,false)
  profile('peach',0,0,0,baseCollar,72)
  for(let z of [8.198,8.561])disk('peach',0,z,0,1.633,72,z<8.3)
  cyl('iron',0,8.039,0,1.076,.682,36)
  profile('honey',0,0,0,upperCollar,72)
  // A separate vaulted soffit appears inside the upper drum in the
  // transverse section. Lining and thickness remain estimates. The
  // roof cone above is closed and outside the public visitor route.
  disk('iron',0,upperSpring,0,upperRadius,72)
  grid('pewter',96,18,(s,t)=>{
    const a=s*tau,b=t*PI/2,p=upperRadius*cos(b),h=upperSpring+upperRise*sin(b)
    return [[p*sin(a),h,p*cos(a)],unit([-sin(a)*cos(b)/upperRadius,-sin(b)/upperRise,-cos(a)*cos(b)/upperRadius]),s*tau*upperRadius,t*2.3]
  },true)
  disk('iron',0,10.336,0,1.648,72)
  // The metalwork UVs are referenced to the central bay of Gary Todd's
  // 2018 photograph. The deformation is sampled at each profile station.
  const bands=lanternBand
  function point(index,s,t,eps=0){
     let [y,R,Y]=bands[index],[y1,r1,Y1]=bands[index+1]
     let a=(s-.5)*step,r=mix(R,r1,t)+eps,c=cos(a),b=sin(a)
     const slope=(i)=>{
       let j=max(0,i-1),k=min(bands.length-1,i+1)
       let a=(bands[k][1]-bands[j][1])/(bands[k][0]-bands[j][0])
       return a
     }
     return [[b*r,mix(y,y1,t),c*r],unit([b,-mix(slope(index),slope(index+1),t),c]),(700+99.7*(s*2-1))/1280,1-(mix(Y,Y1,t)+7.9*(1-c)*26)/1920]
  }
  ring(0,0,0,0,12,(j)=>{
    tint(1.619,()=>{
      for(let i=0;i<bands.length-1;i++){
        grid('lantern',12,i>9?3:2,(s,t)=>{
          let p=point(i,s,t)
          // Match the upper and lower paint courses at each facet return.
          if(j%2)p[2]=1400/1280-p[2]
          return p
        })
      }
    })
    // The pale ring around the dark painted medallion follows the curved
    // substrate. A thin proud lip catches reflected light from the oculus.
    grid('pearl',42,3,(s,t)=>{
      let a=tau*s,y=9.827+(.318+.022*t)*cos(a),h=.312+.018*t
      let k=bands.findIndex(row=>row[0]>y)-1
      const frac=(y-bands[k][0])/(bands[k+1][0]-bands[k][0])
      let p=point(k,.5+h*sin(a)/(.84),frac,.003+.005*sin(PI*t))
      return [p[0],unit(plus(p[1],[.207*sin(a),.262*cos(a),0])),1.729*s,.029*t]
    })
    for(let a of [-.249,.248])group(0,0,0,a,()=>{
      ellipsoid('pearl',0,9.846,1.626,.024,.03,.014,7,5)
    })
  })
  ring(0,10.244,0,1.59,92,()=>box('forged',0,0,0,.052,.061,.065))
  // Stepped copper rolls and convex fold edges on a tapered roof.
  const cone=lanternRoof
  skin(()=>profile('pewter',0,0,0,cone,72))
  profile('iron',0,0,0,cone.map(([h,r])=>[h,r-.047]),72,0,tau,true)
  ring(0,0,0,0,18,()=>{
    coil('roll',cone.slice(1).map(([h,r])=>[0,h,r+.004]),.013,6)
    coil('roofedge',cone.slice(2,11).map(([h,r])=>[.019,h,r+.002]),.006,4)
  })
  profile('honey',0,0,0,[[11.824,.112],[11.872,.161],[11.901,.192],[11.984,.211],[12.014,.194],[12.029,.095],[12.076,.037]],24)
  sphere('gilt',0,12.118,0,.053)
  group(0,0,0,-PI/2,()=>cruciform('gilt',0,12.127,0,.529,.346,.039,true))
  for(let f of [-1,1])rod('rail',[0,11.965,f*.146],[.004,10.45,f*1.453],.0075,5)
  for(let i=0;i<6;i++){
    let a=PI*i/3
    lamp(2.591*sin(a),6.933,2.591*cos(a),1.013,1.692,[1,.941,.893])
  }
  for(let a of [0,PI/2,PI,1.5*PI])lamp(2.799*sin(a),9.185,2.798*cos(a),1.674,1.461,[1,.883,.745])
 })
}
import {coptic} from './coptic.mjs'
export function edicule(){group(-shrineWest,0,0,0,()=>{
 zone('edicule',()=>tag('furnish',()=>{
   chapelSkin();outerEntry();cupola();zone('coptic',coptic)
 }))
 zone('chamber',()=>tag('furnish',()=>{chambers()}))
})}
