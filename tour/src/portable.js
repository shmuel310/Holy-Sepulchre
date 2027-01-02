import {allocation,mipSize} from './mipmaps.mjs'
import {shrineWest} from '../model/measures.mjs'
import {Matrix4,Frustum,InterleavedBuffer,InterleavedBufferAttribute,BufferAttribute} from 'three'
// The software path shares the decoded surfaces with the normal renderer.
// A single contiguous memory contains the shared vertex arrays, mip levels,
// and writable scratch buffers. No third-party rendering service is required.
export async function createPortable(canvas,objects,wasm,primary,clouds,ridge,glows,radiance,mobile=false){
 const {instance}=await WebAssembly.instantiate(await wasm)
 const {memory,setup,batch,bounds,hierarchy,finish,sectionFaces,airPass,lamps,prepareTexture,__heap_base}=instance.exports
 const sheet=document.createElement('canvas')
 const ctx=sheet.getContext('2d',{willReadFrequently:true}),out=canvas.getContext('2d',{alpha:true})
 const batches=new Map(),textures=new Map()
 let top=__heap_base.value,maxVertex=0,maxIndex=0
 function reserve(n){let p=top;top=(top+n+15)&~15;return p}
 const initialBytes=mipSize(7,7),encode=(x,y)=>x+(y<<8)
 const limit=primary?2150000:1660000
 const atm=reserve(4096*360*4),sky=reserve(1024*512*4),axes=reserve(64)
 const clearLight=reserve(1024*952*4),softLight=reserve(256*238*4)
 const lampSpace=reserve(8*4*glows.length)
 const rgba=reserve(limit*4),depth=reserve(limit*4),vp=reserve(64)
 for(let mesh of objects){
   const U=mesh.shaders[0].uniforms
   let n=mesh.entry.count
   const source=U.img,kind=U.kind.value
   if(!textures.has(source)){
     const [x,y]=allocation(source.key,mobile,primary)
     const len=Math.max(initialBytes,mipSize(x,y))
     textures.set(source,{x,y,len,power:encode(7,7),used:initialBytes,at:reserve(len),kind,mult:U.mult.value.toArray(),mats:[]})
   }
   let mat=reserve(44),coarse=reserve(mesh.entry.initial*28),fine=reserve(n*28),tex=textures.get(source)
   tex.mats.push(mat)
   batches.set(mesh,{coarse,fine,mat,tex})
   maxVertex=Math.max(maxVertex,n);maxIndex=Math.max(maxIndex,mesh.entry.ic,mesh.entry.lc)
 }
 const rows=reserve(8*12288),courtSpace=reserve(maxVertex*2)
 const capSpace=reserve(4*9*16384),capTexture=reserve((1024+256+64+16)*4)
 const clip=reserve(maxVertex*40),idx=reserve(maxIndex*4),tileZ=reserve((Math.ceil(limit/64)+32768)*8)
 const boxes=reserve(Math.ceil(maxIndex/144)*24),cache=new WeakMap()
 // Leave the last address range untouched until the visitor requests
 // the lamp study. Growing the memory later would detach the shared arrays.
 const silverPower=mobile?9:10
 const lampBytes=28*(165450+406748)+17*80+mipSize(mobile?10:11,mobile?9:10)+mipSize(silverPower,silverPower)
 const lampBase=reserve(lampBytes)
 memory.grow(Math.ceil((top-memory.buffer.byteLength)/65536))
 // Reserve one address range, committing the detail pages as each group arrives.
 let committed=lampBase
 for(const m of objects)committed-=m.entry.count*28
 for(const t of textures.values())committed-=t.len-initialBytes
 const buffer=memory.buffer,courtField=new Uint8Array(buffer,courtSpace,maxVertex*2)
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
 copyAt(radiance,clearLight,1024,952)
 copyAt(radiance,softLight,256,238)
 function paint(slot){
   const t=textures.get(slot)
   if(!t)return
   const src=slot.value.image
   const u=src.data?7:t.x,v=src.data?7:t.y
   const power=encode(u,v)
   const {at,kind,mult}=t
   if(t.power!==power){
     const used=mipSize(u,v)
     if(used>t.len)throw Error('Invalid texture capacity for '+slot.key)
     committed+=used-t.used
     t.used=used;t.power=power
   }
   for(let mat of t.mats)new Int32Array(buffer,mat+40,1)[0]=power
   let start=at
   if(src.data)new Uint8Array(buffer,at,src.data.byteLength).set(src.data)
   else copyAt(src,start,1<<u,1<<v)
   const size=1<<(u+v)
   let pixels=new Uint32Array(buffer,start,size)
   if(kind>0&&kind<2.95)prepareTexture(at,size,...mult,kind)
   for(let k=u-1,j=v-1;k>=2&&j>=2;k--,j--){
    start+=pixels.byteLength
    let N=1<<k,H=1<<j,q=new Uint32Array(buffer,start,N*H)
    for(let y=0,i=0;y<H;y++){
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
  // Reuse this storage for hardware stills on hybrid devices. The
  // ArrayBuffer is fixed in size before any BufferAttribute is created.
  const count=tint.length,vertices=new Float32Array(buffer,addr,count*5)
  const color=new Uint8Array(buffer,addr+20*count,4*count)
  const norm=new Int8Array(buffer,addr+24*count,4*count)
  color.set(a.tint.array)
  for(let i=0,j=0;i<count;i++,j+=5){
    let t=i*3,k=i*4
    vertices[j]=pos[t];vertices[j+1]=pos[t+1];vertices[j+2]=pos[t+2]
    vertices[j+3]=uv[i*2];vertices[j+4]=uv[i*2+1]
    norm[k]=n[t];norm[k+1]=n[t+1];norm[k+2]=n[t+2];norm[k+3]=g.direct[i]
  }
  const v=new InterleavedBuffer(vertices,5)
  g.setAttribute('position',new InterleavedBufferAttribute(v,3,0))
  g.setAttribute('uv',new InterleavedBufferAttribute(v,2,3))
  g.setAttribute('tint',new BufferAttribute(color,4,true))
  g.setAttribute('normal',new InterleavedBufferAttribute(new InterleavedBuffer(norm,4),3,0,true))
  g.direct=null
 }
 function setupMesh(mesh,b){
  upload(mesh,mesh.coarse)
  const {baseColor,mult,kind,metal,glow,edge}=mesh.shaders[0].uniforms
  const tr=kind.value>0&&kind.value<2.95?[1.6092,1.6092,1.6092]:mult.value.toArray()
  new Float32Array(buffer,b.mat,10).set([...baseColor.value.toArray(),metal.value,glow.value,...tr,edge.value,mesh.material.transparent?-1:mesh.material.defines.OPAL_GLASS?-.5:kind.value])
  new Int32Array(buffer,b.mat+40,1)[0]=b.tex.power
 }
 for(const [mesh,b] of batches)setupMesh(mesh,b)
 function addLamps(placed,photo,silver,backing){
   let pos=lampBase
   function block(bytes){
     const at=pos
     pos=(pos+bytes+15)&~15
     if(pos>top)throw Error('The lamp study exceeds the motion buffer.')
     return at
   }
   const x=mobile?10:11,y=x-1,len=mipSize(x,y)
   const picture={x,y,len,at:block(len),used:0,kind:3,mats:[]}
   const size=mipSize(silverPower,silverPower),mat=block(44)
   const relief={x:silverPower,y:silverPower,len:size,at:block(size),used:0,kind:3,mats:[mat]}
   const base=batches.get(silver),old=base.mat,texture=base.tex
   // Copy only the first ten floats. Each material keeps a private
   // texture address and mip key even while other maps are streaming.
   new Uint8Array(buffer,mat,40).set(new Uint8Array(buffer,old,40))
   const pending=placed.map(mesh=>{
     const {count,initial,ic,lc}=mesh.entry
     const img=mesh.shaders[0].uniforms.img
     const tex=img===photo?picture:textures.get(img)
     if(!tex||Math.max(count,initial)>maxVertex||Math.max(ic,lc)>maxIndex)
       throw Error('Unsupported lamp study.')
     return [mesh,{mat:block(44),coarse:block(initial*28),fine:block(count*28),tex}]
   })
   // Decode both images before publishing any new materials.
   const before=committed
   textures.set(photo,picture)
   textures.set(backing,relief)
   try{paint(photo);paint(backing)}catch(e){
     textures.delete(photo)
     textures.delete(backing)
     committed=before
     throw e
   }
   for(const [mesh,b] of pending){
      b.tex.mats.push(b.mat)
      batches.set(mesh,b)
      setupMesh(mesh,b)
      upload(mesh,mesh.fine)
   }
   committed=before+pos-lampBase
   return active=>{
     base.mat=active?mat:old
     base.tex=active?relief:texture
   }
 }
 const bin=new Float32Array(buffer,boxes,Math.ceil(maxIndex/144)*6)
 const matrix=new Matrix4(),frustum=new Frustum(),vpArray=new Float32Array(buffer,vp,16),indices=new Uint32Array(buffer,idx,maxIndex)
 const checks={enabled:true}
 let frame
 function draw(camera,cut,walk,exposure,fast,scale=1,caps=null,atmosphere=false,crossCut=200,mood=0){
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
   setup(rgba,depth,width,height,vp,camera.near,cut,exposure,walk,clip,axes,fast?0:1,crossCut,clearLight,softLight,mood)
   let triangles=0,draws=0,submitted=0
   const zLimit=width>96&&height>96&&(!fast||width<890)
   const depthInterval=fast?39000:90000
   let checkpoint=depthInterval,background=false
   const local=walk>.05&&Math.abs(E[12]+shrineWest)<3.43&&Math.abs(E[14])<1.966&&E[13]<5
   const order=m=>(m.material.transparent?4000:0)+(local&&m.userData.area==='chamber'?(m.userData.part==='furnish'?-240:-120):0)+m.renderOrder
   let sealed=false
   if(caps){
     for(let i=0;i<caps.length;i+=partView.length){
       let chunk=caps.subarray(i,i+partView.length)
       partView.set(chunk)
       sectionFaces(capSpace,chunk.length,capTexture)
       triangles+=chunk.length/9;draws++
     }
   }
   for(let m of objects.filter(m=>m.visible).sort((a,b)=>order(a)-order(b))){
    if(!frustum.intersectsBox(m.geometry.boundingBox))continue
    const {coarse,fine,mat,tex}=batches.get(m),index=m.geometry.index
    const detail=m.geometry!==m.coarse,data=detail?fine:coarse
    indices.set(index.array)
    if(!index.count)continue
    const t=cache.get(index)
    if(t)bin.set(t)
    else{
      bounds(data,idx,index.count,boxes)
      cache.set(index,bin.slice(0,Math.ceil(index.count/144)*6))
    }
    const context=m.userData.part==='context'
    const behind=local&&m.userData.area!=='chamber'
    if(zLimit&&(triangles>checkpoint||context&&!background||behind&&!sealed)){
       if(behind)sealed=true
       hierarchy(tileZ)
       checkpoint=triangles+depthInterval
       background=context
    }
    submitted+=index.count/3
    const pools=mood===2&&m.geometry.userData.parvis
    if(pools)courtField.set(pools)
    triangles+=batch(data,idx,index.count,mat,tex.at,checks.enabled?boxes:0,detail?m.entry.count:m.entry.initial,pools?courtSpace:0)/3
    draws++
   }
   if(atmosphere)airPass(sky,atm)
   if(!fast&&finish&&checks.finish!==false&&scale>=.91&&width<=12288)finish(rows)
   if(walk>.1&&cut>100)lamps(lampSpace,glows.length)
   out.putImageData(frame,0,0)
   return {triangles,draws,width,height,submitted}
 }
 function positionGlow(i,xyz){glowData.set(xyz,i*8)}
 return {draw,upload,paint,addLamps,positionGlow,get memory(){return committed},get capacity(){return top},canvas,checks}
}
