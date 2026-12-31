// Compact ThreeRT renderer for static church views. Eight default WebGPU
// storage bindings, no native extensions or floating-point canvas needed.
import {shader} from './shaders.js'
import {prepareTree,studio} from './packing.js'
import * as THREE from 'three'
const {min,max,ceil}=Math
function uniforms(spec,camera,w,h,table,scene){
 const u=new Float32Array(48),ui=new Uint32Array(u.buffer)
 const {eye,walk,cut,mood,adjust,ev}=spec
 const width=Math.tan(camera.fov*Math.PI/360)
 const sun=new THREE.Vector3(...(mood===1?[-.91,.31,.41]:[-.54,.855,.63])).normalize()
 const dir=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(camera.quaternion).toArray()
 u.set(eye)
 u.set(dir(width*w/h,0,0),4)
 u.set(dir(0,width,0),8)
 const p=camera.projectionMatrix.elements
 u.set(dir(p[8]/p[0],p[9]/p[5],-1),12)
 ui.set([w,h,0,table.numLights],16)
 u.set([...sun.toArray(),[.0061,.0112,0][mood]],20)
 u.set([[2.04,1.57,1.12],[1.68,.82,.363],[0,0,0]][mood],24)
 u.set(scene.background?.isColor?scene.background.toArray():[.585,.687,.87],28)
 u.set([ev*2**adjust,+walk,+(cut<100),mood],32)
 ui.set([table.sky,table.skySize,0,h],36)
 u.set([scene.fog?.near||110,scene.fog?(scene.fog.far-scene.fog.near):620,scene.backgroundIntensity||1,spec.near||.045],40)
 ui.set([table.atlas,table.tiles||0,+(!!spec.overlay)],44)
 return u
}
export async function compact(scene,camera,spec,width,height,code,count,progress){
 progress('Building the ThreeRT triangle tree…')
 const table=await prepareTree(scene,spec,code)
 studio(table,scene,camera,spec,width,height)
 const view=uniforms(spec,camera,width,height,table,scene)
 const words=new Uint32Array(view.buffer)
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
 if(!adapter)throw Error('No worker WebGPU device')
 const gpu=await adapter.requestDevice()
 let error,done=false
 const lost=why=>{if(!done)error=Error(why)}
 gpu.lost.then(x=>lost('WebGPU device lost. '+x.reason+' '+x.message))
 gpu.addEventListener('uncapturederror',e=>lost(e.error.message))
 const check=()=>{if(error)throw error}
 let buffers=[]
 const U=GPUBufferUsage
 function buffer(size,usage,data=null){
    const b=gpu.createBuffer({size:Math.max(48,size),usage,mappedAtCreation:!!data})
    if(data){
     new Uint8Array(b.getMappedRange()).set(new Uint8Array(data.buffer,data.byteOffset,data.byteLength))
     b.unmap()
    }
    buffers.push(b)
    return b
 }
 try{
   progress('Preparing a '+table.total.toLocaleString('en')+' triangle view…')
   const module=gpu.createShaderModule({label:'Church · ThreeRT still',code:shader})
   const [pipeline,resolve]=await Promise.all(['main','resolve'].map(entryPoint=>gpu.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint}})))
   check()
   const n=width*height,bytes=4*n
   const inputs=['nodes','leaves','vtx','mats','pixels','lamps']
   const settings=buffer(view.byteLength,U.UNIFORM|U.COPY_DST)
   const layer=buffer(48*n,U.STORAGE)
   const image=buffer(bytes,U.STORAGE|U.COPY_SRC)
   const output=buffer(bytes,U.COPY_DST|U.MAP_READ)
   const binds=[settings,...inputs.map(k=>{
     const data=table[k]
     table[k]=null
     if(data.byteLength>gpu.limits.maxStorageBufferBindingSize)throw Error('Scene exceeds a GPU binding')
     return buffer(data.byteLength,U.STORAGE,data)
   }),layer]
   const finish=gpu.createBindGroup({layout:resolve.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:settings}},{binding:5,resource:{buffer:binds[5]}},{binding:7,resource:{buffer:layer}},{binding:8,resource:{buffer:image}}]})
   const group=gpu.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:binds.map((buffer,binding)=>({binding,resource:{buffer}}))})
   // Keep work submissions small enough for the device and for immediate
   // cancellation. A slow first sample lowers the tile height on later ones.
   let rows=min(96,8*max(1,Math.floor(84300/(width*8))))
   const describe=pass=>'ThreeRT · Pass '+pass+' of '+count+' · '+table.total.toLocaleString('en')+' triangles'
   for(let sample=0;sample<count;sample++){
      const show=sample<2||sample+1===count||(sample<8?(sample+1)%2===0:(sample+1)%4===0)
      words[18]=sample
      for(let y=0;y<height;){
         check()
         const start=performance.now(),dy=min(rows,height-y)
         words[38]=y
         words[39]=dy
         gpu.queue.writeBuffer(settings,0,view)
         const enc=gpu.createCommandEncoder()
         const pass=enc.beginComputePass()
         pass.setPipeline(pipeline);pass.setBindGroup(0,group)
         pass.dispatchWorkgroups(ceil(width/8),ceil(dy/8))
         pass.end()
         if(show&&y+dy===height){
            const compose=enc.beginComputePass()
            compose.setPipeline(resolve);compose.setBindGroup(0,finish)
            compose.dispatchWorkgroups(ceil(width/8),ceil(height/8))
            compose.end()
            enc.copyBufferToBuffer(image,0,output,0,bytes)
         }
         gpu.queue.submit([enc.finish()])
         y+=dy
         await gpu.queue.onSubmittedWorkDone()
         check()
         const dt=performance.now()-start
         if(dt>362)rows=max(8,8*Math.floor(rows/16))
         if(dt<45&&dy===rows)rows=min(192,rows*2)
         if(sample===0&&(dt>173||y===dy)&&y<height)progress('ThreeRT · First pass · '+Math.round(100*y/height)+'%',y/(count*height))
      }
      if(show){
        await output.mapAsync(GPUMapMode.READ)
        const data=new Uint8ClampedArray(output.getMappedRange()).slice()
        output.unmap()
        check()
        let lo=765,hi=0,opaque=0,sum=0
        for(let k=0;k<bytes;k+=4){
          const c=data[k]+data[k+1]+data[k+2]
          lo=min(lo,c);hi=max(hi,c);sum+=c
          if(data[k+3]===255)opaque++
        }
        if((!spec.overlay&&opaque!==n)||!opaque||hi-lo<=3||sum<2*n||sum>764*n)throw Error('No usable pixels in the render')
        const bitmap=await createImageBitmap(new ImageData(data,width,height))
        postMessage({phase:'show',bitmap},[bitmap])
      }
      progress(describe(sample+1),(sample+1)/count)
   }
   return {faces:table.total,depth:table.depth}
 }finally{
   done=true
   for(const b of buffers)b.destroy()
   gpu.destroy()
 }
}