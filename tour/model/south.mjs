import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {votive,candelabrum,candleTray,marbleFloor,chandelier,iconFrame} from './fixtures.mjs'
import {calvaryWall} from './calvaryWall.mjs'
import {calvaryStair} from './calvaryStair.mjs'
import {calvaryBays} from './calvaryBays.mjs'
import {calvarySupport} from './calvarySupport.mjs'
import {watchStair} from './watchStair.mjs'
import {watchBridge} from './watchBridge.mjs'
import {watchWall} from './watchWall.mjs'
import {watch} from './watch.mjs'
import {silverScreen} from './screen.mjs'
import {crucifixion} from './rood.mjs'
import {greekAltar} from './throne.mjs'
import {prothesis} from './prothesis.mjs'
import {outcrop} from './golgotha.mjs'
import {sorrows} from './sorrows.mjs'
import {nailingAltar} from './latinAltar.mjs'
import {latinStructure} from './latin.mjs'
import {easternWeb} from './sky.mjs'
import {votiveTrays} from './greekTrays.mjs'
import {greekShell} from './greek.mjs'
import {chandelier as calvaryChandelier} from './greekLights.mjs'
import {adam} from './adam.mjs'
import {anointing} from './anointing.mjs'
import {entranceWall} from './southWall.mjs'
function southernHall(){
 // south transept, west wall and the vestibule vaults
 box('floor',18.794,-.236,15.192,37.897,.465,16.265,'B',.599)
 box('floor',20.38,-.172,22.89,13.877,.342,1.98,'B')
 box('floor',27.35,-.232,9.918,20.057,.456,7.498,'B')
 watchBridge()
 watchWall()
 watchStair()
 box('inner',8.097,7.848,19.836,1.091,15.7,6.787)
 box('rough',10.416,7.965,22.251,5.064,15.93,.99)
 box('ash',4.329,7.939,21.739,8.437,15.88,.947)
 box('inner',4.036,7.743,17.522,8.72,15.5,1.041)
 box('inner',1.546,8.067,19.618,.72,16.18,4.699)
 box('ash',13.118,13.369,20.182,1.639,11.318,5.506)
 for(let x of [10.253,12.293])windowArch(x,1.001,21.729,1.34,2.656,{m:'wash',nx:0})
 // vault above the entry reaches a lower mezzanine
 groin('wash',18.674,8.656,19.433,8.363,5.724,3.309)
 box('ash',19.045,16.863,21.617,12.162,.549,2.282)
 box('inner',11.902,9.944,20.027,6.72,10.953,4.181)
 box('lime',18.001,12.186,20.186,12.921,.311,5.689)
 // behind the springing of the upper gallery
 block('basilica',14.591,16.926,8.493,15.926,16.702,17.991)
 block('basilica',24.771,27.31,10.043,15.991,16.843,18.443)
 // Upper south and side light wells
 box('ash',24.483,15.72,20.035,10.333,3.586,.79)
 box('ash',11.651,14.732,16.964,5.056,2.873,1.2)
 lamp(18.406,9.614,13.582,31,3.3,[.793,.857,1])
 lamp(11.074,4.316,15.18,7,1.9,[1,.756,.474])
 lamp(17.538,4.823,21.327,11,1.95,[.92,.971,1])
 watch()
 // structural lintel above inner portal
 lintel('ash',17.413,5.461,21.97,4.736,.848,1.159)
 windowArch(17.45,7.34,21.881,1.111,1.68,{q:.07,nx:3,glass:'opal'})
}
function calvary(){
 // The upper chapels span the southern aisles and the east end of the enclosure.
 block('floor',26.117,35.39,4.153,4.639,12.663,22.753)
 // Chapel of Adam. The clear doorway lies north of the apse axis.
 adam()
 // Fill the wall cores outside the passage, including a recess in
 // the rock behind the window. The sacristy is closed to the visitor.
 block('inner',23.524,24.372,-.02,4.258,15.633,18.591)
 block('adamGrey',23.602,23.733,-.02,4.192,11.032,12.362)
 block('adamGrey',24.927,28.066,-.02,4.126,15.889,16.758)
 block('inner',28.456,36.598,-.02,4.278,17.531,18.071)
 block('inner',32.912,36.784,0,4.211,16.713,17.653)
 block('inner',32.99,36.887,.012,4.277,12.215,13.063)
 block('inner',25.274,36.774,-.01,4.274,11.469,12.117)
 block('ash',36.63,37.598,0,4.192,12.036,14.595)
 block('ash',36.63,37.598,0,4.188,16.255,23.515)
 block('ash',36.63,37.598,0,.907,14.513,16.395)
 block('ash',36.63,37.598,2.341,4.188,14.557,16.363)
 block('ash',37.522,38.046,0,4.167,12.059,23.526)
 // walls around the upper chapels
 block('floor',26.917,35.488,4.179,4.636,11.58,22.167)
 block('floor',35.372,38.356,4.159,4.636,16.362,22.776)
 block('floor',35.489,38.356,4.175,4.636,13.484,14.902)
 block('floor',35.484,38.44,4.131,4.638,11.584,12.126)
 block('floor',37.591,38.448,4.128,4.638,11.977,16.416)
 block('floor',35.364,37.676,4.115,4.167,12.093,16.44)

 block('inner',36.941,38.188,4.615,10.143,11.633,12.044)
 block('inner',33.785,36.969,7.031,10.147,10.502,10.706)
 block('inner',33.79,36.985,7.903,10.169,10.637,12.041)
 block('floor',33.82,37.105,4.146,4.64,10.679,11.71)
 block('ivory',33.831,37.049,4.627,4.646,10.617,12.093)
 block('ash',36.6315,37.6025,9.813,17.4155,12.0365,23.5155)
 box('ash',33.132,13.526,12.441,8.616,7.755,.989)
 box('terrace',33.486,17.266,17.757,8.065,.513,11.515)
 block('rough',38.042,38.594,4.336,10.316,11.987,23.568)
 for(let j=0;j<2;j++)group(38.609,0,15.532+j*4.49,PI/2,()=>windowArch(0,5.82,0,1.161,2.477,{nx:4}))
 box('inner',31.447,10.279,18.247,11.691,.589,9.966)
 box('inner',37.612,10.181,17.815,1.518,.717,11.889)
 latinStructure()
 nailingAltar()
 tag('furnish',sorrows)
 // Upper floor and the Greek chapel
 block('ivory',26.103,35.538,4.637,4.647,12.007,21.559,'BRLKF',.254)
 block('ivory',35.538,38.294,4.637,4.647,16.359,21.559,'BRLKF',.254)
 block('ivory',35.538,38.294,4.637,4.647,13.471,14.908,'BRLKF',.254)
 outcrop()
 prothesis()
 tag('furnish',greekAltar)
 tag('furnish',crucifixion)
 grid('opusCalvary',24,42,(u,v)=>[[26.273+v*9.241,4.65,11.822+5.49*u],UP,u,v])
 grid('opusLatin',18,48,(u,v)=>[[26.226+11.22*v,4.65,17.316+4.2*u],UP,u,v])
 greekShell()
 easternWeb()
 tag('furnish',silverScreen)
 tag('furnish',calvaryChandelier)
 tag('furnish',votiveTrays)
}
export function south(){
 zone('south',southernHall)
 zone('stone',()=>{entranceWall();tag('furnish',anointing)})
 zone('calvary',()=>{calvaryStair();calvaryWall();calvarySupport();calvaryBays();calvary()})
}
