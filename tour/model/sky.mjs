import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,cutRecord} from './geom.mjs'
import {coord} from './latin.mjs'
import {qcurve,normal,smooth} from './latinSurface.mjs'
import {threshold,eastRib} from './greek.mjs'
import {nightWeb,nightLevel,x0,x1,z0,z1} from './skySurface.mjs'

const field='golHeaven',gold='golSun',iron='latIron',bronze='calBrass',lip='golLip',navy='golOcean'
const cx=37.136,Y=6.392,Z=14.246,A=6.654
const steps=(n,f)=>Array.from({length:n+1},(_,k)=>f(k/n))
function tangent(f,u,v,e=.00032){
 let a=f(max(u-e,0),v),b=f(min(u+e,1),v),c=f(u,max(v-e,0)),d=f(u,min(v+e,1))
 return unit(crossP(minus(b,a),minus(d,c)))
}
function wall(f,n,m,key,uv,flip=false){
 grid(key,n,m,(u,v)=>{
   let p=f(u,v),q=uv(u,v,p)
   return [p,mul(tangent(f,u,v),flip?-1:1),...q]
 },flip)
}
function uv(key,p){return coord(key,p).map(a=>clamp(a,.003,.997))}
function nn(x,y,w=1280,h=960){return [x/w,1-y/h]}
const side=k=>k<0?z0:z1
const shift=(s,h)=>s<0?z0+h:z1-h
function sky(){
 tint(1.019,()=>grid(field,102,103,(u,v)=>[nightWeb(u,v),normal(nightWeb,u,v),u,v]))
 // Ridge of the web. Stars are attached where the hanging chains
 // enter the ceiling. The rods can be seen from the step below.
 for(let [x,z,r] of [[35.183,14.249,.146],[34.132,14.249,.077],[37.105,14.19,.103]]){
   let height=nightLevel(x,z)-.009
   group(x,height,z,0,()=>{
     const n=r>.1?12:8
     for(let j=0;j<n;j++){
       let p=(i,t,b)=>[r*t*sin(i*tau/n),b,r*t*cos(i*tau/n)]
       let a=p(j-.5,.362,-.007),b=p(j+.5,.362,-.007),c=p(j,1,-.012),d=p(j,.038,-.031)
       tri(lip,a,d,c);tri(gold,b,c,d)
     }
     sphere(bronze,0,-.023,0,.017,9,5)
   })
 }
 // Height and section data for the solid over the vault. The
 // horizontal section must remain closed over the web and its ridge.
 for(let i=0;i<47;i++)for(let j=0;j<38;j++){
    let a=nightWeb(i/47,j/38),b=nightWeb((i+1)/47,(j+1)/38)
    let [x,y,z]=nightWeb((i+.5)/47,(j+.5)/38)
    cutRecord(0,(a[0]+b[0])/2,y,(a[2]+b[2])/2,9.951-y,(b[0]-a[0])/2,(b[2]-a[2])/2)
 }
}
function starBand(t,r=0,x=cx){
 let a=t*PI,z=Z-(2.109+r)*cos(a)
 let y=nightLevel(x,min(z1,max(z0,z)))-.027
 return [x,y,z]
}
// The folded leaves of the gilded radiation are already individual
// pieces in screen.mjs. They sit in front of this painted recess.
function innerEdge(t,d=.0){
 let a=t*PI
 return [37.373+d,Y+1.822*sin(a),Z-1.827*cos(a)]
}
function annulus(){
 const outer=(t,x=cx)=>starBand(t,0,x)
 const face=(u,v)=>{
    let [x,y,z]=innerEdge(u)
    let [a,b,c]=outer(u)
    return [mix(x,a,v**1.66),mix(y,b,v),mix(z,c,v)]
 }
 // Masks run behind the gilded strips. Sample the decoration above
 // them, independent of the highlights on the leaves themselves.
 let draws=[
  [0,.354,'golRelief',1.682],
  [.354,.465,'golCirclet',1.966],
  [.465,.551,'golRibbon',2.326],
  [.551,.763,'golPainting',1.786],
  [.763,1,'golRelief',1.97]]
 for(let [l,h,k,m] of draws){
    let n=ceil((h-l)*120)
    const p=(u,v)=>face(mix(l,h,u),v)
    tint(m,()=>wall(p,n,19,k,(u,v,pt)=>{
       let a=mix(l,h,u)
       let s=face(a,mix(.465,k==='golPainting'?.865:.921,v))
       s[0]+=.068+.057*sin(PI*a)
       if(k==='golRibbon')s=face(.549+.072*u,.413+.442*v)
       if(k==='golPainting')s[0]+=.012
       if(k==='golRelief'&&h>.9&&a>.91){
          let d=face(.764+.123*u,.412+.45*v)
          return uv(k,d)
       }
       if(k==='golRelief'&&a<.17)return uv(k,face(.186+.104*u,.563+.292*v))
       return uv(k,s)
    }))
 }
 // The blue edge and iron fillet sit below the lights.
 const lipF=(u,v)=>{
    let [x,y,z]=outer(u)
    let a=u*PI
    return [x-.004,y-.039+.052*v,z+.031*cos(a)*(1-v)]
 }
 wall(lipF,96,2,navy,(u,v)=>[5.48*u,v*.053])
 let hook=t=>plus(lipF(t,.53),[-.006,-.012,0])
 coil(iron,steps(120,hook),.011,7)
 coil('golSheen',steps(120,t=>plus(lipF(t,.035),[.004,-.009,0])),.004,5)
 for(let i=-18;i<=18;i++){
   let t=.5+Math.asin(i/18*.981)/PI
   let [x,y,z]=hook(t)
   ellipsoid(iron,x-.011,y,z,.021,.014,.014,6,4)
   if(i%2===0)group(x-.029,y-.011,z,-PI/2,()=>{
      for(let j=0;j<6;j++){
        let a=j*tau/6
        let p=(a,r)=>[r*sin(a),r*cos(a),0]
        tri(gold,p(a-.8,.014),p(a,.043),p(a+.8,.014))
      }
      sphere(bronze,0,0,0,.011,6,4)
   })
 }
 // End walls between the smaller and larger curves of the barrel.
 for(let s of [-1,1]){
    const v=s>0?1:0
    let a=innerEdge(v),b=outer(v),z=a[2],edge=shift(s,-.061)
    let d=(u,t)=>{
       let h=interp(a,b,u)
       return [h[0]+.015*sin(PI*u)*(1-t),mix(5.244,h[1]+.007,t),h[2]]
    }
    let h=(u,v)=>{
       let zz=mix(b[2],edge,u)
       return [b[0],mix(5.249,nightLevel(cx,clamp(zz,z0,z1))+.08,v),zz]
    }
    tint(1.294,()=>wall(d,12,18,'golRelief',(u,v)=>uv('golRelief',face(s>0?.722+.113*v:.136+.148*v,.381+.502*u)),s<0))
    wall(h,4,18,navy,(u,v,p)=>[p[2],p[1]],s<0)
    block('latDark',37.43,38.127,5.317,9.932,min(z,edge)-.027,max(z,edge)+.027,'BT')
    for(let j=0;j<8;j++){
       let q=interp(a,b,(j+.5)/8)
       cutRecord(0,(q[0]+38.127)*.5,5.253,q[2],q[1]-5.253,.5*(38.127-q[0]),abs(z-b[2])/16)
    }
 }
 for(let j=0;j<80;j++){
    let p=innerEdge((j+.5)/80),a=innerEdge(j/80),b=innerEdge((j+1)/80)
    cutRecord(0,37.696,p[1],p[2],9.942-p[1],.38,(b[2]-a[2])/2)
 }
}
function angels(){
 for(let s of [-1,1]){
    let south=s>0
    let x0=south?36.817:36.848,x1=37.169
    let w=south?16.348:12.074
    let f=(u,v)=>{
       let x=mix(x0,x1+.019,u)
       let z=w-s*(.0017*(1-cos(u*tau))+.019*max(0,v-.313))
       let y=mix(south?5.894:5.869,nightLevel(x,clamp(z,z0,z1))+.062,v)
       return [x,y,z]
    }
    let k=south?'golShelterView':'golCirclet'
    tint(south?2.448:1.392,()=>wall(f,14,47,k,(u,v,p)=>{
       if(!south)return uv(k,p)
       let t=clamp((p[1]-5.908)/2.05)
       let a=mix(1078,1054,t),b=mix(991,974,t)
       let y=mix(606,163,t)
       return nn(mix(a,b,u),y)
    },south))
    block(navy,x0-.007,x1+.039,5.836,7.622,min(w+s*.008,w+s*.092),max(w+s*.008,w+s*.092),'BT')
    rod(gold,[x0,5.911,w-.014*s],[x1,5.911,w-.014*s],.011,7)
    rod(iron,[x0,7.782,w-.014*s],[x0,5.846,w-.014*s],.008,6)
 }
}

function westFace(){
 const f=(t,v)=>{
   let p=threshold(t,eastRib+.012),y=nightLevel(p[0],p[2])
   return [p[0],mix(p[1]-.006,y+.039,v),p[2]]
 }
 for(let j of [0,1]){
    let g=(u,v)=>f(j?1-u*.5:u*.5,v)
    tint(.795,()=>wall(g,41,9,field,(u,v)=>[.031+.162*v,.718-.559*u],!j))
 }
 coil(gold,steps(68,t=>f(t,0)),.018,7)
 coil(navy,steps(82,t=>f(t,.86)),.018,6)
}
function southFace(){
 let y0=6.704
 let p=t=>{
    const a=2*t-1
    let y=y0+(1.34-.031*abs(a)+.083*a)*qcurve(abs(a),.209)
    return [35.083+(a<0?1.796:1.769)*a,y,16.413]
 }
 let f=(u,v)=>{
   let [x,y,z]=p(u)
   return [x,mix(y,nightLevel(x,z1)+.065,v),z]
 }
 // On the Latin side the soffit is mosaic. A dark outline separates
 // its glittering little shells from the blue of the Greek vault.
 wall(f,68,12,field,(u,v,p)=>[.039+u*.533,.132+.199*v],true)
 for(let i of [0,.061,.12]){
    const line=steps(81,t=>{let p=f(.5-.5*cos(t*PI),i);p[2]-=.011;return p})
    coil(i>.08?'golSheen':i===0?bronze:navy,line,i>.08?.006:.014,6)
 }
 for(let [a,b] of [[33.069,33.292],[36.848,36.911]]){
    let T=(u,v)=>{
      let x=mix(a,b,u),h=nightLevel(x,z1)-y0
      return [x,y0+v*(h+.052),16.408]
    }
    wall(T,6,17,field,(u,v)=>[.149+.09*u,.58+.357*v],true)
 }
}
function northFace(){
 // Lintel and painting above the canopy. The portion behind the silver
 // drops can be seen through the opening from the Chapel of the Nailing.
 const f=(u,v)=>{
    let a=mix(33.101,36.859,u),h=nightLevel(a,z0)
    let b=a<33.884?6.647:a<35.786?7.346:7.9
    return [a,mix(b,h+.08,v),12.052]
 }
 let strip=(a,b,h,key,uv,light)=>{
    const p=(u,v)=>{
       let x=mix(a,b,u)
       return [x,mix(h,nightLevel(x,z0)+.056,v),12.052]
    }
    tint(light,()=>wall(p,27,15,key,uv))
 }
 strip(33.074,33.889,6.645,field,(u,v)=>[.212+.103*u,.104+.427*v],.91)
 strip(33.889,34.711,7.346,field,(u,v)=>[.098+.163*u,.431+.26*v],.95)
 strip(34.711,35.786,7.346,'golFarAltar',(u,v,p)=>nn(789+121*u,499-77*v,1280,853),3.131)
 strip(35.786,36.844,7.9,'golFarAltar',(u,v,p)=>nn(885+101*u,481-46*v+16*u,1280,853),3.397)
 rod('latDark',[33.894,7.347,12.051],[35.82,7.347,12.054],.026,7)
 rod(iron,[33.889,7.383,12.059],[35.785,7.383,12.059],.019,6)
 block('latDark',35.779,35.969,7.316,7.938,11.865,12.048,'TK')
 box('rood',35.864,7.381,12.038,.218,.086,.027)
 const frill=(u,v)=>{
   let x=mix(33.883,35.941,u)
   let y=7.336-.096*pow(abs(sin(u*PI*14)),.694)*(1-v)-.132*(1-v)
   return [x,y,12.073+sin(PI*23*u)*.014]
 }
 wall(frill,100,3,'rood',(u,v)=>[u*2,v*.4])
 coil(bronze,steps(117,u=>frill(u,0)),.0063,5)
}
export function easternWeb(){
 withSeed(16715,()=>grain(.37,()=>{
    sky()
    annulus()
    angels()
    westFace()
    southFace()
    northFace()
 }))
}

