"""Check return from an interrupted tour without a network or navigation."""
from views import *
out=Path('tests')/os.getenv('OUT','break4')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=browser(pw)
 p=page_for(b,320,627)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:185]) if m.type=='error' or 'Malformed buffer' in m.text else None)
 p.set_default_timeout(45000)
 p.goto('http://localhost:3000/?portable&reduced#stone-case?tour=inside')
 p.wait_for_selector('body.ready,body.fail',state='attached',timeout=90000)
 def click(s):
  print(s,flush=True)
  p.locator(s).first.click()
 p.wait_for_selector('.card-nav')
 p.evaluate('atlas.ctrl.world.stream.whenReady()')
 click('[data-go=section]')
 click('#cut [data-go=lengthwise]')
 p.keyboard.press('l')
 p.wait_for_selector('.slice-resume [data-go=resume]')
 p.keyboard.press('Equal')
 for w,h in [(320,627),(390,844),(660,315),(704,353),(854,403),(768,1024),(1120,735),(1440,920)]:
  p.set_viewport_size({'width':w,'height':h})
  p.wait_for_timeout(430)
  p.keyboard.press('r')
  p.wait_for_timeout(590)
  sel=['.slice-resume button','#cut','#levels','.cut-modes','nav']
  a=p.evaluate("""(q)=>q.map(s=>document.querySelector(s)?.getBoundingClientRect()).filter(Boolean).map(b=>[b.left,b.top,b.right,b.bottom].map(Math.round))""",sel)
  print(w,a,flush=True)
  p.screenshot(path=out/(str(w)+'.png'))
  assert a[0][3]<=a[1][1] or a[0][0]>=a[1][2],a
  assert a[0][1]>=0 and a[1][3]<h
  assert a[0][1]>a[4][3] or a[0][2]<=a[4][0],a
 click('#cut [data-go=survey]')
 assert p.locator('[data-survey=vault]').get_attribute('aria-pressed')=='true'
 click('#layer-key')
 click('.show-shrine')
 assert p.evaluate('atlas.ctrl.state.cleared&&atlas.ctrl.state.lengthwise')
 click('.slice-resume [data-go=resume]')
 p.wait_for_selector('.card-nav')
 assert p.evaluate('location.hash')=='#stone-case?tour=inside'
 assert not errors,errors
 print('Resumed timed stop in place',flush=True)
 b.close()
