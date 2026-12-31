import {PI,sin,cos,mix,clamp,unit,minus,crossP,grid,block,uv,tint,rand,pick,keepGrid} from './geom.mjs'
import {stepX,stepLevel as level,stairEnd} from './grottoFrame.mjs'
// Each row crosses the flight. The X coordinates are the edges in the
// photographic cloud. For the last eight, a small skew of the nose and
// a fall towards the north can be followed between the two walls.
// Discontinuities in the southern half of the point cloud on stairs
// 6–12 are absent from the photographs looking up and down the flight.
// The wear, hidden courses and depth of the individual joints are inferred.
const n=stepX.length,low=level[n]
const floorCorrection=[0,-.001,-.004,-.001,-.001,0,0,.001,.002,.001,.001,0,-.001,-.001,-.001,-.003,-.004,-.005,-.006,-.005,-.004,-.003]
const skew=[0,0,0,.012,.01,.007,.004,.004,.005,.005,.005,.006,.003,.001,.004,.013,.02,.024,.028,.03,.029,.021]
const incline=[0,.003,.003,0,0,0,0,0,0,0,0,0,0,0,.003,.004,.005,.006,.008,.008,.008,.006]
// The stagger near the lower end follows joints visible looking up the
// flight, with a half-slab at the return. Away from the camera we continue
// the stagger. The widths vary, as on the long landing above the arch.
const joints=[
 [4.16,4.943],[3.973,4.69,5.31],[4.148,4.927],[3.969,4.746,5.466],
 [4.137,4.792,5.475],[3.887,4.581,5.24],[4.215,4.872,5.526],
 [3.905,4.579,5.214],[4.227,4.876,5.534],[3.884,4.548,5.216],
 [4.215,4.906,5.539],[3.871,4.546,5.201],[3.892,4.537,5.178],
 [4.084,4.765,5.463],[3.92,4.369,5.335],[3.884,4.533,5.248],
 [4.14,4.822],[3.741,4.387,4.952],[4.029,4.755],
 [3.625,4.325,5.073],[3.929,4.695,5.366],[3.603,4.31,5.034]
]
const xAt=(i,z)=>stepX[i]-.003+skew[i]*(z-4.53)
const yAt=(i,z)=>i>=n?low:level[i]+floorCorrection[i]+incline[i]*(z-4.55)
function shape(i){
 const wobble=rand(.0003,.0019),amp=rand(.0036,.0074)
 const p0=rand(0,6),p1=rand(0,6),track=rand(4.348,4.693)
 const center=rand(3.8,5.39),outer=rand(.0038,.0091)
 return (z,s)=>{
    const t=z-track
    const foot=Math.exp(-3.83*t*t)
    let rough=sin(z*5.37+p0)*sin(13.96*z+p1)
    let nick=Math.exp(-184*(z-center)**2)
    const wear=(amp*foot+wobble*rough+.0014*nick)*s*s
    return [(.0045*foot+outer*nick+wobble*rough)*s,wear]
 }
}
export function flightStone(){
 // The continuous cores keep the cutaway closed behind the thin facings.
 for(let i=0;i<n;i++){
  const a=i<3?3.56:i<16?3.401:3.251,b=i<3?5.483:i<16?5.871:i<18?5.646:5.928
  const x=stepX[i],X=stepX[i+1]??stairEnd+.297
  if(i<n-1)block('stepBed',x-.058,X-.051,low-.155,level[i+1]-.051,a-.032,b+.048,'B')
  else block('stepBed',x-.057,X,low-.155,low-.031,a,b,'B')
  if(i){
    // Keep the bedding behind the whole skewed riser even near the
    // corners and at the two short landings.
    let end=Math.min(xAt(i,a),xAt(i,b))-.027
    let h=Math.min(yAt(i,a),yAt(i,b))-.0125
    block('stepBed',stepX[i-1]-.014,end,level[i]-.074,h,a,b,'B')
  }
  const list=[a,...joints[i],b].filter((v,j,t)=>!j||v>t[j-1]+.03)
  const edge=shape(i)
  // Fine tool marks along the exposed lip and a narrow bed of mortar.
  const round=rand(.004,.0062)
  const topPoint=(z,s)=>{
    let x0=i?xAt(i-1,z)-.013:x-.044
    let [dx,dy]=edge(z,s)
    return [mix(x0,xAt(i,z)-round,s)-dx,yAt(i,z)-dy,z]
  }
  const nose=(z,t)=>{
    let [x1,y]=topPoint(z,1)
    const a=t*PI*.5
    return [x1+round*sin(a),y-round*(1-cos(a)),z]
  }
  const face=(z,t)=>{
    const [x1,y]=nose(z,1)
    return [x1-.0015*t-.0027*sin(t*PI),mix(y,yAt(i+1,z)-.011,t),z]
  }
  // Use the same profile through each joint in the facing. Compute the
  // normals from the worn surface so the light runs round the front edge.
  function sheet(m,fn,from,to,cols,rows,start=0,end=1,depth=false){
    const p=(u,v)=>fn(mix(from,to,u),mix(start,end,v))
    grid(m,cols,rows,(s,t)=>{
      const P=p(s,t)
      const u=minus(p(s+.002,t),p(s-.002,t))
      const v=minus(p(s,t+.002),p(s,t-.002))
      return [P,unit(crossP(u,v)),P[2],depth?-P[1]:P[0]]
    })
  }
  for(let j=1;j<list.length;j++){
    let from=list[j-1]+.00136,to=list[j]-.00136
    const cols=Math.max(4,Math.ceil((to-from)*17))
    let tone=rand(.925,1.014)
    let m=pick(['travertineStep','travertineStep','stepCream','stepCream','stepSand'])
    const rows=i===3?7:i===12?6:3
    uv(rand(),rand(),()=>tint(tone,()=>{
      keepGrid(2,1,()=>sheet(m,topPoint,from,to,cols,rows))
      keepGrid(2,1,()=>sheet('stepEdge',nose,from,to,cols,4,0,1,true))
      keepGrid(2,1,()=>sheet('stepEdge',face,from,to,cols,1,0,.041,true))
      keepGrid(2,1,()=>sheet(m,face,from,to,cols,4,.041,1,true))
      if(i===3||i===12){
        const offset=(j%2?.37:.41)
        tint(.62,()=>sheet('stepBed',(z,t)=>{
          let p=topPoint(z,t);p[1]+=.00035;return p
        },from,to,cols,1,offset-.00152,offset+.00152))
      }
    }))
    if(j===list.length-1)continue
    const gap=(m,fn,d)=>{
      keepGrid(2,1,()=>sheet(m,(z,t)=>{
        const P=fn(z,t),k=clamp(1-Math.abs(z-to-.00136)/.0024)
        P[0]-=d*.0013*k;P[1]-=(1-d)*.00146*k
        return P
      },to-.0007,to+.00342,4,4,0,1,!!d))
    }
    gap('stepBed',topPoint,0);gap('stepBed',nose,.5);gap('stepBed',face,1)
  }
 }
 // Small horizontal returns at the landing beside the opening.
 block('shellstone',.878,1.271,-.273,-.002,3.228,3.644,'B')
 block('crema',.892,1.263,-.039,.0001,3.265,3.609,'B')
 block('honeyflag',.89,2.013,-.507,-.001,5.454,5.917,'B')
 block('honeyflag',.882,1.99,-.514,-.0014,5.901,6.716,'B')
 block('honeyflag',.872,.906,-.164,.0001,3.396,5.456,'B')
}
