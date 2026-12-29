// The restoration view is restricted to the small area visible through
// the pane. The nearby rock indications on the two printed horizontal
// sections are *not* enough to reconstruct a buried three-dimensional
// surface. This skin behind the window is a visual interpretation.
import {PI,abs,cos,sin,pow,max,mix,tint,group,lamp,quad,
 rod,ellipsoid,keepGrid,rand,withSeed} from './geom.mjs'
import {sheet,ease} from './shrineKit.mjs'

const trim='rockCasing',inner='caseIron',stone='sepulchreRock'
const width=.436,height=1.03,mid=1.203
const closer=(x,y)=>.051-.044*cos(y*7+x*19)+.017*sin(y*21)+.0079*cos(y*58)
function noise(x,y){
 // Value noise on the patch itself, independent of vertex density.
 const fr=q=>q-Math.floor(q)
 const hash=(x,y)=>fr(43758.756*sin(x*113.549+y*189.73))-.5
 const a=Math.floor(x),b=Math.floor(y)
 const s=ease(0,1,fr(x)),t=ease(0,1,fr(y))
 return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t)
}
function calcite(){
 function depth(x,y){
    const r=.053*noise(x*8,y*9)+.026*noise(x*20,y*17)+.019*noise(x*44,y*37)+.0074*noise(x*131,y*121)
    const fault=closer(x,y)-.121+noise(x*27,y*41)*.041
    const fissure=pow(max(0,1-abs(x-fault)*15),2)
    const shelf=.062*ease(.39,.493,y+.027*sin(19*x))+.082*ease(-.21,-.439,y+.078*cos(x*19))
    return -.227+r-.051*sin(9.46*x+.397*sin(y*8))-.096*fissure-shelf+.032*cos(19*y+3.491*x)
 }
 const p=(s,t)=>{
    let x=(s-.5)*.517,y=(t-.5)*1.15
    return [x,y,depth(x,y)]
 }
 keepGrid(32,59,()=>sheet(stone,94,175,p,false,([x,y,z])=>[x-.368*z,y+.601*z]))
 withSeed(335,()=>{
   for(let i=0;i<81;i++){
      let y=rand(-.476,.459),x=rand(-.191,.189)
      if(i<30)x=closer(0,y)-.123+rand(-.063,.061)
      let w=rand(.003,.019),r=rand(.6,1.7)
      tint(rand(.698,1.117),()=>{
         sheet(stone,10,6,(s,t)=>{
           let u=sin(PI*t),a=2*PI*s
           let g=w*u*(.984+.134*sin(a*3+3.742*i)+.162*cos(a*4+t*6))
           return [x+g*cos(a)+.269*w*cos(PI*t),y+r*w*cos(PI*t),depth(x,y)+g*sin(a)*.817]
         },false,([a,b,z])=>[a-.371*z,b+.67*z])
      })
   }
 })
 lamp(.031,.283,-.081,.019,.227,[1,.965,.893])
 lamp(.117,-.221,-.072,.009,.209,[1,.969,.931])
}
function rect(m,w,h,insideX,insideY,start,end){
 // A mitred front with four matching inner and outer returns.
 const corners=(w,h,d)=>[[-w/2,-h/2,d],[w/2,-h/2,d],[w/2,h/2,d],[-w/2,h/2,d]]
 const a=corners(w,h,start),b=corners(w,h,end)
 const c=corners(insideX,insideY,end),d=corners(insideX,insideY,start)
 for(let i=0;i<4;i++){
   let j=(i+1)%4
   for(const [r,u]of [[a,b],[b,c],[c,d]]){
     keepGrid(1,1,()=>quad(m,r[i],r[j],u[j],u[i],.089))
   }
 }
}
export function rockWindow(){
 group(0,mid,0,0,()=>{
   rect('shrineGrey',.474,1.122,.341,.946,-.499,-.012)
   rect('shrineAsh',.393,1.026,.334,.941,-.31,-.003)
   rect(inner,.441,1.033,.341,.94,-.018,.017)
   rect(trim,width,height,.334,.941,-.001,.032)
   rect('vigilSilver',.4362,1.0301,.434,1.028,.029,.0326)
   rect('silvered',.343,.949,.317,.919,.009,.023)
   rect(inner,.333,.932,.311,.907,.002,.015)
   rect(trim,.327,.919,.305,.906,-.062,.007)
   rect('vigilSilver',.315,.912,.306,.898,-.005,.0061)
   for(let f of [1,-1]){
      rod(trim,[f*.17,-.469,.032],[f*.17,.47,.032],.0016,6)
      for(let v of [-.428,.407])ellipsoid('silvered',f*.181,v,.032,.0025,.0025,.0017,8,5)
   }
   keepGrid(2,3,()=>quad('plateGlass',[-.155,-.455,-.001],[.155,-.455,-.001],[.155,.455,-.001],[-.155,.455,-.001],.209,[0,0,1,1]))
   calcite()
 })
}
