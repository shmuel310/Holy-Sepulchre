// Coordinates in metres. +X points down the long axis towards the sanctuary,
// +Y is up, +Z points to the parvis. Local yaw maps +Z to (sin a,0,cos a).
import fs from 'node:fs'
import {canMeet,openPassage} from './recess.mjs'
import {ShapeUtils,Vector2} from 'three'
export const {PI,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow}=Math
export const tau=2*PI, rad=PI/180, mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>max(a,min(x,b))
let seed=361
export function withSeed(value,fn){let old=seed;seed=value;fn();seed=old}
export function rand(low=0,high=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return mix(low,high,seed/4294967296)}
export const pick=a=>a[floor(rand(0,a.length))]
export const plus=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]]
export const minus=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]]
export const mul=(p,f)=>[p[0]*f,p[1]*f,p[2]*f]
export const interp=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)]
export const crossP=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
export const unit=p=>mul(p,1/(hypot(...p)||1))
export const UP=[0,1,0],front=[0,0,1],right=[1,0,0]
const buffers=new Map()
export const lights=[],glows=[],names=[],textures={},sections=[]
// Store solid sections independent of render topology. An analytic profile
// therefore still closes the wall when omitted back or bottom faces were
// culled for the mobile mesh. Distances and elevations in world metres.
// record = [family,level,type,x,base,z,top,cos,sin,...parameters]
// Where a radial skin surrounds a hole, store the annular (or separate
// profile) section instead of adding a second, solid core for each tube.
let automaticCuts=true
export function skin(fn){
 const before=automaticCuts
 automaticCuts=false
 try{return fn()}finally{automaticCuts=before}
}
export function cutRecord(type,x,y,z,h,...params){
 if(!automaticCuts||part==='context'||h<.009)return
 const [u,v,w]=map(x,y,z)
 let family=area==='coptic'||part==='apron'?3:area==='chamber'||area==='edicule'?2:area==='helena'||area==='vartan'||area==='east'?1:0
 sections.push([family,area==='cloister'?1:part==='portable'?2:canMeet(area)&&(u>19&&u<75&&w>4&&w<48||u>-11&&u<24&&w>18&&w<53||type===5)?3:0,type,u,v,w,v+h,cosA,sinA,...params].map(f=>typeof f==='number'?Math.round(f*1e5)/1e5:f))
}
export function cutRing(x,y,z,h,r0,r1,n=36,start=0,sweep=tau){
 cutRecord(3,x,y,z,h,r0,r1,n,start,sweep)
}
// Sections of domes follow distinct inner and outer ellipsoids.
export function cutDome(x,y,z,outer,height,inner,dy,insideH,n,start=0,sweep=tau){
 cutRecord(4,x,y,z,height,outer,inner,dy,insideH,n,start,sweep)
}
let cosA=1,sinA=0,X=0,Y=0,Z=0, area='south',part='shell',shade=[1,1,1],uvShift=[0,0],res=0.82
export function tint(t,fn){let k=shade;shade=typeof t=='number'?k.map(x=>x*t):k.map((x,i)=>x*t[i]);fn();shade=k}
export function zone(a,fn){let p=area;area=a;fn();area=p}
export function tag(a,fn){let p=part;part=a;fn();part=p}
export function uv(x,y,fn){let p=uvShift;uvShift=[x,y];fn();uvShift=p}
export function grain(f,fn){let p=res;res=f;fn();res=p}
export function map(x,y,z){return [X+cosA*x+sinA*z,Y+y,Z-sinA*x+cosA*z]}
export function group(x,y,z,a,fn){const o=[cosA,sinA,X,Y,Z];[X,Y,Z]=map(x,y,z);let c=cosA*cos(a)-sinA*sin(a);sinA=sinA*cos(a)+cosA*sin(a);cosA=c;fn();[cosA,sinA,X,Y,Z]=o}
export function ring(x,y,z,r,n,fn,start=0,angle=tau){for(let i=0;i<n;i++){let a=start+angle*i/n;group(x+sin(a)*r,y,z+cos(a)*r,a,()=>fn(i,a))}}
export function link(x0,z0,x1,z1,fn,y=0){let w=hypot(x1-x0,z1-z0);group((x0+x1)*.5,y,(z0+z1)*.5,atan2(z0-z1,x1-x0),()=>fn(w))}
export function lamp(x,y,z,intensity,radius=0.25,c=[1,.55,.21],size=0){
 lights.push([...map(x,y,z),...mul(c,intensity),radius])
 if(size)halo(x,y,z,size,c)
}
export function halo(x,y,z,size,c=[1,.55,.19],power=.4){glows.push([area,...map(x,y,z),size,...c,power])}
export function mat(name,hex,texture='plain',size=1,params={}){
 if(Object.hasOwn(textures,name))throw Error('duplicate material '+name)
 let rgb=[hex>>16,(hex>>8)&255,hex&255].map(k=>k/255)
 textures[name]={rgb,texture,size,...params}
}
// A replacement in the procedurally generated quarter can omit the
// original meshes while preserving random choices in adjacent streets.
let omitted=false
export function omitContext(fn){
 const old=omitted;omitted=true
 try{fn()}finally{omitted=old}
}
function buffer(m){
 if(omitted&&part==='context')return {p:[],i:[],coarse:[],ranges:[],m,area,part,material:textures[m],sz:textures[m].size}
 const key=area+'~'+part+'~'+m
 let b=buffers.get(key)
 if(b)return b
 let material=textures[m]
 if(!material)throw Error('Material '+m)
 b={p:[],i:[],coarse:[],ranges:[],m,area,part,material,sz:material.size}
 buffers.set(key,b)
 return b
}
function vertex(b,x,y,z,nx,ny,nz,u,v){
 const k=b.p.length/12
 const t=b.material
 b.p.push(X+cosA*x+sinA*z,Y+y,Z-sinA*x+cosA*z,nx*cosA+nz*sinA,ny,nz*cosA-nx*sinA,
   u/b.sz+uvShift[0],v/b.sz+uvShift[1],shade[0]*t.rgb[0],shade[1]*t.rgb[1],shade[2]*t.rgb[2],t.bake??0)
 return k
}
function vert(b,p,n,u,v){return vertex(b,p[0],p[1],p[2],n[0],n[1],n[2],u,v)}
export function tri(m,a,b,c,u,v,w){
 const buf=buffer(m),N=unit(crossP(minus(b,a),minus(c,a)))
 const coord=p=>abs(N[1])>.7?[p[0],-p[2]]:abs(N[2])>.7?[p[0],p[1]]:[p[2],p[1]]
 buf.ranges.push(buf.i.length/3,buf.coarse.length/3)
 let k=vert(buf,a,N,...(u||coord(a)));vert(buf,b,N,...(v||coord(b)));vert(buf,c,N,...(w||coord(c)));buf.i.push(k,k+1,k+2)
 if(hypot(...crossP(minus(b,a),minus(c,a)))>.027)buf.coarse.push(k,k+1,k+2)
}
// Parametric grid. A callback supplies position, normal, and texture coordinates.
// Some close-up patches share a rim with a neighbour. Their simplified
// versions need to keep those vertices, even on very small objects.
// Arguments are minimum subdivisions, limited by the original grid.
let motion=null
export function keepGrid(u,v,fn){
 const previous=motion;motion=[u,v]
 try{fn()}finally{motion=previous}
}
export function grid(m,cols,rows,cb,flip=false,flat=false){
 const b=buffer(m)
 let i=b.p.length/12
 b.ranges.push(b.i.length/3,b.coarse.length/3)
 for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
   let pt=cb(k/cols,j/rows,k,j)
   vert(b,pt[0],pt[1],pt[2],pt[3])
   if(k<cols&&j<rows){
    let p=i+j*(cols+1)+k,q=p+cols+1
    if(flip)b.i.push(p,q,p+1,p+1,q,q+1)
    else b.i.push(p,p+1,q,p+1,q+1,q)
   }
 }
 // A second index stream samples the same surface with fewer intervals.
 // Keep the edges and normals in common with the full-resolution skin.
 const P=b.p
 function span(a,b,c=1){let l=0;for(let k=0;k<b;k++){
  let t=(a+k*c)*12,h=t+c*12
  l+=Math.sqrt((P[t]-P[h])**2+(P[t+1]-P[h+1])**2+(P[t+2]-P[h+2])**2)
 }return l}
 let w=max(span(i,cols),span(i+rows*(cols+1),cols)),h=max(span(i,rows,cols+1),span(i+cols,rows,cols+1))
 if(cols*rows>18&&!flat){w=max(w,span(i+floor(rows*.5)*(cols+1),cols));h=max(h,span(i+floor(cols*.5),rows,cols+1))}
 let small=area=='chamber'||area=='stone'||area=='edicule'
 let keep=b.material.art||b.material.glow||['glass','night','iron','gold','brass','bronze'].includes(m)
 let factor=(small?.34:1)*(keep?.45:1)
 if(!motion&&(w*h<.042*factor||min(w,h)<.039*factor))return
 let u=flat?min(cols,ceil(w/3.1)):min(cols,max(ceil(w/1.37),ceil(cols/4)))
 let v=flat?min(rows,ceil(h/3.1)):min(rows,max(ceil(h/1.49),ceil(rows/4)))
 // A coarse mortar plane crosses hundreds of joints. Give its shadow
 // samples enough resolution to keep it behind the projecting masonry.
 if(m==='varMortar'&&flat){u=min(cols,ceil(w/.244));v=min(rows,ceil(h/.244))}
 if(m==='roll'&&cols===4)u=2
 if(m==='pewter'||m==='leadSheet')v=max(v,ceil(rows/2))
 if(!flat&&cols>=5)u=max(u,4)
 if(!flat&&rows>=5)v=max(v,3)
 if(motion){u=min(cols,max(motion[0],u));v=min(rows,max(motion[1],v))}
 if(u==cols&&v==rows){
  for(let k=b.i.length-u*v*6;k<b.i.length;k++)b.coarse.push(b.i[k])
 }else for(let r=0;r<v;r++)for(let c=0;c<u;c++){
   const a=Math.round(c*cols/u),d=Math.round((c+1)*cols/u)
   let p=i+Math.round(r*rows/v)*(cols+1),q=i+Math.round((r+1)*rows/v)*(cols+1)
   if(flip)b.coarse.push(p+a,q+a,p+d,p+d,q+a,q+d)
   else b.coarse.push(p+a,p+d,q+a,p+d,q+d,q+a)
 }
}
// One connected patch with shared positions and normals. Retain an
// independently triangulated subset for movement and plan overviews.
// Put the first vertex at the first index so UV charts stay contiguous.
export function indexedSurface(m,vertices,faces,mobile){
 const b=buffer(m),off=b.p.length/12
 if(faces[0]!==0||faces.length%3||mobile.length%3)throw Error('surface topology in '+m)
 b.ranges.push(b.i.length/3,b.coarse.length/3)
 for(let [p,n,u,v] of vertices)vert(b,p,n,u,v)
 for(let i of faces)b.i.push(off+i)
 for(let i of mobile)b.coarse.push(off+i)
}
export function quad(m,a,b,c,d,step=res,tex=null){
 const u=minus(b,a),v=minus(d,a),n=unit(crossP(u,v))
 const w=max(hypot(...u),hypot(...minus(c,d))),h=max(hypot(...v),hypot(...minus(b,c)))
 if(w<1e-6||h<1e-6)return
 const nu=max(1,ceil(w/step)),nv=max(1,ceil(h/step))
 const offset=a[0]*n[2]-a[2]*n[0],horizontal=abs(n[1])>.86
 grid(m,nu,nv,(s,t)=>{
  const p=interp(interp(a,b,s),interp(d,c,s),t)
  return [p,n,tex?mix(tex[0],tex[2],s):horizontal?p[0]:p[0]*n[2]-p[2]*n[0],tex?mix(tex[1],tex[3],t):horizontal?-p[2]:p[1]]
 },false,true)
}
export function panel(m,x,y,z,w,h,step=res,rect=[0,0,1,1]){
 quad(m,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],step,rect)
}
// A capital letter suppresses the corresponding face. B bottom T top L left R right F front K back.
export function box(m,x,y,z,w,h,d,omit='',step=res){
 if(w<=1e-6||h<=1e-6||d<=1e-6)return
 if(w>=.023&&d>=.023&&w*d>.0036&&h>=.027)cutRecord(0,x,y-h/2,z,h,w/2,d/2)
 const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2
 if(!omit.includes('F'))quad(m,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],step)
 if(!omit.includes('K'))quad(m,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],step)
 if(!omit.includes('T'))quad(m,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],step)
 if(!omit.includes('B'))quad(m,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],step)
 if(!omit.includes('R'))quad(m,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],step)
 if(!omit.includes('L'))quad(m,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],step)
}
export function block(m,x1,x2,y1,y2,z1,z2,omit='',step=res){box(m,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,x2-x1,y2-y1,z2-z1,omit,step)}
export function plane(m,x,y,z,w,d,step=res){quad(m,[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],step)}
export function disk(m,x,y,z,r,n=32,up=true,inner=0,start=0,sweep=tau,step=res){
 const dr=r-inner;if(dr<=0)return
 grid(m,n,max(1,ceil(dr/step)),(s,t)=>{
   const a=start+s*sweep,R=mix(r,inner,t),u=sin(a)*R,v=cos(a)*R
   return [[x+u,y,z+v],[0,up?1:-1,0],u,-v]
 },!up)
}
export function tube(m,x,y,z,rb,rt,h,n=24,ends='',start=0,sweep=tau,inside=false,step=res){
 const dl=hypot(rb-rt,h)
 if(dl<=1e-7)return
 if(!inside&&abs(sweep-tau)<1e-5&&h>.011&&max(rb,rt)>.044&&max(rb,rt)<1.54)cutRecord(1,x,y,z,h,rb,rt,n,start)
 const divs=max(1,ceil(dl/step)),l=sweep*(rt+rb)/2, ny=(rb-rt)/dl*(inside?-1:1),nr=h/dl*(inside?-1:1)
 grid(m,n,divs,(s,t)=>{
  const a=start+s*sweep,R=mix(rb,rt,t),u=sin(a),v=cos(a)
  return [[x+R*u,y+h*t,z+R*v],[u*nr,ny,v*nr],s*l,y+t*dl]
 },inside)
 if(ends.includes('T')&&rt>0)disk(m,x,y+h,z,rt,n,true,0,start,sweep,step)
 if(ends.includes('B')&&rb>0)disk(m,x,y,z,rb,n,false,0,start,sweep,step)
}
export function cyl(m,x,y,z,r,h,n=20,ends='BT'){tube(m,x,y,z,r,r,h,n,ends)}
export function profile(m,x,y,z,points,n=24,start=0,sweep=tau,inside=false){
 for(let i=0;i<points.length-1;i++){
  let [h,r,material=m]=points[i],p=points[i+1]
  tube(material,x,y+h,z,r,p[1],p[0]-h,n,'',start,sweep,inside)
 }
}
export function ellipsoid(m,x,y,z,rx,ry,rz,n=12,k=8,start=-PI/2,arc=PI){
 grid(m,n,k,(s,t)=>{let a=s*tau,b=start+arc*t,l=sin(a)*cos(b),v=sin(b),p=cos(a)*cos(b)
 return [[x+l*rx,y+v*ry,z+p*rz],unit([l/rx,v/ry,p/rz]),s*tau*rx,t*arc*ry]})
}
export function sphere(m,x,y,z,r,n=10,k=6){ellipsoid(m,x,y,z,r,r,r,n,k)}
export function rod(m,a,b,r,n=6,r2=r,closed=false){
 let h=hypot(...minus(b,a));if(h<.00001)return
 let v=unit(minus(b,a)),X=unit(crossP(v,abs(v[1])>.9?front:UP)),Z=crossP(X,v)
 grid(m,n,max(1,ceil(h/res)),(s,t)=>{
  let dir=plus(mul(X,sin(s*tau)),mul(Z,cos(s*tau)))
  return [plus(interp(a,b,t),mul(dir,mix(r,r2,t))),dir,s*r*tau,h*t]
 })
 if(closed){
 for(let i=0;i<n;i++){
  let v0=plus(mul(X,sin(i*tau/n)),mul(Z,cos(i*tau/n))),v1=plus(mul(X,sin((i+1)*tau/n)),mul(Z,cos((i+1)*tau/n)))
  tri(m,b,plus(b,mul(v0,r2)),plus(b,mul(v1,r2)))
  tri(m,a,plus(a,mul(v1,r)),plus(a,mul(v0,r)))
 }}
}
export function coil(m,pts,r,n=5){for(let i=1;i<pts.length;i++)rod(m,pts[i-1],pts[i],r,n)}
export function poly(m,pts,y1,y2,omit=''){
 let loop=pts.map(p=>new Vector2(...p)),faces=ShapeUtils.triangulateShape(loop,[]),c=ShapeUtils.isClockWise(loop)
 if(!omit.includes('S')&&area!=='chamber'&&area!=='edicule')cutRecord(5,0,y1,0,y2-y1,pts.length,...pts.flat(),...faces.flat())
 const p=(i,y)=>[pts[i][0],y,pts[i][1]]
 function subdiv(a,b,c){
  const ab=hypot(...minus(a,b)),bc=hypot(...minus(b,c)),ac=hypot(...minus(a,c))
  if(max(ab,bc,ac)>res*1.85){
    if(ab>=bc&&ab>=ac){let d=interp(a,b,.5);subdiv(a,d,c);subdiv(d,b,c)}
    else if(bc>=ac){let d=interp(b,c,.5);subdiv(b,d,a);subdiv(d,c,a)}
    else{let d=interp(a,c,.5);subdiv(a,b,d);subdiv(d,b,c)}
  }else tri(m,a,b,c)
 }
 for(let [i,j,k] of faces){
  if(!omit.includes('T'))subdiv(p(i,y2),p(k,y2),p(j,y2))
  if(!omit.includes('B'))subdiv(p(i,y1),p(j,y1),p(k,y1))
 }
 if(!omit.includes('S'))for(let i=0;i<pts.length;i++){
  let j=(i+1)%pts.length,u=c?i:j,v=c?j:i;quad(m,p(u,y1),p(v,y1),p(v,y2),p(u,y2))
 }
}
export function writeRaw(prefix,writer=fs){
 let fields=[]
 let groups=[],v=0,i=0,li=0,total=0,tags=writer.openSync(prefix+'.ids','w'),lod=writer.openSync(prefix+'.lod','w'),fd=writer.openSync(prefix+'.vert','w'),id=writer.openSync(prefix+'.tri','w')
 for(let b of buffers.values()){
  if(!b.p.length||!openPassage(b))continue
  if(!b.p.every(Number.isFinite))throw Error('bad vertex '+[b.area,b.m,b.part])
  const vc=b.p.length/12
  if(b.material.art)fields.push([v,v+vc,b.material.texture].join(' '))
  groups.push({area:b.area,part:b.part,m:b.m,v,i,vc,ic:b.i.length,li,lc:b.coarse.length,ri:total,rc:b.ranges.length/2})
  total+=b.ranges.length/2
  writer.writeSync(tags,Buffer.from(Uint32Array.from(b.ranges,(a,n)=>a+(n%2?li:i)/3).buffer))
  writer.writeSync(lod,Buffer.from(Uint32Array.from(b.coarse).buffer));li+=b.coarse.length
  writer.writeSync(fd,Buffer.from(Float32Array.from(b.p).buffer))
  writer.writeSync(id,Buffer.from(Uint32Array.from(b.i,n=>n+v).buffer))
  v+=vc;i+=b.i.length;b.p=null;b.i=null
 }
 writer.closeSync(fd);writer.closeSync(id);writer.closeSync(lod);writer.closeSync(tags)
 writer.writeFileSync(prefix+'.json',JSON.stringify({textures,groups,glows,sections}))
 writer.writeFileSync(prefix+'.paints',fields.join('\n')+'\n')
 writer.writeFileSync(prefix+'.light',Buffer.from(Float32Array.from(lights.flat()).buffer))
 console.log(groups.length,'batches,',v,'verts,',i/3,'triangles,',li/3,'coarse,',lights.length,'lights')
}
