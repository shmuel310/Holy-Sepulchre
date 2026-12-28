import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {adamUV,photograph} from './adamRock.mjs'

const X=-4.164,Z=2.271
function oval(){
 const W=.404,H=.597
 function loop(rx,ry,z,r,m){
   grid(m,56,8,(u,v)=>{
     let a=tau*u,b=tau*v
     const n=unit([cos(a)/rx,sin(a)/ry,0])
     let P=[rx*cos(a)+n[0]*r*cos(b),ry*sin(a)+n[1]*r*cos(b),z+r*sin(b)]
     return [P,[n[0]*cos(b),n[1]*cos(b),sin(b)],u*PI,v*r*tau]
   })
 }
 function disk(m,rx,ry,z){
   grid(m,56,4,(u,v)=>{
     let t=u*tau
     return [[v*rx*cos(t),v*ry*sin(t),z],[0,0,1],v*cos(t),v*sin(t)]
   },true)
 }
 disk('night',W,H,.013)
 grid('darkGate',56,2,(u,v)=>{
    let a=tau*u
    return [[W*cos(a),H*sin(a),v*.057],[ -cos(a),-sin(a),0],u*3,v*.05]
 },true)
 loop(W,H,.043,.041,'adamOval')
 loop(W+.035,H+.035,.043,.011,'sacristy')
 loop(W-.034,H-.034,.046,.009,'karat')
 loop(W-.043,H-.043,.048,.005,'blackiron')
 let w=W-.032,h=H-.032
 for(let i=-2;i<=2;i++){
   let q=i*.144,y=h*sqrt(1-(q/w)**2)
   rod('iron',[q,-y,.028],[q,y,.028],.01,7)
   let a=i*.199,x=w*sqrt(1-(a/h)**2)
   rod('iron',[-x,a,.031],[x,a,.031],.009,7)
 }
 rod('silvered',[-w,0,.06],[w,0,.06],.008,6)
 rod('silvered',[0,-h,.06],[0,h,.06],.007,6)
 for(let f of [-1,1])for(let d of [-1,1]){
   // Reversing S scrolls in each quarter of the grille.
   let pts=Array.from({length:44},(_,j)=>{
     let r=j/43,t=r*tau*1.334
     return [d*(.142-(.137-.123*r)*cos(t)),f*(.15+(.175-.155*r)*sin(t)),.057]
   })
   coil('silvered',pts,.0072,6)
   sphere('karat',...pts[43],.01)
   let q=Array.from({length:37},(_,j)=>{
     let r=j/36,t=r*tau*1.19
     return [d*(.09+(.147-.136*r)*cos(t)),f*(.397+(.091-.084*r)*sin(t)),.057]
   })
   coil('karat',q,.006)
   sphere('karat',...q[36],.009)
   let v=Array.from({length:32},(_,j)=>{
     let r=j/31,t=r*tau*1.151
     return [d*(.271-(.09-.086*r)*cos(t)),f*(.203+(.083-.071*r)*sin(t)),.059]
   })
   coil('silvered',v,.006)
 }
}
function leaf(f){
 const d=.552
 box('walnut',f*d/2,.938,.031,d-.007,1.877,.05,'B')
 box('sacristy',f*.046,.936,.073,.078,1.864,.047)
 box('sacristy',f*.509,.934,.073,.082,1.864,.048)
 for(let [h,q] of [[.081,.162],[.539,.083],[1.092,.081],[1.816,.102]]){
   box('sacristy',f*.277,h,.074,.394,q,.053,'K')
 }
 for(let [h,q] of [[.33,.27],[.813,.353],[1.422,.462]]){
   const c=f*.276,w=.316
   let m='adamOval'
   box('sacristy',c,h,.061,w-.029,q-.031,.025,'K')
   for(let g of [-1,1]){
     box(m,c+g*(w-.023)/2,h,.074,.021,q,.013,'K')
     box('darkGate',c+g*w/2,h,.069,.012,q+.019,.017,'K')
     box(m,c,h+g*(q-.023)/2,.074,w-.026,.022,.012,'K')
     box('darkGate',c,h+g*q/2,.069,w+.009,.013,.019,'K')
     box('walnut',c+g*.192,h,.095,.009,q+.084,.009,'K')
   }
 }
 for(let y of [.26,.975,1.713])cyl('iron',.55*f,y-.058,.086,.016,.116,10)
 function crest(u){return 1.761-.029*cos(PI*u)}
 grid('sacristy',16,2,(u,v)=>{
    let x=.083+u*.396,y=mix(crest(u),1.827,v)
    return [[f*x,y,.105],[0,0,1],x,y]
 },f<0)
 const wave=Array.from({length:19},(_,j)=>[f*(.083+.396*j/18),crest(j/18),.105])
 coil('adamOval',wave,.007)
}
function door(){
 leaf(-1);leaf(1)
 for(let f of [-1,1]){
   box('sacristy',.581*f,.958,.039,.101,1.915,.108,'B')
   box('adamOval',.619*f,.936,.098,.019,1.872,.016)
   box('walnut',.637*f,.966,.05,.014,1.932,.076)
 }
 for(let [y,w,h,d,m] of [[1.892,1.236,.111,.107,'sacristy'],[1.947,1.278,.016,.128,'adamOval'],[1.969,1.319,.03,.151,'sacristy'],[1.999,1.344,.033,.18,'adamOval'],[2.024,1.382,.025,.195,'walnut']]){
   box(m,0,y,d/2-.009,w,h,d,'K')
 }
 for(let [cx,cy,r] of [[-.567,1.896,.042],[.567,1.896,.042],[0,1.895,.056]]){
    for(let j=0;j<8;j++){
      let t=j*PI/4
      ellipsoid('adamOval',cx+.49*r*cos(t),cy+.49*r*sin(t),.109,.205*r,.249*r,.011,8,4)
    }
    sphere('sacristy',cx,cy,.113,.29*r)
 }
 box('sacristy',0,.911,.107,.028,1.819,.034)
 // Escutcheon with a small ring
 rod('oxidised',[.059,.912,.086],[.059,.912,.119],.037,16,.033,true)
 sphere('bronze',.059,.913,.122,.021)
 coil('karat',Array.from({length:17},(_,j)=>[.059+.022*cos(j*PI/8),.887+.027*sin(j*PI/8),.143]),.004)
}
function panelIcon(x,y,w,h,k,rect){
 const silver=k==='adamGrace',border=silver?'whitegold':'walnut'
 group(x,y,.055,0,()=>{
   box(border,0,0,0,w,h,.059,'KF')
   panel(k,0,0,.031,w-.021,h-.021,.112,photograph('adamDoor',rect))
   for(let f of [-1,1]){
     box(border,w*f*.5,0,.024,.025,h+.024,.041,'K')
     box(border,0,h*f*.5,.024,w,.023,.041,'K')
     box('karat',f*(w-.021)*.5,0,.041,.004,h-.015,.006,'K')
     box('karat',0,f*(h-.021)*.5,.041,w-.012,.005,.005,'K')
   }
   coil('iron',Array.from({length:17},(_,j)=>[.012*cos(PI*j/8),.018*sin(PI*j/8)+h/2+.025,.028]),.002,4)
   sphere('bronze',0,h*.5+.043,.024,.011)
 })
}
function capital(f){
 const x=f*1.927
 group(x,0,.167,0,()=>{
   block('burn',-.245,.245,0,2.248,-.413,.098,'K')
   profile('dressing',0,.01,.144,[[0,.222],[.064,.222],[.107,.211],[.123,.178],[.135,.178],[.171,.191],[.184,.184],[.205,.151],[2.036,.149],[2.067,.158],[2.105,.165],[2.118,.154],[2.183,.166],[2.26,.234],[2.344,.235]],18)
   for(let j=-3;j<=3;j++){
     let t=j*.46
     let pt=(a,y,r)=>[sin(t+a)*r,y,.144+cos(t+a)*r]
     let p=pt(0,1.987,.152),q=pt(0,2.193,.217),h=pt(0,2.257,.253)
     let a=pt(.195,2.196,.168),b=pt(-.195,2.196,.168)
     tri('carving',p,a,q);tri('carving',p,q,b)
     tri('carving',a,h,q);tri('carving',q,h,b)
     rod('carving',p,q,.009,6,.012)
     rod('carving',q,h,.012,6,.023)
     sphere('dressing',...h,.026,8,5)
   }
   box('burn',0,2.358,.042,.598,.08,.689,'K')
   box('carving',0,2.411,.034,.634,.044,.741,'K')
 })
}
function light(){
 // Small coloured panes are held between bronze mullions
 profile('bronzeplate',0,0,0,[[0,.015],[.039,.012],[.092,.037],[.119,.019],[.185,.086],[.22,.101],[.246,.114],[.258,.121],[.299,.119],[.324,.14],[.35,.121]],24)
 for(let j=0;j<12;j++){
   let t=tau*j/12
   let p=(y,r)=>[r*sin(t),y,r*cos(t)]
   coil('karat',[p(.123,.026),p(.163,.065),p(.209,.097),p(.237,.115)],.007)
   sphere('karat',...p(.271,.132),.011,8,4)
 }
 ring(0,0,0,.119,8,j=>{
   let m=['vesselWarm','amber','vesselWarm','lapiscross'][j%4]
   panel(m,0,.49,0,.096,.324,.076)
   cyl('brass',.047,.329,.002,.0096,.333,8)
   archBand('karat',0,.599,.008,.039,.016,.012,0,9)
 })
 profile('bronzeplate',0,0,0,[[.641,.123],[.655,.131],[.679,.107],[.748,.027],[.797,.034],[.838,.012]],20)
 cyl('iron',0,.819,0,.004,.369,8)
 lamp(0,.532,0,1.83,.578,[1,.789,.578],.117)
}
function lining(){
 // Recess in the wall above the door. Both icons and the flowers
 // carved in the wooden frieze are separately modelled.
 block('adamWarm',-2.383,2.434,-.015,4.231,-.279,-.018,'B')
 // Slabs either side of the door and the keystone over the lintel.
 // A single continuous course crosses the top of the lintel.
 for(let f of [-1,1]){
   for(let j=0;j<7;j++){
     let h=.292,bs=ceil(rand(2.101,3.039)),w=1.138/bs
     for(let i=0;i<bs;i++){
       const x=f*(.632+(i+.5)*w)
       tint(rand(.86,1.099),()=>box('adamTan',x,(j+.5)*h,-.008,w-.0013,h-.0016,.039+rand(0,.016),'BK'))
     }
   }
 }
 grid('adamDoorWall',76,42,(u,v)=>{
   let x=mix(-1.74,1.74,u),y=mix(2.011,4.044,v)
   let p=[x,y,.024+.004*cos(24*u)*sin(v*15)]
   let target=[X-x,y,Z]
   // Clear the original metal frames and the tip of the lantern from
   // the upper surface. Both project farther forward than the stone.
   let [U,V]=adamUV('adamDoor',target)
   let px=U*1280,py=960*(1-V)
   if(y>3.635){
     let v=clamp((y-3.636)/.277)
     V=1-mix(py,284+27*(x-.66)**2,v)/960
   }
   return [p,[0,0,1],U,V]
 })
 group(.029,3.012,.024,0,oval)
 group(0,0,.046,0,door)
 panelIcon(-.938,2.535,.474,.546,'adamGrace',[349,508,445,625])
 panelIcon(1.117,2.445,.612,.681,'adamReturnIcon',[881,513,998,652])
 for(let f of [-1,1])capital(f)
 group(-1.105,1.483,.038,0,()=>{
   box('carving',0,0,-.018,.169,.257,.04,'KF')
   panel('wallScript',0,0,.004,.191,.277,.062,[.163,.087,.846,.869])
   panel('wallScript',-.14,.007,.003,.063,.189,.062,[.881,.211,.997,.629])
 })
}
function flags(){
 const rows=[-10.216,-9.599,-8.964,-8.396,-7.846,-7.243,-6.703,-6.04,-5.467,-4.863,-4.217,-3.576,-2.974,-2.242,-1.478,-.832,-.208,.444,1.04]
 for(let i=0;i<rows.length-1;i++){
   let x=rows[i],w=rows[i+1]-x
   let js=i<5?[-2.051,-1.568,-1.097,-.584,-.119,.379,.926,1.456]:[-2.423,-1.866,-1.258,-.702,-.186,.391,.987,1.593,2.337]
   for(let j=0;j<js.length-1;j++){
     let z=js[j],d=js[j+1]-z
     let m=i<6?'adamWarm':pick(['adamTawny','adamPaving','adamPaving','adamWorn','adamPaving'])
     let k=rand(.831,1.029),V=rand(.0036,.009)
     tint(k,()=>uv(rand(),rand(),()=>block(m,x+.0015,x+w-.0018,-.029,V,z+.0014,z+d-.0018,'B',.219)))
   }
 }
}
export function adamVestibule(){
 group(X,0,Z,PI,lining)
 group(X,0,-2.285,0,()=>{for(let f of [-1,1])capital(f)})
 northWall()
 group(-4.434,2.954,-.116,0,light)
 lamp(-4.238,2.907,1.12,1.381,.839,[1,.887,.741])
 flags()
}

function northWall(){
 // Rubble and dressed quoins below the northern web. No opening on
 // the plan between the aisle and the centre of the chapel.
 block('adamFacing',-6.779,-1.653,-.007,4.21,-2.558,-2.314,'B')
 for(let i=0;i<10;i++){
   let y=i*.397,x=-6.931
   for(let j=0;x< -1.765;j++){
     let w=min(-1.734-x,j==0&&i%2?.293:rand(.424,.798))
     let d=rand(.073,.113),z=-2.345+d/2
     uv(rand(),rand(),()=>tint(rand(.863,1.055),()=>box(i>=6?'adamGrey':'adamFacing',x+w/2,y+.197,z,w-.002,.396,d,'K')))
     x+=w
   }
 }
 group(-4.152,2.265,-2.217,0,()=>{
   for(let j=0;j<17;j++){
    tint(rand(.861,1.012),()=>archBand('adamFacing',0,0,0,1.708,.184,.094,0,3,(j+.011)/17,(j+.989)/17,'K'))
   }
 })
}

