import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {low,high,entranceX,entranceZ,exitX,exitZ,exitSlope,exitLevel,stairZ,stairWidth,turnX,turnWidth,footX,lastX,rises,rise,tread,footY,treadX} from './passageFrame.mjs'
import {fabric,smooth,hammerStone} from './courtKit.mjs'
// Both chapels are represented in the local frame of their carved screen.
// +x towards the south, +z towards the viewer, y above the local floor.
const plaster='angelPlaster',rib='angelRib',worn='angelWear'
function wave(x,y,z){
 return .0084*sin(x*4.3+z*3.147+sin(y*3))+.0032*cos(z*6+y*9+sin(x*14))+.0019*sin((x-z+y)*21)
}
export function wall(m,l,r,b,t,z=0,relief=1){
 const n=ceil((r-l)/.134),k=ceil((t-b)/.141)
 if(n<1||k<1)return
 fabric(m,n,k,(u,v)=>{
   const x=mix(l,r,u),y=mix(b,t,v)
   let w=.016+wave(x,y,z)+.004*cos(y*1.8+x*7)
   return [x,y,z+relief*w]
 },([x,y])=>[x,y])
}
// Four intersecting webs. The rise at every point on a diagonal is
// identical on both sides. A second moulding follows the transverse arches.
function bay(m,x,z,w,d,spring,rise,pointed,rough=1){
 let q=(pointed? .142:0),peak=archRise(1,q)
 group(x,spring,z,0,()=>{
   for(let i=0;i<4;i++){
    let W=(i%2?d:w)/2,D=(i%2?w:d)/2
    group(0,0,0,i*PI/2,()=>{
     fabric(m,56,max(14,ceil(D/.124)),(s,t)=>{
       const [a,b]=arc(1,q,s),u=W*a,y=b*rise/peak
       let v=D*mix(abs(a),1,t)
       let sink=t*(1-t)*.227*(1-abs(a))+.081*(1-abs(a))*sin(PI*t)
       return [u,y+sink+rough*.007*sin(t*PI)*cos(11*u+4*v),v]
     },([a,b,c],s,t)=>[s*W*PI,c],true,.36)
    })
   }
 })
}
function collar(x,y,z,w,h,q,upper){
 let r=w/2
 let s=h/archRise(r,q)
 const bands=upper?[
  [-.164,.062,'angelRib',.125],[-.102,.084,'angelRib',.152],[-.018,.056,'angelWear',.169],
  [.038,.096,'angelRib',.183],[.134,.04,'angelWear',.17],[.174,.022,'angelRib',.132]
 ]:[[-.094,.122,worn,.106],[.028,.059,plaster,.089],[.087,.057,rib,.065]]
 function pt(R,u,offset){
   let [a,b]=arc(R,q,u)
   return [x+a,y+b*s,z+offset]
 }
 let end=-.02
 for(let [off,width,m,l] of bands){
   let a=r+off,b=r+off+width
   for(let sign of [-1,1]){
    fabric(m,52,2,(u,t)=>pt(mix(a,b,t),u,sign*l),([x,y,z],s,t)=>[s*r*PI,t*width],sign>0)
    fabric(m,52,2,(u,t)=>pt(a,u,sign*mix(end,l,t)),([x,y,z],s,t)=>[s*r*PI,z],(l>end)!=(sign>0))
   }
   end=l
 }
 if(upper){
   for(let j=0;j<25;j++){
    let u=(j+.42)/25,a=pt(r-.141,u,.007)
    if(j%3===0){
     let v=pt(r-.189,u,.007)
     rod('iron',a,v,.012,7)
     sphere('iron',...v,.018,7,5)
    }
   }
 }
}
function bracket(x,y,z,sign){
 group(x,y,z,sign*PI*.5,()=>{
  let sections=[[-.687,.006],[-.626,.102],[-.58,.134],[-.501,.14],[-.478,.172],[-.464,.173],[-.446,.164],[-.425,.186],[-.391,.169],[-.283,.212],[-.25,.24],[-.206,.247],[-.18,.23],[-.132,.279],[-.106,.279]]
  profile(rib,0,0,.01,sections,22,-PI*.5,PI)
  for(let k=-3;k<=3;k++)group(0,0,.008,k*.361,()=>{
    rod(worn,[0,-.437,.178],[0,-.262,.228],.019,7,.029)
    sphere(rib,0,-.26,.231,.031,7,4)
   })
  for(let k=-2;k<=2;k++)group(0,0,.011,k*.521,()=>{
     let p=[0,-.265,.226]
     rod(rib,p,[0,-.131,.307],.04,6,.051)
     box(rib,0,-.134,.291,.085,.062,.083)
  })
  for(let [b,w,d,h] of [[-.11,.571,.31,.066],[-.067,.629,.343,.041],[-.022,.616,.334,.076],[.039,.661,.367,.073]]){
    box(rib,0,b,d*.5,w,h,d+.052,'K')
  }
 })
}
export function lowerCrown(){
 // The high arch and scuffed plaster of the east end follow Fallaner
 // P023. A bore and two narrow lights occur high in the spandrel.
 const W=low.south-low.north,D=low.east-low.west,X=(low.north+low.south)/2-low.origin
 const Y=4.746,H=3.187,q=.098
 bay('angelOld',X,D*.5,W,D,Y,H,q,1.75)
 collar(X,Y,.104,W-.136,H-.166,q,false)
 for(let i of [-1,1]){
    group(X+i*W*.5,Y,D*.5,-i*PI*.5,()=>collar(0,0,.106,D-.127,H-.071,.03,false))
 }
 // Openings on the east wall are separate so that the vault and
 // the turn of the stair can be inspected from the upper threshold.
 block('angelOld',X-W*.5,X+W*.5,7.038,8.26,-.231,0,'B')
 block('angelOld',X-W*.5,-.365,4.911,7.049,-.231,0,'BT')
 block('angelOld',-.15,1.546,3.194,7.049,-.224,.001,'BT')
 block('angelOld',-.369,-.148,4.374,6.65,-.233,.001,'BT')
 block('angelOld',-.37,-.144,7.021,7.06,-.235,.003,'T')
 block('angelOld',1.541,1.944,5.619,7.058,-.231,.001,'BT')
 block('angelOld',1.542,1.944,3.147,4.59,-.231,.001,'B')
 block('angelOld',1.94,X+W*.5,3.118,7.059,-.231,.001,'BT')
 block('angelOld',-2.823,-.364,3.169,4.929,-.226,0,'BT')
 for(let [x,y,w,h] of [[-.258,6.842,.218,.392],[1.749,5.103,.422,1.059]]){
    box('night',x,y,-.336,w+.057,h+.069,.117)
    for(let s of [-1,1]){
      box(worn,x+s*(.5*w+.045),y,-.112,.111,h+.193,.265)
      box(rib,x,y+s*(.5*h+.04),-.119,w+.089,.087,.35)
    }
    if(w>.3){
     panel('angelDay',x,y,-.248,w*.92,h*.93)
     for(let i=-1;i<=1;i++)box('iron',x+.103*i,y,-.159,.012,h+.012,.02)
     lamp(x,y,.179,2.697,.474,[.671,.833,1],.462)
    }
 }
}
export function upperCrown(){
 const W=high.south-high.north,D=high.east-high.west,X=(high.south+high.north)/2-high.origin
 const Y=3.186,H=1.939
 const bays=[.006,3.547,7.331,11.052,D]
 for(let j=1;j<bays.length;j++){
   let a=bays[j-1],b=bays[j]
   bay(plaster,X,(a+b)*.5,W,b-a,Y,H,.16)
 }
 for(let j=0;j<bays.length;j++){
   let z=bays[j]
   if(j===0)z=.196
   if(j===4)z=D-.173
   collar(X,Y,z,W-.216,H-.079,.152,true)
   for(let s of [-1,1])bracket(X+s*W*.5,Y,z,-s)
 }
}
