import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {readFileSync} from 'node:fs'
import {mat} from './geom.mjs'
import {capital,floret,dressedVault,spot} from './bondsStone.mjs'
import {cords} from './bondsGrilles.mjs'
import {votive} from './fixtures.mjs'
import {facing} from './magRoom.mjs'
// Two-colour carved portal. The north capital has animal figures.
// The south capital carries acanthus and volutes. Heights from a normal
// and two oblique photographs. The relief depth and returns are estimates.
const ash='bondsAsh',face='bondsFace',rose='bondsRose',grey='bondsWalls',carved='bondsPoros'
const white='bondsPale',met='bondsIron',rust='bondsLip',bright='bondsGilt'
for(let m of ['bondsBeasts','bondsLeaves'])mat(m,0xfff3d8,m,1,{art:true,stone:true,variation:.656})
function capitals(f){
 let m=f===1?'bondsLeaves':'bondsBeasts'
 let source=readFileSync(new URL(m+'.bin',import.meta.url))
 let W=f===1?52:82,H=f===1?56:96
 let raw=(i,j)=>source[i+(H-j)*(W+1)]/255
 let pt=(i,j)=>{
   let s=i/W,t=j/H,g=raw(i,j),k=2*s-1
   let X=k*(.121+.027*(.5-.5*cos(PI*t))+.004*sin(g*5.33))
   let Y=1.591+.285*t
   let wave=max(0,1-k*k)
   let a=f===1?.019*sin(PI*3.57*t)+.009*sin(8.19*k)*sin(PI*t):.009*sin(k*8.5+12*t)
   let Z=.106+.019*wave+(f===1?.031*(g-.38)+a*.68:.063*(g-.089)+a*.219)+.024*t-.009*cos(t*PI)
   return [X,Y,Z]
 }
 let point=(i,j)=>pt(clamp(i,0,W),clamp(j,0,H))
 grid(m,W,H,(s,t,i,j)=>{
   let N=unit(crossP(minus(point(i+1,j),point(i-1,j)),minus(point(i,j+1),point(i,j-1))))
   return [pt(i,j),unit(plus(N,[0,0,.421])),.003+.994*s,.003+.994*t]
 })
 for(let f of [-1,1]){
   let i=f===1?W:0
   grid(carved,6,H,(s,t,p,q)=>{
     let a=pt(i,q),r=mix(.124,.148,t)
     return [[mix(a[0],r*f,s),a[1],mix(a[2],-.134,s)],unit([f,0,.071]),s*.337,t*.285]
   },f<0)
   grid(carved,W,2,(s,t,p)=>{
     let a=pt(p,f===1?H:0)
     return [[a[0],a[1],mix(a[2],-.134,t)],[0,f,0],s*.27,t*.285]
   },f<0)
 }
 box(carved,0,1.739,-.111,.257,.28,.051)
 for(let g of [-1,1]){
   ellipsoid(carved,g*.114,1.804,.035,.037,.072,.091,10,7)
   if(f>0){
     for(let j=0;j<4;j++){
       let z=-.063+j*.041
       let pts=[[g*.121,1.698,z],[g*.165,1.742,z-.003],[g*.169,1.784,z+.021],[g*.158,1.769,z+.031]]
       coil(ash,pts,.0081,6)
     }
   }
 }
 for(let [h,w,d,y]of [[.026,.258,.244,1.597],[.046,.326,.321,1.873],[.051,.369,.354,1.911],[.096,.398,.397,1.971],[.022,.417,.412,2.024]]){
    box(h>.05?white:ash,0,y,0,w,h,d)
 }
}
function columns(){
 for(let f of [-1,1]){
  let x=f===-1?-.804:.749
  group(x,0,.212,0,()=>{
   box(ash,0,.057,.013,.296,.093,.352)
   box(carved,0,.098,.013,.266,.031,.311)
   profile(white,0,0,0,[[.111,.121],[.123,.134],[.144,.13],[.163,.113],[.178,.105],[.198,.107],[.212,.126],[.225,.119],[.231,.097],[1.538,.089],[1.546,.094],[1.551,.095],[1.56,.089],[1.572,.103],[1.581,.126],[1.601,.129]],28)
   capitals(f)
  })
  // Smaller columns carry the lateral stone lintels. Each shaft has
  // a different treatment: cockle, chevron, rope and smooth.
  let X=f===1?1.189:-1.041,K=f===1?1.001:-1.214
  let A=f===1?2.17:-2.083
  for(let [u,r] of [[A,.079],[X,.069]]){
    box(face,u,.84,-.019,r*2.2,1.66,.176)
    if(u===A)tube('column',u,.179,.079,r*1.03,r*.931,1.426,20)
    else cords(ash,u,.351,.138,r,1.315,32,f===1?8:4,.093,-.714*f)
    cyl(white,u,1.571,u===A?.081:.134,r*1.118,.048,17)
    capital(u,1.615,u===A?.081:.134,r*1.058,carved,1)
    box(ash,u,1.837,.071,.234,.055,.278)
  }
  // The chevron is interrupted halfway up by an intertwined knot.
  box(carved,K,.875,.027,.18,1.396,.206)
  let path=(x,y,r=.04)=>[K+x,y,.129+r]
  for(let j=0;j<6;j++){
    let y=.801+.074*j
    for(let t of [-1,1]){
      let a=path(0,y+.102,.054),b=path(t*.089,y-.014,.012),c=path(t*.085,y+.057,.001),d=path(0,y+.154,.017)
      if(t===1)quad(carved,a,b,c,d)
      else quad(carved,b,a,d,c)
      rod('ntBand',a,b,.009,5)
    }
  }
  for(let g of [-1,1]){
    let q=[]
    for(let j=0;j<=33;j++){
      let a=tau*j/33
      q.push(path(.056*sin(a)+.018*g,1.411+.145*sin(a*2+g*.54),.029+.017*cos(a*4)))
    }
    coil(carved,q,.014,5)
  }
  box(ash,K,1.721,.041,.188,.246,.221)
  for(let i of [-1,1])ellipsoid(carved,K+i*.051,1.718,.16,.04,.083,.039,8,7)
  for(let j of [-1,1])for(let i=0;i<7;i++){
    let a=.25*i
    rod(ash,[K+j*.049,1.65+i*.02,.192],[K+j*.089,1.679+i*.02,.171],.0046,5)
  }
  spot(x,.509,.019,.046,[1,.943,.748],.417)
  lamp(x+.083*f,1.29,.725,.175,.259,[1,.821,.587])
 }
}
function crossing(){
 // Opening through the thick outer wall. The drawn elevation is
 // inconsistent with the modern doorcase at the base. Retain the
 // present sill with two small changes of level.
 block(ash,-.653,.602,-.415,.009,-.151,.179)
 block(white,-.616,.557,-.411,-.154,-.559,-.149)
 block('ntFlags',-.718,.721,-.466,-.319,-1.485,-.557)
 box(white,-.035,-.008,-.151,1.138,.036,.038)
 box(ash,-.035,-.167,-.558,1.069,.029,.047)
 for(let f of [-1,1]){
   let a=f===-1?-.551:.493
   let b=f===-1?-1.294:1.298
   block(grey,min(a,b),max(a,b),-.422,2.131,-1.226,.047)
   // Each jamb is continuous in the direction of travel. Scuffs and
   // bevels are most visible on the lower edges.
   group(a,0,-.612,-f*PI/2,()=>{
      facing(-.584,.591,-.311,1.875,.001,.357,.449,.654,[ash,face,'ntLight','ntBand'],.373)
      box(white,.571*f,.828,.016,.115,1.702,.043,'K')
   })
 }
 // A shallow arch is recessed behind the straight front lintel.
 let r=.534,x=-.026
 archWall(ash,x,-.335,-.684,1.264,2.707,1.142,r,2.059,-.348,28)
 dressedVault(x,1.714,-.706,r,1.084,.299,{n:13,width:.261,joint:.004,offset:.006,ir:.004,ms:[ash,face,'ntBand','ntLight']})
 archBand(ash,x,1.713,-1.251,r-.013,.122,.15,-.342,21)
 for(let [y,w,h,d]of [[1.866,1.296,.041,.179],[1.923,1.314,.091,.21],[1.986,1.547,.034,.222],[2.024,1.509,.036,.184]]){
   box(y===1.923?ash:face,x,y,-.019,w,h,d)
 }
 let q=-.343
 archWall(face,x,2.005,-.513,5.185,2.773,1.155,.624,.011,q,34)
 // Infill recessed beneath a segmental lintel. The inner face needs
 // denser lighting samples under the projecting stones.
 block(ash,-.694,.672,2.001,2.664,-.157,-.041,'K',.072)
 block(ash,-.901,.838,2.468,2.592,-.033,.116,'K',.081)
 for(let f of [-1,1]){
    let x0=f===1?.401:-.851
    block(face,x0,x0+.4,2.282,2.607,-.031,.124,'K',.082)
    if(f===1)block(ash,.576,.839,2.082,2.343,-.023,.107,'K',.091)
    else block(ash,-.85,-.619,2.079,2.332,-.027,.107,'K',.097)
 }
 lamp(-.033,2.247,.119,.078,.167,[1,.867,.652])
 // Relieving arch including individual voussoirs, buried at each spring.
 for(let j=0;j<11;j++){
   let a=(j+.011)/11,b=(j+.99)/11
   let C=j===5?ash:pick([ash,face,'ntBand',carved])
   uv(rand(),rand(),()=>archBand(C,x,2.009,.041,.621,.234,.267,q,4,a,b))
 }
 archBand(ash,x,2.008,.06,.614,.029,.248,q,29)
 // Recessed light on the main axis.
 lamp(-.031,1.737,.423,.128,.197,[1,.743,.439])
 lamp(-.213,1.062,-.741,.176,.419,[1,.792,.537])
}
function lattice(x,y,z,w,h,n=6,s=.011){
 // The slender rods weave over one another. Their endpoints are
 // clipped against the true bounds of each frame.
 let dx=w/n,dy=dx*1.262
 let a=w/2,b=h/2
 for(let f of [-1,1]){
   box(met,x+a*f,y,z,.021,h+.021,.031)
   box(met,x,y+b*f,z,w+.041,.029,.036)
   for(let j=-ceil(h/dy+n);j<=ceil(h/dy+n);j+=2){
     let m1=(j+n)*.5*dy*f
     let m2=(j-n)*.5*dy*f
     let W=hypot(dx,dy)
     if(min(m1,m2)>=b||max(m1,m2)<=-b)continue
     if(abs(m1-m2)<1.e-6)continue
     let Y=clamp(m1,-b,b),y2=clamp(m2,-b,b)
     let x1=a-w*(m1-Y)/(m1-m2),x2=-a+w*(y2-m2)/(m1-m2)
     rod(met,[x+x1,y+Y,z+.003*f],[x+x2,y+y2,z+.003*f],s,5)
   }
 }
}
function ironwork(){
 for(let d of [-1,1]){
   let x=d<0?-1.642:1.696,w=d<0?.692:.804
   lattice(x,1.195,-.072,w,.754,6,.0077)
   // A band of curls just below the lintel.
   for(let g of [-1,1])box(met,x,1.706+g*.113,-.062,w+.023,.018,.032)
   for(let g of [-1,1])box(met,x+g*w*.5,1.709,-.063,.022,.242,.032)
   let n=4
   for(let i=0;i<n;i++)for(let f of [-1,1]){
     let p=[],X=x+w*((i+.5)/n-.5)
     for(let j=0;j<=16;j++){
       let v=j/16,a=PI*2.326*v,R=.052-.044*v
       p.push([X+f*(.036+R*cos(a)),1.673+R*sin(a)+.087*v,-.048])
     }
     coil(met,p,.009,5)
   }
   // Door leaves, opened against the jambs.
   group(-.03+d*.491,0,-.221,-d*1.562,()=>{
     lattice(0,.831,0,.444,1.811,5,.0068)
     for(let f of [-1,1]){
       box(met,.215*f,.833,.006,.023,1.823,.036)
       cyl(rust,.206*f,.417,.024,.023,.193,9)
     }
     box(met,0,1.621,.008,.446,.021,.037)
     box(rust,.177*d,1.028,.026,.041,.146,.044)
   })
   // Votive lamp with sconce above.
   group(x,0,.047,0,()=>{
     ellipsoid(met,0,2.42,.028,.044,.047,.029,9,6)
     rod(met,[0,2.426,.048],[0,2.421,.231],.009,6)
     votive(0,2.121,.223,.295,.051,d===-1?'garnet':'opaline','brass',1)
     ellipsoid(met,d*-.159,2.898,.023,.052,.117,.033,9,5)
     let p=[[0,2.898,.039],[0,2.97,.139],[0,2.964,.266],[0,2.86,.326]].map(([u,y,z])=>[u-d*.159,y,z])
     coil(met,p,.014,6)
     profile(rust,d*-.159,2.823,.326,[[0,.051],[.017,.052],[.052,.021],[.067,.014]],9)
     disk('opaline',d*-.159,2.821,.326,.042,9,false)
   })
 }
}
export function door(){
 crossing()
 for(let f of [-1,1]){
    let X=f<0?-2.342:2.54,N=f<0?-1.981:2.102,K=f<0?-1.29:1.297
    block(face,min(X,N),max(X,N),-.422,2.057,-1.214,.016,'',.14)
    let end=f<0?-.952:.935
    block(ash,min(X,end),max(X,end),1.851,2.01,.031,.096,'K',.133)
    block(face,min(X,end),max(X,end),1.834,1.863,.029,.105,'K',.139)
    block(ash,min(X,K),max(X,K),1.851,2.103,-1.214,.046,'',.135)
    block(ash,min(X,K),max(X,K),-.416,.81,-1.214,.05)
    lamp((K+N)*.5,1.083,-.576,.219,.341,[1,.837,.574])
    box(white,(K+N)*.5,.802,.059,abs(K-N)+.09,.059,.094)
    box(carved,(K+N)*.5,1.826,.056,abs(K-N)+.16,.091,.087)
 }
 columns()
 ironwork()
}
