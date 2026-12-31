import {PI,sin,cos,mix,min,max,abs,ceil,group,grid,keepGrid,quad,box,block,poly,
 tag,tint,uv,rand,pick,withSeed,lamp,halo,rod,ellipsoid,skin} from './geom.mjs'
import {datum,faceZ,faceX,terraceZ,angle,northEdge,hatch} from './vartanFrame.mjs'
import {rock,wallRun,course,coursed,cliff,rubble,sheet,stonefield} from './vartanStone.mjs'
const m='varMortar',rockTop='varMeleke',f='varField',grit='varGravel'
const B=743.70-datum,E=744.70-datum
// The eastern and central hollows are separate workings in the limestone.
// The floor at 744.70 is a fragment between dry-stone walls, interrupted
// in two places. Its extent follows the stippled areas of fig. 6.
function quarry(){
 block('varCalx',-.26,9.041,B-.596,B-.014,-.178,6.14,'B')
 block(m,-.275,9.041,B-.487,744-datum,-.317,.087,'B')
 const stops=[
  [.78,1.816,.017],[1.693,2.372,.048],[2.266,3.775,.033],[3.771,5.269,.02],
  [5.11,6.23,.091],[6.031,7.6,.042],[7.362,8.966,.017]
 ]
 let z=-.03
 for(let j=0;j<6;j++){
   let Z=z+[.84,1.311,1.045,.944,1.111,1.036][j]
   for(let [x0,x1,h] of stops){
    const k=rand(1,9),col=pick(['varMeleke','varCalx','varField'])
    sheet(col,ceil((x1-x0)*23),16,(s,t)=>{
       let x=mix(x0-.086,x1+.093,s),v=mix(Z+.111,z-.059,t)
       let r=stonefield(x,v,j*.273,k)
       let y=B+h+.043*r+.018*cos(1.442*v-3.1*x+k)
       let a=min(s,t,1-s,1-t)
       if(a<.098)y-=.068*(1-a/.098)
       return [x,y,v]
    },([x,y,z])=>[x,-z],false,4,4)
   }
   z=Z
 }
 // Flat beds of beaten earth above quarry chips. Broken edges expose the
 // red fill beneath and chips fall away to the bare rock on both sides.
 for(const p of [
   [[1.991,1.159],[4.94,1.166],[4.966,1.547],[4.547,1.75],[3.983,1.693],[3.64,1.773],[3.094,1.626],[2.11,1.858]],
   [[2.984,3.775],[3.507,3.634],[4.676,3.418],[5.422,3.078],[5.785,3.79],[5.044,3.923],[4.231,4.37],[3.764,4.895],[3.65,5.704],[3.318,5.555]]]){
   poly('varSoil',p,B-.061,E-.116,'B')
   poly(grit,p,E-.12,E-.017,'B')
   poly('varSoil',p,E-.018,E,'B')
   for(let j=0;j<p.length;j++){
     const [x,z]=p[j], [X,Z]=p[(j+1)%p.length]
     wallRun(X,Z,x,z,w=>{
       if(w<.11)return
       cliff('varSoil',-.02,w+.01,[[B-.01,.044],[B+.374,.063],[E-.31,.026],[E-.111,.042],[E-.018,.009]],.054,.657)
       for(let a=.06;a<w;a+=rand(.028,.15)){
          const r=rand(.007,.049)
          rubble(a,rand(E-.485,E-.023),.027,r,pick(['varFace','varAshlar','varCalx','varSoil']))
          if(rand()<.419)rubble(a,rand(B+.029,B+.062),rand(.024,.217),rand(.037,.077),'varCalx')
       }
     })
   }
 }
 // Negative impressions of blocks with working channels on two sides.
 for(let [x,z,w,d,a,h] of [[3.571,2.39,.67,.558,.38,.047],[4.29,2.09,.79,.553,.39,.054],[4.262,2.798,1.391,.76,.43,.032],[3.398,2.98,.731,.786,.414,.033],[7.982,1.707,.731,.946,-.123,.034],[7.751,2.759,.727,1.014,-.116,.04]]){
   group(x,B,z,a,()=>{
     const mat=pick(['varField','varCalx','varMeleke'])
     sheet(mat,20,17,(s,t)=>{
       const u=(s-.5)*w,v=(.5-t)*d
       const side=min(t,1-t,1-s,s)
       const y=h+.037+.013*stonefield(u,.126,v,a)+.0087*cos(22*u+v*3.831)
       const marks=.0035*sin(224*u+27*v)*sin(12.74*u+4*v)
       return [u,y+marks-.082*max(0,1-side*13),v]
     },([x,y,z])=>[x,-z],false,5,4)
   })
 }
 // Southern ledge beside the first wall of the excavations.
 const q=[[.18,5.062],[3.588,4.312],[5.054,4.747],[6.443,4.162],[7.469,4.341],[7.839,4.814],[8.628,4.853],[8.992,4.428],[9.064,6.371],[.331,6.55]]
 poly('varField',q,B-.22,744.108-datum,'B')
 poly('varFace',[[3.097,5.777],[4.013,5.112],[4.838,5.423],[5.561,5.172],[7.693,4.923],[8.144,4.771],[8.817,4.312],[8.99,6.662],[3.318,6.731]],B-.047,744.93-datum,'B')
 // The eastern work terminates on a 744.95 m shelf just inside wall 6.
 wallRun(8.662,-.136,8.967,5.909,w=>{
    block('varCalx',0,w,B-.059,744.951-datum,-.474,.27,'B')
    cliff('varCalx',0,w,[[B-.02,.553],[B+.366,.492],[B+.627,.38],[744.79-datum,.351],[744.92-datum,.342],[744.975-datum,.174],[744.922-datum,-.023]],.069,1.48,{
      vary:(x,y,z)=>[x,y,z+.107*sin(2.37*x)+.032*cos(5.42*x)]})
 })
}
// Wall 2. 4.87 m remaining, 2.41 m wide at the foot and narrowing to
// 1.60 m above. The west foot is 1.60 m and east foot 93 cm above the
// bed of the quarry. The cut-off end exposes a core of loose rubble.
function second(){
 group(5.328,0,1.076,Math.atan(.202),()=>{
    // Local +z points towards increasing x on the page after this
    // rotation. Positive yaw therefore moves the wall towards the east.
    const l=4.87
    const low=B+.93,high=B+1.6
    const west=[high,-1.934,-1.611,-1.313,-.939,-.572,-.2]
    const east=[low,-2.521,-2.107,-1.689,-1.244,-.732,-.2]
    const left=[-1.205,-1.139,-1.079,-1.018,-.927,-.839,-.8]
    const right=[1.205,1.182,1.147,1.107,1.077,.928,.80]
    for(let dir of [-1,1]){
      let levels=dir<0?west:east,profile=dir<0?left:right
      const y=levels[0],a=dir<0?-1.174:1.148
      let w=dir>0?1.225:1.158
      block('varGravel',dir<0?-w:-.071,dir<0?.038:w,B-.027,y+.044,-.014,l,'B')
      wallRun(a,dir>0?l:0,a,dir>0?0:l,len=>{
        cliff(grit,-.072,len+.071,[[B-.07,.31],[B+.111,.193],[y-.23,.08],[y+.03,.037]],.116)
        for(let i=0;i<145;i++){
           let e=rand(B+.033,y-.017),v=(y-e)/(y-B)
           rubble(rand(.026,l),e,.021+.158*v*v,rand(.039,.092),pick([m,grit,'varFace','varSoil','varMeleke']),6)
        }
      })
      for(let j=0;j<6;j++){
         const t=levels[j],p=levels[j+1],x=profile[j]
         block(m,dir<0?x+.008:-.051,dir<0?.043:x-.007,t-.028,p+.012,0,l,'B',.156)
         const a=dir<0?0:l,b=l-a
         wallRun(x,a,x,b,len=>course(0,l,t,p,2))
      }
    }
    // Northern face. Six courses end at the later foundation trench.
    block(m,-.981,1.12,B+.92,-.2,-.008,.163,'B')
    wallRun(1.18,.021,-1.121,.021,w=>{
       for(let j=0;j<6;j++)course(j*.052,w-.036*j,east[j],east[j+1],2)
    })
    // Skins at the gradual offsets along the two flanks.
    for(let i=0;i<6;i++){
      const a=east[i+1]
      block('varFace',right[i+1]-.07,right[i]-.016,a-.059,a+.002,.034,l,'B')
      const b=west[i+1]
      block('varAshlar',left[i]+.013,left[i+1]+.048,b-.068,b-.017,-.004,l,'B')
    }
    // A pair once noted in the seventh course had been removed before
    // the survey. The top is kept below the modern paving.
    block('varMeleke',-.804,.818,-.208,-.181,-.02,l,'B')
 })
}
function third(){
 // Proposed western line only. The published eastern face of wall 3 has
 // four ragged courses over fill, retained to an elevation of 747.45 m.
 const base=B+1.42,west=.021
 const north=1.084,south=6.634
 const x=z=>2.054+.246*z
 const a=x(north),b=x(south)
 poly('varGravel',[[west,north],[a,north],[b,south],[.479,south]],B-.111,base,'B')
 poly(m,[[west,north],[a-.011,north],[b-.012,south],[.489,south]],base-.019,-.189,'B')
 wallRun(b,south,a,north,w=>{
    cliff(grit,-.03,w+.02,[[B-.09,.17],[B+.157,.201],[base-.29,.081],[base,.03]],.096)
    for(let j=0;j<138;j++)rubble(rand(.04,w),rand(B+.072,base),rand(-.031,.105),rand(.034,.129),pick(['varFace','varAshlar',grit]))
    // The lowest irregular packing gradually gives way to the blocks.
    course(0,w,base,-1.958,3)
    coursed(0,w,[-1.959,-1.447,-.824,-.2],2,1.17)
 })
 wallRun(a,north,.181,north,w=>coursed(0,w,[base,-2.04,-1.561,-1.176,-.732,-.2],2))
}
function ends(){
 const end=744.35-datum
 // The irregular south faces beyond the cut. Leave the visible contacts
 // between fieldstone and outcrop. The extension into the grotto is omitted.
 group(faceX,0,faceZ,PI+angle,()=>{
    block('varGravel',-.14,7.78,end-.178,-.27,-.56,.043,'B')
    cliff('varCalx',-1.644,7.662,[[B-.13,.176],[end,.21],[end+.549,.19],[-2.271,.116],[-1.234,.088],[-.739,.162],[-.25,.057]],.13)
    coursed(-.045,7.669,[-.774,-.355,.068],2,1.2)
 })
 block(m,-.26,.035,B-.146,-.044,0,6.66,'B')
 wallRun(.043,6.316,.033,-.091,w=>coursed(0,w,[B,-3.341,-2.733,-2.091,-1.632,-1.102,-.608,-.139],1))
}
// The trap opens on an iron ladder stair. Its arrangement is inferred
// from photographs, the plan and the remaining headroom in the north
// trench. The player visits the floor separately via a virtual cut.
export function ironFlight(){
 const [x0,x1,z0,z1]=hatch
 const A=.754,C=3.463,Z=.536,h=3.812,N=18
 const slat='varBlack'
 const step=i=>[mix(A,C,i/(N-1)),-.147-h*i/(N-1)]
 for(let i=0;i<N;i++){
   const [x,y]=step(i)
   keepGrid(1,1,()=>box(slat,x,y,Z,.196,.036,.736))
   for(let j=0;j<4;j++)box('varWire',x-.059+j*.043,y+.019,Z,.015,.009,.691)
 }
 for(let f of [-1,1]){
   const z=Z+f*.39
   let a=step(0),b=step(N-1)
   keepGrid(4,1,()=>{
     rod(slat,[...a,z],[...b,z],.056,8,.056,true)
     rod('varWire',[a[0],a[1]+.667,z],[b[0],b[1]+.667,z],.019,8,.021,true)
   })
   for(let i=1;i<N;i+=4){
     let [x,y]=step(i)
     rod(slat,[x,y,z],[x,y+.674,z],.015,7)
   }
 }
 lamp(2.671,-2.262,.657,2.516,.761,[1,.781,.538])
}
export function excavations(){
 withSeed(58413,quarry)
 withSeed(18822,second)
 withSeed(54447,third)
 withSeed(36543,ends)
 tag('furnish',ironFlight)
 // Warm electric illumination under the chapel floor. Conservation
 // fittings in the room are interpretive.
 for(let [x,y,z,c] of [[3.659,-1.338,2.43,1.477],[4.171,-1.917,3.94,.684],[7.876,-1.568,2.552,1.425],[7.196,-2.133,1.294,.879],[2.071,-2.138,.553,.571]]){
    if(x>3.14)box('varTube',x,-.237,z,.099,.063,.296)
    lamp(x,y,z,3.081,c,[1,.858,.678])
 }
}
