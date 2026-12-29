// Fixed north panel of the tomb. Rays, clouds, crown, applied metal and
// upper marble sculpture. Rectified photographs in the frame of the tomb
// (see inner/orthoFit.py). The ordinary and reduced geometry of the figure
// share one boundary. Positive local z projects south into the chamber.
import fs from 'node:fs'
import {PI,tau,sin,cos,abs,sqrt,atan2,hypot,mix,clamp,min,max,pow,keepGrid,withSeed,
 group,tint,uv,grid,box,block,quad,plane,panel,cyl,rod,disk,ellipsoid,ring,plus,mul,unit,crossP,rand,indexedSurface} from './geom.mjs'
import {sheet,bead,section,ease,cat,project,course} from './shrineKit.mjs'
import {reliefParts,reliefSides} from './reliefParts.mjs'
import {patera,leafScroll} from './ornament.mjs'
const edge='anastasisLimb',metal='anastasisCloud',gold='bezel',iron='darkMount',high='reliefBorder',cold='damascene'
const [figure]=reliefParts(fs.readFileSync(new URL('anastasisBody.bin',import.meta.url)),(x,y)=>[
  (.330+x)/.7,(y-1.02)/1.14])
const point=(x,y,d)=>[x*.001-.33,2.16-y*.001,d*.001]
// Gold halo with applied filigree wreath over the intersecting rays.
function nimbus(){
 const x=-.012,h=2.013,z=.054
 const P=(s,r=.112,k=z)=>[x+r*sin(s*tau),h+r*cos(s*tau),k]
 // Closed disc. The crown of the relief emerges through the halo.
 keepGrid(36,5,()=>{
   sheet('anastasisHalo',72,22,(s,t)=>P(s,t*.112,.046+.006*(1-t*t)+.004*ease(.86,.96,t)),false,
    ([X,H])=>[(X+.151)/.272,(H-1.891)/.253])
   sheet(metal,72,4,(s,t)=>P(s,.1115,t*.051))
 })
 for(let [r,a,g] of [[.107,.0023,gold],[.111,.0035,high],[.114,.0025,metal]]){
    keepGrid(27,4,()=>bead(g,s=>P(s,r+.0007*sin(s*27*tau),.052),a,72,6))
 }
 for(let f of [-1,1]){
   const root=s=>P(f*(.495-.511*s),.108+.004*sin(14*PI*s),.0536+.0016*sin(34*PI*s))
   keepGrid(5,21,()=>bead(gold,root,.00263,82,6))
   for(let i=0;i<20;i++){
      const s=(i+.253)/20,a=(.494-.511*s)*tau*f
      const [X,H,Z]=root(s)
      for(let t of [-1,1]){
         leafScroll((i%3===1&&t>0)?gold:high,X,H,Z-.0006,.0212,.0103,a-f*1.57+t*.674,t*.447)
      }
      const b=root(s+.019)
      ellipsoid(i%2?metal:gold,b[0],b[1],b[2]+.0022,.0028,.0037,.0025,6,4)
   }
 }
}
function labarum(){
 // Carved cross seen between the upper register and the eastern picture.
 const rib=[[.321,1.823,.048],[.337,1.962,.053],[.339,2.035,.05],[.34,2.131,.043]]
 for(let d of [-1,1]){
  let x=.003*d
  bead(high,rib.map(([u,v,w])=>[u+x,v,w]),.0087,26,8)
  bead(high,[[.292,2.078+x,.047],[.338,2.081+x,.053],[.387,2.084+x,.045]],.0082,12,8)
 }
 keepGrid(6,10,()=>{
  bead(iron,[[.328,1.839,.071],[.342,1.931,.069],[.336,2.01,.065]],.0064,18,7)
  bead(gold,[[.332,1.839,.073],[.341,1.931,.072],[.336,2.01,.068]],.0049,18,7)
 })
 ellipsoid(gold,.336,2.011,.067,.009,.009,.007)
 const curve=(s,t)=>{
    // The gilded cloth bows toward the west between its two edges.
    const top=[568+83*s,162+68*s],bottom=[547+78*s,374-47*s]
    return point(mix(bottom[0],top[0],t)-(.041-.014*s)*1000*sin(PI*t),mix(bottom[1],top[1],t),
     52+9*sin(PI*t)+3.3*sin(s*7*PI)+2.511*cos(4*PI*t+1.4*s))
 }
 const uv=([X,H])=>[(X+.33-.483)/.184,(H-1.743)/.275]
 keepGrid(18,18,()=>sheet('anastasisLabarum',39,39,curve,false,uv))
 for(let i=0;i<=8;i++){
   let f=i/8
   let fn=t=>curve(f,t)
   bead(i%2===1?metal:high,fn,i===0||i===8?.0024:.0011,18,6)
   if(i===8)break
   for(let j=0;j<15-4*f;j++){
      let b=(j+.476)/(15-4*f)
      let [x,y,z]=curve(f+.061,b)
      ellipsoid((i+j)%2?gold:high,x,y,z+.001,.0032,.0033,.0036,6,4)
   }
 }
 for(let j of [0,1])keepGrid(4,6,()=>bead(gold,t=>curve(t,j),j?.004:.0022,22,7))
}
function archOfRays(){
 const arch=(s,t,depth)=>{
  const a=mix(-.865,.957,s)
  let r=.3696+.0296*t
  return [-.002+r*sin(a),1.766+r*cos(a),depth-.008*t-.0073*abs(s-.5)]
 }
 const profile=[[.001,.011],[-.02,.02],[-.016,.028],[.012,.034],[.072,.036],[.14,.031],[.89,.031],[.94,.034],[1,.033],[1.027,.022],[1.02,.007]]
 keepGrid(48,10,()=>sheet(high,92,10,(s,t)=>arch(s,...section(profile,t))))
 keepGrid(35,3,()=>sheet('anastasisBand',96,10,(s,t)=>arch(s,.117+.789*t,.0324),false,(p,s,t)=>[s,t]))
 for(let [v,z] of [[0,.033],[1,.032]])bead(gold,t=>arch(t,v,z),.0021,76,6)
 for(let j of [0,.146,.343,.57,.766,.9,1]){
   const a=mix(-.865,.957,j),[X,H,Z]=arch(j,.47,.034)
   bead(high,t=>arch(j-.002*(t-.5),t*1.2-.085,.037),.0024,12,6)
   ellipsoid(metal,X,H,Z+.0028,.003,.0031,.003,7,4)
 }
}
function ground(){
 // Oval mandorla surrounded by a carved return. The small part behind
 // the later movable icons is finished with plain, unlettered marble.
 box('shrineIvory',0,1.706,-.013,1.914,1.445,.035)
 keepGrid(25,35,()=>sheet('rayPlate',74,102,(s,t)=>{
    const q=(s-.5)*2,p=(t-.5)*2
    const x=.441*q*sqrt(1-.5*p*p), y=.602*p*sqrt(1-.5*q*q)
    return [x-.001,1.593+y,.009+.009*(1-q*q)*(1-p*p)]
 },false,([x,y])=>[(x+.445)/.89,(y-.93)/1.313]))
 // Narrow bead where the chased sheet turns back towards the wall.
 const profile=[[-.016,.001],[-.018,.011],[-.012,.019],[-.008,.022],[-.006,.021],[-.004,.017],[0,.012],[.004,.018],[.008,.016],[.015,.01],[.022,-.008]]
 const line=(s,offset=0,d=.009)=>{
   const a=s*tau
   return [(offset+.441)*sin(a)-.001,1.593+(.602+offset)*cos(a),d]
 }
 keepGrid(68,10,()=>sheet(high,117,10,(s,t)=>line(s,...section(profile,t))))
 archOfRays()
}
function cloudScroll(x,h,r,z,ratio){
 // Group of scalloped scrolls surrounding the lower part of the figure.
 const X=p=>x+r*p[0],Y=p=>h+r*ratio*p[1]
 ellipsoid(metal,x,h,z-.011,r,r*ratio,.027,23,13)
 for(let i=0;i<6;i++){
   const a=i*PI/3+.65
   const t=b=>{
     let D=.982-.769*b,q=a-1.529*b
     return [X([D*sin(q)]),Y([0,D*cos(q)]),z+.016*(1-D*D)]
   }
   bead(i%2?metal:high,t,u=>r*(.083+.038*sin(PI*u)),18,8,.61)
 }
}
function clouds(){
 for(let f of [-1,1]){
   for(let [x,h,r,z,ratio] of [[.208,1.313,.122,.031,.92],[.329,1.46,.104,.022,.781],[.05,1.185,.146,.031,.898],[.185,1.201,.108,.036,.96],[.064,1.39,.12,.027,.715]]){
      cloudScroll(f*x-.007,h+f*.016,r,z,ratio)
   }
 }
}
export function fixedPanel(){
 group(0,0,-.909,0,()=>{
    ground()
    clouds()
    nimbus()
    labarum()
    const {front,faces,movement}=figure
    tint(1.125,()=>indexedSurface('anastasisFace',front,faces,movement))
    reliefSides(figure,edge,.71)
 })
}
