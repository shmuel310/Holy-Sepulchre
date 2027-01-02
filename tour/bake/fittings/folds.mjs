// Rectified patches behind the icons. Pixel coordinates are in the
// 2105 by 955 half-scale reference crop. The two edges, the fall of
// the scroll at either end and the central ties are read from fac43.
// Nothing is painted or transcribed across a hidden letter.
const fields=[
 // x, top, base at the two ends, crown of the upper/lower edges
 [ 278,250,300, 349,247,276, 3,-1],
 [ 339,218,275, 412,209,251, 1,-1],
 [ 472,145,216, 566,144,182, 3, 2],
 [ 551,117,184, 638,111,159, 7, 1],
 [ 620, 91,158, 708, 85,140, 7, 2],
 [ 790, 50,115, 892, 52,108, 5, 4],
 [1050, 54,108,1153, 59,126, 5,-2],
 [1239, 93,140,1331, 89,155, 5, 3],
 [1320,111,158,1401,114,176, 7, 1],
 [1396,143,179,1477,147,211, 4, 0],
 [1467,170,212,1548,177,227, 5, 3],
 [1535,204,239,1619,213,267, 5, 4],
 [1611,244,265,1681,253,291, 1, 3],
 [1671,276,295,1711,282,309, 2, 0]
]
const {cos,sin,PI}=Math
const mix=(a,b,x)=>a*(1-x)+b*x
export function banner(helpers,simple){
 const {casting,sequence,cropPlane}=helpers
 const {part,grid,tube,turn,finish}=casting()
 const n=simple?12:22,k=simple?5:10
 for(const [i,r] of fields.entries()){
   const [a,b,c,d,e,f,g,h]=r,left=i<6
   part(80+i,'Inscription band '+(i+1))
   function screen(u,v){
     const curve=4*u*(1-u)
     // Both rolled ends are oblique in the photograph.
     const shear=(i===5||i===6?1.9:i===3?-15:11.6)*(left?1:-1)
     const x=mix(a,d,u)+shear*(1-v)
     const top=mix(b,e,u)+g*curve
     const foot=mix(c,f,u)+h*curve
     return [x/2105,mix(foot,top,v)/955]
   }
   function P(u,v,offset=0){
     const uv=screen(u,v),x=uv[0]*2105
     const t=(x-978)/750
     const fall=left?.018:.004
     // At the south end the first taper stands almost against the
     // raised backing. The two short folds pass behind its holder.
     const depth=i===0?.091:i===1?.099:.121+(i===5?.0035:0)-fall*t*t
     const z=depth+(i<2?.0021:.006)*cos(2*PI*u)+.001*sin(2*PI*v)+offset
     return cropPlane(uv,z)
   }
   grid('art',n,k,(u,v)=>P(u,v),null,true)
   grid('shade',n,3,(u,v)=>P(u,v,-.004),null,false,true)
   for(const v of [0,1]){
     grid('silver',n,1,(u,w)=>P(u,v,-.004+.004*w),null,false,v===1)
     tube('silver',sequence(n,u=>P(u,v,-.0014)),.00186,simple?5:8)
   }
   for(const u of [0,1]){
     grid('back',2,k,(w,v)=>P(u,v,-.004+.004*w),null,false,u===1)
     if(left?u===0:u===1){
       tube('silver',sequence(k,v=>P(u,v,-.0018)),.0036,simple?7:11)
     }
   }
 }
 part(94,'Book and clasp')
 // Mount below the repousse slab. The uneven bottom follows the
 // visible line immediately over the central painting.
 const slab=(u,v,d=0)=>cropPlane([
    mix(886,1054,u)/2105,mix(107-5*sin(PI*u),45+1.6*u,v)/955],
    .127+.004*cos(2*PI*u)+.0014*cos(9*PI*u)+d)
 grid('art',n*2,k,(u,v)=>slab(u,v),null,true)
 grid('shade',n,2,(u,v)=>slab(u,v,-.012),null,false,true)
 for(const v of [0,1]){
   grid('silver',n,2,(u,t)=>slab(u,v,-t*.012),null,false,!v)
   tube('white',sequence(n,u=>slab(u,v,-.0018)),.0025,simple?5:8)
 }
 for(const u of [0,1]){
   grid('silver',2,k,(t,v)=>slab(u,v,-t*.012),null,false,!u)
   tube('silver',sequence(k,v=>slab(u,v,-.002)),.0035,7)
 }
 for(let i=-3;i<=3;i++){
   const path=sequence(k,v=>slab(.52+i*.035+(v-.5)*i*.008,v,.0009))
   tube(i%2?'recess':'silver',path,.0023,simple?5:9)
 }
 return finish()
}
export function attachPanels(a,b){
 const positions=new Float32Array(a.positions.length+b.positions.length)
 positions.set(a.positions);positions.set(b.positions,a.positions.length)
 const indices=new Uint32Array(a.indices.length+b.indices.length)
 indices.set(a.indices);indices.set(b.indices.map(i=>i+a.vertices),a.indices.length)
 const groups=a.groups.concat(b.groups.map(g=>({...g,start:g.start+a.indices.length})))
 return {positions,indices,groups,vertices:a.vertices+b.vertices,faces:a.faces+b.faces}
}
