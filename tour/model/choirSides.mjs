import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {projectArt,seasonedFrame,patera} from './ornament.mjs'
// The long sides of the Catholicon are dissimilar. EastIcons4 and 5 in the
// common adjusted frame supply the bearings, corners and timber positions.
// To limit keystone distortion on the larger works, interpolate a homography
// on the physical panel rather than four UVs on a single pair of triangles.
function panelWork(m,w,h,corners,gain=1){
  const [[a,b],[c,d],[e,f],[g,h0]]=corners
  const rx=a-c+e-g,ry=b-d+f-h0
  const dt=(c-e)*(h0-f)-(g-e)*(d-f)
  const u=(rx*(h0-f)-ry*(g-e))/dt
  const v=((c-e)*ry-(d-f)*rx)/dt
  tint(gain,()=>grid(m,ceil(w/.175),ceil(h/.165),(x,y)=>{
    const z=1-y,k=1/(1+u*x+v*z)
    const left=a+(c*(1+u)-a)*x+(g*(1+v)-a)*z
    const top=b+(d*(1+u)-b)*x+(h0*(1+v)-b)*z
    return [[(x-.5)*w,(y-.5)*h,.012],[0,0,1],left*k/1280,1-top*k/960]
  }))
}
function casing(x,y,z,w,h,ch,metal='brass',facing='walnut',thickness=.066){
 for(let k of [-1,1]){
   box(facing,x,y+k*(h+ch)*.5,z,w+ch*2,ch,thickness)
   box(facing,x+k*(w+ch)*.5,y,z,ch,h,thickness)
   for(let t of [.119,.71,.887]){
    const dx=w*.5+t*ch,dy=h*.5+t*ch
    const D=z+thickness/2+(t===.71?.006:0)
    rod(metal,[x-dx,y+k*dy,D],[x+dx,y+k*dy,D],ch*(t===.71?.105:.087),6)
    rod(metal,[x+k*dx,y-dy,D],[x+k*dx,y+dy,D],ch*(t===.71?.105:.087),6)
   }
 }
}
// Three closely set panels with a central narrow pendant.
function southCycle(){
 const edges=[-4.192,-.724,.629,4.297]
 const corners=[
  [[441,356],[594,313],[599,544],[424,538]],
  [[629,308],[707,289],[696,546],[612,548]],
  [[713,293],[1071,203],[1074,553],[706,543]]
 ]
 for(let j=0;j<3;j++){
   let w=edges[j+1]-edges[j]-.094,x=(edges[j+1]+edges[j])/2
   group(x,3.246,.143,0,()=>{
     box('wood',0,0,-.061,w+.101,2.578,.131)
     panelWork('panelN',w,2.475,corners[j],1.531)
     casing(0,0,-.008,w,2.475,.049,'gilt','pearl',.088)
     for(let f of [-1,1])rod('pearl',[-w/2-.031,f*1.302,-.007],[w/2+.033,f*1.302,-.007],.016,6)
     for(let p of [-1,1]){
       rod('iron',[p*w*.387,-1.094,-.19],[p*w*.387,-1.252,-.051],.018,7)
       rod('iron',[p*w*.387,.826,-.19],[p*w*.387,1.217,-.051],.023,7)
     }
   })
 }
}
function northBraces(){
 // Oak brace lattice. The upper courses are closer together.
 let X=[-4.46,-3.435,-2.079,-.769,.542,1.846,3.069,4.045]
 let Y=[1.824,2.854,3.586,3.956,5.564,6.379,7.331,7.877,8.209]
 let a=Y[0],b=Y[Y.length-1]
 for(let j=0;j<X.length;j++){
    let x=X[j]
    if(j)box('cedar',x,(a+b)*.5,.038,.103,b-a+.086,.114)
    if(j){
      for(let y of Y){
        rod('antique',[x,y,.083],[x,y,.112],.019,6,.021,true)
      }
      if(j>1)box('cedar',(x+X[j-1])*.5,(6.379+8.209)*.5,.016,.081,1.831,.083)
    }
 }
 for(let y of Y){
   box('cedar',-.219,y,.027,8.541,.093,.097)
 }
 box('russet',-.208,1.821,.061,8.553,.423,.143)
 for(let i=-8;i<=8;i++)rod('antique',[.494*i,1.813,.13],[.494*i,1.813,.146],.041,9,.053,true)
}
function northCases(){
 // Silver-faced Virgin, a shallow case with gilded muntins and the narrower
 // panel closest to the north throne. The offsets are from the wall face.
 group(-2.735,2.288,.264,0,()=>{
   box('walnut',0,0,-.057,1.432,2.004,.192)
   projectArt('choirmary',0,0,.051,1.201,1.793,[140,122,1143,1518],1.022)
   seasonedFrame(0,0,.063,1.202,1.794,'gilt',.112)
   casing(0,0,.048,1.225,1.809,.117,'pearl','bronzeplate',.077)
   for(let j of [-1,1]){
     for(let i=-3;i<=3;i++)patera('gilt',j*.678,.237*i,.089,.047,6)
     for(let i=-2;i<=2;i++)patera('gilt',i*.224,j*.971,.089,.047,6)
   }
 })
 group(-.041,2.919,.312,0,()=>{
   box('walnut',0,0,-.09,2.138,1.574,.179)
   panelWork('choircase',2.024,1.449,[[299,319],[992,292],[1083,800],[224,811]],1.27)
   casing(0,0,0,2.024,1.451,.057,'pearl','garnish')
   for(let x of [-.622,-.011,.583])box('pearl',x,0,.026,.022,1.443,.021)
   for(let y of [-.371,.475])box('pearl',0,y,.027,2.014,.021,.025)
   for(let f of [-1,1])box('pearl',f*.817,.054,.027,.407,.021,.025)
   for(let f of [-1,1]){
     rod('lead',[0,.812,-.04],[f*.622,.998,-.161],.01,6)
     rod('iron',[f*.489,-.765,-.186],[f*.489,-.705,-.03],.022,6)
   }
 })
 group(2.589,2.29,.224,0,()=>{
   box('walnut',0,0,-.036,1.379,1.848,.088)
   panelWork('panelS',1.283,1.757,[[801,481],[857,488],[870,628],[809,634]],1.268)
   casing(0,0,0,1.284,1.756,.051,'antique','wood')
 })
}
function benches(f){
  // Low sloped planks to the south, open rail backs to the north.
  let oak=f===1?'walnut':'wood'
  let count=f===1?2:3,step=f===1?3.602:2.501
  for(let i=0;i<count;i++){
    let w=step-.073
    group((i-(count-1)*.5)*step+.209*f,0,.316,0,()=>{
      let A=w*.5
      box(oak,0,.386,0,w,.053,.389)
      box('walnut',0,.31,.131,w-.031,.117,.041)
      box(oak,0,.31,-.149,w-.031,.115,.052)
      if(f<0){
        box('walnut',0,.732,-.203,w,.152,.042)
        rod('cedar',[-A,.811,-.198],[A,.811,-.198],.013,7)
      }else{
        for(let j=0;j<4;j++)box('walnut',0,.459+j*.063,-.173-j*.018,w,.065,.06)
        rod('wood',[-A,.685,-.227],[A,.685,-.227],.024,7)
      }
      for(let j=-1;j<=1;j++){
         let X=j*(A-.138)
         box(oak,X,.181,.146,.073,.402,.073)
         box(oak,X,.056,0,.069,.069,.312)
         box(oak,X,.19,-.161,.073,.405,.073)
         rod(oak,[X,.312,-.161],[X,f===1?.638:.785,-.231],.034,5)
         for(let k of [-1,1])rod('antique',[X,.314,k*.129],[X,.314,k*.16],.014,6,.014,true)
      }
    })
  }
}

function pierWing(f){
 // Facing west. A projecting marble bolster wraps the foot of each side.
 group(f*4.992,0,7.037,0,()=>{
  box('honey',0,.477,-.188,1.178,1.264,.597)
  for(let [y,w,t,d,m] of [[.211,1.351,.17,.866,'peach'],[.846,1.206,.099,.702,'peach'],[.932,1.186,.073,.738,'honey'],[1.086,1.221,.099,.776,'peach'],[1.155,1.249,.054,.842,'honey'],[1.788,1.224,.079,.801,'crema'],[1.854,1.35,.06,.918,'honey']]){
     box(m,0,y,-.189,w,t,d)
  }
  {
    const a=t=>mix(-1.055,1.142,t)
    const pt=(s,t)=>{
       let v=2*s-1,ang=a(t),r=.496+.173*cos(ang)
       return [r*v,1.467+.373*sin(ang),.081+.213*cos(ang)]
    }
    // one-sided rounded rail, closed at both ends
    {
       grid('breccia',5,16,(s,t)=>[pt(s,t),unit([0,sin(a(t))*.591,cos(a(t))]),s*1.24,t*.713])
       for(let j of [-1,1]){
          grid('peach',2,16,(s,t)=>{
             let p=pt((j+1)*.5,t)
             return [[p[0],p[1],mix(-.268,p[2],s)],unit([j,.415*sin(a(t)),0]),s*.53,t*.776]
          },j>0)
       }
    }
  }
  box('peach',.021*f,3.381,-.179,1.11,3.106,.646)
  box('drapery',-.003,3.321,.163,.498,2.708,.067)
  casing(0,3.318,.199,.483,2.677,.059,'crema','breccia',.056)
  for(let j of [-1,1]){
    box('peach',j*.389,3.354,.134,.183,2.944,.257)
    if(j===f){
       box('honey',j*.469,3.371,.09,.248,3.107,.333)
    }
    // Rib at the join with the green arch of the throne.
    rod('breccia',[j*.405,1.879,.241],[j*.405,4.753,.241],.058,9)
  }
  for(let [y,w,h,d,m] of [[4.762,1.118,.081,.811,'honey'],[4.943,1.201,.317,.792,'peach'],[5.114,1.272,.096,.853,'breccia'],[5.239,1.304,.153,.875,'honey'],[5.372,1.397,.155,.933,'peach'],[5.486,1.312,.082,.865,'crema']]){
    box(m,0,y,-.146,w,h,d)
  }
  if(f===-1)group(-.955,2.532,.286,-.083,()=>{
      box('wood',0,0,-.075,.826,1.215,.155)
      panelWork('panelS',.756,1.144,[[954,491],[1011,484],[1018,569],[962,573]],1.653)
      seasonedFrame(0,0,.019,.757,1.146,'antique',.044)
  })
 })
}
function crossingPier(f){
 // The core behind each canopy; the west face continues down to the
 // gallery wall, while an offset tongue falls behind the side doorway.
 group(f*5.082,0,5.82,-PI/2*f,()=>{
    block('inner',-1.324,1.324,-.707,9.488,f>0?-2.055:-2.367,-.093)
    box('field',0,6.564,-.379,2.609,5.781,.672)
    box('aspen',0,7.441,.019,2.469,3.903,.814)
    box('aspen',f*1.079,2.862,-.073,.489,5.992,1.162)
    box('aspen',-f*1.185,2.836,-.287,.302,5.976,.561)
    // Secondary shafts against the long wall.
    for(let [x,z,r] of [[1.342,-1.386,.244],[1.009,-.427,.342]]){
       cyl('aspen',f*x,-.011,z,r,9.854,19,'')
       profile('aspen',f*x,0,z,[[.007,r*1.272],[.143,r*1.263],[.189,r*1.102],[.218,r*1.118],[.278,r]],18)
       for(let h of [.134,3.732,6.415])cyl('field',f*x,h,z,r+.013,.042,19,'')
    }
 })
 pierWing(f)
}
function courses(f){
 const x0=-4.73,x1=4.709,z0=-.036
 block('inner',x0,x1,-.71,9.51,f>0?-.469:-.621,z0,'BT')
 box('grout',-.004,4.674,-.022,9.413,9.486,.028,'KBT')
 let steps=f>0?14:21
 let r=9.439/steps
 for(let j=0;j<steps;j++){
    let a=x0
    let b=r*j
    while(a<x1-.005){
       let c=min(x1,a+(f>0?rand(1.431,2.512):rand(.679,1.658)))
       if(a===x0&&j%2===0)c-=.464
       let mat=f>0?(j<3?'cipollino':pick(['palechalk','aspen','palechalk','palechalk'])):pick(['aspen','aspen','honey','aspen'])
       tint(rand(.948,1.057),()=>uv(rand(),rand(),()=>{
         block(mat,a+.0035,c-.0035,b+.003,b+r-.003,z0-.009,rand(-.001,.009),'K')
       }))
       a=c
    }
 }
}
export function choirSides(){
 for(let f of [-1,1]){
    crossingPier(f)
    group(f*6.667,0,11.7,-PI/2*f,()=>{
       courses(f)
       tag('furnish',()=>{
         if(f>0)southCycle()
         else {northBraces();northCases()}
         benches(f)
       })
       lamp(.062,4.361,2.793,7.26,2.22,[1,.927,.876])
    })
 }
}

