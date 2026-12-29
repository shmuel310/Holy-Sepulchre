from views import *
import contextlib,threading,http.server,functools,json
# Use HTTP range support in the production preview for audio tests. Here
# we only measure the main document, geometry and first interactivity.
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def copyfile(self,source,outputfile):
  try:return super().copyfile(source,outputfile)
  except (BrokenPipeError,ConnectionResetError):pass # test page navigated away
 def send_error(self,code,*args):
  print('HTTP',self.path,code)
  return super().send_error(code,*args)
class TestServer(http.server.ThreadingHTTPServer):
 request_queue_size=128
def local():
 server=TestServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
 thread=threading.Thread(target=server.serve_forever,daemon=True)
 thread.start()
 return server,'http://127.0.0.1:'+str(server.server_port)+'/'
def record(p,url,variant,w=1324,h=786):
 page=p.new_page(viewport={'width':w,'height':h})
 page.on('console',lambda m:print(m.type,m.text[:285]) if m.type in ['error','warning'] else None)
 page.on('pageerror',lambda e:print('error',e))
 t=time.time()
 page.goto(url+variant,wait_until='domcontentloaded')
 dom=time.time()-t
 page.wait_for_selector('body.ready,body.fail',state='attached',timeout=90000)
 ready=time.time()-t
 stat=page.evaluate("""()=>{
  const {portable,objects,renderer}=w
  const images=new Set(),buffers=new Set()
  for(let o of objects){
    for(let k in o.geometry.attributes)buffers.add(o.geometry.attributes[k].array)
    buffers.add(o.high.array);buffers.add(o.low.array)
    const {img,detail}=o.material.uniforms
    images.add(img.value);images.add(detail.value)
  }
  const entries=performance.getEntriesByType('resource')
  const MB=x=>+(x/1e6).toFixed(2)
  let times=Object.fromEntries(performance.getEntriesByType('mark').map(q=>[q.name,Math.round(q.startTime)]))
  return {mode:w.software&&portable?'WASM':'WebGL',tri:objects.reduce((q,o)=>q+o.high.count/3,0),textures:images.size,
   images:MB([...images].reduce((p,t)=>p+t.image.width*t.image.height*4,0)),buffers:MB([...buffers].reduce((p,t)=>p+t.byteLength,0)),
   load:MB(entries.reduce((x,v)=>x+v.encodedBodySize,0)),wasm:MB(portable?.memory||0),heap:MB(performance.memory.usedJSHeapSize),
   loaded:Math.round(Math.max(...entries.map(e=>e.responseEnd))),times}
 }""")
 print(variant,w,'dom',round(dom,2),'ready',round(ready,2),json.dumps(stat),flush=True)
 page.close()
if __name__=='__main__':
 server,url=local()
 try:
  with sync_playwright() as pw:
   b=browser(pw)
   for key in sys.argv[1:] or ['?portable','?noaa']:record(b,url,key,int(os.getenv('W','1334')),int(os.getenv('H','856')))
   b.close()
 finally:server.shutdown()
