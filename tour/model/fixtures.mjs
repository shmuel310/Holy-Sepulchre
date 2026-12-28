import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
// Furnishings shared by the chapels. Dimensions in metres.
export function candelabrum(x,y,z,h,metal='brass',r=.15,lit=false,detail=1){
 group(x,y,z,0,()=>{
  const W=r*1.73,H=h*.46
  profile(metal,0,0,0,[[0,W],[H*.044,W],[H*.08,W*.78],[H*.17,W*.42],[H*.21,W*.49],[H*.25,W*.35],[H*.37,W*.292],[H*.4,W*.662],[H*.48,W*.672],[H*.54,W*.35],[H*.57,W*.277],[H*.718,W*.277],[H*.762,W*.58],[H*.826,W*.553],[H*.939,W*.957],[H*.98,W*.957],[H,W*.615]],detail?12:7)
  tube('linen',0,H,0,r*.815,r*.786,h-H,detail?12:7,'T')
  for(let j of [.01,.095,.908])cyl(metal,0,H+j*(h-H),0,r*.833,h*.009,10,'')
  if(detail){
   for(let j of [.18,.72,.763])cyl('wine',0,H+(h-H)*j,0,r*.841,h*.007,9,'')
   ring(0,H+.24*(h-H),0,r*.815,4,()=>cruciform(metal,0,0,0,r*1.953,r*1.295,.106*r,true))
   ring(0,H*.33,0,W*.298,5,()=>rod(metal,[0,0,0],[0,-H*.225,W*.544],r*.14,6))
  }
  if(lit){
   ellipsoid('flame',0,h+.061,0,.025,.087,.024,7,4)
   lamp(0,h+.098,0,.285,.201,[1,.477,.129],.425)
  }
 })
}
export function votive(x,y,z,drop,r=.109,glass='garnet',metal='gold',detail=1){
 // y is the centre of the glass bowl
 group(x,y,z,0,()=>{
  let n=detail?10:6
  tube(glass,0,-.667*r,0,.717*r,r,1.253*r,n,'T')
  profile(metal,0,0,0,[[-1.84*r,.02*r],[-1.42*r,.334*r],[-1.21*r,.173*r],[-.822*r,.77*r],[-.646*r,.945*r],[-.526*r,.827*r]],n)
  tube(metal,0,.425*r,0,r,1.131*r,.253*r,n,'T')
  if(detail){
   ellipsoid(glass,0,-.092*r,0,1.059*r,.933*r,1.053*r,12,5)
   cyl(metal,0,.74*r,0,.964*r,.106*r,12,'')
   cyl(metal,0,-.709*r,0,.993*r,.122*r,12,'')
   ring(0,0,0,1.025*r,3,()=>cruciform(metal,0,-.487*r,0,.869*r,.611*r,.107*r))
  }
  if(drop>r){
   let top=min(3.7*r,drop*.88)
   ring(0,0,0,r,3,()=>rod(metal,[0,.531*r,0],[0,top,-r],max(.0038*r/.1,.0036),4))
   rod(metal,[0,top,0],[0,drop,0],r*.05,5)
   if(detail){
    sphere(metal,0,top,0,r*.224,7,4)
    if(drop>.918)cruciform(metal,0,.53*drop,0,.123,.094,.012)
   }
   if(glass==='garnet'||glass==='amber')halo(0,.311*r,0,r*2.84,[1,.313,.037],.51)
  }
 })
}
export function chandelier(x,y,z,drop,r=1.073,count=12){
 group(x,y,z,0,()=>{
  let m='brass'
  cyl(m,0,0,0,.031,drop,8)
  profile('brass',0,0,0,[[-r*.881,.01],[-r*.758,.163*r],[-r*.562,.114*r],[-r*.488,.267*r],[-r*.232,.346*r],[0,.21*r],[.281*r,.237*r],[.32*r,.295*r],[.602*r,.087*r],[.757*r,.126*r],[.818*r,.158*r],[1.103*r,.041*r]],14)
  for(let j of [0,1]){
   let R=(j?.582:1)*r,Y=j*r*.821
   let c=j?Math.round(count*.72):count
   tube(m,0,Y,0,R,R,.131*r,c*2)
   tube('gold',0,Y+.12*r,0,R*1.047,R*1.043,.052*r,c*2)
   tube('gold',0,Y,0,R*1.042,R*1.034,.035*r,c*2)
   ring(0,Y,0,R,c,i=>{
    rod(m,[0,.02,-R],[0,.06,0],.016,4)
    let L=.13*r
    rod(m,[0,.071,0],[0,.265*r,L],.027,6,.075*r)
    ellipsoid(i%3===0?'garnet':'amber',0,.337*r,L,.049*r,.106*r,.05*r,6,4)
    halo(0,.392*r,L,.386*r,[1,.522,.17],.58)
    votive(0,-.223*r,0,.29*r,.07*r,i%2?'silver':'garnet',m,0)
    if(i%3==0)rod(m,[0,.13,0],[0,drop*.61-Y,-R],.013,4)
   })
  }
  lamp(0,.47,0,r*6.823,r*.94,[1,.504,.169],r*1.889)
 })
}
export function iconFrame(m,x,y,z,w,h,gold='gold',uvRect){
 group(x,y,z,0,()=>{
  box('walnut',0,0,-.03,w+.178,h+.176,.081)
  panel(m,0,0,.017,w,h,.42,uvRect)
  for(let j of [-1,1]){
   box(gold,0,j*(h*.5+.025),.044,w+.112,.056,.098)
   box(gold,j*(w*.5+.026),0,.045,.056,h,.097)
   box('bronze',0,j*(h*.5+.075),.017,w+.176,.044,.072)
   box('bronze',j*(w*.5+.076),0,.017,.046,h+.136,.07)
  }
  for(let f of [-1,1])for(let k of [-1,1])sphere(gold,f*(w/2+.037),k*(h/2+.038),.104,.062,7,4)
 })
}
export function candleTray(x,y,z,r=.37,n=23){
 group(x,y,z,0,()=>{
  profile('brass',0,0,0,[[0,.81*r],[.119,.87*r],[.19,.52*r],[.49,.175*r],[.667,.175*r],[.712,.426*r],[.822,.57*r],[.88,.937*r],[.998,r]],20)
  disk('bronze',0,.97,0,r,20)
  for(let i=0;i<n;i++){
   let a=i*2.4,d=r*sqrt(i/n)*.886,X=d*sin(a),Z=d*cos(a),h=rand(.053,.231)
   cyl('linen',X,.969,Z,.0145,h,5,'')
   ellipsoid('flame',X,.996+h,Z,.012,.045,.012,5,3)
   if(i%3==1)halo(X,1+h,Z,.15,[1,.472,.084],.66)
  }
  lamp(0,1.36,0,1.83,.508,[1,.423,.131],.728)
 })
}
export function marbleFloor(x,z,y,w,d){
 // Polished marble with dark border and cross bands.
 plane('floor',x,y,z,w,d,.414)
 for(let f of [-1,1]){
  plane('nero',x+f*(w*.5-.21),y+.009,z,.15,d)
  plane('nero',x,y+.009,z+f*(d*.5-.21),w,.145)
  plane('wine',x+f*(w*.5-.369),y+.01,z,.059,d-.562)
  plane('wine',x,y+.01,z+f*(d*.5-.369),w-.562,.059)
 }
}
