import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
mat('stationsBronze',0x3b3127,'bronzed',.092,{metal:.216,variation:1.746,matte:1.632,glow:.026})
mat('stationsPatina',0x2c2a28,'bronzed',.119,{metal:.249,variation:1.488,matte:1.34})
mat('stationsEdge',0x72503a,'bronzed',.111,{metal:.663,variation:.728,matte:.658})
const bronze='stationsBronze',black='stationsPatina',edge='stationsEdge'
const S=.00329
// Interpreted in the round after the Fallaner set (2019). Slim
// hammered limbs and flared robes are characteristic of the series.
// Widths on the rail are estimates. Joint coordinates are relative
// to one standing figure, whose height is 100 on the drawing.
function pt(A,z=0){return [A[0]*S,A[1]*S,(A[2]??z)*S]}
function strip(list,m=black,N=8,fold=0){
 const W=list.length-1
 const XS=list.map(a=>pt(a))
 let frame=XS.map((p,i)=>{
  let u=unit(minus(XS[min(W,i+1)],XS[max(0,i-1)]))
  let v=unit(crossP(u,[0,0,1])),w=crossP(v,u)
  return [u,v,w]
 })
 grid(m,N,W,(s,t,i,j)=>{
   const [a,u,v]=frame[j],X=XS[j],row=list[j]
   let ang=tau*s,co=cos(ang),si=sin(ang),k=1+fold*cos(ang*6+.353*j)+.06*sin(ang*3+.882*j)
   let r=S*row[3]*k,h=S*(row[4]??row[3])*(1+fold*sin(ang*4-j*.261))
   let P=plus(X,plus(mul(u,r*co),mul(v,h*si)))
   let n=unit(plus(mul(u,co*h),mul(v,si*r)))
   return [P,n,s*.168,.038*j]
 })
}
function limb(list,diameters,m=bronze){
 strip(list.map((a,i)=>[...a,diameters[i]]),m,7,.029)
}
function head(p,tilt=0,hood=false){
 group(...pt(p),0,()=>{
  let form=[[0,-5.1,0,2,2.1],[-.2,-2.5,1.2,3.6,3.8],[.05,1.74,.53,4.22,4.29],[.45,4.27,0,3.16,3.45],[.52,5.41,-.14,.9,.719]]
  const turn=([x,y,z,r,h])=>[x*cos(tilt)-y*sin(tilt),x*sin(tilt)+y*cos(tilt),z,r,h]
  strip(form.map(turn),bronze,9)
  let P=pt(turn([-.472,.141,4.083])),Q=pt(turn([-.221,-1.374,5.251]))
  rod(bronze,P,Q,.00293,5,.00096,true)
  if(hood){
   strip([[-1,-16.3,-1.3,8.1,6.2],[0,-9,-1.22,6.2,6.119],[.63,2.328,-2,4.926,5.4],[.353,5.94,-1.012,3.01,3.9],[.341,6.716,.341,.7,.8]].map(turn),black,10,.076)
  }
 })
}
function hands(start,a,b,c,d=0){
 let e=a??interp(start,b,.55)
 let m=interp(e,b,.877)
 let end=interp(m,b,1.14),nap=interp(e,m,.56)
 limb([start,e,nap,m,b,end],[3.38,2.41,2.646,1.426,1.947,1.044],d?black:bronze)
 if(d)strip([[...e,4.13,3.13],[...nap,5.32,3.551],[...m,4.27,2.886]],black,9,.099)
}
function figure(h,t,p,A,B,legs,fl=0){
 const hip=p,center=interp(hip,t,.417),chest=interp(hip,t,.84)
 let nk=interp(t,h,.689),u=unit(minus(t,p)),span=unit(crossP(u,[0,0,1]))
 let pt2=(k,z)=>[...plus(t,mul(span,k)).slice(0,2),t[2]+z]
 let sh1=pt2(-7.028,1.034),sh2=pt2(6.712,1.321)
 if(fl===0){
  // A kilt tapering into a narrow waist.
  const lt=interp(legs[0],hip,.274),rt=interp(legs[2],hip,.279),mid=interp(lt,rt,.5)
  strip([[...mid,max(11,hypot(...minus(rt,lt))*.532),6.331],[...interp(mid,hip,.521),10,5.8],[...hip,7.79,5.522],[...interp(hip,t,.238),5.8,4.522]],black,11,.106)
  for(let i of [0,2]){
   let knee=legs[i],heel=legs[i+1],thigh=interp(hip,knee,.682),calf=interp(knee,heel,.434)
   limb([hip,thigh,knee,calf,heel],[4.66,3.68,2.49,2.97,1.73],black)
   let toe=plus(heel,[i?-1.53:1.54,-.397,4.929])
   limb([heel,interp(heel,toe,.374),toe],[2.16,2.242,1.24])
  }
 }else if(fl>0){
  let foot=legs[0],knee=legs[1],base=legs[2]||13
  strip([[...foot,base,7.033],[...interp(foot,knee,.284),base*.879,6.865],[...knee,8.909,6.217],[...interp(knee,hip,.746),8.436,6.048],[...hip,7.687,5.9],[...center,6.12,4.431]],black,13,.134)
 }
 strip([[...hip,7.463,5.088],[...center,5.917,4.3],[...chest,9.3,5.338],[...t,9.17,4.83],[...interp(t,h,.367),4.814,3.787],[...nk,2.713,2.729]],bronze,9,.074)
 limb([t,h],[2.86,2.26])
 head(h,clamp((t[0]-h[0])*.063,-1.244,1.244),fl>1)
 hands(sh1,A[0],A[1],A[2],A[3])
 hands(sh2,B[0],B[1],B[2],B[3])
}
const run=(a,b,z,w=2.81)=>rod(black,[a[0]*S,a[1]*S,z*S],[b[0]*S,b[1]*S,z*S],w*S,4,w*.996*S,true)
function staff(p,q,z=-5){
 run(p,q,z,.947)
 let r=interp(q,p,.037)
 rod(edge,[q[0]*S,q[1]*S,z*S],[r[0]*S,r[1]*S,z*S],S*.24,5,S*1.761,true)
}
function cross(a,b,z,f,k=.276,p=.69){
 run(a,b,z,3.289)
 let j=interp(a,b,p),x=(b[0]-a[0]),y=(b[1]-a[1])
 run([j[0]+k*y,j[1]-k*x],[j[0]-k*y,j[1]+k*x],z+f,3.192)
}
function soldier(x,y,d,arm,arm2){
 group(x*S,y*S,0,0,()=>{
  let a=(v,h,t=0)=>[d*v,h,t]
  figure(a(2,90,2),a(0,78,0),a(1,58,0),d>0?arm:arm2,d>0?arm2:arm,[a(-16,32,4),a(-21,1.1,2),a(19,32,0),a(14,1,-2)])
 })
}
function bearing(x,y,slant=true){
 group(x*S,y*S,0,0,()=>{
   figure([16,83,6],[9,74,4],[-4,51,3],[[8,61,9],[34,54,7]],[[18,61,4],[29,58,9]],[[-18,0,0],[-9,29,0],14],1)
   if(slant)cross([-65,1],[29,93],-3,5,.315,.75)
 })
}
function prone(x,y,f=0){
 group(x*S,y*S,0,0,()=>{
   strip([[-36,3,-2,1],[-21,4,-1,4.54],[-6,3,-1,3.4],[8,4,-1,4.666],[22,5,-1,5.239],[29,8,-1,4.031]],black,8)
   limb([[-3,5,0],[-17,20,1],[-27,7,2],[-37,1.4,1]],[4.022,3.969,2.61,1.38])
   limb([[22,6,2],[16,3,5],[32,2,7]],[2.851,2.072,1.013])
   limb([[24,6,1],[36,1.3,1],[46,1.2,1]],[2.997,1.706,1.149])
   head([27,11,0],-.912)
 })
}
function scene(i){
 switch(i){
 case 0:
   soldier(-33,0,1,[[-12,67,3],[4,66,7]],[[19,70,2],[31,79,1]])
   figure([23,95,1],[23,84,0],[25,61,0],[[13,71,5],[24,65,7]],[[33,73,5],[19,66,7]],[[22,0,0],[23,33,0],8.6],1)
   break
 case 1:
   soldier(-36,0,1,[[-15,60,1],[-14,76,3]],[[19,83,0],[37,97,1]])
   staff([-33,0],[-57,109])
   bearing(13,0)
   break
 case 2:
   soldier(-32,0,1,[[-24,73,0],[-22,92,0]],[[18,68,4],[32,48,1]])
   staff([-44,5],[-61,126])
   figure([32,88,-2],[33,76,-3],[34,54,0],[[12,62,1],[6,43,1]],[[48,70,3],[59,70,2]],[[13,29,0],[6,1,1],[48,33,-3],[55,1,2]])
   strip([[-54,0,3,3],[-31,9,4,9.8],[-12,21,4,9.3],[1,33,5,5.017],[9,35,5,4.71],[19,31,6,6.635]],black,10,.116)
   head([22,27,5],-1.42)
   limb([[14,33,6],[5,14,4],[18,2,5]],[4.103,3.44,1.58])
   run([-43,1],[19,38],3,3.669)
   break
 case 3:
   cross([-65,0],[7,106],-2,6,.326,.741)
   figure([-4,92,3],[-11,76,1],[-22,56,0],[[-12,62,5],[10,50,6]],[[-2,60,3],[9,50,4]],[[-34,0,-1],[-26,30,0],14],1)
   figure([39,87,-2],[34,75,-2],[36,54,0],[[18,69,1],[-4,73,4]],[[37,60,0],[32,46,3]],[[43,0,-1],[41,32,1],15.4],2)
   break
 case 4:
   soldier(-47,0,1,[[-12,68,2],[-15,79,4]],[[13,68,2],[30,57,6]])
   staff([-78,22],[-47,128],6)
   figure([0,62,4],[-6,52,2],[-8,38,2],[[-22,48,6],[-8,44,7]],[[15,54,4],[38,62,4]],[[-21,22,2],[-32,0,1],[9,24,4],[5,1,1]])
   run([-55,18],[42,74],1,3.13);run([13,99],[56,45],4,2.757)
   bearing(35,0,false)
   break
 case 5:
   bearing(-32,0,false)
   run([-57,109],[-7,55],8,3.672)
   figure([33,77,4],[31,65,2],[28,44,1],[[14,53,4],[-5,55,6],null,1],[[32,55,2],[17,44,7]],[[41,0,1],[31,26,1],13.82],2)
   strip([[-4,57,8,3],[8,45,6,8.88],[17,34,3,7],[23,35,3,2]],black,11,.091)
   break
 case 6:
   figure([-8,81,0],[-15,70,0],[-26,54,-1],[[-44,61,1],[-62,76,1]],[[-12,57,0],[-9,44,0]],[[-43,32,-1],[-54,0,1],[-14,29,-1],[-9,9,3]])
   staff([23,1],[-81,106],6)
   prone(9,0)
   break
 case 7:
   bearing(-34,0,false)
   cross([-80,21],[-6,91],-2,4,.514,.744)
   run([-13,63],[5,71],8,1.938)
   figure([33,69,-1],[33,58,0],[32,39,-1],[[12,57,1],[22,69,4]],[[43,47,2],[28,40,7]],[[39,0,0],[34,29,-1],16],2)
   break
 case 8:
   soldier(-33,0,1,[[-16,59,2],[1,62,5]],[[21,89,0],[48,101,1]])
   run([-33,0],[22,111],-5,3.27)
   run([-37,68],[64,27],-4,3.127)
   prone(19,0)
   break
 case 9:
   figure([36,91,-1],[33,77,-2],[32,51,1],[[11,68,2],[2,53,1]],[[41,60,3],[38,42,2]],[[37,0,0],[34,34,-2],13],1)
   figure([-5,58,3],[-6,45,2],[-7,24,3],[[-23,30,3],[-29,2,4]],[[1,33,3],[22,24,2]],[[-15,16,4],[-42,1,1],[15,18,5],[19,1,8]])
   run([-23,13],[32,69],5,2.114)
   break
 case 10:
   run([-65,1],[68,1],1,2.105)
   prone(19,3)
   figure([-37,49,3],[-42,40,3],[-44,23,2],[[-53,55,3],[-37,59,4]],[[-18,31,5],[-13,18,4]],[[-51,13,0],[-62,1,0],[-29,12,2],[-19,1,4]])
   run([-34,65],[-31,39],7,1.371)
   run([-40,64],[-30,65],7,3.052)
   break
 case 11:
   run([6,0],[6,173],-4,4.189);run([-44,158],[61,159],-3,3.58)
   figure([9,153,1],[7,141,3],[4,114,4],[[-18,146,2],[-39,157,2]],[[34,145,4],[53,159,4]],[],-1)
   for(let f of [-1,1]){
    limb([[4+5*f,114,3],[3+f*6,93,6],[5+3*f,63,3],[6,52,1]],[4.139,3.182,2.396,1.775])
   }
   soldier(-30,0,1,[[-13,62,0],[8,64,6]],[[16,77,1],[38,86,1]])
   staff([-21,12],[1,107],6)
   break
 case 12:
   strip([[-48,0,-2,7],[-32,21,0,12],[-14,46,2,9.81],[-2,68,-1,13.397],[0,77,0,7],[-2,82,0,1]],black,13,.15)
   head([3,78,2],-.565,true)
   figure([24,63,3],[15,56,6],[2,31,9],[[-5,49,8],[-21,58,8]],[[26,35,4],[26,0,7]],[[-14,13,7],[-38,3.5,5],[7,11,9],[17,2,6]],-1)
   limb([[2,30,8],[-9,17,7],[-36,4,7]],[6.6,4.329,3.1])
   limb([[-2,66,2],[-23,48,7],[7,40,7]],[4,2.571,2])
   break
 case 13:
   figure([-17,83,0],[-22,74,-1],[-24,49,-2],[[-36,53,1],[-25,42,2]],[[-6,57,5],[8,48,5]],[[-43,0,-3],[-27,31,-3],14],2)
   figure([38,66,-1],[31,56,0],[20,46,-2],[[10,44,0],[7,34,6]],[[42,39,0],[36,31,1]],[[1,21,0],[-7,1,0],[34,28,1],[43,1,1]])
   strip([[-17,55,2,3],[-11,48,2,7],[6,36,4,6.5],[19,32,3,5.13],[35,27,2,6],[42,18,3,3.033],[58,2,3,1.72]],bronze,9,.085)
   limb([[12,38,5],[30,27,9],[44,1,10],[52,0,9]],[4.2,3.285,2.221,1.205])
   head([-19,57,3],1.59)
   break
 case 14:
   figure([-7,152,1],[-8,138,0],[-14,112,1],[[-35,139,4],[-49,154,5]],[[12,116,3],[35,115,7]],[],-1)
   strip([[-13,107,1,5],[-11,114,1,8],[4,119,4,7],[18,117,1,4],[34,116,4,.24]],black,8)
   for(let f of [-1,1])limb([[-11+4*f,112,2],[-14+6*f,73,3],[-14+3*f,38,6],[-15+5*f,29,7]],[5.2,4.253,2.5,1.89],black)
   limb([[-12,0,6],[-6,34,3],[-3,69,4]],[2.1,1.91,1.708])
   figure([9,33,3],[2,27,1],[-6,10,1],[[-24,13,4],[-45,0,5]],[[19,24,4],[26,4,4]],[[5,8,0],[22,1,2],[23,16,-1],[37,1,-1]],-1)
   limb([[1,6,3],[19,18,2],[38,2,2],[51,2,3]],[4.479,3.641,2.31,1.911])
   break
 }
}
export function wayOfCross(){
 const H=2.737,W=6.967
 group(-.186,H,.127,0,()=>{
    box('organWalnut',0,-.041,0,W,.084,.147,'K',.273)
    box('latDark',0,-.009,0,W+.013,.019,.174,'',.219)
    box(edge,0,-.091,.073,W,.012,.018)
    let run=[1.003,.983,.926,1,1.118,.991,.879,.991,.984,.909,1.057,1.064,.805,1.012,1.078]
    let sp=(W-.138)/run.reduce((s,v)=>s+v,0)
    let x=-W*.5+.07
    for(let i=0;i<15;i++){
      let u=sp*run[i]
      let X=x+.5*u
      group(X,.003,.012+rand(-.012,.012),rand(-.104,.069),()=>scene(i))
      sphere('oxidised',X,-.043,.08,.022,10,5)
      for(let j=0;j<7;j++){
       let a=j*tau/7
       ellipsoid(edge,X+.013*sin(a),-.044+.013*cos(a),.093,.0063,.0066,.0091,5,3)
      }
      if(i%3===1)box('latIron',X,-.147,-.062,.071,.147,.066)
      x+=u
    }
    for(let i=0;i<3;i++){
      let x=(i-1)*2.478
      lamp(x,.836,.512,1.951,.818,[.882,.894,1])
    }
 })
}
