// Groined vault over the chandelier on Calvary. The four corners are
// relief points, not the corners of a regular cube. The transverse arch
// has its own shallower inner ring. See research/ceiling.py.
import {qcurve,smooth} from './latinSurface.mjs'
const {abs,sin,cos,PI,max,min,hypot}=Math
const mix=(a,b,t)=>a+(b-a)*t
const step=t=>.83*sin(PI*.5*t)+.17*t
const L=26.901,R=32.108,N=11.87,S=16.501
const X=29.441,Z=14.056,Y=9.262,A=6.672
export const bounds=[L,R,N,S]
export const apex=[X,Y,Z]
export function greekWeb(a,b){
 const west=a<0,north=b<0
 const u=step(min(1,abs(a))),v=step(min(1,abs(b)))
 const driftX=v*(north?-.061:.226)*(1-u)
 const driftZ=u*(west?-.065:.146)*(1-v)
 const x=mix(X,west?L:R,u)+driftX
 const z=mix(Z,north?N:S,v)+driftZ+(west?0:(north?.136:-.134)*u**.88*min(1,v*3.41)-(north?0:.034)*Math.sin(PI*u)*min(1,v*3.41))
 const p=.238,q=.192
 const highX=Y-(west?.361:.479)*u**1.631
 const highZ=Y-(north?.371:.408)*v**1.684
 // Both webs finish along exactly the same groin. The diagonal
 // carries slightly more rise than a single barrel of like width.
 const h=u>v?A+(highX-A)*qcurve(v,q):A+(highZ-A)*qcurve(u,p)
 const d=max(u,v),r=min(u,v)/max(d,.00001)
 const k=A+(Y-A-(west?.378:.432)*d**1.72)*qcurve(d,.161)
 const f=1-(1-r)**3
 const near=u>v?A+(highX-A)*qcurve(d,q):A+(highZ-A)*qcurve(d,p)
 return [x,h+(k-near)*f*r**1.65,z]
}
export function dNormal(a,b){
 const e=.00027
 const [A,B,C]=greekWeb(a-e,b),[D,E,F]=greekWeb(a+e,b)
 const [G,H,I]=greekWeb(a,b-e),[J,K,L]=greekWeb(a,b+e)
 const x=(E-B)*(L-I)-(F-C)*(K-H)
 const y=(F-C)*(J-G)-(D-A)*(L-I)
 const z=(D-A)*(K-H)-(E-B)*(J-G)
 const s=1/hypot(x,y,z)
 return [x*s,y*s,z*s]
}
if(process.argv[1]?.endsWith('greekSurface.mjs')){
 const n=401,f=new Float32Array(n*n*3)
 f.forEach((_,i)=>{if(i%3===0)f.set(greekWeb(-1+2*(i/3%n)/(n-1),-1+2*Math.floor(i/(3*n))/(n-1)),i)})
 process.stdout.write(new Uint8Array(f.buffer))
}
