import {PI,sin,cos,mix,clamp,minus,crossP,unit,grid,keepGrid,block,poly,uv,tint,rand,pick} from './geom.mjs'
import {caveY,chapelY} from './belowFrame.mjs'
// North retaining wall of the lower flight. Sections of the photographic
// cloud (M. Caine, 2022, CC BY 4.0). Each observation gives the station,
// a smoothed setback at the upper floor, and the batter below it in m/m.
// At the return both records run off the front of the wall. Carry the
// contact through the jamb and flatten it under the sill of the splayed light.
const lines=[
 [.814,3.621,.006],[1.554,3.638,.019],[2.36,3.665,.032],[3.12,3.664,.047],
 [3.784,3.669,.067],[4.294,3.664,.063],[4.891,3.632,.065],[5.271,3.618,.066],
 [5.732,3.604,.055],[6.103,3.579,.049],[6.447,3.542,.052],[6.712,3.505,.044],
 [7.014,3.462,.044],[7.29,3.418,.044],[7.561,3.351,.034],[7.713,3.344,.016]
]
function depth(x,y){
 let j=1
 while(j<lines.length-1&&lines[j][0]<x)j++
 let [a,z,v]=lines[j-1],[b,w,k]=lines[j]
 let t=clamp((x-a)/(b-a))
 let l=Math.max(-y,0),d=mix(z,w,t)+mix(v,k,t)*l
 return d+.00341*sin(10*x+.142)*cos(y*7+x*4)+.00213*cos(y*14.73+x*6)*cos(x*5+y*3)
}
function course(a,b,low,high){
 const x0=a+.0023,x1=b-.0025,y0=low+.0023,y1=high-.0024
 let toe=rand(.064,.39),wear=rand(.121,.848),seed=rand(0,13),shift=rand(-.0033,.0031)
 const n=Math.max(6,Math.ceil((x1-x0)*18)),m=Math.max(5,Math.ceil((y1-y0)*18))
 const warp=s=>.234*s+.383*(1-cos(PI*s))
 function shape(u,v){
  const s=warp(u),t=warp(v)
  const fog=sin(11*s+seed)*sin(9*t+seed*1.1)
  let x=mix(x0,x1,s)+.0019*fog
  let y=mix(y0,y1,t)+.0038*sin(x*3.043+mix(low,high,t))+.0007*fog
  let k=Math.min(s,1-s,t,1-t),lip=.0062*clamp(1.-k*30)
  let nick=.009*Math.exp(-((s-toe)**2)*146)*Math.exp(-t*14)
  let chip=.014*Math.exp(-((wear-t)**2)*149)*Math.exp((s-1)*13)
  let r=.00371*sin(x*14+seed)*sin(y*18+seed)+.00195*fog+.0016*sin(56*s+seed)*cos(46.4*t+18)
  y+=.35*nick
  return [x+.29*chip,y,depth(x,y)+r+shift-lip-nick-chip]
 }
 const surface=pick(['grottoAsh','grottoAsh','grottoAsh','grottoTuff','grottoTuff','grottoSand'])
 uv(rand(0,.92),rand(0,.91),()=>tint(rand(.909,1.024),()=>{
   const nu=Math.max(6,Math.ceil(n/2.94)),nv=Math.max(5,Math.ceil(m/2.81))
   keepGrid(nu,nv,()=>grid(surface,n,m,(s,t)=>{
      const P=shape(s,t)
      let a=minus(shape(s+.002,t),shape(s-.002,t)),b=minus(shape(s,t+.002),shape(s,t-.002))
      return [P,unit(crossP(a,b)),P[0],P[1]]
   }))
   for(let j=0;j<4;j++){
    const norm=[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]][j]
    keepGrid(j%2?nv:nu,1,()=>grid('grottoSand',j%2?m:n,1,(u,v)=>{
      const [x,y,z]=[shape(u,0),shape(1,u),shape(1-u,1),shape(0,1-u)][j]
      return [[x,y,mix(z,depth(x,y)-.058,v)],norm,j%2?y:x,z]
    },true))
   }
 }))
}
export function steppedCheek(){
 const bottom=caveY-chapelY-.138,top=-.067
 // Split the backing at inflections to keep its section close to the
 // curved skin. The recessed face also prevents daylight in small joints.
 for(let i=1;i<lines.length;i++){
   let a=lines[i-1][0],b=lines[i][0]
   poly('grottoMortar',[[a,3.19],[a,depth(a,top)-.041],[b,depth(b,top)-.041],[b,3.19]],bottom,top,'B')
 }
 keepGrid(37,5,()=>grid('grottoMortar',58,13,(u,v)=>{
   const x=mix(.827,7.701,u),y=mix(bottom,top,v)
   return [[x,y,depth(x,y)-.026],[0,0,1],x,y]
 }))
 let y=top
 const beds=[-.362,-.741,-1.183,-1.493,-1.938,-2.317,-2.817,-3.065,bottom]
 for(let i=0;i<beds.length;i++){
   let x=.824,foot=beds[i]
   while(x<7.679){
     let b=x+rand(.398,.947)*(i%2?.926:1.165)
     if(b>7.421)b=7.7
     if(y<-.429*b-.39&&b<6.3){x=b;continue}
     course(x,b,foot,y);x=b
   }
   y=foot
 }
 // Jamb below the arch, with its dressed reveal immediately above.
 block('grottoMortar',6.592,7.483,-.27,.141,3.185,3.602,'B')
}
