import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {readFileSync} from 'node:fs'
// Calvary panel coordinates in the elevation used for the camera solve.
// One unit here corresponds to 1/240 m. The springing is offset slightly
// from the vertical axis of the cross.
const brass='calBrass',sun='golSun',ag='crownAg',dark='deepgold',lip='golLip',edge='latDark'
const ctr=14.246,apex=515,spring=446,radius=420,bed=6.392
const col=x=>(x-515)/240,H=y=>6.5+(420-y)/240
const G=readFileSync(new URL('repousse.bin',import.meta.url))
const px=(x,y)=>G[clamp(floor(y),0,249)*320+clamp(floor(x),0,319)]/255
function val(x,y){
  let u=(x-68)*320/890-.5,v=(y-6)*250/695-.5
  return mix(mix(px(u,v),px(u+1,v),u-floor(u)),mix(px(u,v+1),px(u+1,v+1),u-floor(u)),v-floor(v))
}
function beaten(u,v){
 let x=col(u),y=H(v),lift=val(u,v),d=.0121*(lift-.321)+.00159*sin(u*.535+v*.027)*cos(v*.54+u*.013)
 let a=val(u+3,v)-val(u-3,v),b=val(u,v+3)-val(u,v-3)
 let n=unit([-.395*a-.024*cos(u*.535)*cos(v*.54),.397*b+.02*sin(u*.535)*sin(v*.54),1])
 return [[x,y,d],n,(u-68)/890,1-(v-6)/695]
}
function skin(){
 // The slight displacement suggests chasing. It is derived from the
 // variation in reflected light and is not measured repoussé depth.
 tint(1.402,()=>grid('golScreen',235,122,(u,v)=>beaten(apex-radius+2*radius*u,mix(665,spring,v))))
 tint(1.415,()=>grid('golScreen',211,106,(u,v)=>{
    let a=mix(PI,0,u),r=radius*v
    return beaten(apex+r*cos(a),spring-r*sin(a))
 },true))
}
function straight(a,b,c,d,w,heavy=true){
 let x=col((a+c)*.5),y=H((b+d)*.5),vert=a===c,l=hypot(a-c,b-d)/240
 let on=(m,yaw,height,size,depth,extra=0)=>{
   const X=x+(vert?yaw:0),Y=y+(vert?0:yaw),L=l+extra
   box(m,X,Y,height,vert?size:L,vert?L:size,depth,'K',.147)
 }
 on('darkOak',0,.006,w+.008,.021)
 on(dark,0,.017,w,.01)
 on(brass,0,.022,w*.912,.009)
 on(sun,0,.028,w*.657,.01)
 on(lip,0,.035,w*.415,.009)
 for(let f of [-1,1]){
   on(lip,w*.433*f,.026,w*.081,.011)
   on(dark,.302*w*f,.033,w*.036,.004)
   if(heavy)on(sun,.184*w*f,.039,w*.09,.007)
 }
 if(!heavy)return
 on('whitegold',0,.042,w*.16,.002)
 for(let j=0;j<2;j++){
   const pos=(j?.5:-.5)*(l-.017)
   let X=x+(vert?0:pos),Y=y+(vert?pos:0)
   ellipsoid(brass,X,Y,.043,.011,.011,.009,8,4)
   ellipsoid(lip,X,Y,.05,.006,.006,.005,7,4)
 }
}
function seams(){
 const arch=x=>spring-sqrt(max(0,radius*radius-(x-apex)**2))
 for(let x of [248,409,623,786])straight(x,(x===409||x===623)?arch(x)+1:191,x,669,x==248||x==786?.071:.077)
 straight(96,668,934,668,.085)
 for(let y of [194,356,516]){
    const dx=sqrt(radius*radius-(y-spring)**2)
    const lo=y<spring?apex-dx:apex-radius,hi=2*apex-lo
    straight(lo,y,410,y,.073)
    straight(622,y,hi,y,.073)
    // A much finer bar passes over the lower half of the central robe.
    if(y>200)straight(409,y,624,y,y<400?.023:.069,false)
 }
 for(let [r,w,d,z,m] of [[1.667,.091,.024,.015,brass],[1.673,.051,.035,.026,sun],[1.729,.013,.035,.037,lip],[1.692,.026,.023,.042,lip],[1.669,.007,.031,.038,ag]]){
   archBand(m,0,bed,z,r,w,d,0,96,0,1,'KLR')
   for(let f of [-1,1])box(m,(r+w*.5)*f,(bed+5.394)*.5,z,w,bed-5.394,d,'KTB',.13)
 }
 for(let x of [248,409,623,786])for(let y of [276,452,579]){
    for(let f of [-1,1]){
       let X=col(x)+f*.027,Y=H(y)
       ellipsoid(dark,X,Y,.04,.012,.012,.006,7,4)
       ellipsoid(lip,X,Y,.044,.008,.008,.007,7,4)
       ellipsoid(edge,X,Y,.05,.0051,.0051,.004,7,4)
    }
 }
}
function soffit(){
 // Generatrix through the painted vine. The lower ends of the same
 // surface continue vertically behind the two side figures.
 function arcPos(axis,r,z){
    let a=clamp(axis,-PI/2,PI/2)
    return [r*sin(a),bed+r*cos(a)-1.75*abs(axis-a),z]
 }
 tint(1.22,()=>grid('golVine',202,18,(u,v)=>{
    let t=mix(-2.253,2.253,u),r=mix(1.779,1.731,v)
    return [arcPos(t,r,.604-.548*v),[-sin(clamp(t,-PI/2,PI/2)),-cos(clamp(t,-PI/2,PI/2)),.078],u,1-v]
 },true))
 for(let [r,w,depth,z,m] of [[1.777,.071,.163,.56,'rood'],[1.767,.072,.082,.583,'calBrass'],[1.765,.021,.058,.622,'latBronze'],[1.764,.015,.056,.6,'golLip']]){
   archBand(m,0,bed,z,r,w,depth,0,104,0,1,'KLR')
   for(let f of [-1,1])box(m,f*(r+w/2),(bed+5.359)*.5,z,w,bed-5.359,depth,'KBT')
 }
 // Gilded points and their folded central ribs. Use consecutive angle
 // increments around the curve and fixed spacing on the returns.
 const TA=PI/2+.585
 const n=283
 for(let i=0;i<n;i++){
    let a=mix(-TA,TA,(i+.5)/n),step=TA/n
    let z=.665+.008*sin(141*a)+rand(-.005,.004),r=1.787
    const b=r+.163+rand(.035,.127)+(i%7===3?.06:0)+.046*(cos(3.1*a)**2)
    let A=arcPos(a-step*1.144,r,z),B=arcPos(a+step*1.144,r,z),C=arcPos(a,b,z+.019),D=arcPos(a,r,z+.011)
    let E=arcPos(a,b-.096,z+.026)
    const m=pick([sun,sun,'gilt',lip,brass])
    tint(rand(.843,1.142),()=>{
      tri(m,A,E,C)
      tri(m,A,D,E)
      tri(m,D,B,E)
      tri(m,E,B,C)
    })
    if(i%2===0)rod(lip,arcPos(a,r+.036,z+.014),E,.0019,4,.0007)
    ellipsoid(dark,...arcPos(a,r+.043,z+.011),.005,.005,.008,6,4)
 }
 for(let [m,z,R,r] of [[edge,.643,1.773,.022],[sun,.663,1.812,.01],[lip,.681,1.782,.007]]){
    mould(m,0,bed,z,R,0,r,110,8)
    for(let f of [-1,1])cyl(m,f*R,5.36,z,r,bed-5.36,10,'')
 }
}
export function silverScreen(){
 withSeed(183786,()=>group(37.969,0,ctr,-PI/2,()=>{
    box('rood',0,5.241,-.038,3.92,.608,.215,'B')
    for(let [m,w,d,y,h] of [['calBrass',3.41,.145,5.389,.063],['golLip',3.483,.213,5.343,.029],['latBronze',3.48,.283,5.301,.058],['rood',3.64,.36,5.249,.084]])box(m,0,y,.137,w,h,d,'K')
    box('adamGrey',0,5.115,.231,3.57,.126,.424)
    for(let s of [-1,1]){
      box('ivory',s*1.912,5.24,.247,.344,.27,.836)
      box('calPillar',s*1.912,5.374,.247,.351,.027,.844)
    }
    skin()
    seams()
    soffit()
    // Backing panels in the deep recess.
    box('latDark',0,6.142,-.041,3.576,1.615,.065,'K')
    tympanum('latDark',0,bed,-.012,1.774,0,48)
    for(let f of [-1,1])lamp(f*1.456,6.692,2.166,1.384,.917,[1,.877,.703])
    lamp(0,7.521,2.394,2.238,1.085,[1,.796,.586])
 }))
}
