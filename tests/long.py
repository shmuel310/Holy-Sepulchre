from views import *
out=Path('tests')/os.getenv('OUT','section4')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=browser(pw)
 p=page_for(b,1440,900)
 p.set_default_timeout(32000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:280]) if m.type=='error' else None)
 base='http://localhost:3000/?'+os.getenv('QUERY','portable&reduced')+'#cutaway-lengthwise'
 p.goto(base)
 p.wait_for_selector('body.ready,body.fail',state='attached',timeout=90000)
 p.wait_for_selector('#cut [data-go=lengthwise]')
 def click(sel):p.locator(sel).first.click()
 def snap(key,ms=410):
  p.wait_for_timeout(ms)
  p.screenshot(path=out/(key+'.png'),timeout=65000)
  a=p.evaluate("""()=>[...document.querySelectorAll('#levels,#cut,#cut .cut-modes button,.cut-modes,.section-info')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>[x.className,x.scrollWidth-x.clientWidth])""")
  q=p.evaluate("""()=>[atlas.ctrl.state.level,atlas.ctrl.state.depth,atlas.ctrl.state.cut,atlas.ctrl.state.cleared,atlas.ctrl.world.cuts.mesh.geometry.drawRange.count,atlas.ctrl.world.objects.filter(m=>m.visible&&m.userData.part==='portable').length]""")
  print(key,a,q,flush=True)
  return q
 p.evaluate("atlas.ctrl.world.stream.whenReady()")
 a=snap("start")
 assert a[0]=='edicule' and a[1]==.25 and a[-1]>0
 click('[data-go=labels]')
 click('[data-go=fittings]')
 assert snap("clear",1800)[-1]==0
 r=p.locator('#cut-height')
 r.focus()
 r.press('ArrowLeft')
 assert r.input_value()=='0.2'
 for key,d in [('Home',-1.8),('End',1.8)]:
  r.press(key)
  assert snap(key)[1]==d
 p.evaluate("""()=>{let r=document.querySelector('#cut-height');r.value=.05;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))}""")
 snap('centre')
 click('[data-go=horizontal]')
 assert snap('plan')[-1]==0
 r.focus()
 r.press('ArrowUp')
 assert r.input_value()=='1.3'
 click('[data-go=fittings]')
 assert snap('restored',1701)[-1]>0
 for w,h in [(1280,720),(1024,729),(768,1024),(390,844),(320,627),(854,403),(660,315)]:
  p.set_viewport_size({'width':w,'height':h})
  for k in ['lengthwise','horizontal']:
   click('[data-go='+k+']')
   snap(str(w)+k)
 click('#levels [data-slice=main]')
 assert p.locator('.cut-modes').count()==0
 click('#levels [data-slice=edicule]')
 click('#cut [data-go=survey]')
 click('#modal [data-slice=edicule]')
 assert p.locator('[data-go=horizontal]').get_attribute('aria-pressed')=='true'
 assert not errors,errors
 b.close()
