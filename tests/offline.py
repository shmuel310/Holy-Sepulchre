from views import *
import http.server,threading
# Stream the exact bytes through a single fixture document. Restrict the
# accepted request to this file. No access to neighbours or dependencies.
def primary(p,filename,flags=''):
 class Document(http.server.BaseHTTPRequestHandler):
  def do_GET(self):
   if self.path.split('?')[0]!='/sample.html':
    self.send_error(404)
    return
   self.send_response(200)
   self.send_header('Content-Type','text/html; charset=UTF-8')
   self.send_header('Content-Length',str(Path(filename).stat().st_size))
   self.end_headers()
   with open(filename,'rb') as f:
    while part:=f.read(1048576):self.wfile.write(part)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Document)
 thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
 url='http://127.0.0.1:%d/sample.html'%server.server_port+flags
 try:p.goto(url,wait_until='domcontentloaded',timeout=180000)
 finally:server.shutdown();server.server_close()
 p.context.set_offline(True)
 return url
def lighting_offline(p):
 """Use a pair of real embedded CPU renders to catch detached book assets."""
 import json
 from io import BytesIO
 from PIL import Image,ImageStat
 def wait(expr):
  p.wait_for_function('()=>'+expr,timeout=380000)
 def click(sel):p.locator(sel).first.click()
 p.evaluate("()=>atlas.handle('lighting')")
 p.wait_for_selector('.light-print')
 wait("!document.querySelector('.light-save').disabled&&!document.querySelector('#light-quality').disabled")
 assert p.locator('#light-quality').input_value()=='local'
 before=p.evaluate("async()=>{const out=[];for(const file of ['stone.bin','rt/tree.bin','rt/processor.bin','rt/still.bin','rt/lamps.bin'])out.push((await book.bytes('data/'+file)).byteLength);return out}")
 prev=None
 for mood in (0,2):
  btn='[data-hour="'+str(mood)+'"]'
  click(btn)
  wait("document.querySelector('[data-hour=\\\""+str(mood)+"\\\"]').getAttribute('aria-pressed')==='true'&&!document.querySelector('.trace-go').disabled")
  click('.trace-go')
  wait("!document.querySelector('.light-progress').hidden||!document.querySelector('.light-traced').hidden")
  wait("document.querySelector('.light-progress').hidden")
  note=p.locator('.light-info').text_content()
  assert '4 passes complete'in note,note
  click('.trace-compare')
  wait("!document.querySelector('.light-wipe').hidden")
  with p.expect_download(timeout=66000)as job:click('.light-save')
  with Image.open(BytesIO(Path(job.value.path()).read_bytes()))as im:
   info=json.loads(im.info['Description'].split('reconstruction. ')[1])
   assert info['renderer']=='ThreeRT compact · CPU'and info['mood']==mood and info['samples']==4
   assert 'OpenStreetMap'in im.info['Source']and (info['width'],info['height'])==im.size
   assert min(ImageStat.Stat(im.convert('RGB')).stddev)>4
   assert im.tobytes()!=prev
   prev=im.tobytes()
   print('Embedded CPU',info['id'],mood,im.size,note,flush=True)
 after=p.evaluate("async()=>{const out=[];for(const file of ['stone.bin','rt/tree.bin','rt/processor.bin','rt/still.bin','rt/lamps.bin'])out.push((await book.bytes('data/'+file)).byteLength);return out}")
 assert before==after and min(before)>0,(before,after)
 p.evaluate("()=>atlas.handle('close')")
 wait("!document.querySelector('#modal').open")
 print('Reopened the embedded assets after two transfers',before,flush=True)
def run(b,filename,w,h):
 p=b.new_page(viewport={'width':w,'height':h});p.set_default_timeout(90000)
 if os.getenv('RT_CPU'):
  p.add_init_script("""(()=>{
    Object.defineProperty(navigator,'gpu',{value:undefined})
    Object.defineProperty(navigator,'deviceMemory',{value:8,configurable:true})
    const send=Worker.prototype.postMessage
    Worker.prototype.postMessage=function(msg,...args){
     if(msg?.phase==='start'&&msg.level?.mode==='cpu'){
        msg={...msg,level:{...msg.level,long:240,pixels:38652}}
     }
     return send.call(this,msg,...args)
    }
  })()""")
 errors=[];network=[]
 p.on('console',lambda m:errors.append(m.text[:170]) if m.type=='error' or 'The first detail level' in m.text else None)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda msg:print(msg.type,msg.text[:160],flush=True) if msg.type in ['warning','error'] else None)
 p.on('request',lambda r:network.append(r.url[:75]) if r.url.startswith('http') else None)
 t=time.time()
 # This managed Chromium disallows file navigation, so load the exact HTML
 # into an otherwise empty page. Assert that there are no HTTP dependencies.
 if os.getenv('CHUNKED','1')=='1':
  assert primary(p,filename)==network.pop(0)
 else:
  p.context.set_offline(True)
  p.set_content(Path(filename).read_text(),wait_until='domcontentloaded',timeout=60000)
 print('dom',time.time()-t,p.url,p.evaluate('performance.getEntriesByType("mark").map(m=>[m.name,m.startTime]).slice(0,5)'),flush=True)
 p.wait_for_selector('body.ready,body.fail',state='attached',timeout=90000)
 print('ready',time.time()-t,errors,network,flush=True)
 print('renderer',p.evaluate('''()=>{let w=atlas.ctrl.world
 return [!!w,!!w?.renderer,w?.software,!!w?.portable,w?.objects.length,document.body.className,window.book?.count||Object.keys(window.LOCAL||{}).length]}'''),flush=True)
 assert p.evaluate('!!atlas.ctrl.world')
 p.locator('[data-go="begin"]').click()
 p.wait_for_function('()=>atlas.guide.time>.25',timeout=30000)
 assert p.locator('#modes [aria-pressed=true]').get_attribute("data-go")=="exterior"
 print('visit',p.evaluate('()=>[location.hash,atlas.guide.time,atlas.guide.element.seekable.length]'),flush=True)
 p.evaluate("()=>{atlas.guide.seek(6.5);atlas.handle('explore');atlas.handle('resume')}")
 p.wait_for_function('()=>atlas.guide.time>6.55&&atlas.guide.playing')
 print('resume',p.evaluate('atlas.guide.time'),flush=True)
 p.evaluate("()=>atlas.handle('settings')")
 p.locator('[data-toggle=reduced]').click()
 p.locator('[data-go=close]:visible').first.click()
 p.evaluate("()=>{atlas.settings.reduced=true;atlas.handle('next');atlas.handle('next')}")
 p.wait_for_function('()=>atlas.context.active==="stone-of-unction"&&!atlas.ctrl.locked')
 assert p.locator('#modes [aria-pressed=true]').get_attribute("data-go")=="interior"
 x=p.evaluate('atlas.ctrl.view.eye.x')
 p.keyboard.down('a')
 p.wait_for_function('x=>atlas.ctrl.view.eye.x<x-.10',arg=x,timeout=50000)
 p.keyboard.up('a')
 p.wait_for_timeout(500)
 print('walk',p.evaluate('atlas.ctrl.view.eye.toArray()'))
 p.screenshot(path='tests/offline.png',timeout=30000)
 p.locator('[data-go="photo"]:visible').first.click()
 p.wait_for_function('()=>!!document.querySelector(".imageWrap img")?.naturalWidth')
 p.locator('[data-go=close]:visible').first.click()
 p.locator('[data-go="plan"]:visible').first.click()
 p.locator('.map-tabs [data-layer="helena"]').click()
 p.locator('.map-list [data-place="saint-helena"]').click()
 p.wait_for_function('()=>atlas.context.active==="saint-helena"')
 print('plan jump',p.evaluate('location.hash'),flush=True)
 p.screenshot(path='tests/offline2.png',timeout=30000)
 p.locator('#modes [data-go="rooftop"]').click()
 p.wait_for_function('()=>atlas.context.active==="deir-es-sultan"&&!atlas.ctrl.locked')
 assert p.locator('#modes [aria-pressed=true]').get_attribute("data-go")=="rooftop"
 p.locator('[data-go=script]:visible').first.click()
 p.locator('#modal [data-place="cloister"]').click()
 p.wait_for_function('()=>atlas.context.active==="cloister"&&!atlas.ctrl.locked')
 p.evaluate("()=>w.stream.whenReady()")
 assert p.evaluate("w.stream.stats().loaded.includes('terrace')")
 print('on rooftop',p.evaluate('location.hash'),flush=True)
 p.screenshot(path='tests/offline-roof.png',timeout=30000)
 if os.getenv('EXTENDED'):
  p.evaluate("()=>atlas.handle('routes')")
  assert p.locator('#modal .route-card').count()==int(os.getenv('EXPECTED_TOURS','16'))
  p.locator('[data-tour=north]').first.click()
  assert p.locator('button.itinerary').count()==12
  p.locator('[data-start=north]').click()
  p.wait_for_function('()=>atlas.context.active==="magdalene"&&atlas.guide.time>.1&&!atlas.ctrl.locked')
  p.locator('#now [data-go=next]').click()
  p.wait_for_function('()=>atlas.context.active==="noli-me-tangere"&&atlas.guide.time>.1&&!atlas.ctrl.locked')
  print('guide',p.evaluate('location.hash'),flush=True)
  for section,n in [('facade','931,088'),('shrine','64,458'),('lowdoor','193,232')]:
   p.evaluate('k=>atlas.handle(k)',section)
   p.locator('[data-mode-index="2"]').click()
   p.wait_for_selector('#fit-info')
   p.wait_for_function('()=>Array.from(document.querySelectorAll(".registered img")).every(i=>i.complete&&i.naturalWidth>0)')
   assert n in p.locator('.fit-count').inner_text()
   p.evaluate("()=>atlas.handle('close')")
  print('All three depth comparisons',flush=True)
  p.evaluate("()=>atlas.handle('helena')")
  for study in ('stereo','lidar'):
   p.locator('[data-hl="source"][value="'+study+'"]').click()
   p.wait_for_selector('.hl-view canvas[data-rendered=preview]')
   p.locator('[data-hl=load]').click()
   p.wait_for_selector('.hl-view canvas[data-rendered=full]')
   print('St Helena',study,p.locator('.hl-score').inner_text()[:69],flush=True)
   p.locator('[data-hl=load]').click()
   p.wait_for_selector('.hl-view canvas[data-rendered=preview]')
  p.evaluate("()=>atlas.handle('close')")
  p.evaluate("()=>atlas.handle('timber-door')")
  p.wait_for_selector('.cv-view canvas[data-object=door][data-rendered=full]')
  print('West door surface',flush=True)
  p.evaluate("()=>atlas.handle('close')")
  p.evaluate("()=>atlas.handle('gallery')")
  images=p.locator('.photoTile')
  assert images.count()==681,images.count()
  for j in [0,195,377,563,679]:
   images.nth(j).scroll_into_view_if_needed()
   images.nth(j).locator('img').evaluate('i=>i.decode()')
  print('Gallery passed',images.count(),flush=True)
  images.nth(250).click()
  p.wait_for_function('()=>document.querySelector(".imageWrap img")?.naturalWidth>0')
  print('reference image',p.locator('.imageWrap img').evaluate('im=>[im.alt,im.naturalWidth,im.naturalHeight]'),flush=True)
  p.evaluate("()=>atlas.handle('close')")
 if os.getenv('RT_CPU'):lighting_offline(p)
 print('errors',errors,'network',network,flush=True)
 assert not network and not errors
 p.close()
if __name__=='__main__':
 with sync_playwright() as pw:
  b=browser(pw);run(b,sys.argv[1],1196,764);b.close()
