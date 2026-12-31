// Metric interpretation of Harvey, plate I. Plan units are metres. The
// ink edges on the right sheet (35.35 pixels/m) give an approximately
// 6.25 by 6.59 m chamber, 1.02 m west door and 3.1 m east recess.
// Vincent & Abel fig.67 marks 6.10 m to the earlier eastern partition.
// Tie the west end to the bay of St Mary of Egypt, the other end to the
// existing photographic reconstruction of Deir es-Sultan. The undercroft
// and the stair between these different surveys have no common levelling.
// Their elevations and even the number of steps are estimates.
export const entranceX=32.54,entranceZ=27.824
export const exitX=56.343,exitZ=16.91559,exitSlope=.07528
export const low={west:33.363,east:39.615,north:23.396,south:30.005,origin:27.36,level:.143}
export const high={west:38.511,east:53.216,north:17.361,south:21.781,origin:20.052,level:3.441}
export const stairZ=24.027,stairWidth=1.167,turnX=42.609,turnWidth=1.061
export const footX=34.963,lastX=40.567,rises=18
export const rise=(high.level-low.level)/rises, tread=(lastX-footX)/(rises-1)
export const footY=i=>low.level+i*rise
export const treadX=i=>footX+i*tread
export const exitLevel=3.786
export const landingDepth=(x,z)=>z-exitZ-(x-exitX)*exitSlope
// Rectangular clearance envelopes behind the two facades. The older
// detail and surrounding roof surfaces continue up to the walls. The
// freshly meshed masonry, vaults and trim close the recesses. The same
// subtraction is used for interactive section infills in src/caps.js.
export const recesses=[
 [31.475,-.015,26.973,33.437,4.473,28.667],
 [33.317,.044,23.34,39.683,8.36,30.067],
 [39.574,.049,25.811,43.366,4.625,28.911],
 [39.576,1.991,23.363,43.193,5.716,24.658],
 [42.022,3.321,21.698,43.194,5.946,24.663],
 [38.461,3.345,17.305,53.321,8.707,21.839],
 [53.171,3.343,17.293,56.997,5.941,21.848],
 [55.938,3.378,16.861,56.743,5.25,17.366]
]
const {min,max,abs}=Math
// Clip a convex polygon against a plane, preserving all linear attributes.
// Dimension here denotes x/y/z on the full mesh, x/z on a horizontal cap.
export function cutAway(poly,boxes,dim,emit){
 function cut(p,start){
  outer:for(let i=start;i<boxes.length;i++){
   let b=boxes[i]
   for(let j=0;j<dim;j++){
    let lo=Infinity,hi=-Infinity
    for(let v of p){lo=min(lo,v[j]);hi=max(hi,v[j])}
    if(hi<=b[j]+1.e-8||lo>=b[j+dim]-1.e-8)continue outer
   }
   for(let j=0;j<2*dim;j++){
    const axis=j%dim,side=j<dim?1:-1,h=b[j]
    let q=[],r=[],a=p[p.length-1],u=side*(a[axis]-h)
    for(let v of p){
     let d=side*(v[axis]-h)
     if(d*u<0&&abs(d)>1.e-9&&abs(u)>1.e-9){
      let t=u/(u-d),m=a.map((x,k)=>x+(v[k]-x)*t)
      q.push(m);r.push(m)
     }
     if(d>=-1.e-9)q.push(v)
     if(d<=1.e-9)r.push(v)
     a=v;u=d
    }
    if(r.length>=3)cut(r,i+1)
    if(q.length<3)return
    p=q
   }
   return
  }
  for(let j=2;j<p.length;j++)emit(p[0],p[j-1],p[j])
 }
 cut(poly,0)
}
