// In privacy-preserving browsers the reported GPU can be a generic label
// even when a complete frame would take minutes. Prefer a tiny off-screen
// timing test to user-agent rules. The pixels and device names stay local.
function measure(gl){
 const p=gl.createProgram()
 for(const [type,source] of [
  [gl.VERTEX_SHADER,'void main(){vec2 v=vec2(ivec2(gl_VertexID<<1,gl_VertexID)&2);gl_Position=vec4(v*2.-1.,0.,1.);}'],
  [gl.FRAGMENT_SHADER,'precision highp float;out vec4 color;void main(){vec3 v=gl_FragCoord.xyz*.003;for(int i=0;i<64;i++){v=sin(v.zxy*2.3+v.yzx+float(i)*.03);}color=vec4(v*.4+.6,1.);}']
 ]){
  const s=gl.createShader(type)
  gl.shaderSource(s,'#version 300 es\n'+source)
  gl.compileShader(s)
  gl.attachShader(p,s)
  gl.deleteShader(s)
 }
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS)){gl.deleteProgram(p);return null}
 gl.useProgram(p)
 const pixels=new Uint8Array(4)
 function draw(size){
  gl.viewport(0,0,size,size)
  const start=performance.now()
  gl.drawArrays(gl.TRIANGLES,0,3)
  gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  return performance.now()-start
 }
 draw(8) // Exclude shader compilation.
 const elapsed=Math.min(draw(320),draw(320))
 gl.useProgram(null)
 gl.deleteProgram(p)
 return pixels[3]===255?elapsed:null
}
// Some software WebGL implementations take several seconds to initialise.
// Check in a worker during the mesh transfer so the visitor can already
// browse the photographs, play the guide, or change rooms on the main thread.
// A null result means that the browser must be checked on the main thread.
function masked(name){
 return !name||/^(?:Apple GPU|WebKit WebGL|Mozilla|Generic Renderer|ANGLE)$/i.test(name)
}
function inspect(slow,masked,measure){
 let result=null
 try{
  const ctx=new OffscreenCanvas(320,320).getContext('webgl2',{powerPreference:'high-performance'})
  const id=ctx?.getExtension('WEBGL_debug_renderer_info')
  if(id)result=ctx.getParameter(id.UNMASKED_RENDERER_WEBGL)
  if(ctx&&masked(result)){
   const time=measure(ctx)
   if(time!=null)result=time>slow?'slow':'fast'
  }
  ctx?.getExtension('WEBGL_lose_context')?.loseContext()
 }catch{}
 self.postMessage(result)
}
// This is a small fraction of the per-frame cost of the whole church.
// Check twice after the warm-up. A single delayed frame should not change
// the rendering mode. A worker cannot always create a WebGL canvas.
const limit=23
export function slowCanvas(ctx,result){
 const forced=location.search.includes('beauty')||new URLSearchParams(location.search).has('dual')
 if(!ctx||result===false||forced)return false
 try{
  const id=ctx.getExtension('WEBGL_debug_renderer_info')
  if(!masked(id&&ctx.getParameter(id.UNMASKED_RENDERER_WEBGL)))return false
  ctx.canvas.width=ctx.canvas.height=320
  const ms=measure(ctx)
  if(ms!=null)performance.mark(ms>limit?'adapter-slow':'adapter-fast')
  return ms>limit
 }catch{return false}
}
export const emulated=name=>/llvmpipe|softpipe|swiftshader|software|microsoft basic|lavapipe/i.test(name)
export function checkGraphics(){
 if(location.search.includes('portable'))return true
 if(!window.Worker||!window.OffscreenCanvas)return null
 if(location.search.includes('beauty')||new URLSearchParams(location.search).has('dual'))return false
 return new Promise(resolve=>{
  let worker,url,timer,done=false
  function finish(result){
    if(done)return
    done=true
    clearTimeout(timer)
    worker?.terminate()
    if(url)URL.revokeObjectURL(url)
    if(!result||masked(result))return resolve(null)
    const portable=result==='slow'||emulated(result)
    performance.mark('adapter-'+(portable?'portable':'hardware'))
    resolve(portable)
  }
  try{
    const script=new Blob(['(',inspect.toString(),')(',String(limit),',',masked.toString(),',',measure.toString(),')'],{type:'text/javascript'})
    url=URL.createObjectURL(script)
    worker=new Worker(url)
    worker.onmessage=e=>finish(e.data)
    worker.onerror=e=>{e.preventDefault();finish(null)}
    timer=setTimeout(()=>finish(null),8500)
  }catch{finish(null)}
 })
}
