import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {projectArt,patera,leafScroll,vigil,seasonedFrame} from './ornament.mjs'
// The projecting throne bays are set into the two eastern piers. Images
// EastSeat9, 10, 11 provide the step heights and local rectification.
// Positive local z towards the centre of the choir, x west on the south side.
const o='crema',g='gilt',b='brass',G='crownGold'
function railpin(x,y,z,tip=.926){
 group(x,y,z,0,()=>{
    const fac=tip/.926
    profile(b,0,0,0,[[0,.114],[.023,.112],[.031,.083],[.063,.072],[.085,.029],[.142,.019],[.238,.018],[.258,.04],[.287,.045],[.342,.016],[.431,.017],[.476,.016],[.536,.044],[.579,.032],[.608,.017],[.741,.015],[.776,.034],[.801,.026],[.836,.041],[.871,.017],[.913,.017],[.926,.008]].map(([a,r])=>[a*fac,r*.873]),9)
    sphere(g,0,.893*fac,0,.023,8,4)
 })
 return [x,y+.819*tip/.926,z]
}
function cord(a,b,n=15,dip=.307){
 const tangent=unit(minus(b,a)),S=unit(crossP(tangent,UP))
 const p=(s,t)=>{
    let u=interp(a,b,s);u[1]-=4*dip*s*(1-s)
    let v=unit(crossP(S,minus(minus(b,a),[0,4*dip*(1-2*s),0])))
    let q=plus(mul(S,cos(t)),mul(v,sin(t)))
    return [plus(u,mul(q,.017)),q,s*3,t*.027]
 }
 grid('drapery',n,6,(s,t)=>p(s,t*tau))
}
export function cords(){
 let posts=[-2.56,-.84,.84,2.56].map(x=>railpin(x,-.008,6.575,.941))
 for(let i=0;i<3;i++)cord(posts[i],posts[i+1],16,.321)
 for(let f of [-1,1]){
   let p=posts[f<0?0:3]
   let q=railpin(f*3.725,.533,6.842,.681)
   cord(p,q,12,.274)
   let r=railpin(f*4.074,.694,6.442,.719)
   cord(q,r,7,.131)
   // Another set of ropes runs between the two icon stands.
 }
 let y=[-3.715,-2.58,-1.217,1.227,2.556,3.726].map((x,j)=>railpin(x,j===0||j===5?.486:.003,j===0||j===5?1.307:j===2||j===3?1.816:1.667,.913))
 for(let i=0;i<5;i++)cord(y[i],y[i+1],16,i===2?.381:.231)
}
function landing(){
 // The corners of the stair are splayed with a shallow central bay.
 for(let i=0;i<4;i++){
   let h=.177*i+.174,d=1.497-i*.302,w=1.287-i*.139
   for(let [y,t,p,m] of [[h-.19,h-.044,-.017,i?'peach':'smoke'],[h-.044,h-.018,.009,'breccia'],[h-.018,h,0,'honey']]){
     let L=d+p,R=w+p
     let c=[[0,L+.092],[.476,L+.092],[.526,L],[R-.306,L],[R-.185,L-.047],[R-.056,L-.22],[R,L-.491],[R,-1.043]]
     const pts=c.concat(c.slice(1).reverse().map(([x,z])=>[-x,z]))
     poly(m,pts,y,t,'B')
   }
   // Rolled wool carpet on each tread. The outline is deliberately soft.
   box('smoke',0,h+.007,d-.093,.873,.024,.354)
   box('slate',0,h+.019,d-.093,.782,.01,.357)
   box('smoke',0,h-.081,d+.102,.873,.162,.027)
   box('slate',0,h-.081,d+.12,.782,.162,.014)
   rod('rail',[-.436,h+.006,d+.088],[.436,h+.006,d+.088],.036,10)
   for(let f of [-1,1]){
     box('pearl',f*.398,h+.027,d-.098,.018,.009,.357)
     box('pearl',f*.398,h-.084,d+.122,.018,.167,.011)
   }
 }
 rod('cloudstone',[-.435,.083,1.694],[.435,.083,1.694],.088,16,.088,true)
 for(let f of [-1,1]){
    rod('grout',[f*.434,.083,1.694],[f*.444,.083,1.694],.078,14,.078,true)
    rod('smoke',[f*.444,.084,1.69],[f*.45,.084,1.69],.04,10,.04,true)
 }
 box('crema',0,.769,-.113,1.191,.132,1.119)
 box('ivory',0,.866,-.098,1.265,.076,1.128)
}
function upperColumn(x,y,z){
 group(x,y,z,0,()=>{
    box(o,0,.047,0,.203,.092,.206)
    let bands=[[.083,.091,g],[.1,.078,'porphyry'],[.12,.092],[.146,.097],[.153,.088,b],[.172,.078],[.201,.081],[.24,.102],[.308,.109],[.382,.094],[.459,.074],[.487,.081],[.509,.071,'terracotta'],[.528,.086],[.549,.072,g],[.568,.079],[.596,.087],[.617,.088],[.641,.072],[.659,.078,'porphyry'],[.677,.089,g],[.704,.086],[.737,.075],[1.041,.073],[1.057,.085,'porphyry'],[1.078,.071],[1.092,.047],[1.121,.081],[1.16,.088],[1.181,.096],[1.242,.101],[1.267,.122]]
    profile(b,0,0,0,bands,10)
    ring(0,.2,0,.087,9,i=>{
      leafScroll(g,0,0,0,.247,.053,.107,.144)
      leafScroll(G,0,.558,-.017,.246,.047,-.12,.108)
      leafScroll(g,0,.932,0,.092,.061,.314,.458)
      sphere('chasedbrass',0,.982,.022,.021,6,4)
    })
    box('peach',0,1.281,0,.214,.068,.218)
    box(g,0,1.312,0,.238,.029,.235)
    patera(G,0,1.263,.116,.066,7)
 })
}
function supports(){
 for(let f of [-1,1])for(let j of [-1,1]){
   let x=f*.439,z=-.057+j*.368
   group(x,.907,z,0,()=>{
     for(let [y,t,w,h,m] of [[.123,.25,.212,.203,'ivory'],[.267,.053,.218,.216,'honey'],[.309,.033,.193,.199,g],[.381,.128,.177,.172,o],[.593,.454,.148,.149,'ivory'],[.854,.073,.183,.186,g],[.937,.13,.173,.177,o],[1.034,.062,.211,.205,b]]){
        box(m,0,y,0,w,t,h)
     }
     for(let s of [-1,1]){
       rod(g,[s*.068,.348,.081],[s*.068,.846,.081],.007,5)
       leafScroll(g,0,.737,.081,.121,.061,.35*s,.121)
     }
     if(j>0){
       projectArt('seatS',0,.632,.083,.111,.358,[[703,1148],[787,1146],[779,1384],[701,1381]],1.107)
       patera('crownGold',0,.782,.096,.047,7)
     }
     upperColumn(0,1.049,0)
   })
 }
}
function vestments(){
 // Crimson curtains fall over the side arms and seat.
 box('drapery',0,1.439,-.398,.866,1.086,.096)
 box('walnut',0,1.091,-.154,.791,.417,.562)
 box('drapery',0,1.332,-.122,.774,.116,.651)
 for(let f of [-1,1]){
   box('ivory',.444*f,1.44,-.046,.093,1.056,.71)
   group(f*.404,1.456,-.044,-f*PI/2,()=>{
     grid('drapery',16,8,(s,t)=>{
       const a=tau*s*3.823
       return [[(s-.5)*.777,(t-.5)*1.052-.068*sin(s*PI)*t*t,.017+.013*sin(a)],unit([-.33*cos(a),0,1]),s,t]
     })
     for(let j=0;j<15;j++)sphere(g,-.356+j*.051,.491-.068*sin(j*PI/14),.029,.0055,5,3)
     rod('porphyry',[-.379,.512,.036],[.367,.51,.036],.012)
   })
   group(f*.497,1.501,-.058,f*PI/2,()=>{
      box('gilt',0,.034,.008,.476,.623,.091)
      projectArt('seatS',0,0,.059,.429,.513,[[789,1132],[864,1171],[846,1449],[791,1433]],1.052)
      patera('gilt',0,0,.077,.127,7)
   })
 }
}
function royalCanopy(){
 box('mist',0,3.411,0,1.108,.226,.995)
 box('mist',0,3.515,0,1.092,.141,.973)
 box('gilt',0,3.533,0,1.145,.082,1.032)
 for(let i=0;i<4;i++){
   group(0,3.24,0,i*PI/2,()=>{
    let a=i%2?.535:.582,z=i%2?.557:.51
    box('brass',i%2?.504:.565,.182,z,.077,.419,.073)
    let h=x=>.179*pow(abs(cos(x/a*PI)),2.113)+.276*cos(.5*x/a*PI)+.218
    for(let [start,end,m,D] of [[-.21,0,'ivory',.012],[0,.024,g,.019],[.024,.055,'peach',.011],[.055,.086,g,.021]]){
      grid(m,24,2,(s,t)=>{
        let x=a*(2*s-1),y=h(x)+mix(start,end,t)
        return [[x,y,z+D],[0,0,1],x,y]
      })
    }
    for(let f of [-1,1]){
      archBand(g,f*.232,.039,z+.026,.149,.044,.084,0,12)
      for(let j=0;j<4;j++){
        const x=f*(.118+j*.088)
        rod(g,[x,.063,z+.047],[x,.235,z+.047],.008)
        ellipsoid('brass',x,.018,z+.046,.017,.046,.016,6,4)
      }
      patera('gold',.459*f,.271,z+.044,.067,6)
      leafScroll(g,.419*f,.274,z+.046,.236,.085,.308*f)
      leafScroll(g,.027*f,.267,z+.022,.248,.115,.876*f,.1)
    }
    patera(G,0,.383,z+.044,.126,9)
    leafScroll(g,0,.536,z+.011,.179,.083,.03,.093)
    ellipsoid(g,0,.267,z+.077,.052,.062,.062,7,4)
   })
 }
 profile(g,0,0,0,[[3.541,.513],[3.621,.49],[3.717,.43],[3.756,.398],[3.843,.34],[3.914,.199],[3.944,.133],[4.008,.086],[4.031,.097],[4.07,.091]],18)
 ring(0,3.721,0,.407,12,i=>{
   coil(i%2?'gilt':'bronze',[[0,0,0],[0,.096,-.058],[0,.178,-.189],[0,.26,-.309]],.014)
 })
 cruciform(g,0,4.03,0,.327,.233,.034,true)
}
function south(){
 supports()
 vestments()
 box('mist',0,2.549,-.419,.85,1.34,.145)
 projectArt('seatS',0,2.581,-.337,.649,1.078,[[627,626],[814,595],[818,1021],[603,1022]],1.41,.011)
 seasonedFrame(0,2.581,-.315,.658,1.086,g,.045)
 royalCanopy()
 lamp(.078,2.75,.307,1.438,.386,[1,.739,.446])
}

function north(){
 // Pale metal baldachin. A projecting curved cornice rests on two
 // diagonal carved brackets. The flat lower shell turns out at the arms.
 box('mist',0,1.437,-.406,.943,1.062,.16)
 box('mist',0,1.15,-.203,.774,.501,.565)
 box('grey',0,1.383,-.081,.751,.081,.448)
 ellipsoid('mist',0,1.451,-.077,.387,.077,.228,14,5)
 for(let f of [-1,1]){
    group(.407*f,1.412,-.064,PI/2*f,()=>{
     box('mist',0,0,0,.761,1.013,.11)
     box('pearl',0,0,.066,.485,.668,.034)
     projectArt('seatN',0,0,.088,.422,.591,[[354,1258],[420,1229],[425,1651],[344,1688]],1.077)
     for(let s of [-1,1]){
       box('smalt',.332*s,-.022,.017,.033,1.035,.132)
       cyl('pearl',.346*s,-.514,.063,.011,1.027,6)
     }
     box('smalt',0,.461,.027,.722,.064,.143)
     for(let j=0;j<10;j++){
       let a=j/10,b=(j+1)/10
       let p=t=>[(t-.5)*.762,.499-.038*sin(t*PI),.002]
       rod('mist',p(a),p(b),.07,8)
     }
     rod('smalt',[-f*.34,.415,-.055],[-f*.34,.415,.108],.073,10,.067,true)
     patera('mist',-f*.34,.415,.117,.054,7)
    })
 }
 box('mist',0,2.605,-.392,.909,1.446,.183)
 projectArt('seatN',0,2.589,-.292,.623,.896,[[467,726],[656,754],[656,1071],[441,1068]],1.424,.012)
 seasonedFrame(0,2.589,-.268,.623,.903,'chased',.049)
 projectArt('seatN',0,1.993,-.258,.752,.217,[[399,1117],[712,1130],[707,1219],[426,1198]],1.046,.011)
 for(let f of [-1,1]){
  group(f*.414,0,0,0,()=>{
    let width=t=>.663*pow(t,2.23)-.251
    let Z=t=>[0,2.087+1.239*t,width(t)]
    let start=[0,2.115,-.256]
    for(let i=0;i<8;i++){
     let t=(i+1)/8,end=Z(t)
     rod('brass',start,end,.047+i*.006,8,.042+i*.006)
     leafScroll(g,0,start[1],start[2]+.046,.136+i*.006,.087,f*(i%2?.273:-.265))
     if(i%3===0)patera('chased',0,start[1]+.092,start[2]+.078,.044,5)
     start=end
    }
    rod('gold',[0,2.144,-.246],[0,3.225,.136],.017,6)
    cyl('mist',0,2.082,-.302,.071,1.341,8)
  })
 }
 box('smalt',0,3.356,.008,1.046,.103,.964)
 box('mist',0,3.437,.006,1.064,.108,.997)
 for(let i=0;i<4;i++)group(0,3.379,0,PI/2*i,()=>{
   const face=i%2?.551:.509
   let len=i%2?.512:.544
   let y=X=>.042*cos(6.28*X/len)+.071*cos(3.14*X/len)+.031
   for(let [b,a,m,z] of [[-.083,.121,'mist',face],[.116,.147,'gilt',face+.012],[-.114,-.079,'chased',face+.019]]){
     grid(m,18,2,(s,t)=>{
       let x=(2*s-1)*len,h=y(x)+mix(b,a,t)
       return [[x,h,z],[0,0,1],x,h]
     })
   }
   for(let j=0;j<5;j++){
     let x=(j-2)*len*.395
     patera(j%2?'gilt':'pearl',x,y(x)+.015,face+.016,.061,7)
     leafScroll('brass',x,y(x)+.033,face+.011,.153,.064,.978)
   }
   sphere(g,len,.142,face,.047,8,4)
   profile('chased',len,.025,face,[[0,.038],[.057,.057],[.123,.042],[.18,.012]],9)
 })
 profile('mist',0,0,0,[[3.51,.387],[3.567,.406],[3.691,.368],[3.761,.316],[3.843,.211],[3.927,.109],[3.952,.077],[3.981,.095],[4.032,.063]],24)
 ring(0,3.578,0,.405,18,i=>coil('pearl',[[0,0,0],[0,.116,-.033],[0,.2,-.099],[0,.304,-.226],[0,.358,-.341]],.011,5))
 cruciform('chased',0,4,0,.288,.206,.033,true)
 lamp(.082,2.787,.269,.932,.384,[1,.834,.615])
}
function niche(){
 // The shallow green arch rises clear of each canopy.
 box('green',0,3.064,-.736,1.89,4.154,.131)
 tympanum('green',0,4.874,-.672,.947,.022)
 archBand('green',0,4.873,-.285,.93,.14,.891,.016,24)
 mould('honey',0,4.861,.179,.976,.02,.036)
 for(let f of [-1,1]){
   box('green',f*.893,2.849,-.332,.087,3.964,.664)
   box('crema',f*1.074,2.855,-.805,.276,5.108,1.169)
   box('serpentine',f*.841,2.879,-.337,.022,3.899,.603)
   box('breccia',f*1.038,2.879,-.185,.296,4.081,.602)
   // Baluster plinth with a fluted shaft at the reveal.
   profile('peach',f*.996,0,.082,[[.425,.26],[.672,.247],[.698,.206],[.801,.215],[.853,.231],[.879,.207],[.962,.222],[1.123,.25],[1.421,.261],[1.585,.228],[1.702,.185],[1.843,.161],[1.879,.176],[1.914,.248],[1.952,.248]],14)
   let x=f*.974
   box('peach',x,3.348,-.061,.23,2.829,.169)
   grid('breccia',28,28,(s,t)=>{
     let a=tau*(s+f*t*.723)
     let r=.074+.006*sin(8*tau*s)
     return [[x+sin(a)*r,1.93+2.913*t,.117+r*cos(a)],unit([sin(a-.27*cos(8*tau*s)),0,cos(a-.27*cos(8*tau*s))]),s*.52,t*2.91]
   })
   for(let [h,w,d,m] of [[4.798,.268,.069,'peach'],[4.883,.311,.121,'honey'],[4.971,.346,.069,'crema'],[5.076,.337,.155,'peach'],[5.225,.41,.141,'honey'],[5.364,.435,.159,'breccia']]){
      box(m,1.081*f,h,-.153,w,d,.796)
   }
 }
 // The base of the brick pier is hidden inside its marble casing.
 box('honey',0,.311,-.224,2.301,.671,1.563)
}
function bays(f){
 group(4.355*f,0,5.776,-PI/2*f,()=>{
    landing()
    niche()
    if(f===1)south();else north()
    vigil(0,3.575,.999,6.616,.143,'brass','lacquer',true)
    lamp(0,3.691,1.253,1.111,.742,[1,.778,.489])
    lamp(0,5.132,.838,1.161,.794,[1,.883,.714])
 })
}
export function thrones(){
 for(let f of [-1,1])bays(f)
 cords()
}

