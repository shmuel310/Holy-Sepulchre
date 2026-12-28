import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
// South-west terraces. Harvey II, Ilan Arad (aerial), Kyle Taylor 2009
// and Immanuel Giel 2018. Heights, concealed spans and uses of the
// surrounding rooms are interpretive. No access to rooms is implied.
const lower=12.981, roof=16.194, sill=17.329
const front=x=>20.263+.0834*(x+26.877)
function lights(width,height,trim,m='lime',glass='outsideGlass'){
 const r=width/2,h=height/2
 box(glass,0,h,.014,width,height,.033,'K')
 for(let f of [-1,1]){
   box(m,f*(r+trim*.5),h,.101,trim,height+.027,.219,'KBT')
   box(m,0,h+f*(h+trim*.5),.099,width+trim*2+.069,trim,.252,'K')
   box('dressing',f*(r+.009),h,.144,.031,height,.032,'K')
 }
 box('chalk',0,-trim+.013,.136,width+trim*2+.145,.045,.291,'K')
 let n=ceil(width/.185),N=ceil(height/.231)
 for(let i=1;i<n;i++)box('iron',mix(-r,r,i/n),h,.054,.017,height,.028,'K')
 for(let i=1;i<N;i++)box(i%2?'twrBand':'iron',0,height*i/N,.065,width,.021,.036,'K')
}
function pediment(W,Y){
 for(let f of [-1,1]){
   rod('twrAsh',[f*W*.555,Y,.162],[0,Y+W*.233,.162],.042,5)
   rod('lime',[f*W*.607,Y+.048,.162],[0,Y+W*.288,.162],.026,5)
 }
 box('twrAsh',0,Y,.193,W*1.132,.052,.101,'K')
}
function turret(){
 group(-13.594,0,19.418,-.064,()=>{
   // Octagonal drum on a rectangular base and projecting sill.
   box('drumFace',0,17.232,0,3.948,.236,3.814,'B')
   box('tufa',0,17.387,0,4.072,.156,4.021,'B')
   tube('twrAsh',0,17.42,0,1.884,1.884,2.49,8,'T',PI/8)
   ring(0,17.426,0,1.741,8,(i)=>{
     let x=1.74*Math.tan(PI/8)
     box('aspen',x,1.212,-.018,.109,2.427,.127,'K')
     group(0,.414,.006,0,()=>{lights(.636,1.354,.09);pediment(.821,1.48)})
     box('tufa',0,2.37,.028,x*2+.071,.106,.117)
   })
   profile('dressing',0,19.729,0,[[0,1.854],[.09,1.891],[.124,1.947],[.237,2.051,'darkRib'],[.281,2.041],[.364,1.824]],8,PI/8)
   disk('darkRib',0,20.016,0,1.968,48)
   ellipsoid('darkRoof',0,20.017,0,1.865,1.754,1.865,80,18,0,PI/2)
   ring(0,20.022,0,0,16,()=>{
     let p=t=>[0,sin(t*1.528)*1.763,cos(t*1.528)*1.877]
     coil('darkRib',Array.from({length:17},(_,k)=>p(k/16)),.022,6)
   })
   profile('darkRib',0,21.673,0,[[0,.364],[.1,.292],[.12,.172],[.187,.129],[.249,.112],[.306,.034],[.653,.023]],20)
   sphere('antique',0,21.943,0,.056,8,5)
 })
}
function belfry(x,z){
 group(x,sill+.415,z,-.077,()=>{
   box('lime',0,.143,0,1.941,.284,1.477)
   box('dressing',0,.331,0,1.842,.116,1.39)
   for(let f of [-1,1]){
     box('tufa',.721*f,.524,0,.363,.384,1.151)
     for(let g of [-1,1]){
       box('twrAsh',.721*f,.742,.407*g,.303,.089,.324)
       cyl('lime',.721*f,.786,.407*g,.114,1.159,12)
       profile('lime',.721*f,1.798,.407*g,[[0,.136],[.101,.154],[.198,.211]],12)
       box('tufa',.721*f,2.049,.405*g,.461,.16,.443)
     }
     let a=[0,2.664,.823*f],b=[0,2.664,-.823*f],c=[1.029*f,2.243,-.823*f],d=[1.029*f,2.243,.823*f]
     quad('drumFace',a,d,c,b)
     for(let g of [-1,1])rod('aspen',[0,2.673,.809*g],[1.029*f,2.243,.809*g],.066,6)
     tri('twrAsh',a,d,[0,2.18,.823*f])
     tri('twrAsh',a,[0,2.18,.823*f],[-1.029*f,2.243,.823*f])
   }
   box('wash',0,2.166,0,2.092,.154,1.683)
   box('wood',0,1.983,0,1.528,.207,.228)
   cyl('iron',0,1.731,0,.041,.245,8)
   profile('antique',0,1.001,0,[[0,.403],[.065,.39],[.193,.267],[.539,.217],[.68,.126],[.759,.074]],24)
   disk('iron',0,1.027,0,.375,24,false)
   sphere('bronze',0,.998,0,.074,10,6)
   cruciform('lime',0,2.62,.666,.461,.299,.047,true)
 })
}
function stoneRail(x1,z1,x2,z2,y,h,gate=false){
 link(x1,z1,x2,z2,w=>{
   let n=ceil(w/.152)
   for(let i=0;i<=n;i++){
     let x=mix(-w*.5,w*.5,i/n),d=i%9===0||i===n?.048:.024
     box('stoneRail',x,y+.5*h,0,d,h,d,'TB')
     if(gate||h>1.06)rod('stoneRail',[x,y+h,0],[x,y+h+.149,-.106],.015,4)
   }
   for(let H of gate?[.096,h*.5,h-.236,h-.031]:[.098,h-.049])box('stoneRail',0,y+H,.026,w,.025,.046)
   if(gate){
    for(let x of [-.061,.041]){
      box('iron',x,y+h/2,.063,.036,h,.047)
      box('rust',x,y+.46*h,.06,.118,.159,.081)
      rod('iron',[x,y+.489*h,.088],[x,y+.434*h,.142],.024,5)
    }
   }
 })
}
function stairway(){
 const start=18.113,end=24.226,steps=20,width=2.316,x=-1.622
 const z=i=>mix(start,end,i/steps),h=i=>mix(roof,lower,i/steps)
 for(let i=0;i<steps;i++){
   let u=z(i),v=z(i+1)
   block('drumFace',x-width*.5,x+width*.5,lower-.206,h(i),u,v,'KB')
   tint(.959+.045*sin(.26+i*1.771),()=>block('tufa',x-width*.5-.011,x+width*.5+.017,h(i)-.068,h(i)+.022,u,v+.028,'KB'))
 }
 for(let f of [-1,1]){
   let X=x+f*(width*.5-.013)
   for(let i=0;i<=2*steps;i++){
     let v=z(i/2)
     box('stoneRail',X,h(i/2)+.397,v,i%8?.023:.046,1.023,i%8?.022:.044,'TB')
   }
   for(let Y of [.18,.929]){
      coil('stoneRail',[[X,h(0)+Y,start-.153],[X,h(0)+Y,start],[X,h(steps)+Y,end],[X,h(steps)+Y,end+.198]],.025,6)
   }
   box('stoneRail',X,lower+.458,end+.195,.037,.941,.048)
   stoneRail(X,start-.177,X,17.288,roof,1.73)
 }
 stoneRail(x-width*.5,17.841,x+width*.5,17.841,roof,1.811,true)
 stoneRail(-.466,17.848,2.068,17.847,roof,1.791)
 stoneRail(-2.784,17.84,-5.792,18.124,roof,1.771)
 stoneRail(1.145,17.839,1.146,21.984,roof,1.811)
}
function westBuildings(){
 // The row of windows along the top of the stone terrace.
 const l=-27.606,r=-3.11,q0=front(l),q1=front(r)
 let line=[[l,10.163],[-17.055,10.172],[-10.07,15.216],[-4.785,17.252],[r,17.418],[r,q1],[l,q0]]
 poly('drumStone',line,9.126,sill-.127,'B')
 poly('wornFlags',line,sill-.166,sill,'B')
 for(let x of [-24.24,-20.967,-17.735,-13.979,-10.253,-6.586]){
    group(x,14.459,front(x)+.021,-.0832,()=>{
      lights(.623,1.565,.097,'aspen')
      pediment(.904,1.761)
      for(let g of [-1,1])rod('twrBand',[g*.722,2.22,.006],[g*.645,2.42,.489],.013,4)
      rod('twrBand',[-.645,2.42,.487],[.645,2.42,.487],.016,5)
    })
 }
 for(let x of [-25.02,-22.538,-18.941,-16.453,-12.31,-8.82,-4.711]){
    group(x,15.49,front(x)+.092,0,()=>{
      rod('iron',[0,0,-.103],[0,.033,.204],.026,4)
      box('opaline',0,-.133,.219,.178,.318,.18)
      tube('blackiron',0,.006,.218,.169,.051,.133,4)
      tube('blackiron',0,-.262,.218,.072,.141,.055,4)
    })
 }
 group(-26.481,lower,front(-26.48),-.0782,()=>{
    box('night',0,1.382,.037,1.303,2.797,.105,'K')
    box('walnut',0,1.342,.113,1.201,2.681,.129,'K')
    for(let f of [-1,1]){
      box('tufa',f*.764,1.433,.073,.246,2.899,.31)
      box('vintage',f*.261,1.398,.183,.463,2.466,.067)
      let a=[0,3.654,-.106],b=[0,3.654,1.068],c=[1.176*f,3.106,1.068],d=[1.176*f,3.106,-.106]
      quad('slate',a,b,c,d)
      tri('roofedge',b,c,[-1.176*f,3.106,1.068])
      rod('roll',b,c,.051,6)
    }
    box('drumStone',0,4.628,-.078,2.717,.49,.65)
    box('brass',1.37,1.086,.041,.563,.784,.227,'K')
    panel('aspen',1.37,1.086,.17,.456,.617)
 })
 belfry(-26.341,front(-26.341)-.327)
 let x=-15.511,z=front(x)+.231
 box('twrAsh',x,16.605,z,.631,7.437,.659)
 box('lime',x,20.351,z,.792,.154,.748)
 for(let f of [-1,1])for(let g of [-1,1])box('iron',x+f*.203,20.557,z+g*.203,.099,.279,.088)
 box('twrBand',x,20.742,z,.918,.121,.921)
 stoneRail(-25.653,front(-25.653)-.142,-3.193,front(-3.193)-.142,sill,.77)
 stoneRail(r-.076,17.389,r-.074,front(r)-.109,sill,.738)
 for(let x of [-21.481,-17.801,-7.545])group(x,lower,front(x)+.468,-.084,()=>{
    box('twrBand',0,.231,0,1.045,.448,.582,'B')
    rod('rustHand',[-.529,.476,0],[.525,.476,0],.286,10,.286,true)
    box('lead',0,.451,.249,.85,.163,.041)
 })
}

function redRoofs(){
  // Red tiled dwellings on the lower terrace. Opinions about individual
  // rooms cannot be recovered from the exterior, so their walls are solid.
  function cap(X,Z,W,D,e,H){
   group(X,e,Z,0,()=>{
    block('drumStone',-W*.5+.217,W*.5-.217,lower-e,-.106,-D*.5+.208,D*.5-.212,'B')
    box('walnut',0,-.074,0,W,.154,D)
    for(let k=0;k<4;k++)group(0,0,0,k*PI/2,()=>{
       let w=.5*(k%2?D:W),d=.5*(k%2?W:D),s=min(d,w),n=ceil(s/.286)
       for(let j=0;j<n;j++){
          let z0=s*j/n,z1=s*(j+1)/n
          const P=(x,z,i=0)=>[x*(w-z),z*H/s+i,d-z]
          tint(rand(.888,1.063),()=>quad('redTile',P(-1,z0),P(1,z0),P(1,z1,-.021),P(-1,z1,-.021)))
          box('redTile',0,H*j/n-.021,d-z0,(w-z0)*2,.044,.048,'K')
       }
       rod('tilecrest',[w,.028,d],[w-s,H+.053,d-s],.061,7)
       let N=floor(w*1.375)
       for(let i=0;i<N;i++){
         let x=mix(-w+.499,w-.499,(i+.5)/N),t=min(s,w-abs(x))
         rod('redTile',[x,.013,d],[x,H*t/s+.013,d-t],.021,4)
       }
    })
    let w=max(0.,(W-D)/2),d=max(0.,(D-W)/2)
    rod('tilecrest',[-w,H, -d],[w,H,d],.081,6)
   })
  }
  group(-18.341,0,34.667,-.11,()=>{
    cap(-2.822,-1.569,5.953,4.861,16.017,1.168)
    cap(-1.684,1.444,3.776,3.178,16.511,1.257)
    cap(2.947,1.607,5.881,3.681,15.968,1.186)
    block('tufa',-.233,5.174,12.041,15.413,-3.477,.534,'B')
    block('terrace',-.291,5.263,15.266,15.533,-3.508,-.136)
    block('drumFace',-5.567,-1.131,12.31,15.355,-3.82,2.792,'B')
    for(let x of [.21,2.67,4.76]){
       group(x,14.586,-3.552,PI,()=>lights(1.039,.733,.068,'dressing'))
    }
    for(let j=0;j<3;j++)group(-5.615+.074*j,0,-2.57+j*1.38,-PI/2,()=>{
       box('drumFace',0,14.683,-.137,1.135,1.956,.422)
       group(0,14.444,.098,0,()=>lights(.699,.853,.064))
    })
    for(let x of [-2.64,-1.433])windowArch(x,14.186,2.897,.656,1.146,{m:'dressing',nx:2,glass:'outsideGlass'})
    for(let x of [3.235,3.803])cyl('darkRoof',x,15.446,-2.143,.269,1.28,12)
    group(5.443,14.531,1.454,PI/2,()=>{
       lights(1.372,.964,.065,'tufa')
       for(let f of [-1,1])box('stain',f*.904,.489,.029,.399,1.033,.107)
    })
    // Stair behind the inhabited range.
    for(let k=0;k<17;k++)box('dressing',-2.985,13.014+.148*k,6.741-.242*k,1.433,.206,.258)
  })
}
function rooflights(){
 group(-19.35,sill,13.976,-.105,()=>{
   box('tufa',0,.144,0,2.698,.298,2.634,'B')
   for(let f of [-1,1]){
     let z=1.273*f
     tri('outsideGlass',[-1.214*f,.296,z],[1.214*f,.296,z],[0,1.186,z])
     box('rail',0,.67,z,.064,.692,.088)
     quad('slate',[0,1.201,-1.326*f],[0,1.201,1.326*f],[1.308*f,.291,1.326*f],[1.308*f,.291,-1.326*f])
     box('roofedge',1.218*f,.33,0,.122,.112,2.638)
     for(let j of [-1,1])rod('lanternEdge',[0,1.224,j*1.294],[f*1.323,.286,j*1.294],.033,5)
   }
 })
 group(-12.198,lower,27.618,.063,()=>{
   box('iron',0,.044,0,1.416,.122,1.332,'B')
   for(let j=0;j<=12;j++)box('rust',-.677+.111*j,.127,0,.026,.084,1.317)
 })
}
function terraceFloor(){
 // West wall above the curve of the Rotunda. Only the covering reaches
 // over the lower vaulted spaces. Do not place interior partitions here.
 let L=[[-27.608,20.169],[-28.334,48.483],[-24.226,48.525],[-23.043,39.291],[-12.612,40.331],[-11.617,46.604],[-10.364,46.783],[-10.341,30.678],[1.591,30.811],[1.778,21.716],[-3.162,21.239]]
 poly('drumStone',L,9.278,lower-.15,'B')
 poly('terrace',L,lower-.155,lower)
 block('terrace',-12.26,1.952,12.175,12.967,30.442,31.675,'B')
 block('rough',-28,-12.186,3.861,9.611,12.812,26.498,'B')
 // Walk beneath the drum, with a notch in its southern lip for the
 // descending flight of steps.
 let curve=[]
 for(let j=0;j<=25;j++){
   let a=mix(0,PI*.5,j/25)
   curve.push([-11.584*cos(a),11.584*sin(a)])
 }
 const path=[...curve,[4.224,10.857],[3.981,21.713],[-.383,21.749],[-.383,18.067],[-2.841,18.067],[-2.841,21.921],[-4.182,21.798],[-7.67,17.532],[-12.329,14.23],[-17.898,9.617],[-17.758,-.373]]
 poly('drumStone',path,15.461,16.021,'B')
 poly('terrace',path,16.014,roof)
 block('tufa',-1.996,1.516,12.381,15.99,16.51,18.016)
 block('tufa',-.379,1.573,12.727,16.028,18.004,21.736)
 // Low steep arc of masonry at the back of the room.
 let radius=17.87
 for(let i=0;i<24;i++){
   let a0=-1.114+i*.924/24,a1=-1.114+(i+1)*.924/24
   let k=(a0+a1)/2,x=radius*sin(k),z=radius*cos(k)
   group(x,16.152,z,k,()=>{
     box('drumFace',0,.534,.079,.731,1.255,.526)
     box('tufa',0,1.151,.059,.75,.137,.568)
   })
 }
}
export function armenia(){
 withSeed(470149,()=>zone('rotunda',()=>tag('roof',()=>{
   terraceFloor()
   westBuildings()
   stairway()
   turret()
   rooflights()
   redRoofs()
 })))
}

