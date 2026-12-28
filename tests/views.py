from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import sys,time,os
root=Path(os.environ.get('DIST',str(Path(__file__).resolve().parent.parent/'tour/dist')))
def fulfill(route):
 path=urlparse(route.request.url).path.lstrip('/') or 'index.html'
 f=(root/path).resolve()
 if f.is_file() and f.is_relative_to(root):route.fulfill(path=f)
 else:print('missing',path);route.fulfill(status=404,body='404')
def browser(pw):
 return pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
def page_for(b,width,height):
 page=b.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
 page.route("**/*",fulfill)
 page.on('console',lambda msg:print(msg.type,msg.text[:1850],flush=True) if not msg.text.startswith('loading') else None)
 page.on('pageerror',lambda e:print('error',e,flush=True))
 return page

import subprocess,json
Path("tests/ui").mkdir(exist_ok=True)
