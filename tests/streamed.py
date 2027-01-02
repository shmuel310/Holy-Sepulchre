"""Read a local 3D starter. Intercept its network traffic with the checked-in site.
STREAM_HTML=/absolute/path/church-3d.html python tests/streamed.py
"""
from collections import Counter
from pathlib import Path
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import os, shutil, threading
from views import browser, root, sync_playwright
from reader_assets import check_assets, check_doorway, check_entrances, check_helena, check_lamp_views

file = Path(os.environ['STREAM_HTML']).resolve()
engine = os.getenv('ENGINE', 'chromium')
public = 'https://shmuel310.github.io/Holy-Sepulchre/'
errors = []
@contextmanager
def fixture():
    # Avoid base64-encoding the complete HTML and mesh over the Python
    # control pipe on every navigation. Serve only the explicitly selected
    # viewer and data files on loopback. Public URLs stay intercepted.
    class Fixture(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass
        def do_GET(self):
            if self.path.partition('?')[0] == '/church-3d.html':
                f = file
            elif self.path.startswith('/data/'):
                f = (root/self.path[1:]).resolve()
                if not f.is_relative_to((root/'data').resolve()) or not f.is_file():
                    self.send_error(404)
                    return
            else:
                self.send_error(404)
                return
            self.send_response(200)
            if f == file:
                self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(f.stat().st_size))
            self.end_headers()
            with f.open('rb') as source:
                shutil.copyfileobj(source, self.wfile, 256*1024)
    with ThreadingHTTPServer(('127.0.0.1',0), Fixture) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield 'http://127.0.0.1:%d/' % server.server_port
        finally:
            server.shutdown()
            thread.join()

with fixture() as local, sync_playwright() as pw:
    executable = os.getenv('PLAYWRIGHT_'+engine.upper())
    b = browser(pw) if engine == 'chromium' else getattr(pw, engine).launch(executable_path=executable)
    def page(mode='local', width=1366, height=850):
        p = b.new_page(viewport={'width': width, 'height': height})
        poll_limit = int(os.getenv('STREAM_TIMEOUT_MS', '55000'))
        p.set_default_timeout(poll_limit)
        p.on('pageerror', lambda e: errors.append(str(e)))
        if os.getenv('STREAM_VERBOSE'):
            p.on('console', lambda m: print('browser', m.type, m.text[:180], flush=True))
            p.on('requestfailed', lambda r: print('failed', r.url[:150], r.failure, flush=True))
        count = Counter()
        def respond(route, path, headers):
            response = p.request.get(local+path, max_redirects=0, timeout=poll_limit)
            try:
                assert response.status == 200, (path, response.status)
                route.fulfill(response=response, headers=headers)
            finally:
                response.dispose()
        def serve(route):
            url = route.request.url
            if url.partition('?')[0] == local+'church-3d.html' and route.request.resource_type == 'document':
                # Stream the HTML directly instead of marshalling 100 MB through CDP.
                route.continue_()
                return
            if not url.startswith(public+'data/'):
                errors.append('Unexpected URL '+url[:160])
                route.abort()
                return
            name = url[len(public):]
            f = (root/name).resolve()
            if not f.is_relative_to(root.resolve()) or not f.is_file():
                errors.append('Unknown path '+name)
                route.abort()
                return
            count[name] += 1
            headers = {'Access-Control-Allow-Origin': '*'}
            if route.request.resource_type == 'fetch':
                assert 'cookie' not in route.request.headers and 'referer' not in route.request.headers
            if name == 'data/stone.bin':
                if mode == 'offline' and count[name] <= 2:
                    route.abort('internetdisconnected')
                    return
                if mode == 'truncated' and count[name] == 1:
                    route.fulfill(body=b'missing data', headers=headers)
                    return
            if name == 'data/rt/lamps.bin' and mode == 'corrupt' and count[name] <= 2:
                body = f.read_bytes()
                route.fulfill(body=body[:-1]+bytes([body[-1]^1]), headers=headers)
                return
            respond(route, name, headers)
        p.route('http://**/*', serve)
        p.route('https://**/*', serve)
        target = (file.as_uri() if engine != 'chromium' else local+'church-3d.html')
        p.goto(target+'?portable&eco&reduced', wait_until='domcontentloaded')
        p.wait_for_selector('body.ready', state='attached')
        p.wait_for_function("()=>document.querySelector('#rendered').naturalWidth>1000")
        check_assets(p, root)
        return p, count
    def model(p):
        assert p.evaluate('!!window.w && w.objects.length===2333 && !document.body.classList.contains("static")'), (
            p.evaluate('[document.body.className,window.w?.objects.length,document.querySelector("#stream-warning")?.textContent]'),
            errors[:3])
        assert not p.is_visible('#stream-warning')
    p, count = page('truncated')
    model(p)
    assert count == {'data/stone.bin': 2}, count
    print('Verified recovery from truncated mesh', count)
    p.locator('[data-go=begin]:visible').first.click()
    p.wait_for_function('()=>atlas.guide.time>.2 && atlas.guide.playing')
    assert p.evaluate("atlas.context.active==='courtyard'")
    p.evaluate('()=>{atlas.guide.pause();location.hash="cupola?tour=terraces&at=7.5"}')
    p.wait_for_function('()=>atlas.context.active==="cupola"&&!atlas.ctrl.locked')
    assert p.evaluate('atlas.guide.position>=7.49')
    p.evaluate('location.hash="drum-18"')
    p.wait_for_function('()=>atlas.ctrl.state.bay===18&&!atlas.ctrl.locked&&w.drum')
    p.evaluate('location.hash="drum-18?profile=original"')
    p.wait_for_function('()=>atlas.ctrl.state.bay===18&&!atlas.ctrl.locked&&!w.drum')
    p.evaluate('location.hash="tomb"')
    p.wait_for_function('()=>atlas.ctrl.state.id==="tomb"&&!atlas.ctrl.locked')
    p.evaluate('location.hash="panorama-north-roofs?tour=terraces"')
    p.wait_for_selector('.sphere.pan-ready[data-id=north-roofs][data-route=terraces]')
    p.evaluate('location.hash="measurements?site=women&a=0&b=4&view=1"')
    p.wait_for_function('()=>document.querySelector(".lm-status")?.hidden')
    assert p.locator('.lm-photo').evaluate('e=>e.naturalWidth>400')
    assert 'data/landmarks.bin' not in count
    assert p.evaluate("""async()=>{
        const b=await book.bytes('data/rt/architecture.bin')
        return b[0]===31&&b[1]===139&&b.length>160000
    }""")
    assert 'data/rt/architecture.bin' not in count
    p.click('[data-lm=launch]')
    p.wait_for_function('()=>atlas.ctrl.ruler.active')
    assert abs(float(p.locator('#ruler').get_attribute('data-metres'))-1.790)<.001
    p.click('.ru-source')
    p.wait_for_function('()=>document.querySelector(".lm-status")?.hidden')
    p.click('[data-lm=edges]')
    p.wait_for_function('()=>document.querySelector(".lm-status")?.hidden')
    assert p.locator('.lm-lines').is_visible()
    p.click('[data-lm=pick]')
    p.wait_for_function('()=>document.querySelector(".lm-status")?.hidden')
    p.click('[data-lm=project]')
    assert '154 mm' in p.locator('.lm-depths').inner_text()
    assert not any(k.startswith('data/sight/') for k in count)
    p.evaluate('location.hash="survey?height=120&span=middle&layer=both&source=model"')
    p.wait_for_selector('.sc-room:not(.sc-pending) .sc-live')
    assert p.locator('.sc-badge').inner_text()=='0.47 m'
    assert 'data/slices.bin' not in count
    p.click('[data-sc=launch]')
    p.wait_for_function('()=>atlas.ctrl.ruler.active && atlas.ctrl.state.level==="edicule"')
    assert abs(float(p.locator('#ruler').get_attribute('data-metres'))-.473519)<.000003
    check_doorway(p)
    check_helena(p)
    check_entrances(p)
    check_lamp_views(p)
    assert not any(k.startswith('data/elevation/') for k in count)
    assert 'data/helena-reader.bin' not in count
    assert not any(k.startswith('data/doorway/') for k in count)
    print('Courtyard, terraces, Rotunda, Tomb, panorama, measured marks, visible surfaces and Edicule plans',len(count),'requests by path')
    p.close()
    p, count = page('corrupt')
    model(p)
    stats = p.evaluate("""async()=>{
      const path='data/rt/lamps.bin'
      let warning=''
      try{await book.bytes(path)}catch(e){warning=e.message}
      const [a,b]=await Promise.all([book.bytes(path),book.bytes(path)])
      const length=b.length
      structuredClone(a,{transfer:[a.buffer]})
      return [warning,length,a.length,b.length]
    }""")
    assert count['data/rt/lamps.bin'] == 3, count
    assert 'Checksum mismatch' in stats[0] and stats[1] == stats[3] > 0 and stats[2] == 0, stats
    print('Coalesced retry and independent worker transfers', stats)
    p.close()
    p, count = page('offline', 360, 748)
    assert count == {'data/stone.bin': 2}, count
    assert 'internet' in p.inner_text('#stream-warning')
    assert p.is_visible('#stream-warning') and p.evaluate('!window.w')
    for selector in ['[data-retry]','[data-hide]']:
        assert p.locator(selector).evaluate("""e=>{
          const r=e.getBoundingClientRect()
          return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight &&
            document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e
        }""")
    with p.expect_navigation(wait_until='domcontentloaded'):
        p.locator('[data-retry]').click()
    p.wait_for_selector('body.ready', state='attached')
    model(p)
    assert count['data/stone.bin'] == 3, count
    p.close()
    b.close()
    assert not errors, errors[:5]
    print(engine, 'streamed viewer checks passed')
