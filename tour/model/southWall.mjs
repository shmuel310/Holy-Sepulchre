import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {projected,fitted,X,Z} from './southFrame.mjs'
import {patera} from './ornament.mjs'
import {lampsOnScreen} from './southLamps.mjs'
const face=7.184,mid=20.889,left=16.117,right=25.698
function inlay(x,y,z,w,h,trim,d,m='white'){
 for(let f of [-1,1]){
   box(m,x,y+f*h*.5,z,w+trim,trim,d,'K')
   box(m,x+f*w*.5,y,z,trim,h-trim,d,'K')
 }
}
function outlets(x){
  const y=.188,z=7.285
  box('power',x,y,z,.109,.109,.013,'K')
  rod('sugar',[x,y,z+.006],[x,y,z+.012],.037,12,.029,true)
  for(let f of [-1,1]){
   for(let a of [-1,1])rod('grout',[x+.044*f,y+.044*a,z+.007],[x+.044*f,y+.044*a,z+.01],.004,5,.003,true)
   rod('night',[x+.013*f,y+.006,z+.012],[x+.013*f,y+.006,z+.015],.0053,6,.005,true)
  }
  rod('night',[x,y-.013,z+.012],[x,y-.013,z+.015],.0053,6,.005,true)
}
function dado(){
 const piers=[16.158,17.215,18.249,19.288,20.326,21.36,22.381,23.409,24.435,25.531]
 block('steelstone',left,right,0,.359,7.062,7.276,'KB')
 for(let j=0;j<9;j++){
   let u=piers[j],v=piers[j+1],a=u+.096,b=v-.1
   let x=(a+b)/2
   uv(j*.415,.178*j,()=>block('steelstone',u+.003,v-.003,.019,.333,7.227,7.28,'K'))
   block('pierced',u+.002,v-.002,.343,.594,7.136,7.257,'K')
   block('sugar',a,b,.583,.619,7.154,7.243,'K')
   block('altarbrick',a,b,.61,1.464,7.113,7.179,'K')
   let tex=j<2?'groupWall':'groupFront'
   let gain=j<2?1.153:1.178
   if(j===8)tex='shellFront',gain=1.1
   let ref=j===8?6:j
   projected(tex,8,9,gain,(s,t)=>[[mix(a,b,s),mix(.619,1.462,t),face],[0,0,1]],(p,s,t)=>
     [mix(piers[ref]+.14,piers[ref+1]-.149,s),mix(.685,1.39,t),7.179])
   if(j%2===0||j===3||j===5)outlets(x)
 }
 for(let u of piers){
   block('sugar',u-.107,u+.107,.346,.582,7.169,7.269,'K')
   block('castwhite',u-.105,u+.105,.575,.608,7.157,7.271,'K')
   block('pierced',u-.095,u+.095,.606,1.469,7.116,7.243,'K')
   inlay(u,1.037,7.247,.116,.754,.011,.023,'castwhite')
   box('sugar',u,1.037,7.246,.103,.742,.012,'K',.256)
   box('white',u,.622,7.244,.209,.029,.053,'K')
 }
 block('aspen',left,right,1.447,1.509,7.116,7.266,'K')
}
function framePassion(){
 const lo=1.704,hi=4.442,L=16.302,R=25.476
 block('aspen',left,right,1.482,4.65,7.089,7.167,'K')
 panel('passion',mid,3.073,7.195,9.174,2.738,.113)
 // The inner fillet conceals the very edge of the support. Three rows
 // of chiselled foliage are set into the stepped surround.
 inlay(mid,3.073,7.223,9.157,2.723,.051,.087,'castwhite')
 inlay(mid,3.073,7.249,9.203,2.768,.032,.086,'pierced')
 for(let f of [-1,1]){
   let y=f>0?hi-.032:lo+.015
   let Y=y+.118*f
   box('ivory',mid,Y,7.204,9.564,.196,.137,'K')
   for(let j=0;j<7;j++){
     let a=mid+(j-3.5)*1.366,b=a+1.366
     // The uninterrupted lower band avoids the shadows of all ten cups.
     fitted('groupWall',[738,607],[968,618],[971,643],[738,630],1.074,
        (s,t)=>[mix(a,b,s),Y-.08+.16*t,7.279])
   }
   for(let [v,r,m] of [[.043,.014,'sugar'],[.077,.006,'crema'],[.132,.007,'sugar'],[.171,.005,'pierced'],[.206,.016,'sugar']]){
      rod(m,[left,y+v*f,7.28],[right,y+v*f,7.28],r,6)
   }
   let x=f<0?L+.028:R-.02,x0=x+.123*f
   box('ivory',x0,3.054,7.191,.198,3.058,.175,'K')
   for(let j=0;j<2;j++){
     let a=1.52+j*1.537
     fitted('groupWall',[1100,107],[1130,99],[1155,347],[1125,351],1.099,
       (s,t)=>[x0-.082+.164*s,a+t*1.537,7.286])
   }
   for(let [v,r] of [[.044,.012],[.076,.007],[.134,.006],[.171,.006],[.21,.014]]){
      rod('sugar',[x+v*f,1.513,7.288],[x+v*f,4.593,7.288],r,6)
   }
 }
}
function shells(x,base){
  // The pleats are cut into a half-disc. Their ridges run outwards
  // from the small raised oval at the foot.
  let y=base,r=.39
  let p=(s,t)=>{
    let a=PI*s,R=.021+(r-.019)*t
    return [x+R*cos(a),y+R*sin(a),7.251+.026*t+.018*cos(26*a)*min(1,t*4)]
  }
  grid('castwhite',78,4,(s,t)=>{
     let a=PI*s,h=.966*sin(26*a)
     let q=p(s,t)
     return [q,unit([-sin(a)*h,cos(a)*h,1]),q[0]*.17,q[1]*.17]
  },true)
  mould('sugar',x,y,7.296,r-.002,0,.016,26,5)
  for(let i=0;i<17;i++){
    let a=(i+.5)*PI/17
    ellipsoid('pierced',x+.369*cos(a),y+.369*sin(a),7.29,.018,.018,.014,6,3)
  }
  ellipsoid('sugar',x,y,7.279,.12,.089,.037,13,4,0,PI/2)
  box('castwhite',x,y-.011,7.245,.817,.026,.145,'K')
}
function scrollwork(x,base,isTop){
 let y=base-.204
 block('sugar',x-.519,x+.519,base-.433,base+.064,7.114,7.253,'K')
 if(!isTop){
   fitted('vaultmosaics',[502,424],[611,446],[606,508],[491,491],1.132,
       (s,t)=>[x+mix(-.384,.384,s),y+mix(-.175,.175,t),7.26])
   inlay(x,y,7.27,.783,.362,.018,.026,'castwhite')
   for(let f of [-1,1]){
     for(let g of [-1,1]){
       rod('sugar',[x+f*.371,y+.152*g,7.268],[x,y+.064*g,7.268],.008,4)
     }
   }
   for(let j=0;j<4;j++){
     let a=tau*j/4
     let pt=Array.from({length:9},(_,i)=>{
       let d=(i/8-.5)*1.229,f=.038+.086*sin(PI*i/8)
       return [x+f*cos(a+d),y+f*sin(a+d),7.277]
     })
     coil('white',pt,.009,4)
   }
 }
 shells(x,base)
}
function corbel(x,y,high){
 // Broad abacus and a volute between two strips of carved acanthus.
 for(let [y0,y1,w,z] of [[-.443,-.391,.214,7.476],[-.391,-.353,.243,7.495],[-.353,-.312,.208,7.521],[-.312,-.27,.241,7.553],[-.27,-.221,.266,7.593],[-.221,-.128,.213,7.601],[-.128,-.105,.231,7.625],[-.105,-.038,.216,7.631],[-.038,-.015,.269,7.661],[-.015,.036,.254,7.652]]){
    block('sugar',x-w*.5,x+w*.5,y+y0,y+y1,7.248,z,'K')
 }
 fitted('vaultmosaics',[639,363],[670,369],[654,463],[627,457],1.106,
    (s,t)=>[x+.218*(s-.5),y-.353+.307*t,7.53+.104*(1-(1-t)**2)])
 for(let f of [-1,1]){
   rod('castwhite',[x+.095*f,y-.303,7.562],[x+.095*f,y-.096,7.629],.014,6)
   rod('castwhite',[x+.107*f,y-.117,7.621],[x+.122*f,y-.117,7.621],.054,10,.044,true)
 }
 if(!high)patera('sugar',x,y-.204,7.621,.043,6)
}

function arcUnder(x,y,high){
 // Two intersecting barrels over each scallop with short outer webs.
 const R=.392,C=7.949,L=.447,dy=.388
 const shift=(p,s,t)=>[p[0]-x+X(4.5),p[1]-y+5.006,p[2]]
 for(let i=0;i<4;i++){
   const l=i%2?R:L,axis=i%2?L:R,k=i*PI*.5
   let pos=(s,t)=>{
     const a=s*PI,u=cos(a)*axis,v=l*mix(abs(cos(a)),1,t)
     let p=[x+u*cos(k)+v*sin(k),y+dy*sin(a),C-u*sin(k)+v*cos(k)]
     let n=unit([-dy*cos(a)*cos(k),-axis*sin(a),dy*cos(a)*sin(k)])
     return [p,n]
   }
   projected('groupFront',18,4,high?1.28:1.42,pos,shift,true)
 }
 for(let f of [-1,1]){
   let z0=C+f*L,z1=f>0?8.653:7.254
   projected(f>0?'vaultmosaics':'groupFront',20,5,f>0?1.516:1.278,(s,t)=>{
      let a=s*PI
      return [[x+R*cos(a),y+dy*sin(a),mix(z0,z1,t)],[-cos(a),-sin(a),0]]
   },f>0?p=>[p[0]-x+X(7.5),p[1]-y+5.018,p[2]]:shift,f>0)
   for(let g of [-1,1]){
     // Ribs with a thin outline of gold leaf.
     let pts=Array.from({length:10},(_,j)=>{
        let a=PI*j/18
        return [x+g*cos(a)*R,y+dy*sin(a)-.003,C+cos(a)*L*f]
     })
     coil('giltshield',pts,.006,4)
   }
   let z=C+L*f
   for(let a of [-.452,.452]){
     let p=[[x+a,y,C+f*L],[x+a,y, f>0?8.662:7.253]]
     box('duskblue',x+a,y+.225,(p[0][2]+p[1][2])*.5,.12,.451,abs(p[0][2]-p[1][2]),'T')
   }
 }
 // Side webs are shared. A second arch, perpendicular to the façade,
 // runs above the sculpted abacus of each bracket.
 for(let f of [-1,1]){
   projected('groupFront',15,2,1.118,(s,t)=>{
     let a=s*PI
     return [[x+f*(R+.1184*t),y+dy*sin(a),C+L*cos(a)],[0,-sin(a),-cos(a)]]
   },shift,f<0)
 }
 archWall('sugar',x,y,8.623,1.021,.669,.074,.379,.046,.011,22,'LKRTFI')
 projected('cutwork',38,6,1.43,(s,t)=>{
    let d=(s-.5)*1.02
    let B=abs(d)>.379?0:sqrt(max(0,.379**2-d*d))
    return [[x+d,y+mix(.046+B,.654,t),8.669],[0,0,1]]
 },p=>[p[0]-x+X(5.5),p[1]-y+5.017,8.671])
 archBand('pierced',x,y+.046,8.659,.38,.045,.048,0,21,0,1,'K')
 mould('sugar',x,y+.046,8.688,.397,0,.008,21,4)
 mould('sugar',x,y+.046,8.684,.437,0,.008,21,4)
}
function screen(x,y,style,top=false){
 // The ground row has alternating diamond and oblong plates pierced
 // with foliage. There is a central cross in place of the rosette.
 const a=x-.437,b=x+.437,h=top?.691:.637
 box('crema',x,y+h*.5,8.575,.903,h,.127,'F')
 let cuts=[
   [[445,130],[560,103],[543,176],[421,200]],
   [[604,92],[727,70],[723,128],[590,152]],
   [[778,61],[922,37],[927,99],[774,120]],
   [[975,28],[1131,4],[1156,67],[988,93]]
 ][style]
 fitted('cutwork',...cuts,top?1.33:1.366,(s,t)=>[mix(a,b,s),y+h*t,8.642],undefined,10,6)
 inlay(x,y+h*.5,8.641,.848,h-.02,.03,.021,'pierced')
 if(style%2){
   let q=[[x-.398,y+h*.5,8.657],[x,y+h-.031,8.657],[x+.398,y+h*.5,8.657],[x,y+.031,8.657],[x-.398,y+h*.5,8.657]]
   coil('castwhite',q,.016,6)
   rod('sugar',[x,y+h/2,8.645],[x,y+h/2,8.67],.094,18,.087,true)
   if(style===1)cruciform('grout',x,y+h/2-.067,8.677,.112,.088,.015,true)
   else patera('pierced',x,y+h/2,8.676,.084,10)
 }else{
   inlay(x,y+h*.5,8.657,.473,.272,.022,.019,'castwhite')
 }
}
function beam(x,y){
 for(let [dl,dh,l,z] of [[-.065,.006,.287,8.704],[.005,.033,.273,8.714],[.034,.062,.282,8.693]]){
    block('pierced',x-l*.5,x+l*.5,y+dl,y+dh,8.352,z,'K')
 }
 // Circular openwork on the lower face of each block
 fitted('groupFront',[177,50],[209,47],[213,72],[183,76],1.29,
    (s,t)=>[x+.269*(s-.5),y-.068,8.373+.314*t],[0,-1,0])
 for(let v of [-.05,.047,.073]){
    box('castwhite',x,y+v,8.653,.276,.024,.079,'K')
 }
}
function balusterFront(x,y,h){
 box('castwhite',x,y+h*.5,8.579,.149,h,.219)
 fitted('cutwork',[741,64],[757,62],[750,122],[733,124],1.244,
    (s,t)=>[x+.097*(s-.5),y+.056+t*(h-.103),8.699])
 for(let f of [-1,1])box('castwhite',x+f*.056,y+h*.5,8.7,.02,h-.038,.029,'K')
 box('sugar',x,y+.079,8.589,.197,.052,.259)
 box('castwhite',x,y+h,8.581,.162,.046,.244)
 box('sugar',x,y+h+.031,8.581,.13,.025,.211)
}
function openings(y){
  const icons=[
   [[177,285],[210,282],[205,328],[166,330]],
   [[231,282],[264,282],[258,327],[218,328]],
   [[282,281],[319,280],[315,326],[274,327]],
   [[338,279],[376,277],[374,324],[331,326]],
   [[392,277],[433,276],[434,324],[389,325]],
   [[452,276],[490,275],[491,320],[449,323]],
   [[508,275],[550,273],[551,320],[506,321]],
   [[568,273],[610,271],[611,317],[566,318]],
   [[630,271],[674,270],[676,316],[629,317]]
  ]
  const a=X(2)+.168,span=(5*1.0207-.336)/9
  for(let j=0;j<=9;j++){
    let x=a+span*j
    if(j<9){
      x+=span*.5
      fitted('saintsBalcony',...icons[j],1.16,(s,t)=>[x-.227+.454*s,y-.022+.512*t,8.527])
      archWall('sugar',x,y,8.581,span,.803,.153,.224,.49,0,14,'LRTB')
      mould('castwhite',x,y+.49,8.681,.229,0,.011,16,5)
      // Carved fans partially fill the upper part of each arch.
      grid('pierced',28,3,(s,t)=>{
        let r=.217,a=PI*s
        let d=t*r
        return [[x+d*cos(a),y+.49+d*sin(a),8.587+.013*t*cos(26*a)],unit([-sin(a)*sin(26*a),cos(a)*sin(26*a),1]),d*cos(a),d*sin(a)]
      },true)
      box('sugar',x,y+.494,8.581,.462,.027,.157)
    }
    x=a+span*j
    column(x,y,8.609,.04,.511,'steelstone','castwhite',0,8)
  }
}
function band(y,high){
 let a=left-.022,b=right
 block('ivory',a,b,y+.437,y+.739,7.14,8.545,'BK')
 block('sugar',a,b,y+.532,y+.801,8.48,8.612,'B')
 for(let [low,h,z] of [[.629,.057,8.671],[.68,.034,8.719],[.712,.078,8.689],[.788,.021,8.709],[.808,.116,8.654],[.921,.059,8.687]]){
    block('castwhite',a,b,y+low,y+low+h,8.54,z,'K')
 }
 for(let i=0;i<=9;i++){
   let x=X(i)
   beam(x,y)
   corbel(x,y,high)
   if(!high||i<=2||i>=7){
     balusterFront(x,y+.844,high?.847:.794)
     for(let [h,l,z] of [[.628,.234,8.696],[.724,.297,8.735],[.818,.21,8.719]]){
       block('castwhite',x-l*.5,x+l*.5,y+h,y+h+.096,8.612,z,'K')
     }
   }
   if(i===9)continue
   x=X(i+.5)
   scrollwork(x,y,high)
   arcUnder(x,y,high)
   if(!high||i<2||i>=7)screen(x,y+.968,[3,0,3,2,1,2,3,0,3][i],high)
 }
 if(high){
   openings(y+.899)
   block('pierced',X(2),X(7),y+1.69,y+1.735,8.48,8.689)
 }
 for(let f of [-1,1]){
    let x=f<0?16.14:25.603
    block('aspen',x-.085,x+.085,y+.131,y+.827,7.225,8.565)
    block('ivory',x-.075,x+.075,y+.828,y+1.616,7.248,8.569)
 }
}
function upperBack(){
 // Crimson panels behind the stone lattice. Gold devices on the end bays.
 for(let j=0;j<9;j++){
   let x=X(j+.5)
   if(j<2||j>6||j===4){
     let w=j===4?4.634:.689,h=1.813
     box('velvetsouth',x,6.87,7.232,w,h,.104,'K')
     inlay(x,6.87,7.286,w,h,.041,.091,'karat')
     inlay(x,6.87,7.293,w+.098,h+.098,.066,.121,'sugar')
     inlay(x,6.87,7.274,w+.18,h+.18,.034,.125,'castwhite')
     if(j!==4){
       fitted('saintsBalcony',[745,476],[802,475],[802,538],[747,540],1.287,
         (s,t)=>[x+mix(-.23,.23,s),7.147+.522*t,7.294])
     }
   }
   if(j===0||j===8) column(X(j===8?9:0),5.814,7.387,.097,2.259,'steelstone','sugar',1,12)
   if(j===0||j===1||j===6||j===7){
      let u=X(j+1)
      column(u,5.814,7.387,.097,2.259,'steelstone','sugar',1,12)
   }
 }
 for(let i of [0,2,4,6,7,9]){
    let x=X(i)
    box('walnut',x,9.54,7.363,.136,1.047,.123)
 }
 box('walnut',mid,9.839,7.314,9.451,.081,.105)
}
export function entranceWall(){
  block('inner',left,right,-.019,10.018,6.963,7.161,'KB')
  dado()
  framePassion()
  band(5.019,false)
  upperBack()
  band(8.083,true)
  tag('furnish',lampsOnScreen)
  canopy()
  for(let x of [17.533,20.891,24.331])lamp(x,3.64,9.429,2.614,1.318,[1,.899,.741])
  for(let x of [17.626,20.92,24.225]){
    lamp(x,6.992,8.133,.924,.727,[1,.929,.88])
    lamp(x,4.592,8.136,.876,.708,[1,.9,.85])
  }
}


function canopy(){
 // Two guard screens stand behind the balcony, closer to the axis of
 // the choir. Sparse tie points put the front cornice near Z=7.49.
 for(let f of [-1,1]){
   for(let j=0;j<3;j++){
     let x=20.934+f*(2.006+j*1.025)
     group(x,.034,-1.266,0,()=>screen(0,10.055,j===1?2:3,true))
     box('castwhite',x,10.641,7.314,1.067,.049,.212)
     box('sugar',x,10.214,7.287,1.072,.218,.32)
     box('sugar',x+.484*f,10.453,7.345,.124,.484,.179)
   }
 }
 for(let z of [6.639,7.376]){
   for(let [x,r] of [[19.421,.113],[20.405,.092],[21.465,.091],[22.432,.113]]){
      if(r>.11){
        box('pierced',x,10.806,z,.155,1.203,.156)
        inlay(x,10.875,z+.082,.106,.836,.012,.017)
        profile('castwhite',x,11.287,z,[[0,.088],[.054,.127],[.108,.143],[.16,.137]],9)
      }else column(x,10.233,z,r,1.24,'steelstone','white',1,14)
      box('sugar',x,11.471,z,.232,.069,.252)
   }
 }
 let x=20.934
 barrel('castwhite',x,11.514,7.02,.414,.94,23,.425)
 archBand('sugar',x,11.514,7.02,.414,.144,.942,0,24)
 for(let z of [7.49,6.533]){
   mould('castwhite',x,11.514,z,.434,0,.019,27,6)
   mould('castwhite',x,11.514,z,.561,0,.023,27,6)
   for(let i=0;i<22;i++){
      let a=PI*(i+.5)/22
      ellipsoid('castwhite',x+.537*cos(a),11.514+.537*sin(a),z,.042,.053,.048,7,3)
   }
 }
 for(let f of [-1,1]){
   let x0=x+.992*f
   box('sugar',x0,11.552,7.016,1.189,.133,.933)
   box('pierced',x0,11.656,7.001,1.244,.074,.998)
   box('castwhite',x0,11.495,7.013,1.205,.046,.968)
   for(let k=0;k<14;k++){
     let u=x0-.523+k*.079
     rod('sugar',[u,11.579,7.48],[u,11.579,7.522],.029,7,.018,true)
   }
   cruciform('pierced',x+.981*f,11.703,7.372,.252,.138,.028,true)
 }
 box('aspen',x,12.095,7.395,.113,.111,.092)
 cruciform('pierced',x,12.124,7.398,.492,.247,.041,true)
}

