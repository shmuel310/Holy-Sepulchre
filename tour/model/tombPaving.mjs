import {PI,sin,cos,abs,mix,max,min,keepGrid,group,tint,uv,box,quad,block,rod,grid,plane,withSeed,rand} from './geom.mjs'
import {chapelDatum} from './measures.mjs'
import {sheet,course,bead,cat} from './shrineKit.mjs'

// The tomb's local axes run along the long and short edges of the
// chamber. The 2022 published model shows a single large rectangular
// light marble slab with a smaller ochre inset towards its western end.
const Y=chapelDatum
const dark='shrineSeam',light='paleFloor',red='chapelStone',honey='chapelSun',band='chapelRosa'
export function tombPaving(){
 block(dark,-1.151,1.115,.01,Y-.0027,-1.041,1.074,'B')
 const slab=(m,a,b,c,d,h=0)=>quad(m,[a,Y+h,d],[b,Y+h,d],[b,Y+h,c],[a,Y+h,c],.091)
 withSeed(71241,()=>{
   slab(light,-.816,1.116,.239,.731)
   slab('shrineIvory',-.84,1.11,.73,1.037,-.0016)
   for(let j=0;j<4;j++){
     let x=-.814+j*.461
     uv(rand(-1,1),rand(-1,1),()=>tint(rand(.844,1.011),()=>{
       slab(j===3?band:red,x,x+.459,-.113,.237)
       slab(j%2?red:band,x,x+.459,.732,1.028)
     }))
   }
   slab(red,-1.107,-.816,-.047,1.034)
   slab(band,.881,1.07,.232,.533,.00075)
   const round=(m,x,z,y,w,d,r)=>{
     group(x,y,z,0,()=>keepGrid(32,1,()=>course(m,[[-.0003,w,d,r],[0,w,d,r]],
        {cap:'T',steps:10,cut:false})))
   }
   round('chapelDepth',-.591,.478,Y+.00056,.155,.153,.039)
   round('chapelSun',-.591,.478,Y+.00121,.15,.149,.034)
 })
}
