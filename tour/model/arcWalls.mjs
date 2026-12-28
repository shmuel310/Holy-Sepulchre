import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {mat} from './geom.mjs'
import {arcIcons,arcLamp} from './arcDetails.mjs'
import {facing} from './magRoom.mjs'
import {northPiers} from './arcColumns.mjs'
import {archRun} from './arcFrames.mjs'
import {lantern} from './magObjects.mjs'
const core='ntBlock',light='ntLight',mortar='jointAsh',angle=.0627
const slope=x=>-18.964-(x-10.63)*Math.tan(angle)
const enter=(x,f)=>group(x,0,slope(x),angle,f)
const stones=['ntSkin','ntSkin','ntDark','ntBlock','ntBlock']
const face=(x0,x1,y0,y1)=>facing(x0,x1,y0,y1,-.003,.493,.786,1.054,stones,.614)
function pierPane(x,y,r,top,m='opal',closed=false){
 // The semicircular upper edge of these two small windows is rounded
 // in front of the glass with deep sloping stone reveals.
 const h=top-y-r
 group(x,y,0,0,()=>{
   archWall('ntBlock',0,0,-.461,r*2+.072,9.142-y,.922,r,h,0,22,'RL')
   archBand('ntLight',0,h,.008,r-.026,.146,.101,.001,18,0,1,'K')
   for(let j=0;j<9;j++)tint(rand(.922,1.081),()=>{
     archBand(pick(stones),0,h,.065,r-.023,.141,.038,0,2,(j+.011)/9,(j+.979)/9,'K')
   })
   group(0,0,-.301,0,()=>{
    box('lead',0,h*.5,.001,2*r+.05,h,.047)
    windowArch(0,.02,.061,r*2-.111,h+r-.074,{q:0,m:'walnut',glass:m,nx:0,trim:.046})
    let bar=h*.966
    box('walnut',0,bar,.076,r*2,.056,.078)
    box('iron',0,h+.137,.076,.044,r+.04,.069)
    if(closed)for(let j=0;j<6;j++)box('walnut',-r*.56,.185+.203*j,.094,r*.87,.037,.039)
    else{
      for(let j of [-1,1])box('iron',r*.721*j,h*.47,.099,.019,h*.947,.031)
    }
   })
   box('ntBand',0,-.035,.01,r*2+.186,.076,.161)
   lamp(0,.719,.357,2.493,.482,[1,.904,.789])
   lamp(0,.73,1.739,2.718,.686,[1,.899,.782])
 })
}
function slit(){
 // Grilled recess with lintel and small relieving arch.
 let y=2.923,w=1.913
 enter(20.787,()=>{
   let a=.5*w
   block('ntDark',-a,a,y,3.08,-.914,.064)
   block('ntSkin',-a,a,3.066,9.195,-.913,.002)
   archBand('ntSkin',0,y+.452,.015,.928,.202,.145,-.455,20)
   tympanum('ntWell',0,y+.452,.059,.922,-.451,23)
   face(-a,a,3.975,8.981)
   block('ntSkin',-a,a,-.169,.237,-.92,.003)
   box('ntLight',0,.226,.087,2.052,.076,.416)
   box('opaline',0,1.553,-.596,1.91,2.841,.044)
   for(let f of [-1,1]){
      box('ntLight',f*.868,1.497,-.275,.171,2.846,.613)
      box('ntLight',.818*f,1.568,-.507,.102,2.74,.157)
      box('iron',.768*f,1.514,-.265,.076,2.623,.111)
   }
   box('ntLight',0,2.858,-.149,1.805,.143,.393)
   for(let f of [-1,1])box('blackiron',0,1.538+1.254*f,-.274,1.471,.082,.137)
   for(let k=0;k<15;k++){
      let y=.387+.16*k
      box('blackiron',0,y,-.267,1.531,.031,.051)
   }
   for(let k=-4;k<=4;k++)box('blackiron',k*.163,1.558,-.253,.037,2.47,.054)
   block('ntDark',-.791,.794,.332,1.314,-.54,-.407)
   box('walnut',0,.77,-.074,1.641,.932,.097)
   block('ntWell',-1.034,1.017,.019,.254,-.343,.642)
   lamp(0,2.253,-.111,1.127,.631,[1,.934,.783])
 })
}
function northWall(){
 // The opening into the convent court is visible in Plate I. Beyond
 // this wall is the raised external pavement shown in the section.
 const bound=(a,b,y0=-.068,y1=9.347,stone=true)=>{
   enter((a+b)/2,()=>{
      let h=(b-a)/cos(angle)*.5
      block(stone?mortar:core,-h-.008,h+.008,y0,y1,-.925,.001)
      if(stone)face(-h,h,max(.026,y0),min(y1,8.936))
   })
 }
 bound(10.617,19.83)
 slit()
 bound(21.738,22.413)
 bound(22.413,23.991,-.049,5.221)
 let r=.327
 enter(23.193,()=>{
    let sep=.448
    for(let j of [-1,1])pierPane(j*sep,5.221,r,j>0?6.944:7.024,'opal',j>0)
    block(core,-.108,.108,5.22,9.236,-.93,.009)
    face(-.098,.098,5.22,7.26)
    face(-.819,.825,7.283,8.766)
 })
 bound(23.982,33.687)
 for(let x of [14.548,31.836])enter(x,()=>{
    box('ntDark',0,4.72,.061,.372,8.946,.144)
    box('ntSkin',0,5.68,.119,.476,.283,.207)
    box('ntBlock',0,5.839,.158,.527,.108,.261)
    box('ntDark',0,.257,.191,.468,.523,.401)
 })
 // Lead for suspended oil lamps, picked up on the stone courses.
 enter(22.144,()=>{
    rod('lead',[-3.916,3.943,.044],[10.318,3.875,.049],.008,5)
    for(let i=-3;i<=10;i++){
       box('blackiron',i,3.927-.004*i,.049,.039,.039,.051)
    }
 })
 // Stone ledge and the low rail along the northern wall.
 enter(27.961,()=>{
   arcIcons()
   box('ntDark',0,.217,.158,8.045,.45,.319)
   box('ntDark',0,.458,.187,8.087,.057,.412)
   box('ntBand',0,.485,.233,8.086,.061,.517)
   box('ntBlock',0,.182,.323,8.088,.144,.127,'K')
   for(let j=0;j<22;j++){
     let X=-4+j*.381
     box('ntStain',X,1.065,.483,.048,1.144,.054)
     box('blackiron',X,.532,.524,.082,.051,.088)
     if(j%3===0)rod('iron',[X,1.599,.506],[X,1.688,.039],.016,6)
   }
   for(let y of [.954,1.621])box('ntDark',0,y,.532,8.044,.053,.068)
   box('wood',0,1.665,.535,8.084,.065,.071)
 })
}
function lowerVault(){
 // Each straight run of an earlier barrel is intersected by the
 // smaller side openings. Ridges and widths vary along the skew wall.
 let piers=[ [12.029,-14.84],northPiers.westBack,northPiers.square,northPiers.basket,northPiers.east,northPiers.eastBack,northPiers.short,[33.514,-15.964] ]
 for(let i=0;i<piers.length-1;i++){
    let [a,z]=piers[i],[b,p]=piers[i+1],u=(a+b)/2
    let L=b-a,Z=(z+p)*.5-.237
    let d=Z-slope(u)
    let ht=i===0?5.636:5.858
    group(u,0,(Z+slope(u))/2,.061,()=>{
      groin(i===0?'chalkStreak':'ntBlock',0,ht,.008,L+.174,d+.237,7.714-ht,26)
    })
    let x=a,Z0=slope(a)
    if(i===0)continue
    let Y=5.794,H=7.694
    let w=z-.381-Z0,r=.5*w
    group(x,0,(Z0+z-.381)*.5,-PI/2,()=>{
      let q=.5*(((H-Y)/r)**2-1)
      let thick=i===2||i===5?.294:.132
      if(i===2||i===5||i===1){
        archBand('chalkStreak',0,Y,.019,r-.032,.164,thick,q,33)
        archWall('apVault',0,Y-.021,.021,w+.281,8.719-Y,thick-.014,r,.021,q,33,'BT')
      }
      box('ntLight',-r-.022,Y-.072,0,.247,.229,.388)
      box('ntBlock',-r+.017,Y-.247,0,.146,.132,.295)
    })
 }
 block('wash',11.934,33.981,7.82,9.399,-20.68,-15.115)
 // A narrow strip on the arcade closes spaces over the abaci.
 for(let [a,z] of piers.slice(1,-1)){
    let Y=5.89
    group(a,0,z,.088,()=>{
      box('ntBlock',0,Y-.229,-.431,.49,.551,.117)
      box('chalkStreak',0,Y+.171,-.431,.523,.321,.138)
    })
 }
 let [A,B]=[piers[0],piers[piers.length-1]]
 const xx=(A[0]+B[0])/2
 enter(xx,()=>{
   rod('blackiron',[-10.9,7.512,2.061],[11.02,7.512,2.061],.006,4)
 })
 for(let x of [14.66,20.785,25.886,29.089,32.026]){
   let z=slope(x)+2.036
   if(x<21||x>28)arcLamp(x,x>30?3.54:4.413,z,7.751,x<16||x>30)
   else{
     rod('lead',[x,4.04,z],[x,7.969,z],.011,5)
     cyl('iron',x,3.989,z,.051,.066,9)
     sphere('fieryWhite',x,3.946,z,.055,10,6)
     lamp(x,3.885,z,3.328,.614,[1,.842,.652],.193)
   }
   lamp(x,4.963,z,3.503,.846,[1,.892,.792])
 }
}
export function arcWalls(){
 northWall()
 lowerVault()
}
