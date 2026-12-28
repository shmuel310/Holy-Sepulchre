// The painted web over the cross. Research fit in skybay.py, with
// a short transition to the lower arch at its western edge. The fit
// samples are concentrated in the east half and against the side walls.
import {qcurve,smooth} from './latinSurface.mjs'
const {sin,cos,PI,abs,min,max,pow}=Math
const mix=(a,b,t)=>a+(b-a)*t
export const x0=33.053,x1=37.426,z0=12.076,z1=16.396
export function nightLevel(x,z){
 const X=35.2775,Z=14.2491,r=x<X?2.2245:2.143
 const u=min(abs(x-X)/r,1),v=min(abs(z-Z)/(z>Z?2.1933:2.3033),1)
 const h=(x<X?.163:.0935)
 const a=8.814-h*pow(u,1.84)-1.8408*(1-qcurve(v,.0108))
 const b=8.814-.3178*pow(v,1.86)-2.2725*(1-qcurve(u,-.034))
 return max(a,b)-.19*pow(u*v,2)
}
const curve=t=>.342-.342*cos(t*PI)+.316*t
export function nightWeb(u,v){
 const x=mix(x0,x1,curve(u)),z=mix(z0,z1,curve(v))
 return [x,nightLevel(x,z),z]
}
if(process.argv[1]?.endsWith('skySurface.mjs')){
 const n=401,f=new Float32Array(n*n*3)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)f.set(nightWeb(i/(n-1),j/(n-1)),3*(j*n+i))
 process.stdout.write(new Uint8Array(f.buffer))
}
