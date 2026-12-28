// Coordinates of the stair enclosure. The floor uses the split section
// in Harvey IV with the local rise at the landing. The bottom treads
// follow the outline measured in four photographs. Upper winders are
// estimated between the arch and the line of the balcony.
export const faceX=23.278,northEdge=10.977,backWall=21.569,calHeight=4.639
export const southAxis=20.584,southArch=.519
export const N={x:24.436,z:10.108,r:.693,t:.233,n:18}
export const S={x:faceX+.524,z:southAxis-.549,r:1.09,lip:.045,t:.257,n:19}
const {max,min,abs,sqrt,atan2,hypot,PI}=Math
const part=t=>min(1,max(0,t))
// Each profile is an open edge. Local u runs along the wall to the south
// and v points east. Arc ends were picked independently on each step.
export const treadArcs=[
 [1.915,-1.358,.666,.041,.074],
 [1.698,-1.111,.711,.044,.035],
 [1.462,-.87,.794,.089,.018],
 [1.237,-.66,.828,.095,-.015],
 [.973,-.414,.903,.076,-.078],
]
export function curve(i,t){
 const [d,u,U,k,x]=treadArcs[i],a=PI*.5*t
 return [faceX+x-(x+d)*Math.sin(a),southAxis+u+(U-u)*(1-Math.cos(a))*(1-k*Math.sin(2*a))]
}
export function lowerProfile(x,z){
 const dx=faceX-x,u=z-southAxis
 let prev=2.23
 for(let i=0;i<6;i++){
    let s=.233
    if(i<5){
       const [d,U,V,k,X]=treadArcs[i]
       if(u<U)return i===0?0:calHeight/S.n*max(0,i-.98*(U-u)/.24)
       const q=part((u-U)/(V-U))
       let c=1-q
       for(let pass=0;pass<3;pass++)c=part(1-q/(1-2*k*c*sqrt(1-c*c)))
       s=(X+d)*sqrt(1-c*c)-X
    }
    if(dx>=s)return calHeight/S.n*(i+part((prev-dx)/max(.031,prev-s)))
    prev=s
 }
 return calHeight/S.n*(6+part((.233-dx)/.282))
}
export function stairBase(x,z){
 const a=x-S.x,b=z-S.z,d=calHeight/S.n
 if(x<faceX+.047)return lowerProfile(x,z)
 if(a<0)return (7+2*part((x-faceX-.047)/.477))*d
 if(b>0)return d*(9+5*part(atan2(a,b)/(PI*.5)))
 return d*(14+5*part(-b/(S.t*5)))
}
export const northHeight=z=>calHeight*part((z-N.z+.148)/(N.t*N.n))
export const northTop=N.z+N.t*(N.n-1),southTop=S.z-4*S.t
