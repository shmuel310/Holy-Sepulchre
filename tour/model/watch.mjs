import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {votive} from './fixtures.mjs'
import {withSeed} from './geom.mjs'

// Station of the Holy Women. Rigid canopy fit, in the Harvey plan frame.
// The two texts on the public sides are taken from their respective photos.
// The less visible faces are inferred repetitions of their opposite sides.
const stem='womenPillar', pale='womenInlay', roof='womenRoof',bronze='womenCup'
function shaft(){
 // The base projects at the corners. Octagonal shafts are slightly tapered.
 const w=.149,T=.109
 poly(stem,[[-T,-w],[T,-w],[w,-T],[w,T],[T,w],[-T,w],[-w,T],[-w,-T]],.068,.154,'B')
 profile(pale,0,0,0,[[.153,.138],[.177,.138],[.212,.106],[.217,.101],[.2253,.101]],8,PI/8)
 profile(stem,0,0,0,[[.225,.101],[1.904,.094]],8,PI/8)
 profile(pale,0,0,0,[[1.899,.097],[1.921,.11],[1.931,.109],[1.941,.134],[1.962,.135],[1.975,.098],[1.989,.115],[2.034,.127],[2.069,.129]],8,PI/8)
 // Four outward curling Ionic scrolls with a fillet at each meeting.
 ring(0,2.02,0,.091,4,()=>{
   rod(stem,[-.06,0,0],[.06,0,0],.044,12,.044,true)
   for(let f of [-1,1]){
     let pts=Array.from({length:17},(_,i)=>{
       let a=i*.438-.405,r=.041*(1-i/20)
       return [f*.061,.001+r*cos(a),r*sin(a)]
     })
     coil(pale,pts,.0048,5)
   }
 },PI/4)
 box(pale,0,2.071,0,.264,.04,.264,'T')
 tube(stem,0,2.058,0,.169,.202,.041,4,'',PI/4)
 box(pale,0,2.119,0,.291,.047,.291)
}
function lettering(east){
 const m=east?'womenText':'womenNorth'
 // The frame lines run just outside the letters. Correct the camera tilt
 // by interpolating between the sampled inner and outer curves.
 const uvAt=(a,v)=>{
   let x=cos(a),y=sin(a)
   if(east){
     let X=mix(563,559,v),Y=929+23*x
     return [(X+x*mix(323,462,v)+25*y)/1280,1-(Y-y*mix(320,442,v)+5*x*y)/1707]
   }
   return [(754+x*mix(231,339,v)-9*y)/1280,1-(516-11*x-y*mix(242,340,v))/1920]
 }
 tint(east?1.537:2.353,()=>{
   grid(m,60,6,(u,v)=>{
     let a=PI*u,r=mix(.506,.697,v)
     return [[r*cos(a),2.138+r*sin(a),.716],[0,0,1],...uvAt(a,v)]
   },true)
   let R=.11,Y=2.744
   rod(stem,[0,Y,.714],[0,Y,.722],R,32)
   grid(m,36,4,(u,v)=>{
     let a=tau*u,s=sin(a)*v,c=cos(a)*v
     return [[R*c,Y+R*s,.724+.006*(1-v*v)],unit([.115*c,.115*s,1]),(east?586+74*c:745+57*c)/1280,1-(east?544-70*s:225-55*s)/1920*(east?1920/1707:1)]
   },true)
 })
}
function roofLine(){
 // Shallow octagonal drum with a stepped marble eave. The ribs stop
 // before the point. Small split finial and gilt cross above.
 let k=PI/8
 tube(roof,0,2.883,0,.746,.746,.186,8,'',k)
 profile(roof,0,0,0,[[3.068,.747],[3.074,.77],[3.1,.787],[3.114,.784],[3.12,.808],[3.146,.814],[3.158,.796],[3.183,.84],[3.205,.836],[3.807,.109],[3.872,.058],[3.886,.031]],8,k)
 ring(0,3.2,0,.833,8,()=>rod(pale,[0,.004,0],[0,.563,-.679],.011,6,.009),k)
 profile(pale,0,0,0,[[3.867,.037],[3.903,.049],[4.032,.065],[4.06,.039],[4.151,.042],[4.176,.054],[4.216,.018]],8,k)
 ring(0,0,0,0,1,()=>{
   cruciform('karat',0,4.206,0,.325,.218,.023,true)
   for(let f of [-1,1])for(let s of [-1,1])sphere('gold',.105*f,4.414+s*.024,0,.0115,6,4)
 },PI/2,PI/2)
}
function top(){
 ring(0,0,0,0,4,i=>{
   archWall(stem,0,2.123,.58,1.426,.788,.266,.447,.015,0,36,'TLR')
   archBand(pale,0,2.138,.699,.45,.025,.037,0,36,0,1,'K')
   archBand(roof,0,2.138,.709,.472,.016,.014,0,36,0,1,'K')
   lettering(i%2)
   // The little secondary lamps are forward of the central red glass.
   sphere(bronze,0,2.567,.606,.032,8,5)
   votive(0,2.313,.606,.251,.068,'vesselWarm',bronze)
   profile('vessel',0,2.31,.606,[[.031,.045],[.072,.034],[.099,.046]],14)
   sphere('karat',0,2.177,.606,.01,6,4)
 })
 groin('porcelain',0,2.138,0,.894,.894,.447,32)
 box('womenRoof',0,2.841,0,1.144,.149,1.144,'B')
 box('womenInlay',0,2.921,0,1.346,.044,1.346)
 roofLine()
 votive(0,1.837,0,.757,.093,'garnet','castgold')
 ellipsoid('vesselWarm',0,2.393,0,.033,.051,.033)
 cruciform('lapis',0,2.368,-.032,.052,.036,.006)
 lamp(.019,1.851,-.014,.341,.187,[1,.325,.079])
}
function roundStep(){
 box(pale,0,.044,0,1.5426,.05,1.5426,'B')
 box(roof,0,.017,0,1.516,.022,1.516,'B')
 profile('ivory',0,0,0,[[.069,.651],[.092,.652],[.105,.642],[.116,.622],[.116,.495],[.126,.49],[.133,.482]],60)
 const R=.481
 disk('porcelain',0,.1338,0,R,60)
 // Inverse perspective of the inscribed marble band. Letter forms are
 // from the photograph, leaving the lamp and surrounding rope out.
 for(let i of [0,1,2]){
   tint(i===1?1.304:1.391,()=>grid('womenDisc',i===1?11:54,9,(u,v)=>{
     let left=PI-.051-Math.asin(.324/mix(.52,.796,v)),right=PI+.094
     // The robe overlaps the band at the rear, hiding the lettering.
     // Reserve the shadow of the stem, including the flare of the foot.
     let a=mix([0,left,right][i],[left,right,tau][i],u)
     let r=mix(.269,.477,v),s=sin(a),c=cos(a)
     let f=mix(.581,.969,v),D=1-.224*f*c
     let U=637+(392*s+20*c)*f/D,V=1185+(267*c+5*s)*f/D
     if(i===1){U=520+72*u;V=1041-35*v-3*u}
     return [[-s*r,.135,-c*r],UP,U/1280,1-V/1707]
   },true))
 }
 profile(roof,0,0,0,[[.135,.282],[.138,.276],[.138,.27],[.135,.267]],48)
 disk('white',0,.136,0,.271,48)
 ring(0,.115,0,.561,8,()=>cyl('pewter',0,0,0,.012,.003,9,'T'))
}
function oilLamp(){
 // Model the figure, folded hands, robe and feathered wings in relief.
 // The stem has also carried a plain urn in older views.
 group(0,.137,0,2.298,()=>{
   profile(bronze,0,0,0,[[0,.165],[.007,.17],[.013,.169],[.019,.165],[.051,.148],[.055,.146],[.068,.142],[.073,.133],[.103,.122],[.108,.115],[.109,.028]],36)
   tint(1.511,()=>grid('womenAngel',48,4,(u,v)=>{
     let a=tau*u,c=cos(a),s=sin(a),r=mix(.072,.112,v),F=r/.112/(1-.105*c)
     return [[s*r,.11,c*r],UP,(589+s*289*F)/1280,1-(1557+c*207*F)/2276]
   },true))
   // A flute is cut into every fold.
   grid(bronze,60,16,(u,v)=>{
     let a=tau*u,t=1-v,b=(a-v*v*.429)*12
     let R=.036+.021*pow(t,6)+.014*pow(v,3)+.004*cos(b)
     return [[sin(a)*R,.108+.227*v,cos(a)*R+.007*v],
       unit([sin(a)+.65*sin(b)*cos(a),.73*pow(t,5),cos(a)-.65*sin(b)*sin(a)]),a*.041,.24*v]
   })
   ellipsoid(bronze,0,.344,.011,.034,.051,.033,14,7)
   // An inset section of the same close-up, applied to the profile of
   // the face, rather than painting the figure on the vessel.
   tint(1.181,()=>grid('womenAngel',14,14,(u,v)=>{
     let a=(u-.5)*PI*1.11,b=(v-.5)*PI,n=[cos(b)*sin(a),sin(b),cos(b)*cos(a)]
     let x=.0287*n[0],y=.042*n[1],z=.043+.028*n[2]
     return [[x,.354+y,z],n,(606+97*sin(a))/1280,1-(872-118*sin(b))/2276]
   }))
   ellipsoid(bronze,0,.35,.071,.0038,.007,.0042,7,4)
   for(let f of [-1,1]){
     let shoulder=[f*.032,.309,.027],elbow=[f*.037,.267,.045],knuckles=[f*.005,.287,.063]
     rod(bronze,shoulder,elbow,.019,8,.011)
     sphere(bronze,elbow[0],elbow[1],elbow[2],.013,8,5)
     rod(bronze,elbow,knuckles,.013,8,.008)
     rod(bronze,knuckles,[.002*f,.303,.067],.008,7,.004,true)
     for(let j=0;j<5;j++)sphere(bronze,(.019+j*.003)*f,.384-.013*j,.038-.003*j,.012,7,5)
     for(let j=0;j<8;j++){
       let h=j/7,x=f*(.065+.038*h),y=.41+h*.121,z=.007-.023*h
       let pts=[[f*.021,.32,.012],[f*.041,.348,.018],[f*.059,.373,.017],[x*.84,.38+.094*h,.011],[x,y,z]]
       for(let k=0;k<4;k++)rod(bronze,pts[k],pts[k+1],.012,7,k===3?.003:.012)
       sphere(bronze,x,y,z,.006,8,5)
     }
     for(let j=0;j<5;j++)rod(bronze,[.034*f,.31,.006],[f*(.109-.008*j),.392+.019*j,-.013],.013,7,.002,true)
   }
   profile(bronze,0,0,0,[[.463,.014],[.47,.073],[.501,.079],[.551,.097],[.572,.115],[.58,.117],[.58,.11],[.565,.101],[.524,.082],[.515,.011]],32)
   disk('oil',0,.553,0,.098,32)
   disk('amberstone',.026,.555,-.023,.021,12)
   wick(.026,.566,-.023)
   lamp(.027,.666,-.024,.053,.163,[1,.458,.173],.185)
 })
}
function wick(x,y,z){
 cyl('blackiron',x,y-.014,z,.0025,.019,5,'')
 ellipsoid('flame',x,y+.015,z,.007,.019,.007,7,5)
 rod('opal',[x,y,z],[x+.004,y+.044,z],.004,6,.0003)
 halo(x,y+.017,z,.097,[1,.46,.157],.52)
}
function candleStand(){
 const m='blackiron'
 profile(m,0,0,0,[[.017,.021],[.073,.031],[.095,.023],[.114,.013],[.759,.013],[.78,.031],[.8,.021],[.821,.132],[.84,.155],[.871,.148],[.922,.17],[.934,.158],[.953,.179],[.96,.179],[.96,.165],[.922,.155]],24)
 disk('sandwax',0,.933,0,.164,28)
 ring(0,0,0,0,4,()=>{
   coil(m,Array.from({length:17},(_,i)=>{
     let a=i*.35
     return [0,.206+.119*sin(a)*(.5+i*.042),.117+.117*cos(a)]
   }),.007)
   // Large feet curled back towards the centre stem.
   coil(m,Array.from({length:22},(_,i)=>{
     let a=i*.286,f=.105-i*.0036
     return [0,.093+.014*i-f*sin(a),.13-f*cos(a)]
   }),.007)
   rod(m,[0,.015,.245],[0,.16,.229],.0075)
   rod(m,[0,.16,.229],[0,.223,.195],.0075)
   rod(m,[0,.02,.206],[0,.02,.242],.009)
   for(let sign of [-1,1])coil(m,Array.from({length:19},(_,i)=>{
     let a=i*.318,r=.071-i*.00223
     return [sign*(.047-.043*cos(a)),.282-i*.0064+r*sin(a),.044-.04*cos(a)]
   }),.005)
   coil(m,Array.from({length:17},(_,i)=>{
     let a=i*.307
     return [0,.754+.054*sin(a),.073+.069*cos(a)]
   }),.006)
 })
 for(let i=0;i<7;i++){
   let t=i*2.399,d=.133*sqrt(i/7),h=rand(.035,.113),x=d*sin(t),z=d*cos(t)
   cyl('linen',x,.933,z,.008,h,6,'T')
   wick(x,.936+h,z)
 }
 lamp(0,1.145,0,.751,.254,[1,.439,.169],.296)
}
export function watch(){
 withSeed(944426,()=>grain(.305,()=>{
   group(5.9591,0,13.5634,.0091,()=>{
     for(let x of [-.5787,.5787])for(let z of [-.5787,.5787])group(x,0,z,0,shaft)
     roundStep()
     ring(0,.388,0,.5787,4,()=>{
       for(let f of [-1,1])tube('silvered',.5787*f,0,0,.104,.104,.009,8,'',PI/8)
       coil('silvered',Array.from({length:9},(_,j)=>{
         let f=(j-4)/4
         return [f*.487,-.035*(1-f*f),0]
       }),.004,5)
     })
     top()
     oilLamp()
   })
   group(7.201,.021,12.366,.441,candleStand)
 }))
}
