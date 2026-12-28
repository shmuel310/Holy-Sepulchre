import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

const b='calPaper',e='latBronze',r='golRose',g='golLip',s='golCream',n='green',red='darkOak',br='calBrass'
const floorY=4.65
const z0=11.948
// In this little stair the upper landing opens directly into the
// octagonal front. Dimensions of the three visible panels follow
// matching points on the angled column shafts in four photographs.
function stairs(){
 let depth=.251,run=7,W=30.44
 let y=floorY
 let first=W-depth*run
 // Back wall, dressed risers, separate nosing stones and a narrow lip.
 block('sugar',28.374,W+1.245,y-.029,y+.159,10.541,z0,'B')
 for(let i=0;i<run;i++){
    let l=first+depth*i,Z=11.388,bottom=y+.2154*i,top=bottom+.2154
    block('calPillar',l,l+depth+.008,y,top-.041,10.6,Z,'BR')
    block(s,l-.032,l+depth,top-.041,top,10.565,Z+.012)
    block('golRose',l+.007,l+depth+.013,y,top+.014,Z-.061,Z+.065,'BT')
    box(b,l+depth*.43,top+.012,Z+.032,depth+.035,.045,.117)
    box(b,l+.006,top-.099,Z+.034,.037,.218,.107)
    for(let j=0;j<2;j++){
       let X=l+.04+.131*j,h=y+.993+(X-first-.012)*1.520/(W+.112-first)-top-.026
       let mat=i%2===0&&j===1?br:'latBright'
       cyl(mat,X,top+.026,Z+.056,.0095,h,9)
       for(let f of [.19,.815]){
          let Y=top+h*f
          profile(e,X,Y,Z+.056,[[-.048,.011],[-.023,.015],[-.016,.023],[.0,.024],[.014,.013],[.028,.017],[.038,.0095]],9)
       }
    }
 }
 // Panelled side under the flight.
 for(let i=0;i<7;i++){
   let y0=y+i*.2154,l=first+i*depth
   for(let j=0;j<run-i;j++)tint(rand(.837,1.068),()=>box(i%3===1?b:s,l+depth*(j+.5),y0+.1076,11.456,depth-.0008,.2146,.014,'K',.18))
 }
 for(let Z of [11.451,10.631]){
   rod(br,[first+.012,y+.993,Z],[W+.124,7.163,Z],.022,10)
   rod(g,[first+.012,y+.998,Z-.006],[W+.124,7.167,Z-.006],.011,7)
   for(let v of [first+.017,W-.016]){
      let sy=v>W-.4?1.508:.15
      cyl(br,v,y+sy,Z,.017,.993-sy+(v-first-.012)*1.520/(W+.112-first),9)
   }
 }
 // Hood below the projecting balcony.
 block('calPaper',W,W+1.007,y,6.185,10.589,z0,'BT')
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){
   let a=W-.004,D=10.581+(i+.5)*.342
   tint(rand(.81,1.07),()=>box(i%2?'crema':'calPaper',a,y+.1532+j*.3064,D,.014,.3052,.341,'R'))
 }
}
function door(){
 group(30.847,4.731,z0+.013,0,()=>{
   box('rood',0,.482,0,.549,.977,.022,'K',.162)
   box(red,0,.484,.018,.472,.922,.021,'K')
   for(let i of [-1,1]){
      box('calRedWood',i*.26,.488,.018,.024,.976,.028)
      box('wood',i*.224,.484,.034,.022,.887,.024)
      box('calRedWood',0,.487+i*.464,.023,.534,.029,.034)
   }
   for(let [c,Y,W,H] of [[0,.113,.385,.12],[0,.816,.385,.13],[-.098,.464,.18,.512],[.098,.464,.18,.512]]){
      box('walnut',c,Y,.034,W,H,.025)
      let pts=[]
      for(let j=0;j<=8;j++){
        let a=(j+.5)*PI/4
        let x=c+W*.451*clamp(1.35*sin(a),-1,1)
        let y=Y+H*.443*clamp(1.19*cos(a),-1,1)
        pts.push([x,y,.05])
      }
      coil(red,pts,.012,7)
      box('darkGate',c,Y,.044,W*.474,H*.591,.012,'K')
   }
   sphere(e,.201,.433,.083,.019,10,6)
   rod(br,[.198,.434,.044],[.199,.434,.081],.009,7)
 })
}
function pedestal(){
 // The lowest tip of the marble corbel sits just clear of the lintel.
 const P=[[5.791,.008],[5.827,.024],[5.836,.032],[5.847,.026],[5.858,.036],[5.883,.034],[5.931,.062],[5.988,.105],[6.041,.159],[6.116,.253],[6.182,.383],[6.207,.419]]
 profile('crema',30.851,0,11.932,P,32,-PI/2,PI)
 profile(b,30.851,0,11.932,[[6.194,.421],[6.226,.422],[6.239,.431],[6.242,.463],[6.269,.463],[6.278,.483],[6.292,.49],[6.332,.49],[6.343,.515],[6.354,.515],[6.361,.5],[6.406,.516],[6.412,.527],[6.441,.527]],36,-PI/2,PI)
 for(let [Y,a,d] of [[6.304,.084,.052],[6.35,.014,.114],[6.392,.074,.081],[6.426,.029,.121]]){
    box(b,30.453-d*.5,Y,11.643,d,.001+a,.612)
 }
 box('sugar',30.878,6.201,11.369,.993,.086,1.191)
 box('crema',30.697,6.312,11.645,.525,.202,.588,'BFRT')
 box('calPaper',31.172,6.298,11.736,.51,.211,.418,'BLFT')
}
const facets=[
 [[30.457,11.372],[30.457,11.896]],
 [[30.457,11.896],[30.646,12.238]],
 [[30.646,12.238],[30.987,12.371]],
 [[30.987,12.371],[31.314,12.234]],
 [[31.314,12.234],[31.484,11.903]]]
const icon=[
 ['golRise',853,[[238,208],[314,227],[210,301],[282,320]]],
 ['golAmbo',853,[[572,184],[793,168],[554,786],[795,788]]],
 ['golEagle',1707,[[525,507],[722,509],[513,922],[716,929]]],
 ['golEagle',1707,[[847,554],[893,583],[838,955],[890,971]]],
 ['golAmbo',853,[[308,273],[432,230],[274,806],[406,797]]]
]
function panelIcon(k,W){
 let [key,h,pts]=icon[k],H=.63,w=W-.132
 box(red,0,6.74,-.032,W,H+.031,.061)
 grid(key,14,20,(u,v)=>{
   const p=(i)=>mix(mix(pts[2][i],pts[3][i],u),mix(pts[0][i],pts[1][i],u),v)
   return [[w*(u-.5),6.749+(v-.5)*.577,.0061],[0,0,1],p(0)/1280,1-p(1)/h]
 })
 for(let f of [-1,1]){
   box(n,(w*.5+.017)*f,6.744,0,.033,H,.034,'K')
   box(n,0,6.744+.305*f,.002,W-.046,.031,.035,'K')
   box(br,0,6.748+.287*f,.009,w+.009,.005,.011,'K')
   box(e,w*.5*f,6.74,.011,.004,.593,.014,'K')
 }
 for(let [Y,h0,d,z] of [[7.065,.02,.126,-.014],[7.092,.039,.151,-.013],[7.119,.017,.151,-.013],[7.14,.032,.184,-.011],[7.17,.034,.194,-.008],[7.197,.018,.205,-.008]]){
    let width=W+(k===0?.007:.805)*(d*.5+z)
    box(Y===7.119?r:'calPaper',0,Y,z,width,h0,d)
 }
}
function eagle(){
 // A small gold bird above the lectern. Its wing tips rise well
 // above the edge of the rail and the feathers overlap in fans.
 profile(e,0,0,0,[[0,.054],[.013,.06],[.024,.043],[.061,.037],[.078,.029],[.109,.019]],16)
 for(let i=0;i<8;i++){
    let a=tau*i/8
    ellipsoid(g,.041*sin(a),.03,.042*cos(a),.013,.017,.014,7,4)
 }
 ellipsoid('golGold',0,.121,-.003,.034,.084,.037,12,9)
 ellipsoid(g,0,.188,.012,.024,.037,.02,12,7)
 sphere(g,.006,.212,.018,.023,10,7)
 rod('golGold',[.003,.219,.031],[.009,.209,.064],.012,7,.0015,true)
 for(let k of [-1,1]){
   sphere('rood',[.023,-.011][k>0?0:1],.218,.026,.003,7,4)
   for(let j=0;j<8;j++){
      const a=j/7
      const A=[k*(.018+.047*a),.149-.026*a,.0]
      let B=[k*(.204-.093*a),.227-.063*a,-.021-.052*a]
      rod(j%2?g:'golGold',A,B,.019-.004*a,8,.0006,true)
   }
   const f=t=>[.215*k*t,.154+.077*t**1.64+.024*sin(4.86*t),-.019*t]
   coil(g,Array.from({length:13},(_,j)=>f(j/12)),.006,6)
 }
}
function balcony(){
 for(let [i,[a,b]] of facets.entries()){
    let [x,z]=a,[X,Z]=b
    link(x,z,X,Z,W=>tint(i===0?1.389:1.093,()=>panelIcon(i,W)))
 }
 for(let [x,z] of [...facets.map(f=>f[0]),facets.at(-1)[1]]){
   cyl('calPaper',x,6.417,z,.04,.659,18)
   for(let v of [6.425,7.063])cyl('crema',x,v,z,.046,.017,16)
 }
 group(30.841,7.2,12.322,-.042,eagle)
 lamp(30.753,6.612,12.594,.289,.503,[1,.836,.595])
 lamp(30.722,5.59,12.108,.147,.381,[1,.732,.46])
}
export function pulpit(){
 stairs()
 pedestal()
 tag('furnish',()=>{
    door()
    balcony()
 })
}
