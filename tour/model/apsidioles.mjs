import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing,cutDome} from './geom.mjs'
import {carving} from './crossSupports.mjs'
import {projectArt,patera,seasonedFrame,leafScroll,vigil} from './ornament.mjs'
import {votive} from './fixtures.mjs'
const H=6.137
// Three radiating chapels. The two smaller ones carry three-panel
// paintings in gilded settings. The central bay is Armenian.
function stones(i,w,d,y,n) {
  let a=-PI/2,S=H+(i===1?.192:.089),R=w+.704
  const m='shellstone'
  cutRing(0,-.242,d,S+.242,w,R,36,a,PI)
  cutDome(0,S,d,R,9.977-S,w,0,w,36,a,PI)
  tube(m,0,y-.071,d,w,w,S-y+.143,40,'',a,PI,true)
  tube('era',0,-.188,d,R,R,10.489,40,'',a,PI)
  disk('terrace',0,10.309,d,R+.09,40,true,0,a,PI)
  disk('aspen',0,10.32,d,R+.123,40,true,R-.167,a,PI)
  tube('ash',0,10.081,d,R+.097,R+.124,.231,40,'',a,PI)
  // Spherical conch with stone bed joints.
  grid('shellstone',34,16,(s,t)=>{
    let a=PI*(s-.5),b=PI*t/2,u=sin(a)*cos(b),v=sin(b),f=cos(a)*cos(b)
    return [[w*u,S+w*v,d+w*f],[-u,-v,-f],w*s*PI*(.75+.25*cos(b)),b*w]
  },true)
  profile('aspen',0,S-.189,d,[[0,w+.018],[.046,w-.061],[.069,w-.116],[.182,w-.116],[.217,w-.015]],42,a,PI,true)
  tube('dressed',0,S-.284,d,w-.03,w-.034,.117,48,'',a,PI,true)
  // Semicircular head and rolled edge on the opening to the passage.
  barrel('shellstone',0,S,d/2-.033,w,d+.141,28,w)
  for(let f of [-1,1]){
     box(m,f*(w+.317),4.967,d*.5,.658,10.661,d+.061)
     box('rubblebed',f*(w+.388),3.336,.032,.667,6.811,.664)
     cyl('shellstone',f*w,y-.025,-.094,.197,S-y-.479,16,'')
     carving(f*w,-.087,.203,S-.536,.545,true)
     profile('shellstone',f*w,0,-.097,[[.044,.396],[.264,.403],[.33,.354],[.369,.317],[.493,.306],[.504,.222],[.664,.215],[.71,.196]],16)
     box('dressed',f*w,.081,-.112,.832,.165,.78)
     block('aspen',f*w-.273,f*w+.27,.373,.513,-.392,.161)
     box('shellstone',f*(w-.046),S/2,d,.167,S,.145)
  }
  archBand('shellstone',0,S,-.094,w-.071,.412,.531,.008,32)
  archBand('dressed',0,S,-.314,w-.117,.204,.174,.022,32)
  mould('aspen',0,S,-.437,w+.101,.018,.052,34)
  archWall('rubblebed',0,S-.03,d/2,2*R,10.306-S,d+.22,w,.03,.002,28,'TB')
  box('terrace',0,10.118,d*.545,2*R+.211,.398,d*1.21)
  // Three blocked embrasures remain readable on the outer curved wall.
  for(let f=-1;f<=1;f++){
     group(0,0,d,.767*f,()=>{
       tint(.914,()=>windowArch(0,4.233,R,1.043,2.591,{glass:'rough',m:'era',trim:.099,q:.051,nx:0}))
       box('ash',0,4.171,R+.063,1.311,.135,.211)
       frame('ash',0,4.268,R+.065,.55,1.994,.14,.129,.028)
       rod('ash',[0,3.945,R+.019],[0,3.945,R+.227],.088,8)
     })
  }
  let floor=i===0?'caramel':'ivory'
  cutRing(0,-.237,d,y+.237,0,w+.119,38,a,PI)
  disk('crema',0,y,d,w+.024,32,true,0,a,PI)
  block(floor,-w,w,-.201,y,.014,d+.047)
  let going=i===1?.331:.313
  for(let j=0;j<n;j++){
    let b=going*(j-n+.41),h=(j+1)*y/n
    box(floor,0,h/2,b,2*w-.044,h,going+.022,'B')
    box(i===1?'aspen':'honey',0,h-.024,b-.013,w*2,.051,going+.066,'B')
  }
  for(let f of [-1,1])box('caramel',f*(w-.099),y+.006,d/2,.157,.023,d)
}
const edges=[[[426,487],[1104,328],[1149,1459],[315,1505]],[[235,446],[1106,363],[1149,1478],[81,1482]],[[308,330],[1035,459],[1138,1502],[249,1445]]]
const longinus=[[[349,566],[437,625],[401,894],[309,856]],[[515,645],[714,661],[717,920],[494,911]],[[800,657],[926,598],[957,883],[817,917]]]
function paint(j,long,W,h){
 let tex=long?'centurion':['pilate','mocking','burden'][j+1]
 projectArt(tex,0,0,.012,W,h,(long?longinus:edges)[j+1],long?1.022:j===0?1.348:1.118,-.037)
 for(let f of [-1,1]){
    box('bronzeshade',0,f*(h/2+.164),.013,W+.243,.352,.15)
    for(let y of [.004,.041,.278,.354])rod(y>.1?'gold':'crownGold',[-W/2-.07,f*(h/2+y),.089],[W/2+.07,f*(h/2+y),.089],.029,7)
    for(let k=-3;k<=3;k++){
       let x=k*W/7,y=f*(h/2+.146),r=.084
       if(k===0)patera('gilt',x,y,.102,r,7)
       else for(let i=-1;i<=1;i++)leafScroll('gilt',x,y-.056,.092,.122,.081,i*1.108,f*.27)
    }
    box('gold',f*(W*.5+.017),0,.076,.05,h+.035,.073)
    const x=f*(W/2+.088)
    if(j!==0||f===1){
       let a=.074
       cyl('brass',x,-h/2-.264,.123,a,h+.421,13,'')
       for(let k=-2;k<=2;k++){
          let ang=.697*k
          rod('gilt',[x+a*sin(ang),-h/2-.232,.123+a*cos(ang)],[x+a*sin(ang),h/2+.162,.123+a*cos(ang)],.016,5)
       }
       for(let y of [-h/2-.212,-.148,h/2+.121])profile('gilt',x,y,.123,[[0,.09],[.034,.122],[.129,.122],[.141,.088],[.177,.092]],12)
    }
 }
 // Curved and pierced upper frieze.
 const D=x=>1.274+.372*cos(PI*x/W)**4
 const top=(s,t)=>[s*W,D(s*W)+t,.067]
 for(let v of [0,.059,.121]){
    let P=[]
    for(let k=0;k<=21;k++)P.push(top(k/21-.5,v))
    coil('gilt',P,.027,5)
 }
 for(let k=-5;k<=5;k++){
    let x=k*W/12,y=D(x)
    leafScroll('gold',x,1.24,.062,y-1.083,.126,k*.048,.18)
    if(k%2===0){
      sphere('gilt',x,y+.139,.061,.052,8,5)
      leafScroll('gilt',x,y+.139,.043,.175,.141,.127*k,.148)
    }
 }
 if(!j)cruciform('gilt',0,1.753,.093,.408,.237,.04)
}

function panels(w,d,long){
 const center=.079,r=w-.325,ang=.977,h=1.674
 for(let j=-1;j<=1;j++){
    let a=j*ang,x=r*sin(a),z=center-r*cos(a)
    group(x,3.237,z,-a,()=>{
       const width=j===0?1.381:1.246
       paint(j,long,width,h)
       box('walnut',0,0,-.123,width+.241,h+.49,.146)
    })
 }
 // A carved pendant beneath the centre panel and the beam of lamps.
 let z=center-r
 profile('crownGold',0,1.512,z,[[0,.042],[.073,.061],[.118,.164],[.224,.201],[.252,.294],[.339,.447],[.367,.551],[.472,.719],[.581,.792]],10)
 for(let f of [-1,1])for(let k=0;k<4;k++){
    const t=(k+.5)*.25
    leafScroll('gilt',f*(t*.55),1.799+t*.15,z+.39,.209,.234,.981*f,.186)
 }
 for(let j=-2;j<=2;j++){
   let x=j*.622,y=3.636+.079*abs(j),z=.912-.126*abs(j),r=.079
   vigil(x,y,z,8.132-y,r,'chasedbrass','coronaLamp',true)
   sphere('gilt',x,y+.712,z,.097,11,6)
   if(j%2===0)lamp(x,y+.047,z+.14,.514,.278,[1,.66,.292],.167)
 }
 vigil(0,2.927,-.849,5.269,.101,'chased','garnet',true)
 lamp(0,4.524,-.297,2.937,1.109,[1,.825,.553])
}
function holyTable(i,w,d){
  block('crema',-.824,.824,.004,.1,-1.813,-.174)
  lintel('ivory',0,1.062,-1.138,1.506,.152,.904)
  for(let f of [-1,1])for(let g of [-1,1]){
    let x=f*.547,z=-1.147+g*.309
    box('ivory',x,.136,z,.239,.072,.234)
    column(x,.169,z,.084,.816,'alabaster','ivory',1,14)
  }
  if(i===0){
     box('wood',0,.54,-1.201,.808,.878,.716)
     projectArt('relic',0,.53,-.836,.639,.684,[478,365,758,746],1.54)
     seasonedFrame(0,.528,-.834,.647,.693,'brass',.052)
     for(let j of [-1,1]){
        lamp(j*.196,.427,-.657,.08,.153,[1,.547,.14])
     }
     lamp(0,.733,-.533,.263,.329,[1,.587,.122],.166)
     for(let j=-2;j<=2;j++){
        let h=rand(.064,.147)
        cyl('taper',j*.113,1.161,-1.147,.016,h,6)
        ellipsoid('flame',j*.113,1.187+h,-1.147,.013,.033,.013,6,3)
     }
  }
  lamp(.04,1.396,-.131,.811,.677,[1,.792,.482])
}
function circle(m,x,y,z,r,tube,n=21,aspect=1) {
  grid(m,n,5,(s,t)=>{
     let X=cos(s*tau),Y=sin(s*tau),R=r+tube*cos(t*tau)
     return [[x+X*R,y+Y*R*aspect,z+tube*sin(t*tau)],unit([X*cos(t*tau),Y*cos(t*tau),sin(t*tau)]),r*s*tau,t*tube*PI]
  })
}
function screens(i,w){
  let mid=i===1
  let W=w-(mid?.693:.63),C=W/2+(mid?.621:.576)
  let Z=.185
  for(let f of [-1,1]){
    group(f*C,0,Z,0,()=>{
      for(let j of [-1,1]){
         let x=j*(W/2-.067)
         box('alabaster',x,.542,0,.161,1.029,.216)
         box('ivory',x,1.027,0,.191,.151,.237)
         sphere('fossil',x,1.136,0,.09,11,6)
         box('ivory',x,.108,0,.207,.18,.268)
      }
      block('ivory',-W*.5,W*.5,0,.101,-.073,.072)
      block('ivory',-W*.5,W*.5,.924,1.023,-.087,.102)
      if(mid){
         // Pierced quatrefoil in the present Armenian screen.
         const r=.135
         for(let j=-1;j<=1;j++){
            const x=.416*j
            circle('ivory',x,.513,.019,.247,.036,22,1.39)
            for(let a=0;a<4;a++){
               circle('alabaster',x+.098*cos(a*PI/2),.513+.149*sin(a*PI/2),.045,.093,.022,13,1.189)
            }
            cruciform('ivory',x,.344,.056,.267,.232,.052)
         }
         for(let a of [.173,.832])rod('ivory',[-W*.5,a,.023],[W*.5,a,.023],.039,6)
      }else{
         box('ivory',0,.521,.041,W-.225,.879,.115)
         for(let g of [-1,1]){
           box('alabaster',0,.515+g*.357,.113,W-.288,.059,.087)
           box('alabaster',g*(W*.5-.195),.515,.112,.056,.716,.086)
         }
         let k=.192
         for(let q of [-1,1])for(let g of [-1,1]){
            circle('alabaster',q*.112,.516+g*.115,.09,.107,.017,17)
            patera('fossil',q*.112,.516+g*.115,.106,.083,6)
         }
         circle('ivory',0,.515,.108,.264,.018,28)
      }
    })
    // Gates lie open against the returns.
    group(f*(mid?.624:.594),.007,.218,(mid?1.49:1.517)*f,()=>{
       for(let y of [.05,.879])box(mid?'ferric':'gold',f*.255,y,0,.534,.043,.04)
       for(let k=0;k<=4;k++)rod(mid?'iron':'brass',[k*f*.126,.051,.013],[k*f*.126,.894,.013],.015,5)
       for(let j=1;j<=2;j++)circle(mid?'iron':'gilt',f*.243,.109+j*.245,.028,.183,.018)
    })
  }
}


function armenian(w,d){
 // A four-sided rose stone baldachin. The pierced lantern is octagonal,
 // narrowing again into a radiate cross. Source views 16 and 18.
 const z=-.561,b=.838,s=2.531
 group(0,0,z,0,()=>{
   for(let f of [-1,1])for(let g of [-1,1]){
     let x=f*b,z=b*g
     column(x,0,z,.106,s,'caramel','honey',0,17)
     box('honey',x,s-.059,z,.304,.147,.326)
     for(let k of [-1,1]){
       circle('ivory',x+k*.084,s-.119,z+.149,.055,.019,14)
     }
   }
   for(let j=0;j<4;j++){
     group(0,0,0,j*PI/2,()=>{
       archWall('peach',0,s,b,1.823,.947,.154,.734,.006,.047,28,'B')
       archBand('honey',0,s,b+.068,.711,.086,.071,.048,26)
       archBand('rosa',0,s,b+.064,.814,.181,.057,.028,28,0,1,'LR')
       for(let k=2;k<=22;k++){
          let [x,y]=arc(.921,.009,k/24)
          rod('ferric',[x,y+s,b+.086],[x,y+s,b+.103],.012,5)
       }
     })
   }
   profile('rosa',0,s+.914,0,[[0,1.028],[.087,1.053],[.131,1.033],[.169,.981]],8,PI/8)
   disk('honey',0,s+.928,0,1.109,8,false,.713,PI/8)
   tube('peach',0,s+.928,0,.713,.865,.153,8,'',PI/8,tau,true)
   disk('honey',0,s+1.082,0,1.013,8,true,.812,PI/8)
   ring(0,s+1.079,0,.856,8,(i)=>{
       let size=.352
       archWall('honey',0,0,0,size*2.069,.641,.119,.208,.323,.011,14,'BT')
       archBand('aspen',0,.323,.064,.21,.049,.042,.011,14)
       for(let f of [-1,1])cyl('ivory',f*.244,.023,.058,.036,.314,9,'')
   })
   tube('caramel',0,s+1.671,0,.931,1.013,.155,8,'',PI/8)
   tube('honey',0,s+1.705,0,.916,.908,.139,8,'',PI/8,tau,true)
   tube('peach',0,s+1.81,0,.947,.01,.629,8,'',PI/8,tau,true)
   tube('rosa',0,s+1.819,0,1.028,.098,.702,8,'',PI/8)
   for(let j=0;j<8;j++){
      let a=j*PI/4+PI/8
      rod('bronze',[sin(a)*1.034,s+1.802,cos(a)*1.034],[sin(a)*.086,s+2.555,cos(a)*.086],.023,5)
   }
   profile('bronzeshade',0,s+2.459,0,[[0,.133],[.142,.12],[.255,.077],[.471,.024],[.714,.019]],10)
   let y=s+3.248
   circle('bronze',0,y,0,.134,.019,18)
   cruciform('iron',0,y-.144,0,.311,.241,.032)
   for(let j=0;j<26;j++){
      let a=j*PI/13
      rod('bronze',[.128*cos(a),y+.128*sin(a),0],[.284*cos(a),y+.284*sin(a),0],.009,4)
   }
   lamp(0,s+1.111,0,2.763,.513,[1,.87,.686],.159)
   vigil(0,s+.394,.004,1.873,.072,'silver','garnet',true)
   lamp(0,s+.445,.019,1.143,.299,[1,.184,.097],.248)
 })
 // Front and side of altar, with a patterned stone frieze.
 block('crema',-1.422,1.422,0,.122,-1.752,.405)
 box('ivory',0,.66,-.891,1.417,1.098,1.021)
 box('alabaster',0,1.231,-.879,1.572,.134,1.112)
 box('ivory',0,1.302,-.879,1.634,.054,1.162)
 box('honey',0,1.169,-.879,1.508,.058,1.093)
 lamp(.19,1.393,.624,.976,.343,[1,.857,.693])
 box('crema',0,.582,-.36,1.251,.727,.05)
 box('ivory',0,1.492,-1.354,.961,.398,.563)
 for(let k=-5;k<=5;k++)circle('honey',k*.119,1.08,-.362,.072,.009,11)
 projectArt('garments',0,2.189,-1.574,1.128,1.582,[213,298,1023,1292],1.147)
 frame('honey',0,1.392,-1.511,.605,1.047,.143,.127,.017,25)
 blind()
 function blind(){
   for(let f of [-1,1]){
     block('honey',f*.654-.118,f*.654+.118,1.164,3.281,-1.716,-1.522)
   }
   block('peach',-.775,.775,.441,3.389,-1.902,-1.699)
 }
 for(let f of [-1,1]){
    for(let j of [0,1]){
      const k=f>0?j:1-j
      group(f*(w-.338),0,.419-k*.931,-1.327*f,()=>{
         rod('brass',[-.377,3.26,-.08],[.379,3.26,-.079],.019,5)
         rod('brass',[0,1.671,-.086],[0,3.542,-.086],.021,5)
         grid('drapery',18,10,(s,t)=>{
            let a=sin(PI*6*s),b=cos(s*5*PI)
            return [[(s-.5)*.661,1.789+t*1.465-.122*abs(a)*(1-t),.034*b-.054*(1-t)],unit([.323*b,0,1]),s,t]
         })
         cruciform('braid',0,2.206,.069,.582,.375,.053)
         circle('gold',0,2.516,.054,.225,.009,27)
      })
    }
    column(f*(w-.123),.05,-.447,.13,4.733,'dressed','aspen',1,12)
 }
 for(let j=-2;j<=2;j++){
    let x=j*.734
    let y=3.421+.171*abs(j)
    vigil(x,y,.994,7.379-y,.073,'chasedbrass','opaline',true)
 }
 lamp(-.03,3.866,1.49,4.993,1.162,[1,.84,.649])
 lamp(-.147,1.801,-.166,.952,.443,[1,.857,.693])
}
export function chapel(i,w,d,y,n){
 stones(i,w,d,y,n)
 tag('furnish',()=>{
    group(0,y,d,PI,()=>{
       if(i===1)armenian(w,d)
       else{
         panels(w,d,i===2)
         holyTable(i,w,d)
       }
    })
    group(0,y,.571,PI,()=>screens(i,w))
 })
}

