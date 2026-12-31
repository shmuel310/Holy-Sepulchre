// The browser can discard the surface texture at its next presentation.
// Copy it while we still own this frame, before yielding to the event loop.
// Only our wasm-bindgen calls are adapted. No browser prototypes change.
let device,context,format,lost
export function observeDevice(adapter,options){
 return adapter.requestDevice(options).then(gpu=>{
  gpu.lost.then(info=>lose('Device lost. '+info.reason+' '+info.message))
  gpu.addEventListener('uncapturederror',e=>lose(e.error.message))
  return gpu
 })
}
export function surface(ctx,config){
 if(config.device.label==='threert'||ctx.canvas.width>1){
   device=config.device
   context=ctx
   format=config.format
   ctx.configure({...config,usage:(config.usage||GPUTextureUsage.RENDER_ATTACHMENT)|GPUTextureUsage.COPY_SRC})
 }else ctx.configure(config)
}
function lose(detail){
 if(lost)return
 lost=Error(detail)
 postMessage({phase:'error',reason:'The graphics device rejected this render.',blocked:true,detail})
}
export async function finishFrame(show){
 if(lost)throw lost
 if(!device||!context)throw Error('No WebGPU surface')
 if(!show){await device.queue.onSubmittedWorkDone();return null}
 const texture=context.getCurrentTexture()
 const {width,height}=texture
 if(format!=='rgba8unorm'&&format!=='bgra8unorm')throw Error('Unknown colour format')
 const bytesPerRow=256*Math.ceil(width/64)
 const buffer=device.createBuffer({size:height*bytesPerRow,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
 try{
  const encoder=device.createCommandEncoder()
  encoder.copyTextureToBuffer({texture},{buffer,bytesPerRow},[width,height])
  device.queue.submit([encoder.finish()])
  await buffer.mapAsync(GPUMapMode.READ)
  const data=new Uint8ClampedArray(width*height*4)
  const source=new Uint8Array(buffer.getMappedRange())
  for(let y=0;y<height;y++)data.set(source.subarray(y*bytesPerRow,y*bytesPerRow+width*4),y*width*4)
  if(format==='bgra8unorm')for(let i=0;i<data.length;i+=4){const tmp=data[i];data[i]=data[i+2];data[i+2]=tmp}
  buffer.unmap()
  let max=0,min=765,bright=0,opaque=0
  for(let i=0;i<data.length;i+=4){
    if(!data[i+3])continue
    const c=data[i]+data[i+1]+data[i+2]
    max=Math.max(max,c);min=Math.min(min,c);bright+=c;opaque++
  }
  if(opaque<.93*width*height||max-min<4||bright<2*opaque||bright>764*opaque)throw Error('No usable pixels in the render')
  return createImageBitmap(new ImageData(data,width,height))
 }finally{buffer.destroy()}
}
