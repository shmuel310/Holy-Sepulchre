import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {field,fabric,smooth,hammerStone,simple} from './courtKit.mjs'
// North face of the southern arcade. The origin of each bay is at its
// front wall. The offset is measured in the direction of the court.
const wall=x=>29.441+.0864*x
const relief=field('bell',241,177,-7.5,3.625,32)
const floorH=4.574,R=.644
const stone='bellBronze',wire='bellwire',iron='weatherPump'
const jambs=[
 // centre, half-span, window spring, apex at the lip of the barrel
 [-8.034,2.549,7.168,9.178],[-2.936,2.549,7.044,9.018],
 [2.238,2.625,7.012,8.646],[7.489,2.626,6.956,8.217]
]
const local=([x,y,z])=>[x,y,wall(x)-z]
function bell(x,y,r,h,beam,cord,small=false){
 // Four separate profiles. The bell hangers are attached to the two
 // long rails and the little middle bell hangs in its own iron yoke.
 let z=-.269
 group(x,y,z,0,()=>{
   let u=h/r,t=h*.401
   let steps=[[0,1,iron],[.013,1],[.047,1.003],[.066,.976],[.109,.887],[.127,.864],[.149,.821],[.206,.771],[.273,.71],[.362,.657],[.503,.606],[.663,.573]]
   if(small)steps.push([.803,.548],[.891,.516],[.947,.438])
   else steps.push([.679,.592],[.713,.586],[.719,.556],[.752,.548],[.756,.562],[.781,.555],[.787,.536],[.832,.525],[.909,.482],[.931,.438],[.953,.319],[.972,.308])
   steps.push([.989,.263],[1.005,.106],[1.005,.024])
   profile(stone,0,0,0,steps.map(([a,b,m])=>[h*a,r*b,m]),28)
   profile('bronzeshade',0,0,0,[[.002,.995*r],[.002,.882*r],[.151*h,.756*r],[.412*h,.511*r],[.783*h,.344*r],[.829*h,.015*r]],24,0,tau,true)
   rod(iron,[0,.831*h,0],[0,-.17*h,.014],r*.061,8)
   ellipsoid(iron,0,-.067*h,.007,r*.123,r*.181,r*.128,12,6)
   tube(iron,0,-.152*h,.011,r*.061,r*.074,.046,9)
   let top=beam-y
   for(let s of [-1,1]){
      let q=[s*r*.187,.928*h,0]
      rod(stone,q,[s*r*.04,min(top,h+.096),0],r*.044,7)
   }
   if(!small)for(let i=0;i<4;i++){
     let a=i*.012
     coil(iron,[[-r*.057,top+.01*a,-.011],[0,top+.014,.016],[r*.067,top-.037-a*.377,.014],[-r*.021,top-.066-a*.453,.023]],.0056,6)
   }
   box('garnish',0,top*.5+h*.5,0,.017,max(.028,top-h),.015)
   let end=[cord[0]-x,cord[1]-y,cord[2]-z]
   let start=[0,-.157*h,.012],over=[.153*end[0],4.623-y,.367-z]
   let path=[start,interp(start,over,.6),over,[over[0],4.554-y,over[2]+.029]]
   let lower=interp(path.at(-1),end,.573)
   lower[2]-=.096;lower[0]+=.025
   path.push(lower,end)
   coil(small?wire:(x>0?'hangingCord':'rail'),path,.0063,6)
   for(let j=0;j<3;j++)cyl(wire,end[0],end[1]+.009*j,end[2],.011,.007,6)
 })
}
function metalwork(){
 const a=PI-Math.atan(.0864),x=-2.936
 group(x,0,wall(x),a,()=>{
   for(let h of [5.613,6.183]){
     rod(iron,[-.674,h,-.266],[.694,h+.012,-.266],.015,7)
   }
   for(let t of [-.066,.268]){
      rod(iron,[t,5.564,-.265],[t,6.225,-.263],.017,6)
      box(iron,t,5.619,-.266,.027,.024,.084)
      box(iron,t,6.193,-.266,.033,.018,.061)
   }
   rod('garnish',[-.101,5.918,-.269],[.316,5.918,-.269],.014,8)
   box('oldcut',.088,5.956,-.274,.22,.094,.07)
   box('dressing',.088,6.037,-.27,.132,.096,.071)
   box(iron,.089,6.005,-.231,.021,.163,.026)
   // Local x runs from left to right when looking south from the lane.
   bell(-.352,5.867,.121,.192,6.181,[-.264,1.217,1.056],true)
   bell(.089,5.746,.103,.159,5.92,[-.237,1.218,1.056],true)
   bell(-.342,5.214,.151,.251,5.619,[-.202,1.217,1.056])
   bell(.237,5.179,.186,.313,5.619,[-.175,1.218,1.056])
   for(let s of [-1,1])rod(iron,[s*.094-.213,1.194,.021],[s*.094-.213,1.194,1.063],.012,6)
   rod('weatherPump',[-.338,1.211,1.058],[-.084,1.211,1.058],.017,7)
   for(let k=0;k<3;k++)rod('lead',[-1.536-.113*k,3.487,.166],[-1.312-.131*k,5.967+.17*(k%2),.071],.021,7)
   for(let k=0;k<2;k++){
      let path=[]
      for(let j=0;j<26;j++){
        let t=j/25
        path.push([mix(-2.712,2.692,t),4.428-k*.164+.014*cos(14*t)-(.413+.164*k)*sin(PI*t),.694+.171*cos(5*t)])
      }
      coil('iron',path,.006,5)
   }
 })
}
function recess(idx,[x,W,h,H]){
 group(x,0,wall(x),PI-.08619,()=>{
    let z=-1.741
    let tone=idx===1?1.114:.955
    // Lower bed, return walls and arched soffit with a second order of ribs.
    tint(tone,()=>{
      archWall('oldcut',0,4.493,-.838,1.612,h-4.493+.912,1.73,R,h-4.493,.069,28,'FKTLRB')
      panel('pitch',0,6.207,z,1.516,3.526,.256)
      panel('yardBells',0,6.157,z+.013,1.427,3.462,.294,[.538,.513,.694,.591])
      for(let j=0;j<5;j++){
         let depth=-j*.382-.106
         archBand(j%2?'grout':'pitch',0,h,depth,R-.018,.027,.033,.069,22)
      }
      block('oldcut',-.661,.661,4.352,4.59,z,.055,'BT')
      box('dressing',0,4.558,-.786,1.316,.056,1.716)
      for(let s of [-1,1]){
        box('carving',s*(R+.064),h,.014,.168,.024,.128)
        box('grout',s*(R+.059),h-.036,.011,.147,.046,.096)
      }
      for(let j=0;j<11;j++)tint(rand(.821,1.076),()=>archBand('oldcut',0,h,-.009,R+.002,.132,.023,.069,3,(j+.019)/11,(j+.977)/11,'K'))
    })
 })
}
function arcade(deps){
 const level=x=>8.687-.071*x+.037*cos(x*1.564)+.020*sin(x*4.81)+.017*cos(20*x)+.036*sin(3.899*x)
 const tex=([X,Y])=>[(X+10.583)/15.446,(Y+.25)/9.75]
 // The east and west bays have less surviving data. Repeat the
 // broken vault profile about the centre of the intact bell recess.
 for(let i=0;i<jambs.length;i++){
   let [x,W,h,H]=jambs[i],a=x-W,b=x+W
   let uv=p=>i===3?tex([p[0]-x+2.238,p[1]+.071*(x-2.238)]):tex(p)
   const face=(X,Y)=>{
      let l=(X-x)*2.549/W,U=-2.936+l
      let V=4.574+(Y-4.574)*(9.018-4.574)/(level(X)-4.574)
      let D=relief(U,V)
      let t=smooth(U,-1.227,-.392)
      D=mix(D,relief(-5.485+(U+.387),V),t)
      D*=1-smooth(Y,4.826,4.594)*smooth(abs(X-x),2.217,1.871)
      D*=smooth(max(abs(X-x)-R,Y-7.832),-.001,.127)
      return local([X,Y,D])
   }
   function patch(n,k,P){
      tint(1.037,()=>fabric('arcadeFace',n,k,P,uv))
   }
   let spans=[[b+.006,x+R-.005],[x-R+.005,a-.006]]
   for(let [x0,x1] of spans){
      let P=(u,v)=>{
         const X=mix(x0,x1,u),Y=mix(floorH-.072,level(X),v)
         return face(X,Y)
      }
      patch(i===1?62:39,i===1?113:59,P)
   }
   patch(32,32,(s,t)=>{
      let [dx,dy]=arc(R-.005,.069,s)
      return face(x+dx,mix(h+dy,level(x+dx),t))
   })
   // Close the narrow end faces at the ruined spring of each former vault.
   for(let s of [-1,1]){
     let X=x+s*W
     fabric('rough',7,41,(u,v)=>{
       let Y=mix(4.449,level(X),v)
       let P=face(X,Y)
       P[2]=mix(P[2],wall(X)+2.577,u)
       return P
     },p=>[p[2],p[1]],s>0)
   }
   const top=(s,v)=>{
      let X=mix(b,a,s),Y=level(X),p=face(X,Y)
      p[2]=mix(p[2],wall(X)+2.612,v)
      return p
   }
   fabric('rough',97,8,top,p=>[p[0],p[2]])
   fabric('ancient',39,4,(u,v)=>{
      let p=top(1-u,1)
      p[1]=mix(H-.384,p[1],v)
      return p
   },p=>[p[0],p[1]])
   // The ragged upper wall is sheltered from weather by a thin cap.
   for(let j=0;j<11;j++){
      let t=(j+.5)/11,[X,Y,Z]=top(t,.014)
      let d=rand(.059,.113)
      tint(rand(.698,.936),()=>hammerStone(X,Y-.024,Z+.093,W*.212,d,.272,'grout'))
   }
   recess(i,jambs[i])
   // Front of each spandrel beneath the moulded sill.
   let bottom=(s,t)=>{
      let u=mix(b,a,s),v=mix(-.312,4.592,t)
      return local([u,v,.049*(i===1?1:0)+.012*sin(u*4.329+v*.911)])
   }
   if(i===1)tint(.942,()=>fabric('arcadeFace',46,49,bottom,uv))
   else fabric('ancient',17,13,bottom,p=>[p[0],p[1]])
   let span=2*W*1.0061
   group(x,0,wall(x),PI-.08619,()=>{
      block('rough',-span*.5,span*.5,-.521,4.468,-2.514,-.102,'TFB')
      block('rough',-span*.5,span*.5,4.439,H-.274,-2.593,-1.747,'TF')
      block('rough',-span*.5,span*.5,H-.39,H-.089,-2.59,-.462,'T')
      for(let s of [-1,1])block('rough',s*(W*.513+.363)-W*.35,s*(W*.513+.363)+W*.35,4.485,H-.391,-2.14,-.126,'BT')
      for(let [z,y,d,k] of [[.084,4.373,.217,.131],[.125,4.451,.25,.081],[.157,4.505,.241,.039],[.18,4.564,.287,.07]]){
         box(y>4.49?'dressing':'oldcut',0,y,z,span+.024,k,d,'K')
      }
      for(let side of [-1,1]){
        let q=side*W
        box('dressing',q,4.585,.273,.956,.094,.592,'K')
        box('carving',q,4.493,.251,.876,.123,.556,'K')
        profile('grout',q,3.811,.212,[[0,.069],[.142,.179],[.298,.21],[.535,.288],[.672,.363]],12)
      }
   })
 }
 metalwork()
}
export function bells(deps){withSeed(1715,()=>arcade(deps))}
