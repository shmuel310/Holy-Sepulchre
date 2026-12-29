import {cutRing,PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {armenia} from './armenia.mjs'
import {rotundaTop} from './dome.mjs'
import {westEnd} from './syria.mjs'
import {stores,paving} from './newstores.mjs'
import {galleryWalk} from './rotundaGallery.mjs'
import {lofts} from './rotundaLofts.mjs'
import {arcade} from './arcade.mjs'
function outer(){
 paving()
 // Ambulatory with its west chapel, south and north exedrae
 westEnd()
 for(let i=0;i<3;i++){
  let a=PI+i*PI/2
  if(i===1)continue
  group(0,0,0,a,()=>{
   if(i>0){
    // concave recess
    let z=16.842,r=3.326
    cutRing(0,0,z,12.658,r,r+.77,22,-PI/2,PI)
    tube('inner',0,0,z,r,r,7.82,22,'',-PI/2,PI,true)
    tube('ash',0,0,z,r+.77,r+.77,12.665,22,'',-PI/2,PI)
    disk('floor',0,-.016,z,r,34,true,0,-PI/2,PI)
    disk('wash',0,7.78,z,r+.18,24,false,0,-PI/2,PI)
    disk('terrace',0,12.874,z,r+.783,24,true,0,-PI/2,PI)
    archWall('wash',0,0,z,8.279,7.805,.76,2.64,4.831,.058)
    group(0,0,z-.392,PI,()=>archBand('lime',0,4.84,0,2.66,.329,.151,.045))
    block('ash',-4.1,4.1,7.805,15.86,z-.427,z+.42)
   }else{
    // opening between the ring and the Franciscan area
    archWall('ash',0,0,16.7,6.257,15.7,1.235,1.586,4.688,.08)
   }
  })
 }
 for(let [a,b] of [[-69.2,-13.54],[-166.7,-103.6],[-12.4,0]]){
  if(b===0)continue
  let span=(b-a)*rad,n=ceil(span*18)
  cutRing(0,0,0,16.06,16.402,17.814,n,a*rad,span)
  tube('inner',0,0,0,16.402,16.402,16.06,n,'',a*rad,span,true)
  tube('ash',0,0,0,17.814,17.814,16.06,n,'',a*rad,span)
  tube('lime',0,.018,0,16.33,16.33,.66,n,'',a*rad,span,true)
  for(let j=0;j<floor((b-a)/14);j++){
    let A=mix(a,b,(j+.5)/floor((b-a)/14))*rad
    group(16.273*sin(A),0,16.273*cos(A),A+PI,()=>{
     windowArch(0,.066,0,1.483,3.879,{m:'inner',glass:'walnut',q:0,nx:0})
     windowArch(0,4.6,.18,.898,1.956,{m:'lime',glass:'glass',nx:4})
     for(let f of [-1,1])box('bronze',f*.29,1.264,.072,.09,.16,.044)
    })
    group(17.86*sin(A),0,17.86*cos(A),A,()=>{
      for(let y of [4.19,11.18])windowArch(0,y,0,.956,2.57,{m:'wash',nx:4,q:.11})
      box('ash',-1.66,8,-.18,.832,16.105,.629)
    })
  }
 }
 // The wall above the Franciscan vault continues around the upper gallery.
 // At ground level the chapel has a straight side, independent of this arc.
 {
   let a=154.1*rad,w=14.69*rad
   cutRing(0,8.894,0,7.166,16.402,17.814,7,a,w)
   tube('ash',0,8.894,0,17.814,17.814,7.166,7,'',a,w)
 }
 // concrete byzantine ring and gallery slabs
 for(let [y,g] of [[8.23,.786],[15.68,.437]]){
   cutRing(0,y,0,g,11.206,17.832,84,133*rad,274*rad)
   disk('wash',0,y,0,17.832,84,false,11.206,133*rad,274*rad)
   disk(y>10?'terrace':'paving',0,y+g,0,17.834,84,true,10.895,133*rad,274*rad)
   tube('ash',0,y,0,17.76,17.76,g,84,'',133*rad,274*rad)
 }
 cutRing(0,8.93,0,6.776,15.54,16.405,62,135*rad,270*rad)
 tube('wash',0,8.93,0,15.54,15.54,6.776,62,'',135*rad,270*rad,true)
 // vaulted passages, arches along outer range
 ring(0,0,0,0,15,(i,a)=>{
   if(abs(a-PI*1.5)<.172||i===1||i===2)return
   group(0,0,14.206,PI/2,()=>{
     archBand('wash',0,6.097,0,2.008,.397,.57,.02,18)
     for(let f of [-1,1])box('inner',2.228*f,6.902,0,.487,2.54,.587)
   })
 },135*rad,270*rad)
 tag('roof',()=>{
  for(let [a,b] of [[-142.84,-103.6]]){
   cutRing(0,16.057,0,.639,17.36,17.716,32,a*rad,(b-a)*rad)
   for(let r of [17.716,17.36])tube('block',0,16.057,0,r,r,.639,32,'',a*rad,(b-a)*rad,r<17.5)
   disk('lime',0,16.714,0,17.78,32,true,17.319,a*rad,(b-a)*rad)
  }
  armenia()
  // gallery rooftop under the stair to the main dome
  box('terrace',8.046,15.866,16.412,13.56,.653,11.68)
 })
}
export function rotunda(){
 zone('rotunda',()=>{arcade();outer();stores();lofts();galleryWalk()})
 rotundaTop()
}
