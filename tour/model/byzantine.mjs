import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {withSeed} from './geom.mjs'
import {archesSupports,northPiers as P} from './arcColumns.mjs'
import {arcWalls} from './arcWalls.mjs'
import {archRun,transeptPiers} from './arcFrames.mjs'
import {lantern} from './magObjects.mjs'
import {facing} from './magRoom.mjs'
import {ribVault} from './ribbed.mjs'
import {carving} from './crossSupports.mjs'
import {lights} from './clerestory.mjs'
import {arcDetails} from './arcDetails.mjs'
export function wornPaving(x0,x1,z0,z1,base=.009){
 let baseRock='ntFlags'
 block('ntGrout',x0,x1,base-.207,base-.008,z0,z1,'B')
 // Irregular worn flags with slightly canted joints. The top faces
 // catch against one another under raking light.
 for(let Z=z0;Z<z1-.003;){
   let L=rand(.371,.735)
   if(Z+L+.271>z1)L=z1-Z
   for(let X=x0;X<x1-.003;){
     let w=rand(.547,1.237)
     if(X+w+.276>x1)w=x1-X
     let H=rand(-.003,.004),S=rand(.001,.003),dx=rand(-.011,.011),dz=rand(-.008,.008)
     let table=[0,.033,.11,.861,.977,1]
     let y1=rand(-.004,.003),y2=rand(-.005,.003)
     let u0=rand(),v0=rand(),grey=rand(.922,1.057)
     let material=pick(['ntFlags','ntFlags','ntFlags','ntFlags','ntFlags','ntBlock'])
     let P=(u,v)=>{
       let a=X+S+u*(w-2*S)+(v-.5)*dx,b=Z+S+(1-v)*(L-2*S)+(u-.5)*dz
       let r=min(u,1-u,v,1-v)
       let t=r<.001?-.011:r<.05?-.0037:.0015*cos((a+b)*4.364)
       return [a,base+H+t+u*y1+v*y2,b]
     }
     uv(u0,v0,()=>tint(grey,()=>{
       grid(material,5,5,(s,t,j,k)=>{
          let u=table[j],v=table[k],p=P(u,v)
          let n=unit([j===0?-.473:j===5?.48:j===1?-.19:j===4?.269:0,1,k===0?.454:k===5?-.45:k===1?.209:k===4?-.238:0])
          return [p,n,p[0],-p[2]]
       })
     }))
     X+=w
   }
   Z+=L
 }
}
// Gallery over the northern ambulatory. The storey division and crown
// are taken from the scale bar on section IV. The wall arches, lights
// and supports interpolate the photographs on pl. XXVIII and fig. 5.
function upper(){
 const high=15.46
 block('dressed',10.625,33.97,8.685,9.384,-20.635,-14.903)
 block('paving',10.641,33.988,9.378,9.409,-20.493,-14.835,'B')
 group(22.171,0,-19.759,.052,()=>{
   group(0,0,0,PI,()=>lights({start:-12.519,end:11.24,bottom:9.116,top:16.06,inside:.013,outside:.915,at:[-6.88,-2.462,1.987,5.792],low:11.673,height:2.417,width:1.213,light:'opal',n:4}))
   block('dressed',-11.358,12.734,9.37,9.93,-.061,.221)
   box('aspen',.47,9.924,.16,23.77,.18,.309)
 })
 // Supports on the inner face of the upper gallery opposite the windows
 for(let [x,z] of [[16.281,-15.201],[25.84,-15.193],[28.876,-15.463],[13.018,-15.119]]){
   for(let f of [-1,1]){
     let u=x+.262*f
     box('dressed',u,9.714,z,.534,.635,.568)
     box('fossil',u,10.065,z,.601,.102,.577)
     profile('basilica',u,10.109,z,[[0,.268],[.108,.279],[.201,.228],[.289,.209],[3.038,.204]],18)
     carving(u,z,.201,13.119,.417,false)
   }
 }
 for(let x of [11.115,14.391,16.21,21.064,25.821,28.919,32.823]){
    let z=-19.744-(x-22.2)*.052,w=-15.02-z
    group(x,0,.5*(z-15.02),-PI/2,()=>{
      let q=.5*(((high-13.388)/(w/2))**2-1)
      archBand('basilica',0,13.388,0,w*.5-.077,.188,.339,q,24)
      archWall('ntLight',0,13.34,0,w+.36,2.847,.217,w*.5,.047,q,24,'B')
      box('basilica',-w*.5,11.53,0,.24,4.341,.311)
      box('fossil',-w*.5,13.287,0,.418,.217,.557)
      box('basilica',w*.5+.063,13.188,0,.427,.546,.421)
    })
 }
 // Ceiling in the passage behind the balustrade.
 let A=10.71
 for(let B of [14.391,16.21,21.064,25.821,28.919,32.823,34.198]){
    let x=.5*(A+B),z=-19.706-(x-22.16)*.052
    groin('chalkStreak',x,13.29,(z-14.819)*.5,B-A+.199,-14.633-z,2.131,18)
    A=B
 }
 block('ntBlock',10.513,34.184,15.618,16.223,-20.779,-14.872)
 block('ash',10.117,11.127,9.244,16.017,-19.949,-14.617)
 block('ash',33.562,34.385,9.383,16.12,-21.01,-15.54)
 block('dressed',11.079,16.527,9.285,15.8,-14.98,-13.831)
 block('dressed',27.317,34.163,9.275,15.89,-15.766,-13.818)
 for(let x of [15.031,19.453,23.996,27.637,32.231])lamp(x,12.214,-17.618,6.375,1.998,[1,.936,.837])
}
function westAndEast(){
 // Westernmost bay from the chapel pier to the transept.
 ribVault([[12.09,-13.871],[15.368,-13.803],[15.245,-7.239],[11.975,-8.998]],5.112,[7.463,8.533,7.364,6.727],8.191,{rad:.049,depth:.072,material:'apVault',boss:0})
 block('wash',10.713,15.208,8.248,9.119,-14.533,-6.914)
 // Fillets below the high transverse supports.
 block('ntBlock',10.702,14.554,0,9.339,-8.832,-7.129)
 block('ntLight',12.085,14.828,0,9.245,-8.9,-7.207)
 box('ntBlock',13.485,.295,-8.968,2.678,.582,.231)
 group(13.316,0,-8.896,PI,()=>facing(-1.186,1.226,.628,7.556,-.001))
 // Two light openings in the thin screen above the arch to the Latins.
 group(12.086,0,-11.46,PI/2,()=>{
    for(let k of [-1,1]){
       windowArch(1.012*k,6.184,.122,1.38,1.739,{q:.07,m:'magFace',glass:'ntWell',nx:0})
    }
    let rise=(k,d)=>.5*((k/d)**2-1)
    archBand('ntLight',0,3.429,.088,2.236,.358,.109,.142,34)
    for(let k=0;k<19;k++)tint(rand(.871,1.092),()=>{
      archBand('ntBlock',0,3.416,.156,2.222,.351,.051,.142,2,(k+.011)/19,(k+.99)/19)
    })
 })
 // The eastern return leads into the much lower western end of the
 // ambulatory. Its level and short barrel are in ambulatory.approaches().
 ribVault([[27.43,-14.334],[33.696,-15.747],[33.864,-7.247],[27.476,-7.065]],5.271,[7.881,8.876,8.755,8.936],9.091,{rad:.072,depth:.099,material:'chalkStreak',boss:.146})
 block('wash',27.467,35.621,9.187,9.833,-15.811,-6.461)
 block('basilica',28.049,33.703,.023,9.422,-7.309,-6.234)
 group(30.537,0,-7.254,PI,()=>{
   facing(-2.407,2.492,.034,8.699,.056,.442,.671,.937,['ntLight','ntBand','fossil'],.514)
   box('ntLight',2.41,.146,.086,.621,.266,.145)
 })
 group(33.689,0,-9.67,-PI/2,()=>{
    let w=4.035
    archWall('ntLight',0,.005,-.299,w+.781,9.373,.951,1.897,3.133,-.291,30)
    archBand('aspen',0,3.129,.214,1.883,.233,.164,-.291,24)
 })
 // External face of the nave wall.
 group(21.077,0,-7.29,PI,()=>{
    facing(-4.538,4.462,.012,9.378,.014, .525,.793,1.175,['ntLight','ntSkin','ntBlock','ntBlock'],.6)
    box('ntBlock',0,.177,.094,9.069,.382,.21)
    box('ntDark',0,.279,.153,9.068,.079,.104)
    box('ntBand',0,.135,.162,9.071,.095,.141)
    for(let y of [.36,1.877,9.184])box('ntLight',0,y,.188,9.057,.126,.143)
    box('ntBand',0,9.366,.163,9.03,.073,.218)
 })
 // Fractured plinth by the bases in the historical photograph.
 group(26.058,0,-13.03,.178,()=>{
   for(let [y,r]of [[.033,.468],[.211,.492],[.302,.459],[.589,.502],[.988,.439],[1.223,.388],[1.389,.273]]){
     tube('ntSkin',0,y,0,r*1.134,r,.178,7,'BT',y*.252)
   }
   box('ntDark',0,.093,0,1.288,.148,.969)
 })
 for(let [x,y,z,h,r]of [[13.62,3.813,-11.664,8.311,.176],[21.079,6.62,-10.209,20.41,.179]]){
   lantern(x,y,z,h,r)
   lamp(x,y-.562,z,5.862,1.273,[1,.795,.575])
 }
 lamp(21.032,11.902,-10.048,11.212,3.352,[.893,.945,1])
 lamp(21.555,5.385,-11.073,6.181,1.407,[1,.924,.816])
 lamp(14.302,6.237,-10.781,5.683,1.985,[1,.892,.748])
 lamp(31.22,5.981,-11.892,5.281,.541,[1,.839,.574])
}
export function byzantine(){
 withSeed(7821,()=>{
  wornPaving(11.997,33.986,-20.482,-6.757)
  block('floor',8.685,12.139,-.138,.005,-11.127,-7.281)
  archesSupports()
  transeptPiers()
  arcWalls()
  westAndEast()
  upper()
  // Covers over the side-wall returns behind the triforium.
  block('wash',26.454,29.197,15.588,15.872,-13.977,-6.762)
  block('wash',12.938,15.431,15.514,15.887,-13.97,-6.798)
  arcDetails()
 })
}
