// The burial chamber's return arch, year and dedicatory inscription.
// The silhouette follows the same opening as doorway.mjs. Local X
// points towards the rail on the south wall. Reconstruction heights
// estimated from two photographs. See inner/eastFit.py and komnenos.py.
import fs from 'node:fs'
import {sin,cos,mix,clamp,floor,rod,grid,
        unit,keepGrid,quad} from './geom.mjs'
import {passageHeight} from './measures.mjs'
import {bead,section,sheet} from './shrineKit.mjs'
const face=fs.readFileSync(new URL('komnenos.bin',import.meta.url))
const field=new Int16Array(face.buffer,face.byteOffset,face.byteLength/2)
if(field.length!==301*349)throw Error('invalid year tablet')
function depth(x,y){
 const q=clamp((x+.307)*300/.614,0,299.999),r=clamp((2.022-y)*348/.703,0,347.999)
 const a=floor(q),b=floor(r),idx=a+b*301
 return .000025*mix(mix(field[idx],field[idx+1],q-a),mix(field[idx+301],field[idx+302],q-a),r-b)
}
const incised='scriptDark'
const gem=(x,y,z,w,h)=>{
 const p=(a,b)=>[x+w*a,y+h*b,z]
 quad(incised,p(0,-1),p(1,0),p(0,1),p(-1,0),.011)
}
// The foot of the cross is visible in one photograph and the upper
// pair of arms in the other. Stem and joining knots are interpretive.
function stamp(pediment){
 const X=-.007,z=.003,y=pediment+.134
 const curve=(pts,r)=>bead(incised,pts.map(([u,v])=>[X+.001*u,pediment+.001*v,z]),r,18,5,.35)
 curve([[0,44],[0,93],[0,124],[0,155],[0,194]],.003)
 for(let f of [-1,1]){
   curve([[0,0],[22*f,0],[9*f,6],[3*f,16],[0,22]],t=>.0047-.003*t)
   curve([[0,29],[13*f,31],[21*f,38],[27*f,46],[33*f,48],[38*f,45],[30*f,53],[20*f,48],[14*f,39],[0,36]],.0021)
   curve([[0,41],[6*f,55],[14*f,57],[18*f,66],[8*f,64],[3*f,70],[0,76]],.0035)
   gem(X+.006*f,pediment+.043,z,.007,.02)
   gem(X+.017*f,pediment+.054,z,.009,.007)
   for(let [h,w] of [[y,.067],[y+.041,.039]]){
     rod(incised,[X,h,z],[X+w*f,h,z],.0032,7)
     for(let t of [1,-1])gem(X+(w-.009)*f,h+.013*t,z,.00479,.008)
     gem(X+(w+.01)*f,h,z,.0085,.0053)
   }
   for(let t of [-1,1])gem(X+.014*f,y+.016*t,z,.0054,.0081)
 }
 gem(X,pediment+.203,z,.005,.009)
}
export function dedicatory(w){
 const y1=1.906,rise=.087,inner=s=>passageHeight(1-s,1)
 function upper(s){return inner(s)+rise}
 // Small raised roll and deep shadow on the intrados.
 const profile=[[0,-.012],[0,.001],[.005,.009],[.009,.009],[.014,.006],
  [.019,.005],[.021,.006],[.026,.013],[.03,.017],[.037,.019],
  [.043,.017],[.046,.014],[.049,.011],[.057,.011],[.063,.013],
  [.079,.013],[.083,.011],[.084,.008],[.087,.003],[.089,-.005]]
 const p=(s,t)=>{
   const [k,z]=section(profile,t)
   return [(s-.5)*w,inner(s)+k,z]
 }
 const mark=(q,s,t)=>[(q[0]+.307)/.614,(q[1]-1.319)/.703]
 keepGrid(56,17,()=>sheet('bedVein',56,profile.length-1,p,false,
  ([x,y,z])=>[x+.531*y,y-.3*x+z]))
 for(const [k,m,r]of [[0,'shrineGrey',.002],[5,'bedSeam',.0022],[11,'shrineAsh',.0021],[16,'shrinePearl',.0018],[18,'bedSeam',.0014]]){
   bead(m,s=>p(s,k/(profile.length-1)),r,56,5)
 }
 // A finer grid resolves the opposing scrolls round the inscription.
 keepGrid(56,40,()=>grid('komnenos',224,198,(s,t)=>{
   let x=(s-.5)*w,y=mix(upper(s)-.002,y1,t),d=.00137
   let n=unit([depth(x-d,y)-depth(x+d,y),depth(x,y-d)-depth(x,y+d),2*d])
   let q=[x,y,depth(x,y)]
   return [q,n,...mark(q)]
 }))
 for(let f of [-1,1]){
   const s=f>0?1:0
   sheet('shrineGrey',19,2,(u,v)=>{
      let [x,y,z]=p(s,u)
      return [x,y,mix(z,-.015,v)]
   },f>0)
 }
 const line=t=>[(t-.5)*w,y1+.0013*sin(t*17),.0023]
 bead(incised,line,t=>.0021+.00092*cos(t*41),54,8)
 stamp(y1)
 return y1
}
