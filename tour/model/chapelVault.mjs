import {skin,cutRing,PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {keepGrid} from './geom.mjs'
import {sheet,bead,cat} from './shrineKit.mjs'
import {vent,ventRadius,chapelRim,chapelSpring,chapelTop,rimAt,ventSection,ventExit,terraceY,boundary,lantern} from './measures.mjs'
// Small ventilated inner cupola above the central stone. The ribs show
// behind the lamps in the 2009 and 2010 photographs. The profile
// follows the published section. See also inner/roofFit.py.
const R=28,[x,z]=vent
function crown(a,t,d=0){
 const p=t*PI/2
 let [u,v]=rimAt(a,cos(p)),dx=u-x,dz=v-z,L=hypot(dx,dz)
 const c=d*cos(p)/L
 return [u-dx*c,mix(chapelSpring,chapelTop,sin(p))-d*sin(p),v-dz*c]
}
export function chapelVault(){
 const base='shrineAsh',seam='shrineSeam'
 const ribCount=R
 for(let j=0;j<ribCount;j++){
   const theta=tau*j/ribCount
   const point=(s,t)=>crown(theta+tau*s/ribCount,t,.0033*sin(t*PI)*sin(PI*s))
   const mapping=([a,b,c])=>[a+.637*b,c+.388*b]
   tint(.787+.054*sin(j*33),()=>keepGrid(3,8,()=>sheet(base,7,22,point,false,mapping)))
   bead(seam,s=>crown(theta,s,.003),s=>.014-.009*s,23,7,.688,[0,1,0])
   if(!(j%2))for(let f of [1,-1])bead(base,t=>crown(theta+f*.014,t,.003),s=>.009-.005*s,21,6,.751,[0,1,0])
 }
 // Taller rebates above the line of columns, a short inner throat
 // and a lip at the junction with the cornice.
 const drums=[
   [chapelRim-.004,1.18,'shrineIvory'],[chapelRim,.929,base],[chapelRim+.021,.924,base],
   [chapelRim+.032,.93,seam],[chapelRim+.042,.939,'shrineIvory'],
   [chapelRim+.056,.947,base],[chapelRim+.069,.947,base],
   [chapelRim+.077,.956,'shrineIvory'],[chapelRim+.096,.982,base],[chapelSpring,1,base]]
 for(let j=0;j+1<drums.length;j++){
   let [h,r,m]=drums[j],[u,l]=drums[j+1]
   keepGrid(108,1,()=>sheet(m,196,1,(s,t)=>{
    let p=crown(s*tau,0),k=mix(r,l,t)
    return [x+(p[0]-x)*k,mix(h,u,t),z+(p[2]-z)*k]
   }))
 }
 group(x,chapelTop,z,0,()=>{
   // Four concentric beads at the head of the dome. The bottom edge
   // overlaps the last 30 cm of each rib, as in the upward photograph.
   profile('shrineAsh',0,0,0,[[-.135,.583],[-.136,.568],[-.122,.55],[-.097,.532],
     [-.085,.523],[-.081,.509],[-.08,.489],[-.104,.473],[-.1,.464],
     [-.065,.441],[-.043,.42],[-.043,.358],[-.039,.342],[-.022,.323],
     [-.027,.278],[-.036,.271],[-.034,.239],[.003,.231]],84,0,tau,true)
   for(const [r,h] of [[.492,-.089],[.426,-.051],[.325,-.032],[.252,-.042]]){
     bead(seam,s=>[r*sin(tau*s),h,r*cos(tau*s)],.009,64,6)
   }
 })
 keepGrid(36,4,()=>sheet('shrineGrey',64,8,(s,t)=>{
   const [u,v,r]=ventSection(t),a=tau*s
   return [u+r*cos(a),mix(chapelTop,terraceY,t),v+r*sin(a)]
 }))
 // Secondary dark recess above the trumpet players. Photographs do
 // not establish a continuous second passage to the exterior.
 const mark=(s,t,d)=>{
    let a=tau*s
    return crown(PI-.037+.124*cos(a)*t,.297+.114*sin(a)*t,d)
 }
 sheet('charcoal',38,4,(s,t)=>mark(s,1-.999*t,.008))
 for(let r of [.983,1.08])bead('shrineSeam',s=>mark(s,r,.011),.009,37,7)
 lamp(x,5.176,z,.415,.427,[1,.884,.797])
}
export function ventRoof(){
 // Cut the actual deck along its plan, interpolating to the inner
 // wall of the duct. Avoid any spanning lid when moving or slicing.
 const [X,Z]=ventExit
 const r=.242
 for(let east of [true,false]){
  // Split at a common arris so each half can be radial about its own eye.
  const [X,Z]=east?ventExit:lantern
  const p=[-.16,boundary[3][1]],q=[-.16,boundary[8][1]]
  const loop=east?[p,...boundary.slice(4,8),q]:[...boundary.slice(0,3),p,q,...boundary.slice(9)]
  for(let j=0;j<loop.length;j++){
   const [a,b]=loop[j],[c,d]=loop[(j+1)%loop.length]
   const alpha=atan2(b-Z,a-X),beta=atan2(d-Z,c-X)
   let start=alpha,end=beta>alpha?beta:beta+tau
   const K=max(5,ceil((end-start)*24))
   const point=(s,t,bottom=false)=>{
     const h=a+(c-a)*s-X,k=b+(d-b)*s-Z
     const D=hypot(h,k)
     const [u,v,radius]=east?(bottom?ventSection(.143):[X,Z,r]):[X,Z,bottom?1.25:.528]
     const y=bottom?mix(chapelTop,terraceY,.143):terraceY
     return [mix(u+radius*h/D,X+h,t),y,mix(v+radius*k/D,Z+k,t)]
   }
   keepGrid(6,1,()=>sheet('shrineDeck',K,12,(s,t)=>point(s,t),false,([x,_,z])=>[x,-z]))
   sheet('wash',K,4,(s,t)=>point(s,t,true),true)
   if(a!==-.16||c!==-.16)quad('column',point(0,1,true),point(0,1),point(1,1),point(1,1,true))
  }
 }
 const slab='shrineDeck',copper='shrineVents'
 group(X,terraceY,Z,0,()=>{
   // Opening, raised lip and steel sleeve visible through the later
   // rectangular enclosure. Housing shape after Zeller, October 2018.
   tube('rail',0,-.02,0,r,r,.051,60,'',0,tau,true)
   disk('rail',0,.031,0,r+.046,60,true,r)
   skin(()=>tube('rail',0,0,0,r+.046,r+.046,.031,60))
   cutRing(0,0,0,.031,r,r+.046,60)
   for(let f of [-1,1]){
    box(copper,f*.276,.211,0,.018,.426,.558)
    box(copper,0,.207,f*.276,.558,.417,.018)
    box('rail',f*.281,.433,0,.03,.038,.599)
    box('rail',0,.433,f*.281,.554,.038,.03)
   }
   group(-.242,0,.144,0,()=>{
     box(copper,-.481,.384,0,.621,.792,1.051)
     box(copper,-.561,.907,-.296,.523,.312,.623)
     box('rail',-.554,1.072,-.301,.55,.024,.651)
     box('rail',-.478,.788,0,.64,.018,1.08)
     for(let f of [1,-1]){
       box(copper,.314,.298,f*.516,.964,.609,.029)
       box('rail',.31,.604,f*.519,1.001,.025,.032)
       box('rail',.813,.599,f*.479,.028,.032,.108)
     }
     box(copper,.803,.301,0,.029,.601,1.044)
     box('rail',.803,.611,0,.042,.022,1.025)
     box('rail',-.164,.598,0,.018,.034,1.035)
     box(copper,.31,.127,.533,.613,.249,.009)
     box('forged',.257,.232,.537,.561,.246,.016)
     for(let j=-3;j<=3;j++)box('rail',.257,.249+j*.043,.552,.555,.013,.032)
     for(let f of [-1,1])box(copper,.257+.133*f,.248,.562,.02,.268,.016)
     box(copper,1.207,.021,0,.829,.058,.948)
     box(slab,1.207,.058,0,.832,.017,.962)
   })
   lamp(.036,.435,.038,.35,.233,[.941,.968,1])
 })
}
