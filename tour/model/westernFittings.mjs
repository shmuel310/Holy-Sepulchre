import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {churchXZ,chapelUV,bapt,james,forty,gateV,gateU,wellU,wellV,jamesDoor,fortyDoor,divergence,wingYaw,intoForty} from './westernFrame.mjs'

import {fabric} from './courtKit.mjs'
import {sample,cast,scroll} from './greekLights.mjs'
import {photograph} from './westernJohn.mjs'
const g='chRim',p='chGlint',gold='chDeepGilt',v='chPearl',bronze='chBronze',patina='wellDark',brass='chBrushed'
const white='chIvory',W='chOak',E='chEdge',D='chPulpit',B='chHoney',R='chCabinet',black='chEbony',grainy='chBuff'
const sprout='chGreen',flower='chPetal',pot='chPlanter'
// Flat bench and the standing stalls in the two side chapels.
export function bench(x,y,z,a,length=1.94,seat=.477,high=.856,d=.329,m=B,M=W){
 group(x,y,z,a,()=>{
    box(m,0,seat-.021,-.011,length,.042,d+.052)
    box(M,0,seat-.083,.112,length-.082,.081,.043)
    box(M,0,seat-.078,-.093,length-.075,.081,.034)
    for(let k of [-1,1]){
       let u=(length-.139)*k*.5
       box(m,u,(seat-.032)*.5,.118,.052,seat-.032,.056)
       let Z=v=>-.172-.087*(v/seat-1)
       rod(M,[u,0,Z(0)],[u,high,Z(high)],.038,4,.031,true)
       box(M,u,.186,.003,.041,.044,.241)
    }
    box(M,0,.162,.008,length-.121,.049,.033)
    box(M,0,(high+seat)*.5,-.195,length-.111,.05,.037)
    box(m,0,high-.034,-.221,length-.076,.079,.047)
 })
}
export function stalls(x,y,z,a,n,step=.461,H=1.438,theme=0){
 group(x,y,z,a,()=>{
    const w=n*step,T=theme===0?W:theme===1?'chEbony':'chCabinet',U=theme===0?B:theme===1?'chBuff':'chPulpit'
    let base=.124
    box(black,0,base*.5,-.081,w+.071,base,.86,'B')
    box(theme?T:'wellShade',0,base,-.081,w+.081,.021,.866,'B')
    box(U,0,H+.029,-.413,w+.049,.057,.129)
    box(T,0,H-.025,-.432,w+.055,.072,.08)
    for(let j=0;j<n;j++){
       let v=(j-(n-1)*.5)*step
       let h=rand(.982,1.01)
       tint(h,()=>{
          box(T,v,H*.545,-.428,step-.016,H*.904,.033,'TB')
          box(U,v,.544,-.269,step-.026,.035,.311)
          box(T,v,.516,-.257,step-.033,.058,.063)
          box(U,v,.918,-.406,step-.012,.049,.024)
          box(T,v,.163,-.277,step-.024,.052,.046)
          box(T,v,.906,-.375,step-.035,.051,.05)
          if(theme){
             box(U,v,1.089,-.395,step*.773,.638,.023)
             box(T,v,1.078,-.381,step*.677,.571,.022)
             box(U,v,.511,-.065,step*.86,.05,.129)
          }
       })
    }
    // S-shaped arm rest, rounded by the hand. Each stall shares
    // a cheek with its neighbour.
    for(let j=0;j<=n;j++){
       let u=(j-n*.5)*step
       box(U,u,.765,-.235,.024,1.26,.355,'TB')
       box(T,u,.762,-.173,.04,1.262,.041)
       rod(U,[u,.13,-.055],[u,H,.064],.032,4,.028)
       box(T,u,.915,-.078,.028,.046,.124)
       box(U,u,.542,-.104,.027,.116,.161)
       let f=t=>[u,H-.078+.034*cos(tau*t+.092)+.049*pow(t,5),mix(-.441,.14,t)]
       scroll(U,f,t=>.036-.008*t+.019*pow(t,5),13,6,true)
       for(let i of [-1,1]){
          let F=t=>[u+.009*i,H-.133+.053*t*cos(6.74*t),.118-.045*t*sin(6.74*t)]
          scroll(T,F,.012,11,4)
       }
    }
 })
}
function cabinet(x,y,z,w=.873,a=0,h=1.067){
 group(x,y,z,a,()=>{
    box(black,0,.029,0,w-.019,.059,.449)
    box(R,0,.5*h,-.005,w-.035,h-.093,.399)
    for(let j of [-1,1]){
       for(let i of [-1,1])box(D,j*(w*.5-.052),.501*h,.2*i,.062,h-.102,.038)
       for(let t of [.128,h*.629,h-.113])box(grainy,0,t,.215*j,w-.142,.044,.036)
       box(D,0,h*.51,.21*j,.054,h-.186,.043)
    }
    box(R,0,h-.059,0,w+.024,.049,.476)
    box('chPulpit',0,h-.021,0,w+.042,.028,.488)
    box(R,0,h,0,w+.047,.019,.485)
 })
}
// The close view of the icon stand records both the carved lower
// panel and the sloping board in front of the small icon.
export function shrine(x,y,z,a){
 group(x,y,z,a,()=>{
   const tex=photograph(891,451,1189,935)
   box(black,0,.386,0,.403,.751,.412)
   box(D,0,.086,0,.429,.059,.437)
   for(let j=0;j<4;j++){
      group(0,0,0,PI/2*j,()=>{
        panel('westIcons',0,.427,.212,.379,.664,.121,tex)
        for(let v of [-.179,.18])box(grainy,v,.423,.225,.017,.684,.028)
        for(let h of [.112,.755])box(grainy,0,h,.213,.398,.027,.03)
        for(let k of [-1,1]){
           scroll(D,t=>[k*.11*sin(PI*t),.419+.154*cos(PI*t),.217],.009,14,5)
           let u=k*.057
           for(let i of [-1,1])scroll(grainy,t=>[u+i*.035*sin(PI*t),.651+.042*cos(PI*t),.227],.007,8,4)
        }
      })
   }
   box(grainy,0,.791,0,.445,.049,.446)
   const pt=(x,v)=>[x,.819+v*.173,.189-v*.346]
   quad('westIcons',pt(-.18,0),pt(.18,0),pt(.18,1),pt(-.18,1),.13,photograph(637,568,875,756))
   for(let k of [-1,1]){
      rod(grainy,pt(k*.19,0),pt(k*.19,1),.022,5)
      sphere(D,.186*k,.847,.192,.026,8,4)
      quad(black,[.188*k,.812,-.169],pt(.188*k,1),pt(.188*k,0),[.188*k,.792,.17])
      box(black,k*.168,1.244,-.182,.046,.903,.094)
      for(let s of [-1,1])box(grainy,k*.167+s*.016,1.228,-.124,.008,.759,.013)
      rod(D,[.173*k,1.424,-.189],[.206*k,1.713,.173],.029,6)
   }
   box(black,0,.926,-.173,.38,.146,.038)
   box(D,0,1.25,-.143,.349,.521,.037)
   panel('westIcons',0,1.25,-.121,.328,.483,.104,photograph(891,12,1189,436))
   box(D,0,1.687,0,.427,.04,.425)
   box(grainy,0,1.714,0,.472,.021,.471)
   for(let i of [-1,1]){
      scroll(D,t=>[.166*i*(1-t),1.717+.172*t+.018*sin(tau*t),.021],.019,11,4)
      scroll(D,t=>[.113*i*(1-t),1.717+.143*t,.021],.014,9,4)
   }
   sphere(D,0,1.887,.019,.036,9,6)
   sphere('chBronze',0,1.914,.02,.018,8,5)
 })
}
export function geranium(x,y,z,s=1,mixed=true){
 group(x,y,z,rand(0,6),()=>{
    tube(pot,0,.011,0,.054*s,.082*s,.105*s,13,'T')
    cyl('chRose',0,.101*s,0,.087*s,.016*s,16)
    disk('chDark',0,.118*s,0,.076*s,14)
    let k=mixed?9:14
    ring(0,.121*s,0,.015*s,k,j=>{
       let w=s*rand(.021,.043),r=s*rand(.082,.172)*(mixed?.856:1.424),h=rand(.057,.152)*s
       let c=mixed?.168:rand(.039,.377)
       const pt=(u,v)=>[u*w*pow(max(0,sin(v*PI)),.527)*(1+.157*sin(17*v)),h*sin(v*.757*PI)-c*s*v*v*(mixed?.356:1.187)-.011*u*u,r*v]
       tint([rand(.61,1.152),rand(.67,1.142),rand(.64,1.238)],()=>{
         for(let f of [false,true])fabric(sprout,3,6,(u,v)=>pt(2*u-1,v),([x,y,z],u,v)=>[x,z],f)
       })
       if(j%3===0&&mixed){
          let m=j===6?'chIvory':flower,X=rand(-.064,.065)*s,Y=rand(.108,.203)*s,Z=rand(.018,.081)*s
          rod(sprout,[0,.001,0],[X,Y,Z],.002,5)
          for(let v=0;v<8;v++)ellipsoid(m,X+s*.014*sin(2.4*v),Y+.013*s*cos(2.4*v),Z+s*.012*sin(4.3*v),.012*s,.012*s,.014*s,6,3)
       }
    })
 })
}

function corner(){
 group(5.224,bapt.y,31.147,0,()=>{
   // The trough and loose, roughly cylindrical block on its back
   // edge are modelled after the photographs. Whether either was
   // used for baptism is a separate historical question.
   windowArch(.082,.741,.006,.658,1.784,{m:'chLime',glass:'chGlass',q:0,nx:4,trim:.132,gridMat:'chRail'})
   for(let i of [-1,1])box('chRail',.084+.248*i,1.497,.076,.035,1.333,.055)
   for(let i=0;i<9;i++)box('chRail',.082,.953+.142*i,.073,.65,.015,.039)
   box('chRail',.084,2.043,.054,.662,.055,.061)
   let R='baptPaving'
   box(D,.834,1.891,.06,.776,1.211,.026)
   panel('westIcons',.834,1.891,.078,.77,1.207,.161,photograph(12,12,620,936))
   let T='baptCurb'
   box(T,-.038,.105,.405,1.368,.166,.721)
   box(R,-.033,.259,.135,1.332,.491,.169)
   for(let i of [-1,1]){
      box(R,-.032+.618*i,.271,.466,.146,.521,.62)
      box(T,-.034+.616*i,.509,.584,.147,.048,.383)
   }
   box('baptPaving',-.031,.254,.754,1.357,.491,.136,'F')
   panel('westIcons',-.031,.257,.824,1.351,.477,.231,photograph(11,957,516,1188))
   for(let j=0;j<11;j++){
      let x=(j-5)*.123-.031
      tint(rand(.888,1.077),()=>box('baptPaving',x,.496,.763,.124,rand(.019,.047),.123))
   }
   for(let j=0;j<3;j++){
      let x=(j-1)*.421-.039
      group(x,0,.239,.133*(j-1),()=>box('baptPaving',0,.531,0,.43,.077,.39))
   }
   for(let i of [-1,1]){
      group(i*.227-.017,.57,.236,.215*i,()=>{
         cyl(T,0,.004,0,.208,.391,20)
         let [x,y,a,b]=photograph(535,956,733,1188)
         grid('westIcons',40,6,(u,v)=>{
            let h=u*tau,w=v*.416+.009*sin(h*8)*v,R=.217+.009*sin(12*h+2*v)+.012*cos(17*h-3*v)
            return [[R*sin(h),w,R*cos(h)],unit([sin(h),.135*sin(17*h+v),cos(h)]),mix(x,a,.5+.494*sin(4*PI*u)),mix(y,b,v)]
         })
         cylinderLip(T)
      })
   }
   function cylinderLip(m){
      disk(m,0,.417,0,.212,24,true,.144)
      tube(m,0,.312,0,.144,.144,.104,20,'',0,tau,true)
      disk('baptEarth',0,.321,0,.145,20)
   }
   shrine(-.911,0,.848,.251)
   geranium(-.498,.581,.276,.866)
   geranium(.325,.977,.263,1.051)
   geranium(-.207,.975,.32,1.217,false)
   geranium(.591,.579,.313,.894)
   geranium(-.489,.448,.216,.912,false)
   bench(1.552,0,.382,0,1.525,.393,.826,.302)
 })
}
function lampArm(r,h,u,lit){
 let body=t=>[0,.062+h*(t+.131*sin(2*t*PI+.27)-.039),r*(.11+.89*t+.059*sin(2*t*PI))]
 scroll(bronze,body,.012,18,5,true)
 for(let i=0;i<2;i++){
    let R=u*(i?.8:1.053),x=i?.257:.656
    for(let j of [-1,1]){
        let pt=t=>[j*((j+i)*.004+.008*sin(t*2.521)),h*x+R*t*sin(7.281*t+1.581)*j+.053,r*(i?.309:.725)+R*t*cos(7.281*t+1.581)]
        scroll(i?bronze:patina,pt,t=>.0048+.0031*t,14,5)
        sphere(brass,...pt(0),.009,6,4)
    }
 }
 let [x,y,z]=body(1)
 group(x,y,z,0,()=>{
   cast(bronze,[[-.048,.005],[-.033,.016],[-.026,.01],[-.023,.026],[-.009,.047],[-.004,.078],[.002,.088],[.011,.084],[.004,.034],[.021,.022],[.032,.028],[.044,.027],[.059,.023],[.067,.026]],12,true)
   cyl(brass,0,.067,0,.026,.011,10,'T')
   cyl('chIvory',0,.077,0,.016,.063,8,'T')
   ellipsoid(lit?'spot':'chIvory',0,.147,0,.023,.059,.023,8,5)
 })
}
export function oldChandelier(x,y,z,top,lit=false){
 group(x,y,z,.071,()=>{
   let k='chBronze'
   cast(bronze,[[0,.006],[.018,.015],[.026,.024],[.035,.021],[.041,.033],[.048,.023],[.061,.037],[.066,.031],[.077,.042],[.093,.042],[.104,.054],[.13,.063]],16)
   ellipsoid(bronze,0,.205,0,.117,.114,.117,18,11)
   cast(bronze,[[.27,.043],[.298,.06],[.302,.064],[.308,.062],[.319,.039],[.338,.031],[.361,.037],[.388,.024],[.418,.034],[.425,.028],[.449,.047],[.463,.031],[.524,.022],[.548,.032],[.565,.029],[.601,.041],[.61,.058],[.632,.054],[.649,.035],[.693,.027],[.717,.036],[.741,.019],[.804,.013],[.852,.028],[.883,.015],[.896,.038],[.943,.019],[.991,.013]],17,true)
   ring(0,.241,0,.017,10,()=>lampArm(.493,.145,.082,lit),.324)
   ring(0,.524,0,.007,7,()=>lampArm(.343,.193,.069,lit),-.127)
   for(let a of [.326,.451,.628,.891])cyl(brass,0,a,0,a>.5?.046:.049,.007,13)
   rod(patina,[0,.979,0],[.028,top-y,.002],.009,5)
   for(let j=0;j<8;j++){
      let h=.964+j*.057
      let X=sin(PI/2*j+.061),Z=cos(PI/2*j+.061)
      scroll(j%2===0?brass:bronze,t=>[X*.017*cos(tau*t),h+.043*sin(tau*t),Z*.017*cos(tau*t)],.004,12,4)
   }
   scroll('chBird',t=>[.032+.011*sin(16*t),.692+t*(top-y-.671),.024*cos(16*t)],.009,37,5,true)
   if(lit)lamp(0,.703,0,1.98,.523,[1,.769,.473])
 })
}
function foot(g0){
 let P=t=>[0,.156*pow(t-1,2)+.009+.034*sin(PI*t),.046+.171*t]
 scroll(g,P,t=>.025+.006*cos(2*t*PI),11,6,true)
 ellipsoid(g0,0,.027,.205,.036,.021,.048,9,4)
 for(let s of [-1,1]){
    scroll(g0,t=>[s*(.021+.013*sin(t*PI)),.086+.037*t*sin(6.27*t-.079),.131+.047*t*cos(6.27*t-.079)],.006,11,4)
 }
}
export function votive(x,y,z,height=1.113,lights=4,red=false){
 // Triangular foot with three cast legs, slender stem, open basket,
 // pierced lip, sand and individually varied tapers.
 group(x,y,z,rand(-.37,.13),()=>{
   const H=height-.002
   ring(0,0,0,0,3,()=>foot(p))
   cast(g,[[.065,.049],[.113,.054],[.14,.096],[.155,.086],[.164,.072],[.203,.052],[.235,.062],[.245,.054],[.3,.034],[H-.458,.029],[H-.411,.046],[H-.38,.06],[H-.362,.031],[H-.359,.045],[H-.324,.073],[H-.311,.056],[H-.292,.038],[H-.268,.042],[H-.227,.028],[H-.185,.041],[H-.144,.076],[H-.121,.112]],14,true,.09,7)
   for(let i of [.163,.227,H-.347,H-.309]){
      cyl(p,0,i,0,.065,.011,10)
   }
   for(let k=0;k<6;k++){
      let a=k*PI/3
      scroll(p,t=>[.033*cos(a+t*3.964),mix(.259,H-.432,t),.033*sin(a+t*3.964)],.0047,9,4)
   }
   ring(0,H-.342,0,.015,8,()=>{
      let pt=t=>[0,.249*t,.028+t*.17+.016*sin(PI*t)]
      scroll(g,pt,t=>.011+.005*sin(t*6),10,5,true)
      scroll(p,t=>[0,.159+.052*t*cos(6.794*t),.119+.047*t*sin(6.794*t)],.006,10,4)
   })
   cast(g,[[H-.142,.105],[H-.131,.122],[H-.103,.176],[H-.096,.217],[H-.081,.226],[H-.074,.215],[H-.052,.214],[H-.022,.226],[H-.011,.217],[H,.229],[H+.006,.226],[H+.003,.206],[H-.044,.195]],24,true)
   ring(0,H-.082,0,.211,18,i=>{
      let pt=t=>[.031*sin(t*PI),t*.071,.006+.013*sin(t*3.1415)]
      scroll(p,pt,.0058,7,4)
      if(i%2===0)sphere(v,0,.012,.008,.009,6,3)
   })
   disk('wellDust',0,H-.014,0,.214,20)
   ring(0,H-.013,0,.11,lights,()=>{
      let x=rand(-.021,.026),h=rand(.112,.203)
      if(red){
        cast('glassRuby',[[0,.02],[.079,.04],[.103,.039]],9)
        h=.125
      }
      cyl('wellLip',x,0,0,.0071,h,7)
      ellipsoid('flame',x,h+.015,0,.009,.026,.009,7,4)
      sphere('spot',x,h+.009,0,.007,6,4)
      halo(x,h+.012,0,.069,[1,.461,.174],.54)
   })
   lamp(0,H+.19,0,.073,.143,[1,.565,.261])
 })
}
export function johnFurniture(){
 tag('furnish',()=>{
   corner()
   stalls(11.087,.104,33.176,0,7,.438)
   stalls(10.717,.104,39.59,PI,5,.423)
   bench(10.407,.105,34.125,0,1.993,.482,.919,.281)
   bench(10.288,.099,38.81,PI,1.65,.486,.937,.273)
   cabinet(9.587,.114,37.859,.779,.034,.979)
   oldChandelier(10.135,2.801,35.602,7.513)
   for(let j=0;j<4;j++){
      votive(12.411+.019*j,.114,34.556+1.056*j,1.131,j===2?5:4)
   }
   lamp(10.642,3.117,38.671,1.252,.676,[1,.826,.679])
   // Indirect illumination through the opening and reflected light
   // from the pale western gallery. The oil lamps are local emitters.
   lamp(6.362,5.918,35.493,21.477,1.271,[1,.948,.922])
   lamp(5.383,2.943,34.517,2.445,.893,[1,.911,.809])
   lamp(7.307,2.731,38.312,3.129,.821,[1,.877,.761])
   lamp(5.474,2.898,31.903,1.125,.477,[1,.8,.633])
   lamp(11.059,4.116,35.611,6.996,1.215,[1,.88,.747])
   lamp(10.279,2.604,32.504,1.554,.66,[1,.923,.827])
   lamp(14.418,2.074,31.953,.573,.432,[1,.941,.871])
 })
}

