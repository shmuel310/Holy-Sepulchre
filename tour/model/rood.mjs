import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {indexedSurface,withSeed} from './geom.mjs'
import {readFileSync} from 'node:fs'
import {coord} from './latin.mjs'

// Fine topology, movement topology and perimeter are shared. The
// raised surface is estimated from separate groups of camera pairs.
function panelRelief(which){
 const file=readFileSync(new URL('rood'+which+'.bin',import.meta.url))
 const data=file.buffer,off=file.byteOffset
 const [n,r,t,c]=new Uint32Array(data,off,4)
 const point=new Int16Array(data,off+16,n*8)
 const tris=new Uint16Array(data,off+16+16*n,3*t)
 const mobile=new Uint16Array(data,off+16+16*n+6*t,3*c)
 const body=which==='r',mary=which==='m'
 const mat=body?'golBody':mary?'golMother':'golJohn'
 const P=i=>[37+point[i*3]*.0001,6+point[i*3+1]*.0001,14+point[i*3+2]*.0001]
 const N=i=>unit(Array.from(point.subarray(3*(n+i),3*(n+i)+3)))
 const aux=i=>[point[6*n+2*i]*.0001,point[6*n+2*i+1]*.0001]
 const front=[],back=[]
 for(let i=0;i<n;i++){
   const [du,dv]=aux(i),p=P(i),normal=N(i)
   const x0=37.2493+du*.0265-dv*.0145
   const tex=body?coord('golCirclet',[x0,p[1],p[2]]):[(224.5+du*440-73)/337.9,1-(479.5-440*dv-51)/853.59]
   front.push([p,normal,...tex])
   let x=body?x0+.036:37.529+.019*dv+(mary?-.021:.106)*du
   back.push([[x,p[1],p[2]],[1,0,0],p[2],p[1]])
 }
 tint(body?1.354:1.247,()=>indexedSurface(mat,front,tris,mobile))
 let wood=body?'rood':'latDark'
 const flip=v=>v.map((val,i)=>i%3===0?val:v[i%3===1?i+1:i-1])
 indexedSurface(wood,back,flip(mobile),flip(mobile))
 for(let i=0;i<r;i++){
   let j=(i+1)%r
   let a=front[i][0],b=front[j][0],A=back[i][0],B=back[j][0]
   if(hypot(...minus(a,b))<.0002)continue
   let m=body?'rood':'latAg'
   quad(m,b,a,A,B,.15)
   if(!body&&a[1]>6.657&&a[1]<7.1)rod('crownAg',a,b,.0025,4)
 }
}
// The board and three-language inscription are set back from the
// painted face. Transverse and upright elements follow its small lean.
const plane=(u,v,d=0)=>{
 let y=(588-v)/420,z=(u-462)/420
 return [37.2493+.0265*z-.0145*y+d,7.3+y,14.207+z]
}
function wood(){
 function board(a,b,c,d,lo,hi){
    const face=[[a,d],[c,d],[c,b],[a,b]].map(([x,y])=>plane(x,y,lo))
    const back=face.map(q=>plus(q,[hi-lo,0,0]))
    quad('rood',...face,.144)
    quad('rood',...back.slice().reverse(),.21)
    for(let i=0;i<4;i++){
      let j=(i+1)%4
      quad('rood',face[j],face[i],back[i],back[j],.16)
    }
 }
 board(444,31,527,1494,.049,.146)
 board(84,231,881,287,.039,.137)
 board(445,46,525,156,.031,.049)
 function label(x,y){return plane(x,y,.0285)}
 tint(1.565,()=>grid('golBody',11,13,(u,v)=>{
   let x=mix(449,522,u),y=mix(154,47,v)
   return [label(x,y),[-1,-.0145,.0265],...coord('golCirclet',plane(x,y))]
 }))
 for(let i of [0,1])rod('calBrass',label(451+i*69,154),label(451+i*69,47),.0018,4)
 for(let y of [49,152])rod('calBrass',label(451,y),label(520,y),.0018,4)
}
function nimbus(){
 // Repoussé band, chased lips, jewels and individual rays. Coordinate
 // offsets are measured in a rectified image using 420 samples/m.
 const at=(a,r,d=0)=>plane(431+r*sin(a),262-r*cos(a),d)
 const inner=-2.76,outer=2.026
 tint(1.291,()=>grid('golHalo',85,6,(u,v)=>{
    let a=mix(outer,inner,u),r=mix(36.4,61.57,v)
    let delta=-.0044-.0055*sin(v*PI)
    const q=at(a,r,delta)
    return [q,unit([-1,.233*cos(a)*(v-.5),.233*sin(a)*(v-.5)]),...coord('golCirclet',at(a,r))]
 },true))
 for(let s of [0,1]){
    let R=s?60.7:35.9
    coil(s?'crownAg':'latBright',Array.from({length:81},(_,i)=>at(mix(inner,outer,i/80),R,-.0048)),s?.0026:.0019,5)
 }
 for(let j=0;j<13;j++){
   const a=mix(-2.603,1.861,j/12)
   ellipsoid('whitegold',...at(a,46.7,-.009),.005,.0085,.0085,7,5)
   sphere(j%4===3?'blueGlass':j%4===1?'rubyglass':'latBright',...at(a,46.7,-.013),.0044,6,4)
 }
 const count=122
 for(let i=0;i<count;i++){
    const a=mix(inner-.034,outer,i/count),size=(1+.16*cos(14*a))*rand(.85,1.061)
    let r=60,w=rand(.012,.021),d=rand(.0035,.012)
    const p=at(a-w,r,d),q=at(a+w,r,d),f=at(a,60+32*size-(i%3)*2.75,d-.005),crest=at(a,67,d-.012)
    let m=pick(['crownAg','latAg','crownAg','whitegold'])
    tri(m,p,q,crest)
    tri(m,p,crest,f)
    tri(m,crest,q,f)
    if(i%3===0)rod('whitegold',at(a,61,d-.009),f,.0016,4,.00042)
 }
}
function suppedaneum(){
 group(37.444,5.113,15.613,-PI/2,()=>{
   box('rood',0,.031,-.025,.692,.061,.238)
   for(let [x,y,z,angle] of [[-.149,.126,.016,-.438],[.116,.126,.017,.352]]){
     group(x,y,z,angle,()=>{
      ellipsoid('deepgold',0,0,0,.062,.061,.106,14,7)
      ellipsoid('gold',0,.042,-.035,.055,.055,.064,10,5)
      for(let j=0;j<5;j++){
        const z=.069+j*.005
        ellipsoid('latBright',.021*j-.043,-.013,z,.012,.022,.024,7,5)
      }
     })
   }
 })
 box('rood',37.492,5.155,12.939,.262,.102,.548)
}
export function crucifixion(){
 withSeed(476144,()=>{
   wood()
   panelRelief('r')
   nimbus()
   suppedaneum()
   for(let a of ['m','j'])panelRelief(a)
 })
}
