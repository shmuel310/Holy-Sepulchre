import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {leafScroll} from './ornament.mjs'
// The tapering Greek chandelier seen against the Royal Doors.
// The paired oblique views 44 and 46 resolve the inner and outer chains.
// Coordinates in the registered frame. The terminal cross is at 7.47 m.
const aged='antique',light='gilt',crown='crownGold'
function wire(m,n,r,fn){
 // Continuous round rod, with a reduced section for small filigree.
 grid(m,n,4,(s,t)=>{
   let a=fn(s)
   let v=unit(minus(fn(s+.001),fn(s-.001)))
   let side=unit(crossP(v,[0,0,1])),out=unit(crossP(side,v))
   let normal=plus(mul(side,cos(t*tau)),mul(out,sin(t*tau)))
   return [plus(a,mul(normal,r)),normal,s*.261,r*t*tau]
 },true)
}
function loop(x,y,z,r,width,m=light,n=12){
 wire(m,n,width,t=>[x+r*sin(t*tau),y+r*cos(t*tau),z])
}
function spiral(x,y,z,phase,sign,q){
 wire(crown,9,.006,t=>{
  let a=(t-.412)*tau*sign+phase
  let d=q*(1-t*.76)
  return [x+d*sin(a),y+d*cos(a),z]
 })
}
function taper(x,y,z,lit=false,big=false){
 let sz=big?.032:.021
 rod(crown,[x,y-.052,z],[x,y,z],sz*.59,5,sz*1.324)
 ellipsoid(lit?'coronaLamp':'opaline',x,y+sz*1.207,z,sz,sz*1.902,sz,5,4)
 if(lit)halo(x,y+.04,z,sz*6.34,[1,.714,.346],.218)
}
function crownPanel(i){
 // Pierced scrollwork either side of a circular rosette.
 for(let k of [0,.221]){
   rod(crown,[-.26,k,0],[.26,k,0],.021,6)
   rod(light,[-.26,k+.014,.013],[.26,k+.014,.013],.006,5)
 }
 rod(aged,[.244,-.04,-.002],[.244,.363,-.002],.026,7,.02)
 ellipsoid(light,.244,.103,.007,.046,.098,.032,7,5)
 loop(0,.138,.006,.112,.014,light,17)
 loop(0,.138,.011,.091,.006,crown)
 ellipsoid(aged,0,.139,-.016,.107,.103,.019,12,5)
 ellipsoid(crown,0,.119,.004,.019,.048,.017,7,5)
 for(let s of [-1,1]){
   spiral(s*.157,.133,.004,.734*s,s,.057)
   spiral(s*.161,.069,.001,1.321*s,-s,.053)
   spiral(s*.12,.221,.009,0,s,.042)
   for(let j=0;j<3;j++){
    leafScroll(j===0?'gilt':'brass',0,.117,.012,.077-j*.006,.027,s*(.549+.599*j),-.11)
   }
   leafScroll(crown,.195*s,.15,.013,.083,.028,-s*.592,.17)
   wire(light,10,.008,t=>[s*(.004+.178*t),.24+.051*cos(PI*.849*t),.001])
 }
 for(let j=-1;j<=1;j++)taper(j*.167,.34-.056*abs(j),0,j===0&&i%2===1)
 // Transverse restrained chain. An ornamental arm projects beyond the belt.
 rod(aged,[.245,.006,-.016],[.281,.179,.16],.018,6)
 ellipsoid('brass',.273,.174,.153,.048,.042,.048,6,3)
 taper(.28,.226,.155,false,true)
 ellipsoid('gold',.241,-.051,.005,.023,.056,.021,6,4)
}
function wings(){
 // A pair of wings in relief under each section of the circular belt.
 const p=(s,t)=>{
   let b=t*.414
   return [s*.166*(.46+.54*t),4.014+b, .398+t*.486+.046*sin(t*PI)]
 }
 for(let f of [-1,1]){
    for(let i=0;i<4;i++){
     let a=(.279+.131*i)*f,b=(.31+.215*i)*f
     let h=.623+.089*i
     grid(i%2?'gilt':crown,2,3,(s,t)=>{
       let u=2*s-1,v=.035+.961*t
       let q=p(mix(a,b,v)+sin(v*PI)*.182*u,1-h*(1-v)),d=sin(PI*v)
       q[2]+=.026*d*(1-abs(u))
       q[1]-=.011*d
       return [q,unit([u*.664,-.741,.617]),s*.071,t*.222]
     })
    }
    let a=p(f*.852,1),b=p(f*.204,0)
    rod(aged,a,b,.011,5,.019)
    let c=p(f*.241,.798)
    rod('brass',[0,4.13,.549],c,.046,6,.017)
    sphere('gilt',...c,.026,6,4)
    for(let j=0;j<2;j++)rod('brass',p(f*(.135+j*.13),.273),p(f*(.249+j*.14),.114),.016,5,.005)
 }
 rod(crown,[0,4.086,.49],[0,4.311,.764],.025,7,.064)
 rod(aged,[0,3.696,.216],[0,4.508,.962],.023,6,.017)
 let Q=p(0,1)
 sphere('gilt',...Q,.037,6,4)
}
function bowl(){
 // Meridional ribs form the lower basket. The interior remains open.
 for(let [h,r,t] of [[3.857,.394,.036],[4.024,.479,.024],[4.452,.933,.029],[4.479,.927,.009]]){
   tube('brass',0,h,0,r,r+.017,t,24)
   disk('crownGold',0,h+t,0,r+.017,24,true,r-.02)
 }
 ring(0,0,0,0,12,wings,PI/12)
 for(let i=0;i<16;i++){
   group(0,0,0,i*PI/8,()=>{
     wire('brass',12,.013,t=>{
       let u=sin(1.21*t),v=sin(t*PI)
       return [sin(t*PI)*.104,3.672+.805*u,.138+.827*u+.092*v]
     })
     leafScroll('gilt',0,3.514,.104,.243,.103,.051,.29)
   })
 }
 profile(crown,0,0,0,[[3.139,.003],[3.225,.037],[3.237,.028],[3.262,.039],[3.302,.062],[3.34,.044],[3.361,.018],[3.434,.028],[3.465,.068],[3.58,.131],[3.608,.143],[3.636,.211],[3.677,.206],[3.788,.314],[3.83,.36]],16)
 rod(aged,[0,3.75,0],[0,6.849,0],.048,9,.038)
 for(let h of [4.274,4.786,5.144,5.818,6.421]){
   profile(crown,0,h,0,[[0,.048],[.046,.101],[.099,.085],[.148,.059]],9)
 }
}
function tiers(){
 // Seven diminishing rings of electric lights. Each cup is free of
 // the tier above it. Chains fasten to a common yoke.
 let rings=[[4.918,.89,29],[5.167,.801,27],[5.418,.717,25],[5.689,.626,21],[5.924,.535,18],[6.15,.44,16],[6.361,.345,11]]
 for(let [j,[y,r,n]] of rings.entries()){
    tube(aged,0,y,0,r,r-.003,.064,n*2)
    disk('brass',0,y+.067,0,r+.008,n*2,true,r-.042)
    disk('gilt',0,y-.005,0,r+.009,n*2,false,r-.037)
    ring(0,y,0,r,n,i=>{
      const lit=(i+j)%5===0
      rod('antique',[0,.021,-.016],[0,.047,.077],.01,4,.016)
      ellipsoid('brass',0,.066,.069,.053,.028,.044,5,3)
      taper(0,.112,.072,lit)
      if(j%2===0&&i%2===0)loop(0,-.038,.009,.042,.007,crown,8)
    },.221*j)
 }
 ring(0,0,0,0,12,(i)=>{
   let a=[0,4.471,.948],b=[0,6.941,.212]
   rod(aged,a,b,.009,6)
   for(let j=0;j<13;j++){
    const c=interp(a,b,(j+.31)/13)
    ellipsoid(crown,...c,.022,.039,.024,5,3)
   }
   if(i%3===0){
     // Four suspension chains vanish into the high eastern vault.
     let high=[0,20.322,.054],foot=[0,4.514,.963]
     rod('iron',foot,high,.013,6)
     for(let j=0;j<47;j++){
       let c=interp(foot,high,j/90)
       ellipsoid('antique',...c,.019,.036,.023,5,3)
     }
   }
 })
 profile('brass',0,0,0,[[6.524,.034],[6.621,.087],[6.665,.144],[6.753,.206],[6.884,.258],[6.917,.193],[6.94,.033]],24)
 ring(0,6.833,0,.217,10,(i)=>{
   wire('gilt',8,.008,t=>[0,.068*sin(PI*t),.121*t])
   rod('antique',[0,-.127,.121],[0,0,.121],.051,7,.019)
   sphere('brass',0,-.148,.121,.016,6,4)
 })
 cruciform('gilt',0,6.895,0,.559,.367,.042,true)
}
export function corona(){
 group(.034,0,6.061,.247,()=>tint(.848,()=>{
   bowl()
   ring(0,4.468,0,.924,12,crownPanel)
   tiers()
   lamp(0,5.051,0,4.355,1.199,[1,.794,.463])
   lamp(0,3.932,.388,2.411,.765,[1,.835,.57])
   lamp(0,3.888,-.421,1.946,.619,[1,.729,.463])
   lamp(0,6.864,.296,1.889,.878,[1,.782,.538])
 }))
}
