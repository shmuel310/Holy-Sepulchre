import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
// Corner organ from the two opposite sides of the console. Approximate
// elevations from norgan.py. The case follows a concave, asymmetric arc
// projecting in front of the west and north panelling.
mat('organWalnut',0x593126,'veneer',.545,{metal:.093,variation:1.018})
mat('richOak',0x8e5131,'veneer',.529,{metal:.095,variation:1.026})
mat('organMetal',0xc5bfb2,'metal',.633,{metal:.648,matte:.19,variation:.193})
mat('organLip',0xe8cf85,'bronzed',.234,{metal:.64,matte:.312,variation:.195})
mat('organShadow',0x221b17,'wood',.493,{variation:.546})
mat('fluted',0xe8e5d7,'metal',.296,{metal:.898,matte:.165,variation:.187})
mat('organBrass',0xdaa956,'bronzed',.227,{metal:.534,matte:.361,variation:.197})
const m='organWalnut',M='richOak',black='organShadow',Ag='organMetal',gold='organLip',br='organBrass'
function cell(x0,x1,y0,y1,d){
 let w=x1-x0,h=y1-y0,a=(x1+x0)/2,b=(y0+y1)/2
 box(m,a,b,d,w-.039,h-.034,.031,'K')
 box(M,a,b,d+.016,w-.092,h-.088,.017,'K')
 for(let f of [-1,1]){
  box(m,a+f*(w-.052)/2,b,d+.016,.016,h-.041,.037,'K')
  box(m,a,b+f*(h-.051)/2,d+.022,w-.067,.016,.026,'K')
 }
}
function panels(){
 // continuous back. West return over the door
 group(2.84,0,-18.976,PI/2,()=>{
   block(black,0,2.563,0,3.176,-.151,.018)
   box(m,.043,1.545,.032,.083,3.09,.11,'K')
   for(let i=0;i<2;i++)cell(.135+1.234+i*.543,.135+1.234+(i+1)*.54,.038,2.173,.042)
   for(let i=0;i<6;i++)cell(.058+i*.412,.057+(i+1)*.412,2.112,3.039,.036)
   group(.723,0,.045,0,()=>{
    box(m,0,1.066,0,1.295,2.132,.066,'K')
    for(let i of [-1,1]){
     cell(i*.288-.269,i*.288+.269,.124,.829,.044)
     box(black,i*.288,1.408,.051,.432,1.037,.04)
     for(let j=-1;j<=1;j++){
      box(m,i*.288+j*.194,1.406,.09,.037,1.058,.056)
      if(j===0)continue
      for(let k of [-1,1])for(let l=-1;l<6;l++){
        let y=1.037+.187*l
        let y0=clamp(y-(k>0?.11:0),.899,1.914),y1=clamp(y-(k<0?.11:0),.899,1.914)
        if(abs(y0-y1)>.018)rod('latIron',[i*.288+(j-1)*.096,y0,.092],[i*.288+(j+1)*.096,y1,.092],.007,4)
      }
     }
    }
    box('bronze',.503,.98,.093,.06,.176,.036)
    rod(gold,[.501,1,.125],[.399,1,.145],.012,7)
   })
   box(m,.728,2.101,.084,1.288,.09,.078)
 })
 link(2.779,-21.296,5.086,-21.473,w=>{
   box(m,0,1.668,0,w,3.338,.167)
   let x=-w/2,p=w/5
   for(let i=0;i<5;i++)for(let [a,b] of [[.106,1.976],[1.994,2.166],[2.201,3.03]])cell(x+i*p,x+(i+1)*p,a,b,.087)
 })
 group(5.102,0,-20.495,PI/2,()=>{
  block(m,-.069,.968,3.267,7.076,-.196,.115)
  for(let i=0;i<3;i++)cell(.034,.779,3.453+1.144*i,4.55+1.144*i,.129)
  box(m,-.021,5.202,.114,.096,3.517,.135)
 })
}
const rim=(t,k=0)=>{
 // Cubic arc approximated from features sampled across the underside
 const p=[[3.14,-18.975],[3.368,-19.558],[4.274,-20.367],[5.217,-20.383]]
 const u=1-t
 const ax=i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i]
 const der=i=>u*u*(p[1][i]-p[0][i])+2*u*t*(p[2][i]-p[1][i])+t*t*(p[3][i]-p[2][i])
 let c=der(0),d=der(1),a=atan2(-d,c)
 return [ax(0)+k*sin(a),ax(1)+k*cos(a),a]
}
function gallery(){
 let a=rim(0)
 let corners=[[2.613,-21.575],[5.284,-21.569]]
 for(let i=0;i<=32;i++)corners.push(rim(1-i/32).slice(0,2))
 corners.push([2.613,a[1]])
 poly(black,corners,2.963,3.353)
 for(let [y,h,d,t,j] of [[2.909,.051,.047,.037,black],[2.954,.024,.046,.064,gold],[2.981,.031,.064,.079,m],[3.098,.207,.042,.006,m],[3.22,.036,.049,.057,br],[3.274,.095,.053,.049,m],[3.346,.048,.064,.081,M],[3.39,.042,.072,.067,m]]){
   for(let i=0;i<26;i++){
     let [x,z]=rim(i/26,t),[xx,zz]=rim((i+1)/26,t)
     link(x,z,xx,zz,w=>box(j,0,y,0,w+.007,h+.003,d,'K'))
   }
   block(j,2.679,3.214,y-h/2,y+h/2,-19.032,-18.905+t)
   block(j,5.169,5.247+t,y-h/2,y+h/2,-21.552,-20.338)
 }
 function med(w){
   let r=(w-.033)/2,h=.066
   box(gold,0,0,.009,2*r,2*h,.043,'K')
   for(let n=0;n<4;n++){
    const v=[[-r+.014,-h+.014,.033],[r-.014,-h+.014,.033],[r-.014,h-.014,.033],[-r+.014,h-.014,.033]]
    tri(M,v[n],v[(n+1)%4],[0,0,.06])
   }
 }
 for(let i=0;i<12;i++){
  let [x,z]=rim(i/12,.034),[xx,zz]=rim((i+1)/12,.034)
  link(x,z,xx,zz,med,3.101)
 }
 for(let i=0;i<4;i++)group(5.267,3.101,-20.482-i*.28,PI/2,()=>med(.272))
 for(let i=0;i<2;i++)group(2.796+.209*i,3.101,-18.898,0,()=>med(.205))
}
function onePipe(top,h,r,d){
 // Tin front, foot cone, dark open mouth and gilded upper lip.
 let y=3.398
 cyl(black,0,h-.015,0,r*.836,.155,12)
 tube('fluted',0,y,0,r*.169,r*.992,h-y,14)
 profile(Ag,0,0,0,[[h-.038,r],[h-.024,r*1.038],[h-.018,r*.962],[h,r*.965],[h+.012,r]],14)
 tube(Ag,0,h,0,r,r,top-h,16,'',1.081,tau-2.162)
 tube(Ag,0,h+.085,0,r,r,top-h-.085,10,'',-1.081,2.162)
 disk(Ag,0,top,0,r+.001,22,true,r*.818)
 disk(black,0,top-.016,0,r*.852,18,true)
 let w=r*.837
 grid(gold,8,4,(s,t)=>{
   let p=2*s-1
   return [[p*w,h+.032+(.062+d+.044*sqrt(max(0,1-p*p)))*t,r*(.806-.21*p*p+.146*t)],unit([.253*p,-.089,1]),s*w,t*h*.044]
 })
 box(br,0,h+.006,r*.832,1.527*r,.016,.021,'K')
 box(black,0,h+.021,r*.603,1.64*r,.024,.008)
}
export function pipeOrgan(){
 panels()
 gallery()
 // Interior casework behind pipes. Two wings of different lengths.
 for(let i=0;i<32;i++){
   let t=(i+.5)/32
   let [x,z,a]=rim(t,-.114)
   let q=i<20?1-i/20:(i-20)/11
   let r=.0305+.023*q
   let h=i<20?3.882+.061*q:3.944+.073*q
   let top=i<20?4.812+1.651*q**.74:5.047+2.039*q**.67
   group(x,0,z,a,()=>{
    box(m,0,(3.357+top)/2,-.093,.122,top-3.28,.114,'B')
    onePipe(top,h,r,.044*q)
   })
 }
 for(let j of [0,1]){
  group(5.187,0,-20.55-j*.127,PI/2,()=>onePipe(6.984-.075*j,4.018,.054,.033))
  group(2.977-j*.104,0,-19.079,0,()=>onePipe(6.451-.105*j,3.901,.044,.033))
 }
}
