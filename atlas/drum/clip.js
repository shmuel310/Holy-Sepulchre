// Cut a three-bay segment between exact radial planes. Retain shared packed
// vertices and interpolate the boundary positions, normals, UVs and tints.
// The temporary cuts are display geometry, excluded from the point ruler.
function clippedSection({i,version,source,stock,vertex,initial,surfaces,memory,faces,capacity,faceLimit}){
 const f32=new Float32Array(memory.buffer),u32=new Uint32Array(memory.buffer)
 const root=vertex/4,mark=faces/4
 const turned=angle(i)
 const theta=PI*3/20
 const planes=[-1,1].map(f=>{
   const a=turned+f*theta
   return {axis:polar(a,1,0),normal:[-f*cos(a),0,f*sin(a)],heights:[]}
 })
 let vertices=initial,visible=0
 function write(n,x){
   if(n>=capacity)throw Error('Section vertex limit')
   f32.set(x,root+n*9)
   return n
 }
 function tri(a,b,c,m){
   if(visible>=faceLimit)throw Error('Section face limit')
   const t=mark+4*visible++
   u32[t]=a;u32[t+1]=b;u32[t+2]=c;u32[t+3]=m
 }
 function coord(v){return root+9*v}
 const pos=(v,n)=>{const t=coord(v);return f32[t]*n[0]+f32[t+2]*n[2]}
 function crossing(p,q,r){
   const j=coord(p),k=coord(q),id=vertices++
   if(id>=capacity)throw Error('Section vertex limit')
   for(let t=0;t<9;t++)f32[coord(id)+t]=f32[j+t]+r*(f32[k+t]-f32[j+t])
   return id
 }
 const sets=version==='original'?[1,2]:[0,2]
 for(const id of sets){
   const b=source[id],near=stock[id]
   for(let j=0;j<near.length;j++){
     const gap=abs(i-near[j])
     if(gap>2&&gap<18)continue
     const t=j*4,a=b[t],d=b[t+1],c=b[t+2],m=b[t+3]
     let cut=false,rejected=false
     for(const plane of planes){
       const A=pos(a,plane.normal),B=pos(d,plane.normal),C=pos(c,plane.normal)
       if(max(A,B,C)<0){rejected=true;break}
       if(min(A,B,C)<0){cut=true;break}
     }
     if(rejected)continue
     if(!cut){tri(a,d,c,m);continue}
     let poly=[a,d,c]
     for(let plane of planes){
       const result=[],section=[]
       for(let l=0;l<poly.length;l++){
         const p=poly[l],q=poly[(l+1)%poly.length]
         const A=pos(p,plane.normal),B=pos(q,plane.normal)
         if(A>=0)result.push(p)
         if((A>=0)!==(B>=0)){
           const k=crossing(p,q,A/(A-B))
           result.push(k)
           section.push([f32[coord(k)+1],pos(k,plane.axis)])
         }
       }
       if(section.length===2)plane.heights.push(section.sort((a,b)=>a[0]-b[0]))
       poly=result
       if(!poly.length)break
     }
     for(let j=2;j<poly.length;j++)tri(poly[0],poly[j-1],poly[j],m)
   }
 }
 // Fill the space between the two outermost contours in each vertical band.
 // Preserve steps at the mouldings. Decorative returns can overlap.
 let guides=0
 for(let {heights:spans,normal,axis}of planes){
   const Y=[...new Set(spans.flat().map(p=>p[0]))].sort((a,b)=>a-b)
   const make=(y,r)=>write(vertices++,[axis[0]*r,y,axis[2]*r,-normal[0],0,-normal[2],r*.69,y*.69,.9])
   for(let u=1;u<Y.length;u++){
     const p=Y[u-1],q=Y[u],mid=(p+q)*.5
     if(q-p<.000001)continue
     const levels=spans.filter(([[a],[b]])=>a<=mid&&b>mid)
     if(levels.length<2)continue
     function limits(y){
       const radii=levels.map(([[a,x],[b,z]])=>x+(z-x)*(y-a)/(b-a))
       return [min(...radii),max(...radii)]
     }
     const [l,r]=limits(p),[L,R]=limits(q)
     if(max(r-l,R-L)<.00009)continue
     const A=make(p,l),B=make(p,r),C=make(q,R),D=make(q,L)
     tri(A,B,C,surfaces);tri(A,C,D,surfaces);guides+=2
   }
 }
 return {visible,vertices,guides}
}
