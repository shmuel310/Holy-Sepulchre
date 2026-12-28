import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutDome,cutRing,withSeed} from './geom.mjs'
import {projectArt,patera,vigil,seasonedFrame,leafScroll} from './ornament.mjs'
import {cave} from './kokhim.mjs'

// West of the two square piers. u = right when facing the altar, v = west
// of the stone screen. The four corners taper as on Harvey I. See also
// Plate III and the depth estimates from the three photographs by Bahnfrend.
const Z=4.876,R=3.042,B=1.852,C=2.585,H=4.203
function half(z){return mix(B,R,z/Z)}
function basilicaDoor(){
 const w=4.061,h=3.057,r=.572,s=1.746
 archWall('basilica',0,-.002,-.185,w,h+.002,.37,r,s,0,23,'TB')
 archWall('basilica',0,h,-.185,w,4.39-h,.37,.146,.538,0,10,'B')
 for(let f of [0,PI]){
  group(0,0,f===0?0:-.37,f,()=>{
    for(let i=0;i<11;i++)tint(rand(.942,1.037),()=>uv(rand(),rand(),()=>archBand('dressed',0,s,-.004,r+.002,.208,.032,0,3,i/11+.0009,(i+1)/11-.0009,'K')))
    for(let i of [-1,1]){
      box('dressed',i*(r+.102),s*.5,-.003,.208,s-.003,.021,'K')
      for(let y=.022;y<s;y+=.426)box('pool',i*(r+.102),y,.009,.206,.005,.004)
      box('dressed',i*1.714,1.241,.092,.36,2.506,.191)
      box('keyed',i*1.714,2.553,.116,.436,.212,.358)
      box('white',i*1.714,2.644,.121,.463,.038,.364)
    }
    // shallow blind relieving arch and surrounding springers
    archBand('basilica',0,2.664,-.044,1.533,.228,.282,0,25)
    if(f===0)return
    // wooden leaves open against the side walls of the entry
    for(let i of [-1,1])group(i*.558,.017,.023,-.15*i,()=>{
     let m='walnut'
     box(m,i*.276,.808,0,.545,1.612,.064)
     for(let j of [-.54,.02,.589]){
       box('stain',i*.276,.792+j,.033,.416,.445,.026)
       for(let s of [-1,1]){
        box(m,i*.278,.792+j+.222*s,.059,.454,.033,.039,'K')
        box(m,i*(.278+.212*s),.792+j,.055,.034,.432,.046,'K')
       }
       box('iron',.049*i,.808+j,.061,.196,.054,.041)
       cyl('bronze',.004*i,.792+j,.063,.021,.167,8)
     }
     box(m,.503*i,.811,.045,.078,1.611,.046)
     sphere('bronze',.437*i,.921,.095,.039,9,6)
    })
    // Worn stone sill and narrow upper opening.
    block('ligature',-.755,.755,-.057,.019,-.442,.104)
  })
 }
 box('opal',0,3.39,-.218,.312,.712,.023)
 box('pitch',0,3.389,-.189,.032,.732,.036)
 for(let y of [3.092,3.314,3.548])box('stain',0,y,-.162,.33,.026,.058)
 lamp(0,3.543,.227,.69,.368,[.81,.885,1])
 halo(0,3.414,.101,.234,[.88,.824,.679],.141)
 // coursing and writing on the stone, to either side of the door
 projectArt('syrwood',-1.058,1.307,.007,.798,2.536,[[345,741],[534,734],[526,1338],[321,1329]],.915)
 projectArt('syrwood',1.089,1.307,.007,.792,2.536,[[345,741],[534,734],[526,1338],[321,1329]],.922)
 // closure behind the webs with a low band of deep shadows
 box('basilica',0,5.101,-.15,4.983,1.819,.473)
 box('night',0,6.109,-.068,4.689,.51,.138)
 for(let f of [-1,1])box('dressed',f*.754,6.107,-.161,.218,.437,.336)
 box('dressed',0,7.263,-.018,4.732,1.856,.462)
 box('basilica',0,6.382,-.249,4.755,.111,.146)
 box('ivory',0,-.052,-.997,2.888,.071,1.557)
 block('ligature',-1.393,1.392,-.079,-.014,-1.913,-1.592)
}
function sideDoor(f){
 // On the left-hand side the inner face points toward +u, towards -u
 // on the right. Both doors fall approximately two metres behind the screen.
 const u=f*half(2.014),v=2.014
 group(u,0,v,atan2(-f,.244),()=>{
  const r=.468,s=1.79
  archWall(f>0?'chipping':'burn',0,-.044,-.23,5.529,4.58,.443,r,s+.044,0,21,'TB')
  // closed timber door with upper wrought iron tracery
  box('night',0,1.079,-.346,1.027,2.335,.086)
  box('walnut',0,.901,-.061,.914,1.767,.061)
  for(let j=0;j<7;j++)tint(rand(.787,1.063),()=>box('walnut',(j-3)*.129,.907,-.019,.125,1.738,.03,'K'))
  for(let i of [-1,1])box('stain',i*.457,.905,.018,.043,1.811,.072)
  box('walnut',0,1.791,.008,.961,.05,.063)
  for(let j of [-1,1])for(let i=0;i<3;i++){
   let x=j*(i+.5)*.131,y=s+.088,k=.128+.054*cos(x*6)
   let A=Array.from({length:22},(_,n)=>{
    let a=tau*n*.072,b=(1-.032*n)*.112
    return [x+j*b*.59*sin(a),y+.055+(k-.004*n)*cos(a),-.041]
   })
   rod('iron',[x,s,-.041],[x,s+sqrt(r*r-x*x),-.041],.009,6)
   coil('iron',A,.009,5)
  }
  archBand('smut',0,s,-.018,r,.108,.074,0,17,0,1,'K')
  if(f>0)projectArt('syraltar',-.006,.901,.002,.847,1.702,[[961,482],[1066,475],[1064,731],[961,711]],1.68)
  // Hanging icons and the iron staples that carry the lamp stays.
  const corners=f>0?[[958,267],[1053,253],[1055,344],[958,354]]:[[85,158],[187,169],[191,295],[86,296]]
  projectArt(f>0?'syraltar':'syrvault',0,2.817,.05,.682,.736,corners,f>0?1.968:1.226)
  seasonedFrame(0,2.817,.056,.679,.731,'lead',.024)
  for(let j of [-1,1])box('bronzeshade',j*.339,2.817,.053,.023,.826,.086)
  for(let i of [-1,1]){
    let x=i*.845
    let pts=[[x,2.079,.007],[x,2.044,.078],[x,2.131,.114],[x,2.388,.117],[x,2.454,.08],[x,2.392,.014]]
    coil('iron',pts,.014,7)
    for(let k=0;k<4;k++)sphere('iron',x+.003*k,2.057-.039*k,.072,.029-k*.002,7,4)
  }
  // Low blocks and patches where the lime coat has fallen away.
  for(let t of [-1,1]){
    let n=t===f?5:4
    for(let j=0;j<n;j++){
      let x=t*(.793+.392*j),w=rand(.264,.576)
      for(let i=0;i<(j%3===0?3:2);i++){
       let d=rand(.035,.082),y=.031+i*.213+rand(-.07,.039)
       tint(rand(.794,1.026),()=>grid(i?'limestone':'channel',6,5,(s,t)=>{
         let k=sin(s*PI)*sin(t*PI)
         return [[x+w*(s-.5),y+t*.314+rand(-.022,.022),-.043+k*d+rand(.005,.059)],unit([.6*(s-.5),t-.5,1]),s*w+x,t*.364+y]
       }))
      }
    }
  }
 })
}

function vault(){
 // Taper the four webs together in local coordinates. The transverse
 // sections share spring lines with the imposts on the screen.
 const P=(x,y,z)=>[x*half(Z*(z+1)*.5),y,Z*(z+1)*.5]
 for(let i=0;i<4;i++){
   let s=sin(i*PI/2),c=cos(i*PI/2)
   grid(i!==1?'burn':'spall',36,14,(u,v)=>{
    let a=u*PI,x=cos(a),z=mix(abs(x),1,v),k=sin(a)
    let q=P(x*c+z*s,C+(H-C)*k,x*-s+z*c)
    let e=(.017*sin(6*u+v+i*5)+.018*sin(5*v-3*u)+.022*sin(29*u+v*9))*k*sin(PI*v)
    q[1]+=e
    let r=i%2?Z*.5:half(q[2])
    return [q,unit([-(H-C)*c*x,-r*k,(H-C)*s*x]),(a+i)*2.31,z*2.355]
   },true)
   // Lime ridges and remnants of faded reddish paint on all four arrises.
   let pts=Array.from({length:20},(_,j)=>{
    let a=PI*.5*j/19,x=cos(a)
    return P(x*(c+s),C+(H-C)*sin(a),x*(c-s))
   })
   coil('tufa',pts,.062,6)
   for(let j=0;j<19;j++)if(rand()>.244){
     let p=pts[j],q=pts[j+1]
     rod('salmon',plus(p,[0,-.058,0]),plus(interp(p,q,rand(.642,1)),[0,-.052,0]),.017,6)
   }
 }
 // Minor transverse reinforcement just short of the western conch.
 grid('dressed',34,4,(s,t)=>{
   let a=PI*s,z=Z-.209+.298*t
   return [[cos(a)*half(z),C+(H-C)*sin(a)-.068,z],unit([-cos(a)*(H-C),-R*sin(a),0]),a*R,t*.298]
 },true)
 for(let v of [-.203,.081]){
  let g=Array.from({length:34},(_,j)=>[cos(j*PI/33)*half(Z+v),C+(H-C)*sin(j*PI/33)-.044,Z+v])
  coil(v<0?'calcite':'tufa',g,.039,6)
 }
 // The half dome over the apse is wider than its rise.
 let r=R+.06
 grid('burn',42,19,(s,t)=>{
   let a=(s-.5)*PI,b=PI*.5*t
   let k=sin(13*a+2*b)*sin(31*b-9*a)*.046*sin(t*PI)
   let D=r*cos(b)+k
   return [[sin(a)*D,C+(H-C)*sin(b)+k,Z+cos(a)*D],unit([-sin(a)*cos(b),-r/(H-C)*sin(b),-cos(a)*cos(b)]),r*cos(b)*sin(a),r*cos(b)*cos(a)]
 },true)
 // Cover the extrados with continuous masonry at the upper level.
 block('inner',-3.39,3.39,4.24,4.612,-.212,Z+.042,'K')
 disk('dressed',0,4.27,Z,3.631,30,false,0,-PI/2,PI)
 disk('floor',0,4.712,Z,3.632,30,true,0,-PI/2,PI)
 cutRing(0,4.27,Z,.445,0,3.632,30,-PI/2,PI)
}
function apse(){
 const d=Z,r=R,a=-PI*.5,b=1.229,L=b-a
 cutRing(0,-.167,d,2.811,r,r+.384,36,a,L)
 // Soot darkens the lime in the lower part. Individual pieces of exposed
 // masonry interrupt the uneven face without changing the basic radius.
 tube('mortar',0,-.167,d,r,r,2.82,36,'',a,L,true,.282)
 tube('smut',0,2.57,d,r,r,1.729,40,'',a,PI,true,.37)
 for(let j=0;j<6;j++){
   let n=13+j%3,y=.405*j
   for(let k=0;k<n;k++){
    if(rand()<(j<3?.26:.51))continue
    let k0=(k+.008)/n,k1=(k+.994)/n,w=rand(.034,.097)
    let m=pick(['spall','chisel','mortar','smut','chipping','exposed'])
    tint(rand(.932,1.157),()=>grid(m,9,6,(s,t)=>{
       let u=mix(k0,k1,s),f=sin(PI*s)*sin(PI*t)
       let h=y+t*.4+rand(-.032,.032),A=a+u*L
       let D=r+.013-w*f+rand(-.016,.005)
       return [[D*sin(A),h,d+D*cos(A)],unit([-sin(A)+.123*(s-.5),.34*(t-.5),-cos(A)]),r*A,h]
    },true))
   }
 }
 for(let f of [-1,1]){
   let k=2.96*f
   box('chisel',k,1.289,4.801,.269,2.622,.151)
   box('dressed',k,2.529,4.788,.344,.196,.241)
 }
 // Capping stones under the masonry and parapet on the lead of the western bay
 cutRing(0,2.42,d,13.59,r+.062,r+.797,33,a,PI)
 cutRing(0,4.35,d,11.657,r-.056,r+.071,33,a,PI)
 tube('inner',0,4.375,d,r-.056,r-.056,11.633,33,'',a,PI,true)
 tube('ash',0,2.257,d,r+.797,r+.797,13.769,33,'',a,PI)
 tube('rough',0,-.2,d,r+.385,r+.385,2.552,32,'',a,L)
 disk('rough',0,2.29,d,r+.798,32,false,r+.068,a,PI)
 disk('terrace',0,8.15,d,r+.358,32,false,0,a,PI)
 disk('paving',0,8.945,d,r+.358,32,true,0,a,PI)
 cutRing(0,8.15,d,.795,0,r+.358,32,a,PI)
 tag('roof',()=>{
   disk('terrace',0,16.04,d,r+.796,33,true,0,a,PI)
   disk('inner',0,15.732,d,r+.761,33,false,0,a,PI)
   cutRing(0,15.732,d,.31,0,r+.796,33,a,PI)
   cutRing(0,16.02,d,.599,r+.421,r+.804,30,a,PI)
   for(let D of [r+.421,r+.803])tube('block',0,16.017,d,D,D,.577,30,'',a,PI,D<r+.6)
   disk('lime',0,16.598,d,r+.833,30,true,r+.394,a,PI)
   for(let f of [-1,1]){
    box('block',3.617*f,16.245,d-.139,.431,.719,1.612)
    box('lime',3.617*f,16.608,d-.139,.49,.059,1.636)
   }
 })
 // Close the gap left by the opening in the gallery ring, above the low vault.
 for(let f of [-1,1]){
   let H=f>0?2.419:-.217
   block('ash',f>0?3.207:-4.453,f>0?6.97:-3.143,H,16.026,2.817,4.959)
   block('ash',f>0?2.975:-3.932,f>0?3.844:-2.96,4.292,15.825,-.21,d+.06)
   block('inner',f>0?1.994:-3.991,f>0?3.924:-2.001,5.775,8.649,-.199,.321)
 }
 // Slabs stop before the stepped throat of the tomb.
 grain(.327,()=>{
   poly('paving',[[-1.91,-1.603],[1.919,-1.603],[3.04,Z],[2.932,5.898],[-3.27,Z]],-.162,-.002,'B')
   disk('paving',0,-.001,d,r+.067,42,true,0,-PI/2,PI,.32)
 })
 for(let i=0;i<=16;i++)for(let j=-4;j<=4;j++){
   let x=.623*j+(i%2)*.04,z=-1.241+.532*i
   if(z>Z?hypot(x,z-Z)>R-.272:abs(x)>half(z)+.078)continue
   let w=.621+rand(-.014,-.003),y=rand(.0007,.0032)
   tint(rand(.884,1.055),()=>plane('buff',x,y,z,w,.528,.18))
 }
 lamp(-1.448,2.49,5.577,1.35,1.559,[1,.824,.633])
 lamp(1.855,1.855,5.597,.364,.877,[.944,.784,.671])
}


function crest(){
  // Curved lower edge, double volutes and the eight-rayed star. Trace the
  // outer moulding in the same image coordinates as the surface sample.
  const p=[[87,322],[98,276],[112,288],[123,283],[139,263],[151,240],[158,210],[181,189],[207,173],[231,162],[266,154],[288,153],[316,157],[346,168],[379,187],[410,211],[409,226],[421,258],[446,289],[456,270],[475,277],[489,298],[473,322],[481,336]]
  let bottom=u=>372+u*5-31.3*sin(PI*clamp((u-.206)*1.561))
  let P=(x,y,z)=>[(x-287)*.00366,2.591+(375-y)*.004168,z]
  let tex=(x,y)=>[(462+x)/1280,1-(348+y)/1597]
  const pl=(i,y)=>{
   let [x,h]=p[i],s=(x-87)/394
   return [x,mix(bottom(s),h,y)]
  }
  tint(1.39,()=>grid('syrwood',p.length-1,14,(u,v,i)=>{
   let [x,y]=pl(i,v)
   let depth=1.145+.081*sin(PI*clamp((x-85)/396))+.012*sin(6*v*PI)
   return [P(x,y,depth),unit([.32*(u-.5),-.146,1]),...tex(x,y)]
  }))
  grid('walnut',p.length-1,3,(u,v,i)=>{
    let [x,y]=pl(i,v)
    return [P(x,y,.992),[0,0,-1],x/250,y/250]
  },true)
  for(let f of [0,1]){
    grid('walnut',p.length-1,2,(u,v,i)=>{
     let [x,y]=pl(i,f)
     return [P(x,y,mix(.992,1.145+.081*sin(PI*clamp((x-85)/396)),v)),[0,f?1:-1,0],x/260,v*.17]
    },f===1)
    let A=p.map(([x,y],i)=>{
     if(i>17&&f===0)x=410+(i-17)*10
     return P(x,f?y:bottom((x-87)/394),1.142+.08*sin(PI*clamp((x-85)/396)))
    })
    coil('bronzeshade',A,.017,7)
  }
  // Slender gilded fillets under the arched head.
  for(let i of [0,1]){
   let V=Array.from({length:24},(_,j)=>{
    let x=150+273*j/23,y=327+7*j/23-51*sin(PI*j/23)+55*i
    return P(x,y,1.157+.076*sin(PI*(x-85)/396))
   })
   coil(i?'stain':'antique',V,i?.026:.012,7)
  }
  for(let i of [-1,1]){
   let V=Array.from({length:26},(_,j)=>{
    let a=-.14+7.8*j/25,d=.136-j*.0036
    return [i*(.607+d*cos(a)),2.696+d*sin(a),1.176+j*.0006]
   })
   coil('stain',V,.022,7)
   for(let j=0;j<4;j++)leafScroll(j%2?'antique':'bronzeshade',.632*i,2.646-j*.135,1.17,.092,.069,i*2.291,.46)
  }
  for(let k=0;k<8;k++)leafScroll(k%2?'gilt':'bronzeplate',-.013,3.287,1.219,.166,.052,k*PI/4,.024)
  sphere('brass',-.014,3.287,1.251,.037,12,6)
  box('walnut',0,3.621,1.032,.083,.944,.097)
  box('bronzeshade',0,3.974,1.044,.456,.051,.041)
}
function retable(){
 // The table and painted screen are aligned with each other, with a
 // slight rotation from the gallery. No new imagery fills the lost corner.
 group(.077,0,.011,-.041,()=>{
  let W=.677
  box('gesso',0,.441,1.439,1.312,.906,.886)
  for(let f of [-1,1])group(f*.66,.448,1.453,f*PI*.5,()=>projectArt('syrpaint',0,0,.003,.827,.847,[[235,998],[423,1092],[392,1474],[231,1421]],.992))
  for(let v of [.463,.69])box('stain',0,v,1.916,1.318,.059,.059)
  // Recess and splits in the individual boards under the ledge.
  const wood=[[178,204,917,1175],[210,237,919,1173],[238,291,913,1174],[294,349,911,1146],[354,383,942,1128],[385,416,943,1169],[424,481,914,1152],[482,531,893,1152],[534,559,899,1151]]
  for(let [a,b,c,d] of wood){
   let X=k=>.656*(k-363)/197,Y=m=>(1175-m)*.003068
   let x1=X(a),x2=X(b),y1=Y(d),y2=Y(c),z=1.957+rand(-.012,.012)
   let u=rand(-.021,.021),v=rand(-.033,.023)
   let q=rand(.003,.014)
   block('walnut',x1+.002,x2-.005,y1+.014,y2-.016,z-.057,z-.011)
   tint(1.827,()=>grid('syrwood',5,8,(s,t)=>{
     let x=mix(x1,x2,s)+u*t,y=mix(y1,y2,t)+v*(.5-s)+rand(-.005,.005)
     if(a==294&&t===0&&s<.31)y+=.077
     return [[x,y,z+q*sin(s*5)+t*rand(-.004,.005)],unit([.07*(s-.5),.02845,1]),(462+mix(a,b,s))/1280,1-(348+mix(d,c,t))/1597]
   }))
   for(let k of [.21,.72])rod('bronzeshade',[(x1+x2)*.5,k,z],[(x1+x2)*.5+u*k,k,z+.018],.009,6,.008,true)
  }
  box('stain',0,.513,1.453,1.324,.008,.743)
  box('walnut',0,.917,1.455,1.395,.092,.99)
  projectArt('syrwood',0,.894,1.958,1.387,.104,[[145+462,856+348],[545+462,848+348],[539+462,884+348],[141+462,872+348]],1.27,.0)
  box('scorched',0,.964,1.548,1.397,.02,.834)
  for(let i of [-1,1]){
    let x=.675*i
    // S-curved cheekpiece with tarnished trace of gilding on top.
    let crest=t=>1.286-.202*t+.012*sin(16*t)+.043*cos(5.91*t)
    for(let j of [-1,1]){
     grid('walnut',15,3,(s,t)=>{
      let z=.91+s*1.046,y=mix(.892,crest(s),t)
      return [[x+.017*j,y,z],[j,0,0],z,y]
     },j===1)
    }
    const path=Array.from({length:16},(_,k)=>[x,crest(k/15),.913+1.046*k/15])
    coil('bronzeshade',path,.025,7)
    coil('antique',path.map(v=>plus(v,[.019*i,.014,0])),.007,5)
    box('stain',x,1.018,1.959,.051,.222,.026)
  }
  for(let [m,h,y,d,z] of [['walnut',.136,1.044,.446,1.166],['stain',.028,1.115,.532,1.162],['walnut',.112,1.171,.299,1.088],['bronzeshade',.032,1.227,.345,1.077]])
     box(m,0,y,z,1.266,h,d)
  // Folded physical paint surround.
  box('walnut',0,1.93,1.044,1.343,1.449,.135)
  projectArt('syrpaint',0,1.943,1.128,.988,1.285,[[382,400],[626,434],[604,821],[363,827]],1.258,.006)
  seasonedFrame(0,1.943,1.151,.988,1.288,'antique',.033)
  for(let i of [-1,1]){
   let x=.622*i
   projectArt('syrwood',i*.536,1.944,1.15,.068,1.389,i<0?[621,726,639,1050]:[863,724,876,1051],1.39)
   projectArt('syrwood',0,1.943+i*.674,1.153,1.071,.065,i>0?[642,719,851,737]:[643,1053,858,1068],1.379)
   box('stain',x,1.38,1.123,.167,.316,.193)
   box('walnut',x,1.546,1.129,.18,.04,.196)
   box('bronze',x,1.569,1.137,.178,.008,.181)
   box('walnut',x,2.108,1.05,.133,1.237,.179)
   box('stain',x*1.058,2.426,1.128,.08,.583,.069)
   let bands=[[0,.082],[.029,.077],[.057,.054],[.081,.039],[.094,.063],[.113,.059],[.127,.049],[.16,.043],[.179,.024],[.213,.027],[.218,.042],[.235,.044],[.253,.024],[.41,.018],[.425,.026],[.446,.032],[.465,.03],[.482,.025,'rust'],[.563,.023],[.572,.027],[.578,.024,'rust'],[.641,.029,'rust'],[.694,.037,'rust'],[.716,.035],[.725,.037],[.761,.029],[.795,.027],[.801,.043],[.822,.04],[.835,.031],[.857,.061],[.879,.072],[.911,.074],[.923,.065],[.94,.093]]
   profile('antique',x,1.575,1.189,bands.map(([a,b,c])=>[a*1.132,b,c]),13)
   box('stain',x,2.658,1.179,.154,.063,.161)
   for(let y of [1.585,1.662,1.843,2.094,2.399,2.519,2.597])cyl('gilt',x,y,1.191,y>2.507?.073:y>2?.033:.057,.0075,12)
   for(let k=-1;k<2;k++)leafScroll('bronze',x+.031*k,2.496,1.232,.081,.042,k*.329)
  }
  crest()
 })
}


function fixtures(){
 const cord=(u,v,h,r=.007)=>coil('iron',Array.from({length:11},(_,j)=>plus(interp(u,v,j/10),[0,-h*j*(10-j)/25,0])),r,5)
 // A hand-forged stand with looped stretchers and a shallow metal tray.
 group(-1.886,0,1.472,-.112,()=>{
  const W=.229,D=.29,h=.948
  for(let i=0;i<4;i++){
   let w=i%2?D:W,d=i%2?W:D
   group(0,0,0,PI*i*.5,()=>{
    let m='lead'
    box(m,w,.488,d,.023,.978,.023)
    box(m,0,.159,d,2*w,.023,.021)
    box(m,0,h,d,2*w+.032,.083,.019)
    for(let k of [-1,1]){
     coil(m,Array.from({length:27},(_,j)=>{
       let a=j*.311-PI*.475,g=.133-j*.0041
       return [k*(w-.067+g*cos(a)),.772+g*sin(a),d]
     }),.008,5)
    }
    for(let s=0;s<3;s++){
     coil('iron',Array.from({length:17},(_,j)=>{
       let a=tau*j/16
       return [(s-1)*w*.665+w*.32*cos(a),.94+.048*sin(a),d+.024]
     }),.009,5)
    }
   })
  }
  box('night',0,.913,0,.443,.02,.579)
  box('bronzeshade',0,.963,0,.438,.048,.573)
  box('vintage',0,.266,0,.397,.192,.288)
  plane('field',0,.365,0,.348,.256)
  for(let a of [-1,1])box('garnish',.191*a,.366,0,.018,.058,.279)
 })
 // Central beam, copper hangers and three red oil cups
 box('stain',0,3.697,1.718,.043,.064,1.51)
 box('bronzeshade',0,3.616,2.403,.96,.108,.087)
 for(let f of [-1,1]){
  let x=f*.428
  cord([x,3.621,2.383],[x*.749,4.093,2.392],.023)
  cord([x*.46,3.612,2.403],[x*.943,3.781,1.409],.052)
 }
 grid('stain',30,3,(s,t)=>{
  let a=tau*2.59*s
  return [[.971*(s-.5),mix(3.493-.061*sin(a),3.666,t),2.453],unit([0,.014,1]),s,t*.2]
 })
 for(let k=0;k<=13;k++){
   let x=.477-k*.073
   if(k%3===1)continue
   let l=.071+.06*sin(k*2.41)
   rod('antique',[x,3.563,2.423],[x,3.427-l,2.443],.004,4)
   ellipsoid('pearl',x,3.432-l,2.443,.012,.027,.012,7,5)
 }
 for(let i of [-1,0,1]){
  let x=.393*i,y=2.639+.061*cos(4*i)
  vigil(x,y,2.426,3.584-y,.069,i?'brass':'gilt','syrglass',true)
  lamp(x,y+.107,2.426,.067,.194,[1,.562,.197],.101)
 }
 // Oil lamp wheel offset from the triplet of larger hanging lamps.
 group(1.357,2.931,3.414,0,()=>{
   for(let r of [.338,.458])cyl('antique',0,-.036,0,r,.016,26,'')
   disk('antique',0,-.02,0,.458,27,true,.338)
   disk('gilt',0,-.036,0,.458,27,false,.338)
   ring(0,-.024,0,.394,10,(i)=>{
     tube('velvet',0,-.077,0,.037,.044,.106,11,'B')
     cyl('lacquer',0,.031,0,.044,.013,10)
     tube('bronze',0,.014,0,.059,.048,.018,12)
     if(i%2===0)rod('bronze',[0,0,-.387],[0,0,0],.013,5)
   })
   ring(0,0,0,.406,3,()=>{
    let a=[0,-.031,0],b=[0,.893,-.336]
    rod('brass',a,b,.006,5)
    for(let i=0;i<13;i++)ellipsoid('gilt',...interp(a,b,i/13),.011,.016,.011,6,3)
   })
   profile('antique',0,0,0,[[.026,.059],[.134,.057],[.14,.027],[.175,.101],[.238,.121,'rust'],[.329,.124],[.341,.139]],14)
   tube('amber',0,.342,0,.128,.121,.017,11,'T')
   lamp(0,.425,0,.548,.421,[1,.541,.181],.22)
 })
 // Pendant work light, cable loops, and a stray iron ring under the vault.
 const A=[-1.012,2.653,2.809]
 cord([-1.054,4.162,2.601],A,.064)
 cord([-1.098,4.166,2.571],[-1.231,4.024,2.711],.876)
 cord([-1.102,4.082,2.782],[2.78,2.087,2.907],.271)
 rod('lead',A,plus(A,[0,.12,0]),.041,7)
 ellipsoid('opal',A[0],A[1]-.06,A[2],.061,.091,.061,10,6)
 lamp(...plus(A,[0,-.126,0]),2.226,.482,[1,.933,.785])
 halo(...plus(A,[0,-.065,0]),.48,[1,.902,.672],.613)
 lamp(.808,1.482,3.106,.955,.953,[.939,.855,.721])
 lamp(-1.353,1.811,.368,.566,.73,[1,.823,.611])
}
export function westEnd(){
 withSeed(63791,()=>{
  group(-12.013,.078,-.071,-PI/2,()=>{
    basilicaDoor();sideDoor(-1);sideDoor(1);vault();apse()
    tag('furnish',()=>{retable();fixtures()})
  })
  cave()
 })
}

