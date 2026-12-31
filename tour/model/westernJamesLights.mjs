import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {churchXZ,chapelUV,bapt,james,forty,gateV,gateU,wellU,wellV,jamesDoor,fortyDoor,divergence,wingYaw,intoForty} from './westernFrame.mjs'
import {stoneFace,dressed,bonds,stones,frieze,ashlar} from './westernStone.mjs'
import {fabric} from './courtKit.mjs'
import {sample,cast,scroll} from './greekLights.mjs'
import {indexedSurface} from './geom.mjs'
import {ShapeUtils,Vector2} from 'three'
const A='chRim',B='chDeepGilt',C='chCarving',D='chDark',E='chGlint',G='chVines',R='chRust',S='chPearl',T='chTeal',W='chIvory',V='chWash'
import {slab,flags} from './westernJohn.mjs'
import {eastConch} from './westernVault.mjs'
import {bench,oldChandelier,shrine,stalls,geranium,votive} from './westernFittings.mjs'
const F='jamesSky',P='jamesPaint',L='jamesPale',M='jamesBlue',I='jamesGilt',J='jamesWire',H='jamesHewn',U='jamesWedge',paint='jamesDay'
const oak='chOak',cherry='jamesWalnut',bronze='chBronze',steel='chSteel',iron='chIron',lo=james.y,gilt='chBrushed'
const N=james.n,Z=james.s,X=james.west,Y=james.east,axis=james.v,m='chLime',dark='jamesNear',floorMat='jamesBed',grey='baptAntique',bistre='jamesBrown'

import {tile} from './westernJamesArt.mjs'
// The photographs preserve both unlit and lit states and small changes
// in the suspension. Centres are set by repeated observations of the
// same drops in w1-21, 22, 25, 27, 28 and 02. The holes in the lower
// baskets are actual openings through to the opposite ribs.
const gold='jamesGold',honey='chGlint',old='chBrushed',warm='jamesCopper'
const point='jamesFire',shaded='vesselWarm',silver='jamesSilver',wood='chDark',metal='chIron'
const spiral=(m,x,y,z,r,t=1,b=.006,n=10,axis=0)=>{
 let path=a=>{
    let k=(-.18+1.154*a)*tau,v=r*(1-.831*a),u=cos(k)*v*t,w=sin(k)*v
    return axis?[x,y+w,z+u]:[x+u,y+w,z]
 }
 scroll(m,path,a=>b*(1.026-.319*a),n,4)
}
function ornament(m,h,r,n,p=0){
 ring(0,h,0,r,n,()=>{
    let e=rand(.911,1.135)
    // Cast acanthus points on the raised edge
    grid(m,4,3,(s,t)=>{
       let u=sin(PI*(t*.83+.17))*(s-.5)*.037*e,v=.069*t
       let z=.021*t+.012*sin(PI*t)+.007*sin(PI*2*s)
       return [[u,v,z],unit([-cos(PI*2*s)*.558,t*.62-.379,.91]),s*.039,t*.074]
    })
 },p)
}
function jewel(x,y,z,r,lit=true){
 ellipsoid(lit?point:shaded,x,y,z,r,r*2.476,r,8,5)
 if(lit)halo(x,y,z,r*5.51,[1,.682,.343],.526)
}
function band(y,r,R,n,phase=0,h=.127){
 cast(warm,[[y,r-.058],[y+.018,r],[y+.025,r-.006],[y+h-.016,R-.006],[y+h-.002,R+.004],[y+h,R-.011],[y+h-.018,R-.05]],max(18,n*2),true,.016,n)
 for(let i=0;i<2;i++){
    let a=i===1?R:r
    tube(honey,0,y+(h-.014)*i,0,a+.007,a+.007,.011,2*n)
 }
 ring(0,y+.013,0,(r+R)/2,n,i=>{
    let w=tau*(r+R)*.67/n
    let k=i%4===0?'pair':i%3?'badge':'leaf'
    let u=tile(k),tex=[u[0],mix(u[1],u[3],.31),u[2],u[3]]
    let ft=t=>mix(r,R,t)-(r+R)*.5+.012
    quad(k==='badge'?'jamesLamp':'jamesIcons',[-w/2,0,ft(0)],[w/2,0,ft(0)],[w/2,h-.024,ft(1)],[-w/2,h-.024,ft(1)],.144,tex)
    archBand(gold,0,h*.587,.013,w*.46,.008,.018,-.192,10)
    for(let t of [-1,1])rod(gold,[t*w*.485,0,ft(0)],[t*w*.485,.589*h,ft(.667)],.007,4)
    sphere(honey,0,.001,.021,.011,6,4)
    rod(gold,[.67*w,-.012,ft(0)],[.702*w,.911*h,ft(1)],.012,5,.008)
 },phase)
}
function relief(k,pt){
 let a=tile(k)
 fabric('jamesLamp',5,6,pt,([x,y,z],s,t)=>[mix(a[0],a[2],s),mix(a[1],a[3],t)])
}
function branch(j,r,y,lit=true){
 let m=j%2?gold:honey
 group(0,y,0,0,()=>{
    let a=r-.167
    let pts=[[0,.018,a],[0,-.034,a+.072],[0,-.064,r-.048],[0,-.038,r-.014],[0,.006,r]]
    scroll(gold,t=>sample(pts,t),t=>.01+.004*sin(PI*t),9,5,true)
    spiral(m,0,-.016,r-.08,.041,1,.006,9,1)
    group(0,0,r,0,()=>{
       cast(m,[[0,.011],[.012,.027],[.024,.024],[.029,.034],[.051,.039],[.067,.047],[.071,.041],[.06,.013]],9,true,.143,5)
       ornament(gold,.023,.024,5,.373*j)
       relief('flower',(s,t)=>[
          .087*(s-.5)*(.21+.86*sin(PI*t)),t*.142-.061,
          .027-.032*(1-t)**3+.022*sin(s*PI)
       ])
       for(let f of [-1,1]){
          scroll(warm,t=>[f*(.013+.043*sin(PI*t)),t*.123-.039,.029*t],.009,9,5)
          spiral(gold,.042*f,.002,.017,.028,f,.006,8)
       }
       cyl(honey,0,.067,0,.012,.026,7,'T')
       jewel(0,.116,0,.0197,lit)
    })
 })
}
function pendant(x,y,z,top,bright){
 group(x,y,z,.319,()=>{
    let h=1.807
    // Cross and fluted boss at the lower pole.
    let m=bright?gold:old
    group(0,.083,0,.397,()=>{
       for(let i=0;i<4;i++){
          let t=i*PI/2
          let pt=(u,v)=>[u*cos(t)+v*sin(t),v*cos(t)-u*sin(t),0]
          rod(gold,pt(0,.006),pt(0,.069),.009,6,.017,true)
          for(let s of [-1,1]){
             rod(A,pt(.018*s,.037),pt(.029*s,.067),.004,5,.009)
             sphere(A,...pt(.028*s,.057),.0089,7,4)
          }
       }
       ellipsoid('glassClaret',0,0,0,.019,.017,.021,7,5)
    })
    cast(m,[[.152,.006],[.189,.025],[.199,.031],[.203,.018],[.218,.027],[.227,.047],[.248,.069],[.287,.078],[.316,.079],[.329,.053]],23,true,.095,11)
    // Reticulated basket made of alternating forks, feathers and
    // curved outriggers with outward-pointing small pear lamps.
    ring(0,0,0,0,8,j=>{
       let at=t=>[0,.307+.516*t,.061+.41*sin(1.24*t)]
       let p=[at(0),[0,.361,.22],[0,.427,.313],[0,.536,.386],[0,.656,.431],at(1)]
       scroll(gold,t=>sample(p,t),t=>.018-.007*t,12,5,true)
       for(let sign of [-1,1]){
          scroll(j%2?A:gold,t=>{
             let [u,v,w]=sample(p,t)
             return [u+sign*(.003+t*.168)*sin(PI*t*.923),v+.03*sin(t*tau),w-.047*t*t]
          },.009,13,5)
          for(let k=0;k<2;k++){
             let y=.435+k*.115,r=.373+k*.045
             spiral(gold,sign*(.05+k*.02),y,r,.044,sign,.0068,11)
          }
       }
       group(0,.53,.377,0,()=>{
          rod(warm,[0,0,.021],[0,-.049,.106],.016,7,.036,true)
          rod(point,[0,-.047,.101],[0,-.113,.204],.015,7,.007,true)
          ellipsoid(point,0,-.094,.153,.023,.026,.04,7,4)
          halo(0,-.093,.157,.099,[1,.691,.448],.385)
       })
       for(let t of [.307,.386,.464,.542]){
          let [x,y,z]=sample(p,t)
          ellipsoid(j%2===1?R:gold,x,y,z,.012,.021,.019,6,3)
       }
       group(0,.622,.377,0,()=>{
          // Breastplate below the central ring.
          ellipsoid(warm,0,0,0,.133,.101,.027,9,6)
          // Match the breadth of the eagles in the downward view.
          // Keep their outlines and the apertures beneath them in relief.
          relief('eagle',(s,t)=>[
             .222*(s-.5)*(.941+.083*sin(t*PI)),
             -.087+.189*t+.037*t*t*(1-cos(tau*s+.06))*(-.492),
             .061+.012*sin(t*PI)*sin(s*PI)-.059*pow(1-t,3)-.032*(s-.5)**2
          ])
          relief('fill',(s,t)=>[
             (.11+.114*t)*(s-.5),-.233+t*.149,-.19+.216*t+.051*sin(PI*t)
          ])
          for(let t of [-1,1]){
             let curve=s=>[t*(.066+.026*sin(.831*PI*s)),-.22+.134*s,-.132+.148*s+.029*sin(PI*s)]
             scroll(gold,curve,.0086,10,5)
             spiral(warm,.059*t,-.072,.046,.036,t,.009,12)
             spiral(gold,.119*t,.054,.029,.043,t,.008,13)
             rod(A,[.103*t,-.051,.043],[.101*t,.061,.049],.007,6,.011)
          }
          for(let f of [-1,1])for(let l=0;l<4;l++){
             rod(gold,[.023*f,-.053,0],[f*(.051+.016*l),.073-.013*l,.016],.012,4,.021)
          }
          sphere(j%2?point:shaded,0,-.041,.086,.022,7,5)
       })
    })
    tube('chWine',0,.449,0,.164,.237,.166,21,'')
    tube('chBronze',0,.655,0,.372,.386,.084,20,'')
    cast(warm,[[.262,.027],[.392,.049],[.408,.042],[.441,.061],[.574,.044],[.605,.098],[.776,.116],[.875,.093],[.947,.043],[1.036,.028],[1.118,.063],[1.202,.044],[1.285,.038],[1.326,.069],[1.391,.055],[1.488,.018],[1.572,.032],[1.663,.022],[1.731,.012],[1.804,.015]],16,true,.062)
    for(let t of [.512,.862,1.319])cyl('glassClaret',0,t,0,t>.9?.061:.074,.072,12,'T')
    band(.721,.414,.392,16,.098,.154)
    band(1.017,.252,.233,12,.036,.117)
    for(let [n,y,r,p] of [[16,.844,.559,.031],[10,1.119,.392,.165],[6,1.341,.237,.367]]){
       ring(0,0,0,0,n,j=>branch(j,r,y,bright||j%3!==1),p)
    }
    // Chain spans. Model the wide oval links separately in the lower
    // stretch. The long suspension is supported from the vault.
    ring(0,0,0,0,4,j=>{
      let D=[0,.841,.414],M=[0,1.784,.063]
      rod(gilt,D,M,.0068,5)
      for(let i=0;i<19;i++){
         let a=i%2===0?0:1.43
         scroll(i%2?gold:honey,t=>{
           let [x,y,z]=interp(D,M,(i+.5+.657*cos(tau*t))/19)
           let u=.0098*sin(tau*t)
           return [u*cos(a),y+u*sin(a)*.36,z+u*sin(a)]
         },.0033,8,4)
      }
    },.517)
    cast(honey,[[1.754,.025],[1.768,.095],[1.791,.102],[1.838,.099],[1.85,.067],[1.869,.038],[1.907,.014]],17,true,.074,7)
    rod(metal,[0,1.839,0],[0,top-y,0],.009,5)
    scroll(gilt,t=>[.014*sin(t*28),1.872+t*(top-y-1.879),.012*cos(t*28)],.0048,36,4)
    for(let s of [-1,1])lamp(0,1.053,.438*s,bright?1.738:1.324,.586,[1,.677,.331])
    lamp(.126,.081,.076,1.279,.587,[1,.831,.563])
    lamp(.121,1.547,.015,1.273,.668,[1,.771,.393])
 })
}

// Flatter silver fittings between the gilt baskets. The sphere on
// the western one is opaque in the photographs and the other reflects
// the room as a yellow metallic surface.
function branches(x,y,z,opal=true,top=9.85){
 const m=opal?'chBrushed':silver,b=opal?A:gilt,k=opal?.398:.479
 group(x,y,z,.176,()=>{
    if(!opal)rod('chIron',[0,-.294,0],[0,-.094,0],.014,9)
    sphere(opal?'jamesOpal':gold,0,0,0,.113,16,10)
    cyl(gilt,0,.101,0,.034,.023,12)
    cast(m,[[.125,.016],[.205,.009],[.207,.026],[.233,.034],[.261,.026],[.282,.042],[.29,.061],[.303,.036],[.319,.038],[.358,.096],[.449,.121],[.461,.137],[.502,.12],[.509,.162],[.524,.163],[.559,.063],[.572,.036],[.592,.023]],17,true,.058,6)
    if(!opal)cast(silver,[[.536,.028],[.714,.043],[.735,.058],[.761,.038],[.797,.04],[.81,.03],[.832,.053],[.913,.025],[.986,.04],[1.027,.015],[1.131,.028],[1.179,.008]],13,true)
    let tier=(h,r,n)=>{
       ring(0,h,0,0,n,j=>{
          scroll(m,t=>[0,t*.093-.127*sin(PI*t),.062+(r-.067)*t],.012,13,5,true)
          for(let u of [.33,.56,.789])spiral(m,0,.076*u-.071,r*u,.046,u>.43?1:-1,.0068,10,1)
          group(0,.094,r,0,()=>{
             cast(m,[[0,.014],[.018,.028],[.048,.043],[.062,.055],[.07,.038],[.084,.043],[.092,.073],[.104,.079],[.111,.041],[.113,.009]],11,true,.085,4)
             cyl(b,0,.112,0,.021,.082,7)
             jewel(0,.211,0,.019,!opal&&j%4!==1)
          })
       })
    }
    tier(.342,k,opal?5:8)
    if(!opal)tier(.697,.298,5)
    let v=opal?1.337:1.506
    ring(0,0,0,0,3,()=>rod(gilt,[0,.464,k*.803],[0,v,.018],.006,5))
    cast(b,[[v-.036,.012],[v-.029,.08],[v,.087],[v+.027,.057],[v+.05,.019]],12)
    rod(metal,[0,.517,0],[0,top-y,0],.0078,5)
    lamp(-.071,.596,.054,opal?.526:1.196,.517,[1,.764,.462])
 })
}
function altarRow(){
 group(12.591,.266,axis,-PI/2,()=>{
   for(let i=0;i<7;i++){
      let x=[-2.411,-2.037,-.821,-.206,.917,1.794,2.5][i]
      let h=1.82+sin(3*i)*.047
      group(x,h,.118+i%2*.059,0,()=>{
        let m=i%2?gilt:silver
        // pierced silver lamp, goblet and upper porcelain egg
        cast(m,[[-.111,.004],[-.097,.026],[-.073,.014],[-.013,.049],[.011,.078],[.028,.076],[.034,.089],[.058,.066],[.091,.046],[.093,.083],[.107,.088]],13,true,.071,5)
        tube(i%3===1?'glassRuby':'glassHoney',0,.077,0,.046,.062,.137,12,'T')
        sphere('glassCream',0,.208,0,.023,7,4)
        ring(0,.141,0,.056,8,()=>ellipsoid(m,0,0,0,.011,.056,.014,6,3))
        ring(0,0,0,0,3,()=>rod(gilt,[0,.071,.098],[0,.518,0],.0044,4))
        rod(gilt,[0,.491,0],[0,2.796-h,0],.0057,5)
        ellipsoid('chPearl',0,.602,0,.053,.064,.052,9,6)
        for(let k of [.547,.631,.671])cyl(B,0,k,0,.036,.009,9)
        halo(0,.229,.034,.07,[1,.558,.154],.109)
        if(i%2===1)lamp(0,.248,.061,.172,.207,[1,.632,.238])
      })
   }
 })
}
export function jamesLights(){
 pendant(7.324,2.284,44.672,10.16,true)
 pendant(10.11,2.284,44.626,10.16,true)
 branches(5.967,2.342,44.655,true,4.28)
 branches(8.709,2.292,44.661,false,10.152)
 oldChandelier(3.335,2.529,44.691,4.189,false)
 oldChandelier(-.051,2.412,44.672,4.31,false)
 altarRow()
}

