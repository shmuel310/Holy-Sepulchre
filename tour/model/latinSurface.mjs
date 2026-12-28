// Photogrammetric fits in research/latin_shape.py, with explicit
// impost lines. +X towards the east altar, +Z to the stained south wall.
// The groins have unequal slopes. The last bay narrows sharply as it
// approaches the step in the wall to the right of the Nailing.
const {pow,abs,sin,cos,PI,sqrt,max,min}=Math
const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>max(0,min(1,t))
export const smooth=u=>clamp(u)**2*(3-2*clamp(u))
export const qcurve=(u,f)=>sqrt(max(0,(1-u)*(1+u+2*f)/(1+2*f)))
export const western=[27.466,32.222,17.563,21.457]
export const eastern=[32.542,37.419,17.566,21.463]
function west(x,z){
 let S=6.698,H=8.953
 let v=(z-19.498)/1.9354,u=(x-29.8729-.104*v)/2.2157
 v=(z-19.4984-.0469*max(u,0))/1.9354
 let i=clamp(abs(u)),j=clamp(abs(v))
 let Xh=S+(H-S-(u<0?.1835:.0833)*pow(i,1.77))*qcurve(j,.2366)
 let Zh=S+(H-S-(v<0?.0191:-.026)*pow(j,1.77))*qcurve(i,.1889)
 let high=max(Xh,Zh)+.1241*(1-i)*i*(j-.36)+.1103*(1-j)*j*(i-.46)
 return high
}
function east(x,z){
 let S=6.711
 // The south web meets the west face of a projecting pier
 // at about 36.85. The eastern lunette is only 3.22 m wide.
 const f=smooth((x-34.37)/2.742)
 const high=8.538+.159*smooth((x-33.064)/2.05)-.028*smooth((x-36.26)/1.18)
 const a=19.501-.271*f
 const w=z<a?1.913-.284*f:1.953-.308*f
 let j=clamp(abs(z-a)/w)
 let Xh=S+(high-S)*qcurve(j,.09+.126*f)
 let t=smooth((z-17.566)/3.896)
 let mid=35.164-.225*t
 let i=clamp(abs(x-mid)/(x<mid?2.592-.451*t:2.19-.308*t))
 let v=abs(z-19.52)/1.955
 let hy=8.698-(z<19.52?.223:.011)*v*v
 let Zh=S+(hy-S)*qcurve(i,.103)
 return max(Xh,Zh)
}
export const region=(eastBay)=>eastBay?eastern:western
// Arc spacing concentrates texture samples along the steep edges.
const ease=a=>.5-.409*cos(a*PI)+.182*(a-.5)
export function ceiling(eastBay,u,v){
 let [l,r,n,s]=region(eastBay)
 let x=mix(l,r,ease(u)),z=mix(n,s,ease(v))
 return [x,(eastBay?east:west)(x,z),z]
}
export function normal(f,u,v,h=.0004){
 const a=f(u-h,v),b=f(u+h,v),c=f(u,v-h),d=f(u,v+h)
 let p=(b[1]-a[1])/(b[0]-a[0]),q=(d[1]-c[1])/(d[2]-c[2])
 let L=Math.hypot(p,q,1)
 return [p/L,-1/L,q/L]
}
// A low-resolution grid for inverse projection. The exact same functions
// generate the detailed geometry in the church.
if(process.argv[1]?.endsWith('latinSurface.mjs')){
 let n=360
 process.stdout.write(new Uint8Array(new Int32Array([n]).buffer))
 for(let k of [0,1]){
  let a=new Float32Array(n*n*6),f=(u,v)=>ceiling(k,u,v)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    let u=i/(n-1),v=j/(n-1)
    a.set(f(u,v).concat(normal(f,u,v)),(j*n+i)*6)
  }
  process.stdout.write(new Uint8Array(a.buffer))
 }
}
