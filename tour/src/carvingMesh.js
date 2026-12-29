import {MeshoptDecoder as D} from 'meshoptimizer'
// The only surface drawn here is the scan. Missing triangles show the
// background. Lighting is optional and is evaluated from the recorded form.
export async function createCarving(data,description,program,texture){
 const [{instance}]=await Promise.all([WebAssembly.instantiate(await program),D.ready])
 const {memory,__heap_base,begin,transform,triangles}=instance.exports
 const records=[]
 let end=__heap_base.value
 const alloc=n=>{const a=end;end+=Math.ceil(n/16)*16;return a}
 const maxDim=2048,maxPix=2250000
 const dest=alloc(maxPix*4),depth=alloc(maxPix*4),shadow=alloc(maxDim*maxDim*4)
 const vp=alloc(24*4),scratch=alloc(Math.max(...description.groups.map(g=>g.compact))*32)
 for(const group of description.groups){
  const {compact,triangles,moving}=group
  records.push({vertices:alloc(compact*12),faces:alloc(triangles*12),coarse:alloc(moving*12),map:alloc(4194304),group})
 }
 if(end>memory.buffer.byteLength)memory.grow(Math.ceil((end-memory.buffer.byteLength)/65536))
 const buffer=memory.buffer,bytes=new Uint8Array(buffer)
 const params=new Float32Array(buffer,vp,24)
 const base=description.low,size=description.high.map((v,i)=>v-base[i]),length=Math.max(...size)
 const span=size.map(v=>v/length)
 // The timber leaf has the opposite face towards +Z in the source
 // file. Plane and roll from the wood mouldings (see doorAlign.py).
 const basis=description.name==='door'?[
  .99015147,.02261418,-.13816175,
  .00381719,-.99086181,-.13482692,
  -.13994820,.13297168,-.9811896
 ]:[1,0,0,0,1,0,0,0,1]
 params.set(basis,14)
 if(data.byteLength!==description.size)throw Error('Truncated carving')
 const slice=range=>data.subarray(range[0],range[1])
 for(let r of records){
  const {group:g,vertices,faces,coarse,map}=r
  D.decodeVertexBuffer(bytes.subarray(vertices,vertices+g.compact*12),g.compact,12,slice(g.vertices))
  D.decodeIndexBuffer(bytes.subarray(faces,faces+g.triangles*12),g.triangles*3,4,slice(g.faces))
  D.decodeIndexBuffer(bytes.subarray(coarse,coarse+g.moving*12),g.moving*3,4,slice(g.coarse))
  const tex=await texture(slice(g.texture),g)
  if(tex.byteLength!==4194304)throw Error('Missing carving map')
  bytes.set(tex,map)
 }
 function draw({w,h,x,y,scale,az=0,tilt=0,angle=2.33,incidence=.515,mode=0,moving=false,exposure=1,shadows}){
  const size=shadows||(moving?572:1900)
  if(w*h>maxPix||size>maxDim||Math.min(w,h)<1)throw Error('Carving resolution out of bounds')
  params.set([x,y,scale,...span,Math.sin(az),Math.cos(az),Math.sin(tilt),Math.cos(tilt),
    Math.cos(angle),Math.sin(angle),incidence,exposure])
  begin(dest,depth,shadow,scratch,w,h,size,vp,mode)
  for(let pass=mode?1:0;pass>=0;pass--)for(let r of records){
   const {vertices,group}=r
   transform(vertices,group.compact,pass)
   triangles(moving?r.coarse:r.faces,3*(moving?group.moving:group.triangles),r.map,pass)
  }
  return new Uint8ClampedArray(buffer,dest,4*w*h)
 }
 return {draw,span,depth(){return new Float32Array(buffer,depth,maxPix)}}
}
