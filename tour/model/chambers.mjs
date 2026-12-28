import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {ports,chapelDatum,boundary,tombFrame,pedestal,colonnettes,innerWall,tombWall,passage} from './measures.mjs'
import {projectArt,leafScroll,patera,seasonedFrame,vigil,altarCandle,posy} from './ornament.mjs'
import {candelabrum,candleTray,iconFrame,votive,marbleFloor} from './fixtures.mjs'

// Continuous splayed passages. The dark lining and the visible metal rim
// are separate from the two marble faces. Normals point into the bore.
const around=(c,s)=>[c[0]+c[3]*cos(tau*s),c[1]+c[4]*sin(tau*s),c[2]]
export function aperture(m,x0,x1,y0,y1,z,c,outer=false){
 const [x,h,_,rx,ry]=c
 const d=rx+.021,D=ry+.026
 // Thin continuous face, since the channel inclines within this block.
 const patch=(a,b,p,q)=>{
   if(a<b&&p<q)panel(m,(a+b)/2,(p+q)/2,z,b-a,q-p,.211)
 }
 patch(x0,x-d,y0,y1);patch(x+d,x1,y0,y1);patch(x-d,x+d,y0,h-D);patch(x-d,x+d,h+D,y1)
 grid(m,48,3,(s,t)=>{
   const u=cos(tau*s),v=sin(tau*s),l=1/max(abs(u),abs(v))
   let p=[x+u*mix(rx,d*l,t),h+v*mix(ry,D*l,t),z]
   return [p,[0,0,1],p[0],p[1]]
 },true)
 const loop=Array.from({length:49},(_,k)=>[x+rx*cos(tau*k/48),h+ry*sin(tau*k/48),z+.003])
 coil(outer?'iron':'antique',loop,outer?.007:.009,6)
 if(!outer){
   coil('iron',loop.map(([u,v,w])=>[x+(u-x)*.953,h+(v-h)*.953,w-.008]),.013,6)
   for(let i=0;i<10;i++)sphere('bronze',x+rx*cos(tau*i/10),h+ry*sin(tau*i/10),z+.008,.005,5,3)
 }
}
function throughChannel({inside:a,outside:b,side}){
 for(let [l,r,m] of [[0,.043,'iron'],[.043,.181,'grille'],[.181,.664,'charcoal'],[.664,.936,'smoke'],[.936,1,'iron']]){
   grid(m,48,6,(s,t)=>{
     let f=mix(l,r,t),P=interp(around(a,s),around(b,s),f)
     let n=unit([-cos(s*tau),-.836*sin(s*tau),side*((b[0]-a[0])*cos(s*tau)+.075*sin(tau*s))])
     return [P,n,tau*s*.171,f*.88]
   },side>0)
 }
}
function blind(f,x,y,z,w,h){
 group(x,y,z,f>0?PI:0,()=>{
   const half=w*.47
   frame('rosa',0,0,.018,half,h-half,.02,.036,0,16)
   mould('russet',0,h-half,.044,half,0,.012,16,5)
   for(let q of [-1,1])rod('russet',[q*half,0,.044],[q*half,h-half,.044],.012)
   for(let q of [-1,1]){
     leafScroll('rosa',0,h,.04,.263,.083,.512*q,.44*q)
     leafScroll('rosa',0,h+.105,.041,.222,.069,.157*q,.291*q)
     for(let s=0;s<5;s++)leafScroll('rosa',q*half,.838+s*.119,.043,.099,.044,-.55*q,-.3*q)
   }
   patera('rosa',0,h+.045,.061,.077,7)
 })
}
function angelRoom(){
 const floor=chapelDatum
 // Paving and the two long walls.
 block('ivory',-.181,3.401,.019,floor,-1.807,1.859,'B')
 const [X,Z]=pedestal
 for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)group(X+1.003*j,floor,Z+i*1.076,0,()=>{
  const border=i===0&&j===0
  for(let f of [1,-1]){
    plane(border?'nero':'terracotta',f*.436,.003,0,.118,1.061)
    plane(border?'nero':'terracotta',0,.003,f*.475,.778,.118)
    plane('russet',f*.363,.004,0,.038,.841)
    plane('russet',0,.004,f*.389,.693,.032)
    for(let h of [1,-1])plane('nero',f*.436,.005,.475*h,.117,.117)
  }
  if(border)for(let r=0;r<4;r++)group(0,.004,0,PI/2*r,()=>{
   tri('nero',[-.207,.001,-.354],[.207,.001,-.354],[0,.001,-.226])
  })
 })
 for(let f of [-1,1]){
   const passage=ports[f===-1?0:1],a=passage.inside
   throughChannel(passage)
   let mid=a[2],px=(1.533-a[0])*f
   group(1.533,0,mid,f>0?PI:0,()=>{
     // The terminal portion of the aperture meets the outer stone facing.
     aperture('ivory',-1.305,1.305,.07,4.921,0,[px,a[1],0,a[3],a[4]])
     block('ivory',-1.312,1.312,.065,1.123,-.371,-.014,'F')
     block('column',-1.312,1.312,1.694,4.949,-.371,-.014,'F')
     block('ivory',f>0?-.537:-1.312,f>0?1.312:.537,1.12,1.695,-.371,-.014,'F')
     for(let y of [1.131,1.618])box('rosa',px,y,.009,.592,.009,.019)
     for(let r of [-1,1])box('rosa',px+.194*r,1.376,.009,.011,.492,.019)
     for(let y of [.213,.884,.94,2.828,2.914,3.121,4.106]){
       let low=y<1
       box(y===.94?'russet':low?'rosa':'column',0,y,.006,2.579,low?.053:.083,low?.11:.152)
       box('ivory',0,y+.052,.007,2.561,.017,.135)
     }
     for(let i=-1;i<=1;i++){
       let u=i*.915
       blind(-1,u,.974,0,.596,1.271)
       if(i&&abs(u-px)>.269) {
         patera('rosa',u,1.624,.046,.137,9)
         leafScroll('rosa',u,1.371,.042,.427,.132,.17,.72)
       }
     }
     for(let i of [-1,1]){
       box('porphyry',i*.227,1.661,.021,.014,1.377,.022)
       box('ivory',i*.236,1.666,.028,.012,1.358,.018)
     }
     for(let i of [-1,0,1])box('ivory',i*.869,3.516,.009,.839,.735,.042)
     group(.58*f,0,.29,0,()=>{
       box('walnut',0,.532,0,.674,.783,.334)
       box('wood',0,.952,-.012,.737,.087,.412)
       box('wood',0,.319,.164,.639,.058,.022)
       for(let i of [-1,1])box('walnut',i*.286,.623,.172,.032,.535,.038)
       box('linen',0,1.014,-.014,.441,.045,.285)
     })
   })
   // The short corner facets carry smooth pale shafts.
   for(let i of (f<0?[1,2,4,5]:[7,8,10,11])){
     let [a,b]=innerWall[i],[c,d]=innerWall[i+1]
     link(a,b,c,d,w=>{
       box('ivory',0,2.5,-.213,w+.014,5,.429)
       box('rosa',0,.906,.026,w+.031,.107,.092)
       box('rosa',0,2.966,.079,w+.14,.091,.155)
       if(w>.29&&w<.62){
        patera('rosa',0,1.915,.026,.137,10)
        frame('column',0,.975,.028,w*.311,1.362,.019,.031)
       }
     })
   }
   // East reveals from the chapel entrance to the external arch.
   box('ivory',3.099,2.574,f*1.171+.022,.295,4.972,1.318,'B')
   // Leave the facing and both oval recesses of the first exterior bay clear.
   box('rosa',3.48,2.57,f*1.483+.01,.497,4.981,1.579,'B')
   rod('gilt',[2.956,.201,.519*f+.022],[2.956,2.135,.519*f+.022],.016)
   for(let j=0;j<4;j++){
    let x=.343+.76*j
    vigil(x,2.348+(j%2)*.162,f*1.044+.055,1.413-(j%2)*.162,.075,j%2?'gilt':'silver',j==2?'green':'lacquer',true)
   }
 }
 for(const [x,z] of colonnettes){
  column(x,.881,z,.064,2.091,'column','gilt',1,12)
  box('rosa',x,.513,z,.236,.763,.23)
  box('terracotta',x,.88,z,.301,.094,.298)
  box('ivory',x,.215,z,.288,.147,.279)
 }
 // Upper entrance relief and reverse side of the two door leaves.
 group(2.966,0,.019,-PI/2,()=>{
  archWall('ivory',0,.121,-.097,1.209,4.644,.222,.484,1.968,.005,28)
  frame('rosa',0,.127,.043,.487,1.974,.087,.102)
  cruciform('gilt',0,2.613,.067,.295,.221,.018,true)
  for(let f of [-1,1]){
   box('walnut',f*.447,1.109,-.274,.048,1.96,.558)
   for(let y of [.187,1.204,2.009])box('wood',f*.451,y,-.278,.068,.061,.546)
   for(let z of [-.504,-.048])box('wood',f*.451,1.098,z,.068,1.879,.043)
   for(let j=0;j<4;j++)leafScroll('ivory',.15*f,2.558,.077,.339,.127,f*(j*.381+.185),.2)
  }
 })
 // Structure supporting the small central stone.
 group(X,floor+.012,Z,PI/2,()=>{
  box('porphyry',0,.062,0,.538,.121,.536)
  box('rosa',0,.167,0,.442,.102,.458)
  box('ivory',0,.278,0,.319,.171,.334)
  box('terracotta',0,.366,0,.532,.062,.534)
  box('ivory',0,.579,0,.417,.409,.422)
  for(let a=0;a<4;a++)group(0,0,0,a*PI/2,()=>{
   box('ivory',0,.802,.24,.526,.068,.051)
   box('gilt',0,.804,.201,.446,.009,.012)
   column(.21,.39,.213,.032,.384,'ivory','rosa',0,10)
   for(let f of [-1,1]){
     coil('column',Array.from({length:11},(_,j)=>[f*(.097+.083*cos(j*.314)),.728-.069*sin(j*.314),.22]),.014,6)
   }
   leafScroll('rosa',0,.422,.228,.132,.076,0,.07)
   box('rosa',0,.492,.215,.313,.101,.025)
   patera('ivory',0,.489,.236,.053,8)
  })
  box('rock',0,.786,0,.405,.038,.404)
  box('column',0,.804,0,.371,.005,.374)
  for(let f of [-1,1]){
   let u=f*.211,ht=f===-1?.203:.143
   cyl('linen',u,.82,.209,.014,ht,9)
   ellipsoid('flame',u,.849+ht,.21,.009,.036,.012,7,4)
   lamp(u,.881+ht,.213,.062,.128,[1,.503,.139],.162)
  }
 })
 groin('rosa',1.454,3.967,.061,3.19,3.798,1.202,23)
 lamp(1.306,1.225,-.503,.18,.314,[1,.665,.382])
 lamp(1.881,2.172,.531,.721,.786,[1,.506,.204],.219)
 lamp(.798,2.874,-.688,.827,.632,[1,.571,.241])
 lamp(1.431,3.213,1.13,.76,.491,[1,.53,.22],.174)
}

// Plastered vault of the very low, tapering and offset connection between
// chambers. Both ends take their jamb points directly from the scaled plan.
function innerPassage(){
 let [A,B,C,D]=passage
 const H=1.173,R=.258
 function jamb(a,b){
  let xz=(t,h)=>[mix(a[0],b[0],t),h,mix(a[1],b[1],t)]
  return xz
 }
 const front=jamb(B,C),rear=jamb(A,D)
 quad('terracotta',front(1,.121),front(0,.121),rear(0,.121),rear(1,.121))
 for(let i of [0,1]){
   let a=i?front:rear,b=i?rear:front
   quad('ivory',a(i,.09),b(i,.09),b(i,H),a(i,H),.146)
   quad('porphyry',a(i?.994:.006,.109),b(i?.994:.006,.109),b(i?.994:.006,.169),a(i?.994:.006,.169),.23)
 }
 for(let j=0;j<24;j++){
   let t=PI*j/24,q=PI*(j+1)/24
   let curve=(side,t)=>side(.5+.5*cos(t),H+R*sin(t))
   quad('ivory',curve(front,t),curve(front,q),curve(rear,q),curve(rear,t),.228)
   for(let side of [front,rear]){
    let a=curve(side,t),b=curve(side,q),v=side===front
    let p=v?a:b,r=v?b:a
    quad('ivory',p,r,[r[0],3.96,r[2]],[p[0],3.96,p[2]],.347)
   }
 }
 // Cover the shoulders between the tapered opening and the octagon.
 for(let f of [1,-1]){
   let a=f<0?A:D,b=f<0?B:C
   let k=f<0?tombWall[1]:tombWall.at(-2)
   let j=f<0?innerWall[1]:innerWall[12]
   poly('ivory',[a,k,[k[0]+.1,f*1.834],[.283,f*1.863],j,b],.058,4.768,'BT')
 }
 group(-.026,.108,.032,PI/2,()=>{
   // Low carved lintel and the folded lower hem of its hanging cloth.
   for(let f of [-1,1]){
    box('terracotta',.424*f,.551,0,.092,1.107,.156)
    box('ivory',.551*f,.594,.024,.191,1.192,.193)
    column(.591*f,.097,.111,.051,1.091,'rosa','ivory',1,11)
    box('ivory',.557*f,1.261,.026,.211,.108,.192)
    box('rosa',.547*f,1.33,.072,.248,.061,.173)
    for(let i=0;i<7;i++)leafScroll('ivory',.564*f,1.323,.107,.262+.065*cos(i*1.047),.063,f*(i*.319-.83),-.4*f)
    for(let i=0;i<4;i++)leafScroll('ivory',.59*f,.251,.174,.303,.06,(i-1.5)*.306,.23*f)
    patera('rosa',.587*f,.811,.147,.064)
   }
   // Front carving, sampled from the actual relief. The right edge of
   // the image is cropped to omit a visitor standing by the monument.
   const arch=s=>1.058+.254*sqrt(max(0,1-(s*2-1)**2))
   projectArt('angelcarving',0,0,0,.832,1.304,[[405,94],[898,94],[875,913],[447,910]],1.312,.052,(s,t)=>{
    let u=2*s-1,h=arch(s),k=sin(t*PI),fold=.04*sin(11*tau*s)*(1-clamp(t*3.4))
    return [-.424+.848*s,mix(h-.04,2.298,t),.078+.092*k+.058*(1-u*u)+fold]
   })
   for(let f of [-1,1]){
    projectArt('angelcarving',.579*f,1.575,.119,.282,1.224,f<0?[215,95,421,955]:[[214,95],[421,95],[428,954],[218,954]],1.274,.021)
    for(let j=0;j<4;j++)leafScroll('ivory',.156*f,1.634,.217,.154+j*.036,.071,f*(.451+j*.571),-.24*f)
   }
   for(let i=0;i<3;i++){
    let pts=Array.from({length:31},(_,j)=>{
      let s=j/30,x=.42*(2*s-1)
      return [x,arch(s)-.036+.041*i+.013*cos(tau*s*11),.126+.035*sin(tau*s*11)-.017*i]
    })
    coil(i===1?'rosa':'ivory',pts,.012,5)
   }
   cruciform('gilt',0,1.299,.19,.196,.122,.022,true)
   for(let j=-1;j<=1;j++){
    let h=2.484-abs(j)*.096
    vigil(j*.323,h,.371,1.824,.058,j?'silver':'gilt',j?'lacquer':'green',true)
   }
   lamp(.217,1.842,.721,.417,.383,[1,.628,.338])
 })
}
function innerTomb(){
 let {x,z,yaw}=tombFrame
 // Wall thickness varies. The printed section preserves a slight asymmetry
 // on the western side which is independent of the angled marble bench.
 poly('ivory',[...tombWall,[-.672,1.273],[-2.964,1.57],[-3.359,.695],[-3.397,-.986],[-2.975,-1.634],[-.817,-1.515]],.036,2.928,'BT')
 group(x,0,z,yaw,()=>{
  block('floor',-1.12,1.073,.014,.111,-1.029,1.036,'B')
  for(let f of [-1,1]){
    plane('terracotta',f*.912,.114,.4,.136,1.018)
    plane('russet',0,.115,f*.424+.431,1.846,.092)
    for(let j=0;j<3;j++)plane('ivory',f*.908,.116,.211+j*.268,.102,.232)
    for(let j=0;j<4;j++)plane('column',-.836+j*.467,.117,.438,.006,.723)
  }
  // Shallow vault, incised wall joints and the stepped perimeter.
  groin('column',0,2.401,0,2.241,2.168,.652,22)
  for(let f of [-1,1]){
    box('porphyry',0,.242,.867*f,1.979,.042,.103)
    box('ivory',0,.314,.906*f,2.008,.089,.109)
    for(let j=0;j<4;j++)box('column',0,.501+.531*j,.932*f,2.029,.006,.076)
    for(let j=0;j<3;j++)box('ivory',0,2.281+.057*j,.924*f,2.181,.054,.14+.041*j)
    for(let j=0;j<4;j++)box('column',-1.021,.518+.518*j,0,.078,.006,1.916)
    for(let n=0;n<2;n++)box('column',(.33+n*.733)*f,1.313,.934, .009,1.974,.078)
  }
  // Two slabs and dark hairline joint. The covering is venerated over
  // a bench in the north wall. Subsurface volumes are left unmeasured.
  box('cipollino',-.006,.353,-.451,2.046,.473,1.034)
  box('rosa',-.009,.241,.048,1.99,.17,.121)
  for(let f of [-1,1]){
    tint(f===-1?1.054:.994,()=>{
     box('ivory',.491*f,.612,-.447,.977,.121,1.028,'B',.167)
     box('ivory',.491*f,.666,-.431,.977,.024,1.032,'B',.154)
     rod('ivory',[.496*f-.486,.663,.087],[.496*f+.486,.663,.087],.02,10)
    })
    box('grey',f*.912,.766,-.473,.216,.207,.961)
    box('russet',f*.904,.899,-.476,.227,.073,1.037)
    rod('rosa',[f*.793,.894,-.976],[f*.793,.894,.066],.022,9)
    for(let p of [1,-1])box('ivory',.459*f,.769,-.825,.953,.181,.214)
  }
  box('porphyry',-.008,.886,-.831,1.825,.062,.277)
  rod('russet',[-.881,.872,-.684],[.881,.872,-.684],.024,9)
  box('gilt',-.001,.939,-.801,1.812,.043,.207,'B')
  // Three distinct icons and the silver relief. The warm red lamp in the
  // shrine is deliberately modelled separately from the historic artwork.
  // Keep the flower vase in front of the painted centre panel. The image
  // sample above the altar rail excludes adjoining reliefs and furnishings.
  projectArt('burial',-.011,1.672,-.884,1.781,1.457,[[285,0],[918,0],[916,526],[289,527]],1.574,.007)
  projectArt('tombrelief',-.557,1.543,-.836,.598,.945,[[373,77],[952,114],[885,924],[369,921]],1.117,.019)
  seasonedFrame(-.557,1.543,-.837,.602,.954,'silver',.028)
  projectArt('risen',.619,1.386,-.76,.486,.763,[[856,197],[1269,138],[1264,689],[849,701]],.865,.003)
  seasonedFrame(.619,1.386,-.763,.487,.766,'gilt',.024)
  for(let i=-6;i<=6;i++)leafScroll('gilt',.619,1.805,-.737,.146-.009*abs(i),.039,.277*i,.21)
  for(let i=0;i<3;i++)patera('gilt',.478+i*.146,1.805,-.731,.045)
  // Embroidered frontal over the joint in the marble.
  projectArt('burial',0,0,0,.597,.301,[[521,561],[738,555],[745,705],[523,713]],1.413,.013,(s,t)=>[(s-.5)*.597,.685+t*.267+.013*cos(5*s),-.544+.019*sin(33*s)-.114*t*t*t])
  for(let i=0;i<33;i++)rod('gilt',[(i/32-.5)*.59,.69+.014*cos(i*5/32),-.598+.018*sin(i*1.031)],[(i/32-.5)*.59,.681+.014*cos(i*5/32),-.593+.018*sin(i*1.031)],.0047,4)
  // Candles disposed across the three altars, vessels and flowers.
  for(let i=0;i<4;i++)altarCandle(-.774+i*.154,.958,-.674,.33+.053*cos(1.54*i),.018,i<2?1:2)
  for(let i=0;i<3;i++)altarCandle(.362+i*.169,.954,-.665,.266,.013,i==1?2:0,'silver')
  for(let f of [-1,1]){
   altarCandle(.876*f,.925,-.132,.651,.022,1)
   altarCandle(.208*f+.025,.954,-.7,.424,.012,0)
   posy(f*.863,.931,-.424,.42,.039,9)
   posy(f*.914,.933,-.652,.335,.031,6)
  }
  posy(.123,.95,-.648,.614,.074,18)
  // Candle holder resting on the slab.
  profile('silver',-.404,.678,-.316,[[0,.061],[.03,.048],[.121,.056],[.172,.085],[.182,.087]],16)
  disk('ivory',-.404,.858,-.316,.081,16)
  for(let f of [-1,1]){
    cyl('linen',-.403+.026*f,.855,-.327,.01,.142,8)
    ellipsoid('flame',-.403+.026*f,1.016,-.327,.008,.025,.008,6,4)
  }
  lamp(-.405,1.052,-.311,.092,.134,[1,.484,.179],.139)
  // Historic inscription above the low door viewed from the bench.
  group(.972,0,.511,-PI/2,()=>{
    projectArt('tombscript',0,1.801,.025,.668,.818,[31,51,1247,1466],1.192)
  })
  group(-.968,0,.534,PI/2,()=>{
   projectArt('icon2',0,1.415,.025,.442,.638,[0,0,1000,1000],1.674)
   seasonedFrame(0,1.415,.024,.444,.639,'antique',.029)
  })
  for(let i=0;i<5;i++)vigil(.355*(i-2),2.641+abs(i-2)*.021,-.303,.424,.049,i===2?'gilt':'silver',i%2?'green':'lacquer',true)
  lamp(.302,1.837,-.289,.579,.581,[1,.753,.54])
  lamp(-.592,1.674,.083,.422,.532,[1,.59,.348])
  lamp(.579,.981,-.264,.136,.273,[.851,.839,1])
 })
}
export function chambers(){
 // The filler around the west end is intentionally limited to the exterior
 // shell. The overlaid radar traces live in the two-dimensional study.
 angelRoom()
 innerPassage()
 innerTomb()
}
