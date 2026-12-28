import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {faceX as W,northEdge as J,backWall as end,calHeight as H,southAxis as Z,southArch as G,N,S,curve,treadArcs,northTop,southTop} from './calvaryFrame.mjs'
// In plan the projecting treads are neither semicircles nor simple
// quarter circles. A curved region fades to a straight near the jamb.
const ch=H/S.n,nh=H/N.n
function rim(path,Y,g=1,dark=false){
 let dx,dz,L=0
 for(let i=1;i<path.length;i++){
   let [x,z]=path[i-1],[X,W]=path[i],l=hypot(X-x,W-z)
   if(l<.012)continue
   let t=atan2(z-W,X-x)
   group((X+x)*.5,Y,(z+W)*.5,t,()=>{
      let h=rand(.003,.009)
      box('calEdge',0,.0005,-.014,l+.009,.009,.029,'B')
      if(dark||g>0)box('calGrey',0,h-.021,-.014,l+.003,.024,.044,'B')
      if(i%3===0&&g>0)cyl('bronze',0,.005,-.012,.0045,.0021,7)
      if(i%4===2){
        let d=rand(.002,.006)
        box('calGrey',0,-g*.023,.003,d,.038*g,d,'K')
      }
   })
   L+=l
 }
}
function bottom(){
 const m='calStep'
 for(let i=0;i<5;i++){
   const p=[],Y=(i+1)*ch
   for(let j=0;j<=28;j++)p.push(curve(i,j/28))
   p.push([p.at(-1)[0],end+.037])
   let loop=[...p,[W+.064,end+.037]]
   tint(rand(.963,1.071),()=>uv(rand(),rand(),()=>{
     poly(i>3?'calWorn':m,loop,Y-ch-.037,Y-.027,'B')
     poly('calPaper',loop,Y-.027,Y,'B')
   }))
   rim(p,Y)
   // Worn, irregular vertical bedding joints between the stones.
   for(let j of [4,9,14,18,23,27]){
      let k=j+floor(rand(-1,1.77))
      let [u,v]=p[k]
      let delta=unit([p[k+1][0]-p[k-1][0],0,p[k+1][1]-p[k-1][1]])
      let a=[u-delta[2]*.001,Y-.009,v+delta[0]*.001],b=plus(a,[.004,-ch+.013,-.005])
      rod('calGrey',a,b,.0026,4)
      rod('calGrey',a,[a[0]+.081*delta[2],Y+.0003,a[2]-.081*delta[0]],.0027,5)
   }
 }
 let p=[[W+.046,Z-.406],[W-.227,Z-.403],[W-.252,Z-.031],[W-.219,Z+.584],[W-.037,Z+.93],[W+.058,end+.029]]
 poly(m,p,ch*5-.031,ch*6,'B')
 rim(p.slice(0,5),ch*6)
 rod('calEdge',[W-.098,ch*6+.001,Z-.396],[W-.098,ch*6+.001,Z+.715],.013,7)
}
function spiral(){
 let z=Z
 // Three slightly skewed straight treads inside the arched opening.
 for(let j=0;j<3;j++){
   let Y=(7+j)*ch,x=mix(W+.041,S.x,j/3)
   let p=[[x,z-.556],[x-.027,z+.11],[x+.031,z+.551],[x+.088,z+.929],[x+.273,z+.927],[x+.192,z-.558]]
   uv(rand(),rand(),()=>poly('calWorn',p,Y-.948,Y,'B'))
   if(j===0)rim(p.slice(0,3),Y,.842)
   for(let u of [-.229,.178])box('calGrey',x-.023,Y-.115,z+u,.012,.205,.004)
 }
 // Winders wrap around the corner pilaster. The tread ends run right
 // to the returning walls, including the blind corners.
 const a=i=>atan2(1.508*i,1.508*(5-i)),X=S.x,b=S.z
 const f=(i,dist=.025)=>{
   let r=a(i),q=min((end-b+.051)/max(.00001,cos(r)),1.516/max(.00001,sin(r)))
   return [X+(q+dist)*sin(r),b+(q+dist)*cos(r)]
 }
 for(let i=0;i<5;i++){
   let h=ch*(10+i),p=[f(i),...(i===2?[[X+1.55,end+.033]]:[]),f(i+1),[X-.031,b-.024]]
   tint(rand(.89,1.071),()=>uv(rand(),rand(),()=>poly('calStep',p,h-.813,h,'B')))
   rim([[X+.147*sin(a(i)),b+.147*cos(a(i))],f(i)],h,.735)
 }
 const r=.176
 cyl('calPink',X,.21,b,r,4.436,22)
 for(let i=0;i<5;i++){
   let v=b-i*S.t,Y=(15+i)*ch
   box('calWorn',X+.717,Y-.542,v-.132,1.596,1.078,.271,'B')
   for(let j=0;j<3;j++){
      uv(rand(),rand(),()=>tint(rand(.904,1.037),()=>box('calStep',X+.246+j*.488,Y-.118,v-.122,.486,.241,.249,'BKLRT')))
   }
   box('calGrey',X+.699,Y-.006,v-.127,1.582, .016,.263,'B')
   box('calEdge',X+.699,Y+.001,v-.046,1.536,.0071,.039)
 }
 const tx=X+1.377
 let rail=[[W+.269,2.524,Z+.475],[W+.424,2.679,Z+.663],[W+.791,2.893,Z+.808],[tx,3.561,Z+.827],[tx,3.698,Z+.423],[tx,3.886,b+.434],[tx,4.344,b+.013],[tx,H+.951,southTop-.034]]
 coil('calCast',rail,.029,10)
 for(let [i,j,q] of [[1,2,.416],[2,3,.884],[4,5,.491],[5,6,.486],[6,7,.42],[6,7,.834]]){
   let p=interp(rail[i],rail[j],q),s=i<3?[0,-.045,.29]:[.118,-.065,0]
   rod('calCast',p,plus(p,s),.016,8)
 }
 // Brass guard at the landing. Leave the full width open at the head.
 for(let [m,t] of [['calPink',.044],['calApricot',.838]])box(m,X-.079,H+t,b-.459,.121,.073,1.363)
 for(let i=0;i<7;i++)baluster('calPillar',X-.082,H+.071,b+.14-i*.199,.742,.068,12)
 for(let sign of [-1,1]){
   let p=[X-.077,H,b-.461+sign*.669]
   profile('calPillar',...p,[[0,.073],[.081,.088],[.153,.058],[.804,.057],[.878,.089],[.914,.054]],12)
   sphere('calPillar',p[0],H+.942,p[2],.072,10,7)
 }
}
function north(){
 let {x,z,t,n,r}=N
 for(let i=0;i<n;i++){
   let Y=nh*(i+1),a=z+t*i
   // Return past the tablet on entrance level. The lowest three steps
   // flare out into the transept and are visible from the anointing stone.
   let s=i<3?3-i:0,left=x-r-.939*s/3
   if(s){
     let p=[[x+r+.041,a],[left+.238,a],[left+.061,a+.068],[left,a+.22],[left,J+.057],[x+r+.041,J+.057]]
     poly('calStep',p,Y-nh-.233,Y,'B')
     poly('calPaper',p,Y-.036,Y,'B')
     rim(p.slice(0,5),Y,.848)
   }else{
     box('calWorn',x,Y-.164,a+t*.5,r*2+.061,.329,t+.004,'LRT')
     box('calPaper',x,Y-.018,a+t*.5,2*r+.01,.036,t+.008,'BLR')
     box('calGrey',x,Y+.001,a+.055,1.068,.006,.033,'B')
     box('calEdge',x,Y+.002,a+.064,1.037,.004,.023,'B')
   }
 }
 // Closed striking line and soffit below the upper flight.
 let u=z+3*t,v=northTop+.074
 for(let l of [-1,1]){
   let px=x+l*r
   let p=(z,dy)=>[px,(z-N.z)/t*nh+dy,z]
   quad('calPlaster',p(u,-.228),p(v,-.228),p(v,.012),p(u,.012))
   let v0=J+.08,v1=northTop+.011
   let w=(k,dy)=>{let p0=p(k,dy);p0[0]-=l*.098;return p0}
   let rail=[w(v0,1.099),w(v1,1.099),w(v1+.208, .941)]
   coil('brass',rail,.036,10)
   for(let j=0;j<4;j++){
      let a=mix(v0+.119,v1-.074,j/3),b=w(a,1.091),D=[px+l*.018,b[1]-.08,b[2]]
      rod('brass',b,plus(b,[0,-.073,0]),.021,8)
      rod('brass',plus(b,[0,-.073,0]),D,.019,8)
      rod('karat',plus(D,[-.049*l,0,0]),D,.046,10,.047,true)
   }
 }
 let D=x-r,R=x+r,h0=nh*3-.228,h1=nh*(v-N.z)/t-.228
 quad('adamGrey',[D,h1,v],[D,h0,u],[R,h0,u],[R,h1,v])
 // The first arch precedes two lighter ribs, lower down than the crest
 // of the upper passage. The handrail passes cleanly under both.
 const y=2.648
 archWall('calPink',x,-.002,J+.107,1.862,4.365,.204,r,y,0,32,'B')
 frame('calApricot',x,.625,J-.022,r,2.024,.164,.065,0,24)
 for(let i=0;i<9;i++){
   tint(rand(.84,1.077),()=>archBand(i%2?'calPink':'calApricot',x,y,J-.065,r,.156,.043,0,4,(i+.003)/9,(i+.997)/9,'TK'))
 }
 // The intrados rises with the stair beneath the open top half of the landing.
 const low=J+.20,high=J+1.079
 for(let i=0;i<3;i++){
   let a=mix(low,high,i/3),b=mix(low,high,(i+1)/3),y=3.106+i*.371
   archWall('calApricot',x,y-.025,(a+b)/2,2*r+.112,H-y+.023,b-a+.004,r-.009,.025,0,32,'B')
 }
 for(let f of [-1,1]){
    let X=x+f*(r+.081)
    block('calPink',X-.084,X+.084,.668,H,J+.092,12.337)
    block('calPink',X-.084,X+.084,3.361,H,12.331,northTop+.067)
    for(let j=0;j<7;j++){
      let y=1.138+j*.484,z1=J+.09,z2=min(northTop+.035,z+(y+.264)/nh*t)
      if(y<3.124)z2=min(z2,12.336)
      if(z2<=z1)continue
      let n=ceil((z2-z1)/.93)
      for(let k=0;k<n;k++){
        let dz=(z2-z1)/n
        uv(rand(),rand(),()=>tint(rand(.835,1.094),()=>box('calPink',X-f*.088,y+.241,z1+dz*(k+.5),.018,.479,dz-.003,'TB')))
      }
    }
 }
 // Upper sill follows three sides of the stairwell.
 for(let [a,b] of [[x-r,x+r],[x+r,x+r]]){
    let isSide=a===b,j=isSide?1:0
    link(a,11.279,b,isSide?northTop-.052:11.279,(w)=>{
       for(let p of [-1,1])cyl('calPillar',p*w*.5,H-.028,0,.086,.958,16)
       for(let y of [.047,.829])box('calPink',0,H+y,0,w,.085,.163)
       for(let i=0,n=ceil(w/.204);i<n;i++)baluster('calPink',w*((i+.5)/n-.5),H+.068,0,.719,.068,12)
    })
 }
 lamp(x,2.663,J+.482,1.039,.723,[1,.711,.417])
 lamp(x,H-.5,J+1.953,1.613,1.079,[1,.86,.709])
}
export function calvaryStair(){withSeed(22740965,()=>grain(.382,()=>{
   bottom();spiral();north()
   lamp(21.793,2.059,20.562,2.388,1.03,[1,.915,.753])
   lamp(24.395,3.357,20.739,1.873,.927,[1,.846,.673])
   lamp(24.794,5.06,19.594,2.087,.869,[1,.878,.749])
}))}
