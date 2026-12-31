import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {churchXZ,chapelUV,bapt,james,forty,gateV,gateU,wellU,wellV,jamesDoor,fortyDoor,divergence,wingYaw,intoForty} from './westernFrame.mjs'
import {sample,cast,scroll} from './greekLights.mjs'
import {indexedSurface} from './geom.mjs'
import {ShapeUtils,Vector2} from 'three'
const A='chRim',B='chDeepGilt',C='chCarving',D='chDark',E='chGlint',G='chVines',R='chRust',S='chPearl',T='chTeal',W='chIvory',V='chWash'

const white='wellLip',ash='wellVein',cut='wellShade',stone='wellStone',bronze='wellCopper',dark='wellDark',silver='wellSilver',art='wellRelief'
function tex(a,b,c,d){return [a/1e3,1-d/1e3,c/1e3,1-b/1e3]}
function strip(b,t,r,tile,rect,z=0){
 const [a,u,c,v]=tex(...rect)
 ring(0,0,0,z,tile,()=>{
   grid(art,24,5,(s,f)=>{
      let g=(s-.5)*tau/tile
      return [[r*sin(g),mix(b,t,f),r*cos(g)],[sin(g),0,cos(g)],mix(a,c,s),mix(u,v,f)]
   })
 })
}
function medallion(){
 group(.014,.74,.156,0,()=>{
    cyl(ash,0,0,0,.128,.014,40)
    cyl(silver,0,.014,0,.116,.005,40)
    grid('wellDark',38,7,(s,t)=>{
       let a=tau*s,b=tau*t,r=.101+.012*cos(b)
       return [[r*sin(a),.019+.009*sin(b),r*cos(a)],[cos(b)*sin(a),sin(b),cos(b)*cos(a)],s,t*.116]
    })
    const [a,b,c,d]=tex(737,58,967,251)
    grid(art,40,5,(s,t)=>{
      let X=sin(tau*s)*(1-.999*t),Z=cos(tau*s)*(1-.999*t)
      return [[X*.095,.021,Z*.095],[0,1,0],mix(a,c,.5+.5*X),mix(b,d,.5-.5*Z)]
    })
 })
}
function acanthus(mat,h,r,depth,n=6){
 // A curved blade springs from a central vein. Both lobes roll
 // towards the visitor and the pointed end turns back into the slab.
 function point(s,t){
   let a=t*PI,u=sin(a*.953)
   let breadth=.125+.913*pow(abs(u),.647)
   let w=(s-.5)*r*breadth*(.933-.107*cos(7*a+.5))
   let z=depth*((.38+.63*u+.206*sin(2*a))*(.516+.5*cos(2.44*(2*s-1)))-.136+.25*t)
   return [w,t*h,z]
 }
 grid(mat,n,10,(s,t)=>{
   let A=minus(point(s+.0001,t),point(s-.0001,t)),B=minus(point(s,t+.0001),point(s,t-.0001))
   return [point(s,t),unit(crossP(A,B)),s*r,t*h]
 })
}
function curb(){
 cyl(ash,0,-.004,0,.642,.057,40,'T')
 for(let [r,y,h,m] of [[.667,.022,.071,ash],[.628,.091,.036,stone],[.59,.125,.03,ash],[.57,.637,.026,white],[.604,.661,.035,stone],[.665,.693,.047,white]]){
    cyl(m,0,y,0,r,h,48)
    ring(0,y,0,r*.962,4,()=>box(m,0,h*.5,0,.228,h,.121),.902)
 }
 profile(ash,0,.13,0,[[0,.598],[.021,.604],[.042,.591],[.044,.575],[.083,.56],[.402,.556],[.446,.562],[.461,.571],[.472,.59],[.487,.586],[.516,.602]],48)
 strip(.194,.563,.566,4,[8,713,697,877])
 // Stone strips project at the four shaft positions.
 for(let x of [-1,1])for(let z of [-1,1])group(x*.442,.12,z*.356,atan2(x*.44,z*.356),()=>{
    box(ash,0,.255,-.019,.157,.519,.116)
    for(let [y,h,w,m] of [[.053,.036,.184,stone],[.088,.022,.162,cut],[.449,.045,.18,stone],[.486,.026,.211,white]]){
      box(m,0,y,.019,w,h,.088)
    }
    for(let s of [-1,1])box(stone,.056*s,.27,.042,.016,.346,.018)
 })
 ring(0,.208,0,.565,4,()=>{
    group(0,0,.012,0,()=>acanthus(stone,.314,.093,.032))
    for(let side of [-1,1]){
       const at=t=>{
          let r=.162-.128*t,a=2.24*PI*t-2.286
          let u=(.196+r*cos(a))/.56
          return [side*.576*sin(u),.161+.895*r*sin(a),.576*cos(u)-.565]
       }
       scroll(stone,at,t=>.014-.009*t,24,6)
       for(let n=0;n<4;n++){
          let a=at(.068+n*.142)
          group(...a,side*(.14+n*.138),()=>acanthus(white,.052,.047,.011,4))
       }
    }
 })
 medallion()
}
function shaft(x,z,front){
 const material=front?white:stone
 const r=front?.073:.081
 group(x,.74,z,atan2(x,z),()=>{
   box(white,0,.015,0,.22,.03,.223)
   box(ash,0,.035,0,.197,.014,.2)
   cast(material,[[.039,.115],[.053,.117],[.068,.109],[.076,.094],[.083,.081],[.097,.079],[.106,.092],[.123,.091],[.135,.086]],24,true)
   cyl(ash,0,.128,0,.089,.021,24,'')
   let a=.141,b=1.404
   tube(material,0,a,0,.083,.078,.254,24)
   ring(0,a,0,.079,8,()=>{
       acanthus(material,.174,.058,.018)
       if(front){
          sphere(material,0,.209,.001,.013,7,4)
          for(let i=0;i<5;i++){
             let theta=tau*i/5
             ellipsoid(material,sin(theta)*.015,.209+cos(theta)*.015,.003,.009,.01,.009,6,4)
          }
       }
   })
   if(front){
     keepGrid(12,3,()=>grid(white,72,8,(s,t)=>{
        let a=tau*s,b=18*a,r=.0737-.008*t+.0032*cos(b)+.00168*cos(2*b)
        let T=a+atan2(.058*sin(b)+.0516*sin(2*b),.082)
        return [[sin(a)*r,.37+t*1.036,cos(a)*r],[sin(T),0,cos(T)],s*.43,t]
     }))
   }else tube(material,0,.344,0,r,.071,1.074,27)
   cast(material,[[1.372,.068],[1.388,.075],[1.398,.084],[1.408,.084],[1.416,.069],[1.447,.069],[1.493,.081],[1.548,.107],[1.564,.123],[1.584,.123],[1.599,.116]],23,true)
   ring(0,1.413,0,.072,10,(i)=>{
     group(0,.016,.013,0,()=>acanthus(i%2?cut:ash,.11,.059,.027))
     rod(white,[0,.017,0],[0,.114,.029],.005,5,.008)
     ellipsoid(ash,0,.113,.036,.021,.023,.024,8,5)
     sphere(white,0,.115,.052,.012,7,4)
   })
   box(ash,0,1.605,0,.241,.027,.237)
   box(stone,0,1.625,0,.266,.016,.261)
 })
}
function wellBack(){
 const base=.755,apex=2.075,H=apex-base
 // The two rear buttresses are structural. The front of the bronze is
 // visible between the reeded pair to the west. An incised cross on each
 // outside face of the marble return is visible from the screen.
 for(let s of [-1,1]){
    let P=[s*.484,-.274],Q=[s*.267,-.519]
    link(...P,...Q,w=>{
       box(ash,0,H*.5+base,.021,w+.073,H,.082)
       let z=s<0?-.027:.069
       group(0,base,z,s>0?0:PI,()=>{
          panel(art,0,H*.5,.001,w-.011,H-.016,.172,tex(713,314,988,950))
          box(cut,0,.042,.025,w+.055,.075,.051)
          box(ash,0,H-.024,.019,w+.088,.051,.087)
       })
    })
 }
 box(cut,0,(base+apex)/2,-.449,.756,H,.121)
 group(0,base,-.513,PI,()=>{
    box(ash,0,H*.5,.002,.716,H,.059)
    for(let s of [-1,1]){
       panel(art,.164*s,H*.5,.033,.324,H-.017,.253,tex(713,317,981,951))
    }
    box(ash,0,H-.027,0,.801,.062,.122)
    box(stone,0,.022,.011,.821,.041,.118)
 })
 for(let s of [-1,1]){
   box(dark,.359*s,1.398,-.358,.068,1.308,.063)
   box('wellCopper',.341*s,1.416,-.336,.011,1.212,.032)
 }
 box(dark,0,2.009,-.331,.743,.067,.112)
 box(silver,0,2.044,-.345,.793,.018,.129)
 box(dark,0,2.069,-.345,.816,.036,.134)
 // Contours of the two figures. Slopes at the border of the bronze
 // catch the overhead light when one walks past the cistern.
 let field=[[[.016,.318],[.066,.399],[.132,.473],[.279,.463],[.36,.388],[.45,.436],[.488,.388],[.391,.296],[.511,.172],[.441,.135],[.287,.055],[.122,.012],[.047,.025]],
 [[.401,.564],[.456,.634],[.53,.71],[.619,.786],[.586,.841],[.538,.905],[.588,.974],[.71,.994],[.78,.958],[.86,.874],[.962,.72],[.913,.625],[.904,.357],[.945,.15],[.801,.196],[.677,.09],[.608,.107],[.693,.328],[.621,.539],[.53,.554],[.511,.624],[.441,.54]]]
 function relief(s,t){
    let h=0
    for(let poly of field){
       let m=2,inside=false
       for(let i=0,j=poly.length-1;i<poly.length;j=i++){
          let [a,b]=poly[i],[c,d]=poly[j],u=c-a,v=d-b
          if((b>t)!==(d>t)&&s<u*(t-b)/v+a)inside=!inside
          let f=clamp(((s-a)*u+(t-b)*v)/(u*u+v*v))
          m=min(m,hypot((s-a-u*f)*.65,(t-b-v*f)*1.12))
       }
       h=max(h,clamp(.5+(inside?1:-1)*m*21))
    }
    let geom=h*h*(3-2*h)
    for(let [u,v] of [[.19,.537],[.702,.913]])geom+=.735*Math.exp(-309*((s-u)**2+2.6*(t-v)**2))
    return geom*.022
 }
 const [a,b,c,d]=tex(14,13,383,546)
 keepGrid(9,15,()=>grid(art,53,92,(s,t)=>{
     let e=.004
     let X=(relief(s-e,t)-relief(s+e,t))/(1.31*e),Y=(relief(s,t-e)-relief(s,t+e))/(2.315*e)
     return [[.66*(s-.5),.831+t*1.146,-.348+relief(s,t)],unit([X,Y,1]),mix(a,c,s),mix(b,d,t)]
 }))
 for(let [u,v] of [[.216,.888],[.112,.793],[.331,.822],[.24,.738]]){
    let x=.66*(u-.5),y=.831+v*1.146
    for(let i=0;i<8;i++){
       let a=tau*i/8
       tri(bronze,[x,y,-.339],[x+.018*sin(a-.28),y+.018*cos(a-.28),-.344],[x+.031*sin(a),y+.031*cos(a),-.344])
    }
 }
}

function sand(){
 // Curved votive tray in front of the relief.
 box(ash,0,.792,-.165,.729,.111,.322,'F')
 box('wellDust',0,.85,-.164,.691,.022,.292)
 panel(art,0,.807,.001,.727,.109,.15,tex(9,565,690,685))
 for(let s of [-1,1]){
    box(stone,s*.356,.842,-.159,.018,.06,.331)
    box(white,s*.355,.873,-.159,.024,.008,.335)
    box(white,0,.809+s*.057,.001,.739,.012,.021)
 }
 for(let [u,h,z] of [[.105,.151,-.117],[.171,.196,-.074]]){
    cyl('angelLinen',u,.861,z,.007,h,9)
    cyl(dark,u,.861+h,z,.0017,.012,6)
    group(u,h+.865,z,0,()=>{
       cast('angelLamp',[[0,.002],[.003,.005],[.012,.007],[.026,.004],[.047,.0008]],9,true)
       halo(0,.018,.006,.128,[1,.486,.175],.826)
       lamp(0,.033,.011,.027,.051,[1,.486,.174])
    })
 }
}
function canopy(){
 profile(cut,0,0,0,[[2.357,.665],[2.389,.668],[2.423,.666],[2.434,.682],[2.462,.682],[2.49,.671],[2.5,.69],[2.531,.689],[2.543,.711],[2.564,.708],[2.671,.717],[2.691,.739],[2.7,.735],[2.706,.736]],56)
 for(let [y,r,d,m] of [[2.432,.687,.031,ash],[2.487,.681,.014,stone],[2.515,.716,.035,ash],[2.678,.727,.019,white],[2.706,.746,.026,ash],[2.753,.778,.021,white],[2.772,.795,.039,ash],[2.794,.802,.021,stone]]){
    tube(m,0,y,0,r-.008,r,d,64,'T')
    skin(()=>disk(m,0,y,0,r-.008,64,false,r-.05))
 }
 strip(2.54,2.68,.718,4,[7,902,694,996])
 // Repeated recessed dentils on the underside of the outer lip.
 ring(0,2.719,0,.733,36,(i)=>{
    box(ash,0,.014,.012,.101,.042,.131,'T')
    box(cut,0,.023,.064,.079,.033,.053,'T')
    box(stone,0,.037,.047,.094,.026,.106,'T')
    box('wellRoll',0,-.008,.021,.049,.005,.051)
    box(stone,0,.053,.058,.076,.018,.092)
    sphere(white,0,.066,.063,.014,7,4)
    if(i%3===0)group(0,-.161,-.017,0,()=>acanthus(ash,.112,.071,.023))
 })
 for(let f of [-1,1])for(let t of [-1,1]){
    group(.449*f,0,.367*t,atan2(.449*f,.367*t),()=>{
       box(ash,0,2.39,.018,.242,.063,.25)
       box(stone,0,2.425,.031,.263,.026,.234)
       box(ash,0,2.473,.018,.238,.081,.232)
       box(ash,0,2.525,.025,.265,.031,.243)
       box(white,0,2.799,.041,.293,.034,.421)
       box(ash,0,2.773,.09,.298,.025,.302)
       for(let j of [-1,1])box(cut,j*.115,2.768,.18,.041,.06,.108)
    })
 }
 // Dark interior of the little rotunda, receding to a suspended light.
 disk(cut,0,2.365,0,.665,48,false,.441)
 profile('wellRoll',0,0,0,[[2.34,.461],[2.372,.443],[2.384,.451],[2.43,.463],[2.461,.452],[2.473,.464],[2.497,.473],[2.534,.461]],42,0,tau,true)
 disk(dark,0,2.524,0,.479,44,false)
 rod(dark,[0,2.51,0],[0,2.246,0],.006,6)
 group(0,2.031,0,0,()=>{
    cast(bronze,[[0,.003],[.033,.014],[.05,.011],[.091,.039],[.117,.044],[.124,.048],[.149,.068],[.211,.107],[.23,.094],[.24,.112],[.252,.091],[.289,.051],[.319,.043]],21,true,.103)
    cyl(B,0,.124,0,.062,.013,15,'')
    ring(0,.153,0,.069,9,()=>ellipsoid(B,0,.043,0,.018,.044,.022,7,4))
 })
 // Cap, pearl finial and a cross with metal trim.
 group(0,2.806,0,0,()=>{
    disk(ash,0,-.01,0,.77,54,false,.38)
    cast(white,[[-.014,.719],[.011,.694],[.038,.629],[.087,.556],[.154,.472],[.204,.382],[.234,.302],[.261,.237],[.281,.204],[.306,.184],[.311,.191],[.324,.182],[.363,.139],[.407,.13],[.428,.106],[.45,.103],[.458,.121],[.471,.114],[.481,.073]],48,true)
    ring(0,.317,0,.179,17,()=>{
       rod(ash,[0,0,.012],[0,.104,-.066],.008,6)
       ellipsoid(stone,0,.042,-.023,.031,.057,.019,8,5)
    })
    cast('wellLead',[[.472,.079],[.513,.071],[.54,.082],[.586,.079],[.611,.052],[.683,.048],[.721,.038],[.754,.042],[.783,.028]],20,true)
    sphere(silver,0,.767,0,.063,17,9)
    box('wellLead',0,1.036,0,.059,.497,.041)
    box('wellLead',0,1.123,0,.387,.061,.044)
    for(let f of [-1,1]){
       let z=f*.026
       box(white,0,1.036,z,.055,.477,.013)
       box(white,0,1.124,z,.386,.054,.014)
       for(let t of [-1,1]){
          let x=t*.024
          box(A,x,1.04,f*.031,.0038,.47,.008)
          box(A,0,1.125+x,f*.031,.381,.0038,.008)
       }
       for(let [n,a] of [[.171,1.123],[-.171,1.123],[0,.894],[0,1.123],[0,1.283]]){
          ellipsoid(white,n,a,z,.051,.052,.022,14,7)
          ellipsoid(A,n,a,z*1.5,.039,.039,.011,11,6)
          ellipsoid(n===0&&a===1.123?bronze:silver,n,a,z*1.81,.029,.029,.009,9,5)
       }
    }
 })
}
export function well(){
 group(wellU,bapt.y,wellV,-PI/2,()=>{
    curb()
    for(let s of [-1,1]){
        shaft(.452*s,.349,true)
        shaft(.452*s,-.316,false)
    }
    wellBack()
    sand()
    canopy()
 })
}

