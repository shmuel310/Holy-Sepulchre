import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {low,high,entranceX,entranceZ,exitX,exitZ,exitSlope,exitLevel,stairZ,stairWidth,turnX,turnWidth,footX,lastX,rises,rise,tread,footY,treadX} from './passageFrame.mjs'
import {fabric,smooth,hammerStone} from './courtKit.mjs'
import {wall,lowerCrown,upperCrown} from './passageVaults.mjs'
import {exteriorGate,turnOrnament,vestibule,ornaments} from './passageOrnaments.mjs'
import {lights} from './passageLamps.mjs'
import {southWall} from './passageSeat.mjs'
import {furnishing} from './passageFurnish.mjs'
import {screen} from './passageScreens.mjs'
import {steps} from './passageSteps.mjs'
const M='angelPlaster',P='angelOld',K='angelRib',T='angelTread'
const A=low.east-low.west,B=high.east-high.west
function inside(room,fn){
 group(room.east,room.level,room.origin,-PI/2,()=>fn(room.south-room.origin,room.north-room.origin,room.east-room.west))
}
function chamber(xl,xr,z,w,d,h,paper){
 let a=-d-z,C=(xl+xr)*.5,R=(xr-xl)*.5
 block(M,xl-.22,xl,-.194,h+.154,a,-z+.032,'B')
 block(P,xr,xr+.207,-.194,h+.154,a,-z+.032,'B')
 block(M,xl-.075,xr+.072,-.121,h+.241,a-.395,a,'B')
 block('angelWorn',xl-.127,xr+.155,-.268,.019,a-.19,.184,'B')
 block(K,xl-.18,xr+.176,h,h+.287,a-.167,-z+.289)
 let S=h-.838
 barrel(M,C,S,a+d*.5,R,d,26,.809)
 group(xl,0,a,PI/2,()=>wall(M,-d,0,.02,h))
 group(xr,0,a,-PI/2,()=>wall(P,0,d,.02,h))
 box('angelWorn',C,.119,a+d*.328,w+.376,.24,d*.576)
 box('angelDark',C,.14,a+d*.615,w+.137,.075,.153)
 lamp(C,h-.613,a+d*.479,paper?2.196:2.447,.813,[1,.841,.607])
 lamp(C,1.665,-.67,2.193,.705,[1,.779,.446])
}
function lower(right,left,d){
 // Surface against south side and west entrance. Opening is in the return
 // beside the oratory of St Mary, not at the tall grille in the next bay.
 let X=entranceZ-low.origin,r=.498,cap=2.039
 block('angelSlate',left-.141,right+.116,-.247,-.021,-.066,d+.109,'B')
 block(P,left-.387,left,-.198,8.193,-.07,d+.058,'B')
 block(P,right,right+.316,-.189,8.177,-.043,d+.223,'B')
 block(P,left-.186,X-r,-.123,8.185,d,d+.621,'B')
 block(P,X+r,right+.182,-.123,8.185,d,d+.616,'B')
 block(P,X-r-.026,X+r+.026,cap-.147,8.183,d,d+.617,'T')
 block('rough',left-.174,right+.117,8.135,8.516,-.212,d+.139,'B')
 // An east end behind the screen. The survey shows three nested
 // rectangular enclosures. The curtain hangs below a low rounded arch.
 chamber(-1.516,1.535,.066,1.177,3.55,3.322,false)
 block(P,left,-3.891,-.082,4.92,-.304,.001)
 block(P,-2.749,-1.516,-.086,3.44,-.327,.009,'B')
 block(P,1.533,right+.155,-.203,3.474,-.306,.003,'B')
 block(M,-1.522,1.539,3.115,3.622,-.448,.001)
 group(left,0,0,PI/2,()=>wall('angelOld',-d,.009,low.level-.154,6.262,0,.65))
 group(right,0,0,-PI/2,()=>wall(P,0,d,-.017,5.838))
 group(0,0,d,PI,()=>{
   wall(M,-right,-X-r,0,cap)
   wall(M,-X+r,-left,0,cap)
   wall(M,-right,-left,cap,7.918)
 })
 lowerCrown()
 // The shorter iron tie stops at the pier alongside the flight.
 for(let [a,y,z,r] of [[-2.636,2.978,.185,.024],[left,3.204,4.991,.016]]){
   rod('lead',[a,y,z],[right,y+.017,z],r,10)
   for(let q of [a+.031,right-.031])box('iron',q,y,z,.064,.184,.142)
 }
 // Secondary shell fills the mass between neighbouring roof lines.
 block('rough',left-.311,right+.249,8.128,8.279,-.439,d+.227)
 block('rough',left-.361,right+.178,5.312,8.148,-.455,-.236)
 block('rough',left-.409,left-.175,-.184,7.951,-.412,d+.387)
 block('rough',right+.206,right+.497,.049,8.121,-.543,d+.398)
 lamp(.184,3.919,3.053,4.681,1.164,[1,.875,.723])
 lamp(-.88,6.671,1.117,1.947,1.147,[.821,.867,1])
 lamp(.955,2.488,4.963,1.256,1.046,[1,.912,.857])
 lamp(.107,1.689,.939,.557,.7,[1,.876,.743])
}
function upper(right,left,d){
 let l=turnX-turnWidth*.5,r=l+turnWidth,t=high.east-turnX
 block('angelSlate',left-.177,right+.147,-.39,-.022,-.276,d+.151)
 block('angelPlaster',left-.519,left,-.236,5.36,-.359,d+.421,'B')
 const sill=1.627,head=2.827,slot1=.684,slot2=.938
 for(let [a,b,k,h] of [[-.308,slot1,-.205,5.487],[slot2,t-turnWidth/2,-.205,5.487],[slot1,slot2,-.205,sill],[slot1,slot2,head,5.431]]){
   block(M,right,right+.473,k,h,a,b,'B')
 }
 block('angelPlaster',right,right+.437,-.189,5.538,t+turnWidth/2,d+.227,'B')
 block('angelPlaster',right,right+.445,2.363,5.489,t-.542,t+.542,'BT')
 block('angelPlaster',left-.021,right+.037,-.167,5.462,d,d+.442,'B')
 block(P,left-.445,right+.428,5.281,5.698,-.328,d+.427)
 block('angelWorn',left-.548,right+.436,5.682,5.773,-.528,d+.389)
 group(left,0,0,PI/2,()=>wall('angelPlaster',-d,.013,0,4.505,0,1.06))
 group(right,0,0,-PI/2,()=>{
    // The slit lighting the throne and a shallow niche by the steps.
    wall(M,-.009,slot1,-.016,4.269)
    wall(M,slot1,slot2,-.022,sill)
    wall(M,slot1,slot2,head,4.299)
    wall(M,slot2,t-turnWidth/2,-.016,4.269)
    let win=(slot1+slot2)/2,Y=(head+sill)/2,W=slot2-slot1,H=head-sill
    panel('angelDay',win,Y,-.252,W+.004,H+.012)
    for(let sign of [-1,1]){
       box('angelWear',win+sign*(W*.5+.017),Y,-.059,.047,H+.123,.226)
       box('angelWorn',win,Y+sign*(H*.5+.011),-.111,W+.101,.045,.346)
    }
    for(let f of [-1,0,1])box('iron',win+f*.102,Y,-.196,.016,H+.023,.021)
    for(let k=0;k<4;k++)box('angelNickel',win,sill+.141+.303*k,-.152,W,.012,.014)
    lamp(win,Y,.152,1.887,.312,[.792,.926,1],.34)
    wall(M,t+turnWidth/2,d,-.031,4.265)
    wall(M,t-turnWidth/2,t+turnWidth/2,2.368,4.287)
 })
 group(0,0,d,PI,()=>wall(M,-right,-left,-.01,5.193))
 // At the north edge of the screen an arch leads to a lower vestibule.
 let passage=-2.219
 archWall(P,passage,-.033,-.134,.991,2.816,.314,.43,1.508,-.193,26,'BT')
 archBand('angelRib',passage,1.475,.026,.438,.111,.082,-.193,26,0,1,'K')
 for(let sign of [-1,1])box('angelRib',passage+.473*sign,.727,.012,.102,1.508,.088)
 block(P,-1.736,-1.499,-.172,2.467,-.292,.047,'B')
 block(M,1.337,right+.01,-.066,2.719,-.323,.021,'B')
 block(P,left-.121,right+.169,2.324,5.342,-.395,-.013,'T')
 chamber(-1.509,1.344,.254,1.06,3.338,2.316,true)
 upperCrown()
 lamp(-.483,3.454,.568,1.246,.879,[1,.931,.829])
 lamp(.994,2.209,1.38,1.415,.504,[.978,.932,.848])
 lamp(-1.231,2.46,3.706,1.523,1.036,[1,.92,.812])
 lamp(-.351,2.404,7.903,1.031,.943,[1,.913,.813])
 lamp(-.473,3.169,11.141,1.883,1.184,[1,.795,.661])
 lamp(-1.613,2.241,13.898,.813,.737,[1,.881,.75])
}
function parvis(){
 // Grille, tiny adjacent chapel and the tallest of the buttress stones
 // are retained. Set back the masonry behind the stepped stone bench.
 let x=entranceX,z=entranceZ
 let r=.498,z1=z-r,z2=z+r
 block('dressing',x,low.west+.017,.013,1.999,26.773,z1,'B')
 block('dressing',x,low.west+.007,-.033,2.002,z2,28.772,'B')
 block('dressing',x,low.west-.09,1.996,4.831,26.743,28.916,'T')
 block('rough',x+.049,low.west-.087,4.722,8.76,26.776,28.813,'B')
 block('rough',31.926,x+.195,-.13,4.649,28.614,28.888,'B')
 block('angelTread',x-.166,low.west+.045,-.1,.091,z1-.072,z2+.079,'B')
 block('angelTread',x+.077,low.west+.106,.036,.132,z1+.04,z2-.01,'B')
 group(x,0,z,-PI/2,()=>{
   box('angelWear',0,2.126,-.006,1.605,.291,.166,'K')
   for(let s of [-1,1])for(let j=0;j<6;j++){
    let g=j*.327+.024
    tint(rand(.932,1.058),()=>box('angelWear',s*(r+.138),g+.164,-.014,.273,.324,.139,'K'))
   }
   // Two low blocks are visible against the flank wall in the 2019 view.
   for(let i=0;i<2;i++){
     let k=.832+i*.579
     hammerStone(.994,.213,k,.476,.409,.603,'rough')
     hammerStone(1.003,.487,k,.537,.177,.594,'dressing')
   }
   box('dressing',1.014,.287,.368,.547,.583,.404,'B')
   box('night',0,5.268,.011,1.084,1.171,.06)
   tympanum('night',0,5.848,.041,.539,.044)
   archBand('ash',0,5.861,-.01,.551,.167,.151,.041,19)
   for(let i=-3;i<=3;i++){
     let X=i*.134,Y=5.858+sqrt(.532**2-X*X)
     rod('iron',[X,4.699,.073],[X,Y,.073],.016,7)
   }
   for(let i=0;i<9;i++)rod('iron',[-.532,4.743+i*.165,.074],[.532,4.743+i*.165,.074],.015,6)
 })
 lamp(x+.279,1.637,z,.262,.639,[1,.882,.679])
}
function landing(){
 let l=high.east,r=56.891,y=high.level,a=high.north,b=18.438
 block('angelWorn',l,r+.014,y-.233,y+.002,a-.092,b+.061)
 block(M,l-.039,r+.18,y+2.374,y+2.647,a-.208,b+.106)
 block(P,l-.015,55.963,y-.17,y+2.391,a-.331,a)
 block(P,56.736,r+.093,y-.17,y+2.402,a-.321,a)
 block(M,55.899,56.823,5.251,y+2.417,a-.455,a)
 block(P,r,r+.331,y-.219,y+2.465,a-.392,b+.147)
 block(M,l+.127,r+.116,y-.108,y+2.571,b,b+.252)
 group(exitX,exitLevel,exitZ,PI-Math.atan(exitSlope),()=>{
   for(let s of [-1,1])block('angelTread',s*.453-.082,s*.453+.082,-.519,1.518,-.521,.067,'BT')
   block('angelTread',-.48,.48,1.446,1.541,-.536,.109,'T')
   block('angelTread',-.468,.468,-.557,.003,-.294,.166,'B')
   block('angelWear',-.473,.473,-.527,-.171,-.589,-.291,'B')
   block('angelTread',-.472,.472,-.173,-.141,-.587,-.294,'B')
 })
 // Weak reflected light on the outside of the recessed door.
 lamp(56.176,5.326,15.987,.766,.681,[.957,.922,.843])
 lamp(55.443,4.874,17.902,.693,.497,[1,.836,.619])
 lamp(53.603,4.771,17.895,.421,.359,[1,.858,.741])
}
export function ethiopian(){
 withSeed(509821,()=>zone('passage',()=>grain(.311,()=>{
   parvis()
   exteriorGate()
   inside(low,lower)
   inside(low,()=>tag('furnish',()=>{screen(false);furnishing(false);lights(false);ornaments(false)}))
   steps()
   turnOrnament()
   inside(high,upper)
   inside(high,()=>tag('furnish',()=>{screen(true);furnishing(true);southWall();lights(true);ornaments(true)}))
   landing()
   vestibule()
 })))
}
