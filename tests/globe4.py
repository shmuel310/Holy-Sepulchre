"""Check equirectangular controls, turntable focus, accessibility, and image availability."""
from views import *
from loading import local
import json,subprocess
srv,url=local()
key=os.getenv('OUT','globe4')
out=Path('tests')/key;out.mkdir(exist_ok=True,parents=True)
errors=[]
def settle(t=230):
 p.wait_for_timeout(t)
def snap(name):
 p.screenshot(path=out/(name+'.jpg'),quality=89)
def act(k):
 p.locator('.sphere [data-pan="'+k+'"]').first.click()
def show(k):
 p.evaluate("k=>location.hash='panorama-'+k",k)
 p.wait_for_selector('.sphere.pan-ready[data-id="'+k+'"]',state='attached')
 settle(248)
def ready():
 p.wait_for_selector('.sphere.pan-ready',state='attached')
 settle(249)
def record(s):
 print(s,flush=True)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'] if not os.getenv('GL') else ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  p=b.new_page(viewport={'width':1440,'height':900},has_touch=True,device_scale_factor=1)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
  p.on('console',lambda c:record(c.text[:152])if c.type=='error'else None)
  p.set_default_timeout(15000)
  p.goto(url+('?reduced&stills&dual' if os.getenv('GL') else '?reduced&stills'),wait_until='domcontentloaded')
  p.wait_for_selector('body.ready',state='attached')
  p.evaluate('document.fonts.ready')
  settle()
  snap('hero')
  if os.getenv('GL'):
   for k in 'courtyard rotunda tomb'.split():
    show(k);record((k,p.locator('.pan-frame').get_attribute('data-backend')));snap('base-'+k)
   p.evaluate("document.querySelector('.pan-frame canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
   p.wait_for_selector('.pan-ready .pan-frame[data-backend=cpu]')
   settle();snap('restore')
  else:
   p.locator('#open-sphere').click();ready()
   snap('base-courtyard');record(p.locator('.pan-frame').get_attribute('data-backend'))
   act('index');snap('menu')
   p.locator('[data-pan=select][data-id=rotunda]').click()
   ready();snap('base-rotunda')
   p.keyboard.press('ArrowUp');settle();snap('tilt')
   act('listen');settle(853);snap('play')
   record(p.locator('.pan-speech').text_content())
   act('next');ready();snap('edicule')
   p.keyboard.press('Escape')
   for w,h,k,i in [(1440,900,'tomb',0),(390,844,'chapel-of-the-angel',1),(320,568,'portals',0),(568,320,'calvary',0),(844,390,'stone-of-unction',1),(768,1024,'rotunda',2)]:
    tag=str(w)+'x'+str(h)
    p.set_viewport_size({'width':w,'height':h})
    p.evaluate("k=>atlas.visit(k,'guide',{initial:true})",k)
    settle(450);snap(tag+'-guide')
    p.locator('#open-sphere').click();ready()
    assert p.locator('.sphere').get_attribute('data-id')==k,k
    snap(tag+'-view')
    if k=='tomb':snap('base-tomb')
    act('about');settle();snap(tag+'-text')
    p.locator('[data-pan=target]').nth(i).click()
    settle();snap(tag+'-target')
    record((tag,k,p.locator('.pan-pin').bounding_box(),p.locator('.pan-note').bounding_box()))
    p.keyboard.press('Escape')
    act('index');settle();snap(tag+'-index')
    p.keyboard.press('Escape')
    act('clean');settle();snap(tag+'-clean')
    p.keyboard.press('Escape')
    p.locator('.sphere .modal-close').click()
    assert not p.locator('#modal').is_visible()
  b.close()
finally:
 srv.shutdown();record(errors[:12]);assert not errors
