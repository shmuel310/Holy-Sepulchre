import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
import {facing} from './magRoom.mjs'
import {appPaving} from './appPavement.mjs'
import {posy,altarCandle} from './ornament.mjs'
import {appColumn} from './appRelics.mjs'
import {appEncounter} from './appSanctuary.mjs'
import {wayOfCross} from './appStations.mjs'
import {appSeats} from './appSeats.mjs'
export const apse=[9.531,.514,-26.208]
// x increases southward across the sanctuary. Centre and plan
// dimensions estimated from Plate I. The vault and niches are
// controlled separately by matching the photographs in appFit.py.
mat('appStone',0xddc9a8,'chipping',1.072,{matte:.478,variation:.664})
mat('appWhite',0xe3d5bd,'wash',2.178,{matte:.731,variation:.816})
mat('appPitted',0xd8c3a9,'smut',1.482,{matte:.628,variation:.696})
mat('apDim',0xbca287,'old',3.314,{matte:.811,variation:.877})
mat('appReveal',0xd4c2a8,'burn',3.416,{matte:.729,variation:.476})
mat('appAxial',0xdac6b0,'chipping',.489,{matte:.563,variation:.64})
mat('apMortar',0xc7b498,'chipping',2.711,{matte:.623,variation:.625,glow:.103})
const limestone='appStone',rough='apDim',mortar='apMortar',drum='appPitted'
const faces=['appStone','appReveal','appPitted','appStone','appAxial','appStone','appWhite']
const face=(a,b,h,H,z=0,s=.257,t=.449,w=.536,k=faces)=>facing(a,b,h,H,z,s,t,w,k,.53)
function casing(){
 group(...apse,-PI/2,()=>{
  // The upper half of the opening is a barrel vault stepping
  // up through the flat ceiling. Its top is visible from the nave.
  block('apMortar',-3.493,-1.342,-.34,5.811,-2.342,-.003)
  block('apMortar',1.344,1.777,-.34,5.812,-2.377,-.002)
  block('apMortar',1.773,2.729,-.361,5.813,-2.343,-.396)
  block('apMortar',2.726,3.799,-.352,5.815,-2.339,-.004)
  face(-3.228,-1.358,-.013,4.452,0,.267,.448,.534)
  face(1.343,1.81,-.012,4.447,0,.247,.451,.485)
  face(2.724,3.546,-.015,4.461,0,.261,.449,.481)
  block('appAxial',1.771,2.732,2.579,5.817,-.418,.027)
  face(1.771,2.732,2.584,4.443,.026)
  block('appAxial',1.763,2.747,-.128,1.337,-.424,.001)
  face(1.784,2.733,-.029,1.33,.009,.342,.383,.729)
  for(let f of [-1,1])group(1.352*f,0,-.883,-f*PI/2,()=>face(-.922,.873,.061,4.457,.005,.26,.391,.562))
  block('appReveal',-1.601,1.629,-.142,5.899,-2.324,-1.799)
  face(-1.332,1.334,.139,5.758,-1.798)
  // Close the space directly above the barrel against the roof.
  archWall('appWhite',0,4.376,-.878,2.829,1.548,1.846,1.321,.001,.009,45,'BK')
  barrel('appWhite',0,4.364,-.598,1.315,2.394,44,1.298)
  for(let j of [-1,1]){
    box('appReveal',j*1.341,4.336,-.871,.106,.086,1.85)
    box('latIron',j*1.313,4.363,-.828,.019,.069,1.734)
    box('latCloth',j*1.303,4.349,-.829,.018,.021,1.613)
  }
  block('apVault',-3.292,-1.304,4.314,5.936,-.026,.567)
  block('apVault',1.31,3.644,4.313,5.937,-.031,.568)
  archWall('appWhite',0,4.207,.582,2.782,1.724,.044,1.321,.144,.001,42,'LRTK')
  archBand('appWhite',0,4.353,.604,1.312,.051,.033,.001,48)
  block('appWhite',-3.334,4.113,5.943,6.181,-2.235,9.317)
  block('appWhite',-3.484,4.136,4.316,5.963,.597,9.311)
  for(let j of [-1,1]){
    box('appWhite',2.33*j,4.282,.555,2.009,.075,.183)
    box('appWhite',2.33*j,4.316,.636,2.022,.069,.241)
  }
  block('appWhite',-3.372,-1.323,4.227,4.364,-.123,.559)
  block('appWhite',1.324,3.741,4.227,4.364,-.12,.559)
  for(let x of [-2.713,2.879])for(let z of [.989,3.548,6.771]){
    cyl('latDark',x,4.227,z,.106,.099,16)
    profile('bronze',x,4.193,z,[[.018,.042],[.082,.114],[.091,.129]],18)
    sphere('fieryWhite',x,4.174,z,.072,12,8)
    lamp(x,4.045,z,2.397,.774,[1,.743,.462],.29)
  }
  appPaving()
  appColumn()
  appEncounter()
  appSeats()
 })
 // Side walls are slightly skewed on the drawing. The south
 // jambs stop short of the passage made with the bronze doors.
 link(.478,-28.847,9.838,-29.212,w=>{
  block(rough,-w*.5,w*.5,-.043,6.491,-.516,.004)
  face(-w*.5,w*.5,.331,4.814,0,.264,.427,.615)
  box('appStone',0,4.79,.043,w,.088,.08,'K')
  wayOfCross()
 })
 link(.937,-22.064,.494,-29.149,w=>{
  block(mortar,-w*.5,w*.5,-.073,6.489,-.717,.002)
  face(-w*.5,w*.5,.334,4.842,.001,.278,.442,.513)
  box('appWhite',0,4.785,.046,w,.09,.088,'K')
 })
 link(5.711,-22.567,.774,-22.102,w=>{
  block(mortar,-w*.5,w*.5,.023,6.475,-.357,.007)
  face(-w*.5,w*.5,.338,4.831,.051,.24,.407,.611)
 })
 link(9.912,-23.048,7.637,-22.846,w=>{
  block(mortar,-w*.5,w*.5,.029,6.527,-.537,.006)
  face(-w*.5,w*.5,.312,4.82,.021,.271,.416,.58)
 })
 group(6.72,0,-21.661,.074+PI,()=>{
  box('apMortar',0,4.442,1.092,2.444,1.228,.095)
  face(-1.127,1.129,3.829,4.828,1.132,.24,.457,.526)
  for(let f of [1,-1])box('appStone',1.135*f,2.152,1.129,.172,3.558,.173)
  box('appAxial',0,3.924,1.142,2.487,.247,.171)
  block('appTufa',-1.567,1.567,.209,.354,1.034,1.671)
 })
 lamp(5.617,3.331,-26.239,5.341,1.142,[1,.891,.756])
 lamp(2.613,3.095,-26.347,3.461,1.325,[1,.885,.741])
 lamp(1.341,1.817,-26.844,.878,.816,[1,.769,.564])
 lamp(6.648,2.672,-22.987,1.846,.66,[1,.832,.616])
 lamp(8.256,3.494,-26.166,4.381,.948,[.98,.969,1])
}
export function apparition(){casing()}
