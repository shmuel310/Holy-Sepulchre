// Generate a wraparound direction map for the far field of the model.
// Source panoramas are by Papierdrache, CC BY-SA 3.0, August 2011.
// This projection maps the far hills and city onto the viewing sphere.
// It omits close landmarks through which the 3D model would be visible.
import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
import {basename,join} from 'node:path'
const {PI,sin,cos,atan,atan2,floor,ceil,abs,sqrt,min,max,exp}=Math
const tau=2*PI,clamp=(t,a=0,b=1)=>max(a,min(b,t)),lerp=(a,b,t)=>a+(b-a)*t
const smooth=(lo,hi,f)=>{let t=clamp((f-lo)/(hi-lo));return t*t*(3-2*t)}
const bundle=process.argv[2]||'../research'
let photos=JSON.parse(fs.readFileSync('bake/panoramas.json'))
for(let p of photos){
 const full=join(bundle,'hi',basename(p.name)),img=fs.existsSync(full)?full:join(bundle,p.name)
 p.data=run('convert',[img,'-depth','8','rgb:-'],{maxBuffer:22e6})
 p.w=Number(run('identify',['-ping','-format','%w',img]))
 p.h=p.data.length/(p.w*3)
 if(!Number.isInteger(p.h))throw Error('Unexpected picture bands at '+img)
 p.r=p.w/1920
}
const direction=(i,u)=>photos[i].center+(u-960)/photos[i].focal
function at(i,u,y){
 const {data:d,h,r,w}=photos[i]
 const x=clamp((u+.5)*r-.5,0,w-1.01),v=clamp((y+.5)*r-.5,1,h-1.02),a=floor(x),b=floor(v),j=(a+w*b)*3
 const f=x-a,g=v-b
 return [0,1,2].map(k=>lerp(lerp(d[j+k],d[j+k+3],f),lerp(d[j+3*w+k],d[j+3*w+3+k],f),g))
}
function project(i,ang,slope){
 const p=photos[i]
 const x=960+atan2(sin(ang-p.center),cos(ang-p.center))*p.focal
 const y=p.horizon+p.slope*(x-960)-slope*p.focal
 return sample(i,x,y)
}
const blend=(a,b,t)=>[0,1,2].map(i=>lerp(a[i],b[i],t))
function sample(i,x,y){
 let s=at(i,x,y)
 if(i===0){
   // The shrine, the canopy of the market, and the adjacent bell tower
   // already exist in the near field. Use the landscape to their north for
   // a recessed band of distant fabric between their visible neighbours.
   const lo=262-74*clamp((y-99)/63,0,1),hi=667-21*clamp((y-181)/-51)
   const a=smooth(lo-15,lo+12,x)*(1-smooth(hi-13,hi+10,x))*smooth(35,62,y)
   if(a>.001){
     let k=1664-x
     let b=at(0,k,y+6+5*sin(k*.034))
     s=blend(s,b,a)
   }
   let p=smooth(137,218,y)*(1-smooth(924,963,x))
   if(p>0)s=blend(s,at(0,1029+(x-202)*.721,y-19),p)
 }else if(i===1&&y>265){
   let a=smooth(258,314,y)
   s=blend(s,at(1,x*.774+142,y-57),a)
 }else if(i===2&&y>244){
   s=blend(s,at(2,x*.806+292,y*.776),smooth(244,316,y))
 }else if(i===3&&y>195){
   s=blend(s,at(3,1289-x*.493,y-34),smooth(197,246,y))
 }
 return s
}
// The four views are cylindrical to a close approximation. Within pairwise
// overlaps a narrow join through low-relief areas avoids foreground parallax.
function colour(az,u){
  let t=az<-.922?az+tau:az
  // Exclude nearby landmarks already present in the model.
  if(t>4.94)t-=tau
  if(t< -1.28)return project(3,t,u)
  for(const [a,i,j] of [[-1.178,3,0],[.79,0,1],[2.227,1,2],[3.906,2,3]]){
    const w=i===3?.107:.039
    if(t<a-w)return project(i,t,u)
    if(t<a+w)return blend(project(i,t,u),project(j,t,u),smooth(a-w,a+w,t))
  }
  return project(3,t,u)
}
const width=6464,height=568,raw=Buffer.alloc(3*width*height)
for(let y=0,j=0;y<height;y++)for(let x=0;x<width;x++){
 let a=((x+.5)/width-.5)*tau
 let q=.206-.551*(y+.5)/height
 const c=colour(a,q)
 for(let i=0;i<3;i++)raw[j++]=clamp(Math.round(c[i]),0,255)
}
run('convert',['-size',width+'x'+height,'-depth','8','rgb:-','-strip','-quality','87','assets/ridge.webp'],{input:raw})
console.log('Baked panoramic environment from',photos.map(p=>basename(p.name)),width,height)
