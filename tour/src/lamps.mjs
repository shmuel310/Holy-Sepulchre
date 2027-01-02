// Fixed viewing positions in the Rotunda, facing the east entrance.
// The details are visual guides, never survey or camera control points.
export const lampViews=[
 {title:'Arch of lamps',eye:[6.03,1.701,.067],centre:[3.41,2.60,.035],width:2.45,height:1.45},
 {title:'Central painting',eye:[5.17,2.43,.116],centre:[3.418,2.916,.046],width:.595,height:.433},
 {title:'Glass and silver',eye:[4.725,2.65,.77],centre:[3.499,2.987,.297],width:.431,height:.424},
 {title:'Below the arch',eye:[4.67,1.778,.096],centre:[3.482,2.55,.036],width:2.07,height:1.38},
 {title:'Gilt mouldings',eye:[5.04,2.64,-1.122],centre:[3.404,2.752,-.606],width:.694,height:.53}
]
export function lampPose(index,w,h,pose){
 const {eye,centre,width,height}=lampViews[index-1]
 const narrow=w<=761,short=h<=510&&w>=527
 const top=short?57:narrow?119:86,bottom=short?66:narrow?150:111
 const span=Math.max(width*h/w,height*h/Math.max(h-top-bottom,h*.47))
 const distance=Math.hypot(...eye.map((v,i)=>v-centre[i]))
 const q=pose(eye,centre,Math.min(104,Math.atan(span/(2*distance))*360/Math.PI))
 q.lift=(bottom-top)/(2*h)
 return q
}
