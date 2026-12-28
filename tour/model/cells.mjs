import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {courtLevel} from './roofFrame.mjs'
import {fabric,smooth,field,simple,shade,hammerStone} from './courtKit.mjs'
const surface=field('cells',421,88,8.5,-.25,24)
const pump=field('yardPump',129,45,-4.688,-.208,50)
const frontage=x=>8.715+.0496*x
const axis=z=>-1.655-.04615*z
const windows=[
 // Centre, width, sill, head, frame in wall, projection of shade.
 [10.082,.443,2.034,2.482,-1.932,.538],[12.624,.417,2.398,2.876,-2.053,.439],
 [14.763,.281,2.182,2.719,-2.155,.411],[17.354,.308,1.241,1.961,-2.327,.428],
 [19.706,.423,1.448,1.936,-2.47,.398]
]
const course=[[8.511,2.672],[9.254,2.748],[9.988,2.765],[10.239,2.799],[11.124,2.516],
 [12.55,3.125],[13.715,2.874],[14.669,3.066],[15.392,2.811],[16.815,2.641],
 [17.198,2.594],[18.143,2.419],[19.858,2.629],[20.697,2.682],[22.591,2.714],[24.224,2.662],
 [25.859,2.704]]
function top(z){
 let h=simple(z,course)
 return h+.018*sin(z*6.83)+.011*cos(z*13.3)+.012*sin(z*23.328)
}
function relief(z,y){
 let x=axis(z)-surface(z,y)
 let r=smooth(z,24.51,25.978)
 x=mix(x,axis(z)+.101*max(0,y-1.616),r)
 let c=smooth(z,9.057,8.595)
 x=mix(x,-2.046+.298*max(0,y-1.89)+.056*max(0,1.446-y),c)
 for(let [a,w,b,t,X] of windows){
    let slope=max(abs(z-a)-w*.5,b-y,y-t)
    if(slope<.147)x=mix(x,X+.104,smooth(slope,.139,.009))
 }
 if(z>21.426&&z<23.473&&y<1.87){
    let v=max(abs(z-22.37)-.438,y-1.631)
    x+=.239*smooth(v,.181,-.008)
 }
 return x+.003*cos(6.22*z+2.6*y)*sin(8.5*y+z)
}
function cellRow(){
 const tex=([x,y,z])=>[(z-8.5)/17.5,(y+.25)/3.625]
 function P(s,t){
   let z=mix(8.614,25.983,s),y=mix(-.234,top(z),t)
   let x=relief(z,y)
   if(z<8.951)z=mix(frontage(x),z,smooth(z,8.507,8.938))
   return [x,y,z]
 }
 tint(1.067,()=>fabric('cellsFace',415,78,P,tex))
 // The lime roofs have separate short barrel crowns. The horizontal
 // return is not visible in the lane and is modelled at lower detail.
 fabric('limeplaster',183,31,(s,t)=>{
    let p=P(s,1)
    p[0]+=6.73*t;p[1]+=.159*sin(PI*t)+.011*sin(t*16)+.029*sin(s*17.36-t*4.218)-1.041*smooth(s,0,.122)*smooth(t,.626,.746)
    p[2]+=1.132*smooth(s,.051,0)*smooth(t,.435,.582)
    return p
 },([x,y,z])=>[x,-z])
 for(let [z,k] of [[9.882,2.381],[12.658,2.28],[14.763,1.983],[17.351,2.163]]){
  fabric('dressed',24,11,(s,t)=>{
    let q=z+(s-.5)*k,x=axis(q)+mix(.419,5.787,t)
    let baseline=top(q)-.138
    return [x,baseline+.531*pow(max(.0001,sin(PI*s)),.67)*sin(PI*t),q]
  },p=>[p[0],-p[2]])
 }
 block('era',-1.393,4.302,-1.021,1.969,8.978,26.236,'TB')
 // Last return at the foot of the bells. The top here is much more
 // uncertain than the surviving cell fronts before the turn.
 const J=(s,t)=>{
   let z=mix(25.915,29.476,s)
   let y=mix(-.337,2.703+.067*sin(s*4.121)+.049*cos(22*s)-.264*smooth(s,.509,.682),t)
   let u=smooth(s,0,.124)
   let x=axis(z)+.12*max(0,y-1.646)-.087*smooth(y,1.851,2.531)+.031*sin(y*9.34)
   x-=.141*smooth(y,1.099,1.796)*(1-smooth(y,1.978,2.514))*smooth(s,.491,.618)
   return [mix(relief(25.976,y),x,u),y,z]
 }
 fabric('cellsFace',39,38,J,([x,y,z])=>tex([x,mix(.098,2.053,abs(y/2.717)),25.982-(z-25.91)*.789]))
 fabric('grout',29,10,(s,t)=>{
   let p=J(s,1)
   return [p[0]+6.212*t,p[1]+.148*sin(PI*t),p[2]]
 },p=>[p[0],p[2]])
 block('ancient',-2.628,3.308,-.921,2.352,25.764,29.571,'TB')
 // Small, partly shaded windows and thin corrugated hoods.
 windows.forEach(([z,w,y,h,x,d],i)=>{
    const m=i===2?'pine':i>=3?'ashwood':'weatherPump'
    group(x,(h+y)*.5,z,-1.611,()=>{
       let L=h-y
       box('grout',0,0,-.132,w+.126,L+.151,.136,'K')
       box('dressing',0,0,-.053,w+.087,L+.083,.061,'K')
       panel(i===2?'night':i===1?'darkOak':'clothshade',0,0,-.011,w-.016,L-.016)
       for(let s of [-1,1]){
         box(m,w*.5*s,0,-.001,.029,L+.045,.064,'K')
         box(m,0,L*.5*s,-.001,w+.028,.028,.061,'K')
       }
       if(i===2)panel('stained',0,L*.386,.008,w-.01,.143)
       if(i===3){
        for(let s of [-1,1])box('loft',s*w*.356,-.021,.008,.009,L-.119,.018)
        for(let v of [-.273,-.034,.253])box('char',-.141,v,.03,.028,.041,.023)
       }
       shade(L*.5+(i>2?.176:.088),w+.344,d,.052,'tinshade',i>2?'darkOak':'pine')
       if(i===0){
          shade(L*.5+.347,w+.401,d*.91,.072,'roofedge','darkOak',-.016)
          hammerStone(-.242,L*.5+.382,.193,.268,.099,.267,'carving')
       }
    })
 })
 rod('weatherPump',[-2.007,2.521,11.372],[-2.469,2.509,11.38],.017,8)
 // A single dark doorway above a shallow stone threshold at the bend.
 group(-2.641,0,22.376,-1.617,()=>{
    panel('yardRun',0,.944,-.06,.926,1.611,.37,[.428,.084,.471,.239])
    for(let s of [-1,1])for(let j=0;j<5;j++){
      let w=rand(.097,.144),h=.318
      box('oldcut',s*(.451+.5*w),.298+j*h,.004,w,h-.008,.244,'K')
    }
    box('carving',0,.097,0,1.129,.214,.396,'B')
    box('dressing',0,1.754,0,1.108,.143,.153)
    box('grout',0,1.661,.046,.901,.031,.137)
 })
 for(let [x,z] of [[-2.596,9.847],[-2.697,11.014],[-2.53,12.841]]){
   const y=courtLevel(x,z)
   group(x,y,z,rand(.104,.388),()=>{
       if(z>10.7){
         archWall('carving',0,0,0,.473,.215,.316,.107,.033,.1,8)
         if(z<12.4)hammerStone(0,.295,0,.422,.185,.27,'lime')
       }else hammerStone(0,.174,0,.428,.316,.412,'oldcut')
   })
 }
}
function frontFace({courtPhoto}){
 // Return at the corner of the court. Wall faces approximately north.
 let roll=x=>2.765-.241*smooth(x,.521,1.41)+.038*sin(x*5.157)+.024*cos(14.483*x)
 const start=y=>relief(8.611,y)
 const shape=(u,v)=>{
   let h=roll(mix(1.837,-1.981,u))
   h=mix(h,top(8.612),smooth(u,.918,1))
   let y=mix(-.219,h,v),x=mix(1.832,start(y),u)
   let q=smooth(x,-1.981,-1.721)
   let z=frontage(x)+q*(.017*cos(y*3+x*5)+.021*sin(y*7+x*4)+.164*smooth(y,1.36,2.719))
   z+=.072*smooth(max(abs(x+.169)-.164,1.718-y,y-2.279),.29,-.02)
   return [x,y,z]
 }
 tint(1.117,()=>fabric('yardHouse',49,48,shape,p=>{
   let [x,y,z]=p
   if(y>2.569)y=2.57-(y-2.569)
   if(x>1.039)x=1.039-.732*(x-1.039)
   return courtPhoto('yardHouse',[x,min(2.621,.338+abs(y-.331)*.973),frontage(x)])
 }))
 fabric('oldcut',38,7,(u,v)=>{
   let [x,y,z]=shape(u,1)
   return [x-.128*v,y+.054*sin(v*3.11),z+1.044*v]
 },p=>[p[0],-p[2]])
 group(-.167,1.709,frontage(-.167)+.083,PI-.04956,()=>{
    box('oldcut',0,.298,.023,.436,.618,.104)
    panel('clothshade',0,.292,.081,.295,.491)
    for(let s of [-1,1]){
       box('ashwood',.153*s,.288,.093,.021,.561,.032)
       box('ashwood',0,.294+.255*s,.096,.289,.023,.026)
    }
    shade(.674,.614,.394,.04,'pewter','char')
 })
 // The southern wall is partly concealed by a projecting shed.
 group(5.579,0,9.391,PI-.05,()=>{
    block('ancient',-5.394,4.978,-.966,2.721,-7.618,.021)
    for(let i=0;i<3;i++){
       let x=-3.197+i*2.892
       box('grout',x,1.399,.064,2.747,2.539,.122,'K')
       box('lime',x,1.381,.133,2.661,2.555,.063,'K')
       box('oldcut',x,2.774,.186,2.806,.121,1.03)
       if(i<2)windowArch(x,.729,.166,.727,.853,{glass:'night',q:.19,nx:2,trim:.069})
    }
    block('grout',-5.401,4.539,2.716,2.791,-7.694,.201)
    box('iron',0,2.631,.478,9.212,.094,.112)
    shade(2.811,9.131,1.031,.106,'tinshade','char',-.192)
    for(let x of [-4.002,.475,3.521]){
       cyl('lead',x,2.793,-.291,.218,.242,9,'T')
       tube('carving',x,3.038,-.291,.268,.161,.073,10,'T')
    }
 })
}

function handPump({courtPhoto}){
 // The imperceptible jog in the front wall occurs where the pipe runs up
 // to the stopcock. A stepped limestone collar separates the two covers.
 const Y=x=>.534+.055*smooth(x,-3.666,-2.486)+.012*cos(x*8.613)+.007*cos(x*19.221)
 const z0=(x,y)=>13.623-pump(x,y),z1=x=>14.588-(x+3.175)*.051
 const south=(u,v)=>{
    let x=mix(-2.183,-4.596,u),y=mix(-.221,Y(x),v)
    return [x,y,z0(x,y)]
 }
 tint(1.011,()=>fabric('yardLow',109,31,south,p=>{
    let [x,y,z]=p
    return courtPhoto('yardLow',[x,min(.478,.021+abs(y-.021)*.966),z])
 }))
 tint(1.231,()=>fabric('yardLever',41,13,(u,v)=>{
   let x=mix(-4.607,-2.166,u),y=mix(-.183,Y(x)+.027,v)
   return [x,y,z1(x)]
 },([x,y,z])=>courtPhoto('yardLever',[clamp(x,-4.497,-2.356),min(.572,.129+abs(y-.129)*.959),z])))
 const r=y=>-4.582+.008*sin(y*34)+.043*y
 fabric('oldcut',8,8,(u,v)=>[r(.479*v),mix(-.201,Y(-4.598)+.021*u,v),mix(z0(-4.6,v*.5),z1(-4.6),u)],p=>[p[2],p[1]])
 // Hollow basin on the courtyard side and rusted iron cover to the west.
 block('pitch',-4.516,-2.162,-.193,.349,13.718,14.509,'B')
 let shape=[[-4.586,-2.129,13.737,.21],[-4.611,-2.166,14.451,.264],[-4.606,-4.383,14.161,.746],[-3.797,-3.482,14.135,.679],[-2.785,-2.183,14.079,.774],[-3.49,-2.618,14.341,.422]]
 for(let [x0,x1,z,d] of shape){
    let A=x0
    while(A<x1-.002){
      let B=min(x1,A+rand(.351,.731))
      if(x1-B<.146)B=x1
      let y=Y((A+B)*.5)+rand(-.018,.036)
      box('grout',(A+B)*.5,y-.123,z,B-A,.177,d,'B')
      hammerStone((A+B)*.5,y-.036,z,B-A+.036,.162,d+.053,pick(['ash','dressing','carving','oldcut']))
      A=B
    }
 }
 const old='weatherPump'
 group(-4.113,.561,14.064,-.086,()=>{
   box('night',0,-.056,0,.772,.133,.593,'B')
   for(let i=0;i<5;i++){
     box(i%2?'weatherPump':'char',0,.012,(i-2)*.108,.701,.022,.104)
   }
   for(let x of [-.302,.302]){
      box(old,x,.026,0,.037,.028,.56)
      box('iron',x,.042,-.246,.044,.044,.036)
      box('rust',x,.061,.258,.039,.052,.046)
   }
   rod(old,[-.304,.054,.235],[.312,.054,-.227],.013,5)
   rod('iron',[-.34,.043,-.24],[-.409,.209,-.232],.013,6)
   rod('iron',[-.34,.043,-.103],[-.409,.209,-.098],.013,6)
   rod('iron',[-.409,.209,-.232],[-.409,.209,-.098],.019,8)
 })
 group(-3.131,.033,14.523,-.091,()=>{
   box('darkOak',0,.677,.075,.226,.843,.114)
   for(let s of [-1,1]){
     rod(old,[s*.076,-.166,.318],[s*.072,.841,.137],.033,4)
     box('weatherPump',s*.077,.683,.154,.049,.563,.092)
     sphere('garnish',s*.072,.949,.21,.019,8,6)
   }
   rod(old,[-.015,.474,.173],[-.015,.464,-.381],.035,7)
   profile(old,0,0,-.018,[[.411,.083],[.787,.081],[.792,.099],[.815,.099],[.833,.086],[.961,.083],[.973,.096],[1.004,.093],[1.029,.079],[1.029,0]],13)
   let pipe=[]
   for(let j=0;j<=14;j++){
      let t=j/14*PI
      pipe.push([-.059+.097*cos(t),1.016+.129*sin(t),-.017+.139*sin(t)])
   }
   coil(old,pipe,.026,8)
   rod(old,[.029,.735,-.051],[.083,1.197,-.086],.013,7)
   coil('iron',[[-.093,.864,.224],[-.158,.67,.218],[-.211,.627,.182],[-.238,.594,.121],[-.204,.552,.116],[-.124,.609,.166]],.013,6)
   rod('loft',[-.016,.436,-.021],[-.039,.912,.012],.012,8)
 })
 group(-3.565,.629,13.942,-.188,()=>hammerStone(0,.08,0,.306,.45,.342,'lime'))
 const p=(x,z)=>[x,courtLevel(x,z)+.063,z]
 coil('pitch',[p(-3.852,13.613),p(-3.482,13.617),p(-3.133,13.602),p(-2.704,13.569),p(-2.32,13.559),p(-2.225,12.072),p(-2.151,10.787),p(-2.101,9.088),p(-2.114,8.64)],.021,8)
 rod('iron',p(-3.491,13.624),[-3.506,.614,13.644],.012,7)
 box('loft',-3.474,.092,13.621,.059,.042,.063)
 cyl('rust',-3.123,.107,13.616,.018,.228,8)
}
export function cells(deps){
 withSeed(1124,()=>{
   cellRow()
   frontFace(deps)
   handPump(deps)
 })
}

