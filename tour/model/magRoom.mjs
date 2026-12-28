import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
import {apparitionDoor,lantern,sitting} from './magObjects.mjs'
import {latinPaving} from './latinPavement.mjs'
import {pipeOrgan} from './magOrgan.mjs'
import {magdaleneAltar} from './magAltar.mjs'
mat('magLime',0xd8c4a3,'old',3.789,{matte:.778,variation:.826})
mat('magFace',0xc1ae91,'chipping',1.648,{matte:.716,variation:.934})
mat('jointAsh',0x877867,'grain',.628,{matte:.75,variation:.926})
mat('handDressed',0xbda891,'burn',2.889,{matte:.693,variation:.801})
mat('apVault',0xd9d0bf,'wash',3.479,{matte:.82,variation:.568})
mat('chalkStreak',0xcec4b4,'smut',2.107,{matte:.863,variation:.513})
const rock='magLime',fr='magFace',jt='jointAsh'
const west=-PI/2
// Individual outer stones over the ashlar core. Height and length
// of each course vary slightly away from the re-cut frames.
export function facing(x0,x1,y0,y1,z,lo=.326,hi=.542,w=.684,mix=['magLime','handDressed','magFace','magLime'],size=1){
 let j=0
 for(let y=y0;y<y1-.003;j++){
   let h=rand(lo,hi)
   if(y+h+lo*.481>y1)h=y1-y
   let p=0
   for(let x=x0;x<x1-.002;p++){
     let a=rand(.644*w,1.514*w)*(!p&&j%2?.684:1)
     if(x+a+.338*w>x1)a=x1-x
     let gap=rand(.005,.013)*size,u=rand(.01,.039)*size
     let k=rand(.931,1.069)
     uv(rand()*4,rand()*4,()=>tint([k,k*rand(.977,1.025),k*rand(.947,1.041)],()=>{
       box(pick(mix),x+a/2,y+h*.5,z+(u-.003)*.5,a-gap,h-gap,u+.005,'K',.321)
     }))
     x+=a
   }
   y+=h
 }
}
function masonry(){
 // The adjoining passage is a long northward recess of the
 // Anastasis. The Latin chapel ends against its straight side.
 block('basilica',2.109,2.793,-.027,8.533,-21.357,-11.745)
 block('ash',1.911,2.826,-.039,8.523,-18.984,-16.82)
 block('inner',-3.74,2.784,-.059,8.886,-22.162,-20.996)
 block('ash',-3.145,-1.166,-.114,8.372,-21.463,-16.69)
 block('inner',1.213,2.629,-.145,8.187,-21.592,-16.727)
 block('paving',-1.997,2.033,-.147,.021,-21.701,-16.743,'B')
 // The printed plan shows a straight barrier and two thickened jambs.
 group(2.795,0,-14.377,PI/2,()=>{
  box('dressed',0,4.154,-.017,4.91,8.307,.09,'K',.451)
  for(let y of [.202,.695,2.527,3.425,5.71,6.663])box('inner',0,y,.041,4.923,.053,.08,'K')
  for(let x of [-2.202,-.749,.746,2.197]){
    box('dressed',x,2.937,.036,.112,5.877,.071,'K')
  }
  for(let x of [-2.506,2.622]){
   box('magLime',x,4.22,0,.453,8.434,.35,'K')
  }
  box('handDressed',0,.204,.101,4.819,.43,.154,'KB')
  facing(-2.14,2.134,3.485,8.349,.042,.367,.556,.711)
 })
 group(2.797,0,-20.183,PI/2,()=>facing(-1.222,1.089,.035,8.156,.011))
 group(6.72,0,-21.661,.074,()=>{
  block(jt,-4.226,-1.041,-.068,9.265,-.957,.003)
  block(jt,1.048,4.234,-.068,9.265,-.957,.003)
  facing(-4.077,-1.272,.018,4.088,.002,.352,.578,.746)
  facing(1.279,4.096,.017,4.088,.002,.326,.532,.796)
  facing(-4.128,4.144,4.089,8.629,.023,.381,.611,.755)
  box('buff',0,3.947,.047,2.566,.28,.108,'K',.249)
  for(let t of [-1,1])box('dressed',t*1.141,2.023,.052,.225,3.564,.105,'K',.217)
 })
 group(10.633,0,-20.431,west,()=>{
  block('inner',-1.54,1.48,-.038,8.672,-.966,.003)
  facing(.247,1.472,.008,3.341,0)
  facing(-1.466,-1.169,.008,3.341,0)
  facing(-1.479,1.472,3.341,7.179,0)
  box('buff',-.456,2.852,.014,1.454,.371,.211,'K')
  box('night',-.458,1.351,.044,1.344,2.594,.094)
  box('walnut',-.461,1.368,.089,1.311,2.544,.036)
  for(let s of [-1,1])for(let j=0;j<2;j++){
    let x=-.462+s*.306,y=.828+j*1.129
    box('organWalnut',x,y,.11,.531,1.058,.057)
    box('walnut',x,y,.136,.451,.981,.031)
    box('brass',-.451+s*.043,1.021,.197,.032,.118,.053)
  }
  box('nicheSill',-.447,.082,.092,1.449,.16,.335)
  archBand('handDressed',-.465,3.243,.036,.723,.101,.133,0,19)
  tympanum('jointAsh',-.465,3.243,.084,.712,0,16)
 })
}
function boundArch(z1,z2,h,q,d,border,band){
 let range=z2-z1,r=.5*range
 group(10.638,0,(z1+z2)*.5,west,()=>{
   archWall(rock,0,0,-d/2,range+.047,8.384,d,r,h,q,30,'LR')
   archBand(fr,0,h,-d/2,r-.015,border,d+.061,q,30)
   let n=r>2?23:15
   for(let i=0;i<n;i++){
    let a=i/n+.00124,b=(i+1)/n-.00134
    uv(rand(),rand(),()=>tint(rand(.854,1.134),()=>{
     let mat=pick([rock,fr,'handDressed','basilica','rubblebed'])
     archBand(mat,0,h,.031,r-.037,border+.014,.049+rand(0,.024),q,3,a,b,'K')
    }))
   }
   if(band)mould('lime',0,h,.041,r+border-.047,q,.026,34,7)
 })
}
function eastBay(){
 // Separate arches to north aisle (south opening) and Byzantine
 // arcade (north opening), flanking the masonry of the altar pier.
 block(rock,10.632,12.029,-.052,8.39,-15.944,-13.642)
 block(rock,11.998,12.38,-.026,7.978,-14.029,-13.618)
 group(10.633,0,-14.791,west,()=>{
   facing(-1.148,1.141,.004,1.484,.001,.28,.399,.502)
   facing(-1.14,-.964,1.485,4.539,.001,.301,.546,.36)
   facing(.84,1.14,1.485,4.539,.001,.288,.472,.318)
   facing(-1.143,1.145,4.54,7.887,.001,.363,.556,.764)
 })
 boundArch(-18.963,-15.944,3.781,.082,1.391,.252,false)
 boundArch(-13.641,-9.176,3.417,.142,1.48,.355,true)
 group(10.635,0,-14.804,west,()=>{
   for(let f of [-1,1])for(let j=0;j<7;j++){
     let h=f>0?.489:.539
     box('magLime',f*1.131,h*(j+.5),-.679,.09,h-.004,1.356,'TFB',.251)
   }
 })
 // Pad between the arcade and high arch over the Catholicon entrance.
 block('inner',10.239,12.117,.011,8.493,-9.186,-8.706)
 for(let h of [3.157,3.267,3.34]){
    box('ligature',11.346,h,-9.155,1.521,.043,.156,'K')
 }
 // A few stone inner faces are substantially darker than the plaster.
 group(10.644,0,-19.222,west,()=>{
   box('magFace',-.066,4.155,0,.614,8.368,.229,'K')
 })
}
function vault(){
 // Quoin along the high central bay with the two shallow cross vaults.
 // Intersections are estimates. Recess on the door side is shallower.
 block('wash',2.511,10.793,8.166,8.697,-22.203,-11.926)
 groin('apVault',6.691,4.587,-18.348,8.066,7.27,3.253,34)
 groin('magLime',6.722,4.586,-13.172,8.096,3.126,3.256,30)
 groin('wash',6.739,4.532,-10.99,7.911,2.293,3.312,26)
 // Shield the ends of the webs against direct outside light.
 group(6.692,0,-14.742,0,()=>{
   archWall('magLime',0,4.414,.079,8.024,3.984,.376,3.972,.043,-.156,34,'TB')
   archBand('buff',0,4.447,.063,3.92,.195,.448,-.156,30)
 })
 // Segment above the door and blind arch on its stone lintel
 group(6.72,0,-21.661,.074,()=>{
  let y=4.329
  const q=-.127
  archBand('magFace',0,y,.042,3.942,.211,.413,q,36)
  for(let k=0;k<21;k++){
    tint(rand(.919,1.068),()=>archBand('buff',0,y,.245,3.931,.209,.06,q,2,(k+.014)/21,(k+.989)/21,'K'))
  }
  archBand('handDressed',0,4.132,.052,1.314,.11,.103,-.411,20)
 })
}
function setting(){
 sitting(9.102,-21.104,-.016,1.864)
 sitting(3.539,-14.924,PI/2,1.672)
 sitting(3.615,-17.351,PI/2,1.884)
 sitting(9.896,-12.868,-PI/2,1.342)
 sitting(9.948,-17.471,-PI/2,1.417)
 // Two suspended lamps in front of the arch to the Latin chapel
 lantern(5.291,3.401,-19.126,7.856,.189)
 lantern(8.216,3.419,-19.272,7.81,.181)
 lantern(8.715,4.512,-12.124,7.718,.127)
 // Sockets under the vault and small lamps lighting the bronze
 for(let z of [-16.229,-13.498]){
   let x=9.361
   cyl('blackiron',x,4.986,z,.047,.21,10)
   rod('latIron',[x,5.171,z],[x,7.11,z],.004,5)
   sphere('fieryWhite',x,4.99,z,.051,10,6)
   lamp(x,4.854,z,2.147,.349,[1,.77,.464],.211)
 }
 lamp(7.379,4.627,-15.034,5.01,1.616,[1,.791,.556])
 lamp(9.344,2.771,-13.468,1.205,.654,[1,.863,.749])
 lamp(6.739,6.934,-18.147,4.79,1.177,[.923,.935,1])
 lamp(5.971,3.319,-11.839,3.37,1.29,[.75,.777,.857])
}
export function magRoom(){
 block('floor',2.673,10.848,-.13,-.002,-21.955,-10.567,'B')
 block('floor',10.618,12.36,-.171,-.009,-19.202,-9.002,'B')
 masonry()
 eastBay()
 vault()
 latinPaving()
 magdaleneAltar()
 apparitionDoor()
 pipeOrgan()
 setting()
}
