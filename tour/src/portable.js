import {Matrix4,Frustum} from 'three'
// The software path shares the decoded surfaces with the normal renderer.
// A single contiguous memory contains interleaved vertex data, mip levels,
// and writable scratch buffers. No third-party rendering service is required.
export async function createPortable(canvas,objects,wasm,primary,clouds,ridge,glows){
 const {instance}=await WebAssembly.instantiate(await wasm)
 const {memory,setup,batch,bounds,hierarchy,sectionFaces,airPass,lamps,prepareTexture,__heap_base}=instance.exports
 const sheet=document.createElement('canvas')
 const ctx=sheet.getContext('2d',{willReadFrequently:true}),out=canvas.getContext('2d',{alpha:true})
 const batches=new Map(),textures=new Map()
 let top=__heap_base.value,maxVertex=0,maxIndex=0
 function reserve(n){let p=top;top=(top+n+15)&~15;return p}
 const limit=primary?2150000:1660000
 const atm=reserve(4096*360*4),sky=reserve(1024*512*4),axes=reserve(64)
 const lampSpace=reserve(8*4*glows.length)
 const rgba=reserve(limit*4),depth=reserve(limit*4),vp=reserve(64)
 for(let mesh of objects){
   const U=mesh.shaders[0].uniforms
   let n=mesh.entry.count
   const source=U.img,kind=U.kind.value
   if(!textures.has(source)){
     let power=kind>=3||primary||['ash','rough','paving','inner','block','ancient','rock','era'].includes(mesh.userData.m)?9:8
     let len=0
     for(let i=power;i>=2;i--)len+=4<<(i+i)
     textures.set(source,{capacity:power,power:7,at:reserve(len),kind,mult:U.mult.value.toArray(),mats:[]})
   }
   let mat=reserve(44),coarse=reserve(mesh.entry.initial*28),fine=reserve(n*28),tex=textures.get(source)
   tex.mats.push(mat)
   batches.set(mesh,{coarse,fine,mat,tex})
   maxVertex=Math.max(maxVertex,n);maxIndex=Math.max(maxIndex,mesh.entry.ic,mesh.entry.lc)
 }
 const capSpace=reserve(4*9*16384),capTexture=reserve((1024+256+64+16)*4)
 const clip=reserve(maxVertex*40),idx=reserve(maxIndex*4),tileZ=reserve((Math.ceil(limit/64)+32768)*4)
 const boxes=reserve(Math.ceil(maxIndex/144)*24),cache=new WeakMap()
 memory.grow(Math.ceil((top-memory.buffer.byteLength)/65536))
 // Reserve one address range, committing the detail pages as each group arrives.
 let committed=top
 for(const m of objects)committed-=m.entry.count*28
 for(const t of textures.values())committed-=Math.floor(16/3*((1<<(2*t.capacity))-(1<<14)))
 const buffer=memory.buffer
 const woodcut=new Uint32Array(buffer,capTexture,1360)
 woodcut.fill(0xff384965)
 for(let i=0;i<1024;i++)woodcut[i]=((i+(i>>5))%16)<2?0xff537093:0xff33445f
 for(let i=0;i<256;i++)woodcut[i+1024]=((i+(i>>4))%8)<1?0xff506583:0xff33445f
 const partView=new Float32Array(buffer,capSpace,9*16384)
 const dirs=new Float32Array(buffer,axes,16)
 const glowData=new Float32Array(buffer,lampSpace,8*glows.length)
 glows.forEach((g,i)=>glowData.set(g.slice(1),i*8))
 function copyAt(img,at,w,h){
   sheet.width=w;sheet.height=h
   ctx.translate(0,h);ctx.scale(1,-1)
   ctx.drawImage(img,0,0,w,h)
   new Uint8Array(buffer,at,w*h*4).set(ctx.getImageData(0,0,w,h).data)
 }
 copyAt(clouds,sky,1024,512)
 copyAt(ridge,atm,4096,360)
 function paint(slot){
   const t=textures.get(slot)
   if(!t)return
   const src=slot.value.image
   const power=src.data?7:t.capacity
   const {at,kind,mult}=t
   if(t.power!==power){
     committed+=Math.floor(16/3*((1<<(2*power))-(1<<(2*t.power))))
     t.power=power
   }
   for(let mat of t.mats)new Int32Array(buffer,mat+40,1)[0]=power
   let start=at
   if(src.data)new Uint8Array(buffer,at,src.data.byteLength).set(src.data)
   else copyAt(src,start,1<<power,1<<power)
   const size=1<<(power*2)
   let pixels=new Uint32Array(buffer,start,size)
   if(kind>0&&kind<2.95)prepareTexture(at,size,...mult,kind)
   for(let k=power-1;k>=2;k--){
    start+=pixels.byteLength
    let N=1<<k,q=new Uint32Array(buffer,start,N*N)
    for(let y=0,i=0;y<N;y++){
     let c=y*(N<<2)
     for(let x=0;x<N;x++,c+=2){
      let a=pixels[c],b=pixels[c+1],d=pixels[c+2*N],f=pixels[c+2*N+1]
      let rb=(((a&0xff00ff)+(b&0xff00ff)+(d&0xff00ff)+(f&0xff00ff))>>2)&0xff00ff
      let g=(((a&0xff00)+(b&0xff00)+(d&0xff00)+(f&0xff00))>>2)&0xff00
      let alpha=((a>>>24)+(b>>>24)+(d>>>24)+(f>>>24))>>2
      q[i++]=(alpha<<24)|rb|g
     }
    }
    pixels=q
   }
 }
 for(let slot of textures.keys())paint(slot)
 function upload(mesh,g){
  const b=batches.get(mesh),fine=g!==mesh.coarse,addr=fine?b.fine:b.coarse
  if(fine&&!b.resident){committed+=mesh.entry.count*28;b.resident=true}
  const a=g.attributes
  const pos=a.position.array,n=a.normal.array,tint=new Uint32Array(a.tint.array.buffer),uv=a.uv.array
  const f=new Float32Array(buffer,addr,tint.length*7),u=new Uint32Array(buffer,addr,tint.length*7)
  for(let i=0,j=0;i<tint.length;i++,j+=7){
    let t=i*3
    f[j]=pos[t];f[j+1]=pos[t+1];f[j+2]=pos[t+2]
    f[j+3]=uv[i*2];f[j+4]=uv[i*2+1];u[j+5]=tint[i]
    u[j+6]=(n[t]&255)|((n[t+1]&255)<<8)|((n[t+2]&255)<<16)|(g.direct[i]<<24)
  }
 }
 for(let [mesh,b] of batches){
  upload(mesh,mesh.coarse)
  const {baseColor,mult,kind,metal,glow,edge}=mesh.shaders[0].uniforms
  const tr=kind.value>0&&kind.value<2.95?[1.6092,1.6092,1.6092]:mult.value.toArray()
  new Float32Array(buffer,b.mat,10).set([...baseColor.value.toArray(),metal.value,glow.value,...tr,edge.value,kind.value])
  new Int32Array(buffer,b.mat+40,1)[0]=b.tex.power
 }
 const bin=new Float32Array(buffer,boxes,Math.ceil(maxIndex/144)*6)
 const matrix=new Matrix4(),frustum=new Frustum(),vpArray=new Float32Array(buffer,vp,16),indices=new Uint32Array(buffer,idx,maxIndex)
 const checks={enabled:true}
 let frame
 function draw(camera,cut,walk,exposure,fast,scale=1,caps=null,atmosphere=false){
   let px=Math.min(limit,fast?Math.max(96000,Math.min(walk?255000:192000,innerWidth*innerHeight*(walk?.239:.19))):limit)
   let size=Math.min(1.54,Math.sqrt(px/(innerWidth*innerHeight)),fast?.94:1.54)*Math.min(1,scale)
   let width=Math.max(1,Math.floor(innerWidth*size)),height=Math.max(1,Math.floor(innerHeight*size))
   if(!frame||width!==canvas.width||height!==canvas.height){
    canvas.width=width;canvas.height=height
    frame=new ImageData(new Uint8ClampedArray(buffer,rgba,width*height*4),width,height)
   }
   camera.updateMatrixWorld()
   matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   frustum.setFromProjectionMatrix(matrix)
   vpArray.set(matrix.elements)
   const E=camera.matrixWorld.elements,P=camera.projectionMatrix.elements
   for(let j=0;j<3;j++){
     dirs[j]=E[12+j]
     dirs[3+j]=E[j]/P[0]
     dirs[6+j]=E[4+j]/P[5]
     dirs[9+j]=dirs[3+j]*P[8]+dirs[6+j]*P[9]-E[j+8]
   }
   dirs[12]=P[5]
   setup(rgba,depth,width,height,vp,camera.near,cut,exposure,walk,clip,axes,fast?0:1)
   let triangles=0,draws=0,submitted=0
   const zLimit=width>96&&height>96&&(!fast||width<890)
   const depthInterval=fast?39000:90000
   let checkpoint=depthInterval,background=false
   if(caps){
     for(let i=0;i<caps.length;i+=partView.length){
       let chunk=caps.subarray(i,i+partView.length)
       partView.set(chunk)
       sectionFaces(capSpace,chunk.length,capTexture)
       triangles+=chunk.length/9;draws++
     }
   }
   for(let m of objects.filter(m=>m.visible&&!m.material.transparent).sort((a,b)=>a.renderOrder-b.renderOrder)){
    if(!frustum.intersectsBox(m.geometry.boundingBox))continue
    const {coarse,fine,mat,tex}=batches.get(m),index=m.geometry.index
    const data=m.geometry===m.coarse?coarse:fine
    indices.set(index.array)
    if(!index.count)continue
    const t=cache.get(index)
    if(t)bin.set(t)
    else{
      bounds(data,idx,index.count,boxes)
      cache.set(index,bin.slice(0,Math.ceil(index.count/144)*6))
    }
    const context=m.userData.part==='context'
    if(zLimit&&(triangles>checkpoint||context&&!background)){
       hierarchy(tileZ)
       checkpoint=triangles+depthInterval
       background=context
    }
    submitted+=index.count/3
    triangles+=batch(data,idx,index.count,mat,tex.at,checks.enabled?boxes:0)/3
    draws++
   }
   if(atmosphere)airPass(sky,atm)
   if(walk>.1&&cut>100)lamps(lampSpace,glows.length)
   out.putImageData(frame,0,0)
   return {triangles,draws,width,height,submitted}
 }
 return {draw,upload,paint,get memory(){return committed},canvas,checks}
}
