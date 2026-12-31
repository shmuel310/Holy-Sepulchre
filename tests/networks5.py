"""Check both networks, photo links, state restoration, PLY export and responsive layouts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from views import page_for
import os,sys,hashlib,json
out=Path('tests')/os.getenv('CHECK','networks5')
out.mkdir(exist_ok=True,parents=True)
sizes=sys.argv[1:] or ['1440x900','390x844','320x568','667x375','768x1024','900x600','1366x660','1024x768','480x624','560x900','865x432','1920x1080']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1440,900)
 p.set_default_timeout(62000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 url='http://localhost:3000/?reduced&stills'
 if os.getenv('TRY_AGAIN'):
  p.route('**/plans/points-john.bin',lambda r:r.abort(),times=1)
 p.goto(url+'#chapel-points',wait_until='domcontentloaded',timeout=128000)
 def ready(room):
  p.wait_for_selector('.survey-rooms[data-ready="'+room+'"]')
  p.wait_for_selector('.camera-photo:not(.pending):not(.absent) img[src]')
  p.wait_for_function('()=>document.querySelector(".camera-photo img")?.naturalWidth>0')
  p.wait_for_timeout(180)
 def action(q):
  p.locator(q).first.click(timeout=33000)
 def choose(which):
  p.locator('.camera-toolbar select').select_option(which)
  ready(which)
 def mode(which):
  action('[data-projection="'+which+'"]')
  p.wait_for_selector('.survey-rooms[data-mode="'+which+'"]')
  p.wait_for_timeout(157)
 def check(k,snap=True):
  result=p.evaluate("""()=>[...document.querySelectorAll('#modal,.sheet,.modal-scroll,.camera-work,.camera-main,.camera-stage,.camera-toolbar,.camera-aside,.camera-entry,.camera-flags,.camera-source,.camera-stats,.camera-rights,.camera-step,.camera-count,.camera-guide')].filter(e=>e.scrollWidth-e.clientWidth>2).map(e=>[e.className,e.clientWidth,e.scrollWidth])""")
  if result:errors.append([size,k,result]);print('overflow',errors[-1])
  if snap and not os.getenv('NOSHOT'):p.screenshot(path=str(out/(size+'-'+k+'.jpg')),quality=88,timeout=54000)
 def top():
  p.locator('.survey-rooms').evaluate('e=>e.scrollTop=0')
 def save(room):
  with p.expect_download() as download:action('#save-room')
  path=download.value.path();file=path.read_bytes()
  header,data=file.split(b'end_header\n',1)
  n=5935 if room=='john' else 2290
  assert len(data)==n*21 and ('element vertex '+str(n)).encode() in header and b'CC BY-SA 4.0' in header
  ref=Path('tests/points')/(room+'.ply')
  if ref.is_file():assert ref.read_bytes()==file,(room,len(file),ref.stat().st_size)
  print(room,'PLY',len(file),hashlib.sha256(file).hexdigest()[:16],flush=True)
 def digest():
  return p.locator('.camera-stage canvas').evaluate("c=>c.toDataURL('image/jpeg',.35).slice(-10000)")
 if os.getenv('TRY_AGAIN'):
  retry=p.locator('.camera-status button')
  retry.wait_for(state='visible')
  assert retry.is_enabled()
  action('.camera-status button')
 ready('john')
 if os.getenv('TRY_AGAIN'):
  p.route('**/photos/*.webp',lambda r:r.abort(),times=1)
  mode('pair')
  action('[data-lens=next]')
  retry.wait_for(state='visible')
  assert retry.is_enabled()
  action('.camera-status button')
  ready('john')
  assert not retry.is_visible()
  action('[data-lens=prev]');ready('john')
  mode('orbit')
 canvas=p.locator('.camera-stage canvas')
 dots=p.locator('#net-dots')
 for i,size in enumerate(sizes):
  w,h=map(int,size.split('x'))
  p.set_viewport_size({'width':w,'height':h})
  for r in ['john','james']:
   choose(r);mode('orbit');top();p.wait_for_timeout(145);check(r)
   assert p.locator('.camera-source select option').count()==(17 if r=='john' else 25)
   assert p.locator('.camera-stage canvas').bounding_box()['width']>=250
   if i==0:
    before=digest()
    canvas.focus();p.keyboard.press('ArrowLeft');p.wait_for_timeout(180)
    assert digest()!=before
    p.keyboard.press('Home')
    action('#net-show');action('#net-this');p.wait_for_timeout(142)
    check(r+'-isolated')
    action('#net-this');action('#net-show');action('#net-all')
    assert ('5,935' if r=='john' else '2,290') in p.locator('.camera-count').inner_text()
    action('[data-lens=fit]')
    p.wait_for_timeout(191)
    check(r+'-fit')
    canvas.press('PageDown')
    assert 'Point ' in p.locator('#point-info').inner_text()
    canvas.press('PageUp')
    canvas.press('Home')
    action('#net-all')
    assert not p.locator('[data-lens=fit]').is_visible()
    action('[data-lens=plus]');action('[data-lens=minus]');action('[data-lens=reset]')
   mode('plan');check(r+'-plan',i<3)
   mode('pair');check(r+'-projection',i<3)
   if i==0:
    before=digest()
    dots.uncheck();p.wait_for_timeout(198)
    assert before!=digest()
    dots.check();p.wait_for_timeout(115)
    canvas.press('PageDown')
    v=p.locator('#point-info').inner_text()
    assert 'Point ' in v
    canvas.press('PageDown')
    assert p.locator('#point-info').inner_text()!=v
    canvas.press('PageUp')
    assert p.locator('#point-info').inner_text()==v
    canvas.press('Enter')
    assert p.locator('#point-info').inner_text()==v
    assert p.locator('.survey-rooms').get_attribute('data-mode')=='orbit'
    assert 'Point ' in p.locator('#point-info').inner_text()
    p.wait_for_timeout(193);check(r+'-rays')
    save(r)
    mode('pair');action('.camera-photo')
    p.wait_for_selector('#modal[data-page=photo]')
    action('[data-go=resume-room]');ready(r)
    assert p.locator('.survey-rooms').get_attribute('data-mode')=='pair'
    action('[data-go=match-room]')
    p.wait_for_selector('.paired-pane[data-ready="'+r+'-hall"]')
    action('[data-go=resume-room]');ready(r)
    for key in ['prev','next']:
     action('[data-lens="'+key+'"]');ready(r)
    p.locator('.camera-source select').select_option('0')
    ready(r)
    assert not p.locator('[data-go=match-room]').is_visible()
    action('.camera-guide summary');check(r+'-detail');action('.camera-guide summary')
   if i in (1,2):
    p.locator('.camera-step').scroll_into_view_if_needed();check(r+'-controls')
  print(size,'OK',flush=True)
 p.evaluate("location.hash='chapel-views-james-pulpit'")
 p.wait_for_selector('.paired-pane[data-ready="james-pulpit"]')
 action('[data-go=chapel-points]');ready('james')
 assert p.locator('.camera-photo').get_attribute('data-image')=='james-pulpit'
 action('[data-go=back-to-pair]')
 p.wait_for_selector('.paired-pane[data-ready="james-pulpit"]')
 for k in ['john','james']:
  p.evaluate("s=>location.hash='points-'+s",k)
  ready(k)
  if os.getenv('ALL_IMAGES'):
   count=p.locator('.camera-source select option').count()
   for i in range(count):
    p.locator('.camera-source select').select_option(str(i))
    ready(k)
    assert p.locator('.camera-source select').input_value()==str(i)
   print('all source views OK',k,count)
 action('[data-go=drawing-parvis]') if p.locator('[data-go=drawing-parvis]').is_visible() else (action('.camera-guide summary'),action('[data-go=drawing-parvis]'))
 p.wait_for_selector('#modal[data-page=facade]')
 action('[data-go=resume-room]');ready('james')
 action('.camera-entry')
 p.wait_for_function("()=>location.hash.includes('saint-james')&&!document.querySelector('#modal').open")
 print('errors',errors[:12],flush=True)
 assert not errors
 b.close()
