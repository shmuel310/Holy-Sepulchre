import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {candelabrum,candleTray,iconFrame,votive,marbleFloor} from './fixtures.mjs'
import {projectArt,leafScroll,patera,seasonedFrame,vigil,altarCandle,posy} from './ornament.mjs'

// West chapel. Local +Z is west, with the screen at 2.83. The high foot of
// each side return follows the curve in Fig 7 of Tentoma et al. (2021).
// Heights and furnishings are inferred from photographs. The fabrics, lamps
// and set of portable icons can change even between two adjacent services.
const gate=2.839, spring=2.906, ceiling=3.805
const turns=[[.001,.773],[.247,.773],[.41,.671],[.486,.589],[.612,.536],[.791,.522],[.918,.545],[1.039,.593],[1.219,.749],[1.287,.79],[1.394,.824],[1.741,.832],[2.231,.849],[2.383,.892],[2.567,.945],[2.741,.961]]
function plinth(f){
 // Curved sides with a narrow step between the torus and the lower scotia
 let stations=[[.014,.151],[.115,.138],[.147,.059],[.166,.045],[.194,.138],[.238,.157],[.286,.116],[.294,.069],[.328,.083],[.353,.093],[.414,.094],[.451,.076],[.461,.046],[.557,.012],[.609,.052],[.717,.056],[1.148,.054]]
 for(let i=1;i<stations.length;i++){
   const [b,u]=stations[i-1],[a,v]=stations[i]
   grid(i===1||i===2?'cipollino':i===9||i===13?'peach':i===16?'honey':'column',turns.length-1,max(1,ceil((a-b)/.177)),(s,t,k)=>{
     const [z,x]=turns[k],[w,r]=turns[max(0,k-1)],[h,q]=turns[min(k+1,turns.length-1)]
     return [[f*(x+mix(u,v,t)),mix(b,a,t),z],unit([f,(u-v)/(a-b),(r-q)/(h-w)]),-f*z,mix(b,a,t)]
   },f>0)
 }
 box('honey',f*.677,.578,1.937,.186,1.121,1.738,'B')
 box('honey',f*.572,.543,.469,.154,1.086,.951,'B')
 // Squared end piers and the high oval cheek seen just behind the screen.
 for(let [m,y,h,w] of [['honey',0,.121,.458],['peach',.121,.052,.371],['honey',.173,.089,.449],['peach',.262,.077,.382],['honey',.339,.06,.432],['peach',.399,.078,.41],['honey',.477,.089,.343],['peach',.566,.083,.311],['honey',.649,.12,.282],['peach',.716,.071,.337],['honey',1.373,.301,.292],['peach',1.528,.092,.34]]){
   box(m,f*(y<.621?1.012:.94),y+h/2,2.527,w,h,w*1.187)
 }
 ellipsoid('peach',f*.934,1.081,2.47,.189,.417,.224,14,12)
 cyl('honey',f*.981,1.577,2.483,.111,1.365,18)
}
function drapery(f){
 const [tl,tr,br,bl]=[[236,802],[746,759],[783,1319],[182,1247]]
 group(f*1.126,0,1.444,f*PI/2,()=>{
   const drape=(s,t)=>{
     let H=sin(PI*s),k=sin(24*PI*s+.313*t)+.402*sin(42*PI*s-.707*t)+1.22*sin(s*PI*7+.2*t)
     return [(s-.5)*mix(2.606,2.469,t),.718-.036*H+.011*k+t*(2.126+.027*H),.037+.014*k+.062*H*(1-t)+.04*pow((2*s-1),4)*(1-t)]
   }
   tint(1.199,()=>grid('copcloth',116,19,(s,t)=>{
    let a=minus(drape(s+.002,t),drape(s-.002,t))
    const coord=i=>mix(mix(bl[i],br[i],s),mix(tl[i],tr[i],s),t)
    return [drape(s,t),unit([-a[2],0,a[0]]),coord(0)/1280,1-coord(1)/1706.667]
   }))
   // Lower galon, strands and terminal folds
   for(let y of [0,1]){
    grid('gilt',92,1,(s,t)=>{
     let p=drape(s,y)
     return [[p[0],p[1]-.011+.028*t,p[2]+.004],[0,0,1],s*2.6,t*.037]
    })
   }
   for(let k=0;k<=148;k++){
    let p=drape(k/148,0)
    rod(k%2?'gold':'bronzeplate',p,plus(p,[rand(-.007,.008),rand(-.087,-.062),.003]),.0049,4,.0063)
   }
   for(let s of [0,1]){
    let P=[]
    for(let j=0;j<13;j++)P.push(drape(s,j/12))
    coil('gilt',P,.0097)
   }
   for(let i=-7;i<=7;i++){
     let x=.173*i
     cyl('antique',x,2.804,.037,.011,.119,7)
     sphere('gilt',x,2.859,.052,.02,7,4)
   }
   box('forged',0,2.887,.019,2.797,.053,.061)
   rod('gilt',[-1.361,2.909,.053],[1.421,2.909,.053],.016,8)
   // Embroidered inner hangings
   box('velvet',0,1.957,-.096,2.622,1.942,.053)
   for(let i=-7;i<=7;i++)cyl('velvet',i*.17,.997,-.125,.044,1.881,8)
 })
}
function canopy(){
 box('nero',0,.014,1.621,1.545,.046,2.451,'B')
 box('wine',0,.028,2.843,1.424,.047,.157)
 box('velvet',0,.039,1.88,1.109,.006,1.57,'B')
 box('bronzeplate',0,.037,2.746,1.648,.013,.031)
 for(let f of [-1,1]){
   box('gilt',f*.507,.043,1.897,.011,.002,1.534)
   plinth(f);drapery(f)
 }
 let R=1.196,H=ceiling-spring
 grid('bronzeplate',62,22,(s,t)=>{
   let a=s*PI
   return [[R*cos(a),spring+H*sin(a),mix(-.074,gate,t)],unit([cos(a)*H,sin(a)*R,0]),PI*s*R,t*gate]
 })
 grain(.271,()=>barrel('honey',0,spring,1.38,R-.046,gate+.051,42,H-.049))
 for(let z of [.21,.983,1.732,2.467,gate]){
   let pt=(i,r=0)=>[(R+r)*cos(PI*i),spring+(H+r)*sin(PI*i),z]
   coil('polished',Array.from({length:39},(_,i)=>pt(i/38)),.009,5)
   coil('cedar',Array.from({length:39},(_,i)=>pt(i/38,-.067)),.031,6)
 }
 // Rolled brass front of the vault, bolts, fleurons, crest
 for(let [m,r,d,z] of [['bronze',-.139,.057,-.02],['brass',-.082,.062,-.026],['gilt',-.027,.026,.015],['antique',0,.017,0]]){
   grid(m,49,2,(s,t)=>{
     let a=(1-s)*PI
     return [[(R+r+t*d)*cos(a),spring+(H+r+t*d)*sin(a),gate+z+.007*t],[0,0,1],s*3.411,d*t]
   })
   coil(m,Array.from({length:50},(_,i)=>[(R+r)*cos(PI*i/49),spring+(H+r)*sin(PI*i/49),gate+z+.006]),.011,6)
 }
 for(let i=1;i<12;i++){
   let a=PI*i/12,p=[R*cos(a),spring+H*sin(a),gate-.042]
   rod('antique',p,plus(p,[.03*cos(a),.04*sin(a),0]),.022)
   ellipsoid('polished',...plus(p,[.035*cos(a),.05*sin(a),-.003]),.047,.034,.05,8,5)
 }
 // Red wood and lobed tips of the cross rising above the wrought arch.
 group(0,ceiling-.012,gate-.059,0,()=>{
    const m='pomegranate'
    profile(m,0,0,0,[[0,.041],[.048,.033],[.068,.046],[.088,.036],[.116,.024],[.148,.032]],14)
    box(m,0,.333,0,.048,.451,.042)
    box(m,0,.409,0,.382,.042,.045)
    for(let j=0;j<3;j++){
      const a=(j-1)*PI*.5,h=j===1?.151:.193
      for(let i=-1;i<=1;i++){
        let l=i?h-.03:h+.006,v=i*.0276
        rod(m,[sin(a)*l+cos(a)*v,.409+cos(a)*l-sin(a)*v,-.023],[sin(a)*l+cos(a)*v,.409+cos(a)*l-sin(a)*v,.023],.026,12,.023,true)
      }
      profile(m,sin(a)*h, .423+cos(a)*h,0,[[0,.016],[.029,.014],[.044,.039],[.058,.045],[.074,.032],[.079,.012]],14)
    }
    for(let i of [-1,1])sphere(m,i*.029,.191,0,.023,8,6)
    for(let i=1;i<=8;i++){
      const a=i*PI/10
      profile(m,1.201*cos(a),spring-ceiling+.902*sin(a),-.006,[[0,.016],[.016,.024],[.036,.038],[.05,.043],[.071,.023]],10)
    }
 })
 for(let f of [-1,1]){
  rod('forged',[f*.956,spring,gate],[f*1.237,spring,gate-.111],.019)
  box('velvet',f*1.107,2.095,gate-.188,.109,1.598,.093)
 }
}

// Flat bar, including the narrow polished edges of the stock. The rounded
// spiral tips are independent of the flat rails so they can cross in depth.
function ribbon(path,z,r=.009,m='forged',edge=false){
 const n=path.length-1
 function tangent(i){
   let a=path[max(i-1,0)],b=path[min(i+1,n)]
   let u=b[0]-a[0],v=b[1]-a[1],h=max(.00001,hypot(u,v))
   return [-v/h,u/h]
 }
 grid(m,n,2,(s,t,i)=>{
   let [a,b]=tangent(i),w=2*t-1
   return [[path[i][0]+w*r*a,path[i][1]+w*r*b,z-r*.573*w*w],unit([a*w,b*w,1]),s*.35,r*w]
 })
 if(edge)for(let f of [-1,1])grid(m,n,1,(s,t,i)=>{
   let [a,b]=tangent(i)
   return [[path[i][0]+f*r*a,path[i][1]+f*r*b,z-r*(2-.1*t)+1.34*t*r],[f*a,f*b,0],s*.35,r*t]
 },f===1)
}
function spline(pts,n=9){
 let out=[pts[0]]
 for(let k=0;k<pts.length-1;k+=3){
  for(let j=1;j<=n;j++){
   let s=j/n,t=1-s
   out.push([0,1].map(i=>t*t*t*pts[k][i]+3*t*t*s*pts[k+1][i]+3*s*s*t*pts[k+2][i]+s*s*s*pts[k+3][i]))
  }
 }
 return out
}
function whirl(path,z,r=.008,m='forged',edge=false){
 let v=spline(path,7)
 ribbon(v,z,r,m,edge)
 let p=v[v.length-1]
 ellipsoid(m,p[0],p[1],z,r*1.56,r*1.59,r*1.18,7,4)
}
function rosette(x,y,z,r,m='bronzeplate'){
 for(let k=0;k<7;k++){
   let a=tau*k/7
   ellipsoid(m,x+.717*r*cos(a),y+.717*r*sin(a),z,.325*r,.314*r,.246*r,6,3)
 }
 sphere(m,x,y,z+.006,r*.431,6,4)
}
function sixfoil(x,y,z,w,h){
 for(let f of [-1,1]){
   let path=(pts,a=0)=>pts.map(([u,v])=>[x+f*w*u,y+h*(a?1-v:v)])
   for(let g of [0,1]){
     let b=path([[0,.014],[.042,.194],[.541,.231],[.443,.393],[.337,.559],[.047,.409],[.226,.362]],g)
     whirl(b,z,.0109,'forged',true)
     let c=path([[.076,.175],[.091,.084],[.393,.024],[.356,.159],[.339,.233],[.178,.192],[.291,.123]],g)
     whirl(c,z-.011,.0089)
   }
   ribbon(spline(path([[.457,.025],[.389,.248],[.027,.28],[0,.477],[-.027,.677],[.427,.753],[.461,.984]])),z+.003,.0098)
 }
 ellipsoid('antique',x,y+h*.5,z+.007,.025,.024,.019,8,5)
}
function floridCross(x,y,z){
 cruciform('gilt',x,y-.18,z,.32,.231,.021,true)
 for(let f of [-1,1]){
   // Petal-shaped terminals, with granulated centre
   for(let j of [-1,1])ribbon(spline([[x+j*.009,y+.138*f],[x+j*.083,y+.264*f],[x+j*.057,y+.086*f],[x+j*.018,y+.116*f]]),z+.003,.0073,'gold')
   rosette(x+f*.111,y+.026,z,.0226)
 }
 rosette(x,y+.026,z+.022,.036,'gold')
}
function fan(){
 let X=1.082,Y=.778
 // Two concentric half-ellipses. Spandrels are divided by diagonal pairs
 // of tapered leaves and small curlicues, as seen in the 2014 view.
 const at=(a,r)=>[X*r*cos(a),spring+Y*r*sin(a)]
 for(let r of [1,.941,.621]){
   ribbon(Array.from({length:63},(_,i)=>at(PI*i/62,r)),gate+.038,.013,'forged',true)
 }
 for(let i=0;i<20;i++){
  const step=PI/20,A=(i+.5)*step
  const map=(f,curve)=>curve.map(([u,v])=>at(A+f*step*u,v))
  ribbon([at(A-step*.5,.621),at(A-step*.5,.947)],gate+.029,.0082,'forged',true)
  if(i===9||i===10)continue
  for(let f of [-1,1]){
    whirl(map(f,[[0,.626],[.081,.713],[.556,.728],[.481,.867],[.393,.991],[-.136,.888],[.222,.829]]),gate+.046,.0067)
    whirl(map(f,[[0,.793],[.029,.716],[.306,.642],[.38,.702],[.487,.763],[.153,.803],[.263,.735]]),gate+.03,.0055)
    ribbon(spline(map(f,[[0,.63],[.383,.787],[.115,.807],[0,.921]])),gate+.044,.0056)
  }
  sphere(i%2?'antique':'iron',...at(A,.622),gate+.049,.018,6,4)
 }
 for(let f of [-1,1]){
   let p=(pts)=>pts.map(([x,y])=>[f*x,spring+y])
   ribbon(spline(p([[.274,.013],[.438,.154],[.449,.373],[.732,.311],[.876,.262],[.842,.031],[1.084,.008]])),gate+.027,.009,'forged',true)
   whirl(p([[.157,0],[.289,.079],[.243,.519],[.485,.352],[.624,.266],[.364,.114],[.405,.265]]),gate+.03,.011)
   whirl(p([[.234,.441],[.496,.389],[.403,.067],[.537,.024],[.724,-.02],[.669,.241],[.566,.149]]),gate+.053)
   whirl(p([[.319,.133],[.571,.345],[.694,.264],[.711,.119],[.741,-.047],[.878,.082],[.772,.131]]),gate+.044)
   ribbon(spline(p([[.075,.045],[.176,.246],[.141,.375],[.251,.455]])),gate+.029,.016,'antique',true)
   for(let j=0;j<4;j++)leafScroll(j%2?'forged':'antique',f*(.267+.151*j),spring+.011,gate+.053,.143-.017*j,.036,.356*f,.39)
 }
}
function screen(){
 let z=gate+.045
 for(let y of [1.945,2.897]){
   box('forged',0,y,gate,2.164,.034,.076)
   rod('iron',[-1.085,y+.014,z],[1.085,y+.014,z],.0095,6)
 }
 for(let f of [-1,1]){
   for(let x of [.468,.917,1.071]){
    box('forged',x*f,1.465,gate,x>.94?.025:.039,2.895,.055)
    for(let y of [.093,.64,1.294,1.937,2.473,2.849])box('iron',x*f,y,gate,.054,.048,.073)
   }
   box('forged',f*.683,.066,gate,.452,.039,.054)
   box('forged',f*.683,1.96,gate,.452,.044,.053)
   for(let k=0;k<3;k++)sixfoil(f*.697,.085+k*.613,z,.466,.618)
   for(let k=0;k<5;k++)sixfoil(f*.994,.052+k*.563,z-.016,.181,.563)
   // Small icons below the transom
   let pic=f<0?[[130,1014],[254,1021],[244,1188],[119,1187]]:[[951,1027],[1068,1026],[1078,1206],[956,1200]]
   box('walnut',f*.697,1.577,z+.038,.292,.354,.033)
   projectArt('coplight',f*.697,1.577,z+.059,.259,.326,pic,1.478)
   seasonedFrame(f*.697,1.577,z+.057,.255,.321,'antique',.021)
   sixfoil(f*.511,1.966,z,.431,.924)
   sixfoil(f*.824,1.966,z,.403,.931)
   for(let j=0;j<4;j++){
     let x=f*(.335+j*.218)
     whirl([[x,2.741],[x,2.91],[x+f*.247,2.916],[x+f*.197,2.759],[x+f*.152,2.67],[x+f*.037,2.776],[x+f*.135,2.785]],z+.002)
   }
   for(let x of [.317,.631,.948]){
     box('forged',f*x,2.407,gate,.021,.928,.025)
     rosette(f*x,2.373,z+.012,.044)
     rosette(f*x,2.758,z+.011,.029,'antique')
   }
   floridCross(f*.469,2.266,z+.026)
   // Brass drip plates and turned arms with taper candles
   for(let j=0;j<3;j++){
     let x=f*[.376,.731,.942][j],u=z+.101
     ribbon(spline([[x,1.951],[x,2.064],[x-f*.089,1.935],[x,2.057]]),z+.061,.0086,'gilt')
     rod('antique',[x,1.966,gate+.013],[x,1.993,u],.011)
     altarCandle(x,1.976,u,.459+rand(-.052,.038),.0141,2)
   }
   lamp(f*.718,2.447,z+.183,.113,.307,[1,.572,.236],.277)
   lamp(f*.829,2.486,z-.262,.067,.237,[1,.59,.301])
 }
 fan()
 // Central icons, from the 2019 configuration. A small leaf of the textile
 // below, chased fastenings and the overhanging edge of the wooden case.
 box('velvet',0,2.438,z+.003,.626,.912,.044)
 box('bronzeplate',0,2.026,z+.047,.611,.096,.031)
 box('walnut',0,2.467,z+.053,.601,.829,.028)
 projectArt('copgate',0,2.467,z+.074,.554,.801,[[306,1293],[529,1268],[492,1735],[221,1723]],1.417)
 seasonedFrame(0,2.467,z+.075,.548,.797,'bronze',.027)
 box('forged',0,3.206,z+.017,.514,.623,.032)
 projectArt('copgate',0,3.205,z+.04,.471,.596,[[380,1021],[520,994],[492,1258],[337,1279]],1.451)
 seasonedFrame(0,3.205,z+.041,.467,.591,'gilt',.018)
 for(let f of [-1,1]){
  for(let y of [2.231,2.637])box('brass',f*.308,y,z+.06,.039,.054,.042)
  box('gold',f*.231,2.008,z+.074,.044,.071,.043)
 }
 lamp(-.137,2.851,gate+.795,.317,.642,[1,.876,.741])
}
function lectern(){
 // Folded strips of linen across the mensa
 box('velvet',0,.568,1.062,1.111,1.043,.796,'BF')
 let drape=(s,t)=>[(s-.5)*(1.129-.042*t),.056+1.018*t+.009*sin(27*s)*(1-t),1.485+.013*sin(PI*12*s+t*.466)+.027*(1-t)]
 tint(1.332,()=>grid('coplight',59,13,(s,t)=>{
   let X=mix(mix(393,784,s),mix(426,797,s),t)
   let Y=mix(mix(1653,1687,s),mix(1319,1343,s),t)
   return [drape(s,t),unit([-.337*cos(PI*12*s+t*.466),.03,1]),X/1280,1-Y/1736]
 }))
 for(let k of [0,1]){
  let pts=[]
  for(let i=0;i<=57;i++)pts.push(drape(i/57,k))
  coil('brass',pts,.0071,5)
 }
 box('linen',0,1.091,1.081,1.182,.053,.949)
 box('velvet',0,1.088,1.562,1.122,.053,.016)
 for(let j=-1;j<=1;j++){
  let x=j*.369
  tri('linen',[x-.183,1.112,1.576],[x,.939,1.579],[x+.183,1.112,1.576])
  for(let f of [-1,1]){
   rod('polished',[x,.937,1.585],[x+f*.184,1.114,1.585],.0063)
   for(let i=0;i<11;i++){
    let u=i/10
    sphere('gilt',x+f*.184*u,.931+u*.18,1.584,.011,6,3)
   }
  }
  rosette(x,1.064,1.589,.035,'polished')
 }
 // Tabernacle with the little domed lid and oil cup
 box('cedar',0,1.254,.873,.28,.311,.231)
 for(let y of [1.162,1.394]){
   box('gilt',0,y,.874,.314,.032,.266)
   for(let i=-4;i<=4;i++)sphere('gold',.032*i,y,1.011,.013,6,4)
 }
 ellipsoid('bronzeplate',0,1.407,.879,.157,.063,.121,14,6,0,PI/2)
 archBand('gilt',0,1.279,1.007,.089,.026,.022,0,14)
 for(let f of [-1,1]){
  cyl('gold',f*.091,1.168,1.008,.013,.121,7)
  box('antique',f*.127,1.257,1.005,.025,.246,.024)
 }
 cruciform('gilt',0,1.199,1.009,.127,.077,.012,true)
 profile('gold',0,1.444,.876,[[0,.063],[.028,.047],[.046,.013],[.066,.027],[.097,.013],[.113,.036],[.142,.041],[.147,.054]],14)
 tube('lapis',0,1.579,.876,.041,.066,.096,14)
 for(let h of [1.616,1.674])cyl('brass',0,h,.876,.064,.008,14)
 sphere('flame',0,1.688,.876,.018,8,4)
 halo(0,1.688,.896,.162,[1,.715,.425],.524)
 // Open lectionary. The front edges fan out slightly.
 group(-.309,1.119,1.295,.103,()=>{
   box('velvet',0,.008,0,.309,.018,.236)
   box('wine',0,.026,-.046,.321,.032,.139)
   for(let f of [-1,1]){
    function page(t,h){return [(.147+.018*h)*f*t,.019+h*.037+.024*sin(t*2.918),.107-.216*h]}
    for(let i=0;i<6;i++){
     grid(i===0?'wine':i%2===1?'linen':'peach',7,3,(s,t)=>{
      let p=page(s,t)
      return [plus(p,[0,.009*i,0]),unit([-f*.293*cos(s*2.918),1,.15]),s*.148,.217*t]
     },f<0)
    }
    for(let i=0;i<14;i++){
     let t=.112+.056*i
     let p=Array.from({length:6},(_,j)=>plus(page(.119+j*.147,t),[0,.046,.001]))
     ribbonBook(p,i%7===0?'wine':'smoke')
    }
   }
   let pts=[[0,.064,-.07],[0,.059,.074],[.063,.047,.14],[.091,.021,.221]]
   coil('ruby',pts,.0046,5)
 })
 function ribbonBook(points,m){
   grid(m,points.length-1,1,(s,t,i)=>[plus(points[i],[0,0,.0017*t]),UP,.14*s,t*.01])
 }
}
function interior(){
 // East wall of the shrine and its two decorated returns
 box('walnut',0,1.96,.29,1.492,3.51,.108,'KF')
 projectArt('copicon',0,2.031,.35,1.248,1.096,[396,177,900,525],1.272)
 seasonedFrame(0,2.031,.351,1.239,1.09,'antique',.062)
 projectArt('copicon',0,2.958,.344,1.285,.631,[348,66,916,154],1.074)
 box('velvet',0,1.178,.584,1.281,.457,.531)
 box('gold',0,1.418,.603,1.27,.023,.53)
 for(let f of [-1,1]){
  box('walnut',f*.842,1.896,1.453,.195,1.834,2.067)
  group(f*.679,0,1.178,-f*PI/2,()=>{
    projectArt('copicon',0,2.178,.008,1.423,1.75,
     f<0?[[11,64],[252,85],[253,757],[5,747]]:[[959,58],[1276,61],[1276,752],[968,762]],1.275,.093)
    box('brass',0,1.314,.054,1.583,.034,.09)
    box('wine',.725,2.164,-.042,.294,1.735,.117)
    for(let f of [-1,1])rod('gold',[.719*f,1.317,.061],[.719*f,3.063,.061],.0094,6)
    rod('antique',[-.826,3.04,.011],[.825,3.04,.011],.031,9)
    box('lapis',0,.862,.034,1.732,.777,.065)
    for(let i=-7;i<=7;i++){
     let x=.106*i
     for(let j=0;j<3;j++)cruciform('bronzeplate',x,1.123-.128*j,.068,.099,.079,.011,true)
    }
    for(let u of [.875,1.078,1.257])box('gilt',0,u,.073,1.676,.017,.019)
  })
  for(let z of [.395,1.977])cyl('walnut',f*.679,.877,z,.048,2.283,9)
  posy(f*.463,1.437,.667,.671,.057,16,'chased')
  altarCandle(f*.343,1.433,.643,.577,.017,1)
  altarCandle(f*.478,1.126,1.006,.523,.016,1)
 }
 lectern()
 // Central and lateral rows of suspended silver oil lamps.
 for(let j=-1;j<=1;j++){
   let x=j*.578,y=3.523-.121*abs(j)
   rod('antique',[x,y,.157],[x,y,2.576],.021,6)
   for(let i=0;i<5;i++){
      let v=2.412+i*.099+abs(j)*.082,z=.359+i*.427
      vigil(x,v,z,y-v,.076+(i%2)*.013,j===0?'gilt':'chased',i%2===0?'rubyglass':'amber',i===1||i===3)
      halo(x,v+.077,z,.184,[1,.324,.059],.386)
   }
 }
 // The candle plate on the visitor's right
 group(.503,.05,2.041,0,()=>{
    profile('polished',0,0,0,[[0,.182],[.044,.178],[.102,.123],[.131,.081],[.226,.04],[.562,.036],[.656,.059],[.723,.071],[.749,.048],[.855,.129],[.901,.157],[.956,.179],[.984,.175]],15)
    disk('bronze',0,.969,0,.175,16)
    for(let i=0;i<17;i++){
     let u=i*2.41,r=.13*sqrt(i/17),x=r*sin(u),z=r*cos(u)
     let h=rand(.067,.199)
     rod('linen',[x,.967,z],[x,.978+h,z+.014],.01,7)
     ellipsoid('flame',x,.995+h,z+.014,.012,.022,.009,6,4)
     if(i%3===1)halo(x,1+h,z+.014,.188,[1,.61,.15],.4)
    }
    lamp(0,1.169,0,.217,.224,[1,.594,.176],.352)
 })
 lamp(-.176,1.811,1.245,.674,.416,[1,.698,.382])
 lamp(.18,2.741,1.162,.358,.44,[1,.64,.252])
 lamp(.043,3.234,2.196,.596,.416,[1,.638,.243])
 for(let f of [-1,1])lamp(f*1.727,1.896,2.387,.579,1.168,[1,.829,.65])
}
export function coptic(){
 group(-4.04,0,.035,-PI/2,()=>{
  grain(.237,()=>{canopy();interior()})
  screen()
 })
}
