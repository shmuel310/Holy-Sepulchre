import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {adamUV,photograph} from './adamRock.mjs'

// The clover ends of the cross, both in wood and in the square marble panels.
function scroll(x,y,z,r,m){
 const points=(f,j,t)=>{
   let a=j*PI/2,l=1-t,angle=t*PI*1.648
   let U=f*r*(.305-(.251*l+.049)*cos(angle))
   let V=r*(.533+(.325*l+.06)*sin(angle))
   return [x+U*cos(a)-V*sin(a),y+U*sin(a)+V*cos(a),z]
 }
 for(let j=0;j<4;j++){
   for(let f of [-1,1]){
     let trail=Array.from({length:17},(_,k)=>points(f,j,k/16))
     coil(m,trail,.058*r,5)
     sphere(m,...trail[16],.069*r,7,5)
   }
   rod(m,[x,y,z],[x+r*.92*cos(j*PI/2),y+r*.92*sin(j*PI/2),z],r*.077,7,r*.058)
 }
}
function carven(y,x,z){
 const w=.48,h=.466
 // A shallow cast relief. Rings on the smaller roundels enclose
 // alternating whorls and eight-leaf stars.
 const H=(u,v)=>{
   const a=abs(u),b=abs(v),r=hypot(u,v),q=hypot(a-.315,b-.315),t=atan2(b-.315,a-.315)
   const peak=(l,w)=>max(0,1-(l/w)**2)
   let band=max(peak(r-.447,.033),peak(r-.412,.014),peak(a+b-.749,.043),peak(q-.23,.032))
   let motif=u*v>0?sin(4*t)**2:(.5+cos(9*t-19*q)*.5)
   return .0033*(r<.416?1:0)+.0068*band+.0061*motif*peak(q-.122,.098)
 }
 grid('adamCarve',62,62,(u,v)=>{
   const a=2*u-1,b=2*v-1,d=.022
   let n=unit([(H(a-d,b)-H(a+d,b))/(d*w),(H(a,b-d)-H(a,b+d))/(d*h),1])
   return [[x+w*(u-.5),y+h*(v-.5),z+H(a,b)],n,(x<0?mix(279.2,429.6,u):mix(861.9,1009.1,u))/1280,1-(x<0?mix(736.6,595.5,v):mix(738.6,598.3,v))/853]
 })
 tint(.631,()=>scroll(x,y,z+.014,.087,'anointcream'))
}
function post(x,outer){
 const z=0,y=.839,w=outer?.159:.163
 box('ivory',x,.02,z,.263,.056,.225,'B')
 box('sugar',x,.052,z,.208,.019,.194,'B')
 box('sugar',x,(y+.059)*.5,z,w,y-.059,.165,'B')
 ellipsoid('sugar',x,y,z,.076,.077,.076,18,5,0,PI/2)
 function across(y,rr,zz,q,bead,m){
   const path=[]
   for(let i=-7;i<=7;i++)path.push([x+rr*(i/7),y+q*(i/7)**2,zz])
   coil(m,path,bead,5)
 }
 across(.759,.052,.084,.015,.003,'column')
 across(.74,.028,.087,.008,.006,'ivory')
 for(let f of [-1,1]){
   box('ivory',x+f*.046,.453,.087,.011,.594,.012,'K')
   box('crema',x+f*.032,.451,.087,.007,.552,.007,'K')
   box('sugar',x+f*.022,.45,.086,.009,.567,.009,'K')
   box('sugar',x+f*.062,.448,.085,.02,.662,.005,'K')
 }
 box('crema',x,.17,.084,.068,.006,.008)
 box('sugar',x,.15,.084,.109,.011,.011)
}
function wing(x,f){
 post(f*1.396,true);post(f*.477,false)
 box('ivory',x,.023,0,.856,.053,.157,'B')
 box('adamFrame',x,.444,-.019,.768,.785,.085,'B')
 box('adamFrame',x,.447,.03,.766,.785,.053,'FBK')
 // Four mitred steps leading inwards to the relief
 for(let [w,h,z,W,H,Z,m] of [[.382,.392,.057,.279,.269,.057,'adamFrame'],[.279,.269,.057,.268,.258,.044,'adamFrame'],[.268,.258,.044,.258,.252,.044,'anointcream'],[.258,.252,.044,.248,.24,.051,'adamFrame'],[.248,.24,.051,.239,.232,.039,'anointcream']]){
   const p=(i,w,h,z)=>[x+([-1,1,1,-1][i])*w,.447+([-1,-1,1,1][i])*h,z]
   for(let i=0;i<4;i++){
     let j=(i+1)%4
     quad(m,p(i,w,h,z),p(j,w,h,z),p(j,W,H,Z),p(i,W,H,Z),.12)
   }
 }
 carven(.447,x,.039)
}
function shutter(f){
 const n=28,start=.009,end=.354
 function crest(x){
   let t=clamp((x-.034)/.307)
   return .833+.273/(1+pow(t/max(.0001,1-t),1.762))
 }
 function head(t,d,z){
   let x=mix(start,end,t)
   return [f*x,crest(x)-d,z]
 }
 function face(a,b,offset0,offset1,z0,z1,m){
   grid(m,n,1,(t,s)=>{
    let v=mix(a,b,t),x=mix(start,end,v),y=crest(x),slope=(crest(x+.002)-crest(x-.002))/.004
    let normal=unit([slope*f*(z0-z1),z1-z0,offset0-offset1])
    return [head(v,mix(offset0,offset1,s),mix(z0,z1,s)),normal,t*.38,y-s*(offset1-offset0)]
   },f>0)
 }
 grid('carvedGate',n,5,(u,v)=>{
   let [x,y,z]=head(u,.063,.016)
   return [[x,mix(.126,y,v),z],[0,0,1],x,.72*v]
 },f<0)
 grid('darkGate',n,4,(u,v)=>{
   let [x,y,z]=head(u,0,-.029)
   return [[x,mix(.126,y,v),z],[0,0,-1],x,v]
 },f>0)
 face(0,1,0,0,-.029,.027,'carvedGate')
 face(0,1,.004,0,.032,.027,'carvedGate')
 face(0,1,.05,.004,.032,.032,'carvedGate')
 face(0,1,.059,.05,.014,.032,'darkGate')
 for(let x of [.028,.332]){
   let y=crest(x)-.038
   box('carvedGate',f*x,(y+.126)*.5,.004,.042,y-.126,.059,'KT')
   box('darkGate',f*(x+(x<.2?.021:-.021)),(y+.126)*.5,.018,.006,y-.126,.011,'KT')
 }
 box('carvedGate',f*.18,.151,.001,.344,.05,.06,'K')
 rod('darkGate',[f*.18,.608,.013],[f*.18,.608,.02],.102,28,.1,true)
 rod('carvedGate',[f*.18,.608,.02],[f*.18,.608,.023],.097,28,.095,true)
 scroll(f*.18,.608,.024,.094,'darkGate')
 for(let h of [.21,.678]){
   cyl('blackiron',f*.36,h-.051,.022,.0126,.102,9)
   for(let u of [-1,1])box('blackiron',f*.369,h+.032*u,.011,.042,.021,.016)
 }
 box('darkGate',f*.381,.442,-.011,.036,.732,.067)
}
function rosette(){
 let x=0,y=1.19
 box('carvedGate',.028,1.123,-.018,.04,.088,.048)
 rod('carvedGate',[x,y,-.042],[x,y,.04],.092,32,.092,true)
 rod('darkGate',[x,y,.04],[x,y,.042],.084,32,.083,true)
 grid('carvedGate',80,10,(u,v)=>{
    const t=tau*u, R=.083*v
    let z=.043+.013*sin(t*4)**2*sin(PI*v)
    return [[x+cos(t)*R,y+sin(t)*R,z],unit([.55*sin(t)*sin(8*t),-.55*cos(t)*sin(8*t),1]),u,v]
 },true)
 sphere('carvedGate',x,y,.046,.009)
}
function gate(){
 group(-1.443,0,.001,-PI/2,()=>{
   for(let f of [-1,1]){wing(.937*f,f);shutter(f)}
   rosette()
 })
}
function damask(){
 // A folded corner follows a longer diagonal than the straight hem.
 const points=[[-.782,1.111,-.646],[-.799,1.118,.634],[.136,1.14,.616],[.087,1.136,-.616]]
 const sample=(u,v)=>interp(interp(points[0],points[1],u),interp(points[3],points[2],u),v)
 grid('damask',16,12,(u,v)=>{
   let p=sample(u,v);return [p,UP,(302+248*u)/1280,1-(526-47*v)/855]
 })
 grid('plateGlass',12,8,(u,v)=>{
   let p=sample(u,v);p[1]+=.009;return [p,UP,u,v]
 })
 function hem(k,u,v){
   let p=interp(points[k],points[(k+1)%4],u),a=2*u-1,t=(k+u)*tau/4
   let q=unit([-.296*p[0]-.111,0,p[2]*.178])
   let F=pow(abs(a),14)
   let d=sin(v*PI/2)*(.021+.132*F)+v*(.014*sin(18*t)+.007*sin(29*t+.82*v)+.008*cos(12*t))
   return plus(p,[d*q[0],-v*(.218+.089*F+.011*cos(11*t)),d*q[2]])
 }
 for(let k=0;k<4;k++){
   const a=points[k],b=points[(k+1)%4],N=unit(crossP(UP,minus(b,a)))
   rod('blackH',plus(a,[0,.006,0]),plus(b,[0,.006,0]),.0052,6)
   grid('damask',42,10,(u,v)=>{
    let P=hem(k,u,v), A=minus(hem(k,u+.0002,v),hem(k,u-.0002,v)),B=minus(hem(k,u,v+.0002),hem(k,u,v-.0002))
    let UV=k==0?[(245+448*u)/1280,1-(mix(452+41*u,514+76*u,v))/855]:[(316+351*u)/1280,1-mix(467+29*u,527+62*u,v)/855]
    return [P,unit(crossP(B,A)),...UV]
   },true)
   for(let v of [1,.793])coil(v==1?'gold':'bronzeplate',Array.from({length:43},(_,i)=>hem(k,i/42,v)),v==1?.0044:.002,4)
 }
 profile('adamFrame',-.316,.016,-.014,[[0,.223],[.043,.223],[.076,.195],[.946,.195],[.975,.214],[.988,.263],[1.03,.263]],24)
 box('walnut',-.334,1.03,0,.826,.075,1.081,'T')
}
function base(){
 // The photographs show small offerings under a horizontal cover.
 grid('adamNotes',32,12,(u,v)=>{
    let a=u*PI,p=[-.151+1.541*v*sin(a),.08,-.008+1.473*v*cos(a)]
    return [p,UP,(863-489*v*sin(a))/1280,1-(531-389*v*cos(a))/853]
 },true)
 for(let i=0;i<90;i++){
   let a=rand(.07,2.991),r=rand(.92,1.44)
   group(-.12+r*sin(a),rand(.08,.107),r*cos(a),rand(-PI,PI),()=>{
     tint(rand(.63,1.05),()=>box(pick(['chalk','ivory','amberstone','chalk']),0,0,0,rand(.047,.104),.005,rand(.026,.062),'B'))
   })
 }
 for(let r of [1.451,1.472])tube('bronze',-.115,.107,-.008,r,r,.074,48,'',0,PI)
 disk('plateGlass',-.115,.169,-.008,1.459,48,true,0,0,PI,.171)
 for(let f of [-1,1])box('bronze',-.115,.141,.741*f,.027,.041,1.467)
}
export function adamGate(){
 base();damask();gate()
}
