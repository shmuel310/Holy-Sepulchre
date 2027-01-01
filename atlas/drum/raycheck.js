// Browser-side integrity check. Read the clicked 3D position from the
// renderer and project it independently through the original ray equation.
function verifyProjection(useLocal=true){
 const result=[]
 for(const [key,list]of Object.entries(images)){
  const i=v.i=Number(key)
  for(const [j,p]of list.entries()){
   v.j=j
   for(const version of ['estimate','original']){
    v.version=version;v.aligned=useLocal
    renderPhoto()
    const {shift,lift,depth,offset}=alignment(p,i,j,useLocal)
    const a=angle(i),radial=polar(a,1,0)
    let maxError=0,good=0,total=0
    const counts={}
    const frame=$('alignedModel').getContext('2d')
    const rgba=frame.getImageData(0,0,p.w,p.h).data
    let holes=0
    for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(!rgba[4*(y*p.w+x)+3])holes++
    for(let y=9;y<p.h;y+=17)for(let x=7;x<p.w;x+=13){
     total++
     const m=wasm.pick(x,y,scene.out)
     if(!m)continue
     if(m>scene.list.length)throw Error('Cut surface visible in camera '+i+', '+p.camera)
     good++
     const material=scene.list[m-1]
     counts[material]=(counts[material]||0)+1
     const pos=Array.from(new Float32Array(wasm.memory.buffer,scene.out,3))
     const q=add(pos,radial,depth)
     const theta=atan2(q[0]*cos(a)-q[2]*sin(a),dot(radial,q))
     const [u,h]=onPhoto(p,i,theta*study.radius+shift,q[1]+lift,hypot(q[0],q[2])-study.radius,offset)
     const err=hypot(x-u,y-h)
     maxError=max(maxError,err)
     if(!Number.isFinite(err))throw Error('Invalid point')
    }
    result.push({i,j,version,good,total,holes,maxError,counts})
   }
  }
 }
 return result
}
