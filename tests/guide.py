from views import *
import json
with sync_playwright() as pw:
 b=browser(pw)
 page=page_for(b,1160,760)
 page.set_default_timeout(20000)
 page.goto(os.getenv('ADDR','http://localhost:3000/?portable&reduced#stone-of-unction?tour=guide'))
 page.wait_for_selector('body.ready',state='attached',timeout=90000)
 def check(title):
  props=page.evaluate("""()=>{let {guide,context,ctrl}=atlas,a=guide.element
    return [context.active,context.tour,context.saved?.time,guide.time,a.currentTime,a.duration,a.seekable.length,guide.playing,a.paused,ctrl.locked]}""")
  print(title,props,flush=True)
  return props
 page.wait_for_function('()=>atlas.guide.element.readyState>2')
 check('open')
 page.evaluate("()=>{atlas.guide.seek(7.43);atlas.handle('explore')}")
 check('saved')
 page.evaluate("()=>atlas.handle('resume')")
 page.wait_for_timeout(400)
 p=check('restored')
 assert abs(p[3]-7.43)<.035 and abs(p[4]-7.43)<.035
 page.evaluate("()=>atlas.handle('play')")
 page.wait_for_timeout(250)
 page.evaluate("()=>{atlas.handle('plan')}")
 q=check('plan')
 page.wait_for_timeout(550)
 p=check('still paused')
 assert abs(p[4]-q[4])<.04
 page.evaluate("()=>{atlas.panels.close();atlas.handle('exterior')}")
 r=check('exterior')
 page.evaluate("()=>{atlas.visit('rotunda');atlas.handle('resume')}")
 page.wait_for_timeout(500)
 p=check('resumed')
 assert p[4]>7.5 and p[7]
 a,stamp=page.evaluate('''()=>{let a=atlas.guide.element.currentTime
   atlas.handle("explore")
   const t=atlas.context.saved.time
   atlas.handle("interior");atlas.handle("resume")
   return [a,t]}''')
 print('audio before leaving and saved',a,stamp,flush=True)
 assert abs(stamp-a)<.045
 page.wait_for_timeout(500)
 r=check('fast return to same clip')
 assert r[4]>a-.05 and r[7]
 page.evaluate('()=>{atlas.handle("auto");atlas.guide.seek(atlas.guide.element.duration-.14)}')
 page.wait_for_function("()=>atlas.context.active==='calvary'&&atlas.guide.time>.05")
 p=check('advanced')
 assert p[7]
 page.evaluate('()=>{atlas.handle("restart");atlas.handle("cc")}')
 page.wait_for_timeout(230)
 assert page.locator('#captions').is_visible()
 page.evaluate('()=>{atlas.handle("sound");atlas.handle("restart")}')
 assert page.evaluate('atlas.guide.element.muted')
 for audio in page.evaluate('Object.keys(window.LOCAL||{}).filter(k=>k.endsWith(".mp3"))'):pass
 print('Audio timing, pausing, replay, mute, deep links, resume and autoplay OK',flush=True)
 b.close()
