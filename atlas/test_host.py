"""Open a standalone atlas in isolation. Serve one local file, then go offline."""
from contextlib import contextmanager
from http.server import HTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from threading import Thread
import os, sys, shutil
from playwright.sync_api import sync_playwright

browser = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
folder = Path(__file__).resolve().parent
path = Path(os.getenv('ATLAS_PATH',folder/'coverage-map.html')).resolve()

class Serve(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != '/':
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(path.stat().st_size))
        self.end_headers()
        with path.open('rb') as data:
            shutil.copyfileobj(data, self.wfile)

@contextmanager
def offline(touch=False):
    if not path.is_file():
        raise FileNotFoundError(f'Build coverage-map.html or set ATLAS_PATH before running. Missing {path}')
    errors = []
    with HTTPServer(('127.0.0.1',0),Serve) as server, sync_playwright() as pw:
        worker = Thread(target=server.serve_forever,daemon=True)
        worker.start()
        url = f'http://127.0.0.1:{server.server_port}/'
        options = {}
        executable = os.getenv('PLAYWRIGHT_'+browser.upper())
        if browser == 'chromium':
            options['args'] = ['--disable-gpu']
            executable = executable or os.getenv('CHROMIUM') or shutil.which('chromium')
        if executable:
            options['executable_path'] = executable
        instance = getattr(pw, browser).launch(**options)
        try:
            page = instance.new_page(viewport={'width':1360,'height':915},has_touch=touch)
            page.on('pageerror',lambda exc: errors.append(str(exc)))
            def restrict(route):
                if route.request.url.startswith((url,'blob:','data:')):
                    route.continue_()
                else:
                    errors.append(route.request.url[:100])
                    route.abort()
            page.route('**/*',restrict)
            page.set_default_timeout(60000)
            page.goto(url)
            page.context.set_offline(True)
            page.wait_for_function('()=>window.drawIcons && !pending.size && currentDraw && !currentDraw.fast')
            yield page, errors
            assert not errors, errors
        finally:
            instance.close()
            server.shutdown()
            worker.join()
