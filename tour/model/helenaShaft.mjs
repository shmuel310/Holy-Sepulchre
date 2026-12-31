import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,cutRecord,keepGrid} from './geom.mjs'
import {rows,flanks,shaftAt} from './helenaFrame.mjs'
import {capital} from './helenaBells.mjs'
// Two different western pedestals. Half-width, half-depth and corner
// radius are local dimensions of the square courses at the stated height.
// Each face blends into a worn quarter-round, sharing the edge normals.
// The final ring sits just inside the round moulding.
function pedestal(contour){
 for(let i=1;i<contour.length;i++){
   const [y,a,b,c,m]=contour[i-1],[Y,A,B,C]=contour[i]
   const h=Y-y
   if(h>.009)cutRecord(9,0,y,0,h,a,b,c,A,B,C)
   for(let j=0;j<4;j++){
     const g=j*PI/2,x=j<2?1:-1,z=j===0||j===3?1:-1
     for(let flat of [false,true]){
       const point=(s,t)=>{
          const w=mix(a,A,t),d=mix(b,B,t),k=mix(c,C,t)
          const angle=g+(flat?1:s)*PI/2
          const u=x*(w-k),v=z*(d-k)
          return [(flat&&j%2===1?u*(1-2*s):u)+k*sin(angle),y+h*t,
                  (flat&&j%2===0?v*(1-2*s):v)+k*cos(angle)]
       }
       keepGrid(flat?1:2,1,()=>grid(m,flat?6:8,h>.18?4:1,(s,t)=>{
          const P=point(s,t),D=minus(point(s,1),point(s,0))
          const r=g+(flat?1:s)*PI/2
          const normal=unit([h*sin(r),-D[0]*sin(r)-D[2]*cos(r),h*cos(r)])
          const uvh=hypot(D[0],h,D[2])*t
          return [P,normal,(j+.482)*1.18+(flat?s*(j%2===0?b+B-c-C:a+A-c-C):c*(s-1)*PI/2),y+uvh]
       }))
     }
   }
 }
}
function westernFoot(j){
 if(!j){
   group(.036,0,.032,.021,()=>{
     pedestal([
      [-.012,.361,.375,.023,'oldcut'],[.042,.355,.369,.021,'shellstone'],
      [.072,.348,.362,.018,'shellstone'],[.081,.344,.358,.016,'coquina'],
      [.099,.327,.341,.014,'sienna'],[.105,.322,.336,.013,'coquina'],
      [.369,.322,.336,.017,'sienna'],[.379,.32,.334,.014,'oldcut'],
      [.387,.32,.334,.013,'shellstone'],[.397,.331,.345,.019,'shellstone'],
      [.406,.345,.36,.024,'coquina'],[.423,.352,.365,.027,'shellstone'],
      [.466,.352,.365,.028,'coquina'],[.48,.348,.361,.029,'coquina'],
      [.494,.342,.356,.025,'oldcut'],[.499,.337,.351,.023,'sienna'],
      [.504,.337,.351,.023,'shellstone'],[.516,.33,.344,.024,'shellstone'],
      [.538,.326,.34,.03,'shellstone'],[.556,.319,.333,.041,'shellstone'],
      [.569,.313,.327,.064,'coquina'],[.581,.298,.307,.263]
     ])
   })
   profile('coquina',.028,0,.023,[[.536,.289],[.57,.324],[.58,.34],[.595,.35],
     [.608,.351],[.621,.341],[.633,.326],[.642,.305],[.65,.293],[.658,.291],[.666,.272]],56)
 }else{
   group(.026,0,-.018,-.019,()=>{
     pedestal([
       [-.014,.554,.528,.051,'coquina'],[.03,.55,.524,.053,'shellstone'],
       [.064,.54,.515,.056,'coquina'],[.237,.532,.504,.066,'coquina'],
       [.268,.528,.5,.068,'shellstone'],[.287,.517,.492,.072,'shellstone'],
       [.303,.505,.481,.086,'shellstone'],[.319,.481,.46,.109,'oldcut'],
       [.325,.473,.454,.116,'sienna'],[.331,.467,.448,.12,'coquina'],
       [.344,.436,.425,.167,'shellstone'],[.355,.394,.385,.283],
     ])
   })
   profile('coquina',.031,0,-.012,[[.318,.37],[.329,.39],[.345,.417],[.359,.432],
     [.372,.433],[.391,.42],[.408,.393],[.427,.366],[.442,.35],[.451,.335],
     [.462,.329],[.471,.331],[.478,.323],[.49,.315]],56)
 }
}
function eastFoot(r){
 const a=r*1.525+.006
 box('shellstone',0,.038,0,2*a+.025,.076,2*a+.031,'B')
 box('coquina',0,.211,0,2*a,.283,a*2.023)
 box('oldcut',0,.356,0,a*2.03,.039,a*2.04)
 box('shellstone',0,.398,0,a*2.12,.071,a*2.12)
 box('sienna',0,.437,0,a*2.037,.028,a*2.037)
 profile('coquina',0,0,0,[[.441,r*1.368],[.48,r*1.339],[.542,r*1.138],[.558,r*1.167],[.571,r*1.18],[.61,r*1.125],[.641,r*1.064],[.657,r*1.065]],40)
}
function support(x,z,r,n,H,m,j){
 group(x,0,z,0,()=>{
   if(j<2)westernFoot(j)
   else eastFoot(r)
   const [start,base,neck,dx,dz,ux,uz,swell]=flanks[j]
   const h=n-start
   const visible=(angle,y)=>{
      const [p,l,size]=shaftAt(j,y),d=size
      const q=sin(angle),w=cos(angle),u=(y-start)/h
      const slope=(base-neck-PI*swell*cos(PI*u)-q*(ux-dx)-w*(uz-dz))/h
      return [[p+d*q,y,l+d*w],unit([q,slope,w])]
   }
   const left=(j&1)*980+10,top=(j>>1)*1124+10
   keepGrid(16,5,()=>grid('helShaft',64,23,(s,u)=>{
      const a=s*tau,L=start+u*h
      return [...visible(a,L),(left+960*s)/1960,1-(top+1104*(1-u))/2248]
   }))
   for(let k=0;k<4;k++){
     const y=start+h*k/4,[u,v,c]=shaftAt(j,y),[U,V,C]=shaftAt(j,y+h/4)
     cutRecord(1,u,y,v,h/4,c,C,64,0,U-u,V-v)
   }
   profile(m,dx,start,dz,[[-.016,base*.968],[.001,base*1.025],[.018,base*1.014],[.047,base*.999]],56)
   profile(m,ux,n,uz,[[-.053,neck*.996],[-.022,neck*1.018],[.005,neck*1.044],[.027,neck*1.058],[.044,neck*1.064]],56)
   group(ux,0,uz,0,()=>capital(j,H))
 })
}
export function helenaSupports(){
 withSeed(44556,()=>{
  const stones=['easternred','greenstone','luna','luna']
  let j=0
  for(let row of rows)for(let [x,z,r,n,h] of row){
     support(x,z,r,n,h,stones[j],j)
     j++
  }
 })
}
