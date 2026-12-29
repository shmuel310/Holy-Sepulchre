// Folded inscription on the marble panel over the burial place.
// Centre line and pitches follow the rectified views in inner/orthoFit.
// The west end under the silver cover remains unlettered.
import {PI,tau,sin,cos,abs,sqrt,atan2,hypot,mix,clamp,min,max,pow,keepGrid,
 group,tint,uv,grid,box,block,panel,rod,ellipsoid,plus,mul,unit,crossP} from './geom.mjs'
import {sheet,bead,section,ease,cat} from './shrineKit.mjs'
import {heights} from './reliefMap.mjs'
import {leafScroll,patera} from './ornament.mjs'
const stone='tombMarble',black='scriptDark',shadow='tombAsh',high='shrinePearl'
const letters=heights('tombScroll',734,52)
const X=-.01
export function topLine(x){
 const w=abs(x+.095)
 return 2.353-.198*ease(.044,.819,w)+.013*ease(.744,1.064,w)+.0048*sin(14*w)
}
function yFold(x){
 const d=abs(x+.021)
 return topLine(x)-.187+.021*ease(.666,.842,d)
}
// Front, return and bead along the bottom of each interrupted roll.
// Use true surfaces (including the return face) through the switchback,
// so the bellies cast a shadow and read from below.
const pitch=.0836
const knot0=[[0,.132],[.036,.151],[.046,.161],[.056,.164],[.073,.161],[.081,.155]]
const roll=[[.081,.155],[.085,.146],[.084,.131],[.077,.12],[.066,.116],
 [.053,.116],[.046,.113],[.044,.103],[.049,.096],[.061,.094],[.071,.097],[.082,.106]]
const arm=[[.082,.106],[.095,.123],[.11,.143],[.128,.16],[.142,.165],[.156,.162],[.1646,.155]]
const outer=[[.082,.106],[.096,.123],[.119,.14],[.143,.147],[.162,.145],[.181,.14],[.19,.133]]
function point(i,f,s,returning=false){
 const up=returning?roll:i===0?knot0:i===9?outer:arm
 const [a,d]=cat(up,s)
 const n=returning?i:max(0,i-1)
 let x=a+n*pitch
 // Gradually shorten the final folds to fit the corner moulding.
 x-=.017*ease(.716,.89,x)
 const m=X+x*f
 const grad=ease(.597,.895,x)
 const depth=(d-.013*grad-.006*ease(.231,.618,x))*.991
 const Y=yFold(m)+.013*(d-.12)*13.1+.003*cos(14*x)
 return [m,Y,depth]
}
function uvAt(i,f,s,t){
 const j=i*f
 const u=j===0?(.5+s*f*.5)*418+675:
    (j<0?(j+3)*225:1093+(j-1)*225)+(f>0?s:1-s)*225
 return [clamp(u/3118,.0003,.9997),.002+.996*t]
}
function folded(f,i,isReturn){
 const has=!isReturn&&f*i>=-3
 const w=isReturn?18:28
 function pt(s,t,back=false,move=true){
   const [x,a,d]=point(i,f,s,isReturn)
   const dy=a+.034+.0026*sin((i*4+s*(i===0?4:5))*tau)
   let up=mix(dy,topLine(x)+.014,t)
   let nudge=has&&!back&&move?letters(...uvAt(i,f,s,t)):0
   return [x,up,d+.0031*t+nudge*ease(0,.09,s)*ease(1,.94,s)-(back?.012:0)]
 }
 keepGrid(14,5,()=>{
   sheet(has?'tombScroll':stone,w,has?19:6,(s,t)=>pt(s,t),f<0,has?(p,s,t)=>uvAt(i,f,s,t):undefined,.005,.006)
   sheet(shadow,w,4,(s,t)=>pt(s,t,true),f>0)
 })
 // Reeds below the lettering. Ridge height fades into the upper band.
 function apron(s,t,k=0){
   const [x,y,d]=point(i,f,s,isReturn)
   const b=.034+.0026*sin((4*i+s*(i===0?4:5))*tau)
   const q=i===0?4:5
   const l=.003*(.5-.5*cos((s*q-t*.267)*tau))
   return [x,y+b*t,d+(.0077+l)*sin(PI*t)+.002*(1-t)+k]
 }
 keepGrid(9,3,()=>{
   sheet(stone,w,7,apron,f<0)
   sheet(shadow,w,4,(s,t)=>apron(s,t,-.012),f>0)
   sheet(shadow,w,3,(s,t)=>apron(s,0,-.013*t),f>0)
 })
 keepGrid(5,10,()=>{
   bead(high,t=>apron(t,.037),.00474,w,7)
   bead(shadow,t=>apron(t,.159),.0016,w,5)
   bead(stone,t=>apron(t,.888),.00178,w,6)
 })
 if(i===9){
   sheet(shadow,4,7,(s,t)=>plus(pt(1,t,false,false),[0,0,-.012*s]),f<0)
 }
}
function marbleRoll(){
 for(let f of [-1,1]){
   for(let i=0;i<=9;i++){
     folded(f,i,false)
     if(i<9)folded(f,i,true)
   }
 }
 // Solid black cross. Lateral arms turn slightly upward. 
 const Q=(x,h)=>{
   const u=x<0?-1:1
   let s0=0,s1=1
   for(let i=0;i<15;i++){
     const t=.5*(s0+s1)
     if(abs(point(0,u,t)[0]-X)<abs(x))s0=t
     else s1=t
   }
   return [X+x,h,point(0,u,.5*(s0+s1))[2]+.0038]
 }
 const t=2.276
 const strokes=([a,b,c,d],r)=>{
    const ln=s=>Q(mix(a,c,s),mix(b,d,s))
    keepGrid(5,8,()=>bead(black,ln,r,17,7,.69))
 }
 strokes([0,t-.083,0,t+.056],.0058)
 for(let f of [1,-1]){
   strokes([0,t,.047*f,t+.006],.0062)
   const tip=(a,h,b,h2,r)=>{rod(black,Q(a,h),Q(b,h2),.0022,6,r);ellipsoid(black,...Q(b,h2),r,r*.866,.003)}
   tip(0,t+.059*f,0,t+(f>0?.045:-.069),.0115)
   strokes([.06*f,t+.008,.044*f,t+.007],x=>.0014+x*.01)
 }
}
function rim(){
 const band=[[.001,.034],[-.001,.116],[-.006,.148],[-.003,.153],[.003,.166],[.01,.169],
   [.015,.168],[.019,.16],[.022,.158],[.026,.154],[.092,.153],[.096,.16],[.101,.164],[.109,.16],[.115,.149],[.115,.086],[.113,.029],[.108,-.014]]
 const val=(x,a,z)=>[x,topLine(x)+a,z+.004*cos(5*x)]
 const trace=(s,t)=>val((s-.5)*1.859,...section(band,t))
 keepGrid(88,17,()=>sheet(stone,176,17,trace))
 for(let i of [3,5,7,9,11,13]){
   let [a,d]=band[i]
   bead(i===7?shadow:high,t=>val((t-.5)*1.859,a,d),i===7?.0014:.0023,166,6)
 }
 for(let j=-15;j<=15;j++){
   const x=j*.0594-.017
   // Overlapping water leaves with a folded lip.
   const bez=(s,t)=>{
     const a=s*2-1,g=.026+.0066*cos(a*PI)
     let u=.029*a*(.26+.761*sqrt(t))
     let h=g+.062*t+(.008*a*a-.002)*t
     const lip=.0145*ease(.88,.986,t)
     const r=t*PI
     let d=.154+lip+.008*sin(r)+.007*(.5+.5*cos(a*5.16*PI))*sin(r)
     return val(x+u,h,d)
   }
   keepGrid(5,3,()=>sheet(stone,25,12,bez))
   for(let f of [0,1]){
     bead(high,t=>bez(f,t),.00313,12,6)
     let p=bez(f,.965)
     ellipsoid(high,p[0],p[1],p[2],.0066,.0052,.0045,8,5)
   }
   bead(high,t=>bez(t,.98),.00255,12,6)
   for(let f of [-1,0,1]){
     const line=t=>[x+f*.0111*(.5+.65*t),topLine(x+f*.0111*(.5+.65*t))+.036+.046*t,.16+.0114*sin(t*PI)]
     bead(stone,line,t=>.0016+.0027*sin(t*PI),10,5)
   }
 }
}
export function foldedText(){
 group(0,0,-.915,0,()=>{
    marbleRoll()
    rim()
 })
}
