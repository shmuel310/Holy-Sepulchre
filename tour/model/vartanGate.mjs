// Iron door on the north side of St Helena at the remote access to the
// excavations. Ratios measured on the rectified Djampa 2014 view
// (CC BY-SA 4.0). The 2023 Petrosyan frame and the photographic cloud
// supply the approximate outer opening. No lens solution for the corridor.
import {sin,cos,PI,tau,abs,min,max,clamp,rand,pick,withSeed,group,grid,box,block,
 keepGrid,uv,tint,rod,ellipsoid,coil,lamp,profile,cyl,quad,skin} from './geom.mjs'
import {medal} from './helenaRail.mjs'
import {sheet} from './vartanStone.mjs'
const dark='varWire',red='varIron',pale='varSilver',coal='varBlack'
// Sweep a closed round or flat profile along a run of ironwork.
export function curvedBar(m,curve,w,thick=w,n=22,j=6,lod=4){
 const pt=(s,t)=>{
   const [x,y,z]=curve(s),L=curve(s-.00025),R=curve(s+.00025)
   const dx=R[0]-L[0],dy=R[1]-L[1],D=Math.hypot(dx,dy)||1
   const a=t*tau
   return [[x-dy/D*w*cos(a),y+dx/D*w*cos(a),z+thick*sin(a)],
           [-dy/D*cos(a),dx/D*cos(a),sin(a)],s*.391,t*w*tau]
 }
 const cb=()=>grid(m,n,j,pt)
 if(lod)keepGrid(lod,3,cb)
 else cb()
}
function loops(x,y,w,h,z,d,vert=false,mat=red){
 const arc=(u,k)=>{
   let a=PI*(u-.5),s=sin(a),c=cos(a)
   // Long straight portions, with shorter rounded caps.
   let sq=min(1,max(0,(w-h)/(w+h)))
   let v=w*(.543*(.5+sq)*2*(u-.5)+(1-.543*(.5+sq))*s)
   let r=h*k*(c<0?c:c**(.357+.623*(1-sq)))
   return vert?[x+r,y+v,z]:[x+v,y+r,z]
 }
 for(let k of [-1,1])curvedBar(mat,s=>arc(s,k),d,.008,18,6,7)
}
export function ironGate(){
 // The proportions vary from the top of the aperture to the sill.
 // The mesh grid sits behind the reverse curves of the forged straps.
 const w=1.196,H=2.105-.147
 group(4.982,.147,.268,0,()=>withSeed(43531,()=>{
   keepGrid(1,1,()=>{for(let k of [-1,1]){
     box(coal,k*(w/2+.02),H/2,-.054,.065,H+.022,.19)
     box(red,k*(w/2),H/2,.035,.036,H+.016,.048)
     box(dark,k*(w/2-.022),H/2,.057,.012,H,.009)
     box(red,k*.419,H/2,.045,.019,H-.018,.039)
     box(coal,0,H/2+k*(H/2-.021),.023,w+.078,.042,.083)
     box(red,0,H/2+k*(H/2-.024),.061,w+.039,.031,.023)
     box(red,0,H/2+k*.759,.053,w-.028,.018,.02)
     for(let j=0;j<7;j++){
       loops(k*.501,H/2+(j-3)*.262,.126,.067,.054,.006,true)
       box(dark,k*.499,H/2+(j-3.5)*.261,.054,.164,.012,.029)
     }
     for(let i of [-1,1])loops(k*.211,H/2+i*.852,.199,.074,.051,.006)
   }})
   for(let i=0;i<11;i++){
      loops(0,H/2+(i-5)*.138,.408,.068,.057,.0065)
   }
   // Thin bronze wire mesh, hand-set around the central wheel. Neither
   // a flat black door nor a low-frequency checker survives at this scale.
   for(let j=0;j<2;j++){
      let n=j?79:45
      for(let i=1;i<n;i++){
         let u=(i/n-.5)*(j?H:w)
         let x=j?.572:u,y=j?u:.933
         let A=[j?-x:x,j?H/2+y:H/2-y,.012],B=[x,H/2+y,.012]
         rod(i%4===0?dark:coal,A,B,.00162,4)
      }
   }
   const Y=1.462,z=.089
   keepGrid(14,1,()=>medal(dark,0,Y,z,.172,.183,.017,48))
   for(let j=0;j<8;j++){
      const a=(j+.5)*PI/4,v=[.134*cos(a),.134*sin(a)]
      curvedBar(red,s=>{
         let b=a+(j%2?1:-1)*s*PI*2.63,q=.049-.042*s
         return [v[0]+q*cos(b),Y+v[1]+q*sin(b),z]
      },.0033,.004,22,5,0)
      for(let k of [-1,1]){
         let b=a+k*.212
         rod(red,[v[0]+.022*cos(b),Y+v[1]+.022*sin(b),z],[.164*cos(b),Y+.164*sin(b),z],.0042,5)
      }
   }
   // Pierced central cross with flared tips.
   keepGrid(1,1,()=>{
   box(red,0,Y+.011,z,.016,.217,.022)
   box('varBronze',0,Y+.021,z,.153,.016,.021)
   for(let k of [-1,1]){
     box(red,.074*k,Y+.021,z,.011,.046,.023)
     for(let j of [-1,1])rod(red,[.035*k,Y+.021,z],[.071*k,Y+.021+j*.022,z],.0051,5)
     box(red,0,Y+.011+.109*k,z,.045,.012,.022)
     for(let j of [-1,1])rod(red,[0,Y+.011+.063*k,z],[j*.024,Y+.011+.109*k,z],.0051,5)
   }
   // Recessed latch, silver key cylinder, keeper plate and hinge pins.
   box(red,-.503,.753,.093,.199,.177,.057)
   box(pale,-.584,.713,.116,.087,.136,.028)
   rod('brass',[-.58,.725,.115],[-.58,.725,.147],.013,16,.013,true)
   box(dark,-.58,.722,.148,.0034,.015,.002)
   })
   for(let j of [-1,1])for(let i of [-1,1])ellipsoid(dark,-.583+j*.031,.717+i*.05,.129,.0037,.0037,.002,6,4)
   for(let y of [.143,.981,1.817]){
     cyl(red,.598,y,.076,.016,.13,9)
     cyl(pale,.598,y+.087,.076,.017,.012,9)
     box(red,.558,y+.054,.069,.111,.056,.014)
   }
   // Stone-lined recess, a dark mesh backing the passage farther in.
   for(let k of [-1,1]){
      block('varChalk',w/2*k-.036,w/2*k+.032,0,H,-1.258,-.053,'B')
      for(let j=0;j<6;j++){
        const x=k*(w/2-.037)
        box('varSalt',x,.188+j*.353,-.654,.041,.348,1.174,'B')
      }
   }
   block('varFace',-.644,.644,H-.023,H+.074,-1.327,.029)
   block('varField',-.644,.644,-.096,.014,-1.33,.039)
   block(coal,-.627,.627,.009,H,-1.369,-1.339)
   for(let k=0;k<3;k++)box('varField',-.249,.11+.198*k,-.419-.306*k,.689,.192,.354,'B')
   for(let j=0;j<7;j++)box('varBlack',j*.121-.184,.974,-1.254,.018,1.897,.019)
   lamp(.214,1.643,-.373,.237,.448,[1,.841,.703])
 }))
}
// Barriers protecting the two edges of the trap, seen in Madain Project
// 'Access Stairs'. Pointed ovals between the round terminal loops.
export function guardRail(x,z,X,Z,y=0){
 const w=Math.hypot(X-x,Z-z),A=Math.atan2(z-Z,X-x),H=.904
 group(x,y,z,A,()=>{
   const M='varBlack'
   const n=Math.max(3,Math.round(w/.157)),D=(w-.03)/n
   keepGrid(1,1,()=>{
     for(let x of [.012,w-.012])box(M,x,H*.5,0,.036,H,.037)
     for(let [v,d] of [[H,.033],[H-.173,.019],[.162,.019],[.012,.023]])box(M,w/2,v,0,w,d,.036)
     for(let j=1;j<n;j++)box(M,.014+D*j,H/2,0,.012,H-.016,.025)
   })
   for(let j=0;j<n;j++){
      const x=.015+(j+.5)*D
      for(let [v,ry] of [[.086,.066],[H-.081,.072],[.446,.262]]){
        curvedBar(M,s=>[x+(.5*D-.008)*sin(s*tau),v+ry*cos(s*tau),0],.007,.01,22,6,7)
      }
   }
   for(let x of [.015,w-.015])cyl('varBronze',x,H-.012,0,.022,.019,12)
 })
}
