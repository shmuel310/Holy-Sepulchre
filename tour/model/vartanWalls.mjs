import {PI,sin,cos,mix,min,max,abs,ceil,group,grid,keepGrid,quad,box,block,poly,
 tag,tint,uv,rand,pick,withSeed,lamp,halo,rod,ellipsoid,skin,sphere,panel,cutRecord} from './geom.mjs'
import {datum,faceZ,faceX,terraceZ,angle,northEdge,hatch,shipY} from './vartanFrame.mjs'
import {rock,wallRun,course,coursed,cliff,rubble,sheet,stonefield} from './vartanStone.mjs'
import {markedDrum,rosetteBlock} from './vartanMarks.mjs'
import {medal} from './helenaRail.mjs'
const m='varMortar',mortar='varMortar',stone='varField',rubbleCore='varFace'
const a='varAlloy',b='varBlack',silver='varSilver'
const north=.024
const back=PI+angle
// Position of the second course on the north face of wall 1. Smooth-faced
// stone 0.825 by 0.465 by 0.42. The frame, joints and surrounding blocks
// are independent of the image. The face itself is not an engraving.
function ship(){
 const w=.825,h=.465,d=.42,z=.019,x=.503
 group(x,shipY,0,0,()=>{
    const X=w/2,Y=h/2
    block('shipStone',-X,X,-Y,Y,z-d,z,'F')
    // A shallow downturn at the exposed lip. The central field stays flat.
    const uv=(u,v)=>[u,v]
    const px=.016,py=.029
    const shape=(s,t)=>{
      const x=(s-.5)*w,y=(t-.5)*h
      const edge=max(0,1-min(s,1-s,t,1-t)*22)
      const dz=stonefield(x*1.188,y*1.79,.1,.538)
      return [x,y,z+.00029+.00026*dz-edge*edge*(.002+.0025*dz)]
    }
    tint(1.115,()=>sheet('shipFace',49,27,shape,([x,y],s,t)=>[s,t],false,8,5))
    const w2=X+.018,h2=Y+.016
    for(let k of [-1,1]){
      // Silver-grey extrusion in front of a dark return, narrow raised bead.
      box('varMortar',k*(X+.014),0,z-.012,.037,h+.081,.087)
      box('varMortar',0,k*(Y+.009),z-.012,w+.089,.034,.087)
      box(b,k*(X+.006),0,z+.016,.018,h+.029,.062)
      box(b,0,k*(Y+.004),z+.016,w+.027,.018,.062)
      keepGrid(1,1,()=>{
        for(let [r,f,t,s] of [[.033,.012,.046,'lead'],[.047,.002,.025,a],[.053,-.006,.006,silver],[.058,.018,.008,a]]){
          box(s,k*(X+f),0,z+r,t,h+.052,.009)
          box(s,0,k*(Y+f),z+r,w+.059,t,.009)
        }
      })
      for(let i of [-1,1]){
         const x=k*(X+.007),y=i*(Y-.036)
         rod(b,[x,y,z+.044],[x,y,z+.058],.0041,9,.0043,true)
         box('lead',x,y,z+.059,.006,.001,.002)
      }
    }
    // The guard in the 2018 photograph reflects a pale streak near
    // its upper edge. Do not add a second translucent layer over the text.
 })
}
function first(){
 // Gibson and Taylor fig.6 with the 7.60 m length recorded in the text.
 // Keep the exposed part of the core and the short eastern return. The
 // unexcavated thickness behind the face falls within the adjoining cave.
 group(faceX,0,faceZ,back,()=>{
    block(m,0,7.6,-.265,1.707,-.519,.005,'B',.147)
    block('varFace',-.007,.409,-.16,1.696,-1.743,-.36,'B')
    const P=[.05,.6675,1.1325,1.75]
    block(m,-.023,7.602,-.301,.101,-.388,.015,'B')
    // Breaks and larger stones at the eastern corner follow photographs.
    rock(.001,.682,-.028,.655,.009,.547,'varField',2,true)
    rock(.697,1.288,.018,.637,.061,.944,'varFace',1.536,true)
    rock(1.289,1.763,.026,.651,.013,.716,'varAshlar',1.35,true)
    course(1.763,7.597,.019,P[1],1)
    rock(.013,.093,P[1],P[2],.024,.494,'varMeleke')
    rock(.935,1.521,P[1],P[2],.008,.703,'varCalx',1.4,true)
    course(1.524,7.599,P[1],P[2],3,1.111)
    rock(.061,.496,1.141,1.695,.022,.551,'varSalt',1.76,true)
    rock(.517,1.193,1.149,1.554,.027,.691,'varCalx',1.71,true)
    rock(.528,1.18,1.56,1.718,-.019,.773,'varFace',1.3,true)
    course(1.199,7.599,P[2],1.739,1)
    // Short fragments of column shafts and a 24 cm stone ball were recorded
    // in the make-up. Their precise positions are not established.
    for(let [x,y,r] of [[3.464,.881,.208],[5.672,1.39,.263]]){
      rod('varMeleke',[x,y,-.215],[x,y,.099],r,31,r-.006,true)
      medal('varField',x,y,.095,r-.015,r-.002,.008,28)
      rod('varMortar',[x,y,.095],[x,y,.103],.019,7,.023,true)
    }
    sphere('varAshlar',4.089,.568,-.013,.118,17,9)
    withSeed(5133,rosetteBlock)
    tag('furnish',ship)
    // Mediaeval reinforcement above the core (wall 8 in fig 14 B).
    block(m,-.05,7.937,1.677,3.959,-.648,-.39,'B',.131)
    block('varAshlar',-.062,7.825,1.687,1.741,-.479,.022,'B')
    group(0,0,-.402,0,()=>coursed(-.048,7.904,[1.737,2.12,2.455,2.932,3.227,3.531,3.85],2,1.256))
    for(let j=0;j<96;j++){
       const x=rand(.133,7.474),y=rand(1.683,1.762)
       if(j%3===0||x<1.757)rubble(x,y,rand(-.392,-.027),rand(.022,.066),pick(['varSalt','varMeleke',stone]))
    }
    cliff('varOchre',-.087,7.932,[[3.718,-.487],[3.941,-.366],[4.415,-.183],[5.049,.163],[6.029,.417],[6.827,.59],[7.709,1.06],[8.08,1.216]],.113)
 })
}
// The two upper faces of the Roman basilica foundations. The model
// stops at the limits of the exposed space. The superstructure is lost.
function fourth(){
 const base=744-datum
 const levels=[base,base+.334,-2.83,-2.336,-1.911,-1.364,-.779,-.33,.159,.632,1.149,1.747,2.137,2.838,3.35,3.901,4.433,5.011,5.615,6.106,6.7]
 const slot=[3.211,4.239],top=2.135
 // A rough strip at the foot and 13 lower courses. Six courses above
 // a slight change in width rise to 754.35 on the published datum.
 for(let i=1;i<levels.length;i++){
   let y=levels[i-1],h=levels[i]
   const z=.031+(y>=3.35?-.175:0)+.00944*(2.118-y)
   let breaks=y<top&&h>.16?[[-.341,slot[0]],[slot[1],9.179]]:[[-.341,9.179]]
   for(let [a,b] of breaks){
     block(m,a,b,y-.006,h+.002,-.743,z-.004,'B',.23)
     group(0,0,z,0,()=>course(a,b,y,h,i===1?2:0))
   }
 }
 block(m,-.328,9.19,base-.87,base+.103,-.764,.072,'B')
 block(m,-.293,9.115,6.65,8.442,-.753,-.167,'B')
 block('varFace',slot[0],slot[1],-.151,.186,-.845,-.036,'B')
 block('varMeleke',3.098,4.355,2.135,2.295,-1.017,.126,'B')
 // Broken aperture to the extension on the north. Keep the documented
 // width of the lower foundation inside the reveal.
 for(let [a,b] of [[2.9,slot[0]],[slot[1],4.5]]){
    block(m,a,b,-.121,2.281,-2.808,-.255,'B')
 }
 block('varField',3.091,4.426,.051,.179,-2.831,.094)
 block('varFace',3.093,4.51,2.153,2.359,-2.845,-.856)
 block('varOchre',2.827,4.648,-.103,2.506,-3.31,-3.116,'B')
 for(let f of [-1,1]){
   const x=3.726+f*.559
   group(x,0,-1.41,-f*PI/2,()=>coursed(-1.462,1.418,[.143,.579,1.093,1.654,2.157],3))
 }
 // Reused drums visible as larger, round ends among the ashlar.
 for(let [x,y,r] of [[.631,1.5,.218],[2.743,2.531,.206],[5.383,3.067,.213],[7.446,.894,.217]]){
    const Z=y>3.352?-.076:.122
    rod('varMeleke',[x,y,Z-.223],[x,y,Z],r,27,r-.006,true)
    medal('varField',x,y,Z-.002,r-.014,r-.001,.01,27)
    rod('varMortar',[x,y,Z-.006],[x,y,Z+.005],.026,7,.025,true)
 }
 // Epsilon and three cuts were on the second course above the shoulder.
 // The horizontal offset along the wall is inferred.
 markedDrum(1.721,4.171,-.063,.239)
 lamp(2.418,4.687,.391,.783,.447,[1,.859,.646])
 // A narrow iron guard marks the opening, which is closed to movement.
 for(let i=0;i<9;i++)rod(b,[3.277+i*.114,.174,-.317],[3.277+i*.114,1.21,-.317],.012,7)
 keepGrid(4,1,()=>rod(b,[3.167,1.168,-.318],[4.261,1.168,-.318],.026,9))
 lamp(3.711,1.774,-1.472,1.616,.703,[1,.815,.595])
}
function sixth(){
 // 6.75 m exposed western face, 11 courses from the high eastern ledge.
 const rise=744.95-datum
 wallRun(northEdge(0),-.194,northEdge(6.54),6.546,w=>{
    const levels=[0,.49,1.073,1.632,2.304,2.894,3.458,4.012,4.649,5.201,5.858,6.4].map(q=>q+rise)
    block(m,0,w,rise-.114,rise+6.486,-.619,-.003,'B',.161)
    coursed(0,w,levels,0)
    block(m,0,w,-4.209,rise+.054,-.591,.139,'B')
    block(m,-.122,w+.042,3.626,5.951,-.484,-.061,'B',.259)
 })
 // Consolidated rock beyond the end of wall 1.
 wallRun(8.991,4.948,7.54,5.512,w=>{
   block('varField',-.098,w+.133,-3.836,4.045,-.41,.005,'B',.161)
   coursed(-.066,w+.071,[-2.979,-2.453,-1.883,-1.341,-.776,-.198,.369,.961,1.45,2.012,2.637,3.29,3.92],2,1.291)
 })
}
function west(){
 // Passage to the back of the north apse, as on figs. 3 and 6. The
 // landing is higher than this floor. No free passage through the altar.
 const front=.03,L=-2.054,low=1.176,high=2.026,ceiling=3.253
 for(let k of [-1,1]){
   const a=k===-1?-.144:high,b=k===-1?low:6.977
   block(m,-.659,.043,-.191,7.712,a,b,'B',.234)
   wallRun(.033,b,.033,a,w=>{
     coursed(0,w,[-.35,.173,.683,1.25],2)
     coursed(0,w,[1.25,1.721,2.1,2.657,3.152,3.662,4.266,4.745,5.117,5.71,6.203,6.857,7.56],1,1.164)
   })
   const z=k<0?low:high
   block('varField',L,-.53,.077,ceiling+.34,z+(k>0?-.016:-.206),z+(k>0?.206:.016))
 }
 block('varField',L,.078,ceiling,ceiling+.544,low-.112,high+.089)
 block(m,-.33,-.061,ceiling,7.81,low-.019,high+.01,'B')
 group(0,0,low,0,()=>coursed(L,.031,[1.03,1.637,2.115,2.55,ceiling],1))
 group(0,0,high,PI,()=>coursed(-.03,-L,[1.03,1.662,2.129,2.614,ceiling],1))
 block('varMeleke',L,-1.51,.171,1.136,low-.023,high+.036,'B')
 for(let i=0;i<6;i++){
    let u=.373-i*.322
    block(i%2?'varSlab':'varCream',u-.358,u,-.166,1.141*(i+1)/6,low-.01,high+.059,'B',.265)
    box('varField',u,.16+i*.19,1.6,.056,.059,.871,'B')
 }
 block('varBlack',L-.021,L+.012,.971,3.332,low-.038,high+.015)
 for(let i=0;i<=9;i++)box('varWire',L+.048,2.059,low+.026+.089*i,.036,1.947,.023)
}
function roof(){
 // Section C–C, fig. 9. Pitched cover over the west, a surviving
 // overhang of mizzi hilu in the east. The iron reinforcement is
 // documented in 1972. Its depth and spacing here are conjectural.
 const roof=[[-.293,6.151],[1.918,7.761],[3.931,7.761],[5.993,6.359]]
 for(let j=0;j<3;j++){
   const [a,u]=roof[j],[b,v]=roof[j+1]
   for(let i=0;i<6;i++){
     const z=i*1.132-.118,d=z+1.134
     tint(i%2?.918:1,()=>sheet('varRender',16,7,(s,t)=>{
       const x=mix(a,b,s),y=mix(u,v,s),q=mix(z,d,t)
       return [x,y+.0063*stonefield(x,q,y,.81),q]
     },([x,y,z])=>[x+.318*y,z],false,7,3))
     // Steel I-section following the two pitches and the flat ridge.
     const M='varWire'
     for(let e of [0,.139]){
       quad(M,[a,u-e-.016,z-.066],[b,v-e-.016,z-.066],[b,v-e-.016,z+.066],[a,u-e-.016,z+.066],.44)
       for(let k of [-1,1]){
         const Z=z+k*.066
         quad(M,[a,u-e,Z],[b,v-e,Z],[b,v-e-.016,Z],[a,u-e-.016,Z],.384)
       }
     }
     quad(M,[a,u,z],[b,v,z],[b,v-.15,z],[a,u-.15,z],.287)
   }
   for(let k=0;k<3;k++){
     let t=(k+.5)/3
     let x=mix(a,b,t),y=mix(u,v,t)
     box('varIron',x,y-.028,3.053,.067,.054,6.927)
   }
 }
 // The eastern lip in section C tapers to the upper edge of wall 6.
 const trace=[[5.892,6.972],[6.205,6.711],[6.131,6.386],[5.998,5.997],[6.043,5.691],[6.533,5.106],[6.976,4.617],[7.166,4.57],[7.432,4.224],[8.012,4.081],[8.611,3.893],[9.349,3.658]]
 for(let j=0;j<trace.length-1;j++){
   const [a,y]=trace[j],[b,v]=trace[j+1]
   sheet('varCalx',max(6,ceil(9*abs(a-b))),64,(s,t)=>{
     const x=mix(a,b,s),Y=mix(y,v,s),z=mix(-.402,6.958,t)
     const chip=stonefield(x,z,Y,4.55)
     const run=.177*cos(1.687*z+.549*x)+.067*sin(6.39*z+.174*x)
     const rock=.06*cos(7.92*Y+1.83*z)
     return [x+rock+.167*chip,Y+run+.203*chip,z+.047*chip]
   },([x,y,z])=>[x-y*.65+.053*sin(3.526*z+1.13*y),z+.052*cos(y*3.8-1.4*x)],false,4,12)
 }
 // Close the joint at the shoulder and along the two end walls.
 block('varField',5.884,6.605,6.302,7.172,-.381,6.816,'B')
 block(m,-.412,9.223,8.129,8.356,-.351,6.833,'B')
}
function pavement(){
 const [x0,x1,z0,z1]=hatch
 const edge=x=>terraceZ(x)+.022
 for(let [a,b,d] of [[-.21,x0,-.04],[x0,x1,z1],[x1,9.121,-.051]]){
    poly('varField',[[a,d],[b,d],[b,edge(b)],[a,edge(a)]],-.182,-.058)
    const s=.672,n=ceil((b-a)/s)
    for(let j=0;j<n;j++){
      let u=mix(a,b,j/n)+.00183,v=mix(a,b,(j+1)/n)-.00183,z=d
      for(let i=0;z<edge(v)-.001;i++){
         let Z=z+.603
         let last=Z>edge(v)-.212
         let p=last?edge(u):Z-.002,q=last?edge(v):Z-.002
         let mat=pick(['varSlab','varSlab','varCream','varSlab'])
         let y=rand(-.0009,.0011)
         // Top of the pavers uses an explicit grid for both LODs.
         uv(rand(),rand(),()=>tint(rand(.907,1.042),()=>{
            sheet(mat,6,6,(s,t)=>{
              const x=mix(u,v,s),l=mix(z+.001,mix(p,q,s),1-t)
              const k=min(t,1-t,s,1-s)
              return [x,y-.0031*max(0,1-k*28),l]
            },([x,y,z])=>[x,-z],false,3,3)
            block('varField',u,v,-.074,y-.008,z+.002,q,'B')
         }))
         if(last)break
         z=Z
      }
    }
 }
 block(m,x0,x1,-.181,-.01,-.048,z0,'B')
 block('varGravel',7.45,9.018,-.236,-.017,4.846,5.659,'B')
}
export function chamber(){
 withSeed(628931,first)
 withSeed(8519,fourth)
 withSeed(42665,sixth)
 withSeed(21372,west)
 withSeed(28934,roof)
 withSeed(615576,pavement)
}
