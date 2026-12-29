// Portable Armenian painting to the east of the original relief.
// Frame and painting were recorded separately to preserve the chase
// and lettering without embedding the candles in the painting plane.
import fs from 'node:fs'
import {PI,tau,sin,cos,abs,mix,group,tint,box,rod,ellipsoid,indexedSurface,keepGrid} from './geom.mjs'
import {sheet,bead,section,ease,cat} from './shrineKit.mjs'
import {pictureFrame} from './altarImages.mjs'
import {reliefParts,reliefSides} from './reliefParts.mjs'
import {imageRail} from './tombSection.mjs'
import {patera,leafScroll} from './ornament.mjs'
const warm='reliefBorder',metal='whitegold',gold='bezel',silver='damascene',shade='darkMount'
const X=.565,W=.536,H=.784
const [crest]=reliefParts(fs.readFileSync(new URL('oilWings.bin',import.meta.url)),(x,y)=>[
 x/.564+.5,(y+.009)/.293])
function wingedCross(){
 // Top centre, two repoussé angels and cruciform terminals at the sides.
 group(-.003,H*.5-.002,.009,0,()=>{
    const {front,faces,movement}=crest
    tint(1.104,()=>indexedSurface('oilWings',front,faces,movement))
    reliefSides(crest,warm,.51)
    const P=(x,y,z=.015)=>[(x-282)*.001,(284-y)*.001,z]
    const outline=(points,m=metal,r=.0023)=>{
       bead(m,points.map(a=>P(...a)),r,21,7)
    }
    outline([[223,100],[231,93],[237,87],[243,75],[256,72],[268,64],[282,72],[299,79],[301,92],[317,98]],warm,.00237)
    for(let f of [1,-1]){
      let A=(x,h,z)=>P(270+x*f,h,z)
      for(let i=0;i<4;i++){
        let B=(x,h)=>A(x+i*6,h+i*5,.0119)
        bead(warm,[B(106,190),B(109,214),B(121,238),B(134,251)],.00194,14,7)
      }
      bead(gold,[A(1,126,.0224),A(21,126,.0191),A(33,119,.0179)],.0025,11,7)
      bead(warm,[A(1,126,.0224),A(1,122+f*24,.0217),A(1,122+f*48,.0167)],.00288,14,7)
      let a=P(f<0?67:490,191,.0075)
      rod(gold,[a[0],a[1]-.017,a[2]],[a[0],a[1]+.015,a[2]],.0023,6)
      rod(gold,[a[0]-.012,a[1],a[2]],[a[0]+.012,a[1],a[2]],.0021,6)
    }
    for(let r of [.019,.022]){
      let [x,h,z]=P(267,247,.014)
      bead(warm,t=>[x+r*sin(tau*t),h+r*cos(tau*t),z],.00141,22,6)
    }
 })
}
function quatrefoils(){
 for(let j=0;j<4;j++){
    let h=j<2,f=j%2===0?1:-1
    const A=h?W*.5:H*.5,L=h?H*.5:W*.5
    const p=(s,d,z=.0136)=>{
       let a=(s-.5)*(2*A-2*d)
       return h?[a,f*(L-d),z]:[-f*(L-d),-a,z]
    }
    const surf=(s,t)=>p(s,.005+.031*t,.01201+.00082*cos(t*tau))
    const texture=(q,s,t)=>[.004+s*.992,1-(j+.06+(j==3?1-t:t)*.881)*.25]
    keepGrid(26,3,()=>sheet('oilFrame',60,9,surf,h?f>0:f<0,texture))
    for(let d of [.0023,.005,.0361,.039]){
      bead(d===.005?metal:gold,[p(0,d,.013),p(1,d,.013)],.00156,8,7)
    }
    const count=h?15:23
    for(let i=0;i<count;i++){
       let u=(i+.5)/count
       if(i===(count-1)/2)continue
       for(let k of [1,-1]){
         const fleck=t=>p(u+.415*(2*t-1)/count,.02+.0128*sin(t*PI)*k,.0132+.00076*sin(t*PI))
         bead(i%3===1?metal:warm,fleck,t=>.00082+.00049*sin(PI*t),7,5)
       }
       ellipsoid(gold,...p(u,.02,.014),.00218,.00226,.00161,6,4)
    }
 }
}
function shelf(){
 group(X,imageRail,-.72,0,()=>{
    box('walnut',0,-.034,-.048,W+.034,.067,.236)
    box(warm,0,-.004,-.026,W+.036,.008,.194)
    box(shade,0,-.039,.074,W+.043,.06,.009)
    for(let b of [.002,.012,.062,.066]){
       rod(gold,[-.29,-b,.078],[.29,-b,.078],b<.003?.0042:.0028,7)
    }
    box(warm,0,-.034,.082,.078,.043,.003)
    // Chased lozenges, rolled edges and small round nail heads.
    for(let i=-15;i<=15;i++){
       if(abs(i)<2)continue
       let x=i*.01825
       let y=-.036
       for(let f of [-1,1]){
          rod(metal,[x+.014*f,y-.019,.079],[x-.014*f,y+.019,.079],.00202,6)
          ellipsoid(warm,x,y+.019*f,.079,.0037,.004,.0029,6,4)
          for(let j=0;j<6;j++)ellipsoid(metal,x+f*.0041,y-.015+j*.0056,.079,.00214,.00214,.00208,6,4)
       }
       if(i%4===0)patera(warm,x,y,.086,.0125,6)
    }
 })
}
export function armenianIcon(){
 shelf()
 group(X,imageRail+H*.5,-.757,-.016,()=>{
    box('walnut',0,0,-.022,W-.008,H-.008,.038)
    box(shade,0,0,-.0051,W-.005,H-.006,.0078)
    keepGrid(14,21,()=>sheet('easterOil',32,59,(s,t)=>[(W-.076)*(s-.5),(H-.075)*(t-.5),.0009*sin(t*PI)*sin(s*PI)],false,(p,s,t)=>[s,t]))
    const prof=[[0,-.036],[0,.007],[.002,.012],[.004,.013],[.006,.011],[.033,.01],[.036,.012],[.038,.013],[.04,.011],[.041,.005],[.042,-.002]]
    pictureFrame(W,H,prof,warm)
    quatrefoils()
    wingedCross()
 })
}
