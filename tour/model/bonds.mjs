import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,mat} from './geom.mjs'
import {wornPaving} from './byzantine.mjs'
import {facing} from './magRoom.mjs'
import {dressedVault,spot} from './bondsStone.mjs'
import {prison} from './bondsVault.mjs'
import {door} from './bondsDoor.mjs'
import {tables} from './bondsTables.mjs'
import {entry,corona,painting} from './bondsEntry.mjs'
// Local frame: +x towards south, +z west into the church,
// x=0 through the narrow portal. Limits scaled on Harvey's Plate I.
mat('bondsEagle',0xfff6e0,'bondsEagle',1,{art:true,stone:true,metal:.059,variation:.657})
const mortar='bondsWalls',ash='bondsAsh',face='bondsFace'
function bondsPaving(){
 let w=1.537,d=1.589,x=-.009,z=2.564
 // Existing flags show a second pattern around the rectangular inlay.
 let L=x-w/2,R=x+w/2,K=z-d/2,F=z+d/2
 wornPaving(-2.658,L,-.043,4.789)
 wornPaving(R,3.599,-.045,4.789)
 wornPaving(L,R,-.064,K)
 wornPaving(L,R,F,4.789)
 block('ntGrout',L-.02,R+.02,-.144,.009,K-.024,F+.017)
 let P=(s,t)=>{
   let a=x+(s-.5)*w,b=z-(t-.5)*d
   let A=tau*(a*.482+.19*cos(5*b)),B=sin(37.*a+25.*b)*sin(b*21.-13.*a)
   let h=.0124+.0016*cos(A)+.0008*B
   return [[a,h,b],unit([.012*sin(7.1*b),1,.018*B+.006*sin(A)]),.003+.994*s,.003+.994*t]
 }
 grid('bondsEagle',35,34,P)
 spot(-1.829,2.564,.02,.072,[1,.861,.746],.288)
 spot(2.083,2.593,.02,.069,[1,.793,.531],.323)
}
function walls(){
 // The crown is a little higher than the spring width. The returns
 // above are under the upper walls of the Greek monastery.
 block(mortar,-2.926,-2.319,-.31,5.091,-1.224,5.068)
 block(mortar,2.528,3.891,-.387,5.191,-1.253,1.192)
 poly(mortar,[[2.491,1.151],[2.603,1.249],[2.762,1.323],[3.124,1.443],[3.316,1.572],[3.448,1.789],[3.498,2.103],[3.492,3.369],[3.38,3.761],[3.212,3.922],[2.986,4.048],[2.471,4.136],[2.14,4.44],[2.137,5.066],[5.09,5.066],[5.09,.987],[2.567,.986]],-.296,5.237)
 link(-2.319,4.873,-2.319,-.194,w=>{
   facing(-w*.5,w*.5,.005,4.986,.002,.321,.517,.757,[face,'ntBlock','ntBand','bondsPoros','ntLight'],.738)
 })
 group(2.523,0,.394,-PI/2,()=>facing(-.981,.644,.01,2.013,.001))
 // Recess under the southern return of the barrel.
 group(2.557,0,2.69,-PI/2,()=>{
    archWall(ash,0,.009,-.02,3.581,5.218,.344,1.422,1.966,-.07,39)
    barrel(ash,0,1.975,-.552,1.426,1.034,22,1.329)
    archBand(face,0,1.973,.176,1.413,.196,.108,-.07,32)
    box(ash,-1.501,.992,.154,.222,2.017,.132,'K')
    box(ash,1.501,.992,.154,.222,2.017,.132,'K')
    facing(-1.432,1.441,.036,2.758,-.941,.436,.542,.795,[face,ash,'ntBand'],.549)
    box('ntBand',.083,.139,-.861,1.708,.201,.261)
    box(ash,.083,.257,-.821,1.776,.079,.343)
    lamp(.113,1.487,-.418,1.637,.599,[.872,.919,1])
 })
 block(ash,-2.706,2.576,4.683,5.507,-1.691,5.083)
 dressedVault(.048,2.012,2.269,2.42,4.697,2.477,{n:28,width:.547,ir:.009,offset:.017,joint:.006,ms:[ash,'ntLight',face,ash,'ntBand'],m:'ntLight'})
 // Ashlar infill rises past the curve of the doorway.
 for(let f of [-1,1]){
   let A=f<0?-2.328:.811,B=f<0?-.842:2.529
   facing(A,B,2.011,2.561,.069,.218,.309,.531,[face,ash,'ntLight','ntBlock'],.418)
 }
 facing(-2.328,2.523,2.561,4.787,.066,.373,.513,.513,[ash,'ntLight',face,'ntBand',face],.457)
 painting('bondsHigh',-.037,3.353,.129,.908,1.029)
 box(ash,-.037,2.802,.076,1.056,.025,.208)
 // Keep a solid backing over the stone screen in the section views.
 block(face,-2.628,2.697,2.347,4.935,-1.797,-.998)
 block('bondsPoros',-2.513,2.44,2.201,2.381,-1.885,-1.094)
 lamp(.043,1.863,3.341,.826,.813,[1,.791,.567])
 lamp(-.015,2.728,.697,.642,.518,[1,.817,.563])
 lamp(.053,1.981,1.269,.556,.633,[1,.849,.611])
 lamp(-1.716,2.516,3.289,.629,.693,[1,.817,.556])
 lamp(1.766,2.639,3.254,.748,.611,[1,.903,.751])
}
export function bonds(){
 group(38.644,0,-18.322,-PI/2,()=>{
   withSeed(5119,()=>{
     bondsPaving()
     walls()
     door()
     tables()
     corona()
     entry()
   })
   withSeed(361,prison)
 })
}
