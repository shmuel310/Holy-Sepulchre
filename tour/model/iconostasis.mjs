import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {pierLine} from './choirFrame.mjs'
import {projectArt,patera,leafScroll,vigil,seasonedFrame} from './ornament.mjs'
// Sanctuary partition in two planes. All dimensions refer to the control
// frame in eastreg. The face of the coloured spandrels is at z=-1.25 m.
// Source quadrilaterals use the common 1280 px analysis image width.
const icons=[
 ['eikonaN',-3.122,[[314,214],[545,211],[546,681],[314,676]]],
 ['eikonaN',-1.631,[[694,225],[926,222],[924,673],[693,674]]],
 ['eikonaS',1.639,[[304,261],[536,265],[536,717],[303,715]]],
 ['eikonaS',3.104,[[693,268],[924,267],[924,723],[692,724]]]
]
function goldPanel(tex,x,corners){
 group(x,0,0,0,()=>{
   // Narrow fillets leave the four surfaces set slightly into the stone.
   let W=1.025,H=1.91,Y=2.895
   box('green',0,Y,-1.348,W+.105,H+.095,.103)
   box('bronzeshade',0,Y,-1.291,W+.053,H+.066,.035)
   box('gilt',0,Y,-1.273,W+.031,H+.022,.022)
   projectArt(tex,0,Y,-1.253,W,H,corners,1.184,.025)
   for(let s of [-1,1]){
     box('crema',s*.584,2.878,-1.285,.083,2.123,.157)
     rod('brass',[s*.521,1.907,-1.239],[s*.521,3.865,-1.239],.016,8)
     rod('pearl',[s*.533,1.914,-1.245],[s*.533,3.879,-1.245],.009,6)
     rod('gilt',[-.526,Y+.966*s,-1.24],[.526,Y+.966*s,-1.24],.016,6)
     box('honey',0,Y+1.016*s,-1.268,1.169,.071,.128)
   }
   // Inlaid cross, raised centre and a guilloche in the base.
   box('peach',0,1.254,-1.328,1.515,1.175,.171)
   box('charcoal',0,1.26,-1.239,.795,.785,.034)
   box('honey',0,1.26,-1.214,.762,.755,.033)
   projectArt('templon',0,1.26,-1.192,.724,.713,[404,620,470,693],1.083)
   rod('green',[0,1.26,-1.193],[0,1.26,-1.174],.116,24,.109,true)
   cruciform('gilt',0,1.165,-1.163,.199,.183,.018,true)
   for(let side of [-1,1]){
    box('porphyry',side*.618,1.269,-1.209,.207,.781,.092)
    box('green',side*.618,1.269,-1.161,.189,.751,.016)
    box('porphyry',side*.618,1.269,-1.15,.153,.719,.019)
   }
   // Suspended oil lamps. Their sight lines overlap the lamps in the
   // photographs from near the centre of the choir.
   let a=abs(x)<2?.12:.113
   vigil(0,3.198,-.813,2.262,a,'chased','amber',true)
   ellipsoid('flame',0,3.31,-.813,.017,.038,.017,6,4)
   halo(0,3.31,-.792,.428,[1,.553,.123],.25)
   sphere('chased',0,4.222,-.813,.039,9,6)
   rod('iron',[0,5.459,-1.112],[0,5.458,-.728],.009)
   lamp(-.075,3.398,-.54,.744,.38,[1,.719,.384])
 })
}
function arches(){
  let y=.631,h=3.52
  // End returns of the screen tie the rear partition to the front arcade.
  for(let f of [-1,1]){
    let x=f*5.367
    group(x,0,0,-f*PI/2,()=>{
      box('peach',f*(-.639),2.664,0,1.471,4.033,.261)
      box('porphyry',f*(-.672),3.057,.151,1.003,2.165,.072)
      box('honey',f*(-.669),3.064,.194,.913,2.058,.043)
      box('green',f*(-.675),3.061,.219,.89,2.026,.033)
      box('porphyry',f*(-.676),3.067,.243,.84,1.971,.021)
      projectArt('templon',f*(-.675),1.264,.144,.792,.768,[403,618,471,699],1.08)
      for(let k of [1.778,4.218])box('green',f*(-.61),k,.154,1.319,.084,.111)
      box('crema',f*(-.634),4.248,0,1.453,.108,.359)
    })
    box('peach',f*5.581,2.182,-1.507,.59,3.979,.636)
    box('honey',f*5.555,5.194,-.681,.597,4.179,1.422)
  }
  // Open side passages, central door and a polished red marble wall.
  for(let f of [-1,1]){
    archWall('porphyry',f*4.565,y,-1.562,1.494,h,.402,.395,2.074,.01,22)
    archBand('breccia',f*4.565,2.705,-1.328,.392,.102,.12,0,22)
    archBand('honey',f*4.565,2.705,-1.299,.396,.06,.181,0,22)
    box('porphyry',2.386*f,y+h/2,-1.561,2.866,h,.362)
    for(let s of [-1,1]){
      let p=f*4.565+s*.424
      box('honey',p,1.786,-1.319,.067,2.273,.104)
      box('green',p,2.68,-1.285,.146,.084,.141)
    }
  }
  archWall('porphyry',0,y,-1.559,1.913,h,.437,.691,2.084,.041,28)
  archBand('breccia',0,2.715,-1.335,.688,.161,.138,.031,30)
  archBand('honey',0,2.715,-1.271,.688,.103,.122,0,30)
  mould('ivory',0,2.715,-1.209,.742,0,.019,26)
  // Flutes along the inner profile of the arch.
  for(let j=0;j<15;j++){
    let start=j*PI/15
    const p=(k,t)=>[(.695-t)*cos(k),2.715+(.695-t)*sin(k),-1.21]
    let a=p(start,0),b=p(start+PI/15,0),c=p(start+PI/30,.044)
    tri('honey',a,b,c)
    rod('crema',a,c,.008,4);rod('crema',b,c,.008,4)
  }
  // The burgundy textile hangs behind the intrados. Avoid baking
  // front ornament or the tips of the stone voussoirs into the folds.
  box('ruby',0,2.063,-1.894,1.637,2.875,.047)
  let z=-1.823
  tint(1.2,()=>grid('velvet',38,22,(s,t)=>{
   let a=tau*s*7.02
   let tmax=1-.158*pow(abs(2*s-1),2.022)
   const u=mix(365,866,s)
   let y=t*tmax
   return [[(s-.5)*1.452,.719+2.613*y,z+.019*cos(a)],unit([.496*sin(a),0,1]),(u+.553*y)/1280,1-mix(1687,746,y)/1920]
  }))
  box('gilt',0,.716,-1.81,1.427,.059,.058)
  block('walnut',-.718,.718,.671,.697,-1.837,-1.493,'B')
  // Inscription band immediately above the four images.
  for(let [h,d,t,m] of [[3.926,.068,.53,'honey'],[3.967,.027,.55,'green'],[4.046,.158,.608,'peach'],[4.13,.026,.625,'charcoal'],[4.176,.089,.654,'honey']]){
    box(m,0,h,-1.506,10.462,d,t)
  }
  const slots=[[87,172],[218,336],[377,491],[536,695],[745,856],[905,1004],[1053,1143]]
  const positions=[0,...pierLine]
  for(let i=-3;i<=3;i++){
    let x=i?Math.sign(i)*mix(positions[abs(i)],positions[abs(i)+1],.5):0
    let [a,b]=slots[i+3]
    projectArt('templon',x,4.046,-1.195,i===0?1.526:i===3||i===-3?1.026:1.107,.121,[a,352,b,364],1.119)
  }
  // Interlaced purple and gold borders behind the forward colonnade.
  for(let f of [-1,1]){
    for(let [i,x] of [ .875,2.337,3.839,5.214 ].entries()){
      x*=f
      box('breccia',x,2.757,-1.299,.352,4.23,.251)
      box('nero',x,3.268,-1.168,.186,2.861,.023)
      projectArt('templon',x,3.288,-1.153,.162,2.766,i%2?[350,293,367,580]:[190,293,207,578],1.227)
      for(let s of [-1,1]){
        // Rope moulding is tapered at the ends.
        let t=x+s*.144
        cyl('peach',t,1.813,-1.177,.029,2.997,7,'')
        rod('gold',[t,1.816,-1.141],[t,4.8,-1.141],.007,5)
      }
      for(let [a,b,m] of [[4.742,.085,'honey'],[4.85,.179,'crema'],[4.991,.111,'peach'],[5.098,.113,'green'],[5.223,.158,'charcoal']])box(m,x,a,-1.273,.477,b,.46)
    }
    for(let [h,d,t,m] of [[.708,.099,.351,'green'],[1.757,.045,.363,'peach'],[1.816,.092,.401,'green'],[1.881,.045,.354,'honey']])box(m,2.273*f,h,-1.329,3.201,d,t)
    for(let [x,y,b,h,m] of [[.71,1.725,.142,2.05,'honey'],[.712,2.657,.182,.097,'green'],[.7,2.716,.224,.061,'green']]){
      box(m,f*x,y,-1.435,b,h,.459)
    }
  }
  // Rectangular head at the top of the rear screen, with an open clerestory.
  box('honey',0,4.971,-1.352,10.683,.409,.536)
  box('breccia',0,4.771,-1.352,10.61,.12,.553)
  box('green',0,5.285,-1.352,10.683,.234,.606)
  box('charcoal',0,5.412,-1.352,10.724,.046,.649)
}
function glory(){
 // Sunburst with an eye in a triangle, suspended forward of the top rail.
 const cx=0,cy=4.843,cz=-.942,R=.681
 let p=(r,a,z=cz)=>[r*sin(a),cy+r*cos(a),z]
 rod('bronze',[0,cy,cz-.139],[0,cy,cz-.068],.57,42,.58,true)
 for(let i=0;i<106;i++){
   let a=tau*i/106,L=R*rand(.779,1.092),q=.0296
   let A=p(.194,a-q,cz),C=p(.194,a+q,cz)
   let B=p(L,a,cz+.071*sin(12*a)),D=p(L*.6,a,cz+.087)
   const m=i%3?'gilt':'gold'
   tri(m,A,D,B);tri(m,D,C,B);tri(m,A,C,D)
 }
 rod('brass',[cx,cy,cz-.061],[cx,cy,cz+.057],.208,24,.201,true)
 grid('templon',24,3,(s,t)=>{
   let x=cos(s*tau)*t,y=sin(s*tau)*t
   return [[x*.167,cy+y*.167,cz+.062],[0,0,1],(615+x*17.5)/1280,1-(261-y*17.5)/854]
 },true)
 for(let k=0;k<16;k++)sphere('gilt',...p(.183,k*tau/16,cz+.063),.034,8,5)
 // A ring of small red glass cups around the central hanging lamp.
 vigil(0,3.57,-.626,1.834,.166,'chased','lacquer',true)
 ring(0,3.58,-.626,.147,7,(i)=>{
   profile('chased',0,0,0,[[0,.052],[.032,.049],[.041,.038],[.078,.045]],8)
   tube('lacquer',0,.076,0,.043,.05,.082,11,'T')
   halo(0,.136,0,.143,[1,.118,.035],.195)
 })
 for(let f of [-1,1]){
   lamp(f*.512,4.269,-.374,1.029,.463,[1,.835,.621])
 }
}
export function iconostasis(){
 arches()
 icons.forEach(v=>goldPanel(...v))
 glory()
}
