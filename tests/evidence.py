"""Test tour-to-atlas navigation and on-demand loading. No outside services."""
from entry4 import production
from views import sync_playwright,root
from pathlib import Path
from urllib.parse import urlsplit
import os,json,sys
shots=Path(os.environ['ATLAS_SHOTS'])if os.environ.get('ATLAS_SHOTS')else None
if shots:shots.mkdir(exist_ok=True,parents=True)
engine=sys.argv[1]if len(sys.argv)>1 else 'chromium'
errors=[]
def snapshot(pg,name):
 if shots:pg.screenshot(path=shots/(engine+'-'+name+'.png'))
def configure(pg):
 pg.set_default_timeout(22000)
 pg.on('pageerror',lambda exc:errors.append(str(exc)))
 pg.on('response',lambda r:errors.append(str(r.status)+' '+r.url[:110])if r.status>=400 else None)
with production()as url, sync_playwright()as pw:
 launch={}
 if engine=='chromium':launch.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-webgl'])
 if engine=='webkit' and 'PLAYWRIGHT_WEBKIT' in os.environ:launch.update(executable_path=os.environ['PLAYWRIGHT_WEBKIT'])
 b=getattr(pw,engine).launch(**launch)
 ctx=b.new_context(viewport={'width':1375,'height':905})
 ctx.route('**/*',lambda r:r.continue_()if r.request.url.startswith((url,'blob:','data:'))else r.abort())
 p=ctx.new_page()
 configure(p)
 p.goto(url+'#saint-helena')
 p.locator('button[data-go=menu]:visible').first.click()
 a=p.locator('.menu-links a.atlas-entry')
 print('menu',a.get_attribute('href'),flush=True)
 assert a.get_attribute('href')=='atlas.html#atlas?at=saint-helena'
 snapshot(p,'menu')
 with p.expect_popup()as new:a.click()
 q=new.value;configure(q)
 q.wait_for_function("()=>!!window.drawIcons&&!!currentDraw&&!raf&&!!surface.naturalWidth")
 print('stop',q.evaluate('[v.plan,v.mode,v.spot,v.visible,cache.size,document.title]'),flush=True)
 assert q.evaluate("v.plan==='helena'&&v.mode==='plan'&&v.spot==='saint-helena'&&!v.visible&&cache.size===0")
 assert q.evaluate("document.querySelectorAll('script[data-src]').length")>=170
 snapshot(q,'landing')
 q.wait_for_timeout(200)
 assert q.locator('#probe').is_visible()
 assert q.locator('#probe a').get_attribute('href')==url+'#saint-helena'
 q.set_viewport_size({'width':1024,'height':750})
 q.wait_for_timeout(110)
 assert q.locator('#probe').is_visible()
 points=q.evaluate("""()=>{const errors=[];let n=0
  for(const id in places){
   if(!readAddress('#atlas?at='+id)||v.mode!=='plan'||!site.loc[v.plan][id]||v.spot!==id)errors.push(id)
   else n++
  }
  readAddress('#atlas?at=saint-helena');restoreAtlas()
  return [n,errors]}""")
 print('all linked stops',points,flush=True)
 assert points==[134,[]]
 q.locator('#points').click()
 q.wait_for_function('()=>whenReady()&&!raf&&currentDraw.alive>0')
 assert q.evaluate("cache.size===3")
 q.locator('#visit').click()
 assert q.locator('.slots a').first.get_attribute('href')==url+'#saint-helena'
 q.close()
 p.goto(url+'#threert-courtyard?zoom=1.8&x=0.42&y=0.58&split=32')
 comparison=p.locator('.proof-atlas')
 comparison.wait_for()
 p.wait_for_timeout(430)
 print('comparison',comparison.get_attribute('href'))
 snapshot(p,'comparison')
 with p.expect_popup()as new:comparison.click()
 q=new.value;configure(q)
 q.wait_for_function('()=>!!window.drawIcons&&lens?.ready&&el("rtLight").naturalWidth===1440')
 print('lens',q.evaluate('[lens.id,lens.wipe,lens.mag,lens.cx,lens.cy,lens.info.drawn]'))
 assert q.evaluate("lens.id==='courtyard'&&lens.wipe===32&&Math.abs(lens.mag-1.8)<.002&&Math.abs(lens.cx-.42)<.002&&Math.abs(lens.cy-.58)<.002&&lens.info.drawn===50981")
 target=q.locator('.lensLinks a').get_attribute('href')
 assert target.startswith(url+'#threert-courtyard?')and 'split=32'in target
 snapshot(q,'paired')
 q.close()
 for key in range(9):
  p.locator('#proof-list').select_option(str(key))
  p.wait_for_function("()=>!document.querySelector('.proof-atlas').hidden")
  value=p.locator('.proof-atlas').get_attribute('href')
  assert value.startswith('atlas.html#atlas?light=')
  print(key,value,flush=True)
  if key==1:assert 'layer='not in value
 p.close()
 q=ctx.new_page();configure(q)
 req=[]
 q.on('request',lambda r:req.append(urlsplit(r.url).path))
 q.goto(url+'atlas.html')
 q.wait_for_function('()=>!!window.drawIcons&&!!currentDraw&&whenReady()&&!raf&&surface.naturalWidth>0')
 print('cold',len(req),q.evaluate('cache.size'),q.evaluate('currentDraw.alive'),flush=True)
 assert len(req)<24 and not any('/rt/'in v or 'panoramas/'in v for v in req)
 assert q.evaluate("cache.size===16&&currentDraw.alive===528116")
 q.evaluate("v.full=true;refresh()")
 q.wait_for_function("()=>whenReady()&&!raf&&currentDraw.alive===7064568")
 q.evaluate('landmarkList()')
 q.locator('[data-example="0"]').click()
 q.locator('#measures').click()
 q.locator('[data-observed]').first.click()
 q.wait_for_selector('.source-entry')
 assert q.locator('.source-entry').count()==10
 q.locator('#closePane').click()
 q.locator('#endRuler').click()
 q.evaluate("pick('ring')")
 q.wait_for_function('()=>whenReady()&&!raf')
 assert q.locator('.quick-rotunda').get_attribute('href')=='rotunda.html'
 assert q.locator('.quick-drum').get_attribute('href')=='drum.html#bay=18&split=0.5'
 q.evaluate("pick('portico')")
 q.wait_for_function('()=>whenReady()&&!raf')
 q.locator('#cameras').click()
 q.wait_for_function('()=>!raf')
 q.evaluate('locate("portico",0)')
 q.wait_for_timeout(350)
 assert q.evaluate("v.selectedCam?.[0]==='portico'&&readAddress(viewCode())")
 q.close()
 p=ctx.new_page();configure(p)
 p.goto(url+'#vault')
 link=p.locator('.vault-register')
 link.wait_for()
 assert link.get_attribute('href')=='rotunda.html#view?camera=onion23'
 assert p.locator('.drum-study').get_attribute('href')=='drum.html#bay=8&split=0.5'
 p.locator('[data-lens="1"]').click()
 assert link.get_attribute('href')=='rotunda.html#view?camera=onion18'
 assert p.locator('.drum-study').get_attribute('href')=='drum.html#bay=11&split=0.5'
 with p.expect_popup()as new:link.click()
 q=new.value;configure(q)
 q.wait_for_function('()=>!!window.imageFit&&loaded&&v.key==="onion18"')
 assert q.evaluate('names.length===13 && camera.matches.length>0')
 print('Rotunda',q.evaluate('[v.key, camera.matches.length]'),flush=True)
 assert q.locator('.links .arcade').get_attribute('href')=='supports.html'
 assert q.locator('#arch').get_attribute('href')=='drum.html#bay=11&photo=1&split=0.5'
 with q.expect_popup()as new:q.locator('#arch').click()
 r=new.value;configure(r)
 r.wait_for_function("()=>loaded&&scene&&lastRender&&!lastRender.fast&&!job&&$('photo').naturalWidth===photo().w")
 assert r.evaluate("v.match&&v.i===10&&v.j===0&&photo().camera==='onion18'&&v.mix===.5")
 assert r.locator('#visit').get_attribute('href')=='./#drum-11'
 assert r.locator('#panorama').get_attribute('href')=='rotunda.html#view?camera=onion18'
 r.close()
 q.close()
 assert p.locator('.arcade-study').get_attribute('href')=='supports.html'
 p.goto(url+'?stills&reduced#dimensions')
 link=p.locator('.dm-supports')
 link.wait_for()
 assert link.get_attribute('href')=='supports.html'
 assert p.locator('.dm-drum').get_attribute('href')=='drum.html#bay=18&split=0.5'
 with p.expect_popup()as new:link.click()
 q=new.value;configure(q)
 q.wait_for_function('()=>!!window.drawIcons && !!active && !busy && v.key==="pair"')
 assert q.evaluate('active.nt===116096 && !local')
 assert q.locator('.navLinks a').get_attribute('href')=='drum.html#bay=18&split=0.5'
 q.click('[data-part="c2"]')
 q.wait_for_function('()=>!!active && !busy && v.key==="c2"')
 assert q.locator('#visit').get_attribute('href')=='./#twin-shafts'
 print('Arcade',q.evaluate('[v.key,active.nt]'),flush=True)
 q.close()
 print('errors',errors,flush=True)
 assert not errors
 b.close()
