"""Check the offline updater in a real browser, using only local files.

python tests/edition.py visit.html path/to/holy-sepulchre-small.html
Set SAVE=1 to check the actual download in the chosen temporary directory.
"""
from pathlib import Path
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import hashlib,json,os,shutil,sys,tempfile,threading
from playwright.sync_api import sync_playwright
from reader_assets import check_assets, check_doorway, check_entrances, check_helena

launcher,original=(Path(p).resolve()for p in sys.argv[1:3])
engine=sys.argv[3]if len(sys.argv)>3 else 'chromium'
out=Path(os.getenv('OUT','tests/ui/edition'))
out.mkdir(parents=True,exist_ok=True)
full=original.stat().st_size>1_000_000_000
title='Full'if full else 'Compact'
@contextmanager
def launcher_url():
    # WebKit can exercise the file directly. For managed Chromium profiles,
    # serve just the launcher on loopback. Never serve the selected 5.1 file.
    if engine != 'chromium' and not os.getenv('INLINE'):
        yield launcher.as_uri()
        return

    class Launcher(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            if self.path.partition('?')[0] != '/offline.html':
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Content-Length',str(launcher.stat().st_size))
            self.end_headers()
            with launcher.open('rb') as src:
                shutil.copyfileobj(src,self.wfile,256*1024)

    with ThreadingHTTPServer(('127.0.0.1',0),Launcher) as server:
        thread=threading.Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try:
            yield 'http://127.0.0.1:%d/offline.html'%server.server_port
        finally:
            server.shutdown()
            thread.join()

with launcher_url() as uri,tempfile.TemporaryDirectory(prefix='tour-check-')as temp,sync_playwright()as pw:
    options=dict(downloads_path=temp)
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=[
            '--disable-gpu','--disable-webgl','--disable-background-timer-throttling'])
    if os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=os.getenv('PLAYWRIGHT_'+engine.upper())
    b=getattr(pw,engine).launch(**options)
    p=b.new_page(viewport=dict(width=1366,height=834),accept_downloads=True)
    p.set_default_timeout(90000)
    failures=[]
    p.on('pageerror',lambda e:failures.append(str(e)[:220]))
    def console(message):
        if message.type in ('error','warning'):
            print('console',message.type,message.text[:167],flush=True)
        if message.type=='error' and 'Not allowed to load local resource: blob:' in message.text:
            failures.append(message.text[:167])
    p.on('console',console)
    def block(r):
        url=r.request.url
        if url.startswith(('blob:','data:'))or url.partition('?')[0]==uri:r.continue_()
        else:
            failures.append(url[:120])
            r.abort()
    p.route('**/*',block)
    E=p.evaluate
    def click(s):p.locator(s).first.click(timeout=34000)
    def shot(k):p.screenshot(path=out/(engine+'-'+title+'-'+k+'.jpg'),quality=90,timeout=30000)
    def check(stage):print(engine,title,stage,E('document.title'),failures,flush=True)
    try:
        p.goto(uri+'?portable&eco&reduced',wait_until='domcontentloaded',timeout=260000)
        p.wait_for_selector('#select')
        E('document.fonts.ready')
        shot('landing')
        check('launcher')
        p.locator('#file').set_input_files(dict(name='test.html',mimeType='text/html',buffer=b'bad file'))
        p.wait_for_selector('#status.alert')
        assert 'different size'in p.inner_text('#status')
        def choose():
            p.locator('#file').set_input_files(original)
        choose()
        click('#cancel')
        assert p.locator('#choose').is_visible() and E('!document.querySelector("#save").hasAttribute("href")')
        # Use a sparse file with identical size to exercise digest checking.
        bad=Path(temp)/'changed.html'
        with bad.open('wb')as f:f.truncate(original.stat().st_size)
        p.locator('#file').set_input_files(bad)
        p.wait_for_selector('#status.alert')
        assert 'differs from'in p.inner_text('#status')
        check('wrong size, cancel and altered payload rejected')
        choose()
        p.wait_for_selector('#loaded:visible,#status.alert:visible',timeout=360000)
        assert p.inner_text('#edition')==title+' edition verified',p.inner_text('#status')
        shot('ready')
        check('verified')
        for w,h in [(320,568),(390,844),(760,360),(921,746),(1440,900)]:
            p.set_viewport_size(dict(width=w,height=h))
            assert E('document.documentElement.scrollWidth<=innerWidth+1'),(w,h)
            if w==390:shot('phone')
        p.set_viewport_size(dict(width=1240,height=800))
        if os.getenv('SAVE'):
            expected=p.locator('#save').get_attribute('title').split()[-1]
            with p.expect_download(timeout=360000)as item:click('#save')
            file=item.value.path()
            with file.open('rb')as f:actual=hashlib.file_digest(f,'sha256').hexdigest()
            print('download',file.stat().st_size,actual,flush=True)
            assert actual==expected,(actual,expected)
            item.value.delete()
        click('#open')
        p.wait_for_selector('#stage')
        p.wait_for_selector('body.ready,body.fail',state='attached',timeout=220000)
        assert E('!!window.atlas?.ctrl?.world && !!window.book')
        check_assets(p, Path(__file__).resolve().parents[1] / 'tour/dist')
        print('opened',E('[location.href,document.body.className,atlas.ctrl.world.objects.length,book.entries()]'),flush=True)
        shot('home')
        click('[data-go=begin]')
        p.wait_for_function('()=>atlas.guide.time>.30')
        media=E('''()=>{const a=atlas.guide.element;return [location.hash,atlas.guide.time,atlas.guide.playing,
            a.seekable.length,a.currentTime,a.readyState,a.error?.code??null]}''')
        print('tour',media,flush=True)
        if engine=='chromium':
            assert media[4]>0 and media[5]>=2 and not media[6],media
        if os.getenv('AUDIO'):
            # Decoding the other 32 stops may outlast the first recording.
            # Keep the starting position stable until the resume test begins.
            E('()=>atlas.guide.pause()')
            lengths=json.loads((Path(__file__).resolve().parents[1]/'tour/src/durations.json').read_text())
            stats=E("""async durations=>{
              const ctx=new OfflineAudioContext(1,1,24000)
              let peak=0,quiet=1,delta=0,n=0
              for(const [id,time]of Object.entries(durations)){
                let data=await book.bytes('data/voice/'+id+'.mp3')
                const audio=await ctx.decodeAudioData(data.buffer)
                delta=Math.max(delta,Math.abs(audio.duration-time))
                let v=0
                for(const f of audio.getChannelData(0))v=Math.max(v,Math.abs(f))
                quiet=Math.min(quiet,v);peak=Math.max(peak,v);n++
              }
              return {peak,quiet,delta,n}
            }""",lengths)
            print('decoded narration',stats,flush=True)
            assert stats['quiet']>.04 and stats['delta']<.16 and stats['n']==len(lengths),stats
        E("()=>{atlas.guide.seek(6.5);if(!atlas.guide.playing)atlas.guide.play()}")
        p.wait_for_function('()=>atlas.guide.time>6.55&&atlas.guide.playing')
        E("()=>{atlas.handle('explore');atlas.handle('resume')}")
        assert E('()=>atlas.context.active==="courtyard"&&atlas.guide.position>=6.5')
        p.wait_for_function('()=>atlas.guide.time>6.55&&atlas.guide.playing')
        E("()=>{atlas.settings.reduced=true;atlas.handle('next');atlas.handle('next')}")
        p.wait_for_function('()=>atlas.context.active==="stone-of-unction"&&!atlas.ctrl.locked')
        shot('tour')
        click('[data-go=photo]:visible')
        p.wait_for_function('()=>document.querySelector(".imageWrap img")?.naturalWidth>80')
        shot('photo')
        click('[data-go=close]:visible')
        click('[data-go=plan]:visible')
        click('.map-tabs [data-layer="helena"]')
        click('.map-list [data-place="saint-helena"]')
        p.wait_for_function('()=>atlas.ctrl.state.id==="saint-helena"&&!atlas.ctrl.locked')
        print('plan',E('[location.hash,book.entries()]'),flush=True)
        assert E('w.hasDrum&&!w.drum')
        previous=E('[atlas.context.active,atlas.context.tour]')
        E("()=>atlas.handle('arch-study')")
        p.wait_for_function('()=>atlas.ctrl.state.bay===18&&!atlas.ctrl.locked&&w.drum')
        assert not p.locator('.bay-title a').count()
        shot('arches')
        click('[data-go=arch-original]')
        assert E('!w.drum')
        click('[data-go=arch-estimate]')
        assert E('w.drum')
        click('[data-go=arch-return]')
        p.wait_for_function('()=>!atlas.ctrl.state.bay&&!atlas.ctrl.locked&&!w.drum')
        assert E('[atlas.context.active,atlas.context.tour]')==(previous if previous[1] else ['rotunda',None])
        E("()=>atlas.visit('tomb')")
        p.wait_for_function('()=>atlas.ctrl.state.id==="tomb"&&!atlas.ctrl.locked')
        p.keyboard.press('g')
        p.wait_for_selector('.ray-path')
        p.wait_for_function('()=>!document.querySelector(".trace-go").disabled')
        print('lighting',p.inner_text('.light-info'),flush=True)
        if os.getenv('PRINT'):
            # Use the real packaged program, lights and tree in several
            # small strips. Full dimensions are tested by the plate builder.
            E("""()=>{
                window.strips=[]
                const send=Worker.prototype.postMessage
                Worker.prototype.postMessage=function(m,...a){
                   if(m?.phase==='start'&&m.level?.strips){
                      strips.push([m.level.long,m.level.count,m.level.tilePixels])
                      m={...m,level:{...m.level,pixels:21100,long:185,count:2,tilePixels:5300}}
                   }
                   return send.call(this,m,...a)
                }
            }""")
            p.select_option('#light-quality','studio')
            if os.getenv('FINE_SURFACES'):click('[data-fidelity="1"]')
            click('[data-bounce="1"]')
            click('.trace-go')
            p.wait_for_function('()=>strips.length===1')
            p.wait_for_selector('.light-progress',state='hidden',timeout=360000)
            assert E('strips')==[[3840,16,1250000]]
            assert '2 passes complete' in p.inner_text('.light-info')
            assert p.locator('.light-traced').is_visible()
            if os.getenv('FINE_SURFACES'):
                assert 'Fine surfaces' in p.inner_text('.light-size')
                print('Fine surfaces from local update passed',flush=True)
            print('CPU print strips from offline edition passed',flush=True)
            click('.trace-clear')
            p.select_option('#light-quality','local')
        if os.getenv('RENDER'):
            for setting in (0,1):
                click('[data-bounce="%d"]'%setting)
                click('.trace-go')
                p.wait_for_function('()=>document.querySelector(".light-progress").hidden',timeout=480000)
                note=p.inner_text('.light-info')
                print(setting,note,flush=True)
                assert 'passes complete'in note
            assert p.locator('.ray-paired').is_visible()
            shot('bounce')
        p.keyboard.press('Escape')
        p.wait_for_function('()=>!document.querySelector("#modal").open')
        E("()=>atlas.handle('gallery')")
        p.wait_for_selector('#modal img')
        p.wait_for_function('()=>[...document.querySelectorAll("#modal img")].filter(im=>im.naturalWidth>1).length>3')
        shot('gallery')
        p.keyboard.press('Escape')
        p.wait_for_selector('#modal',state='hidden')
        E("()=>atlas.visit('cupola','terraces',{time:7.5})")
        p.wait_for_function('()=>atlas.context.active==="cupola"&&!atlas.ctrl.locked')
        assert E('atlas.guide.reading&&!atlas.guide.playing')
        assert '#cupola?tour=terraces&at=7.5' in p.url
        assert '2007' in p.inner_text('#captions')
        click('#inspect')
        click('.detail-source[data-image="cupola-screen"]')
        p.wait_for_function('()=>document.querySelector(".lightbox img")?.naturalWidth>100')
        click('.photo-bar [data-detail="1"]')
        click('.detail-pagination [data-detail="2"]')
        click('.detail-source[data-image="cupola-open"]')
        p.wait_for_function('()=>document.querySelector(".lightbox img")?.naturalWidth>100')
        assert '2010' in p.locator('.lightbox img').first.get_attribute('alt')
        p.keyboard.press('Escape')
        p.wait_for_selector('#modal',state='hidden')
        p.keyboard.press('v')
        p.wait_for_selector('.sphere.pan-ready[data-route=terraces][data-id=cupola]')
        assert 'Terraces' in p.text_content('.pan-top .eyebrow')
        print('field guide, credited photographs and panoramic route passed',flush=True)
        E('location.hash="measurements?site=adam&a=0&b=3&view=0"')
        p.wait_for_function('()=>document.querySelector(".lm-status")?.hidden')
        assert p.locator('.lm-photo').evaluate('e=>e.naturalWidth>400')
        click('[data-lm=launch]')
        p.wait_for_function('()=>atlas.ctrl.ruler.active')
        click('.ru-compare')
        assert abs(float(p.locator('#ruler').get_attribute('data-metres'))-2.792)<.001
        click('.ru-source')
        p.wait_for_function('()=>document.querySelector(".lm-status")?.hidden')
        click('[data-lm=pick]')
        p.wait_for_function('()=>document.querySelector(".lm-status")?.hidden')
        click('[data-lm=project]')
        assert p.locator('.lm-dot').count()==2
        assert '83 mm' in p.locator('.lm-depths').inner_text()
        click('[data-lm=launch]')
        p.wait_for_function('()=>atlas.ctrl.ruler.active&&atlas.ctrl.ruler.pair?.cells?.length===2')
        print('Photograph, 3D gate, model reference and full surface ruler passed',flush=True)
        E('location.hash="survey?height=130&span=door&source=plan&layer=both"')
        p.wait_for_selector('.sc-room:not(.sc-pending) .sc-live')
        click('[data-sc=launch]')
        p.wait_for_function('()=>atlas.ctrl.ruler.active && atlas.ctrl.state.level==="edicule"')
        assert abs(E('atlas.ctrl.state.cut')-1.412)<.000001
        assert 1.58<float(p.locator('#ruler').get_attribute('data-metres'))<1.61
        click('.ru-source')
        p.wait_for_selector('.sc-room:not(.sc-pending) .sc-live')
        assert p.locator('.sc-menu select').input_value()=='door'
        print('Edicule plan, second height, cutaway and return passed',flush=True)
        check_doorway(p)
        check_helena(p)
        check_entrances(p)
        check('complete')
        assert not failures,failures
    except Exception:
        # A failed navigation may have destroyed the JavaScript context.
        # Keep the original exception even when a diagnostic cannot run.
        print('failure',p.url,failures,flush=True)
        try:
            print('document',p.title(),E('document.body?.className'),flush=True)
            shot('error')
        except Exception as error:
            print('Page diagnostics unavailable',str(error)[:120],flush=True)
        raise
    finally:b.close()
