import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {votive} from './fixtures.mjs'
import {rect} from './watchWall.mjs'
import {screenRail} from './watchBridge.mjs'

// Entrance screen and a stair leading to the upper Armenian gallery.
// The lower hall is open to explore. The doorways and upper levels
// are modelled as seen from within that space.
function cupboard(w){
 const m='walnut'
 box('carvedGate',0,.484,0,w,.936,.497,'B')
 box(m,0,.095,0,w+.027,.143,.528)
 box(m,0,.935,0,w+.058,.081,.527)
 box('ivory',0,.986,0,w+.069,.026,.544)
 for(let [y,d] of [[.066,.523],[.115,.545],[.916,.556],[.937,.569]])box(m,0,y,0,w+.033,.021,d)
 let n=Math.round(w/.364),st=(w-.078)/n,r=(st-.059)*.5
 for(let i=0;i<n;i++){
   let x=(i+.5-.5*n)*st
   windowArch(x,.189,.256,r*2,.672,{m:'walnut',nx:0,q:0,trim:.021,glass:'darkGate'})
   windowArch(x,.222,.267,r*1.544,.605,{m:'carvedGate',nx:0,q:0,trim:.018,glass:'walnut'})
   if(i%2&&i<n-1)sphere('oxidised',x+.143,.373,.284,.01)
 }
}
function sideDoor(){
 // At the east end of the stair landing. The carved band has a slow
 // slant in the source, so rectify the jambs separately from the head.
 let m='womenSouth'
 block('dressed',-.752,.752,.045,2.638,-.023,.015)
 windowArch(0,.132,.021,.801,2.18,{m:'blackiron',nx:0,q:0,trim:.084,glass:'walnut'})
 windowArch(0,.152,.071,.572,2.035,{m:'carvedGate',nx:0,q:0,trim:.045,glass:'darkGate'})
 function tex(){
   for(let f of [-1,1]){
     grid(m,5,18,(u,v)=>{
       let x=f*(.494+.206*u),y=mix(.111,1.921,v)
       return [[x,y,.082],[0,0,1],(mix(388,395,v)+x*102+6*u)/1280,1-(600-194*v+2.5*f)/850]
     },f<0)
   }
   grid(m,32,5,(u,v)=>{
     let a=PI*u,x=cos(a)*mix(.494,.707,v),y=sin(a)*mix(.494,.707,v)
     return [[x,1.92+y,.082],[0,0,1],(397+99*x+1.6*y)/1280,1-(407-101*y)/850]
   },true)
 }
 tint(1.577,tex)
 for(let f of [-1,1]){
   box('womenInlay',f*.724,1.011,.065,.029,1.829,.072)
   box('womenRoof',f*.478,1.013,.069,.021,1.846,.089)
 }
 mould('womenInlay',0,1.922,.058,.718,0,.019,28)
 mould('womenRoof',0,1.922,.082,.48,0,.017,24)
 for(let j=0;j<17;j++)for(let k=-1;k<=1;k++){
   let y=.34+j*.103+.052*abs(k)
   cruciform('blackiron',.099*k,y,.102,.091,.078,.024)
 }
 rod('bronze',[-.238,.991,.079],[-.238,.991,.132],.017,7)
 sphere('brass',-.238,.991,.142,.026)
 box('ancient',0,.067,.051,.899,.123,.201)
 panel(m,0,2.794,.026,.265,.257,.098,rect(m,[386,305,411,331]))
 rod('aspen',[0,2.794,.018],[0,2.794,.024],.147,21,.142,true)
}
function steps(){
 // Three broad steps lead up to the door and the start of the flight.
 let m='dressed'
 for(let i=0;i<3;i++){
   let q=i*.276,lo=14.812+q
   block(m,2.456,4.843,i*.143,i*.143+.157,lo,16.724)
   block('ivory',2.449,4.881,i*.143+.137,i*.143+.162,lo-.032,lo+.044)
 }
 let x0=4.814,x1=8.431,h0=.444,h1=3.201,z0=15.054
 for(let i=0;i<15;i++){
   let a=mix(x0,x1,i/15),b=mix(x0,x1,(i+1)/15)
   let h=mix(h0,h1,(i+1)/15)
   uv(rand(),rand(),()=>block('basilica',a,b,-.016,h,z0,16.628,'B'))
   block('aspen',a-.037,b+.004,h-.041,h+.002,z0-.028,16.564)
   block('fossil',a-.029,b,h-.171,h-.04,z0-.036,z0+.132)
 }
 block(m,x1,10.678,-.014,h1,z0,16.515)
 for(let i=0;i<9;i++)box('bedjoint',9.523,.07+i*.327,z0-.004,2.191,.008,.011)
 group(9.127,0,z0-.045,PI,sideDoor)
 group(9.465,h1,z0-.017,0,()=>screenRail(2.051,1.044,3,0,'womenCup','walnut'))
 // Skirt follows the brass staves of the flight.
 group((x0+x1)*.5,h0+.129,z0-.043,0,()=>{
    screenRail(x1-x0,1.053,5,h1-h0-.135,'womenCup','walnut')
    for(let i=1;i<=5;i++){
      let x=(x1-x0)*(i/5-.5),h=(h1-h0)*i/5-.389
      for(let f of [-1,1]){
        rod('womenCup',[x+.033*f,h,.041],[x+.033*f,h,-.061],.014,6)
        rod('womenCup',[x+.033*f,h,-.061],[x+.033*f,h+1.439,-.061],.013,6)
      }
    }
 })
 group(x0,h0,z0,0,()=>{
   profile('womenCup',0,0,0,[[0,.043],[.058,.043],[.077,.025],[.608,.024],[.671,.045],[.711,.025],[1.151,.026],[1.183,.041]],10)
   sphere('womenCup',0,1.211,0,.063)
 })
}
function screen(){
 // The portal behind the stair is visible under the carved frieze.
 block('basilica',2.27,10.88,.023,5.257,16.386,16.842)
 block('dressed',2.361,10.781,6.791,15.91,16.696,17.136)
 group(3.767,.435,16.374,PI,()=>{
   windowArch(0,0,0,1.867,3.312,{m:'ivory',nx:0,q:.071,glass:'darkGate',trim:.179})
   windowArch(0,0,.057,1.661,3.133,{m:'carvedGate',nx:0,q:.071,glass:'walnut',trim:.099})
   windowArch(0,0,.081,1.437,3.047,{m:'oxidised',nx:0,q:0,glass:'darkGate',trim:.084})
   for(let i=-3;i<=3;i++)box('walnut',i*.183,1.169,.099,.171,2.322,.023)
   for(let y of [.195,1.74,2.233])box('carvedGate',0,y,.119,1.42,.086,.054)
   for(let f of [-1,1]){
     box('womenInlay',1.177*f,1.26,.058,.048,2.513,.138)
     box('womenCup',.626*f,1.059,.131,.049,.368,.085)
   }
   mould('womenInlay',0,2.272,.092,1.186,.068,.022,40)
   archBand('dressed',0,2.272,.062,1.072,.113,.044,.068,32)
   for(let j=0;j<32;j++){
     let [x,y]=arc(1.114,.068,j/31)
     sphere('ivory',x,2.272+y,.118,.049,6,4)
   }
   box('lapis',0,2.687,.153,.312,.073,.028)
 })
 group(6.522,0,16.311,PI,()=>{
   windowArch(0,2.057,0,.483,1.634,{m:'ivory',trim:.135,q:.099,nx:2,glass:'amberstone',gridMat:'brass'})
   lamp(0,2.91,.293,.942,.434,[1,.539,.196])
 })
 for(let i=0;i<13;i++)block('bedjoint',2.51,10.546,.379*i,.379*i+.008,16.382,16.399,'K')
 block('ivory',2.481,10.614,4.704,4.794,16.227,16.494)
 block('ivory',2.416,10.618,4.982,5.176,16.151,16.618)
 block('aspen',2.339,10.621,5.15,5.236,16.084,16.669)
 block('basilica',2.447,10.592,5.212,5.249,16.128,17.079)
 group(5.512,5.209,16.138,0,()=>screenRail(6.046,.876,8,0,'womenCup','walnut'))
 group(5.539,0,16.119,PI,()=>{
   grid('womenSouth',26,1,(u,v)=>{
     let y=mix(177,209,u)-9*v
     return [[(u-.5)*5.98,5.031+v*.125,0],[0,0,1],(489+449*u)/1280,1-y/850]
   })
   for(let i=0;i<21;i++){
     let x=(i-10)*.28
     rod('ivory',[x,4.859,-.168],[x,4.859,-.085],.11,12,.099,true)
     for(let j=0;j<6;j++)ellipsoid('aspen',x+.046*sin(j*PI/3),4.859+.046*cos(j*PI/3),-.082,.021,.037,.019,6,4)
   }
 })
 group(5.497,0,17.049,PI,()=>{
   for(let i=0;i<4;i++){
     block('ancientwall',-3.667+i*1.849,-1.814+i*1.849,5.021,8.638,-.137,.027)
     windowArch(-2.719+i*1.846,5.239,.039,1.263,2.006,{glass:i===1?'glass':'night',m:'dressed',trim:.149,nx:3,q:.107})
   }
 })
}
export function watchStair(){
 withSeed(17101,()=>grain(.433,()=>{
   steps()
   flags()
   screen()
   group(7.325,0,14.782,PI,()=>cupboard(1.943))
   group(10.966,0,14.694,PI,()=>cupboard(1.752))
   group(13.436,0,15.229,PI,()=>cupboard(1.812))
   group(5.552,0,10.683,.4789,()=>cupboard(.811))
   block('basilica',11.439,15.191,-.023,7.633,15.558,15.572)
   group(12.413,0,15.521,PI,()=>{
      windowArch(0,.037,0,.99,2.146,{m:'ancient',trim:.127,nx:0,q:0,glass:'walnut'})
      for(let f of [-1,1])box('carvedGate',.189*f,.803,.042,.322,1.291,.047)
      box('walnut',0,1.531,.063,.989,.092,.074)
      rod('chisel',[0,2.574,0],[0,2.574,.104],.206,24,.212,true)
      rod('darkGate',[0,2.574,.102],[0,2.574,.117],.177,22,.186,true)
      cruciform('iron',0,2.42,.125,.298,.244,.036)
   })
   groin('dressed',6.535,6.378,13.401,8.272,6.415,2.372,46)
   block('basilica',2.391,10.975,9.208,15.632,10.433,17.035)
   block('basilica',2.439,10.932,7.886,10.445,10.317,10.699)
   block('basilica',2.428,10.782,6.136,9.272,16.534,16.967)
   votive(5.921,5.756,15.221,2.194,.108,'garnet','oxidised')
   lamp(8.145,4.666,15.558,4.892,1.097,[1,.914,.766])
   lamp(9.054,5.994,10.992,8.814,1.537,[.86,.932,1])
 }))
}

function flags(){
 // Irregular ochre, grey and buff patches in front of the stair, and
 // larger repairs as the aisle approaches the Stone of Unction.
 const base=['watchTan','watchPale','watchSalt','watchSlate','watchRose','watchSienna']
 plane('grout',9.06,.003,12.699,12.903,5.807)
 let z=9.816
 while(z<15.6){
   let d=rand(.303,.505),x=2.718+rand(-.228,.19),offset=rand(-.104,.104)
   while(x<15.488){
     let w=rand(.284,.503)
     if(x>10.024&&rand()<.53)w*=1.74
     if(x+w>15.552)w=15.552-x
     let color=pick(base)
     let v=x+.5*w
     if(sin(v*2+z*1.3)+cos(z*6.128)+rand(-1,1)<-.586||x>11.592&&rand()<.28)color=pick(['watchSlate','watchPale'])
     let x1=x+.003,x2=x+w-.002,h=rand(.006,.0113)
     if(w<.104)break
     let p=rand(-.011,.011),q=rand(-.011,.013),s=rand(-.018,.016),t=rand(-.014,.015)
     let U=rand(-2,2),V=rand(-2,2)
     let broken=rand()<.111
     let chip=mix(.043,.156,rand())
     tint(rand(.856,1.129),()=>grid(color,6,5,(u,b)=>{
        let a=x1+(x2-x1)*u+mix(p,q,b)*(u-.5)+max(0,.035*(1-u-b*4))*.4
        let g=z+d*(1-b)+mix(s,t,u)*(b-.5)+offset*.077
        if(broken&&(u>.6||b>.7)){
           a-=max(0,(u+b-1.567)*2.291)*chip
           g+=max(0,(u+b-1.619)*2.634)*chip*.46
        }
        let y=h+.0043*min(1,6*min(u,1-u,b,1-b))
        return [[a,y,g],unit([(u*2-1)*.029,1,(1-2*b)*.021]),a+U,V-g]
     }))
     x+=w
   }
   z+=d+.008
 }
 // Border tiles under the marble plinth.
 plane('grout',5.926,.016,13.517,2.946,2.728)
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
   let x=4.45+.589*(i+.5),z=12.157+.676*(j+.5)
   tint(rand(.914,1.025),()=>plane(i===0||i===4?'white':'ivory',x,.0196,z,.586,.672))
 }
}

