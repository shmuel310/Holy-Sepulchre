import {cutRing,PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {cathDome,leadRoof} from './dome.mjs'
import {bema} from './bema.mjs'
import {crossSupports} from './crossSupports.mjs'
import {pendentives} from './pendentives.mjs'
import {domeX,domeZ} from './crossPhotos.mjs'
import {treasuryRoofs} from './treasury.mjs'
import {ambulatory} from './ambulatory.mjs'
import {conch} from './conch.mjs'
import {highChoir} from './highChoir.mjs'
import {transepts} from './clerestory.mjs'
function crossing(){
 transepts()
 // Abutment against the curved east wall of the Rotunda.
 block('ash',11.92,14.994,15.512,22.241,-5.212,5.212)
 box('terrace',13.466,22.367,0,3.112,.192,10.461)
 for(let f of [-1,1]){
    block('ash',10.714,14.748,13.854,22.274,min(7.296*f,4.702*f),max(7.296*f,4.702*f))
    box('terrace',12.853,22.314,f*5.48,4.401,.295,3.864)
    parapet('ash',12.762,22.42,f*7.211,4.116,.383,.414)
 }
 highChoir()
 pendentives()
 crossSupports()
 for(let f of [-1,1]){
  block('inner',13.05,f>0?16.12:16.562,0,10.04,f*6.518-.725,f*6.518+.725)
  block('inner',32.238,35.648,0,10.04,f*6.518-.725,f*6.518+.725)
  
 }
 bema()
 plane('grout',24.876,.643,0,21.369,13.27,.54)
 box('floor',34.604,.658,0,1.67,1.238,12.87)
}
function chevet(){
 conch()
 ambulatory()
}
export function east(){
 zone('cath',crossing);zone('east',chevet)
 cathDome();treasuryRoofs()
}
