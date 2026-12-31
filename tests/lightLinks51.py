"""Saved lighting, tour resumption, fixed views and graphics fallback."""
from views import *
from entry4 import production
from pathlib import Path
from PIL import Image,ImageStat
import os,sys,base64,json,time
out=Path('tests/lighting')/os.getenv('OUT','linksA')
out.mkdir(exist_ok=True,parents=True)
window_sizes=[(1366,820),(390,844),(760,375),(320,568),(1024,768)]
if os.getenv('WINDOWS'):window_sizes=[tuple(map(int,s.split('x')))for s in os.environ['WINDOWS'].split()]
with production() as url,sync_playwright() as pw:
 engine=os.getenv('BROWSER','chromium')
 if engine=='chromium':b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 else:b=getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()+'_EXE'))
 try:
  W,H=window_sizes[0]
  p=b.new_page(viewport=dict(width=W,height=H),device_scale_factor=1,has_touch=bool(os.getenv('TOUCH')),accept_downloads=True)
  p.set_default_timeout(185000)
  errors=[];requests=[];online=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda m:print(m.type,m.text[:186],flush=True) if m.type in ['error','warning'] else None)
  p.on('request',lambda r:requests.append(r.url)if '/rt/'in r.url else None)
  p.on('request',lambda r:online.append(r.url)if r.url.startswith('http')else None)
  p.on('response',lambda r:errors.append((r.status,r.url))if r.status>=400 else None)
  def at(*args):print(*args,flush=True)
  def click(sel):p.locator(sel).first.click()
  def press(key):p.keyboard.press(key)
  def shown(sel):p.locator(sel).first.wait_for(state='visible')
  def wait(expr):p.wait_for_function('()=>'+expr)
  def ready(idx):
    wait("""document.querySelector('#proof-list')?.value==='"""+str(idx)+"""'&&document.querySelector('.proof-wait').hidden&&!!document.querySelector('.proof-media img').naturalWidth""")
  def scene(key,mood,ev,tour=''):
    wait("!atlas.ctrl.locked && !atlas.panels.isOpen && atlas.settings.mood==="+str(mood)+" && atlas.settings.adjust==="+str(ev)+" && atlas.ctrl.state.id==="+json.dumps(key))
    result=p.evaluate("[location.hash,atlas.context.tour,atlas.ctrl.state.id,atlas.settings.mood,atlas.settings.adjust,atlas.guide.position,atlas.settings.trace]")
    at('scene',result)
    if tour:assert result[1]==tour
    assert not result[-1]
    return result
  def go(name):p.evaluate("name=>atlas.handle(name)",name)
  def open_at(flags):
    p.goto(url+flags,wait_until='domcontentloaded',timeout=250000)
    p.wait_for_selector('body.ready',state='attached',timeout=300000)
    p.evaluate('document.fonts.ready')
  def only(what):
    bad=[s.split('/')[-1]for s in requests if not s.endswith(what)]
    assert not bad,bad[:4]
  def jump(address):p.evaluate("s=>location.hash=s",address)
  p.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.received=s}}})")
  open_at('?portable&eco&reduced#tomb?tour=inside&at=5.159&light=lamps&ev=-0.4')
  r=scene('tomb',2,-.4,'inside')
  assert abs(r[-2]-5.159)<.13
  assert not p.locator('#still').is_visible()
  assert p.evaluate("w.readyLight&&atlas.ctrl.lightState.mood===2")
  only('lighting.bin')
  go('script')
  shown('a[data-line]')
  link=p.locator('a[data-line]').first.get_attribute('href')
  assert 'light=lamps&ev=-0.4'in link
  click('[data-go=bookmark-save]')
  click('[data-go=copy]')
  wait("!!window.received&&!atlas.panels.isOpen")
  assert 'light=lamps&ev=-0.4'in p.evaluate('received')
  go('proofs')
  ready(1)
  click('[data-proof="2"]')
  ready(2);click('.proof-visit')
  f=scene('courtyard',2,0)
  assert f[0]=='#courtyard?light=lamps'
  go('proofs');ready(2)
  p.select_option('#proof-list','5');ready(5)
  click('.proof-visit')
  assert 'light=sun'in scene('saint-james',1,0)[0]
  go('resume')
  r=scene('tomb',2,-.4,'inside')
  assert abs(r[-2]-5.159)<.13
  go('lighting')
  click('.light-reset')
  wait("!document.querySelector('.light-save').disabled&&atlas.settings.mood===0&&atlas.settings.adjust===0")
  assert p.evaluate('location.hash')=='#tomb?tour=inside&at=5.159'
  press('Escape')
  go('menu');shown('.saved-go')
  assert 'Lamplight -0.4 EV'in p.locator('.saved-go').first.inner_text()
  click('.saved-go')
  r=scene('tomb',2,-.4,'inside')
  assert abs(r[-2]-5.159)<.13
  jump('roofscape?light=sun&ev=1.5')
  scene('roofscape',1,1.5)
  jump('tomb?light=day')
  scene('tomb',0,0)
  for ev in ['Infinity','2.1','0x1','7','-0.01','0&ev=1','0&light=lamps']:
    jump('tomb?light=sun&ev='+ev)
    wait("location.hash==='#tomb'")
    scene('tomb',0,0)
  # Block just one image and confirm that the retry works at the same view.
  blocked=[]
  def once(rule):
    blocked.append(rule.request.url)
    rule.abort()
  p.route('**/data/rt/views/saint-helena-rt.webp',once,times=1)
  go('proofs');ready(1)
  p.select_option('#proof-list','3')
  shown('.proof-wait button')
  assert len(blocked)==1 and p.locator('.proof-download').is_disabled()
  click('.proof-wait button')
  ready(3)
  assert p.locator('.proof-download').is_enabled()
  p.evaluate("""()=>{
    for(const i of [1,0,3,8,5,2,8,6,4])document.querySelector('[data-proof="'+i+'"]').click()
  }""")
  ready(4)
  for i,name in enumerate(['tour','rt']):
    assert p.locator('.proof-media img').nth(i).get_attribute('src').endswith('rotunda-'+name+'.webp')
  press('Escape')
  assert not any(x.endswith(('processor.bin','still.bin','worker.bin','tree.bin','path.bin'))for x in requests)
  requests.clear()
  open_at('?stills&eco&reduced#lighting')
  ready(0)
  assert p.evaluate("document.body.classList.contains('static')")
  p.select_option('#proof-list','8')
  ready(8)
  assert p.locator('.proof-visit').is_hidden()
  p.select_option('#proof-list','2')
  ready(2);click('.proof-visit')
  scene('courtyard',0,0)
  go('lighting');ready(2)
  assert not any(x.endswith(('processor.bin','still.bin','worker.bin','tree.bin','path.bin','lighting.bin'))for x in requests)
  press('Escape')
  requests.clear()
  open_at('?portable&eco&reduced#courtyard?light=__proto__&ev=3.4&trace=1')
  scene('courtyard',0,0)
  assert not requests
  jump('tomb?light=sun&ev=-1.6')
  scene('tomb',0,0)
  assert not requests
  assert not errors,errors[:5]
  at('Passed')
 finally:b.close()
