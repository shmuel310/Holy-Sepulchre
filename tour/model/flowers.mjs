// One observed arrangement on the bench, after the restoration.
// Orange roses, cream flowers and sprays in the central vase are based
// on the June 2026 photographs. Individual stems are illustrative.
import {PI,tau,sin,cos,abs,sqrt,atan2,hypot,mix,clamp,min,max,pow,keepGrid,withSeed,
 group,tint,grid,box,rod,disk,ellipsoid,ring,plus,minus,interp,mul,unit,crossP,rand,pick} from './geom.mjs'
import {sheet,bead,section,ease,cat,course} from './shrineKit.mjs'
import {imageRail,sideLip} from './tombSection.mjs'
import {wire,turn,taper} from './tapers.mjs'
const silver='damascene',amber='brassLamp',metal='whitegold',gil='bezel',shadow='vigilOxide'
const leaf='bouquetLeaf',stem='flowerStem',white='marguerite',pollen='goldBud'
const up=[0,1,0],front=[0,0,1]
function at(p,N){
 let h=unit(crossP(N,abs(N[2])>.953?up:front))
 let a=unit(crossP(N,h))
 return (x,y,z)=>plus(plus(p,mul(h,x)),plus(mul(a,y),mul(N,z)))
}
function plant(p,dir,len,width){
 // Rolled edge, short midrib, slight backwards curl.
 let v=unit(dir),normal=unit(plus(v,[rand(-.6,.6),.26,.57]))
 let A=unit(crossP(normal,v)),D=unit(crossP(v,A)),bow=rand(-.18,.185)
 const pt=(s,t)=>{
    let q=s*2-1,b=sin(PI*t),mid=abs(q)
    let u=(q*pow(b,.812)*.51+bow*t*t)*width
    let k=(.777*b-.228*mid*b*2.4-.482*t*t)*width
    return plus(p,plus(mul(v,len*t),plus(mul(A,u),mul(D,k))))
 }
 tint(rand(.833,1.446),()=>{
   keepGrid(2,2,()=>sheet(leaf,4,6,pt))
   bead(stem,t=>pt(.5,t),t=>.00011+.00049*(1-t),6,4)
 })
}
export function stalk(origin,end,r,count){
 let p=interp(origin,end,.49),b=rand(-.019,.021),k=rand(-.022,.019)
 p=plus(p,[b,.009,k])
 const pos=t=>cat([origin,p,end],t)
 keepGrid(3,3,()=>bead(stem,pos,t=>r*(1-.493*t),7,5))
 for(let j=0;j<count;j++){
    const t=(j+1.23)/(count+1.65),a=2.398*j+71.3*b
    plant(pos(t),[sin(a),rand(-.5,.945),cos(a)],rand(.031,.069),rand(.012,.023))
 }
 return pos
}
export function daisy(point,N,r){
 const space=at(point,N)
 const v=rand(0,PI)
 for(let j=0;j<15;j++){
    let a=j*2.3991+v,d=(j<10?1.013:.767)*r*rand(.91,1.095)
    let tilt=rand(.12,.47)+(j>9?.14:0)
    const petal=(s,t)=>{
       let u=s*2-1
       let y=d*(t*.844+.109+(.07-.075*u*u)*t*t),x=d*u*(.041+.111*sin(t*2.34))
       let z=d*(tilt*t+.143*u*u*sin(t*PI)+.081*sin(t*4.32))
       return space(cos(a)*x+sin(a)*y,cos(a)*y-sin(a)*x,z)
    }
    tint(rand(.873,1.134),()=>{
       if(j<10)keepGrid(2,2,()=>sheet(white,4,5,petal))
       else sheet(white,4,5,petal)
    })
 }
 keepGrid(6,3,()=>ellipsoid(pollen,...space(0,0,r*.153),r*.29,r*.264,r*.265,11,6))
 for(let j=0;j<12;j++){
   let a=j*tau/12
   ellipsoid('butter',...space(.236*r*sin(a),.236*r*cos(a),r*.312),r*.072,r*.066,r*.081,5,3)
 }
}
export function rose(point,N,r,m){
 const space=at(point,N)
 let angle=rand(0,tau)
 for(let j=0;j<16;j++){
    let u=1-j/17,a=angle+j*2.381,spread=1.39-.493*u
    const t0=rand(.822,1.178)
    const petal=(s,t)=>{
       let k=(2*s-1),g=sin(t*PI)
       let b=a+(k*.887-.21+.363*t)*spread
       let L=u*(.326+.407*t+.089*t0*t+.178*g+.097*(1-k*k))+.105
       let z=.911*(1-.287*u)*t-.492+.446*(1-u)
       L+=.173*ease(.692,1,t)*(.686+.32*u)+.044*sin(b*4.5)*t
       z+=.113*g-.094*k*k*t+.068*cos(k*4+a*3.335)*t*t
       return space(r*L*sin(b),r*L*cos(b),r*z)
    }
    tint(.862+.237*(j%2)+rand(-.071,.119),()=>{
      if(j<6)keepGrid(3,2,()=>sheet(m,8,6,petal,true))
      else sheet(m,7,5,petal,true)
    })
 }
 keepGrid(5,3,()=>ellipsoid(m,...space(0,0,.092*r),r*.53,r*.502,r*.55,11,7))
 ellipsoid(stem,...space(0,0,-.459*r),r*.429,r*.428,r*.314,9,5)
}
function spray(origin,p,r,m){
 let n=unit(minus(p,origin))
 let pos=stalk(origin,p,.00149,2)
 let a=rand(0,tau)
 for(let i=0;i<7;i++){
    let k=a+i*2.4,T=(i+.6)/7
    let tip=plus(p,[r*sin(k)*T,r*rand(-.46,.62),r*cos(k)*T])
    let q=pos(.85-.116*T)
    rod(stem,q,tip,.00056,4,.00034)
    let rad=rand(.00254,.00437)
    tint(rand(.814,1.297),()=>{
      if(i%3===0)keepGrid(3,2,()=>ellipsoid(m,...tip,rad,rad,rad*.942,6,4))
      else ellipsoid(m,...tip,rad,rad,rad*.942,6,4)
      for(let j of [-1,1]){
         let a1=plus(tip,[j*rad,.73*rad,.23*rad])
         ellipsoid(m,...a1,.673*rad,.901*rad,.665*rad,5,3)
      }
    })
 }
}
export function vase(){
 // Chased belly with eight raised panels, foot, scalloped rolled lip.
 turn(silver,[[0,49],[2,56],[5,57],[8,55],[9,49],[12,51],[14,49],[14,43],[21,38],[27,25],[31,20],
  [37,16],[43,14],[53,14],[58,19],[62,17],[66,14],[72,17],[79,23],[89,29],[116,44],[139,53],
  [162,58],[184,59],[197,56],[204,50],[207,46],[209,47],[214,42],[218,37],[223,34],[232,31],
  [247,33],[251,39],[253,46],[257,48],[260,46],[261,42],[257,37],[253,31],[224,27]],84,8,3.063,2.05)
 for(let [y,d,g] of [[5,55,2],[11,50,2],[19,39,1.2],[38,16,1.4],[61,18,2.4],
   [77,21,1.25],[206,47,2.7],[211,43,1.71],[252,43,2.3],[258,47,1.5]]){
   wire(y===206||y===11?'reliefBorder':silver,d*.001,y*.001,g*.001,34)
 }
 ring(0,0,0,0,8,(j,a)=>{
    const q=[[.018,.072],[.037,.098],[.053,.135],[.062,.171],[.059,.197],[.05,.209]]
    bead(silver,t=>{
       let [r,y]=cat(q,t),v=-.266*t
       return [r*sin(v),y,r*cos(v)]
    },t=>.0017+.00178*sin(t*PI),22,6)
    ellipsoid(silver,0,.257,.047,.0071,.0047,.0047,8,5)
 })
 disk('night',0,.232,0,.029,18)
}
function bow(){
 const knot=[-.012,.26,.041]
 ellipsoid('votiveWax',...knot,.01,.0081,.0071,10,7)
 for(let f of [1,-1]){
   const q=(s,t)=>{
      let a=t*tau
      return plus(knot,[f*(.031*sin(a*.49)+.0086*(s-.5))-.021*t,.022*(1-cos(a))+.022*sin(a)+.004*cos(4*s),
        .0081*sin(a)+.0047*sin(s*PI)+.009*(2*s-1)])
   }
   sheet('ivoryBand',7,21,q)
   sheet('ivoryBand',6,8,(s,t)=>plus(knot,[f*.043*t+.018*(s-.5),-.029*t-.006*sin(2*s*PI)*t,.006*sin(PI*t)+.007*t]))
 }
}
function sheaf(){
 group(.006,imageRail+.001,-.675,0,()=>{
   vase()
   const origin=()=>[rand(-.011,.011),.234,rand(-.008,.009)]
   // Trim offsets to keep the stems inside the turned neck.
   const root=()=>[rand(-.009,.009),.254,rand(-.008,.009)]
   const stemTo=(p,n)=>stalk(origin(),p,.00216,n)
   for(let j=0;j<34;j++){
     let k=j*2.39926,a=sin(k),b=cos(k),r=rand(.069,.116)
     let p=[r*a-.007,rand(.35,.573)-.021*b,(r-.021)*b+.009]
     let q=stemTo(p,4)
     plant(q(.793),[.476*a,1,.535*b],rand(.036,.067),.019)
     if(j%2===0)plant(q(.563),[a,.473,b],rand(.043,.067),.028)
   }
   for(let j=0;j<18;j++){
     let r=.094*sqrt((j+.853)/18),a=j*2.3984
     let p=[.009+r*sin(a),.678-r*.553+rand(-.017,.018),r*cos(a)*.679-.011]
     let t=stemTo(p,j%2+2)
     let d=unit([sin(a)*.566,rand(.19,.974),.573+.552*cos(a)])
     daisy(p,d,rand(.0194,.027))
     if(j%4===1)plant(t(.861),[cos(a),.782,sin(a)],.037,.0091)
   }
   const roses=[[-.093,.406,.064],[-.086,.487,.034],[-.051,.536,.054],
     [-.036,.594,.037],[.02,.526,.086],[.08,.54,.024],[.041,.43,.091],
     [.077,.474,-.006],[.093,.583,-.033]]
   for(let p of roses){
      let t=stemTo(p,3)
      let d=unit([p[0]*8,rand(.192,.844),rand(.44,1)])
      rose(p,d,rand(.018,.0254),'orangeRose')
      for(let f of [-1,1])plant(t(.836),[f,.92,.61],.047,.024)
   }
   for(let j=0;j<27;j++){
     let a=2.399*j,b=cos(a),w=rand(.068,.114)
     let p=[sin(a)*w,rand(.36,.576),.823*w*b+.012]
     spray(root(),p,.024,p[0]>.031&&p[1]>.47?'sprayPink':'sprayIvory')
   }
   bow()
 })
}
// The west side now has two low dishes with candle bundles and one
// taller taper at the corner. The more obscured east end follows the
// general placement visible in the earlier approach looking east.
function cornerLight(f,tall){
 for(let x of [-.031,.031])for(let z of [-.026,.026]){
   ellipsoid(amber,x,.006,z,.011,.006,.008,8,6)
 }
 course(metal,[[.008,.043,.034,.008],[.014,.043,.034,.009],[.019,.038,.029,.008],
    [.028,.033,.028,.007],[.079,.028,.025,.007],[.084,.034,.031,.008],[.09,.034,.031,.009],
    [.096,.023,.018,.011],[.104,.014,.014,.011]],{cap:'BT',cut:false})
 for(let k of [-1,1]){
   group(0,.05,k*.03,k===1?0:PI,()=>{
     bead(amber,t=>[.014*sin(t*tau),.02*cos(t*tau),-.0025*cos(t*tau)],.0018,17,5)
     rod(gil,[0,-.016,0],[0,.016,0],.0019,6)
     rod(gil,[-.009,.004,0],[.009,.004,0],.0018,6)
   })
 }
 const h=tall?438:352
 turn(amber,[[98,12],[104,15],[111,11],[122,9],[127,14],[133,17],[142,18],[152,12],
    [157,17],[161,18],[164,15],[171,11],[h-53,9],[h-46,13],[h-41,10],[h-37,10],[h-33,16],
    [h-30,21],[h-26,24],[h-23,19],[h-18,19],[h-14,29],[h-13,46],[h-11,55],[h-4,65],
    [h,67],[h-1,61],[h-7,51],[h-11,32],[h-8,21],[h-4,17],[h-2,0]],31,6,.741)
 for(let [d,y] of [[16,129],[17,153],[17,161],[24,h-26],[66,h]]){
    wire(metal,d*.001,y*.001,.00193)
 }
 group(0,h*.001-.005,0,0,()=>{
   turn(metal,[[0,18],[6,19],[32,17],[35,16],[35,14]],17,9,.433)
   if(tall){
      taper(.212,.0141,1,'sandwax',.0045*f)
   }else{
     let n=f===-1?4:3
     ring(0,.018,0,.0093,n,i=>{
       taper(.098+.013*i,.00623,i===1?1:i===0?2:0,'waxen',.008)
     })
     ellipsoid('votiveWax',-.024,.006,.009,.017,.009,.019,10,6)
   }
 })
}
function sidePosy(f){
 turn(f<0?amber:silver,[[0,32],[2,33],[8,27],[15,19],[24,23],[41,31],[57,35],[76,33],
   [119,25],[174,21],[207,24],[222,31],[225,36],[228,34],[221,29],[211,22]],36,6,1.21,.741)
 disk(shadow,0,.209,0,.022,17)
 wire(silver,.034,.227,.00183)
 let start=[0,.223,0]
 for(let j=0;j<16;j++){
    let a=j*2.398,b=rand(.04,.074)
    const p=[sin(a)*b,.34+rand(-.047,.037),cos(a)*b]
    let t=stalk(start,p,.00176,2)
    plant(t(.281),[sin(a),rand(.1,.5),cos(a)],.086,.033)
    if(j<7){
      p[1]+=.003
      rose(p,unit([sin(a),.81,cos(a)]),rand(.018,.025),f<0?'chamberRose':'marguerite')
    }else spray(start,p,.033,f<0?'sprayIvory':'butter')
 }
}
function sideSet(f){
 const x=f*.882
 group(x,sideLip,-.402,f<0?1.565:-1.565,()=>sidePosy(f))
 group(x,sideLip,-.557,-1.15*f,()=>cornerLight(f,false))
 group(x,sideLip,-.254,-1.28*f,()=>cornerLight(f,false))
 if(f<0)group(x+.016,sideLip,-.081,1.176,()=>cornerLight(f,true))
 else{
   group(x-.005,sideLip,-.091,-1.176,()=>{
      turn(silver,[[0,38],[3,39],[12,36],[18,27],[36,24],[71,21],[86,26],[116,48],[145,54],[168,47],[204,33],[226,26],[238,37],[244,42],[248,36],[242,31],[219,20]],26,7,2.731)
      disk(shadow,0,.221,0,.02,18)
      for(let i=0;i<9;i++){
          let p=[.057*sin(2.4*i),.368+rand(-.009,.089),.054*cos(2.4*i)]
          stalk([0,.238,0],p,.00162,2)
          daisy(p,unit([sin(2.4*i),.826,cos(2.4*i)]),.0214)
      }
   })
 }
}
export function benchFlowers(){
 withSeed(643527,sheaf)
 withSeed(830194,()=>{
   for(let f of [-1,1])sideSet(f)
 })
}
