// Geometry for the optional east elevation detail. Coordinates are
// metres north, up and east, with the same origin as the image fits.
// Strokes have a circular section. Ellipse dimensions are semi-axes.
import guides from '../../bake/elevation/metalwork.json' with {type:'json'}
import spec from './site.json' with {type:'json'}
import analysis from '../../bake/elevation/frames.json' with {type:'json'}
export {guides,analysis}
export const {PI,hypot,sin,cos,abs,sqrt,atan2,pow,min,max,round,floor,ceil}=Math
export const tau=2*PI
export const plus=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
export const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t]
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=a=>mul(a,1/(sqrt(dot(a,a))||1))
export const at=(p,x,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z]
export const mix=(a,b,t)=>a+(b-a)*t
export const along=(a,b,t)=>plus(a,minus(b,a),t)
export const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export const sequence=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
export const east=[0,0,1],up=[0,1,0],north=[1,0,0]
export const palette={
 // base sRGB, metalness, roughness, photo contribution, emissive
 gold:[213,157,83,.88,.34,0],rim:[238,190,114,.84,.25,0],
 shade:[110,66,30,.72,.42,0],art:[255,255,255,.03,.42,1],
 chasing:[216,167,94,.83,.4,.57],back:[109,77,51,.7,.49,0],
 silver:[204,190,172,.9,.32,0],white:[239,231,206,.84,.27,0],
 recess:[83,59,42,.72,.55,0],cloth:[214,186,131,.12,.65,.87],
 glass:[55,8,13,.42,.17,0],ruby:[141,4,12,.28,.23,0,.85],
 fire:[255,191,121,.03,.3,0,1.9],wax:[242,226,202,0,.6,0],
 tip:[53,35,25,.09,.83,0],links:[193,172,145,.89,.34,0]
}
export const keys=Object.keys(palette)
export const toChurch=([x,y,z])=>[spec.origin[0]+z,y,-x]
export function photoUV(p){
 const {crop,eye,R,params}=guides
 const v=minus(p,eye),z=dot(v,R[2])
 const a=dot(v,R[0])/z,b=dot(v,R[1])/z
 const [f,u,w,k]=params,r=f*(1+k*(a*a+b*b))
 return [(a*r+u-crop[0])/crop[2],(b*r+w-crop[1])/crop[3]]
}
// Follow a ray from the photographed crop to a chosen depth in the relief.
// The single radial coefficient is defined on undistorted normalised coordinates.
export function cropPlane([u,v],depth){
 const {crop,eye,R,params:[f,cx,cy,k]}=guides
 const a=(u*crop[2]+crop[0]-cx)/f,b=(v*crop[3]+crop[1]-cy)/f
 const factor=k*(a*a+b*b)
 let t=1
 for(let i=0;i<6;i++)t-=(t*(1+factor*t*t)-1)/(1+3*factor*t*t)
 const dir=plus(plus(R[2],R[0],t*a),R[1],t*b)
 return plus(eye,dir,(depth-eye[2])/dir[2])
}
// Interpolate the traced curves by x. The two end tangents follow
// the end segments, so extrapolation beyond the trace is unnecessary.
export function rail(anchors){
 const end=anchors.length-1
 const slope=(i,k)=>{
   const a=anchors[max(0,i-1)],b=anchors[min(end,i+1)]
   return (b[k]-a[k])/(b[0]-a[0])
 }
 return x=>{
   let i=0
   while(i+1<end&&x>=anchors[i+1][0])i++
   const a=anchors[i],b=anchors[i+1],w=b[0]-a[0],t=(x-a[0])/w
   const value=k=>mix(a[k],b[k],t*t*(3-2*t))+w*t*(1-t)*((1-t)*slope(i,k)-t*slope(i+1,k))
   return [x,value(1),value(2)]
 }
}
// Build an indexed mesh with separate material ranges. Normals are
// analytic for turned work and round strokes. Other surfaces use the
// neighbouring tangents in their own parameterisation.
export function casting(){
 let positions=new Float32Array(262144*8),indices=new Uint32Array(262144*6)
 const groups=[]
 let vertices=0,elements=0,tag=0,label=''
 function part(id,name){
   tag=id;label=name
 }
 function ensure(n,h){
   if(n*8>positions.length){
     const b=new Float32Array(max(2*positions.length,n*8))
     b.set(positions);positions=b
   }
   if(h>indices.length){
     const b=new Uint32Array(max(2*indices.length,h))
     b.set(indices);indices=b
   }
 }
 function mark(name,count){
   const material=keys.indexOf(name)
   if(material<0)throw Error('Unknown metalwork material '+name)
   const last=groups[groups.length-1]
   if(!last||last.tag!==tag||last.material!==material)
     groups.push({tag,label,material,start:elements,count})
   else last.count+=count
 }
 function vertex(p,n,uv){
   const j=vertices++*8
   positions[j]=p[0];positions[j+1]=p[1];positions[j+2]=p[2]
   positions[j+3]=n[0];positions[j+4]=n[1];positions[j+5]=n[2]
   positions[j+6]=uv?.[0]??0;positions[j+7]=uv?.[1]??0
 }
 function grid(name,cols,rows,fn,normal,photo=false,flip=false){
   const base=vertices,count=cols*rows*6,w=cols+1
   const start=elements
   ensure(vertices+w*(rows+1),elements+count)
   for(let t=0;t<=rows;t++)for(let s=0;s<=cols;s++){
     const u=s/cols,v=t/rows,p=fn(u,v,s,t)
     let n
     if(normal)n=normal(u,v,s,t)
     else{
       const du=minus(fn(min(1,u+.0001),v),fn(max(0,u-.0001),v))
       const dv=minus(fn(u,min(1,v+.0001)),fn(u,max(0,v-.0001)))
       n=unit(cross(du,dv))
     }
     vertex(p,flip?mul(n,-1):n,photo===true?photoUV(p):photo?photo(p,u,v):null)
   }
   // At a pole the complete row is a single location. Emit a fan
   // instead of indexing zero-area triangles between coincident vertices.
   const pole=j=>{
     const i=j*8,k=i+8
     return positions[i]===positions[k]&&positions[i+1]===positions[k+1]&&positions[i+2]===positions[k+2]
   }
   for(let t=0;t<rows;t++){
     const row=base+t*w,first=!pole(row),second=!pole(row+w)
     for(let s=0;s<cols;s++){
       const a=row+s,b=a+(flip?w:1),c=a+(flip?1:w),d=a+w+1
       if(flip?second:first){indices[elements++]=a;indices[elements++]=b;indices[elements++]=d}
       if(flip?first:second){indices[elements++]=a;indices[elements++]=d;indices[elements++]=c}
     }
   }
   const end=elements
   elements=start
   mark(name,end-start)
   elements=end
 }
 function ellipsoid(name,p,rx,ry=rx,rz=rx,sides=10,bands=6){
   const spherical=(u,v)=>{
     const a=u*tau,b=(v-.5)*PI
     return [sin(a)*cos(b),sin(b),cos(a)*cos(b)]
   }
   grid(name,sides,bands,(u,v)=>{
     const [x,y,z]=spherical(u,v)
     return at(p,x*rx,y*ry,z*rz)
   },(u,v)=>{
     const [x,y,z]=spherical(u,v)
     return unit([x/rx,y/ry,z/rz])
   })
 }
 function turn(name,p,rows,sides=24){
   const tangents=rows.map((_,i)=>{
     const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)]
     return unit([b[0]-a[0],a[1]-b[1],0])
   })
   grid(name,sides,rows.length-1,(u,v,i,j)=>{
     const [y,r]=rows[j]
     return at(p,r*sin(tau*u),y,r*cos(tau*u))
   },(u,v,i,j)=>{
     const [x,y]=tangents[j]
     return [x*sin(tau*u),y,x*cos(tau*u)]
   })
 }
 function tube(name,path,radius,sides=7,closed=false){
   const n=path.length-1
   let x
   const axis=path.map((p,i)=>{
     const dir=unit(minus(path[closed&&i===n?1:min(n,i+1)],path[closed&&!i?n-1:max(i-1,0)]))
     if(!x)x=abs(dir[2])<.85?east:up
     const y=unit(cross(dir,x))
     x=unit(cross(y,dir))
     return [x,y]
   })
   if(closed)axis[n]=axis[0]
   const normal=(u,v,i,j)=>{
     const [a,b]=axis[j]
     return plus(mul(a,cos(tau*u)),b,sin(tau*u))
   }
   grid(name,sides,n,(u,v,i,j)=>plus(path[j],normal(u,v,i,j),
     typeof radius==='function'?radius(v):radius),normal)
 }
 const wire=(name,a,b,r,n)=>tube(name,[a,b],r,n)
 const ring=(name,p,w,h,r,X=north,Y=up,n=24,m=6)=>
   tube(name,sequence(n,t=>plus(plus(p,X,w*cos(t*tau)),Y,h*sin(t*tau))),r,m,true)
 function finish(){
   return {positions:positions.subarray(0,vertices*8),indices:indices.subarray(0,elements),groups,vertices,faces:elements/3}
 }
 return {part,grid,ellipsoid,turn,tube,wire,ring,finish}
}
