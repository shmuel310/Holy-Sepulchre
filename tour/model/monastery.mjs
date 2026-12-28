import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
// Monastery of Abraham. Two views from the Redeemer and a 2012 aerial
// constrain the pitches and chimney spacing. The red wing is rebuilt here
// before later covers were added. The return elevations and smaller service
// rooms follow the visible massing, not measured architectural elevations.
// Local X follows the south wall, Z points down the long axis of the parvis.
const hx=31.193,hz=41.924,eave=14.274,A=-.093
const clay='roofOchre',edge='ridgeCap',lint='twrAsh'
const P=(x,z,y=0)=>[x,y,z]
function courses(B,E,C,D,mat=clay,scale=.317){
 // A strip per course. Coordinates on a clipped hip or in the valley
 // use the same spacing as the unbroken part of the plane.
 const U=unit(minus(E,B)),T=minus(C,B)
 const N=unit(crossP(U,T)),V=unit(crossP(N,U))
 let along=q=>q[0]*U[0]+q[2]*U[2]
 let h=V[0]*T[0]+V[1]*T[1]+V[2]*T[2]
 if(h<.004||N[1]<.001)throw new Error('Inverted roof plane at '+JSON.stringify([B,E,C,D]))
 let w=max(hypot(...minus(E,B)),hypot(...minus(C,D))),n=ceil(h/scale)
 for(let k=0;k<n;k++){
  let d0=k/n,d1=(k+1)/n
  function strip(s,t){
    let d=mix(d0,d1,t)
    let v=interp(interp(B,C,d),interp(E,D,d),s)
    return [v,along(v)]
  }
  tint(rand(.924,1.055),()=>{
    grid(mat,ceil(w/.673),2,(s,t)=>{
     let [v,q]=strip(s,t)
     v[1]+=.004*(1-cos(t*PI*2))
     return [v,N,q,(k+t)*.321]
    })
    if(k===0)grid('clayLip',ceil(w/.912),1,(s,t)=>{
     let [v,q]=strip(s,0)
     v[1]+=mix(-.084,0,t)
     return [v,mul(V,-1),q,t*.036]
    })
  })
 }
}
function ridge(s,t,r=.119){
 let n=ceil(hypot(...minus(t,s))/.351)
 for(let i=0;i<n;i++){
   let a=interp(s,t,i/n),b=interp(s,t,min(1,(i+1.045)/n))
   tint(rand(.866,1.082),()=>rod(edge,a,b,r,7,r*.837,i===0||i===n-1))
 }
}
function eaves(s,t){
 link(s[0],s[2],t[0],t[2],w=>{
   let d=s[1]
   box('tar',0,d-.151,-.182,w,.139,.231,'K')
   box('roofWalnut',0,d-.088,-.054,w,.153,.099,'K')
   rod('twrBand',[-w/2,d-.124,0],[w/2,d-.124,0],.068,8)
   let n=ceil(w/.69)
   for(let j=0;j<n;j++)box('iron',w*((j+.5)/n-.5),d-.15,.019,.036,.112,.146,'K')
 })
}
function flue(x,z,h=.35){
 let v=h+1.762
 group(x,0,z,0,()=>{
   box('tufa',0,(v-.11)*.5,0,.812,v+.112,.546,'B')
   for(let j=0;j<4;j++)tint(rand(.866,1.012),()=>{
     box('ash',0,h+.146+j*.431,0,.824,.418,.565,'BT')
   })
   box('roll',0,h+.055,0,.986,.141,.663)
   for(let s of [-1,1]){
    box('tufa',0,v-.141,.263*s,.796,.088,.089)
    box('tufa',.377*s,v-.011,0,.049,.517,.579)
   }
   box('twrAsh',0,v+.037,0,1.057,.095,.723)
   box('tufa',0,v+.094,0,.985,.051,.629)
   for(let s of [-1,1])box('hatch',.192*s,v+.121,.014,.299,.008,.387)
   box('tufa',0,v+.145,0,.058,.095,.61)
 })
}
function hips(){
 let a=P(.041,0),b=P(.391,10.734),c=P(17.83,10.734),d=P(17.83,9.312)
 let e=P(29.724,9.312),f=P(29.724,2.895),g=P(15.073,2.895),h=P(15.073,-3.286),i=P(6.137,-3.286),j=P(6.137,0)
 let k=P(5.397,5.34,2.261),l=P(9.31,5.34,2.261),m=P(10.074,6.103,1.936),n=P(13.199,6.103,1.936)
 // The intersection of the two ridges. The arrow-shaped valley drains
 // out to the eave just to the left of the raised gallery.
 let p=interp(j,l,2.895/5.34),q=P(15.073,-.191,1.304),r=P(8.202,-.191,1.304),za=P(15.073,6.103,1.936)
 let eR=P(29.724,6.103,1.936)
 let cn=P(13.199,10.734),mn=P(10.074,10.734),kn=P(5.397,10.734),ln=P(9.31,10.734)
 courses(b,kn,k,k)
 courses(kn,ln,k,l)
 courses(ln,mn,l,m)
 courses(mn,cn,m,n)
 courses(cn,c,n,n)
 courses(d,e,n,eR)
 courses(f,g,eR,za)
 courses(a,b,k,k)
 courses(j,a,l,k)
 courses(g,p,za,m)
 courses(m,p,l,l)
 courses(i,j,r,r)
 courses(h,i,q,r)
 courses(p,g,r,q)
 courses(j,p,r,r)
 for(let [L,R] of [[b,k],[a,k],[k,l],[l,m],[m,eR],[c,n],[d,n],[r,q],[j,r],[i,r]])ridge(L,R)
 for(let [L,R] of [[b,c],[c,d],[d,e],[f,g],[h,i],[i,j],[j,a],[a,b]])eaves(L,R)
 // Vertical gables and the two visible chimneys.
 for(let [p0,p1,p2] of [[e,f,eR],[g,h,q],[c,d,n]]){
   tri('roofWalnut',p0,p1,p2)
 }
 for(let [L,R] of [[e,eR],[eR,f],[g,q],[q,h],[d,n]])rod('roofWalnut',L,R,.063,5)
 flue(3.332,10.161,.281)
 flue(17.409,8.569,.548)
}

function opening(x,y,z,w,h,shutters=false,door=false){
 group(x,y,z,0,()=>{
  box('outsideGlass',0,h/2,.022,w,h,.054,'K')
  for(let f of [-1,1]){
   let s=w*.5+.117
   box('tufa',f*s,h*.5,.052,.219,h+.124,.236,'K')
   if(shutters){
     let L=w*.436,X=f*(s+.153)
     box('aspen',X,h*.453,.204,L,h*.937,.081,'K')
     for(let j=0;j<11;j++)box('chalk',X,(j+.19)*h*.086,.256,L*.961,.025,.064,'K')
     box(lint,X+f*L*.394,h*.46,.252,.053,h*.931,.046,'K')
   }
  }
  box('wash',0,-.047,.106,w+.634,.147,.414,'KB')
  for(let [r,t] of [[.041,.095],[.935,.105]])box(lint,0,r*h,.066,w,t,.123,'K')
  box(door?'tar':'aspen',0,h*.459,.062,.062,h*.913,.118,'K')
  if(door){
    for(let j=0;j<6;j++)box('roofWalnut',w*(j-2.5)/6,h*.48,.068,w*.158,h*.9,.073,'K')
    box('latBronze',.146,h*.512,.181,.118,.042,.035)
  }
  let S=h-.176
  for(let j=-2;j<=2;j++)box('tufa',j*(w+.475)/5,S+.237-.047*j*j,.064,(w+.475)/5+.013,j===0?.541:.408,.249,'K')
  box('field',0,S+.535,.064,w+.796,.136,.292)
  if(!door)box('stoneRail',0,S+.607,.101,w+.832,.032,.344)
 })
}
function fall(x,y,z,len){
 rod('tar',[x,y,z+.098],[x,y-len,z+.098],.067,7)
 for(let i=0;i<ceil(len/2.9);i++)box('twrBand',x,y-.537-i*2.869,z+.057,.214,.069,.237)
 coil('tar',[[x,y-.071,z+.105],[x,y+.133,z+.37],[x,y+.369,z+.383]],.072,7)
}
function range(){
 // Seven upper lights. Two hinged shutters in the first pair stand open.
 const side=.327,Z=10.446
 const outline=[[side,.217],[15.098,.223],[15.067,3.206],[29.419,3.206],[29.417,9.081],[17.562,9.077],[17.554,Z],[side,Z]]
 // Hollow the west side to let the shutters and frame appear
 // flush with the old wing and preserve the upper bay over the alley.
 poly('sunstone',[[2.057,.207],...outline.slice(1,-1),[2.037,Z]],-6.338,-.119,'B')
 poly('sunstone',[[.418,.229],[2.186,.229],[2.186,Z],[.918,Z]],-.804,-.121,'B')
 poly('sunstone',[[2.574,3.02],[29.21,3.054],[29.303,8.784],[17.521,8.903],[17.555,Z-.039],[10.398,Z-.047],[10.604,6.826],[2.582,7.281]],-14.524,-5.879,'B')
 {const z=Z
   box('sunstone',1.737,-2.143,z-.213,1.643,3.85,.426,'B')
   box('sunstone',1.829,-4.991,z-.219,1.958,2.921,.438,'B')
   for(let j=0;j<6;j++){
     let x=4.324+j*2.356
     opening(x,-3.083,z,1.064,1.841,j<2)
     opening(x,-7.288,z-.034,1.014,1.764,j===1||j===4)
   }
   for(let x of [3.01,8.111,13.986])fall(x,-.434,z,7.946)
   for(let y of [-.371,-3.742,-4.011,-8.116]){
     box(y===-3.742?'dressing':lint,9.197,y,z+.047,16.798,.189,.363,'KB')
   }
   box('tufa',1.739,-2.197,z+.031,1.656,3.018,.087,'K')
   box('tufa',1.851,-2.067,z+.107,.241,2.786,.083,'K')
   for(let x of [4.203,11.553]){
     box('dressing',x,-3.393,z+.288,.968,.629,.436)
     box('stoneRail',x,-3.397,z+.508,.536,.491,.033)
     rod('twrBand',[x,-3.398,z+.517],[x,-3.397,z+.545],.193,10,.196,true)
     for(let i=-2;i<=2;i++)box('lead',x,-3.395+i*.071,z+.552,.418,.018,.022,'K')
     coil('stoneRail',[[x+.476,-3.56,z+.337],[x+.715,-3.56,z+.114],[x+.7,-4.019,z+.231],[x+.683,-5.62,z+.241]],.027,4)
   }
 }
 // The south wall steps back east of the flue. Two wrought-iron balconies
 // and a small access stair occupy the upper level.
 for(let j=0;j<4;j++){
   let x=19.038+j*2.806,z=9.088
   opening(x,-3.218,z,1.178,2.218,j>0,j===0)
   opening(x,-7.076,z-.037,1.033,1.891)
   if(!j||j===2){
    box(lint,x,-3.282,z+.473,2.851,.211,1.074)
    railing('tar',x,-3.192,z+.937,2.799,.967,11)
    for(let f of [-1,1])group(x+f*1.397,-3.178,z+.485,PI/2,()=>railing('tar',0,0,0,.987,.944,5))
    quad('tufa',[x-1.324,-1.032,z+1.105],[x+1.324,-1.032,z+1.105],[x+1.324,-.597,z-.011],[x-1.324,-.597,z-.011])
   }
 }
 box(lint,23.41,-3.541,9.168,11.928,.322,.444,'K')
 for(let x of [17.781,28.726])fall(x,-.427,9.093,7.818)
 for(let x of [1.051,1.673,2.04])box('tufa',x,-.413,5.536,.211,.826,10.221,'TB')
 // Close the rear eaves above the alley. These windows are set on the
 // north face looking toward the bell.
 group(4.317,-.064,.217,PI,()=>{
    for(let x of [-2.312,.111,2.298])opening(x,-2.93,.017,.857,1.796,x===.111)
    box(lint,0,-.271,.111,7.793,.18,.393)
 })
}
function timberLodge(){
 const r=2.123,D=2.037,b=3.304,h=b+.689
 group(25.818,0,.618,.028,()=>{
   // Upper service room sheathed in stained wood. Narrow grilles in
   // the shadow of the ridge and a ladder down to the tiled roof.
   box('roofEnamel',0,(b-.162)*.5,0,2*r,b+.196,D*2,'B')
   for(let j=0;j<4;j++)group(0,0,0,j*PI/2,()=>{
     let w=j%2?D:r,z=j%2?r:D
     let count=19
     for(let k=0;k<count;k++)tint(rand(.9,1.077),()=>box(k%4===2?'roofEnamel':'roofWalnut',0,.073+.141*k,z+.009,w*2-.043,.139,.038,'KT'))
     for(let f of [-1,1])box('tar',w*f,b/2,z,.083,b+.038,.086)
     box('louvre',0,b-.302,z+.014,w*2-.087,.511,.047)
     for(let k=0;k<3;k++)box('roofEnamel',0,b-.552+k*.263,z+.049,w*2,.048,.044,'KB')
     for(let k=-16;k<=16;k++)box('roofWalnut',w*k/17,b-.316,z+.058,.022,.487,.043,'K')
     if(j%2)tri('roofEnamel',[-w,b-.012,z],[w,b-.012,z],[0,h,z])
   })
   box('roofWalnut',0,.003,.001,r*2+.116,.177,D*2+.129)
   box('night',0,b-.793,D+.092,.662,1.156,.048)
   for(let f of [-1,1]){
     box('garnish',f*.378,b-.795,D+.135,.103,1.189,.124)
     rod('tar',[f*.315,.501,D+.721],[f*.315,2.651,D+.144],.032,5)
   }
   for(let i=0;i<9;i++)rod('tar',[-.331,.547+i*.231,D+.713-i*.063],[.331,.547+i*.231,D+.713-i*.063],.023,5)
   box('garnish',0,b-1.37,D+.143,.873,.086,.145)
   for(let j=0;j<2;j++)group(0,0,0,j*PI,()=>{
      let p=P(-r-.298,D+.347,b),q=P(r+.298,D+.347,b)
      let a=P(p[0],0,h),c=P(q[0],0,h)
      courses(p,q,a,c)
      eaves(p,q)
      rod('roofWalnut',p,a,.076,5)
      rod('roofWalnut',q,c,.076,5)
      quad('tar',...([p,a,c,q].map(x=>plus(x,[0,-.052,0]))))
   })
   ridge(P(-r-.343,0,h),P(r+.343,0,h))
 })
}


function courtSide(){
 // North wing terminating in a glazed lobby. The shallow pitched
 // covering returns towards the white gallery and the stair.
 const x0=6.397,x1=14.833
 block('sunstone',x0,x1,-8.918,-.096,-3.126,.349,'B')
 block('sunstone',2.113,23.439,-9.163,-3.851,-7.928,.27,'B')
 block('courtTile',2.141,23.496,-3.874,-3.688,-7.934,.279)
 box('tufa',6.279,-3.512,-3.902,.261,.46,8.216)
 box('tufa',2.125,-3.577,-3.736,.16,.452,8.292)
 box(lint,2.182,-3.266,-3.6,.334,.155,8.39)
 group(10.64,0,-3.122,PI,()=>{
   for(let x of [-2.918,-.041,2.855])opening(x,-3.03,.013,1.041,1.763,x<0)
   for(let x of [-3.91,3.923])fall(x,-.301,.007,3.432)
 })
 group(14.828,0,-.177,PI/2,()=>{
    box('tar',0,-1.093,.036,5.46,2.812,.081)
    box('outsideGlass',0,-1.074,.118,5.19,2.721,.039)
    for(let j=0;j<=10;j++)box('roofWalnut',.524*(j-5),-1.052,.156,.082,2.901,.131,'K')
    for(let j=0;j<4;j++)box('roofWalnut',0,-2.4+j*.92,.163,5.32,.082,.148,'K')
    box('twrAsh',0,-2.522,.229,5.771,.231,.194)
    for(let j=-3;j<=3;j++)box('tufa',j*.747,.339,.112,.616,.394,.09)
 })
 // Grey sloped sun shelter and its steel mullions.
 const X=16.612,Y=27.922,L=-7.027,F=1.787
 block('tufa',X+.239,Y-.222,-5.486,-.151,L+.246,F-.305,'B')
 for(let x of [18.115,20.787,23.46,26.132])opening(x,-2.939,F-.292,1.197,2.13)
 group(X+.249,-.031,-2.602,-PI/2,()=>{
   opening(-1.788,-2.958,.023,1.127,2.037)
   opening(1.47,-3.515,.023,1.036,2.474,false,true)
 })
 block('sunstone',X+.327,Y-.167,-14.31,-4.569,L+.322,4.062,'B')
 const west=P(X,F),east=P(Y,F),nw=P(X,L),ne=P(Y,L),r=P(X,-4.567,.813),s=P(Y,-4.567,.813)
 const G='plasticLight',rim='stoneRail'
 for(let [a,b,c,d,n] of [[west,east,r,s,14],[ne,nw,s,r,12]]){
   quad(G,a,b,d,c,1.21)
   for(let j=0;j<=n;j++){
     let A=interp(a,b,j/n),B=interp(c,d,j/n)
     rod(rim,A,B,.026,4)
   }
   for(let j=0;j<3;j++)rod(rim,interp(a,c,j/3),interp(b,d,j/3),.022,4)
   for(let [u,v] of [[a,b],[a,c],[b,d],[c,d]])rod('roll',u,v,.068,5)
 }
 tri('roofWalnut',nw,west,r)
 tri('plasticLight',east,ne,s)
 // Annex below the shelter and the narrow passage between it and the
 // row of new shutters. The structure on top is bolted to a metal deck.
 block('sunstone',23.618,29.507,-7.571,-.302,-2.67,3.681,'B')
   group(29.416,0,6.044,PI/2,()=>{for(let x of [-1.322,1.414])opening(x,-3.185,.041,1.083,2.1)})
 box('twrBand',26.31,-.11,.589,6.453,.252,5.023)
 box('plasticLight',26.883,.047,.641,5.938,.12,4.719)
 for(let i=0;i<3;i++){
   let z=.321+i*.746
   box('roofWalnut',25.852,-.517,z,4.232,1.271,.12)
 }
 timberLodge()
}
export function monasteryRoofs(){
 withSeed(128959,()=>zone('chapels',()=>tag('roof',()=>group(hx,eave,hz,A,()=>grain(1.899,()=>{
   range()
   courtSide()
   hips()
 })))))
}

