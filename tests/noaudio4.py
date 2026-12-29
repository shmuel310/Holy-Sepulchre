"""A media output failure after play() resolves must keep both guides usable."""
from views import *
from entry4 import production
def check(browser,url):
 p=browser.new_page(viewport=dict(width=985,height=718))
 p.set_default_timeout(36000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 # Keep real decoders. Record the Audio elements so the test can emulate
 # an output error immediately after real playback starts.
 p.add_init_script("""(()=>{
     const UA=window.Audio
     window.clips=[]
     window.Audio=class extends UA {constructor(...params){super(...params);clips.push(this)}}
     window.fault=()=>{
        const clip=clips.at(-1)
        clip.pause()
        Object.defineProperty(clip,'error',{value:{code:3},configurable:true})
        clip.dispatchEvent(new Event('error'))
     }
 })()""")
 p.goto(url+'?stills&reduced#courtyard?tour=guide',wait_until='domcontentloaded')
 p.wait_for_selector('body.ready',state='attached')
 p.evaluate("if (document.querySelector('#toggleCC').getAttribute('aria-pressed')==='true') atlas.guide.caption()")
 p.locator('#narrate').click()
 p.wait_for_function("atlas.guide.element.currentTime>.2&&atlas.guide.playing")
 p.evaluate('atlas.guide.seek(5.8)')
 p.wait_for_function("atlas.guide.time>5.9")
 past=p.evaluate("()=>{const t=atlas.guide.time;fault();return t}")
 p.wait_for_function("v=>atlas.guide.reading&&atlas.guide.playing&&atlas.guide.time>v+.22",arg=past)
 current=p.evaluate("atlas.guide.time")
 assert current-past<2.9 and p.locator('#captions').is_visible()
 assert p.locator('#toggleCC').is_disabled()
 assert p.locator('#narrate').get_attribute('aria-label')=='Pause reading'
 p.locator('#narrate').click()
 p.evaluate('atlas.guide.seek(7.1)')
 p.locator('#narrate').click()
 p.wait_for_function("atlas.guide.time>7.3 && atlas.guide.reading")
 p.evaluate("""()=>{delete atlas.guide.element.error;atlas.visit('tomb','inside',{initial:true})}""")
 p.wait_for_function("!atlas.guide.reading && !atlas.guide.playing")
 assert p.locator('#toggleCC').is_enabled()
 assert p.locator('#captions').is_hidden()
 print('Caption timing, seeking and stop change passed',past,current,flush=True)
 p.keyboard.press('v')
 p.wait_for_selector('.sphere.pan-ready[data-id=tomb]')
 p.locator('[data-pan=listen]').click()
 p.wait_for_function("clips.length>1&&clips.at(-1).currentTime>.23")
 p.evaluate("clips.at(-1).currentTime=5.8")
 s="parseFloat(document.querySelector('.sphere').style.getPropertyValue('--guide-progress'))"
 p.wait_for_function(s+'>31')
 old=p.evaluate('()=>{const percent='+s+';fault();return percent}')
 p.wait_for_function("n=>"+s+">n+1.6",arg=old)
 assert p.locator('.pan-speech').is_visible()
 p.locator('[data-pan=listen]').click()
 assert p.locator('[data-pan=listen]').get_attribute('aria-label')=='Resume guide'
 p.locator('[data-pan=listen]').click()
 p.wait_for_function("n=>"+s+">n+3.5",arg=old)
 assert p.evaluate(s)<old+35
 print('Panorama reading, pause and resume passed',old,p.evaluate(s),errors,flush=True)
 p.close()
 assert not errors
with production() as url,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 check(b,url)
 b.close()
