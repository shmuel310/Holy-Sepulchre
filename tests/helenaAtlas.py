"""Test exact point links between the evidence atlas and St Helena.
Set HELENA_BOOKS to the directory containing both standalone HTML files.
"""
from pathlib import Path
import os,sys,json,math,threading
from contextlib import contextmanager
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlparse,urlsplit,parse_qs,urljoin
from playwright.sync_api import sync_playwright

folder=os.getenv('HELENA_BOOKS')
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
out=Path(os.getenv('OUT','tests/ui'))
out.mkdir(exist_ok=True,parents=True)
@contextmanager
def serving():
    if not folder:
        from entry4 import production
        with production() as origin:yield origin
        return
    class Local(SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
        def do_GET(self):
            name=urlsplit(self.path).path[1:]
            if name not in ('coverage-map.html','st-helena.html'):return self.send_error(404)
            path=Path(folder,name)
            self.send_response(200)
            self.send_header('Content-Type','text/html;charset=utf-8')
            self.send_header('Content-Length',str(path.stat().st_size))
            self.end_headers()
            with path.open('rb') as f:self.copyfile(f,self.wfile)
    server=ThreadingHTTPServer(('127.0.0.1',0),Local)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:yield 'http://127.0.0.1:%d/'%server.server_port
    finally:server.shutdown();server.server_close()
with serving() as host,sync_playwright() as pw:
    opt={}
    if engine=='chromium':opt.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
        args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    if val:=os.getenv('PLAYWRIGHT_'+engine.upper()):opt['executable_path']=val
    b=getattr(pw,engine).launch(**opt)
    p=b.new_page(viewport={'width':1200,'height':990})
    p.set_default_timeout(155000)
    urls=[];errors=[]
    p.on('pageerror',lambda e:(errors.append(str(e)),print('error',str(e)[:225])))
    p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    p.on('request',lambda r:urls.append(r.url) if r.url.startswith('http')else None)
    def shoot(key):
        p.screenshot(path=out/(key+'-'+engine+'.jpg'),quality=83)
    ev=p.evaluate
    def go(url):
        print(url[:240],flush=True)
        p.goto(url,wait_until='domcontentloaded')
    def read():
        p.wait_for_function('["yes","error"].includes(document.querySelector(".hr")?.dataset.ready)')
        print('reading',ev('[{...document.querySelector(".hr")?.dataset},document.querySelector(".hr-alert span")?.textContent,document.querySelector(".hr-toast")?.textContent]'),flush=True)
        p.wait_for_selector('.hr-atlas',timeout=17000)
        with p.expect_download() as info:p.locator('[data-hr=download]').click()
        data=json.loads(info.value.path().read_text())
        assert [p['key'] for p in data['points']]==['s1n7w','lhg9t']
        assert [p['atlas'] for p in data['points']]==['stereo1.73380','lidar4.106210']
        return data
    try:
        start=host+('st-helena.html' if folder else '?eco&portable&reduced')
        go(start+'#st-helena?at=nw&layer=compare&scan=lidar&both=1&all=1&pick=s1n7w~lhg9t')
        before=read()
        code=urljoin(p.url,p.locator('.hr-atlas').get_attribute('href'))
        assert code.endswith(before['atlas'])
        go(code)
        p.wait_for_function('()=>typeof measure!=="undefined"&&measure.points.length===2&&!measure.loading&&whenReady()&&!raf')
        observed=ev('measure.points.map(p=>[pointCode(p),p.pos,p.d])')
        print('atlas records',observed,flush=True)
        for (code,xyz,d),mark in zip(observed,before['points']):
            assert code==mark['atlas'] and math.dist(xyz,mark['church'])<1e-7,(code,xyz,mark)
            assert abs(mark['mm']-d)<1e-5,(mark,d)
        shoot('from-room')
        p.locator('#measures').click()
        p.wait_for_selector('#toHelena')
        target=urljoin(p.url,p.locator('#toHelena').get_attribute('href'))
        assert 'pick=s1n7w%7Elhg9t' in target and 'frame=1'in target
        shoot('from-atlas')
        go(target)
        after=read()
        assert after['span']==before['span'] and after['points']==before['points']
        assert 'framed=' in after['link'] and 'zoom=' not in after['link']
        assert ev('document.querySelector(".hr").dataset.counts')=='2711072/3000000'
        shoot('returned')
        assert p.locator('.hr-crop').is_visible() and 'crop='in after['link']
        p.locator('[data-hr=undo]').click()
        p.locator('[data-hr=nearest]').click()
        p.wait_for_function('()=>document.querySelector(".hr").dataset.hits==="2"')
        p.wait_for_function('()=>document.querySelector(".hr").dataset.ready==="yes"')
        assert p.locator('.hr-gap').is_visible()
        with p.expect_download() as info:p.locator('[data-hr=download]').click()
        gap=json.loads(info.value.path().read_text())
        assert gap['points'][0]==after['points'][0]
        assert 'swap=1' in gap['link']
        assert gap['points'][1]['kind']=='model'
        assert gap['points'][1]['material']=='helShaft',gap
        assert 42.61<gap['span']['metres']*1000<45.39
        print('model gap',gap['span']['metres']*1000,'mm',gap['points'][1]['ordinal'],flush=True)
        p.locator('.hr-scene').scroll_into_view_if_needed()
        shoot('nearest')
        p.locator('[data-hr=swap]').click()
        p.wait_for_function('()=>document.querySelector(".hr").dataset.ready==="yes"')
        assert ev('document.querySelector(".hr").dataset.counts')=='0/2711072'
        p.locator('[data-hr=restore]').click()
        p.wait_for_function('()=>document.querySelector(".hr").dataset.ready==="yes"')
        assert not p.locator('.hr-crop').is_visible()
        if folder:assert all(urlsplit(u).path in ('/st-helena.html','/coverage-map.html') for u in urls),urls
        assert not errors,errors
        print(engine,'round trip',observed,before['span']['metres'],flush=True)
    except Exception:
        print(p.url,errors[-2:],ev('document.body.innerText.slice(0,340)'))
        shoot('failed')
        raise
    finally:b.close()
