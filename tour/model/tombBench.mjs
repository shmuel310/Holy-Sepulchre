// White marble cut in two sections. The individual curved mouldings,
// localized wear and rough surfaces are reconstructed features.
import {PI,abs,max,min,sin,cos,mix,clamp,keepGrid,tint,group,box,rod,ellipsoid,plus} from './geom.mjs'
import {sheet,bead,ease,section} from './shrineKit.mjs'
import {bedEdge,benchBack,cornerFace,splitAt,slabDatum,sideLip,imageRail} from './tombSection.mjs'
import {tombPaving} from './tombPaving.mjs'
const iv='shrinePearl',gap='bedLipJoint',rollWidth=.048
const y=slabDatum
// Wear of the two stones is strongest as they meet in front of the altar.
// Segment the moulding at the same joint. Both leaves have their own
// independent arrises, so the seam is visible at a low angle.
function leaf(f){
 const right=f===1
 function at(s,t){
  const z=mix(bedEdge(0)-rollWidth,-.982,t)
  const lim=splitAt(z)+.00184*f
  const u=right?mix(lim,1.044,s):mix(-1.082,lim,s)
  return [u,mix(bedEdge(u)-rollWidth,-.982,t)]
 }
 const roll=(x,z)=>{
    const d=abs(x-splitAt(z))
    let edge=1-ease(0,.024,d)
    let seam=1-ease(.001,.136,d)
    let wear=.00567*edge*edge+.0021*seam
    let vein=.00041*sin(7.1*x+4.4*z+.31*sin(23.1*x+11*z))
    let front=ease(-.054,-.006,z-bedEdge(x)+rollWidth)
    let shallow=.0026*max(0,1-3*(x-.36)**2-2*(z+.252)**2)
    return y-wear+vein-.0029*front-.00172*front**4-shallow-.0011*f
 }
 tint(f<0?1.013:1.024,()=>keepGrid(54,18,()=>{
   const surface=(s,t)=>{
      const k=right?s*s*(2-s):1-(1-s)**2*(1+s)
      const [x,z]=at(k,.606*t+.394*t*t)
      return [x,roll(x,z),z]
   }
   const texture=([x,h,z])=>[clamp((x+.84)/1.68,.002,.998),clamp((.092-z-.005*x)/.84,.002,.998)]
   sheet('bedCover',122,87,surface,false,texture)
 }))
 // Separate rounded cornice. An old dark line runs below the top roll.
 const mould=[
 [-.055,-.134],[-.054,-.017],[-.051,-.012],[-.047,-.009],[-.04,-.005],
 [-.036,-.003],[-.033,-.003],[-.03,-.005],[-.029,-.007],
 [-.027,-.006],[-.025,-.003],[-.023,0],[-.019,.001],[-.015,.0002],
 [-.011,-.002],[-.008,-.006],[-.0055,-.013],[-.0045,-.022],
 [-.006,-.034],[-.009,-.042],[-.01,-.0456],[-.0105,-.0466],[-.005,-.048]]
 const cell=(s,t)=>{
    const [h,k]=section(mould,t),[x,z]=at(s,0)
    const d=ease(.003,.044,abs(x-splitAt(z)))
    const ripple=.00068*sin(x*44.3)+.0014*sin(x*11.53)
    const crack=max(...[-.363,-.157,.089,.324,.716].map(c=>1-ease(0,.017,abs(x-c-.003*sin(16*t)))))
    const w=(ripple-.0048*crack)*(1-ease(.644,.96,t))
    return [x,roll(x,z)+h+.005-.0026*crack*sin(PI*t),z+(k+rollWidth)*(.895+.105*d)+w]
 }
 for(let [m,a,b] of [['bedRoll',0,7],[gap,7,9],['bedRoll',9,20],['shrineSeam',20,22]]){
    const pt=(s,t)=>cell(s,mix(a,b,t)/22)
    keepGrid(60,b-a,()=>sheet(m,148,b-a,pt))
 }
 for(let s of [0,1])keepGrid(22,1,()=>sheet('bedSeam',22,2,(u,v)=>{
   const [x,h,z]=cell(s,u)
   return [x,h,mix(z,-.16,v)]
 },s===0))
 const j=right?0:1
 sheet('bedSeam',43,1,(s,t)=>{
   const [x,z]=at(j,s)
   return [x,roll(x,z)-.048*(1-t),z]
 },right)
}

function joint(){
 const pt=t=>{
   const z=mix(-.972,.071,t)
   return [splitAt(z),y-.012-.005*ease(-.02,.02,z),z]
 }
 bead(gap,pt,.0031,67,7)
}
function body(){
 // Rectangular marble shell. Nothing is implied about the form of
 // the rock beneath the altar.
 const edge=(u,t)=>{
   let h=mix(.109,y-.052,t),x=mix(-1.067,1.035,u)
   return [x,h,bedEdge(x)-.014]
 }
 keepGrid(12,5,()=>sheet('bedFascia',41,12,edge,false,([x,y,z])=>[x+.27,y]))
 box('cipollino',0,(.11+y-.054)*.5,-.535,2.099,y-.164,.991,'B',.104)
 box('ivoryBand',0,y-.099,-.473,2.022,.112,.984,'B',.078)
 for(let s of [0,1]){
   sheet('ivoryBand',14,9,(a,b)=>plus(edge(s,b),[0,0,-a*.31]),s===0)
 }
 const lips=[
   [.114,.014],[.153,.013],[.158,.011],[.161,.009],[.166,.012],[.173,.011],[.177,.006],[.181,.005],[.188,.002],[.194,.002]]
 const baseline=(s,t)=>{
   let [h,k]=section(lips,t),x=mix(-1.083,1.046,s)
   return [x,h,bedEdge(x)-.014+k]
 }
 keepGrid(11,7,()=>sheet('ivoryBand',36,lips.length-1,baseline))
 for(let h of [y-.061,y-.081]){
   const v=t=>{
    const x=mix(-1.061,1.02,t)
    return [x,h,bedEdge(x)-.0144]
   }
   bead(h>y-.08?'shrineSeam':iv,v,.0017,29,5)
 }
}
// Sweep a continuous profile around the curved ends in fig. 2. A short
// straight leg returns into the wall. The inner arris casts a narrow shadow
// on a strip of veined marble seen in the two 2006 Botting photographs.
function rimRun(side){
 const back=!side,top=back?imageRail-.066:sideLip
 const shape=[
    [y-.027,.002],[y+.002,.002],[y+.006,.004],[y+.013,.003],
    [y+.018,0],[y+.02,-.004],[y+.022,-.007],
    [top-.192,-.007],[top-.189,-.0076],[top-.187,-.0096],
    [top-.185,-.0067],[top-.154,-.0056],[top-.122,-.005],
    [top-.12,-.006],[top-.118,-.007],[top-.116,-.0043],
    [top-.081,-.003],[top-.077,-.005],[top-.074,-.007],
    [top-.072,-.002],[top-.067,.005],[top-.061,.013],
    [top-.055,.019],[top-.047,.023],[top-.037,.025],[top-.03,.025],
    [top-.023,.023],[top-.015,.018],[top-.009,.012],[top-.004,.005],
    [top-.001,-.005],[top,-.012],[top-.0012,-.015],[top-.0019,-.017],
    [top,-.02],[top,-.058],[top,-.104],[top,-.153],[top,-.216],[top,-.293]]
 const start=-.848,finish=side<0?.009:-.007,r=.079,idx=+(side>0)
 function walk(t,h,d){
   if(back){
      const x=(t-.5)*1.937
      return [x,h,benchBack(x)+d]
   }
   if(t<=.625){
     const z=mix(start,finish,t/.625)
     return [cornerFace(z)[idx]-d*side,h,z]
   }
   const a=clamp((t-.625)/.25)*PI/2
   const end=.208*clamp((t-.875)/.125)
   return [cornerFace(finish)[idx]+side*(r-(r+d)*cos(a)+end),h,finish+(r+d)*sin(a)]
 }
 // The polished rails are separate stones. Their veining in photographs
 // 46 and 48 differs markedly. Preserve the diagonals at the west end,
 // and the horizontal banding at the east. The hanging cloth obscures
 // the centre. Fold the neighbouring texture underneath its edge.
 const fold=x=>1-abs(((x+4)%2)-1)
 function surface(j,k,uv){
   const [u,v]=uv
   return [((j%2)+.012+.976*u)/2,1-(3*(j>>1)+k+.045+.91*v)/6]
 }
 for(const [material,a,b,k] of [
   ['ivoryBand',0,6],['benchTrim',6,9,2],['benchTrim',9,18,1],
   ['benchTrim',18,32,0],['bedTop',32,39]]){
   const contour=shape.slice(a,b+1)
   function piece(half){
     const h0=contour[0][0],h1=contour.at(-1)[0]
     const w=back?40:96
     const sample=(s,t)=>walk(back?.5*(s+half):s,...section(contour,t))
     const tex=([x,h,z],s,t)=>{
       if(k==null)return [x+.622*z,h-.45*z+.352*x]
       const v=k===0?1-t:1-clamp((h-h0)/(h1-h0))
       if(back){
         let u=half?(x-.292)/.476:(x+.773)/.501
         return surface(1+half,k,[fold(u),v])
       }
       const d=(min(.625,s)-.107)/.498+max(0,s-.625)*.896
       return surface(side<0?0:3,k,[fold(side<0?1-d:d),v])
     }
     keepGrid(back?12:32,b-a,()=>sheet(material,w,b-a,sample,side<0,tex))
   }
   piece(0)
   if(back)piece(1)
 }
 if(!back){
    // Fine vertical join near the mitre, above the slab. The old lateral
    // cracks higher up are in the registered stone texture.
    const joint=v=>walk(.557+.0021*sin(4*v),...section(shape,.084+.359*v))
    bead('bedSeam',joint,.00084,24,5)
    box('bedVein',cornerFace(-.322)[idx]+side*.141,(top+y)*.5-.009,-.469,.216,top-y-.025,.868,'T',.129)
 }else{
    box('bedVein',0,(top+y)*.5-.013,-.856,1.952,top-y-.024,.274,'T',.116)
 }
}
function fasteners(){
 // Small repairs on the projecting roll, present on photos of different dates.
 for(let [x,mode] of [[-.364,1],[-.158,1],[.086,0],[.322,0],[.719,0]]){
   const z=bedEdge(x)
   if(mode===1){
      bead('bedPin',[[x-.001,y-.031,z-.003],[x+.002,y-.026,z+.001],[x+.003,y-.017,z-.002],[x+.001,y-.011,z-.007],[x-.003,y-.009,z-.025]],.0023,11,7)
   }
   ellipsoid('bedPin',x,y-.019,z-.0021,.0046,.0064,.0046,11,7)
 }
}
function shelf(){
 rimRun(0)
 for(let side of [-1,1])rimRun(side)
 fasteners()
}
export function tombBench(){
 tombPaving()
 body()
 for(let f of [-1,1])leaf(f)
 joint()
 shelf()
}
