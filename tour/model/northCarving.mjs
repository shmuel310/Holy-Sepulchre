// Crown, conch and angels above the tomb. This upper register is fixed to
// the marble. A lamp masks the crown in the view from the door. Its form,
// the missing forearm and the centre of the ribbon are interpretive.
import fs from 'node:fs'
import {PI,tau,sin,cos,abs,sqrt,atan2,mix,hypot,keepGrid,group,tint,rod,
 box,ellipsoid,indexedSurface,plus} from './geom.mjs'
import {sheet,bead,section,ease,cat} from './shrineKit.mjs'
import {reliefParts,reliefSides} from './reliefParts.mjs'
import {leafScroll,patera} from './ornament.mjs'
import {topLine} from './tombScroll.mjs'
const stone='tombMarble',shade='tombAsh',high='shrinePearl'
const figures=reliefParts(fs.readFileSync(new URL('tombCrown.bin',import.meta.url)),(x,y)=>[
 (x+.399)/.772,(y-2.376)/.514])
const west=-.012
const upper=x=>2.818-.179*ease(.049,.827,abs(x+.054))+.022*ease(.732,.935,abs(x))
function attic(){
 const profile=[[-.015,-.062],[-.012,.021],[.012,.029],[.173,.023],[.646,.027],[.806,.024],
   [.812,.038],[.821,.042],[.826,.042],[.835,.046],[.853,.045],[.882,.039],[.927,.053],
   [.949,.066],[.97,.069],[.978,.078],[1,.077],[1,.012],[.997,-.04]]
 function place(x,t,d){
   return [x,mix(topLine(x)+.081,upper(x),t),d+.004*cos(x*5.64)]
 }
 keepGrid(68,16,()=>sheet(stone,106,profile.length-1,(s,t)=>place((s-.5)*1.837,...section(profile,t))))
 for(let j of [6,10,13,16]){
   bead(j===6?shade:high,t=>place((t-.5)*1.837,...profile[j]),.0027,96,6)
 }
 for(let f of [-1,1]){
   sheet(shade,5,18,(s,t)=>{
     const [h,z]=section(profile,t)
     return place(f*.9185,h,mix(z,-.061,s))
   },f<0)
 }
}
// Each bough follows a spline on the face of the marble. The flat,
// curled tips broaden in the belly and emerge from the stem.
function garland(controls,n,w,f){
 const pt=t=>cat(controls,t)
 const radius=t=>w*(.141+.055*cos(t*PI))
 bead(shade,pt,radius,n*4,8,.73)
 for(let j=0;j<n;j++)for(let k of [-1,1]){
   const b=(j+.085+.175*(k===f?1:0))/n
   const v0=pt(b),v1=pt(b+1/n),da=atan2(v1[0]-v0[0],v1[1]-v0[1])
   const a=da+k*(.382+.113*sin(5*b)),u=sin(a),v=cos(a)
   const l=hypot(v1[0]-v0[0],v1[1]-v0[1])*1.63+.009
   const W=w*(.922+.089*sin(j))
   const leaf=(s,t)=>{
     const h=s*2-1,g=sin(t*PI),p=g*.437+.053
     const x=W*(p*h-k*.291*t*t),d=l*t
     return [v0[0]+v*x+u*d,v0[1]-u*x+v*d,v0[2]+W*(g*(.424-.201*abs(h))+.118*t)]
   }
   sheet(stone,6,8,leaf)
   bead(high,t=>leaf(.5,t),t=>.00109+.0012*sin(t*PI),8,5)
 }
}
function drapes(f){
 const p=(x,h,d)=>[west+f*x,h,d]
 const start=p(.29,2.434,.039),knot=p(.493,2.613,.052),fin=p(.861,2.579,.048)
 garland([start,p(.371,2.456,.043),p(.441,2.524,.048),knot],5,.028,f)
 garland([knot,p(.603,2.498,.043),p(.713,2.47,.038),p(.806,2.511,.041),fin],6,.031,-f)
 for(let i=0;i<2;i++){
   let foot=i?.348:.393
   garland([i?fin:knot,p(i?.857:.509,2.492,.049),p(i?.884:.538,2+foot,.043)],i?4:3,.031,f)
 }
 for(let c of [knot,fin]){
    patera(stone,...c,.032,8)
    for(let k of [-1,1]){
       leafScroll(high,...plus(c,[0,.003,.002]),.051,.037,k*.354,.31)
    }
 }
 const A=p(.088,2.535,.053)
 bead(stone,[A,p(.082,2.555,.06),p(.055,2.598,.049),p(.043,2.6,.068),
 p(.032,2.59,.076),p(.036,2.572,.08)],t=>.003+.010*sin(PI*t),21,7)
}
function heldCrown(){
 // Fluted ribbon emerging above the shell.
 for(let f of [1,-1]){
    let ribbon=t=>[west+f*(.074*t+.015*sin(2*PI*t)),2.54+.095*t,.057+.027*sin(t*PI)]
    bead(stone,ribbon,t=>.009+.009*t,21,8,.62)
    const x=west+.092*f
    if(f>0){
      bead(stone,[[x+.047,2.59,.051],[x+.017,2.622,.074],[x-.003,2.664,.085]],t=>.014+.012*(1-t),19,10)
      bead(high,[[x+.024,2.6,.085],[x+.038,2.62,.091],[x+.036,2.634,.077]],.006,9,7)
    }
    ellipsoid(stone,x,2.682,.085,.02,.022,.019,13,9)
    for(let i=0;i<4;i++){
      let b=2.69-i*.0064
      bead(high,[[x+.008*f,b,.09],[x-.003*f,b+.003,.103],[x-.011*f,b,.103]],.00331,8,6)
    }
 }
 const line=(q,t,h=0)=>{
   let a=(q-.5)*3.35
   return [west+(.086+.019*t)*sin(a),2.667+.049*t+.004*(1-cos(a)),.069+(.036+.009*t+h)*cos(a)]
 }
 sheet(stone,44,7,line)
 sheet(shade,44,5,(u,v)=>line(u,v,-.019),true)
 sheet(shade,44,3,(u,v)=>line(u,0,-.019*v),true)
 sheet(stone,44,3,(u,v)=>line(u,1,-.019*v))
 for(let t of [0,.188,.764,1]){
    bead(t===.764?shade:high,s=>line(s,t,.001),.0032,41,6)
 }
 for(let i=0;i<21;i++){
    const q=(i+.5)/21,p=line(q,.463,.001)
    if(i%3===1){
      ellipsoid(high,...p,.0088,.01,.008,10,6)
      let [X,Y,Z]=line(q,.893,.002)
      let b=(q-.5)*.512
      for(let k of [-1,0,1]){
        leafScroll(stone,X,Y,Z,.052-abs(k)*.011,.023,b+k*.647,.15)
      }
      ellipsoid(high,X+.049*sin(b),Y+.049*cos(b),Z+.003,.0063,.007,.0067,8,6)
    }else ellipsoid(high,...p,.0049,.0055,.0047,7,5)
 }
 for(let f of [-1,1])for(let d of [.031,.068]){
    bead(stone,[[west,2.781,.067],[west+f*d*.911,2.773,.077],
     [west+f*d,2.751,.087],[west+d*f*.804,2.705,.098]],.0059,24,7)
 }
 ellipsoid(high,west,2.782,.065,.013,.014,.013,11,7)
 rod(high,[west,2.778,.067],[west,2.831,.067],.00392,7)
 rod(high,[west-.016,2.815,.067],[west+.016,2.815,.067],.00386,7)
}
export function northCarving(){
 group(0,0,-.909,0,()=>{
   attic()
   for(let f of [-1,1])drapes(f)
   heldCrown()
   for(let part of figures){
     const {front,faces,movement}=part
     tint(1.142,()=>indexedSurface('tombCrown',front,faces,movement))
     reliefSides(part,shade,.82)
   }
 })
}
