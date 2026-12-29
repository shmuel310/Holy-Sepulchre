from views import *
import os
out=Path('tests/ui')
tag=os.environ.get('LABEL','ph3')
mode=os.environ.get('MODE','stills')
route=os.environ.get('ITINERARY','complete')
out.mkdir(exist_ok=True)
targets=os.environ.get('LOOK','courtyard stone-of-unction tomb magdalene prison-grille noli-me-tangere rotunda pipe-organ portals roofscape').split()
sizes=os.environ.get('SIZES','390x844,320x652,540x720,766x375').split(',')
text=Path('tour/src/durations.json').read_text()
with sync_playwright() as pw:
 b=browser(pw)
 pg=page_for(b,390,844)
 pg.set_default_timeout(110000)
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto('http://localhost:3000/?'+mode+'&reduced#courtyard?tour=complete',wait_until='domcontentloaded')
 pg.wait_for_selector('body.ready',state='attached',timeout=177000)
 pg.evaluate('document.fonts.ready')
 pg.evaluate('atlas.settings.cc=true;atlas.settings.muted=true')
 for g in sizes:
  w,h=map(int,g.split('x'))
  pg.set_viewport_size(dict(width=w,height=h));pg.wait_for_timeout(181)
  for id in targets:
   pg.evaluate("([k,r])=>{atlas.visit(k,r,{initial:true});atlas.guide.pause();atlas.guide.seek(.24)}",[id,route])
   if mode=='stills':pg.wait_for_function("()=>document.getElementById('rendered').complete&&document.getElementById('rendered').naturalWidth>0")
   else:pg.evaluate("()=>atlas.ctrl.world.stream.whenReady()")
   pg.wait_for_timeout(424)
   r=pg.evaluate("""()=>{
   let Q=s=>document.querySelector(s),B=s=>Q(s).getBoundingClientRect()
   let a=B('#now'),d=B('#captions'),m=B('#modes'),r=B('#rail'),p=B('#rendered'),t=atlas.ctrl.world?.camera?.projectionMatrix.elements
   let centre=t?[Math.round((1-t[8])*innerWidth/2),Math.round((1+t[9])*innerHeight/2)]:[Math.round(p.left+p.width/2),Math.round(p.top+p.height/2)]
   return [Math.round(a.top),Math.round(d.bottom),Math.round(d.top),Math.round(m.bottom),centre,Math.round(r.bottom),Q('#captions').hidden,Math.round(a.right),Math.round(a.bottom)]
   }""")
   if h>=w and w<=720:
      assert r[7]<=w+2 and r[8]<=h+1 and r[0]>r[3],(g,id,r)
      if not r[6]:assert r[0]>r[1] and r[3]<r[4][1]<r[2],(g,id,r)
   print(g,id,r,flush=True)
   if g==sizes[0] or os.getenv('ALL_SIZES') or id in ('courtyard','prison-grille','magdalene'):pg.screenshot(path=out/(tag+'-'+g+'-'+id+'.png'))
  if g==sizes[0]:
   pg.locator('#now button[data-go=minimize]').click();pg.wait_for_timeout(353)
   assert pg.locator('#now.compact').count()
   pg.screenshot(path=out/(tag+'-'+g+'-compact.png'))
   pg.locator('#now button[data-go=explore]').click();pg.wait_for_timeout(314)
   assert not pg.locator('#now.card').count()
   pg.screenshot(path=out/(tag+'-'+g+'-free.png'))
 assert not errors,errors
 pg.close()
 b.close()
