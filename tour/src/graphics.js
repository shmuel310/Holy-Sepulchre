// Some software WebGL implementations take several seconds to initialise.
// Check in a worker during the mesh transfer so the visitor can already
// browse the photographs, play the guide, or change rooms on the main thread.
// A null result means that the browser must be checked on the main thread.
function inspect(){
 let result=null
 try{
  const ctx=new OffscreenCanvas(1,1).getContext('webgl2',{powerPreference:'high-performance'})
  const id=ctx?.getExtension('WEBGL_debug_renderer_info')
  if(id)result=ctx.getParameter(id.UNMASKED_RENDERER_WEBGL)
  ctx?.getExtension('WEBGL_lose_context')?.loseContext()
 }catch{}
 self.postMessage(result)
}
export const emulated=name=>/llvmpipe|softpipe|swiftshader|software|microsoft basic|lavapipe/i.test(name)
export function checkGraphics(){
 if(location.search.includes('portable'))return true
 if(!window.Worker||!window.OffscreenCanvas||location.search.includes('beauty')||new URLSearchParams(location.search).has('dual'))return false
 return new Promise(resolve=>{
  let worker,url,timer,done=false
  function finish(result){
    if(done)return
    done=true
    clearTimeout(timer)
    worker?.terminate()
    if(url)URL.revokeObjectURL(url)
    performance.mark('adapter-'+(result?emulated(result)?'software':'hardware':'unknown'))
    resolve(!!result&&emulated(result))
  }
  try{
    const script=new Blob(['(',inspect.toString(),')()'],{type:'text/javascript'})
    url=URL.createObjectURL(script)
    worker=new Worker(url)
    worker.onmessage=e=>finish(e.data)
    worker.onerror=e=>{e.preventDefault();finish(null)}
    timer=setTimeout(()=>finish(null),8500)
  }catch{finish(null)}
 })
}
