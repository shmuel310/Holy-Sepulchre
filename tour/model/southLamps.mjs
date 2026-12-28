import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {X} from './southFrame.mjs'
function chain(a,b,s){
 let n=s==1?19:9
 let p=(j,k)=>{
   let f=j/n,q=interp(a,b,f)
   return [q[0]+.005*s*cos(j*1.719+k*PI),q[1],q[2]+.0043*s*sin(j*1.719+k*PI)]
 }
 if(s==1){
   for(let k=0;k<2;k++)coil('cable',Array.from({length:n+1},(_,i)=>p(i,k)),.004,4)
 }else rod('cable',a,b,.0035,5)
}
function pendant(i,x,Z,small){
 const s=small?.443:1,t=small?5.076:4.221
 const metal=i%3===2?'karat':'whitegold'
 group(x,t,Z,(i*.74)%PI,()=>{
   const atY=p=>[p[0]*s,p[1]*s,p[2]]
   let n=small?11:19
   profile(metal,0,0,0,[
    [-.866,.016],[-.842,.042],[-.799,.053],[-.777,.05],[-.751,.038],[-.744,.031],[-.72,.032],
    [-.711,.049],[-.697,.046],[-.684,.048],[-.678,.065],[-.658,.064],
    [-.629,.091],[-.594,.083],[-.573,.094],[-.557,.119],[-.545,.103],
    [-.514,.137],[-.489,.142],[-.47,.151],[-.449,.162],[-.434,.162],[-.413,.184],
    [-.372,.195],[-.358,.194],[-.341,.182,'bronze'],[-.319,.178],[-.307,.192],
    [-.291,.185],[-.28,.151],[-.265,.118],[-.242,.083],[-.223,.078],[-.21,.113],
    [-.203,.116],[-.188,.111],[-.179,.085]
   ].map(atY),n)
   for(let [y,r] of [[-.632,.094],[-.59,.096],[-.55,.121],[-.458,.167],[-.369,.196],[-.316,.192]]){
     cyl(i%2?'karat':'giltshield',0,y*s,0,r*s,.012*s,n,'')
   }
   if(!small){
     ring(0,-.34,0,.182,12,(_,a)=>{
        ellipsoid('night',0,.006,0,.025,.012,.008,6,3)
        ellipsoid(metal,0,-.02,.002,.013,.014,.008,6,3)
     })
     ring(0,-.797,0,.048,9,()=>{
       ellipsoid(metal,0,-.003,.002,.008,.029,.006,6,4)
     })
     rod('oxidised',[0,-.846,0],[0,-.911,0],.006,5)
     cruciform(metal,0,-.996,0,.104,.082,.015,true)
   }
   profile('winecup',0,0,0,[[-.187,.044],[-.177,.087],[-.161,.102],[-.143,.101],
     [-.117,.09],[-.076,.083],[-.047,.089],[-.018,.101],[0,.098],[.009,.091],[.004,.076],[-.042,.074]].map(atY),n)
   disk('night',0,-.041*s,0,.078*s,n)
   cyl(metal,0,-.164*s,0,.103*s,.009*s,n,'')
   let cap=small?.294:.715
   ring(0,0,0,.193*s,3,()=>{
      ellipsoid(metal,0,-.313*s,0,.027*s,.054*s,.023*s,8,5)
      rod(metal,[0,-.316*s,-.037*s],[0,-.253*s,.021*s],.017*s,6)
      chain([0,-.242*s,.019*s],[0,cap,-.193*s],s)
   })
   rod('giltshield',[0,cap-.026,0],[0,cap,0],.012*s,8,.038*s)
   rod('karat',[0,cap,0],[0,(small?.323:.753),0],.037*s,9,.031*s)
   ellipsoid('karat',0,cap-.025,0,.026*s,.043*s,.026*s,9,4)
 })
}
export function lampsOnScreen(){
 for(let i=0;i<10;i++){
   let x=X(i)-.017+[-.008,.011,-.008,0,.011,-.004,.003,0,.014,-.009][i]
   pendant(i,x,8.537,false)
   if(i<9)pendant(i,X(i+.5),8.483,true)
 }
 // A thin electrical lead is draped between cup hooks.
 for(let j=0;j<9;j++){
   let pts=Array.from({length:13},(_,i)=>{
      let k=i/12
      return [X(j+k)-.016,4.913+.291*sin(k*PI)-.054*sin(2*k*PI),8.562]
   })
   coil('cable',pts,.004,4)
 }
}
