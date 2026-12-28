import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {votive,iconFrame} from './fixtures.mjs'
import {withSeed} from './geom.mjs'
import cameras from './womenCameras.json' with {type:'json'}

export function watchUV(key,[x,y,z]){
 const {e,r,q,w,h}=cameras[key],v=[x-e[0],y-e[1],z-e[2]]
 const [a,b,d]=r.map(([i,j,k])=>v[0]*i+v[1]*j+v[2]*k)
 const f=q[0]*(1+q[3]*(a*a+b*b)/(d*d))/d
 return [(q[1]+a*f)/w,1-(q[2]+b*f)/h]
}
export function rect(key,[x0,y0,x1,y1]){
 const {w,h}=cameras[key]
 return [x0/w,1-y1/h,x1/w,1-y0/h]
}
function crucifixion(){
 // The tesserae follow an almost planar surface. The two edges depart
 // slightly from parallel. Most of the bottom is behind a brass screen.
 const R=2.196,Y=5.949,H=2.226,C=13.799
 group(2.495,0,C,PI/2,()=>{
   grid('watchMosaic',44,48,(u,v)=>{
     let a=u*PI,c=-cos(a),y=mix(.915,Y+sin(a)*H,v)
     let x=c*(R-.026*(1-v))
     return [[x,y,0],[0,0,1],(x+16.12-C)/4.62,(y+.098-.873)/7.706]
   })
   mould('dressed',0,Y,-.011,R+.011,.012,.034,45)
   archBand('aspen',0,Y,-.023,R+.007,.063,.049,.011,48,0,1,'K')
   for(let f of [-1,1]){
     rod('dressed',[2.171*f,.917,-.011],[R*f,Y,-.011],.022,7)
   }
   box('womenCup',0,.914,.043,4.462,.066,.066)
   for(let x of [-2.198,-.823,.714,2.163]){
     box('womenCup',x,1.552,.048,.062,1.29,.064)
     box('whitegold',x+.025,1.552,.086,.009,1.29,.012)
   }
 })
}
function bench(){
 // Two thin cushions on a single marble ledge, carried on three corbels.
 group(2.767,0,13.022,PI/2,()=>{
   box('ivory',0,.438,0,2.92,.095,.363)
   for(let x of [-1.178,0,1.178]){
     box('porcelain',x,.227,-.021,.12,.37,.241)
     for(let y of [.078,.351]){
       box('ivory',x,y,-.021,.167,.083,.301)
       rod('womenRoof',[x-.082,y,.123],[x+.082,y,.123],.048,12,.048,true)
     }
     box('white',x,.039,-.016,.22,.064,.36)
   }
   for(let f of [-1,1]){
     box('aspen',.723*f,.496,0,1.395,.036,.314)
     for(let i=0;i<16;i++){
        let x=.721*f-.644+.086*i
        tint(i%2?.78:1,()=>rod('womenRoof',[x-.045,.527,.004],[x+.045,.527,.004],.037,10,.037))
        tint(i%2?.85:1,()=>box('womenRoof',x,.535,-.001,.085,.058,.282))
     }
     rod('womenCup',[f*.044,.521,.14],[f*1.409,.521,.14],.009,5)
   }
 })
}
function standard(x,z,h){
 group(x,0,z,0,()=>{
   const m='oxidised',s=h/2
   profile(m,0,0,0,[[.023,.135],[.059,.184],[.113,.135],[.131,.099],[.17,.069],[.29,.047],[.318,.057],[.351,.036],[.71,.038],[.734,.064],[.778,.045],[.834,.037],[1.001,.037],[1.02,.069],[1.072,.071],[1.091,.04],[1.61,.033],[1.701,.052],[1.727,.048],[1.737,.095],[1.752,.095],[1.775,.041],[1.848,.058],[1.88,.078],[1.966,.071]].map(([y,r])=>[y*s,r]),14)
   for(let y of [.378,.436,.505,.586,.636,.697,1.211,1.29,1.342,1.443,1.575,1.86])cyl('womenCup',0,y*s,0,.047,.023,10)
   ellipsoid('bronze',0,s*.949,0,.096,.127,.096,16,9)
   ring(0,0,0,.057,3,()=>{
     coil(m,[[0,.419,0],[0,.325,.034],[0,.24,.063],[0,.164,.121],[0,.075,.133],[0,.056,.162]],.019)
     ellipsoid('womenCup',0,.051,.165,.036,.037,.054,8,5)
   })
   tube('vesselHot',0,1.957*s,0,.065,.101,.103,16,'T')
   ellipsoid('opal',0,1.957*s+.09,0,.088,.052,.092)
   lamp(0,1.97*s+.167,0,1.162,.338,[1,.783,.515],.531)
 })
}
function hanging(x,y,z,end,r,bright){
 group(x,y,z,0,()=>{
   let m='womenCup'
   const R=(t,q)=>[r*t,r*q]
   profile(m,0,0,0,[R(-2.15,.041),R(-1.96,.151),R(-1.85,.192),R(-1.73,.131),R(-1.62,.187),R(-1.51,.297),R(-1.193,.297),R(-1.05,.453),R(-.877,.426),R(-.776,.707),R(-.522,.851),R(-.239,.912),R(-.198,.977),R(-.091,.971),R(.015,.51),R(.112,.451)],16)
   profile(bright?'vesselHot':'vessel',0,0,0,[R(.102,.443),R(.217,.573),R(.339,.597),R(.586,.511),R(.61,.57),R(.882,.548),R(.955,.582)],14)
   disk(bright?'opal':'vessel',0,.948*r,0,r*.551,14)
   disk(m,0,.609*r,0,r*.622,12,true,r*.513)
   ring(0,0,0,r*.921,3,()=>{
     coil(m,[[0,-.694*r,-.176*r],[0,-.39*r,.056*r],[0,.057*r,.137*r],[0,.343*r,.091*r],[0,.479*r,-.013*r]],r*.057)
     sphere(m,0,-.092*r,.108*r,.024,8,5)
     rod('brass',[0,.377*r,0],[0,.787,r*-.917],.0063)
   })
   tube(m,0,.766,0,.086,.039,.027,10,'B')
   rod('cable',[0,.787,0],[0,end-y,0],.0079)
   ellipsoid('vessel',0,.906,0,.053,.067,.053,10,6)
   if(bright)lamp(0,.055,0,2.106,.447,[.899,.934,1],.492)
 })
}
export function watchWall(){
 withSeed(60178,()=>grain(.45,()=>{
   block('dressed',1.762,2.384,-.044,15.847,11.225,17.094)
   // Shallow limestone courses at the springer, including the side return.
   for(let i=0;i<22;i++){
     let a=i*.526
     for(let j=0;j<4;j++){
       let z=10.14+1.407*j
       tint(rand(.948,1.032),()=>block('basilica',2.386,2.48,a+.001,a+.525,z+.001,z+1.406,'K'))
     }
   }
   crucifixion()
   bench()
   standard(2.961,11.163,2.029)
   standard(2.942,15.95,2.289)
   group(3.056,3.379,10.581,PI/2,()=>{
     tint(2.144,()=>iconFrame('womenEntry',0,0,0,.838,1.496,'womenCup',rect('womenEntry',[1047,463,1116,595])))
   })
   hanging(4.409,4.378,13.698,8.636,.122,false)
   hanging(4.856,4.341,12.462,8.565,.134,false)
   hanging(3.203,4.091,13.973,8.301,.151,true)
   lamp(5.876,5.876,12.432,6.537,1.546,[1,.86,.698])
   lamp(4.446,5.136,14.563,3.683,1.865,[.943,.967,1])
 }))
}
