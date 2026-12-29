// Chapel frame derived from Gibson & Taylor Fig. 3. North is up on the
// page. The baseline and 10 m scale give 39.9 pixels per metre.
// Treads adapted from Moshe Caine, Chapel of Saint Helena, CC BY 4.0
// https://doi.org/10.5281/zenodo.10308131 and 10.5281/zenodo.10368580.
// Centre lines and drops are fits to two local datasets, with no survey
// control at the top. The duplicate LiDAR traces are documented separately.
import {helenaX,helenaZ} from './ambulatoryFrame.mjs'
export const chapelY=-5.006,caveY=-8.218
export function onPlan(u,v){
 const x=(u-965.1)/39.923,z=(v-2284.3)/39.923
 return [helenaX+x+.013*z,helenaZ+z-.013*x]
}
// X at the centre, Z, skew in plan. A dogleg opens into a wider stair.
const upper=[
 [-17.706,1.176,-.169],[-17.323,1.238,-.088],[-16.925,1.308,-.056],
 [-16.495,1.315,-.051],[-16.088,1.256,-.035],[-15.671,1.188,-.018],
 [-15.28,1.126,-.011],[-14.882,1.061,-.016],[-14.517,1.003,-.006],
 [-14.164,.946,-.012],[-13.813,.89,-.019],[-13.416,.824,-.022],
 [-13.025,.762,-.025],[-12.65,.702,-.011]
]
export const upperStep=upper.map(([u,v,m],i)=>{
 const x=u+helenaX,z=v+helenaZ
 const r=i<4?1.17+.135*i:1.536+(i-4)*.006
 return [[x-r*m,z-r],[x+r*m,z+r]]
})
const lower=[-12.269,-11.859,-11.462,-11.046,-10.67,-10.267,-9.86,
 -9.441,-9.02,-8.594,-8.175,-7.741,-7.311,-6.916]
export const lowerStep=lower.map((u,i)=>{
 const x=helenaX+u,w=i<10?2.591:2.041,z=i<10?5.713:5.689
 const dx=w*(i===2||i===3?.008:-.02)
 return [[x-dx,z-w],[x+dx,z+w]]
})
export const mouth=[[48.651,3.831],[47.519,5.998]]
export const flight=[...upperStep,...lowerStep]
// Median riser heights at the centre of the route, adjusted for the
// small tilt of the fitted pavement. The modeller adds local edge wear.
export const treadY=[0,-.202,-.395,-.578,-.771,-.959,-1.148,-1.328,
 -1.501,-1.662,-1.844,-2.026,-2.212,-2.397,-2.578,-2.755,-2.939,
 -3.118,-3.312,-3.483,-3.658,-3.834,-4.019,-4.196,-4.377,-4.551,-4.735,-4.918,chapelY]
export const stairs=flight.map(([[x,z],[u,v]],i)=>[(x+u)/2,(z+v)/2,(treadY[i]+treadY[i+1])/2,Math.hypot(x-u,v-z)/2])
export function flightAt(x,z){
 if(x<45.82||x>62.423)return null
 if(x<stairs[0][0]){
    const centre=x<47.602?4.685+(x-47.602)*.554:x<49.168?4.685+(x-47.602)*1.088:6.389+(x-49.168)*.281
    if(Math.abs(z-centre)>(x<47.85?.655:x<49.68?.388:.576))return null
    return x<50.357?.007:Math.max(0,(x-50.357)/(stairs[0][0]-50.357))*stairs[0][2]
 }
 const n=stairs.length
 let j=0
 while(j<n-2&&stairs[j+1][0]<x)j++
 const a=stairs[j],b=stairs[j+1]
 const t=Math.min(1,(x-a[0])/(b[0]-a[0]))
 const f=i=>a[i]+(b[i]-a[i])*t
 const width=Math.min(f(3)-.414,x<56.977?.94:x<60.329?1.446:1.254)
 // Inner jamb at the sudden widening is north of the lower axis.
 if(x>55.32&&x<57.118&&z<5.146)return null
 if(Math.abs(z-f(1))>width)return null
 return Math.max(chapelY,f(2)+Math.min(0,(b[0]-x)*.29))
}
