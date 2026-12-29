import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,barrel,groin,cornice} from './arch.mjs'


import {withSeed} from './geom.mjs'
import {bed} from './helenaWalls.mjs'
import {leafScroll,patera} from './ornament.mjs'
import {vessel} from './helenaChandelier.mjs'
import {stepX,stepLevel,stairInner as zi,stairOuter as zo,stairEnd as stop} from './grottoFrame.mjs'
import {chapelY,caveY} from './belowFrame.mjs'
const stone='coquina',face='dressed',trim='tufa',soft='shellstone',old='rubblebed',joint='bedjoint'
const dark='blackiron',glint='chasedbrass',brass='bronze',handle='polished',glass='spot'
const count=stepX.length,low=caveY-chapelY,half=PI*.5
const x0=1.245,fh=1.227,xi=6.574
// The first step starts before the parapet, with the right side
// returning outward at the wider landing. The seam around a slab of
// marble thins to an edge. The centre is worn more than its two ends.
function stairs(){
 for(let i=0;i<count;i++){
    const x=stepX[i],X=stepX[i+1]??stop+.273
    const a=i<3?3.558:3.566,b=i<3?5.476:5.858
    const y=stepLevel[i],H=y-stepLevel[i+1]
    const edge=.008,dip=.0079
    const m=pick(['honeyflag','sienna','crema','honeyflag','tufa'])
    const wear=(t,s)=>-dip*(sin(PI*t)**2+.146*sin(PI*5*t))*((1-s)**1.113)
    // A continuous core under the individual slabs joins the two landings.
    block(joint,x-.058,X-.051,low-.211,y-H-.051,a-.056,b+.071,'B')
    const rim=(u,t)=>[x-.0036-edge*(1-sin(half*u)),y-.014*(1-cos(half*u))+wear(t,0),mix(a,b,t)]
    uv(rand(),rand(),()=>tint(rand(.914,1.046),()=>{
       grid(m,4,19,(s,t)=>[rim(s,t),unit([sin(half*s),cos(half*s),.01*sin(PI*t)]),.02*s,t*(b-a)],true)
       grid(m,19,2,(s,t)=>{
         let p=rim(1,s)
         return [[p[0]-.002*(1-t),mix(y-H-.04,p[1],t),p[2]],[1,0,0],-p[2],p[1]+H*t]
       },true)
    }))
    if(i===count-1)break
    const start=x-.0046,end=X-.0114,w=end-start
    const joints=i===2?[a,4.48,b]:i===11?[a,4.339,5.112,b]:[a,b]
    for(let j=1;j<joints.length;j++){
      let l=joints[j-1]+.0006,r=joints[j]-.0006
      uv(rand(),rand(),()=>tint(rand(.913,1.074),()=>grid(m,joints.length===2?19:9,5,(s,t)=>{
         let z=mix(l,r,s),Y=y-H+wear((z-a)/(b-a),1-t),X=mix(start,end,t)
         return [[X,Y,z],unit([dip*2/w,1,.008*sin(s*8)]),z,X]
      })))
    }
    // Bedding behind the edge also closes the small joints at landings.
    block(m,start-.014,end+.001,y-H-.052,y-H-.0114,a,b,'B')
 }
 // Fill the returns to the first landing and the long right side.
 block(soft,.878,1.271,-.273,-.002,3.228,3.644,'B')
 block('crema',.892,1.263,-.039,.0001,3.265,3.609,'B')
 block('honeyflag',.89,2.013,-.507,-.001,5.454,5.917,'B')
 block('honeyflag',.882,1.99,-.514,-.0014,5.901,6.716,'B')
 block('honeyflag',.872,.906,-.164,.0001,3.396,5.456,'B')
}
function pin(x,y,z){
   rod(handle,[x,y,z-.043],[x,y,z+.013],.012,9,.017,true)
   rod(dark,[x,y,z-.058],[x,y,z-.024],.022,8,.023)
   rod(handle,[x,y,z+.005],[x,y+.018,z+.029],.009,6)
   sphere('iron',x,y+.021,z+.029,.011,6,4)
}
function cheeks(){
    // Long north cheek with larger paving stones in its lower courses
    // and smaller dressed masonry above. A row of metal pegs survives.
    block(joint,.857,6.688,low-.109,-.106,3.204,zi-.056,'B')
    block(old,x0,6.699,-.242,fh-.071,3.335,zi-.052,'B')
    bed(.866,6.684,-.089,zi-.059,low-.03)
    let y=-.114
    const K=22,h=.073
    for(let [k,Y] of [[0,.291],[1,.625],[2,.924],[3,fh-h]]){
       let n=k===3?10:7
       for(let j=0;j<n;j++){
          let l=mix(x0,xi,j/n),r=mix(x0,xi,(j+1)/n)
          let m=pick(['mutedstone',face,trim,trim,'shellstone'])
          let z=rand(3.703,3.714)
          uv(rand(),rand(),()=>tint(rand(.903,1.056),()=>block(m,l+.001,r-.001,y,Y-.003,3.328,z,'BT',.257)))
       }
       y=Y
    }
    for(let j=0;j<9;j++){
       let l=mix(x0-.021,xi+.036,j/9),r=mix(x0-.021,xi+.036,(j+1)/9)
       uv(rand(),rand(),()=>tint(rand(.953,1.079),()=>block('carving',l,r-.0015,fh-h-.003,fh,3.309,3.764,'',.19)))
    }
    for(let j=0;j<K;j++)pin(mix(x0+.064,xi-.067,j/(K-1)),1.039,.002+zi)
    // Short return at the start of the flight. Dark rectangular niche.
    const a=1.934,r=2.402
    block(old,1.779,7.775,low-.129,-.516,zo+.075,6.273,'B')
    group(a,0,5.397,PI,()=>{
      block(joint,-.119,.011,-1.051,.743,-1.206,0,'BT')
      block(old,-4.817,-.109,-1.161,.792,-.963,-.394,'B')
      block('dressed',-.553,.019,.551,.827,-.772,.014)
      block('blackiron',-.385,-.079,-.234,.579,-.413,-.292)
      block(soft,-.437,-.043,-.493,-.223,-.399,-.003)
      block(face,-.562,-.38,-.316,.569,-.472,.014)
      block('carving',-.606,.034,.808,.876,-1.189,.039)
      block(stone,-.885,-.453,-.599,.818,-1.174,-.363,'B')
      bed(-.097,.016,.789,-.034,-.29)
      bed(-.554,-.399,.789,-.034,-.306)
      block('bedjoint',-.574,-.422,-1.131,.721,-.453,-.025)
      block('mutedstone',-.571,-.023,.52,.839,-.514,-.036)
    })
    group(0,0,zo+.012,PI,()=>{
       block(joint,-7.703,-2.18,low-.161,.774,-1.02,-.031,'B')
       bed(-6.708,-1.98,.784,-.024,low-.109)
    })
    // The deep wall on the right stops the short flight at its shoulder.
    block(soft,1.567,1.949,-.547,-.004,5.443,6.133,'B')
    block('dressing',1.89,2.031,-.038,.828,5.433,6.641)
    group(1.893,0,0,-half,()=>bed(5.425,6.556,.813,-.012,-.041))
    block('carving',2.371,6.583,.754,.797,5.689,6.627)
    for(let j=0;j<7;j++){
        let x=mix(2.392,6.633,(j+.5)/7)
        uv(rand(),rand(),()=>box('tufa',x,.814,6.106,.604,.085,.824,'B'))
    }
    // Raking handrail, including the straight part on the landing.
    let path=[[2.174,.451,5.427],[2.237,.451,5.346],[2.431,.423,5.345],[2.505,.354,5.62],
    [5.211,-.968,5.661],[5.438,-1.012,5.647],[5.999,-1.012,5.638],
    [6.268,-1.113,5.61],[6.438,-1.163,5.601],[6.458,-1.212,5.272],
    [6.629,-1.214,5.252],[8.115,-2.083,5.281],[8.351,-2.109,5.321],[8.371,-2.109,5.817]]
    for(const p of path)p[1]+=.39*clamp((p[0]-.91)/7.634)
    for(let i=1;i<path.length;i++){
       let p=path[i-1],q=path[i]
       rod(handle,p,q,.0164,10,.0164,true)
       sphere(handle,...p,.0166,8,6)
       if([4,6,8,11].includes(i))for(let j=0;j<(i===4?5:i===11?3:1);j++){
          let b=interp(p,q,i===4?(j+.5)/5:i===11?(j+.5)/3:.5)
          const v=plus(b,[0,-.086,0]),z=i>=11?5.37:5.749,t=[b[0],v[1],z+.125]
          rod(handle,b,v,.0086,6)
          rod(handle,v,t,.0086,6)
          rod('iron',[v[0],v[1],z-.009],t,.039,8,.039,true)
       }
    }
}

const center=8.281,w0=7.906,w1=8.656
const d0=2.091,d1=3.347,sill=.571,lightBase=1.261,lintel=1.861
// A deep splayed light over the last treads, carried through to the apse.
// The upper stone is hollowed on both sides above the iron band.
function aperture(){
    block(old,6.662,8.776,low-.245,sill,2.119,3.344,'B')
    block('whiteBush',w0,w1,sill,lightBase-.01,3.288,3.368)
    bed(7.477,8.755,.57,3.325,low-.011)
    bed(7.44,w0,2.975,3.565,.511)
    bed(w1,8.92,2.949,3.369,.524)
    block('coquina',6.976,w0,sill-.069,3.85,d0,3.531,'B')
    block(old,w1,8.861,-.031,3.863,d0,3.021,'B')
    archWall('carving',center,sill,2.663,.861,3.788-sill,1.186,.375,lintel-sill,.123,24,'B')
    archWall(stone,center,sill,3.261,.833,3.113-sill,.271,.377,lintel-sill,.08,26,'B')
    for(let j=0;j<2;j++){
       group(center,0,j===0?d0:d1,j===0?PI:0,()=>{
          // Tooling on the dressings. The lower half is closed by a panel
          // with a small dark plaque. Only the three lamps are visible above.
          frame(trim,0,sill,.021,.368,lintel-sill,.062,.088,.102,24)
          frame('shellstone',0,sill,.046,.367,lintel-sill,.017,.048,.102,24)
          box('carving',0,sill-.026,.012,.816,.067,.148)
       })
    }
    block(face,w0+.002,w1-.004,sill,lightBase,2.248,3.315,'B')
    block(soft,w0,w1,lightBase-.058,lightBase+.006,2.211,3.351)
    block('whiteBush',w0,w1,sill+.036,lightBase-.044,3.31,3.37)
    block('burn',w0,w1,sill+.039,lightBase-.044,2.19,2.25)
    block('castStatue',center-.074,center+.074,.753,.928,3.362,3.379)
    for(let i=-2;i<=2;i++)box('blackiron',center,.841+i*.026,3.38,.103,.003,.004)
    for(let f of [-1,1])for(let j of [-1,1])sphere('bronze',center+.062*f,.841+.072*j,3.381,.005,5,3)
    for(let [l,r,y] of [[6.628,w0,3.597],[w1,8.933,3.021],[w1,8.713,3.391]]){
       block(old,l,r,sill-.073,3.75,2.107,y-(l===6.628?.057:.01),'B')
    }
    block('mutedstone',8.676,8.859,.035,3.813,2.083,3.356,'B')
    // Upper return to the apse: the blocks run across to the conch.
    group(0,0,2.11,PI,()=>{
       bed(-w0,-6.645,3.748,-.033,.241)
       bed(-8.75,-w1,3.781,-.029,.171)
       bed(-w1,-w0,3.748,-.017,2.291)
       bed(-w1,-w0,.553,-.028,.224)
       block(soft,-8.745,-6.633,3.722,3.829,-.138,.09)
    })
    // Close the narrow return where the south wall meets the angled ledge.
    block(soft,8.639,8.993,-.037,3.842,2.093,2.715)
    block('rubblebed',7.148,8.943,3.73,7.119,2.033,3.25,'B')
    group(center,0,2.526,0,()=>{
       tag('furnish',sconce)
    })
    lamp(center,1.531,2.215,1.324,.359,[1,.862,.632])
    lamp(center,1.676,2.938,1.42,.317,[1,.898,.756])
    lamp(center,1.421,3.441,.537,.358,[1,.928,.803])
}
// The grille is openwork. Scrolls, five leaves and a medallion with
// a small cross catch the light above the line of the glass cups.
function sconce(){
    const z=.513
    for(let f of [-1,1]){
       let Z=f>0?z:-.23
       const wire=(pts,r=.006,m='bronzeshade')=>{
          for(let i=1;i<pts.length;i++)rod(m,pts[i-1],pts[i],r,6)
       }
       for(let d of [-1,1]){
          let X=.162*d,Y=1.817
          wire([[-.379,1.734,Z],[.378,1.734,Z]],.0072)
          wire([[d*.21,1.725,Z],[d*.21,1.824,Z],[d*.242,1.916,Z],[d*.371,1.933,Z]],.0049)
          for(let j=0;j<2;j++){
             const path=[]
             for(let k=0;k<=23;k++){
                let t=k/23,a=t*PI*2.32+(j?-.71:2.91)
                let l=(j?.082:.097)*(1-.886*t)
                path.push([X+d*(j?.114:.01)+d*l*cos(a),(j?Y-.024:Y+.005)+l*.711*sin(a),Z])
             }
             wire(path,.0059)
          }
          for(let k=0;k<4;k++){
             const a=-.046+.29*k,x=d*(.075+.046*k),y=1.883-.079*(k/3)**2
             leafScroll(brass,x,y,Z+.002*f,.048,.021,a*d,.26)
             sphere(brass,x,y,Z+.002*f,.008,6,4)
          }
       }
       archBand(dark,0,1.826,Z,.078,.011,.024,0,18)
       const path=[]
       for(let j=0;j<=16;j++)path.push([.082*cos(PI*j/16),1.826-.082*sin(PI*j/16),Z])
       wire(path,.006)
       for(let k of [-1,1])wire([[.023*k,1.788,Z],[.037*k,1.798,Z],[0,1.845,Z],[.021*k,1.886,Z]],.0027,brass)
       for(let y of [1.835,1.851])wire([[-.027,y,Z],[.027,y,Z]],.0032,brass)
       wire([[0,1.775,Z],[0,1.876,Z]],.0034,brass)
       for(let i=-1;i<=1;i++){
          let x=.215*i,y=1.479+.011*abs(i)
          vessel(x,y,Z,.062,1.758,i===0?0:1)
          rod(brass,[x,lightBase,Z],[x,y-.057,Z],.0067,6)
          ellipsoid(i===0?'radiant':glass,x,y+.047,Z,.057,.074,.057,12,8)
          cyl(glint,x,lightBase+.012,Z,.039,.017,12)
          halo(x,y+.068,Z,.272,[1,.871,.699],.49)
       }
    }
}
function neck(){
    // The southern jamb steps back below the shoulder of the descending
    // flight. The older line of the quarry is visible beyond this dressed arch.
    group(7.394,0,0,-half,()=>{
       archWall(old,4.512,low-.121,.096,2.347,7.711,.383,.869,2.753-low+.121,.078,30,'B')
       archBand(trim,4.512,2.753,-.114,.863,.228,.107,.078,30)
       for(let j=0;j<13;j++){
          uv(rand(),rand(),()=>tint(rand(.906,1.086),()=>archBand(pick([stone,'burn','mutedstone',soft]),4.512,2.753,-.119,.856,rand(.206,.252),.133,.078,2,(j+.007)/13,(j+.993)/13,'K')))
       }
    })
    block(old,6.593,8.657,low-.251,-.947,5.721,6.345,'B')
    group(0,0,5.34,PI,()=>{
       bed(-7.688,-6.512,2.719,-.064,low-.038)
       bed(-8.677,-7.661,2.515,-.095,low-.098)
    })
    block('shellstone',6.541,7.534,low-.064,4.092,5.378,6.187,'B')
    group(6.56,0,0,-half,()=>bed(5.366,6.048,1.021,.006,low-.075))
    group(0,0,5.693,PI,()=>{
       block(stone,-8.917,-7.549,-1.217,3.952,-1.212,.144)
       bed(-8.782,-7.502,3.717,.131,-1.129)
       bed(-8.949,-6.557,-1.104,.009,low-.07)
    })
    // The inner face, then the angular return going towards the niche.
    group(0,0,3.641,0,()=>{
       bed(6.651,7.429,2.735,-.031,.317)
       block(old,6.664,7.565,low-.246,3.977,-.571,-.047,'B')
       block(stone,6.548,7.516,.359,2.734,-.091,.016,'BT')
    })
    block('rubblebed',6.629,7.47,low-.224,.521,3.316,3.654,'B')
    bed(6.564,7.53,2.746,3.646,low-.03)
    poly('coquina',[[7.361,3.14],[7.394,3.653],[7.883,3.424],[7.89,3.017]],low-.091,3.641,'B')
    poly(joint,[[7.438,2.763],[7.418,3.571],[7.981,3.382],[8.717,3.348],[8.762,2.662]],low-.08,.57,'B')
    block('burn',8.645,8.829,low-.092,3.536,2.675,3.34,'B')
    // Deep wall under the chapel floor, between the cave and the north pier.
    block(old,6.497,8.762,low-.419,-.006,1.859,3.205,'B')
    // The wall turns to the measured line on the north side of the cave.
    block('rubblebed',8.498,8.805,low-.225,.587,2.181,2.959,'B')
    // Upper stop at the end of the east arch where the vault crosses.
    block('burn',7.362,7.989,3.721,5.69,3.221,5.669,'B')
    block('ochrerock',7.532,8.381,3.291,4.889,3.01,5.137)
    block('ochrerock',7.597,8.987,3.214,4.439,4.458,6.742)
    block('ochrerock',8.609,9.874,2.596,3.496,4.625,5.981)
    block('ochrerock',8.533,8.784,2.786,3.12,4.034,4.981)
    block('ochrerock',7.623,9.727,3.178,4.241,5.352,7.457)
    block('ochrerock',7.23,10.343,4.564,4.879,2.547,7.974)
    // Dressed edges over the final ascent. Varying span between the low
    // vault and the more open crown over the standing platform.
    group(8.19,0,0,-half,()=>{
       archWall('burn',4.487,2.248,0,2.354,1.541,1.371,1.052,0,.017,26)
       // Connect the two different vault profiles with a continuous soffit.
       grid('burn',30,9,(s,t)=>{
          let [u,h,U,V]=arc(mix(.853,1.051,t),mix(.084,.018,t),s)
          return [[u+4.509-t*.022,2.754+h-.514*t,.633+.305*(1-t)],unit([-U,-V,-.521*V]),s*3.3,.635*t]
       })
       for(let i=0;i<15;i++){
         tint(rand(.884,1.045),()=>archBand(pick([stone,'burn',trim,soft]),4.487,2.247,-.672,1.036,.186,.16,.017,2,(i+.011)/15,(i+.989)/15))
       }
    })
    lamp(6.788,1.161,4.783,1.151,1.091,[1,.856,.699])
    lamp(3.443,.378,4.857,1.041,1.212,[1,.941,.814])
    lamp(7.991,-.99,4.526,.634,1.017,[1,.837,.649])
    tag('furnish',()=>{
       const X=5.181,z=5.027
       vessel(X,2.773,z,.101,4.716,0)
       rod(dark,[X,4.673,z],[X,6.93,z],.006,5)
       cyl('brass',X,2.643,z,.053,.057,12)
       ellipsoid('spot',X,2.592,z,.055,.071,.055,14,11)
       lamp(X,2.463,z,1.726,.594,[1,.935,.864],.366)
       halo(X,2.584,z,.443,[1,.94,.891],.432)
    })
}
export function grottoStair(){
 withSeed(347189,()=>{
    stairs()
    cheeks()
    aperture()
    neck()
 })
}

