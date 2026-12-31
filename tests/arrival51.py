"""Verify the changing landing image, early tour steps and deep links.
Test from the empty cache. A deliberately paused file stands in for a
busy connection. Only the threshold views can be needed on this step.
"""
from views import *
from entry4 import production
import json
engine=os.getenv('BROWSER','chromium')
out=Path('tests/lighting')/os.getenv('OUT','arrival')
out.mkdir(exist_ok=True,parents=True)
with production() as url,sync_playwright() as pw:
 if engine=='chromium':
   b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 else:b=getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()+'_EXE'))
 try:
  def run(case,w,h,link=''):
   p=b.new_page(viewport={'width':w,'height':h},has_touch=w<700)
   p.set_default_timeout(54000)
   errors,requested,queued=[],[],[]
   p.on('pageerror',lambda x:errors.append(str(x)))
   p.on('request',lambda r:requested.append(r.url[len(url):]))
   def hold(route):
    queued.append(route)
   if case in ('early','rotate'):
     p.route('**/data/jerusalem.webp',hold)
     p.route('**/data/stone.bin',hold)
   elif case=='unavailable':
     p.route('**/data/arrival-*.webp',lambda r:r.abort())
   elif case=='lean':
     p.add_init_script("Object.defineProperty(navigator,'connection',{value:{saveData:true}})")
   p.goto(url+('?eco&portable&reduced' if case in ('early','rotate')else'?stills&reduced')+link,wait_until='domcontentloaded')
   def wait(test):p.wait_for_function('()=>{const img=document.querySelector("#rendered");return !!window.atlas&&img.complete&&img.naturalWidth>0&&('+test+')}')
   def image(k):
    wait("img.dataset.view==="+json.dumps(k)+"&&!document.querySelector('#still').hidden")
    return p.evaluate("""()=>{const img=document.querySelector('#rendered'),r=img.getBoundingClientRect()
    return [img.naturalWidth,img.naturalHeight,r.x,r.y,r.width,r.height]}""")
   key=link.split('?')[0][1:]if link else 'upright'if w<=h else 'intro'
   if case=='early':
     home=image(key)
     assert home[:2]==[1526,700],home
     for i in range(300):
       if len(queued)>=2:break
       p.wait_for_timeout(40)
     assert len(queued)==2,[r.request.url for r in queued]
     p.locator('#hero [data-go=begin]').click()
     for i,k in enumerate(['courtyard','portals','stone-of-unction']):
        if i:p.evaluate("atlas.handle('next')")
        frame=image(k)
        assert frame[:2]==[1500,1000] and p.evaluate("atlas.context.active")==k,(frame,k)
        assert not p.evaluate("!!atlas.ctrl.world")
        p.evaluate("atlas.guide.pause()")
        p.screenshot(path=out/(case+'-'+k+'.jpg'),quality=90)
        if i==0:
         high=next(r for r in queued if r.request.url.endswith('jerusalem.webp'))
         high.continue_()
         p.wait_for_function("performance.getEntriesByType('resource').some(r=>r.name.endsWith('jerusalem.webp')&&!r.name.endsWith('arrival-jerusalem.webp'))")
         p.wait_for_timeout(300)
         assert frame==image(k)
     assert all('data/views/'+k+'.webp'in requested for k in ['courtyard','portals','stone-of-unction'])
   elif case=='rotate':
     first=image(key)
     assert first[:2]==[1526,700],first
     p.set_viewport_size(dict(width=390,height=844))
     other=image('upright')
     wait("img.naturalWidth===1472")
     assert image('upright')[2:]==other[2:]
     for r in queued:
       if r.request.url.endswith('jerusalem.webp'):r.continue_()
     p.wait_for_timeout(650)
     assert image('upright')[:2]==[1472,1600]
   elif case=='link':
     assert image(key)[:2]==[1500,1000]
     assert not any(k.startswith('data/arrival-')or k in ['data/jerusalem.webp','data/vertical.webp']for k in requested),requested
   else:
     before=image(key)
     if case=='lean':
       assert before[:2]==[828,900]
       p.wait_for_timeout(430)
       assert 'data/vertical.webp' not in requested
     else:
       wait("img.naturalWidth==="+str(1472 if w<=h else 3270))
       full=image(key)
       assert before[2:]==full[2:],(before,full)
       p.screenshot(path=out/(case+str(w)+'.jpg'),quality=92)
   assert not any('data/rt/'in k for k in requested),requested
   assert not errors,errors
   for r in queued:
     if r.request.url.endswith('stone.bin'):r.abort()
   print(case,w,h,link,'OK',flush=True)
   p.close()
  run('early',1366,820)
  run('rotate',1366,820)
  run('link',390,844,'#tomb?tour=inside')
  run('full',1440,900)
  run('full',390,844)
  run('lean',390,844)
  run('unavailable',820,471)
  print('Passed',engine)
 finally:b.close()
