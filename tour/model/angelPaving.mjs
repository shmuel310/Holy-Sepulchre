// Dimensions traced from the horizontal section in Papadopoulou,
// Kontos and Georgopoulos (2022) Fig. 5, CC BY 4.0. Source bitmap
// enlarged 3.5x and turned -90 degrees, x offset 876px. See the study
// sections.py. This study constrains pavement geometry and colour,
// including the clipped west corners. It cannot resolve fine joints.
import {PI,cos,sin,abs,max,min,group,uv,tint,poly,quad,grid,plane,keepGrid,mix,withSeed,rand} from './geom.mjs'
import {pedestal,chapelDatum,innerWall} from './measures.mjs'
import {cat,sheet} from './shrineKit.mjs'
const nero='chapelDepth',rose='chapelRosa',warm='chapelStone',gold='chapelSun',pale='chapelSnow'
const Y=chapelDatum
// Use the centre of the stone, not the symmetry axis of the frame,
// as the common anchor. Width and length differ slightly.
function p(x,z,h=0){
 const [X,Z]=pedestal
 return [X+(x-404)/272.5,Y+h,Z+(z-513)/267.6]
}
const coord=([x,y,z])=>[x,-z]
function patch(m,h,tl,tr,br,bl){
 const u=tr[0]-tl[0],v=tr[1]-tl[1],w=bl[0]-tl[0],k=bl[1]-tl[1]
 const a=[tl,tr,br,bl].map(t=>p(...t,h))
 const b=u*k-w*v<0?a:[a[3],a[2],a[1],a[0]]
 uv(rand(-.86,.815),rand(-.431,.741),()=>tint(rand(.914,1.057),()=>quad(m,...b,.112)))
}
function square(m,h,x,z,u,v){
 patch(m,h,[x,z],[u,z],[u,v],[x,v])
}
const mix2=([x,y],[a,b],t)=>[mix(x,a,t),mix(y,b,t)]
function border(m,h,loop,inside){
 for(let j=0;j<loop.length;j++){
   let k=(j+1)%loop.length
   patch(m,h,loop[j],loop[k],inside[k],inside[j])
 }
}
// The four white petals touch a black band on each side. Each
// contour is a separate set of readings in the figured plan, from
// the tip of the petal towards the stone. s measures length.
function petal(a,b,c,d){
 for(let [A,B,m,h] of [[a,b,nero,.00094],[b,c,pale,.00102],[c,d,nero,.00098]]){
    const left=cat(A,.2),right=cat(B,.2),test=cat(A,.29)
    const flip=(test[0]-left[0])*(right[1]-left[1])>(test[1]-left[1])*(right[0]-left[0])
    keepGrid(16,2,()=>sheet(m,32,4,(s,t)=>p(...mix2(cat(A,s),cat(B,s),t),h),flip,coord))
 }
}
export function angelPaving(){
 // Bed of the pavement returns into the east gate, under the timber
 // doors. A small overlap into the wall hides the joint in the linings.
 const bed=innerWall.map(([x,z])=>[1.04*x-.054,1.042*z])
 bed.splice(7,0,[3.583,-.538],[3.583,.589])
 poly('shrineSeam',bed,.019,Y-.004,'B')
 poly(rose,bed,Y-.004,Y-.00265,'BS')
 withSeed(2271,()=>{
  // Plan from outer contour to the inner line of the dark band.
  const outer=[[205,160],[678,164],[728,213],[725,791],[671,863],[187,861],[140,783],[115,579],[109,459],[148,263]]
  const inner=[[225,195],[661,199],[693,229],[689,773],[656,827],[212,827],[174,764],[149,577],[145,465],[181,275]]
  const apron=[[157,44],[712,51],[816,151],[809,866],[717,950],[121,949],[47,843],[9,598],[1,427],[53,177]]
  for(let j=0;j<apron.length;j++){
   const k=(j+1)%apron.length
   patch([gold,gold,gold,rose,gold,rose,rose,rose,gold,rose][j],-.00194,apron[j],apron[k],outer[k],outer[j])
  }
  // Fan-shaped flags span the interior of the frame. Joint lines
  // run to the wide central square, beneath the inlays.
  for(let j=0;j<inner.length;j++){
   const k=(j+1)%inner.length
   const inside=q=>mix2([397,511],q,.206)
   patch(warm,-.00094,inner[j],inner[k],inside(inner[k]),inside(inner[j]))
  }
  border(nero,-.00033,outer,inner)
  // Axial bands taper on the approach to the low western doorway.
  square(nero,.00013,332,164,455,857)
  square(nero,.00024,123,450,726,573)
  square(pale,.00033,369,161,420,864)
  patch(pale,.00054,[111,486],[725,482],[725,536],[115,539])
  petal(
   [[157,256],[221,255],[291,286],[319,328],[328,369],[340,395]],
   [[159,268],[213,292],[274,321],[298,341],[300,367],[309,396]],
   [[160,270],[189,324],[209,366],[231,397],[250,408],[278,412]],
   [[148,273],[170,349],[204,408],[232,431],[253,438],[275,455]])
  petal(
   [[695,188],[590,219],[514,262],[468,295],[442,343],[408,384]],
   [[686,203],[597,258],[535,296],[504,328],[499,354],[475,388]],
   [[686,204],[622,297],[585,367],[558,400],[535,405],[518,409]],
   [[709,204],[655,330],[606,398],[570,422],[541,434],[519,445]])
  petal(
   [[146,773],[155,731],[176,671],[210,610],[238,577],[270,561]],
   [[168,753],[189,707],[209,665],[232,632],[256,608],[279,597]],
   [[169,754],[209,728],[254,704],[286,682],[294,655],[307,624]],
   [[154,790],[256,740],[307,711],[324,693],[332,665],[343,630]])
  petal(
   [[677,827],[589,783],[539,750],[505,733],[474,705],[431,630]],
   [[680,801],[614,756],[556,723],[515,692],[496,665],[485,632]],
   [[680,798],[640,730],[592,658],[568,629],[541,620],[518,618]],
   [[703,799],[658,695],[612,621],[587,602],[560,591],[514,582]])
  const squareA=[[271,383],[523,384],[524,639],[269,640]]
  const squareB=[[310,420],[489,420],[489,602],[311,602]]
  border(warm,.00167,squareA,squareB)
  square(pale,.00174,310,420,489,603)
  square(rose,.0009,734,365,904,656)
 })
}
