// Axes of the crossing relative to the centre of the Anastasis.
// See research/crossadjust.py and the registration notes in the study.
export const domeX=21.1466,domeZ=.0316,innerY=26.8921,innerR=4.9955,rise=5.4735,power=1.7939
const camera=(eye,mat,params,h)=>p=>{
 const [f,cx,cy,k1]=params
 let X=p[0]+domeX-eye[0],Y=p[1]-eye[1],Z=p[2]+domeZ-eye[2]
 const [u,v,w]=mat.map(([a,b,c])=>a*X+b*Y+c*Z)
 let scale=f/w*(1+k1*(u*u+v*v)/(w*w))
 return [(cx+scale*u)/1280,1-(cy+scale*v)/h]
}
export const overhead=camera([20.8216,2.4764,.2590],[
 [-.0011,.0002,1],[.9999,.0107,.0011],[-.0107,.9999,-.0002]
],[2039.8274,656.3163,597.0252,-.0137],1293)
export const wideCrossing=camera([20.5576,2.3413,.1499],[
 [-.0169,.0041,.9998],[.9991,-.0392,.017],[.0392,.9992,-.0035]
],[992.701,634.3736,434.0857,-.0947],848)

export const calvaryView=camera([23.8323,5.8831,15.545],[
 [.9771,-.0087,-.2128],[-.154,-.7191,-.6776],[-.1471,.6949,-.7039]
],[1955.7917,636.3245,409.7854,.0756],855)
export function CalvaryArc(x,y,d,j) {
  // From local coordinates on an inside arch to a north-side reference bay.
  let a=j*Math.PI/8,c=Math.cos(a),s=Math.sin(a)
  return calvaryView([x*c+d*s,y,x*s-d*c])
}


export const highCrossing=camera([21.1304,.7892,-.0718],[
 [.0123,-.0001,.9999],[.9998,.0186,-.0123],[-.0186,.9998,.0003]
],[1348.3131,641.9931,608.7009,-.0602],1280)


export const angelWall=camera([24.8172,2.5017,1.0312],[
 [.0334,-.0839,-.9959],[-.9593,-.2824,-.0084],[-.2805,.9556,-.0899]
],[1101.357,650.4337,484.002,.0495],960)

