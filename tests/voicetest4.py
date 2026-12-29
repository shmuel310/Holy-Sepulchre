"""Check decoding, seeking and playback in the actual guide on all voiced stops."""
from views import *
from entry4 import production
import json,collections
times=json.loads(Path('tour/src/durations.json').read_text())
assert len(times)==33
with production() as url,sync_playwright() as pw:
 for name in sys.argv[1:] or ['chromium']:
    opts={}
    if name=='webkit' and os.getenv('WEBKIT_EXE'):opts['executable_path']=os.getenv('WEBKIT_EXE')
    b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu']) if name=='chromium' else getattr(pw,name).launch(**opts)
    print(name,b.version,flush=True)
    p=b.new_page(viewport=dict(width=960,height=702))
    p.set_default_timeout(24000)
    errors=[];warnings=collections.Counter()
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    def console(msg):
        if msg.type in ('error','warning'):
            category=msg.text.split('blob:')[0][:57]
            if not warnings[category]: print(category,msg.text[:410],flush=True)
            warnings[category]+=1
    p.on('console',console)
    p.goto(url+'?reduced&stills#courtyard?tour=guide',wait_until='domcontentloaded')
    p.wait_for_selector('body.ready',state='attached')
    p.evaluate("""()=>{
      const a=atlas.guide.element
      window.failedDecodes=[]
      a.addEventListener('error',()=>window.failedDecodes.push([atlas.guide.key,a.error?.message,a.error?.code]))
      a.muted=true
    }""")
    print('supported',p.evaluate("atlas.guide.element.canPlayType('audio/mpeg')"),flush=True)
    for id,expected in times.items():
        try:
            p.evaluate("id=>atlas.visit(id,null,{initial:true})",id)
            p.wait_for_function("t=>{const a=atlas.guide.element;return !a.error && a.readyState>1 && Math.abs(a.duration-t)<0.13}",arg=expected)
            p.locator('#narrate').click()
            p.wait_for_function("()=>{const a=atlas.guide.element;return a.readyState>=2&&!a.paused&&a.currentTime>=.1&&!a.error}")
            p.evaluate("atlas.guide.seek(1.5)")
            p.wait_for_function("()=>{const a=atlas.guide.element;return a.currentTime>=1.58&&!a.seeking&&!a.paused}")
            p.evaluate("atlas.guide.pause()")
            check=p.evaluate("""()=>{let a=atlas.guide.element;return [atlas.context.active,a.duration,a.currentTime,a.seekable.length,a.error?.code,a.currentSrc.startsWith('blob:')]}""")
            print(id,*check[1:],flush=True)
            assert id==check[0]and abs(check[1]-expected)<.13 and check[2]>=1.5 and check[3]and check[4] is None and check[5]
        except:
            print(id,p.evaluate('()=>{const a=atlas.guide.element;return [a.readyState,a.error?.code,a.currentSrc,a.paused,a.currentTime,a.duration,atlas.guide.playing,failedDecodes]}'),flush=True)
            raise
    assert not p.evaluate('failedDecodes')
    print('verified',len(times),'recordings','errors',errors,'warnings',dict(warnings),flush=True)
    assert not errors
    b.close()
