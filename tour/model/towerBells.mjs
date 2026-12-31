// The profiles, clappers and suspensions follow the two Matson views
// (Library of Congress matpc.14430 and .22779). Relative heights also use
// Deror Avi 9409 and 9429, Paumier 2011 and the oblique view by Bukvoed.
// Treat the back of the frame and the ropes as an interpretation. No
// complete inventory of the bells, notes or inscriptions is implied.
import {PI,tau,sin,cos,abs,max,mix,group,ring,grain,tint,grid,box,quad,tube,disk,cyl,profile,rod,coil,ellipsoid,sphere} from './geom.mjs'

function link(x,y,z,r,wire,angle=0,n=10){
 group(x,y,z,angle,()=>{
    const p=a=>[sin(a)*r,cos(a)*r*1.323,0]
    for(let j=0;j<n;j++)rod('twrHook',p(j*tau/n),p((j+1)*tau/n),wire,5)
 })
}
function casting(r,face,tier,kind){
 const N=r>.39?40:30
 const tone=kind===0?'twrPatina':kind===1?'twrBronze':'twrGrey'
 const rim=kind===0?'bellGilt':'bellLip'
 const prof=(m,points,inner=false,n=N)=>profile(m,0,0,0,points.map(([y,w,c])=>[y*r,w*r,c]),n,0,tau,inner)
 // A hollow casting, including the sound bow and a thin return at the lip.
 prof(tone,[[0,.993,rim],[.033,1],[.064,.987],[.123,.942],[.227,.845],[.293,.794],[.423,.714],[.651,.632],[.928,.574],[1.251,.539],[1.374,.533],[1.441,.512],[1.508,.447],[1.56,.326],[1.596,.178],[1.605,.012]])
 prof('twrInner',[[.001,.934],[.139,.768],[.23,.677],[.332,.61],[.45,.596],[.798,.519],[1.208,.458],[1.347,.434],[1.434,.315],[1.487,.12],[1.489,.022]],true,26)
 disk(rim,0,0,0,.994*r,N,false,.929*r)
 // Cast fillets run in pairs at the mouth and on the shoulder.
 for(const [j,[h,w]] of [[.122,.948],[.264,.821],[.363,.757],[.896,.586],[1.19,.555],[1.294,.55],[1.415,.531]].entries()){
    const d=j===0?.022:.013
    prof(j===0||j===5?rim:tone,[[h-d,w+(j<=2?0:-.008)],[h,w+.012],[h+d,w-(j<=2?.024:.01)]])
 }
 // Small raised lozenges set between the shoulder fillets.
 if(r>.381&&face!==2)ring(0,1.241*r,0,.534*r,26,()=>{
   const p=(x,y,z)=>[r*x,r*y,r*z]
   for(let a of [-1,1])quad(rim,p(0,.038,0),p(-.036*a,0,.006),p(0,-.041,.008),p(0,0,.024))
 })
 for(let j of [0,1]){
   group(0,0,0,j*PI,()=>{
     // Relief cross following the taper. Preserve the undecorated band.
     if(r<.406||face===2)return
     const y=.663*r,z=.628*r,t=.041*r
     rod(tone,[0,.439*r,.705*r],[0,.843*r,.593*r],t*.695,6,.018*r,true)
     rod(tone,[-.123*r,y,z],[.123*r,y,z],t*.69,7,.03*r,true)
     for(const f of [-1,1])sphere(rim,.118*r,y,z,.031*r,7,4)
   })
 }
 // Crown loops cast with the shoulders and through-bolt beneath the yoke.
 const t=.083*r
 for(let f of [-1,1]){
    const at=(x,y)=>[f*x*r,y*r,0]
    coil(tone,[at(.232,1.57),at(.237,1.704),at(.196,1.798),at(.133,1.823),at(.056,1.809),at(.029,1.584)],t*.739,7)
 }
 rod('twrHook',[0,1.723*r,-.165*r],[0,1.723*r,.165*r],t,9,t,true)
 for(let f of [-1,1]){
    box('iron',0,1.837*r,.126*f*r,.143*r,.337*r,.055*r)
    rod('bolt',[0,1.723*r,.158*r*f],[0,1.723*r,.197*r*f],.068*r,6,.068*r,true)
 }
 // The clapper is separate from the sound bow, with a ring at its tail.
 rod('iron',[0,1.553*r,0],[0,-.184*r,0],.046*r,9,.048*r)
 ellipsoid('twrHook',0,-.029*r,0,.129*r,.178*r,.129*r,13,8)
 tube('iron',0,-.291*r,0,.071*r,.043*r,.146*r,9)
 link(0,-.392*r,0,.086*r,.018*r)
}
function ringBell(x,y,z,r,face,tier,kind,rope){
 group(x,y,z,0,()=>{
    casting(r,face,tier,kind)
    // The tail of a hanging rope returns towards the interior.
    if(rope){
     let a=-.491*r,b=face===3?-.42:-.52
     const line=[[0,a,0],[0,a-.065,.003],[.083,a-.203,-.08],[.208,a-.366,-.278],[.355,a-.409,b],[.488,22.156-y,-.973]]
     coil('cordBrown',line,.01,5)
     for(const p of line.slice(0,2))sphere('cordBrown',...p,.025,7,4)
     rod('cordBrown',line.at(-1),[.488,21.929-y,-.973],.013)
    }
 })
}
function ironFrame(x,Y,Z,d,w,big){
 const t=big?.177:.096
 box('twrBeam',x,Y,Z,w,t,d)
 for(let f of [-1,1]){
   box('twrFlange',x,Y+f*t*.469,Z,w+.017,.022,d+.038)
   const u=x+f*(w*.5-.126)
   box('iron',u,Y,Z,.059,t+.044,d+.042)
   for(let j of [-1,1]){
      let z=Z+j*(d*.5+.023)
      rod('bolt',[u,Y,z],[u,Y,z+j*.028],big?.033:.024,6,big?.032:.024,true)
   }
 }
}
function frame(face){
 const q=face===3?-.967:face===1?-1.15:-1.223
 const top=face===3?24.604:25.015
 const across=face%2?2.469:2.641
 ironFrame(0,top,q,.137,across*2+.61,true)
 for(let x of [-across,0,across]){
    box('twrBeam',x,23.648,q-.069,.109,3.587,.166)
    for(let z of [-.151,.029])box('twrFlange',x,23.648,q+z,.16,3.587,.019)
    for(let y of [22.047,top]){
      box('twrHook',x,y,q+.062,.226,.289,.025)
      for(let k of [-1,1])rod('bolt',[x,y+.091*k,q+.062],[x,y+.091*k,q+.105],.026,6,.026,true)
    }
    // Keep the braces behind the masonry at the springing line.
    if(face!==3)for(let g of [-1,1])if(abs(x+g*.345)<across){
       rod('twrBeam',[x,top-.393,q-.141],[x+g*.42,top-.038,q-.141],.034,5)
    }
 }
}

// The photograph looks along the south jambs at a steep angle. The largest
// visible bells are at the bottom of this face. On the west, the two
// mouths appear at different heights in each of the two reference views.
const settings=[
 // offset across the opening, lip level, setback, radius and finish
 [
   [[-.026,22.657,-.984,.487,2],[-.269,24.053,-.978,.244,2],[.339,24.219,-1.101,.177,1]],
   [[ .047,22.641,-1.103,.493,2],[-.221,24.174,-.969,.328,1],[.412,24.264,-1.133,.206,1]]
 ],
 [
   [[-.156,22.34,-.967,.338,2],[-.061,23.655,-.996,.521,2]],
   [[ .157,22.32,-1.032,.43,2],[-.313,23.692,-1.013,.43,2],[.384,24.072,-1.027,.277,1]]
 ],
 [
   [[.044,23.019,-1.161,.536,0]],
   [[-.065,23.145,-1.144,.472,1]]
 ],
 [
   [[-.041,23.368,-1.256,.629,2]],
   [[ .097,23.629,-1.253,.481,0]]
 ]
]
export function bay(face,dir,y,z,span){
 grain(.25,()=>{
  // West elevation photographed from the adjoining terrace, with the
  // two ties crossing an otherwise open arch. The other guards have
  // collars below pointed finials.
  if(face!==3){
    const n=face===1?13:12
    for(let j=0;j<=n;j++){
       let x=span*(2*j/n-1)
       box('iron',x,y+.673,z-.452,.02,1.346,.025)
       const h=y+1.339
       tube('twrFlange',x,h-.012,z-.452,.022,.037,.059,6)
       tube('bellGilt',x,h+.047,z-.452,.041,.004,.091,6)
    }
    for(let h of [.107,1.272])box('twrBand',0,y+h,z-.452,span*2.134,.046,.045)
  }
  const bells=settings[face][dir>0?1:0]
  for(const [j,[x,h,d,r,k]] of bells.entries()){
   ringBell(x,h,d,r,face,j,k,h>22.95&&j===0)
   const H=h+r*1.981,
         W=face===0&&j>0||face===1&&j>0&&dir===1?.38:.839,
         top=face===3?24.604:25.015
   ironFrame(x,H,d,.141,W*2,r>=.4)
   for(let f of [-1,1]){
     const l=x+f*(W-.078),T=face===3?-.967:face===1?-1.15:-1.223
     rod('iron',[l,H-.05,d],[l,top+.033,T],.027,6)
     box('twrFlange',l,H,d,.064,.2,.173)
     rod('bolt',[l,H,d-.116],[l,H,d+.116],.02,6,.023,true)
     box('iron',x+r*.165*f,H-.166*r,d,.027,r*.373,.199)
   }
   // Bolt through the vertical strap passes just above the crown.
   box('iron',x,H-r*.147,d,.048,.282*r,.18)
   if(face===3||r>.475){
     for(let f of [-1,1]){
       const b=x+f*.16
       box('twrFlange',b,H+.067,d,.038,.056,.184)
       rod('bolt',[b,H+.066,d],[b,H+.161,d],.016,6,.021,true)
     }
   }
  }
 })
}
export function belfrySupports(face){
 grain(.39,()=>frame(face))
}
// The bays are open to the weather. Close the well below the sill and
// return the reveals, leaving the dark recesses behind the masonry.
export function balcony(){
 box('twrAsh',6.664,21.862,26.94,7.649,.166,7.605)
 for(let i=0;i<12;i++)for(let j=0;j<8;j++){
   let x=3.209+.627*i,z=23.702+.927*j
   tint(.913+.098*cos(i*11.478+j*2.16),()=>box('drumStone',x,21.932,z,.622,.053,.921,'B'))
 }
 // Underside of the modern hip roof. Joists, posts and joints are an
 // estimate from the small amount of timber visible at the eaves.
 for(let i=-9;i<=9;i++)box('walnut',6.734+i*.449,27.986,26.94,.084,.138,8.41)
 for(let f of [-1,1]){
   box('wood',6.662+f*2.678,27.389,26.943,.23,.286,7.78)
   box('twrBeam',6.662,27.679,26.943+f*2.741,8.312,.294,.163)
   for(let g of [-1,1]){
      let x=6.662+f*2.678,z=26.943+g*2.741
      box('twrBeam',x,26.324,z,.111,2.59,.121)
      box('twrFlange',x,27.34,z,.267,.369,.36)
      rod('bolt',[x-.158,27.426,z],[x+.158,27.426,z],.041,6,.041,true)
      rod('twrBeam',[x,26.1,z],[x-.832*f,27.618,z],.071,5)
   }
 }
}
