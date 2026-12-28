import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {projectArt,patera,leafScroll,seasonedFrame} from './ornament.mjs'
// Side door stations. In local coordinates +Z points into the choir,
// and the centre of the doorway is below the gallery of the same width.
const peach='breccia',g='gilt',marble='crema'
function shafts(f){
 for(let j of [-1,1]){
   let x=j*.815
   box('peach',x,.388,.097,.438,.776,.434,'B')
   profile(peach,x,0,.128,[[.764,.205],[.801,.192],[.828,.167],[.896,.172],[.962,.185],[1.022,.143],[1.067,.175],[1.113,.177],[1.203,.158],[1.328,.204],[1.469,.22],[1.526,.211],[1.696,.156],[1.757,.127],[1.793,.172],[1.836,.181],[1.882,.102]],14)
   let pt=(s,t)=>{
     let a=tau*(s+t*j*.751),r=.104+.005*cos(12*tau*s)
     return [x+sin(a)*r,1.876+t*1.816,.137+cos(a)*r]
   }
   grid('breccia',36,20,(s,t)=>{
    let p=pt(s,t)
    return [p,unit(crossP(minus(pt(s+.001,t),pt(s-.001,t)),minus(pt(s,t+.001),pt(s,t-.001)))),s*.615,t*1.826]
   })
   box('peach',x,3.768,.119,.266,.169,.261)
   box('honey',x,3.872,.12,.309,.059,.342)
   patera('crema',x,3.759,.261,.086,6)
   // Engaged flanking half-columns form the jamb of the great pier.
   box(peach,j*2.071,2.453,.024,.339,5.35,.471)
   for(let [h,w,t,m] of [[.821,.485,.095,peach],[1.393,.363,.986,'peach'],[1.925,.46,.104,'honey'],[3.797,.401,.153,'honey'],[5.104,.459,.167,marble]]){
    box(m,j*2.081,h,.046,w,t,.506)
   }
 }
}
function wingIcons(f){
 // The north and south views show different standing saints. The two
 // foreshortened source panels are measured with separate quadrilaterals.
 for(let j of [-1,1]){
   let x=j*1.43
   group(x,0,0,0,()=>{
     box('peach',0,1.893,-.29,1.24,3.816,.687)
     box('porphyry',0,2.763,.083,.996,1.863,.102)
     let south=f===1
     let image=south?'southern':'standN'
     let corners=south?(j>0?[[738,1016],[795,1006],[789,1171],[732,1167]]:[[505,1021],[551,1018],[544,1166],[497,1160]]):
       (j>0?[[233,134],[335,195],[318,676],[202,689]]:[[758,413],[833,437],[834,774],[732,746]])
     box('gilt',0,2.77,.149,.844,1.703,.059)
     projectArt(image,0,2.771,.188,.752,1.592,corners,1.106)
     for(let h of [1.834,3.698])box('green',0,h,.114,.971,.046,.129)
     for(let s of [-1,1]){
       box(peach,.477*s,2.797,.148,.057,1.894,.087)
       rod(g,[s*.397,1.926,.199],[s*.397,3.602,.199],.013,5)
     }
     box('honey',0,1.307,.051,1.014,1.014,.136)
     box('smoke',0,1.306,.127,.822,.548,.037)
     box('porphyry',0,1.309,.146,.772,.502,.043)
     for(let [y,d,m] of [[.761,.104,'honey'],[.843,.041,'peach'],[1.753,.102,'honey'],[1.825,.06,'green']])box(m,0,y,.117,1.027,d,.178)
   })
 }
 // An inscribed strip runs through the joints of the architrave.
 for(let i=-1;i<=1;i++){
   let [x,w]=i>0?[1.451,1.011]:i<0?[-1.452,1.008]:[0,1.359]
   box('peach',x,3.801,.076,w+.128,.28,.312)
   box('green',x,3.801,.235,w,.153,.036)
   // Fragments of the side inscriptions are visible in the survey photos.
   // Keep the distinct words on the north and south doors.
   const N=[[[741,52],[872,90],[864,128],[731,94]],[[453,29],[677,98],[684,135],[454,65]],[[243,0],[370,39],[372,64],[233,31]]]
   const S=[[[500,985],[564,980],[564,995],[500,996]],[[594,981],[688,974],[688,987],[594,994]],[[721,973],[798,968],[798,980],[721,985]]]
   const list=f>0?S:N
   projectArt(f>0?'southern':'standN',x,3.801,.257,w-.014,.126,list[i+1],1.235)
   for(let y of [3.684,3.914])box(peach,x,y,.117,w+.085,.064,.29)
 }
}
function tripleCrown(){
 // Three upper arched openings, with a narrow gallery above.
 for(let j of [-1,0,1]){
   let x=j*1.437,r=j?.481:.687
   let w=j?1.251:1.624
   archWall('smoke',x,3.896,-.308,w,1.744,.624,r,.039,.028,16)
   tympanum('walnut',x,3.931,-.622,r,.022)
   archBand(peach,x,3.929,.061,r,.128,.159,.028,20)
   mould('honey',x,3.931,.168,r+.101,.028,.023,17)
   if(j!==0){
     for(let i=0;i<3;i++)rod('brass',[x+(i-1)*.159,3.931,-.247],[x+(i-1)*.159,4.404,-.247],.012,5)
   }
 }
 for(let [m,w,t,d,z,h] of [[peach,4.29,.17,.328,.063,5.053],['green',4.33,.047,.406,.031,5.148],['honey',4.297,.073,.375,.061,5.201],[marble,4.32,.085,.467,.026,5.594],['peach',4.411,.053,.533,.066,5.664]]){
   box(m,0,h,z,w,t,d)
 }
 for(let i=-6;i<=6;i++){
   box('crema',i*.324,5.382,.145,.081,.327,.1)
   box('honey',i*.324,5.256,.14,.116,.073,.131)
 }
 profile('peach',0,0,.17,[[4.744,.125],[4.811,.266],[4.876,.416],[4.997,.555],[5.081,.551],[5.123,.58]],26,-PI/2,PI)
 tube('porphyry',0,5.124,.17,.562,.566,.449,24,'',-PI/2,PI)
 profile('crema',0,0,.17,[[5.108,.584],[5.171,.598],[5.226,.59],[5.238,.539]],24,-PI/2,PI)
 tube(marble,0,5.543,.17,.591,.597,.104,18,'T',-PI/2,PI)
 for(let i=-3;i<=3;i++){
   let a=i*PI/7
   cyl('crema',.577*sin(a),5.172,.17+.577*cos(a),.034,.461,7,'')
 }
}
function door(f){
 // A true opening through the side wall, as on Harvey plate I.
 // The intervening stone screens seen on either side of the passage
 // vary in width. Neither is part of the visitor route.
 group(f*5.138,0,2.528,-PI/2*f,()=>{
  archWall('wash',0,-.012,-.682,1.587,3.87,.505,.598,2.663,.175,24)
  archBand('honey',0,2.651,-.401,.594,.107,.104,.175,24)
  scallop(marble,0,2.654,-.377,.589,.173,17,.006,.036,1)
  for(let j of [-1,1]){
    box('green',.628*j,1.326,-.38,.106,2.685,.203)
    box('peach',.657*j,2.649,-.368,.175,.109,.194)
    block('inner',j*1.53-.88,j*1.53+.88,-.719,3.951,-2.109,-.499)
    box('honey',.604*j,1.323,-1.489,.116,2.675,1.243)
    box('green',.709*j,1.655,-.171,.065,3.367,.456)
  }
  // Egress into the ambulatory is four steps below the choir.
  for(let j=0;j<4;j++){
    let h=-.165*j
    box('ivory',0,(h-.688)*.5,-1.382-j*.312,1.374,.688+h,.328,'B')
  }
  box('floor',0,-.372,-.85,1.402,.736,1.23,'B')
  archWall('wash',0,-.663,-2.095,2.314,4.644,.278,.607,2.881,.17,20)
  // The northern return was recased. Its timber leaf now reads
  // against the pale wall of the north aisle (arcDetails.mjs).
  if(f>0)group(0,0,-2.244,PI,()=>{
    frame('honey',0,.032,0,.619,2.212,.134,.227,.169,20)
    for(let j of [-1,1])column(j*.792,-.662,.038,.129,2.96,'smoke',marble,1,10)
  })
  // A transom and the return below the clerestory.
  box('inner',0,4.459,-1.416,4.217,1.221,1.61)
  box('inner',0,7.285,-1.159,4.422,4.545,2.183)
  box('honey',0,5.173,-1.256,4.362,.128,2.199)
  tripleCrown();wingIcons(f);shafts(f)
  lamp(0,2.612,-.899,1.863,.742,[1,.82,.653])
  lamp(.122,3.221,1.512,3.262,1.051,[1,.839,.623])
 })
}
function chair(x,high){
 group(x,.313,-.632,0,()=>{
   let y=1.23+(high?.161:0)
   box('walnut',0,.773,-.039,.556,1.423,.12)
   box('wood',0,.478,.167,.528,.137,.631)
   tympanum('wood',0,y,-.056,.279,.062,17)
   rod('cedar',[0,y,-.053],[0,y,.031],.269,15,.273,true)
   archBand('cedar',0,y,.055,.234,.039,.061,.025,14)
   // The carved panel is bounded by the oak rails of the backrest.
   projectArt('standN',0,.964,.051,.384,.986,[[384,788],[463,776],[470,1184],[382,1199]],1.34)
   mould('walnut',0,y,.091,.249,.021,.032,15)
   patera('cedar',0,y+.044,.082,.112,7)
   for(let j of [-1,1]){
     profile('wood',j*.237,0,.038,[[0,.034],[.924,.035],[.951,.047],[1.013,.035],[y,.033],[y+.063,.05],[y+.139,.016]],7)
     box('walnut',.239*j,.278,.413,.064,.571,.086)
     box('wood',.241*j,.845,.214,.077,.059,.518)
     profile('walnut',j*.241,.463,.43,[[0,.031],[.084,.054],[.205,.021],[.314,.042],[.383,.027]],7)
     leafScroll('cedar',0,y+.203,0,.155,.073,.378*j,.153)
   }
   if(high)cruciform('brass',0,y+.247,-.031,.219,.145,.021,true)
 })
}
function eagle(){
 // Freestanding wooden lectern on a carved octagonal plinth.
 profile('wood',0,.309,0,[[0,.312],[.048,.313],[.066,.276],[.104,.261],[.127,.242],[.173,.245],[.193,.231],[.788,.237],[.813,.271],[.833,.286],[.875,.274],[.954,.313],[1.023,.321],[1.048,.327],[1.081,.31]],8,PI/8)
 ring(0,.309,0,.22,8,i=>{
   projectArt('eagle',0,.514,.004,.161,.575,[[598,1385],[729,1399],[721,1688],[603,1696]],1.23)
   rod('cedar',[.086,.147,.004],[.087,.807,.011],.02,6)
   projectArt('eagle',0,.945,.053,.206,.142,[[543,1143],[753,1153],[733,1305],[561,1294]],1.19,0,(s,t)=>[(s-.5)*.216,.868+t*.16,.041+.042*t])
 })
 disk('cedar',0,1.394,0,.331,8)
 cyl('walnut',0,1.393,0,.042,.106,8)
 box('wood',0,1.472,0,.541,.028,.538)
 for(let j=0;j<4;j++)group(0,0,0,j*PI/2,()=>{
   let q=(u,v)=>[.479*(u-.5),1.489+v*.279,.217-v*.153]
   let rect=j===0?[537,768,867,1016]:[523,767,877,1021]
   grid('eagle',5,6,(s,t)=>[q(s,t),unit([0,.49,1]),mix(rect[0],rect[2],s)/1280,1-mix(rect[3],rect[1],t)/1707])
   box('walnut',0,1.481,.249,.505,.067,.043)
   for(let f of [-1,1])rod('cedar',q(.486*f+.5,0),q(.487*f+.5,1),.018,6)
 })
 sphere('cedar',0,1.784,0,.05,7,5)
 cruciform('wood',0,1.809,0,.167,.117,.021,true)
}
function stalls(f){
  group(f*3.054,0,3.674,-f*PI/2,()=>{
   // The singers' stalls and book rest form a short arc.
   const floorPoly=[[-.94,-1.014],[.98,-1.014],[1.04,.145],[.961,.536],[.621,.873],[.317,.949],[-.286,.949],[-.627,.912],[-.979,.432]]
   poly('wood',floorPoly,-.032,.317,'B')
   for(let i=-1;i<=1;i++)chair(i*.579,i===0)
   group(.001,.002,.445,.081*f,eagle)
   // Curved rail and paired ball-ended posts.
   const r=.899
   const H=1.041
   for(let i=0;i<=13;i++){
    let a=i*.159-.923,b=(i+1)*.159-.923
    let x=r*sin(a),z=r*cos(a)+.021
    profile('wood',x,.315,z,[[0,.039],[.064,.041],[.091,.023],[.269,.021],[.524,.019],[.581,.032],[.682,.026],[.731,.042]],7)
    if(i<13)rod('cedar',[x,H,z],[r*sin(b),H,r*cos(b)+.021],.029,7)
    if(!i||i===13)sphere('walnut',x,1.103,z,.044,7,4)
   }
  })
}
export function choirDoors(){
 for(let f of [-1,1]){
   door(f)
   stalls(f)
 }
}
