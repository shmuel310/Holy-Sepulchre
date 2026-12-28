import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,map} from './geom.mjs'
import {coord,rect,h} from './latin.mjs'

// The reference points belong to the same frame as the glazed cases.
// Long axis +X across Jerusalem becomes -z inside the altar group.
const lateral=14.207,west=35.478,mar='sugar',red='porphyry',white='calPillar',outline='latDark',g='latBright'
const table=5.851,ledge=5.087,centre=[.008,5.114,-.883]
function turned(x,y,z,scale=.989){
 const height=5.703-y
 group(x,y,z,0,()=>{
   for(let [d,b,w,m] of [[0,.023,.186,'porphBase'],[.023,.067,.177,'calPink'],[.087,.013,.167,'calLight'],[height-.065,.064,.164,'calPink']])box(m,0,d+b/2,0,w,b,w,'',.102)
   const a=[[.095,.081],[.136,.084],[.149,.071],[.179,.061],[.215,.048],[.248,.054],[.268,.051],[.292,.062],[.328,.077],[.39,.084],[.422,.088],[.477,.074],[.559,.059],[.657,.045],[.751,.047],[.796,.059],[.808,.061],[.822,.052],[.848,.059],[.862,.072],[.891,.088],[.921,.088]]
   profile('calPink',0,0,0,a.map(([at,r],i)=>[at*height,r*scale,i>=9&&i<=16?'breccia':i%4?'calApricot':'calPink']),18)
   for(let at of [.236,.271,.785,.877])cyl('calPink',0,height*at,0,at<.85?.057:.089,.008,16)
 })
}
function medallion(){
 const [x,y,z]=centre
 // The five partitions are not equidistant in the photograph. Use
 // concentric, stepped bands in the fitted plane, then project by the
 // measured camera. Cap the captured part at the lip of the icon frame.
 const r=.257,small=.0512,cap=.145
 function circ(t,s,d=0){
    const a=t*tau,b=sin(a)*s,q=cos(a)*s
    return [x+b,y+d,z+max(-cap,q)]
 }
 function plate(lo,hi,H,H2,key='golDisc',t=1.138,steps=5){
   tint(t,()=>grid(key,96,steps,(u,v)=>{
      const a=u*tau,R=mix(lo,hi,v),J=mix(H,H2,v)
      const trim=1.+.009*sin(5*a)*sin(v*PI)
      const P=circ(u,R*trim,J)
      const sample=map(x+(P[0]-x)*.989,y-.003,z+clamp(P[2]-z,-.105,.239))
      let tex=coord('golDisc',sample)
      // Correct for the low step and perspective of the outer border.
      if(cos(a)>0)tex[1]+=clamp((R-.063)/.185)*.021*cos(a)
      return [P,unit([-(H2-H)*sin(a),hi-lo,-(H2-H)*cos(a)]),...tex]
   },true))
 }
 plate(small,.069,.004,.006,'golDisc',1.451,3)
 plate(.069,.075,.006,.002,'golDisc',1.232,2)
 plate(.075,.216,.002,.001,'golDisc',1.394,12)
 plate(.216,.223,.002,.004,'golDisc',1.441,2)
 plate(.223,r,.004,.002,'golDisc',1.61,4)
 // Keep a physical recess at the centre. Dark polished metal covers
 // the lining and the rough stone is visible through the open bore.
 for(let [R,H,w] of [[.052,.006,.0018],[.071,.005,.0012],[.221,.002,.0014],[.254,.002,.002]]){
    let chain=Array.from({length:97},(_,i)=>circ(i/96,R,H))
    coil(R>.08?'whitegold':'latAg',chain,w,5)
 }
 tube('blackH',x,ledge-.076,z,.049,small,.106,36,'',0,tau,true)
 cyl('adamFacing',x,ledge-.068,z,.049,.005,28,'T')
 ellipsoid('calPillar',x,ledge-.053,z,.039,.006,.032,10,4)
 // The deep rim partly overhangs the front of the marble ledge.
 for(let [r1,r2,Z,A,m] of [[r,r,.002,-.006,g],[r,r-.002,-.006,-.014,'whitegold'],[r-.002,r-.009,-.014,-.019,'latAg'],[r-.009,r-.014,-.019,-.025,g]]){
   grid(m,68,1,(u,v)=>{
     let q=mix(-1.926,1.926,u)/tau
     return [circ(q,mix(r1,r2,v),mix(Z,A,v)),[sin(q*tau),0,cos(q*tau)],q,v*.01]
   },true)
 }
 // Matching cutout in the ledge. Four tangent edges permit a true
 // opening in the polished face.
 for(let i=0;i<4;i++){
   grid('steelstone',12,2,(u,v)=>{
      let a=tau*(i+u-.5)/4,R=mix(.051,.187/max(abs(sin(a)),abs(cos(a))),v)
      return [[x+R*sin(a),ledge,z+R*cos(a)],UP,R*sin(a),R*cos(a)]
   },true)
 }
 block(mar,-.487,-.179,4.658,ledge,-1.249,z+.208)
 block(mar,.195,.487,4.658,ledge,-1.249,z+.208)
 block(mar,-.183,.199,4.658,ledge,-1.271,z-.187)
 block('steelstone',-.183,.199,4.658,ledge-.093,z-.188,z+.208)
 block('grigio',-.478,.478,ledge-.105,ledge-.099,z+.204,z+.21)
 box('sugar',.009,ledge-.053,z+.197,.376,.102,.02,'K')
 ellipsoid('sugar',.009,ledge-.018,z+.174,.137,.075,.067,20,8,-PI/2,PI/2)
}
function icon(){
 // Most of the upper part of the frame is out of view in the
 // nearest photograph. Register it to a more distant frontal view.
 group(.01,ledge,-1.07,0,()=>{
   const w=.447,y=.552
   box('darkOak',0,y/2,-.033,w+.024,y+.012,.073)
   panel('whitegold',0,y*.5,.004,.399,.512,.122)
   tint(.821,()=>panel('golIconClose',0,y*.5,.006,.355,y-.039,.054,[.007,.005,.993,.996]))
   for(let f of [-1,1]){
     for(let [m,W,H,r,d] of [[outline,.476,.564,.011,.012],[g,.448,.539,.011,.021],['deepgold',.423,.525,.004,.022],['latAg',.472,.565,.003,.026],['whitegold',.404,.511,.008,.024]]){
       box(m,f*(W-r)*.5,y*.5,d/2,r,H,d+.007,'K')
       box(m,0,y*.5+f*(H-r)*.5,d/2,W-r*1.9,r,d+.007,'K')
     }
   }
   panel('plateGlass',0,y*.5,.011,.398,.506,.119)
 })
}
function bearer(x){
 group(x,h,-.079,0,()=>{
   let top=5.71-h
   box(white,0,.528,-.005,.26,1.056,.109,'BT',.136)
   for(let s of [-1,1]){
      box(mar,.105*s,.524,.021,.044,1.052,.075,'BT',.147)
      box('calPillar',s*.088,.524,.061,.012,1.052,.008,'BT',.152)
      box('calPillar',s*.116,.526,.066,.009,1.05,.014,'BT',.152)
   }
   box(mar,0,.024,.055,.138,.046,.099)
   box('calPillar',0,.052,.056,.129,.013,.086)
   for(let f of [-1,1]){
     ellipsoid(mar,f*.039,.089,.049,.023,.048,.056,8,5)
     ellipsoid('adamPaving',f*.04,.085,.094,.01,.021,.009,8,5)
     ellipsoid('adamPaving',f*.029,top-.064,.091,.01,.024,.006,8,5)
     ellipsoid(mar,f*.042,top-.034,.09,.023,.021,.017,9,5)
   }
   profile('calApricot',0,0,.06,[[.082,.05,mar],[.096,.045,mar],[.116,.037,'latAg'],[.127,.039,'latAg'],[.133,.035],[top-.132,.033],[top-.127,.037,'latAg'],[top-.118,.04,'latAg'],[top-.111,.034,mar],[top-.084,.039,mar],[top-.033,.061,mar],[top-.02,.064]],20)
   ring(0,top-.05,.061,.049,10,()=>ellipsoid(mar,0,0,0,.009,.031,.008,6,4))
   box(mar,0,top-.014,.061,.134,.032,.126)
 })
}
function mensa(){
 // The 2010 photograph shows the frontal cloth without obstructions.
 // Use this for the lettering and gold border.
 block('calPillar',-.707,.707,5.701,table-.029,-1.403,-.024,'T')
 block('sugar',-.751,.751,table-.052,table-.009,-1.44,.001,'T')
 box('latBright',0,table-.016,-.715,1.517,.018,1.447)
 box('velvetsouth',0,table-.005,-.715,1.511,.012,1.44,'BT')
 damask()
 tint(1.44,()=>grid('golBare',74,7,(u,v)=>{
    let x=mix(-.758,.758,u),z=.005+.0026*cos(41*x+.41)*cos(1.9*v)
    let y=table-.135+v*.131+.0024*sin(19*x)*v
    return [[x,y,z],[.054*sin(41*x),0,1],mix(393,810,u)/1280,1-mix(487-2*u,454-3*u,v)/887]
 }))
 for(let y of [table-.133,table-.004])box('latBright',0,y,.008,1.52,.004,.005)
}
function damask(){
 const M='golBrocade',W=1.514,D=1.438
 // 4 by 4 repeats on the atlas. A nearly clear top protects
 // the textile below the vessels. The reflected colour changes
 // with the angle of the visit.
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    tint(.813,()=>grid(M,11,11,(u,v)=>[[W*((i+u)*.5-.5),table+.001,-D*(j+v)*.5],UP,u,v]))
 }
 quad('plateGlass',[-.713,table+.003,.001],[.713,table+.003,.001],[.713,table+.003,-1.391],[-.713,table+.003,-1.391],.187)
 for(let f of [-1,1]){
   const edge=(t,q,a=0)=>{
      let X=.758+(.026+.011*sin(13*t)+.005*cos(44*t+.551*q))*q
      let Y=table+.002+(.006*sin(34*t)-.252)*q
      return [f*(X+a),Y,-D*t]
   }
   for(let j of [0,1])tint(1.162,()=>grid(M,34,10,(u,v)=>{
     let t=(u+j)*.5,q=.911*(1-v)
     let a=minus(edge(t+.001,q),edge(t-.001,q)),b=minus(edge(t,q-.001),edge(t,q+.001))
     return [edge(t,q),unit(mul(crossP(a,b),f)),u,.03+v*.34]
   },f<0))
   grid('braid',66,4,(u,v)=>[edge(u,1-.175*v,.003),[f,0,0],u*1.43,v*.045],f<0)
   for(let q of [.83,.906,.99])coil('latBright',Array.from({length:72},(_,i)=>edge(i/71,q,.006)),.0018,5)
   for(let i=0;i<126;i++){
      let t=(i+.5)/126
      rod('latBright',edge(t,.981,.004),plus(edge(t,1,.003),[.002*f,-.019+.005*sin(132*t),.003*sin(53*t)]),.0026,4)
   }
 }
}
function chamber(){
 // Approach and knee space in front of a higher ledge.
 block('steelstone',-.512,.513,h-.003,h+.003,-.737,-.022,'B')
 for(let f of [-1,1]){
   let x=.58*f
   bearer(x)
   block('sugar',x-.106,x+.106,h-.01,5.085,-1.471,-.059,'B')
   box('steelstone',x,5.081,-.82,.211,.021,1.319)
   turned(f*.584,5.09,-.419,.942)
   turned(f*.584,5.09,-.785,.937)
   turned(f*.336,ledge,-1.057,.98)
   turned(f*.587,5.09,-1.154,.914)
 }
 // The adjoining ledges continue into a small strip of darker paving.
 block('adamGrey',-.346,.346,4.625,5.075,-1.604,-1.148,'B')
 medallion()
 icon()
 mensa()
 lamp(0,5.62,-.404,.256,.337,[.909,.897,1.])
 lamp(-.016,5.328,-.758,.129,.281,[1,.831,.628])
 for(let f of [-1,1])lamp(f*.506,5.354,-1.278,.143,.297,[1,.806,.571])
}
export function greekAltar(){
 withSeed(822757,()=>group(west,0,lateral,-PI/2,()=>{
    chamber()
    vessels()
 }))
}

const brass='golGold',silver='latAg',shade='deepgold',whiteMetal='whitegold',redLamp='wineGlass'
function cubic(path,n=6){
 let p=[]
 for(let i=0;i<path.length-3;i+=3){
   const [a,b,c,d]=path.slice(i,i+4)
   for(let j=i?1:0;j<=n;j++){
      const t=j/n,q=1-t
      p.push(a.map((v,k)=>v*q**3+3*b[k]*t*q*q+3*c[k]*t*t*q+d[k]*t**3))
   }
 }
 return p
}
// Candlesticks with a pierced foot, knop, tray and turned lips. The
// candles can be seen from behind the lamps in the lateral photographs.
function candlePost(x,z,ht){
 group(x,0,z,0,()=>{
   profile(silver,0,0,0,[[0,.066],[.01,.069],[.022,.053],[.026,.053,outline],[.028,.044],[.036,.043],[.048,.03],[.057,.026],[.061,.026],[.071,.015],[.123,.014],[.126,.02],[.14,.016,'latDark'],[.149,.019],[.157,.014],[.206,.025],[.219,.024],[.247,.016],[.256,.009],[.258,.02],[.27,.011],[.283,.012],[.286,.036],[.29,.032],[.297,.021],[.352,.022],[.374,.055],[.38,.058],[.385,.018]],14)
   for(let y of [.003,.028,.208,.266,.375])cyl(y<.028?outline:'whitegold',0,y,0,y<.005?.072:y<.05?.052:y>.3?.055:.018,.004,14)
   ring(0,.039,0,.031,8,()=>ellipsoid(silver,0,0,0,.01,.014,.012,5,4))
   cyl('sandwax',0,.38,0,.0127,ht,10)
   rod('latIron',[0,ht+.38,0],[.002,ht+.391,0],.0018,4)
 })
}
function lampstand(x,z){
 group(x,0,z,0,()=>{
   profile(shade,0,0,0,[[0,.069],[.01,.074,g],[.02,.062],[.039,.026],[.044,.021,brass],[.05,.029],[.058,.025],[.076,.015],[.092,.02],[.098,.032],[.119,.038,redLamp],[.135,.042,redLamp],[.153,.046,redLamp],[.186,.047,redLamp],[.23,.048,redLamp],[.342,.048,redLamp],[.365,.05,redLamp],[.378,.057,'lampOil'],[.382,.056]],16)
   for(let [y,r,d,m] of [[.008,.071,.007,silver],[.053,.034,.004,whiteMetal],[.094,.021,.006,brass],[.107,.034,.005,brass],[.182,.053,.006,g],[.231,.051,.004,brass],[.378,.056,.0019,'rubyglass']])cyl(m,0,y,0,r,d,16,'')
   ring(0,0,0,0,9,i=>{
      coil(g,[[0,.014,.067],[.011,.025,.052],[.008,.031,.041],[0,.049,.025],[0,.096,.023],[.003,.111,.038],[.008,.131,.046],[.007,.156,.047],[0,.181,.05],[0,.231,.05]],.0029,4)
      let a=Array.from({length:14},(_,i)=>[sin(i*tau/13)*.016,.216+.068*cos(tau*i/13),.046+.005*cos(i*tau/13)])
      coil(i%2?g:'whitegold',a,.002,4)
      for(let y of [.252,.195,.169])ellipsoid(y>.22?g:y<.19?outline:i%3?'blueGlass':'rubyglass',0,y,.052,.007,.009,.005,6,4)
      coil(whiteMetal,cubic([[0,.231,.049],[.031,.258,.05],[.011,.319,.049],[0,.27,.048]],6),.0015,4)
   })
   disk('rubyglass',0,.373,0,.05,16)
   lamp(0,.391,.021,.085,.106,[1,.273,.048])
   sphere('flame',.002,.378,.009,.008,8,6)
   ellipsoid('milkglass',0,.38,.009,.004,.011,.004,6,4)
   halo(.002,.381,.025,.127,[1,.127,.018],.282)
 })
}
function enamel(y,r,h,top,bottom){
  // Enamel ribbon unrolled from an unobstructed arc on the front.
  grid('golArms',48,3,(u,v)=>{
    let a=tau*u
    let tx=(1+sin(3*a))*.5
    return [[r*sin(a),y+h*v,r*cos(a)],[sin(a),0,cos(a)],mix(646,745,tx)/1280,1-mix(bottom,top,v)/1933]
  })
  for(let j of [y-.004,y+h])cyl(brass,0,j,0,r+.002,.004,20,'')
}
function reliquary(){
 const r=.097
 // Four tapered transparent panes sit on a square plinth. Allow a
 // small clearance all around the open arcades on the inside.
 for(let [m,y,w,d] of [['darkOak',.008,.378,.016],['calBrass',.019,.37,.006],['deepgold',.024,.365,.004],['darkOak',.033,.354,.014],[brass,.043,.339,.007],['calBrass',.05,.336,.006],[brass,.056,.334,.005]])box(m,0,y,0,w,d,w,'B')
 ring(0,0,0,0,4,()=>{
    let b=.166,t=.058
    quad('plateGlass',[-b,.058,b],[b,.058,b],[t,.921,t],[-t,.921,t],.313)
    rod('calBrass',[b,.055,b],[t,.922,t],.001,4)
    box(brass,0,.92,.058,.119,.007,.005)
 })
 profile(shade,0,0,0,[[.052,.118,brass],[.059,.134],[.064,.139],[.072,.131,g],[.073,.124],[.084,.12],[.128,.12,g],[.134,.122],[.146,.107],[.157,.108,brass],[.161,.111],[.169,.112],[.178,.108],[.187,.089,g],[.192,.094],[.202,.105,outline],[.226,.107],[.234,.112],[.241,.11],[.246,.095],[.252,.092],[.257,.018]],24)
 enamel(.085,.122,.039,1483,1524)
 enamel(.202,.11,.026,1415,1439)
 ring(0,.108,0,.122,6,()=>{
   sphere(brass,0,0,0,.015,8,6)
   ellipsoid('syrglass',0,0,.009,.01,.011,.007,6,4)
 })
 disk(brass,0,.257,0,.09,20)
 const leaves=8
 ring(0,0,0,r,leaves,()=>{
   let w=r*sin(PI/leaves)
   profile(g,0,0,0,[[.248,.018],[.265,.017],[.278,.011],[.315,.012],[.328,.009],[.333,.015,shade],[.344,.013],[.348,.008],[.455,.007],[.459,.013],[.467,.017],[.474,.014],[.48,.011],[.504,.014],[.513,.009]],9)
   for(let y of [.281,.324,.451,.476])cyl(whiteMetal,0,y,0,.012,.005,8,'')
   coil(whiteMetal,Array.from({length:20},(_,i)=>[sin(tau*4*i/19)*.008,.349+.102*i/19,cos(4*tau*i/19)*.008]),.0019,4)
   ellipsoid(brass,0,.492,.008,.012,.021,.013,7,4)
   ellipsoid(redLamp,0,.486,.018,.006,.009,.005,6,4)
   group(w*cos(PI/leaves),.454,-w*sin(PI/leaves),PI/leaves,()=>{
     const arch=Array.from({length:13},(_,i)=>[w*cos(PI*i/12),w*sin(PI*i/12),0])
     coil(brass,arch,.0056,5)
     coil(g,arch.map(([x,y,z])=>[x*.97,y*.77,z+.001]),.0024,4)
     coil('whitegold',[[0,.034,.006],[.011,.012,.011],[0,-.003,.006],[-.011,.012,.011],[0,.034,.006]],.0021,4)
   })
 })
 // Small central column and inner chest.
 profile(g,0,0,0,[[.254,.055],[.265,.058],[.281,.046],[.312,.044],[.32,.049],[.329,.045],[.331,.031],[.357,.024],[.359,.015]],14)
 enamel(.274,.047,.038,1344,1382)
 cruciform('whitegold',0,.349,.017,.04,.024,.0035,true)
 sphere(brass,0,.344,.018,.009,8,4)
 // Gadrooned dome with eight ribs, a drum, second cupola and the crosses.
 profile(g,0,0,0,[[.493,.095],[.512,.099],[.542,.084],[.556,.072],[.569,.055],[.572,.066],[.585,.063],[.614,.062],[.623,.068,shade],[.63,.062],[.635,.052],[.649,.06],[.667,.043],[.68,.022],[.693,.015],[.726,.016],[.738,.023],[.749,.017],[.756,.024],[.767,.024],[.78,.017],[.786,.009],[.791,.01],[.799,.005]],20)
 enamel(.584,.065,.028,1084,1110)
 ring(0,0,0,0,8,i=>{
   coil(i%2?brass:shade,[[0,.494,.101],[0,.517,.101],[0,.548,.087],[0,.57,.063],[0,.581,.058]],.0041,5)
   ellipsoid('whitegold',0,.601,.067,.004,.011,.004,5,4)
   ellipsoid(brass,0,.711,.015,.004,.021,.005,5,4)
 })
 for(let [y,r] of [[.567,.069],[.624,.067],[.654,.06],[.779,.02]])cyl(brass,0,y,0,r,.004,16,'')
 cruciform(brass,0,.796,0,.054,.042,.0055,true)
 box('calBrass',0,.929,0,.117,.015,.117)
 profile(g,0,0,0,[[.931,.059],[.939,.048],[.942,.039],[.948,.03],[.961,.021],[.979,.017],[.998,.02],[1.015,.033],[1.028,.028],[1.032,.016],[1.039,.006]],16)
 cruciform(brass,0,1.032,0,.073,.042,.005,true)
 for(let f of [-1,1])sphere(g,f*.021,1.078,0,.0052,7,4)
}
function vessels(){
 group(.009,table+.002,-.934,0,()=>{
    reliquary()
    for(let s of [-1,1]){
       lampstand(.351*s,.016-s*.008)
       candlePost(.638*s,-.084+.017*s,s===1?.445:.46)
    }
 })
}

