// Facings of the Anástasis. The joints of the regular work follow the
// photographed beds. Each block has a face and a slender chamfer down to
// the bed. The underlying walls remain the cut solids. No tiles obscure
// the opening or flat planes carrying the actual load.
import {PI,sin,cos,sqrt,abs,min,max,ceil,clamp,floor,rand,unit,mix,plus,minus,mul,crossP,interp,withSeed,grid,tint,rod} from './geom.mjs'
// atlas of 16 sampled surfaces, laid out left-to-right and top down
const span=(a,b)=>Math.hypot(...minus(a,b))
export function tile(pt,age=0,k=1,tier=0,material='galleryStone'){
 let n=floor(rand(0,8))
 if(age>0&&rand()<age)n=floor(rand(8,12))
 if(age>.57&&rand()<(age-.57)*2.04)n=floor(rand(12,16))
 let x=(n%4)*.25+.125,y=.875-.25*floor(n/4),fx=rand()>.5?1:-1,fy=rand()>.5?1:-1
 const a=pt(0,0,0),b=pt(1,0,0),c=pt(1,1,0),d=pt(0,1,0)
 let w=max(span(a,b),span(c,d)),h=max(span(a,d),span(b,c))
 if(min(w,h)<.009)return
 const nx=max(1,ceil(w/(tier?.47:1.48))),ny=max(1,ceil(h/(tier===2?.044:tier?.47:1.48)))
 let bevel=min(.143,(.007+.004*age)/w),rim=min(.142,(.006+.005*age)/h)
 let u=rand(.0082,.0115)+.0014*age
 const su=rand(-.0018,.0018),sy=rand(-.002,.002)
 // Blend a shallow crown into the joints of the larger blocks.
 const nx0=tier?nx+2:nx,ny0=tier?ny+2:ny
 let flip=false
 const normal=(s,t)=>{
   const p=pt(s,t,0)
   return unit(minus(pt(s,t,.1),p))
 }
 const basis=unit(crossP(minus(b,a),minus(d,a))),v=normal(.5,.5)
 flip=basis[0]*v[0]+basis[1]*v[1]+basis[2]*v[2]<0
 let variation=rand(.971,1.042)*k*(n>=12?.968:1)
 tint(variation,()=>grid(material,nx0,ny0,(s,t,i,j)=>{
   let X=tier?(i===0?0:i===nx0?1:mix(bevel,1-bevel,(i-1)/nx)):s
   let Y=tier?(j===0?0:j===ny0?1:mix(rim,1-rim,(j-1)/ny)):t
   const U=i===0?-1:i===nx0?1:0,V=j===0?-1:j===ny0?1:0
   const lip=tier&&(U||V)
   let p=pt(X,Y,lip?.0051:u+su*(X-.5)+sy*(Y-.5))
   let N=normal(X,Y)
   if(lip){
     let R=unit(minus(interp(b,c,Y),interp(a,d,Y))),W=unit(minus(interp(d,c,X),interp(a,b,X)))
     N=unit(plus(N,plus(mul(R,U*.49),mul(W,V*.472))))
   }
   return [p,N,x+(X-.5)*fx*.2485,y+(Y-.5)*fy*.2485]
 },flip,!tier))
}
// Lay one row. Its ends may follow a curve. At least two samples across
// the height are used for the boundary stones next to the larger arcs.
function row(pt,y,h,left,right,w,offset,age,tier,tone=1,material){
 const l=typeof left==='number'?()=>left:left,r=typeof right==='number'?()=>right:right
 let a=l(.5),b=r(.5)
 if(b-a<.011)return
 const n=max(1,Math.round((b-a)/w))
 let ends=[0]
 for(let i=1;i<n;i++)ends.push((i+rand(-.123,.126)+offset)/n)
 ends.push(1)
 for(let i=0;i<n;i++){
   let lo=ends[i],hi=ends[i+1]
   const T=(s,t,z)=>{
    let x=mix(l(t),r(t),mix(lo,hi,s))
    return pt(x,mix(y,h,t),z)
   }
   tile(T,age,tone,tier,material)
 }
}
// Facing of one segment of the square piers. Width, height and position
// of the entire pier are already defined on the historic plan.
export function pierSide(a,b,y,h,j,index,face){
 const w=span(a,b)
 const R=unit(minus(b,a)),N=[R[2],0,-R[0]]
 const pt=(x,Y,z)=>[a[0]+x*R[0]+z*N[0],Y,a[2]+x*R[2]+z*N[2]]
 // Broken courses beside the organ, regularised below the patch.
 const broken=index===3&&(face===0||face===1)
 const stage=broken?clamp((h-2.38)*.61):index===13?clamp((h-4.62)*.39):0
 const age=max(stage,h<.6?.56:.112+.264*(j%4===0))
 let k=1
 if(y<.14)k=.791
 else if(y<.61)k=.942
 if(face>1)k*=.976
 row(pt,y,h,0,w,j%3===0?.726:.939,j%2?-.201:.134,age,face===2?0:1,k)
}
// Intrados, arch face and spandrels. All polar coordinates below
// are distances in the developed wall, in metres.
const P=(a,d,y)=>[sin(a)*d,y,cos(a)*d]
export function dressedBay(A,B,a,b,R,S,spring,top,bottom,index,high=false){
 const mid=(a+b)/2,r=(b-a)*R/2
 const L=(mid-B)*R-.0032,H=(mid-A)*R+.0032
 const rocky=!high&&(index===2||index===3||index===12||index===13)
 const age=rocky?(index===3||index===2?.893:.591):high?.156:.118
 const pt=(x,y,z)=>P(mid-x/R,R-z,y)
 const width=min(.326,top-spring-r-.061,-L-r-.026,H-r-.026)
 const reach=r+width
 withSeed(32391+index*831+(high?493:0),()=>{
  const n=high?11:13
  for(let i=0;i<n;i++){
    let start=PI*i/n,end=PI*(i+1)/n,jet=i===(n-1)/2
    const f=(s,t,z)=>{
      let a=mix(start,end,s),l=r-.007+t*(width+.01)
      return pt(l*cos(a),spring+l*sin(a),z+.0115)
    }
    tile(f,age,jet?1.062:1.,1)
    // Only the soffit is stone here. The reveal remains part of
    // the solid arch. The rows continue radially back into the ring.
    for(let j=0;j<2;j++)tile((s,t,z)=>{
      let a=mix(start,end,s),l=r-.011-z
      return P(mid-l*cos(a)/R,mix(R-.01,S,(j+t)*.5),spring+l*sin(a))
    },age*.74,j?.876:.979,high?0:1)
  }
  // Square bedded stones outside the radial joints.
  const pitch=high?.305:.333,limit=spring+reach
  const rows=max(2,Math.round(reach/pitch))
  for(let j=0;j<rows;j++){
   let lo=spring+reach*j/rows,hi=spring+reach*(j+1)/rows
   let dist=t=>sqrt(max(0,reach*reach-(mix(lo,hi,t)-spring)**2))
   for(let sign of [-1,1]){
    const l=sign>0?dist:L,h=sign>0?H:t=>-dist(t)
    row(pt,lo,hi,l,h,.621,j%2?.115:-.125,age,j===rows-1?2:1)
   }
  }
  let n1=max(1,Math.round((top-limit)/pitch))
  for(let i=0;i<n1;i++)row(pt,mix(limit,top,i/n1),mix(limit,top,(i+1)/n1),L,H,.627,i%2?-.163:.231,age*.688,high?0:1)
  if(bottom<spring){
   let n2=max(1,Math.round((spring-bottom)/.341))
   for(let j=0;j<n2;j++){
    let y=mix(bottom,spring,j/n2),h=mix(bottom,spring,(j+1)/n2)
    row(pt,y,h,L,-r,.613,j%2?.21:-.107,.219,0)
    row(pt,y,h,r,H,.613,j%2?.16:-.205,.187,0)
    for(let side of [-1,1]){
      let a=mid-r*side/R
      let q=(d,Y,z)=>P(a+side*z/R,d,Y)
      row(q,y,h,R,S,.671,j%2?.23:-.187,.086,0,.926)
    }
   }
  }
  if(!high){
   // Dark holes left by small fixings near several arch crowns.
   const y=spring+r+width*.628
   rod('pitch',P(mid,R-.015,y),P(mid,R-.023,y),.025,8,.026,true)
   rod('night',P(mid,R-.023,y),P(mid,R-.025,y),.017,8,.014,true)
  }
 })
}
export function doorwayLining(index,width,step,top,sill,slit,sr,h,r,axis,radius){
 const flat=(x,y,z)=>[x,y,z+.002]
 const worn=index===5||index===4
 withSeed(6711+index*939,()=>{
  // Infill follows the two real apertures rather than a painted door.
  // Bed heights copied from the long jamb at P258.
  let archY=step+h-r
  const courses=[step,step+.229,step+.489,step+.763,step+1.034,step+1.319,step+1.604,archY,archY+r, sill,sill+slit,sill+slit+sr,4.053,4.322,4.563,4.819,5.113,5.392,top]
  const outer=width*.5-.006
  for(let j=0;j<courses.length-1;j++){
   let lo=courses[j],hi=courses[j+1]
   if(hi<lo+.012)continue
   let span=sill-.001<=lo&&lo<sill+slit+sr-.001?sr:lo<archY+r-.001?r:0
   let arc=span===sr?sill+slit:archY
   const r0=t=>lo<arc-.001?span:sqrt(max(0,span*span-(mix(lo,hi,t)-arc)**2))+.002
   let age=worn?.568:j<3?.397:.152
   let k=(j===0?.812:j===1?.921:1.048)*(lo>4.79?.931:1)
   if(span===0)row(flat,lo,hi,-outer,outer,.62,j%2?.246:-.145,age,1,k,'storeBlock')
   else {
    row(flat,lo,hi,-outer,t=>-r0(t)+.001,.556,j%2?.157:-.13,age,lo>=arc-.001?2:1,k,'storeBlock')
    row(flat,lo,hi,r0,outer,.541,j%2?.178:-.13,age,lo>=arc-.001?2:1,k,'storeBlock')
   }
  }
  function sweep(r,y,depth,w,n,level,age){
   for(let j=0;j<n;j++){
    const pos=(s,t,d)=>{
     let a=(j+s)*PI/n,l=r+t*w
     return [l*cos(a),y+l*sin(a),d+depth]
    }
    tile(pos,age,level*rand(.96,1.048),1,'storeBlock')
   }
  }
  sweep(r,archY,.021,.173,11,1.021,worn?.55:.223)
  sweep(radius,axis,.052,.286,17,1.033,worn?.65:.201)
  for(let f of [-1,1]){
   for(let j=0;j<7;j++){
     let y=mix(step,axis,j/7),u=mix(step,axis,(j+1)/7)
     tile((s,t,z)=>[f*(radius+s*.227),mix(y,u,t),.049+z],.281,1,1)
   }
  }
 })
}
