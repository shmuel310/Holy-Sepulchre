// The brickwork on the parvis turns by a few degrees. Crossing into
// the door in the real building is consequently not an X-only test.
// Reuse its local metre frame for boundaries, lights and names.
import {chapelUV,gateV,gateU} from '../model/westernFrame.mjs'
import spans from './chapelWalk.json' with {type:'json'}
const rows=[]
for(let i=0;i<spans.length-1;i++){
 const [a,r]=spans[i],b=spans[i+1][0]
 for(let k=a;k<b;k++)rows[k]=r
}
const {round,abs,min,max}=Math
const ease=(a,b,t)=>{t=min(1,max(0,(t-a)/(b-a)));return t*t*(3-2*t)}
export function inWestern(x,y,z){
 if(x< -5.4||x>14.455||z<22.983||z>48.552||y>8.006||y<-.172)return false
 const [u,v]=chapelUV(x,z)
 return v>23.05&&v<47.87&&(u<14.109||u<15.327&&abs(v-gateV)<.844)
}
export function westernName(x,z){
 let [u,v]=chapelUV(x,z)
 if(v<31.038)return 'Forty Martyrs'
 if(v>40.29||u<2.368&&v>=36.28)return u<3.8?'St James · West chapel':'St James'
 return u>13.128?'Parvis door':'St John'
}
export function westernExposure(x,z){
 let [u,v]=chapelUV(x,z)
 let south=max(ease(40.216,42.192,v),ease(3.411,1.529,u))
 // Follow daylight back out to the door. The hanging lamps are brighter
 // in the south room. Use a lower sensitivity on that side of the arch.
 let value=1.36-.247*south+.061*ease(32.281,30.138,v)
 return 1.03+(value-1.03)*ease(15.305,12.406,u)
}
export function westernHead(x,z,eye){
 let [u,v]=chapelUV(x,z)
 if(abs(u-7.046)<1.243&&v>39.577&&v<42.679){
   let bend=ease(39.577,40.356,v)*ease(42.679,41.977,v)
   return eye-max(0,eye-1.51)*bend
 }
 return eye
}
// Contact spans come from bake/chapelFloor.cpp. A half-open interval
// here prevents backtracking into a solid pier during a diagonal step.
// Undefined leaves the surrounding courtyard to its existing walk grid.
export function westernFloor(x,z){
 const [u,v]=chapelUV(x,z)
 if(u>16.621||v<23.05||v>47.61||u< -2.442)return
 const i=round(u*40),r=rows[round(v*40)]
 if(r)for(let k=0;k<r.length;k+=2)if(i>=r[k]&&i<r[k+1]){
    if(u>13.5&&v<33.051)return .012+.091*ease(gateU+.418,gateU-.141,u)
    if(v<31.456)return .103+.036*ease(31.24,30.97,v)
    if(v>40.1&&v<41.39&&abs(u-7.046)<1)return .103+.042*ease(40.31,40.518,v)*ease(40.962,40.683,v)
    return .103
 }
 // Stay clear of the walls on both sides of the approach.
 if(u>15.265&&abs(v-gateV)<.818||u>=14.715)return
 return null
}
