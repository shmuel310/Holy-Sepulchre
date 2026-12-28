// Plan registration in metres. Gibson and Taylor, fig. 3. North is up
// on the page. The base line and 10 m scale give 39.9 px per metre.
// Principal axis from the western pair of piers to the eastern pair.
import {helenaX,helenaZ} from './ambulatoryFrame.mjs'
export const chapelY=-4.593,caveY=-8.218
export function onPlan(u,v){
 const x=(u-965.1)/39.923,z=(v-2284.3)/39.923
 return [helenaX+x+.013*z,helenaZ+z-.013*x]
}
// Individual treads. The head of the stair is reconnected to the
// doorway on Harvey plate I. The two plans stop short of the join.
const upper=[[49.886,6.031],[50.268,6.163],[50.613,6.27],[50.965,6.377],[51.281,6.454],[51.595,6.521],[51.991,6.58],[52.351,6.579],[52.752,6.53],[53.133,6.475],[53.497,6.426],[53.874,6.376],[54.196,6.333],[54.567,6.282],[54.856,6.241],[55.139,6.203],[55.455,6.158],[55.778,6.115]]
export const upperStep=upper.map(([x,z],i)=>{
 const r=i<6?1.162+.027*i:1.312+(i-6)*.028
 const m=i<7?.243-.036*i:.007
 return [[x+r*m,z-r],[x-r*m,z+r]]
})
export const lowerStep=[479.5,494.5,511.5,530.5,547,562.5,573,589,607.5,627,647.5,665.5,681].map((u,i)=>[onPlan(u,2197.3+(i>=9?13:0)),onPlan(u-1.2,2388.7-(i>=9?19:0))])
export const mouth=[[48.651,3.831],[47.519,5.998]]
export const flight=[...upperStep,...lowerStep]
export const stairs=flight.map(([[x,z],[u,v]],i)=>[(x+u)/2,(z+v)/2,(i+.5)*chapelY/flight.length,Math.hypot(x-u,v-z)/2])
export function flightAt(x,z){
 if(x<45.82||x>62.423)return null
 if(x<49.897){
    const centre=4.733+(x-47.729)*(x<47.693?.554:.594)
    if(Math.abs(z-centre)>(x<48.857?.655:.719))return null
    return x<49.54?.007:Math.max(0,(x-49.54)/.355)*stairs[0][2]
 }
 const n=stairs.length
 let j=0
 while(j<n-2&&stairs[j+1][0]<x)j++
 const a=stairs[j],b=stairs[j+1]
 const t=Math.min(1,(x-a[0])/(b[0]-a[0]))
 const f=i=>a[i]+(b[i]-a[i])*t
 const width=Math.min(f(3)-.423,x<56.711?1.038:x<60.642?1.446:1.247)
 if(Math.abs(z-f(1))>width)return null
 return Math.max(chapelY,f(2)+Math.min(0,(b[0]-x)*.337))
}
