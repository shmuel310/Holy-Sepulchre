import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat,withSeed} from './geom.mjs'
import {wornPaving} from './byzantine.mjs'
import {facing} from './magRoom.mjs'
import {altars} from './bondsAltars.mjs'
import {dressedVault,spot} from './bondsStone.mjs'
const ash='bondsAsh',face='bondsFace',base='bondsWalls',poros='bondsPoros'
const course=[ash,ash,face,'ntBand','ntLight']
mat('bondsShoe',0xbdb6aa,'metal',.318,{metal:.277,matte:.256,variation:.254})
const bottom=-.328
const parts=[
 // Width of the rear pier, height of spring, span, rise, depth of
 // continuation on the west. North and south soffits are different.
 [-1.127,-.645,.966,-4.612,-2.291,.439],
 [ .561,1.051,1.027,-4.614,-2.691,.685]]
const chambers=[[-2.525,-1.127,1.591,.416],[-.645,.561,1.654,.334],[1.051,2.237,1.603,.329]]
function lowered(){
 // Existing arch running across the entrance of each side recess.
 for(let [i,[x0,x1,y,z0,z1,rise]] of parts.entries()){
   let x=(x1+x0)*.5,L=(z1-z0)*.5,H=(z1+z0)*.5,w=x1-x0,q=.5*((rise/L)**2-1)
   for(let [a,b] of [[-5.61,z0],[z1,z1+.435]]){
     block(face,x0,x1,bottom,2.842,a,b)
     let H=(y-bottom)*.25
     for(let yy=0;yy<4;yy++){
       box(pick([ash,'ntBand','bondsPale']),x,bottom+(yy+.5)*H,b+.005,w+.011,H-.003,.013,'K',.145)
     }
     if(a< -4){
        for(let f of [-1,1]){
          let Z=b+.005
          box(ash,x+f*(w/2+.006),.81,(Z+a)/2,.012,2.278,Z-a,'',.127)
        }
     }
   }
   group(x,0,H,PI/2,()=>{
     archWall(ash,0,y-.002,0,L*2+.052,2.822-y,w+.005,L,.002,q,44,'BT')
     archBand('ntBand',0,y,0,L-.009,.034,w+.019,q,44)
     if(!i){
        // Pale metal shoe visible under the lower arch.
        archBand('bondsShoe',0,y,0,L-.017,.024,w+.011,q,58)
        barrel('bondsShoe',0,y,0,L-.019,w+.015,59,rise-.009)
        for(let f of [-1,1])mould('windowsteel',0,y,f*(w*.5-.011),L-.016,q,.008,44,5)
     }else{
       for(let k=0;k<13;k++)uv(rand(),rand(),()=>archBand(pick(course),0,y,0,L-.016,.184,w+.027,q,4,(k+.008)/13,(k+.992)/13))
       barrel('bondsAsh',0,y,0,L-.018,w+.031,60,rise-.016)
       for(let f of [-1,1])mould('bondsFace',0,y,f*(w*.5+.009),L-.019,q,.009,44,5)
     }
   })
   block(face,x0,x1,1.817,2.851,z1+.415,-1.176)
   if(i===0){
    // Opening just inside the door, under the return.
    archBand(ash,x,1.707,-1.691,.158,.113,.484,-.316,10)
    barrel('ntBand',x,1.78,-1.502,w*.56,.867,12,.079)
   }
 }
}
function inside(){
 block(base,-2.944,2.924,bottom-.2,2.798,-5.891,-5.388)
 block(base,-2.92,-2.526,bottom-.091,2.84,-5.782,-1.129)
 block(base,2.239,2.863,bottom-.24,2.794,-5.674,-1.123)
 for(let f of [-1,1]){
   let x=f<0?-2.526:2.24
   group(x,0,-3.235,-f*PI/2,()=>{
     facing(-2.12,2.123,bottom,1.89,-.004,.376,.574,.781,[ash,'ntLight',poros,face,ash],.753)
     box(face,0,1.781,.02,4.149,.154,.076)
   })
 }
 block(ash,-2.61,2.337,2.178,2.831,-5.515,-1.148)
 block(ash,-2.616,2.338,2.081,2.298,-2.328,-1.154)
 for(let [i,[a,b,s,H]] of chambers.entries()){
   let x=.5*(a+b),r=(b-a)*.5
   let l=i===1?4.202:3.057,h=-5.355+l*.5
   dressedVault(x,s,h,r,l,H,{n:13,width:.314,ms:[ash,ash,'ntBand','ntLight','ntBand'],ir:.005,offset:.007,joint:.003,m:face})
   if(i===1){
     box(ash,x,2.238,-1.45,r*2+.009,.168,.858)
   }else{
     block(face,a,b,2.129,2.265,-2.458,-1.177)
     dressedVault(x,1.602,-1.751,r,1.122,.343,{n:12,width:.279,ms:course})
   }
   // The arches return directly into the piers. A projecting strip
   // here would cross the open southern soffit.
 }
 lowered()
}
export function prison(){
 inside()
 altars()
 withSeed(19348,()=>wornPaving(-2.714,2.39,-5.297,-1.19,bottom))
 // Five uplights, one to either side of the centre and three in the
 // lateral paving. The southernmost one appears dark in the wide view.
 for(let [i,x] of [-2.333,-1.291,-.605,.459,1.173].entries()){
   spot(x,-3.896,bottom+.011,.053,i%2?[1,.856,.697]:[1,.567,.263],i===4?.016:i===0?.639:.268)
 }
 lamp(-.096,1.583,-3.664,1.051,.676,[1,.795,.614])
 lamp(.763,1.41,-3.738,.494,.471,[1,.704,.534])
 lamp(1.912,1.387,-4.395,.154,.348,[1,.917,.648])
 lamp(1.52,1.125,-2.584,.445,.549,[1,.852,.667])
 lamp(-1.928,.794,-2.973,.492,.532,[1,.781,.471])
 lamp(-.29,1.576,-1.827,.534,.692,[1,.878,.719])
}
