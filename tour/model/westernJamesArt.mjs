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

import {sheets} from './jamesSheets.mjs'
import {chart,rose,flute,scrollwork} from './westernScreens.mjs'
const ch='jamesCarvings',ji='jamesIcons'
const art=k=>sheets[ji][2][k]?ji:sheets[ch][2][k]?ch:'jamesLamp'
export function tile(k,pad=1.4){
 let [w,h,Q]=sheets[art(k)], [a,b,c,d]=Q[k]
 return [(a+pad)/w,1-(d-pad)/h,(c-pad)/w,1-(b+pad)/h]
}
function portrait(k,x,y,z,w,h,pad=1.4){
 panel(art(k),x,y,z,w,h,.154,tile(k,pad))
}
function painting(k,x,y,z,w,h,m='chCabinet',s=.021,gold=true){
 let depth=min(w*.113,.051)
 group(x,y,z,0,()=>{
    box(D,0,0,-depth*.5,w+2*s,h+2*s,depth,'F')
    portrait(k,0,0,.002,w,h)
    for(let i of [-1,1]){
       box(m,(w+s)*i*.5,0,.007,s,h+s*2,.018,'K')
       box(m,0,(h+s)*i*.5,.007,w,s,.019,'K')
       if(gold){
          box(A,w*i*.5,0,.014,.006,h,.012,'K')
          box(A,0,h*i*.5,.014,w,.006,.012,'K')
       }
    }
 })
}
// The lower cloths and paintings have their own outlines. Trace the
// rounded edges on the image. Frames use the same centre of curvature.
function rounded(k,x,y,z,w,h,ratio=1,edge=.007,mat=D){
 const r=w*.5,u=h-r*ratio,t=tile(k)
 const a=art(k)
 let p=(s,v)=>[[x+r*s,y+v,z],[0,0,1],mix(t[0],t[2],.5+s*.5),mix(t[1],t[3],v/h)]
 grid(a,6,7,(s,t)=>p(s*2-1,t*u))
 grid(a,24,4,(s,t)=>{
    let A=PI*(1-s)
    return p(cos(A),u+r*sin(A)*ratio*t)
 })
 for(let d of [-1,1])box(mat,x+d*r,y+u*.5,z-.009,edge*2,u,.033,'K')
 box(mat,x,y,z-.007,w+.034,edge*2.34,.043,'K')
 scroll(mat,t=>[x+cos(PI*t)*r,y+u+sin(PI*t)*r*ratio,z],edge,31,6,true)
}
function galleryTrim(){
 // White wrought-iron gallery. A rail returns at right angles to meet
 // the octagonal pulpit on the north wall, over the doorway to St John.
 function rails(length,n,h){
    let step=length/n
    for(let j=0;j<n;j++){
       let x=step*(j+.5)
       for(let i of [-1,1]){
          let start=[x,h*.4,.009],end=[x+i*step*.5,h*.238,.009]
          for(let top of [0,1]){
             let y=top?h:0
             let sy=top?-1:1
             let v=(u,p)=>[x+i*u*step,y+sy*p*h,.009]
             let loop=(s)=>v(.254+(.263-.176*s)*cos((s*1.288+.506)*tau),.183+(.111-.081*s)*sin((s*1.288+.506)*tau))
             scroll(J,s=>v(.476*(1-s*s),.219+.126*s),.0088,6,4)
             scroll(J,loop,.0076,16,4)
             sphere(J,...loop(1),.013,5,3)
             rod(J,v(.108,.019),v(.386,.125),.008,4)
          }
       }
       let c=j%3===2?'chPearl':J
       for(let s of [-1,1])rod(c,[x,.349*h,.009],[x+.024*s,.414*h,.011],.008,5,.002)
    }
 }
 group(6.493,4.543,Z,PI/2,()=>rails(Z-N,18,.799))
 group(6.469,4.433,N+.751,0,()=>rails(.571,2,.814))
 group(7.031,4.433,N+.748,PI/2,()=>rails(.736,3,.821))
 for(let v of [N+.364,N+.976,Z-.429]){
    box('chRail',6.404,4.249,v,.148,.081,.092)
    rod('chRail',[6.472,4.507,v],[6.399,4.164,v],.019,6)
 }
 for(let i=0;i<22;i++){
    let z=N+.146+i*.254
    tint(rand(.671,1.19),()=>box('chPulpit',6.239,5.566,z,.196,.304,.226))
    box(steel,6.323,5.51,z,.098,.024,.224)
 }
}
// Five exposed panels on a tapered timber corbel. A turned metal tip,
// narrow projecting rails and tapered mouldings carry up to the box.
function pulpit(){
 group(7.646,.011,N+.039,0,()=>{
   cast(gilt,[[2.968,.022],[2.972,.061],[2.993,.071],[3.046,.065],[3.153,.068],[3.19,.077],[3.261,.089]],14,true)
   let h=4.433,y=3.211,r=.594,s=.08
   const count=10,da=tau/count
   let a=da*.233,pt=(i,t,d=0)=>{
      let b=i*da+a
      let u=mix(s,r,t)+d
      return [sin(b)*u,mix(y,h,t),cos(b)*u]
   }
   for(let j=-3;j<=2;j++){
      let p=(v,t,d=0)=>interp(pt(j,t,d),pt(j+1,t,d),v)
      quad(ch,p(0,0),p(1,0),p(1,1),p(0,1),.171,tile('cone'))
      let ang=(j+.5)*da+a
      // A raised oval boss in each triangular panel.
      group(0,0,0,ang,()=>{
         ellipsoid(B,0,4.077,.431,.093,.115,.065,15,7)
         ellipsoid(A,0,4.095,.457,.067,.084,.061,12,7)
         scroll(E,t=>{
            let g=t*tau
            return [.085*sin(g),4.081+.12*cos(g),.458+.042*cos(g)]
         },.008,17,5,true)
         for(let v of [-1,1])scroll(B,t=>[v*(.004+.053*t+.018*sin(t*3*PI)),3.331+.602*t,.145+t*.25],.008,17,5)
         rose(0,4.301,.551,.035,A,B,7)
      })
      rod(A,p(0,0,.006),p(0,1,.014),.009,7,.014)
      rod(B,p(.053,0,.009),p(.051,1,.008),.003,5,.009)
      rod(B,p(.879,1,.011),p(.854,.03,.009),.0068,5,.004)
      let edge=(m,t,g,R=r+.012,z=0)=>{
          let a=pt(j,1,R-r),b=pt(j+1,1,R-r)
          rod(m,[a[0],h+t,a[2]],[b[0],h+t,b[2]],g,6)
      }
      let L=pt(j,1),K=pt(j+1,1)
      link(L[0],L[2],K[0],K[2],w=>{
         let d=.497
         box(D,0,4.818,-.047,w+.038,.737,.104)
         box(C,0,4.49,.016,w+.006,.141,.063)
         portrait('scroll',0,4.491,.052,w,.117)
         portrait(j%2?'oracle':'tablet',0,4.829,.013,w-.051,.453)
         for(let y of [4.577,5.085,5.11])box(B,0,y,.022,w+.056,.032,.076)
         for(let y of [4.607,5.056])box(A,0,y,.013,w-.037,.011,.039)
         box('chPulpit',0,5.18,-.012,w+.085,.094,.166)
         box(C,0,5.192,.076,w+.116,.077,.041)
      })
      for(let [t,q,m,k] of [[-.013,.026,B,.015],[.012,.015,A,.054],[.027,.008,E,.06],[.124,.019,B,.052],[.156,.013,A,.053],[.735,.016,B,.064],[.792,.027,B,.082],[.834,.016,A,.088]])edge(m,t,q,r+k)
      group(L[0],4.521,L[2],j*da+a,()=>{
         box(C,0,.328,.005,.073,.612,.073)
         portrait('staff',0,.336,.044,.063,.478)
         for(let x of [-.035,.035])rod(A,[x,.108,.045],[x,.552,.036],.0056,6)
         for(let v of [.07,.561]){
            box(B,0,v,.021,.094,.048,.094)
            box(A,0,v+.027,.021,.108,.017,.101)
         }
         rose(0,.51,.051,.034)
      })
   }
   disk(D,0,h+.142,0,.58,10,true,0,a)
   group(0,5.264,.516,0,()=>{
      for(let s of [-1,1]){
         box(B,s*.082,.04,.06,.168,.065,.108)
         scrollwork(s*.081,.092,.093,.069,A,s)
      }
      ellipsoid(B,0,.093,.079,.063,.101,.038)
      sphere(E,0,.194,.071,.032,10,6)
      rod(A,[0,.193,.071],[0,.312,.071],.009,6)
      rod(A,[-.044,.265,.071],[.044,.265,.071],.011,6)
   })
   lamp(-.211,4.633,1.283,.932,.618,[1,.79,.53])
 })
}

// South chair. The movable heater in one photograph and microphone
// in another have been left out. w1-39 preserves a view of the step.
// The high back is parallel to the wall; the red upholstery crosses
// from the arm panel into the leaf-carved uprights.
function chair(){
 group(8.779,lo,Z-.098,PI,()=>{
    let velvet='chWine',centre=.389,d=.68,top=1.443
    box(D,0,.065,centre,1.153,.131,1.039)
    box(cherry,0,.138,centre,1.178,.042,1.082)
    box(velvet,0,.168,centre+.128,.926,.028,.812)
    for(let i of [-1,1])box(B,.429*i,.184,.608,.013,.003,.597)
    box(velvet,0,.76,-.011,.883,1.358,.172)
    box(D,0,.424,.221,.83,.535,.51)
    box(C,0,.629,.311,.866,.241,.627)
    box(velvet,0,.749,.315,.845,.111,.653)
    for(let j=0;j<4;j++)box(B,0,.606+j*.027,.629,.845,.012,.024)
    for(let i of [-1,1]){
       let a=.439*i
       box(C,a,.783,.341,.107,1.274,.69)
       box(velvet,a,top-.06,.29,.127,.108,.865)
       ellipsoid(velvet,a,top-.037,.691,.091,.045,.137,12,6)
       for(let y of [.27,.286,1.305,1.32])box(A,a,y,.297,.166,.014,.865)
       group(a,0,.336,PI/2*i,()=>{
           portrait('carving',0,.793,.061,.666,1.023)
           for(let x of [-.341,.341])box(A,x,.829,.067,.034,1.083,.037)
           for(let y of [.298,1.297])box(A,0,y,.067,.703,.03,.039)
           for(let y of [.321,1.264])box(E,0,y,.075,.651,.011,.017)
           for(let x of [-.292,.297])box(E,x,.794,.076,.015,.987,.022)
           ellipsoid(B,0,.841,.074,.051,.068,.024,10,6)
           rose(0,.867,.09,.044,E,B,8)
           for(let s of [-1,1])group(0,0,0,s>0?PI:0,()=>{
              // Tufted inner face. The field below the cushion is dark.
              if(s===1){
                 portrait('velvet',0,.837,.061,.646,.967)
                 for(let l=0;l<4;l++)for(let j=0;j<5;j++)ellipsoid('jamesMaroon',((j%2)*.068+l*.145)-.249,.857+.098*j,.068,.014,.014,.01,6,3)
              }
           })
       })
       portrait('leg',a,.804,.702,.108,1.107)
       for(let j=0;j<9;j++){
          let y=.355+.116*j
          ellipsoid(A,a,y,.718,.036,.038,.015,8,4)
          for(let s of [-1,1])rod(B,[a,y-.023,.717],[a+.052*s,y+.011,.71],.012,6,.019)
       }
       for(let t of [.208,.264,1.3,1.337]){
          box(A,a,t,.68,.149,.025,.104)
          box(B,a,t-.012,.699,.17,.023,.113)
       }
    }
    box(B,0,2.204,-.004,.813,1.729,.126)
    portrait('glory',0,2.189,.067,.659,1.528)
    for(let a of [-1,1]){
       box(A,a*.347,2.142,.067,.023,1.618,.034)
       box(A,0,2.157+a*.78,.071,.762,.038,.039)
    }
    for(let x of [-.421,.421])for(let z of [.081,.654]){
       group(x,1.449,z,0,()=>{
          // Show the embossed leaf motif around the slim shaft.
          let t=tile('shaft')
          grid(ch,16,9,(s,v)=>{
             let a=tau*s,r=.035+.002*cos(v*82.2)
             return [[sin(a)*r,1.035*v,cos(a)*r],[sin(a),0,cos(a)],mix(t[0],t[2],s),mix(t[1],t[3],v)]
          })
          let vine=(t,offset)=>[sin(offset+t*tau*7)*.036,t*.966+.053,.036*cos(offset+t*tau*7)]
          for(let a of [0,PI])scroll(A,t=>vine(t,a),.005,52,5)
          cast(B,[[0,.065],[.024,.066],[.036,.047],[.047,.053],[.069,.037],[.103,.034]],12)
          cast(B,[[.941,.035],[.954,.042],[.966,.041],[.975,.046],[1.011,.05],[1.041,.073],[1.081,.073],[1.105,.067],[1.125,.084],[1.139,.084]],13)
          for(let y of [.028,.961,1.045,1.127])cyl(E,0,y,0,y<1?.058:.082,.011,14)
       })
    }
    // Trace the canopy onto a pierced wooden plate. The central
    // hanging has its own depth and gilded handle.
    let k=.996/410
    const crown=(width=.996,face=true)=>{
       let f=width/.996
       let L=chart(ch,1120,1120,k*f,k,214,10+460+2.584/k)
       let a=[[13,450],[16,284],[9,264],[15,218],[10,173],[29,133],[68,134],[84,142],[101,104],[129,85],[138,49],[163,77],[191,58],[212,41],[246,54],[258,82],[286,59],[287,93],[321,133],[364,125],[383,138],[402,122],[414,142],[413,213],[416,265],[408,293],[404,455],[370,449],[369,417],[340,404],[339,372],[300,357],[274,368],[251,353],[242,329],[218,317],[195,318],[168,341],[163,361],[137,366],[116,361],[100,369],[91,394],[73,394],[61,406],[60,429],[45,449]]
       L.shape(a.map(([x,y])=>[x+10,y+10]),0,.065,B)
       for(let t of [211,220,279,294])L.ledge(20,t+10,416,.019,7,A,.12)
       for(let v of [-1,1]){
          let x=.271*v*f
          scrollwork(x,3.238,.023,.093*f,A,v)
          scrollwork(x*.993,2.889,.021,.071*f,A,-v)
          rose(x,3.074,.012,.064*f,A,B,8)
          for(let i=0;i<4;i++)sphere(E,x+v*(i-1.5)*.054*f,3.147,.024,.012,6,4)
       }
       if(face){
          ellipsoid(B,0,2.989,.063,.071,.079,.071,13,8)
          cast('chWine',[[2.998,.068],[3.063,.059],[3.071,.086]],12)
          rose(0,3.278,.024,.063,E,B,9)
       }
    }
    box(D,0,2.991,.344,.848,.13,.65)
    box(A,0,3.147,.332,.848,.079,.61)
    group(.011,0,.74,0,()=>crown())
    for(let i of [-1,1])group(.492*i,0,.354,PI*.5*i,()=>crown(.827,false))
    box(B,0,3.315,.357,.471,.297,.415)
    box(A,0,3.551,.33,.411,.054,.323)
    archWall(B,0,3.463,.401,.451,.247,.349,.146,.037,-.076,14)
    box(B,0,3.774,.329,.296,.074,.253)
    cruciformSmall(0,3.816,.369,.114)
    // A square icon on the seat, white scalloped cover and one small
    // step. Keep the centre free of modern heaters and stored papers.
    group(0,.811,.348,0,()=>{
       box(W,0,.006,.01,.571,.034,.562)
       for(let j=-5;j<=5;j++)ellipsoid(W,j*.049,-.016,.279,.024,.017,.019,6,4)
       box(D,.005,.067,-.075,.426,.113,.153)
       box(B,.005,.136,-.075,.477,.036,.196)
       for(let u of [-.173,.173])box('chBrushed',u,.241,-.107,.017,.241,.023)
       painting('silver',0,.384,-.072,.374,.446,'chBrushed',.021)
       lamp(-.102,.816,.374,.342,.247,[1,.783,.542])
    })
    lamp(-.042,2.159,.362,.372,.392,[1,.712,.359])
    lamp(.183,3.604,.987,.576,.401,[1,.835,.586])
 })
}
function cruciformSmall(x,y,z,h){
 box(B,x,y+.5*h,z,.113*h,h,.108*h)
 box(A,x,y+.661*h,z,.671*h,.109*h,.108*h)
 for(let i of [-1,1])sphere(A,x+.34*h*i,y+.656*h,z,.071*h,7,4)
 sphere(A,x,y+h,z,.089*h,7,4)
}


function handpaint(){
 for(let [k,x,y,w,h] of [
   ['dark',4.592,3.202,.346,.549],['mary',6.522,3.375,.602,.765],
   ['pair',8.877,3.42,.588,1.214],['wall',10.129,3.492,.856,1.276],['pair',11.489,3.376,.672,1.058],
   ['up',9.949,5.492,.991,1.444],['edge',7.56,6.52,.681,.68],['dark',6.043,2.203,.297,.439],['dark',12.638,2.815,.526,.92],
   ['angel',4.189,1.682,.31,.44]
 ])painting(k,x,y,N+(k==='mary'?.097:.088),w,h)
 // St George at the jamb. Its frame has a round head, independent
 // of the pointed arch beside it.
 rounded('george',8.658,1.245,N+.064,.86,1.312,1.16,.014)
 box(D,8.658,1.211,N+.073,1.104,.057,.097)
 group(0,0,Z,PI,()=>{
   for(let [k,x,y,w,h] of [
      ['wall',4.737,3.378,.824,1.191],['mary',5.61,3.34,.449,.774],['wall',6.22,3.297,.467,.733],['throne',7.422,3.522,.846,1.382],
      ['rider',9.958,3.46,.99,1.264],['sw',11.488,3.479,.877,1.337],['dark',12.528,2.815,.516,.843],
      ['high',9.912,5.398,1.322,1.578],['edge',12.177,5.62,.596,1.087],['edge',7.443,5.622,.562,.787]
   ])painting(k,-x,y,.089,w,h)
   rounded('angel',-9.475,2.001,.062,.411,.582,1.011,.014,A)
   let t=tile('disc')
   ellipsoid(B,-8.002,2.21,.061,.189,.146,.027,18,6)
   grid(ji,28,4,(s,u)=>{
      let a=s*tau,f=cos(a)*u,g=sin(a)*u
      return [[-8.002+.175*f,2.21+.124*g,.091],[0,0,1],mix(t[0],t[2],.5+f*.499),mix(t[1],t[3],.5+g*.499)]
   },true)
   for(let i of [-1,1])rod(A,[-8.002,2.356,.074],[-8.002+i*.05,2.34,.074],.007,5)
 })
 group(13.125,0,axis,-PI/2,()=>{
    painting('rider',2.077,6.148,.088,.656,.866)
    painting('edge',-2.123,6.146,.088,.721,.8)
 })
 // Two rows of metal supports for the upper panels.
 for(let x of [7.367,10.421,12.291]){
    let w=x>12?1.192:2.245
    box(L,x,6.257,N+.152,w,.242,.334)
    box(J,x,6.341,N+.278,w+.016,.092,.103)
    box('chSteel',x,6.186,N+.33,w-.157,.049,.014)
    for(let t of [-1,1]){
       let a=x+t*w*.387
       rod('chRail',[a,5.771,N],[a,6.167,N+.321],.023,6)
       box(M,a,5.964,N+.043,.052,.723,.064)
    }
 }
 // Head and wire guard of the wall fans visible from under the gallery.
 for(let [x,y,z,a] of [[8.147,3.106,N+.244,.23],[5.801,3.24,Z-.187,PI+.199]]){
    group(x,y,z,a,()=>{
       box('chRail',0,-.167,-.152,.092,.179,.087)
       rod(J,[0,-.155,-.176],[0,.014,-.082],.034,8)
       ellipsoid('chRail',0,0,0,.074,.068,.149,10,6)
       for(let i=0;i<3;i++){
          let a=tau*i/3
          ellipsoid('chRail',.109*cos(a),.109*sin(a),.019,.071,.097,.015,9,6)
       }
       for(let z of [.082,-.059])scroll(J,t=>[.203*cos(t*tau),.203*sin(t*tau),z],.005,24,5)
       for(let i=0;i<22;i++){
          let a=tau*i/22
          rod(steel,[.034*cos(a),.034*sin(a),.117],[.203*cos(a),.203*sin(a),.082],.0019,4)
       }
    })
 }
}
// Each recess has its own arrangement of hung and resting pictures.
function niches(){
 for(let [u,v,y,k,w,h] of [
    [5.202,41.215,.638,'mary',.488,.712],[10.188,41.197,.693,'wall',.461,.719],
    [11.974,41.313,.542,'dark',.464,.678]
 ]){
    painting(k,u,y+h*.622,v,w,h)
    painting('right',u+w*.835,y+h*.767,v,.183,.364)
    painting('leaf',u-w*.797,y+h*.723,v,.224,.331)
    vase(u+.273,y-.046,v+.214,.447)
 }
 group(0,0,Z,PI,()=>{
    painting('hall',-6.949,1.222,-.182,.664,.902,'chPulpit',.048)
    box(B,-6.951,.739,-.173,.732,.089,.069)
    for(let i of [-1,1]){
       let x=-6.949+.364*i
       painting(i===1?'right':'dark',x+i*.183,1.317,-.21,.194,.285)
       for(let j=0;j<6;j++){
          let v=.789+j*.167
          box(i===1?'chGreen':G,x+.026*sin(j*4.91),v,-.165,.061,.211,.044)
          ellipsoid(W,x+.034*cos(j*6.17),v+.049,-.131,.031,.019,.017,5,4)
       }
       vase(x+.217*i,.666,-.088,.832,true)
    }
    group(-10.306,0,0,0,()=>{
       painting('faded',0,1.488,-.211,.421,.527,B,.035)
       painting('right',-.372,1.318,-.206,.195,.331)
       painting('dark',.389,1.313,-.202,.199,.368)
       painting('lady',.176,.823,-.021,.217,.312)
       painting('leaf',-.293,.776,-.039,.136,.211)
       cruciformSmall(-.048,.664,-.091,.54)
       vase(.498,.649,-.079,.414)
    })
    painting('right',-12.158,1.353,-.211,.331,.503)
    painting('leaf',-12.563,1.264,-.207,.232,.39)
    tilt(-12.067,.638,.026,.911,.498,'row')
 })
 // Icon and small furnishings visible behind the chain.
 group(14.864,.28,43.979,-PI/2-.325,()=>{
    box(D,0,.643,0,.986,1.278,.603)
    box(velvet,0,1.311,0,1.057,.086,.683)
    box(W,0,1.372,0,.883,.037,.572)
    painting('pair',-.298,1.712,.039,.276,.579,B,.026)
    cruciformSmall(.183,1.375,.081,.425)
    lamp(.408,1.677,.433,.62,.291,[1,.669,.342])
 })
}
export function vase(x,y,z,h,bright=false){
 group(x,y,z,0,()=>{
    let metal=bright?gilt:'chBronze'
    cast(metal,[[.001,.081],[.026,.081],[.073,.028],[h*.217,.031],[h*.417,.069],[h*.49,.064]],10)
    for(let i=0;i<12;i++){
       let a=i*2.4,t=i/12,u=.316*h*sqrt(t),H=h*(1-.274*t)
       let p=[u*cos(a),H,u*sin(a)]
       rod('chGreen',[0,h*.455,0],p,.0037,4)
       let petal=bright&&i%3===1?'chPetal':'chIvory'
       ellipsoid(petal,...p,.031,.027,.031,6,4)
       for(let j=0;j<3;j++){
          let b=a+tau*j/3
          ellipsoid(petal,p[0]+.028*sin(b),H+.011,p[2]+.021*cos(b),.019,.019,.024,5,3)
       }
    }
 })
}
export function tilt(x,y,z,w,h,k){
 let f=(t,d=0)=>[y+t*h*.817+d,z+(.5-t)*h*.777]
 quad(art(k),[x-w/2,...f(0,.015)],[x+w/2,...f(0,.015)],[x+w/2,...f(1,.015)],[x-w/2,...f(1,.015)],.138,tile(k))
 for(let s of [-1,1]){
   rod(cherry,[x+s*w/2,...f(0)],[x+s*w/2,...f(1)],.023,6)
   box(D,x+s*w*.414,y+h*.386,z-h*.34,.042,h*.765,.047)
 }
 for(let s of [0,1])box(cherry,x,...fHeight(f(s),w))
}
function fHeight([y,z],w){return [y,z,w,.048,.046]}
const velvet='chWine'
export function decks(){
 galleryTrim()
 pulpit()
 chair()
 handpaint()
 niches()
 rear()
 trim()
 bayFittings()
}


// Shallow shrine, desk and rear benches of the western bays. The
// photographs have too little overlap here for a metric solution.
function rear(){
 group(-2.304,lo,44.61,PI/2,()=>{
    rounded('west',0,1.949,.109,3.412,1.368,.766,.028,B)
    for(let [x,h] of [[-.19,1.286],[1.094,.964]])box(B,x,1.949+h/2,.116,.02,h,.017,'K')
    painting('yellow',.312,1.643,.133,.257,.386,'chRim',.017)
    box(cherry,-.582,.488,.117,.512,.965,.146)
    box(oak,-.582,.488,.197,.419,.912,.032)
    box(D,-.582,.951,.216,.589,.059,.126)
    box(gilt,-.582,.65,.216,.205,.077,.047)
    painting('font',2.101,2.11,.161,.631,1.043,'chDeepGilt',.071)
    for(let i of [-1,1]){
       let u=2.101+i*.36
       portrait('reliefFrame',u,2.11,.177,.087,1.132)
       for(let j=0;j<21;j++)sphere(A,u+i*.061,1.603+.052*j,.154,.024,6,4)
       box(gilt,2.101,2.11+i*.553,.201,.779,.028,.019)
    }
    box('chRail',2.103,1.342,.143,.909,.196,.242)
    lamp(1.363,2.593,.679,2.393,.571,[1,.767,.416])
    lamp(-.86,1.909,.813,1.116,.644,[1,.841,.653])
    for(let j=0;j<4;j++)painting(j%2?'leaf':'right',-.357+.29*j+4.816,1.749,.126,.24,.316)
 })
 group(2.236,lo,38.131,-PI/2,()=>{
    // Recess and the blue embroidered cloth on the icon case.
    let u=.932
    box(cherry,u,1.12,.173,1.227,2.191,.389)
    box(D,u,2.131,.311,1.337,.196,.572)
    box(B,u,2.237,.392,1.363,.044,.468)
    box(gilt,u,2.156,.584,1.357,.039,.059)
    painting('case',u,1.176,.394,.964,1.85,D,.045)
    for(let t of [-1,1]){
        let v=u+t*.536
        box(A,v,1.188,.413,.035,1.901,.043)
        flute(v,1.06,.468,.04,.982,2,true)
        portrait('fleur',v,.573,.46,.094,.803)
        castAt(v,.473,.606)
    }
    for(let j=0;j<5;j++)rose(u+(j-2)*.194,2.074,.428,.072,B,C,6)
    painting('caseLeaf',u,1.026,.485,.302,.35,'chBrushed',.016)
    for(let v of [-.428,.436])vase(u+v,.384,.633,.729)
    lamp(u,2.061,.733,1.45,.301,[.719,.819,.989])
    lamp(u,1.187,.897,.453,.334,[1,.737,.48])
    // Sloping lectern immediately to the south.
    box(cherry,2.441,.368,.369,1.657,.644,.677)
    box(D,2.441,.096,.366,1.683,.085,.771)
    box(C,2.441,.629,.356,1.723,.056,.826)
    for(let i=0;i<4;i++)painting('lectern',1.84+i*.398,.357,.724,.338,.432,oak,.012)
    let pt=(x,t,o=.0)=>[x,.621+t*.387+o,.766-.705*t]
    let paper=(k,x,w,s,e,o,m)=>{
       let a=x-w/2,b=x+w/2
       quad(m||art(k),pt(a,s,o),pt(b,s,o),pt(b,e,o),pt(a,e,o),.078, m?undefined:tile(k))
    }
    paper(null,2.441,1.724,0,1,0,D)
    for(let i=0;i<3;i++){
       let v=1.948+.513*i
       paper(null,v,.463,.083,.871,.011,A)
       paper(['caseLeaf','right','leaf'][i],v,.441,.105,.852,.018)
       if(i!==0){
          paper(null,v,.368,.15,.63,.026,'chIvory')
          paper('book',v,.36,.15,.63,.039)
          rod(cherry,pt(v-.206,.159,.042),pt(v+.206,.159,.042),.019,5)
       }
    }
    for(let s of [-1,1]){
       let v=2.441+s*.851
       rod(oak,pt(v,0),pt(v,1),.029,4)
       tri(C,pt(v,1),pt(v,0),[v,.622,.061])
       tri(C,pt(v,0),pt(v,1),[v,.622,.061])
    }
    painting('mary',2.276,1.714,.046,.833,1.1,'chRim',.043)
    box('chRail',2.276,1.132,.152,1.081,.067,.26)
    vase(2.737,1.161,.185,.463,true)
 })
 // A runner leading to the desk, and the short return of benches.
 runner(.237,lo+.004,39.244,.829,5.213)
 runner(-.013,lo+.008,42.213,.713,3.904,PI/2)
 for(let i=0;i<2;i++){
    bench(-1.51+i*.724,lo,39.346,PI/2,3.818,.412,.851,.295,'chHoney',oak)
 }
 for(let t of [-1,1])votive(1.212,lo,38.954+t*.633,1.038,4)
 bench(1.342,lo,37.151,-PI*.5,1.424,.454,.914,.295,oak,cherry)
 group(-1.601,lo,36.021,0,()=>{
   lamp(1.854,2.106,1.332,2.34,.621,[1,.801,.563])
   for(let j=0;j<2;j++){
      let u=j*2.739
      box(cherry,u,.52,0,.391,.802,.522)
      box(C,u,.891,0,.514,.065,.588)
      vase(u,.921,0,.564)
   }
 })
}
// Low brass cups flanking the shrine.
function castAt(x,y,z){
 group(x,y,z,0,()=>{
    cast(gilt,[[0,.044],[.013,.061],[.032,.019],[.127,.043],[.14,.062],[.181,.076],[.198,.077]],9)
    cyl('glassRuby',0,.191,0,.062,.059,11)
    halo(0,.251,0,.044,[1,.541,.245],.488)
 })
}
function runner(x,y,z,w,d,a=0){
 group(x,y,z,a,()=>{
    plane('jamesMaroon',0,0,0,w,d,.263)
    let n=max(1,Math.round(d/(w*.638)))
    for(let i=0;i<n;i++){
       let v=-d/2+i*d/n,b=v+d/n,H=w/2
       quad(art('caseRug'),[-H,.001,b],[H,.001,b],[H,.001,v],[-H,.001,v],.282,tile('caseRug'))
    }
    for(let t of [-1,1]){
       plane('chDeepGilt',t*w*.338,.002,0,.011,d)
       plane('chWine',0,.002,t*(d/2-.028),w,.033)
    }
 })
}


function trim(){
 group(6.34,lo,42.474,0,()=>{
    box('baptCurb',0,.253,0,.416,.519,.922)
    box('chLime',0,.517,0,.418,.039,.911)
    // Locking box on the ledge beside the passage.
    box(cherry,.019,.641,.026,.266,.209,.575)
    box(oak,.019,.743,.026,.277,.019,.594)
    for(let s of [-1,1]){
       let x=.019+s*.079
       rod(oak,[.019,.821,-.261],[x,.786,-.261],.042,4)
       box(cherry,x,.764,.028,.103,.038,.568)
       box('chIron',s*.041+.012,.793,.021,.009,.018,.526)
       box(gilt,x,.695,.32,.022,.05,.011)
    }
    box(oak,.019,.779,.024,.114,.058,.568)
    box('chEbony',.019,.809,.006,.016,.005,.091)
    for(let z of [-.14,.175])box('chBronze',.142,.692,z,.027,.081,.033)
 })
 for(let [x,z] of [[11.371,44.132],[11.38,45.786]])votive(x,lo,z,1.134,0)
 group(11.805,lo,46.47,-PI/2-.18,()=>{
    // Enclosed reading desk by the royal doors
    box(D,0,.467,0,.701,.892,.417)
    box('chHoney',0,.857,0,.749,.064,.468)
    box(C,0,.063,0,.727,.072,.473)
    painting('lectern',0,.419,.213,.613,.653,D,.024)
    tilt(0,.872,0,.732,.397,'row')
    for(let s of [-1,1]){
       box('chRim',.322*s,.475,.219,.012,.643,.013)
       box('chDark',.345*s,.612,.161,.038,1.104,.053)
    }
    painting('book',-.049,.506,.235,.226,.185,B,.018)
 })
 group(12.283,lo,44.96,-PI/2,()=>{
    box('chPulpit',0,.081,0,.727,.149,.527)
    box('chWine',0,.155,0,.716,.126,.529)
    for(let i of [-1,1]){
       box(gilt,0,.207,.264*i,.725,.011,.011)
       box('chDeepGilt',.35*i,.169,0,.024,.087,.524)
    }
    ellipsoid('chWine',0,.209,0,.361,.069,.266,19,8)
    for(let v of [-.189,0,.189])sphere(B,v,.142,.268,.012,6,4)
 })
 group(13.942,.29,43.322,-PI/2-.211,()=>{
    box('chDark',0,.784,-.183,.543,1.51,.317)
    box('chWine',0,.836,-.086,.586,.379,.314)
    painting('hidden',.017,1.412,.099,.476,.992,B,.021)
    painting('right',.003,.655,.046,.312,.401)
    lamp(.187,1.66,.409,1.021,.482,[1,.717,.482])
    halo(.131,1.735,.102,.066,[1,.737,.371],.144)
 })
 // Dark boards on the interior faces of the connecting arch.
 for(let i of [-1,1]){
   group(3.234,0,44.825+i*1.982,i>0?PI:0,()=>{
      box(D,0,1.853,0,1.206,.433,.041)
      for(let x of [-.468,-.154,.154,.468])painting(i>0?'leaf':'rear',x,1.856,.064,.267,.324,oak,.016)
   })
 }
}


function bayFittings(){
 const k=5.63/7.673*8.09/1006
 group(13.035,lo+.181,axis,-PI/2,()=>{
    const x=t=>(t-503.75)*k,y=t=>(868-t)*k
    for(let [a,b] of [[35,198],[359,482],[660,790],[814,956]]){
       let center=(a+b)/2
       // Small garlands and the leaves winding round the flutes.
       let braid=(A,B,N,side,diam=.018)=>{
          let [u,v,w]=A,[f,g,h]=B
          const pt=t=>[mix(u,f,t)+sin(t*25.86)*.009,mix(v,g,t)+sin(t*31)*.008,mix(w,h,t)+cos(t*24.08)*.015]
          scroll('chGreen',pt,diam,N>>1,5)
          for(let j=0;j<N;j++){
             let t=(j+.5)/N,[a,b,d]=pt(t)
             let e=j%2?side:-side
             let size=rand(.012,.021),colour=pick(['chPearl','chIvory',A0,'chIvory','chGreen','chGreen'])
             ellipsoid(colour,a+e*.015,b,d+.019,size*1.15,size,size*.9,5,3)
             let s=j%3?-.5:1
             tri('chGreen',[a,b-.026,d],[a+e*.038,b+s*.047,d+.025],[a,b+.024,d+.012])
          }
       }
       const A0='chDeepGilt'
       for(let s of [-1,1]){
          let u=x(s===1?b:a)
          braid([u,y(709),.103],[u,y(497),.134],43,s,a<40?.021:.011)
          braid([u,y(498),.134],[x(center),y(483),.102],15,s)
          if(a<40)braid([u,y(697),.08],[u+s*.045,y(443),.114],63,s,.014)
       }
       if(a<40||a>810)braid([x(a),y(699),.144],[x(b),y(699),.158],28,1)
    }
    // The flowers sit in narrow side cups and vases.
    let pos=[42.258,46.696]
    for(let j=0;j<2;j++)group(pos[j]-axis,0,.358,0,()=>{
        cast('chBrushed',[[0,.083],[.023,.093],[.071,.052],[.234,.031],[.327,.085],[.388,.098],[.414,.052],[.477,.061]],15)
        vase(0,.464,0,.472,j===1)
    })
 })
 // Cantors' bench along the south wall. The central aisle, with its
 // floor star, is continuous to the coloured sill.
 bench(10.77,lo,Z-.308,PI,2.246,.463,.928,.263,'chHoney',cherry)
 group(10.135,lo,46.118,0,()=>{
    let k='chRim'
    cyl('chBronze',0,.017,0,.093,.028,14)
    cast(k,[[.043,.078],[.072,.041],[.104,.023],[.238,.02],[.258,.04],[.282,.022],[.354,.02],[.768,.016],[.785,.029],[.812,.019],[.984,.015],[1.017,.048],[1.059,.034],[1.07,.01]],11)
    for(let y of [.244,.296,.789,.942])cyl(A,0,y,0,.04,.012,10)
    ellipsoid('chPearl',0,1.073,0,.058,.051,.058,10,5)
 })
}

