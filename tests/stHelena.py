"""Browser QA for St Helena. Run python tests/stHelena.py chromium|webkit.
ROOM_HTML points to the optional single-file version. Set ROOM_LOCAL=1
to test the fallback without workers. All tour assets are served locally.
"""
from pathlib import Path
from functools import partial
from contextlib import contextmanager
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlsplit,parse_qs
import json,sys,os,math,threading
from playwright.sync_api import sync_playwright

base=Path(__file__).resolve().parents[1]
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
dest=Path(os.getenv('OUT','tests/ui'))
dest.mkdir(exist_ok=True,parents=True)
local=os.getenv('ROOM_LOCAL')
html=Path(os.environ['ROOM_HTML']).resolve() if os.getenv('ROOM_HTML') else None
mode='local' if local else 'offline' if html else 'tour'
prefix=dest/('helena-'+engine+'-'+mode+'-')
@contextmanager
def serve():
    if html:
        # Send exactly one document. Using a loopback origin also permits
        # managed Chromium profiles which restrict direct file URLs.
        class OnlyStudy(SimpleHTTPRequestHandler):
            def log_message(self,*args):pass
            def do_GET(self):
                if urlsplit(self.path).path!='/st-helena.html':
                    return self.send_error(404)
                self.send_response(200)
                self.send_header('Content-Type','text/html;charset=utf-8')
                self.send_header('Content-Length',str(html.stat().st_size))
                self.end_headers()
                with html.open('rb') as f:self.copyfile(f,self.wfile)
        server=ThreadingHTTPServer(('127.0.0.1',0),OnlyStudy)
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:yield 'http://127.0.0.1:%d/st-helena.html'%server.server_port
        finally:server.shutdown();server.server_close()
    else:
        from entry4 import production
        with production() as origin:yield origin+'?eco&portable&reduced'
with serve() as site,sync_playwright() as pw:
    options={}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
            args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    if path:=os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=path
    browser=getattr(pw,engine).launch(**options)
    page=browser.new_page(viewport={'width':1300,'height':930},accept_downloads=True)
    page.set_default_timeout(85000)
    errors=[];requests=[]
    page.on('pageerror',lambda e:(errors.append(str(e)),print('error',str(e)[:255])))
    page.on('request',lambda r:requests.append(r.url)if r.url.startswith('http')else None)
    page.on('response',lambda r:errors.append((r.status,r.url))if r.status>=400 else None)
    page.on('console',lambda s:print('browser',s.text[:175])if s.type=='error'else None)
    if local:page.add_init_script('Object.defineProperty(window,"Worker",{value:undefined})')
    ev=page.evaluate
    def snap(name):
        if not os.getenv('NOSHOT'):
            page.screenshot(path=str(prefix)+name+'.jpg',quality=88)
    def wait(q):page.wait_for_function('()=>('+q+')')
    def state():return ev('({...document.querySelector(".hr")?.dataset})')
    def ready():
        # A resize can queue a fresh draw between Playwright calls. Sample
        # readiness and failure together after two complete layout frames.
        page.evaluate('window.__chapelCheck=null')
        outcome=page.wait_for_function("""()=>{
          const root=document.querySelector('.hr')
          if(!root || root.dataset.ready!=='yes'){
            window.__chapelCheck=null
            return root?.dataset.ready==='error'?
              JSON.stringify([root.dataset,root.querySelector('.hr-alert span')?.textContent]):false
          }
          const tag=[root.dataset.frame,root.dataset.view,root.clientWidth,root.clientHeight].join('/')
          if(window.__chapelCheck?.tag!==tag)
            window.__chapelCheck={tag,start:performance.now(),frames:0}
          const state=window.__chapelCheck
          return ++state.frames>=3&&performance.now()-state.start>=140?'yes':false
        }""").json_value()
        assert outcome=='yes',outcome
    def go(name):
        page.goto(site+name,wait_until='domcontentloaded')
        ready()
    def click(k,again=True):
        page.locator('[data-hr="'+k+'"]').first.click()
        if again:ready()
    def field(k):return page.locator('[data-hr-val="'+k+'"]')
    def status(k):return page.locator('[data-id="'+k+'"]').first.text_content()
    def sel(k,value):
        field(k).select_option(value=str(value))
        ready()
    def slide(k,n):
        field(k).evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}',n)
        ready()
    def saved(selector):
        with page.expect_download() as info:page.locator(selector).click()
        return info.value.path()
    def read(k='download'):return json.loads(saved('[data-hr="'+k+'"]').read_text())
    def clicks(n):
        page.wait_for_function('n=>document.querySelectorAll(".hr-point").length===n',arg=n,timeout=8500)
    def tap(x,y,key='.hr-scene'):
        canvas=page.locator(key)
        canvas.scroll_into_view_if_needed()
        r=canvas.bounding_box()
        page.mouse.click(r['x']+x*r['width'],r['y']+y*r['height'])
    def near(data):
        a,b=data['points']
        assert abs(math.dist(a['xyz'],b['xyz'])-data['span']['metres'])<1.e-8
        for q in [a,b]:
            assert math.dist([u+v for u,v in zip(q['xyz'],[68.328,-5.006,5.622])],q['church'])<1.e-9
    def compare(data):
        other=read()
        near(other)
        assert other['points']==data['points'],(data,other)
        assert other['span']==data['span']
    def shape(w,h):
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(200);ready()
        sizes=ev("""()=>{
          let e=document.querySelector('.hr'),r=e.getBoundingClientRect()
          let misses=[...e.querySelectorAll('button,input,select,canvas')].filter(q=>{
            let a=q.getBoundingClientRect()
            return a.width>0&&(a.right>r.right+2||a.left<r.left-2)
          }).map(q=>q.outerHTML.slice(0,72))
          return [e.clientWidth,e.scrollWidth,document.body.scrollWidth,misses]
        }""")
        assert not sizes[3] and sizes[2]<=w+2 and sizes[1]<=sizes[0]+2,(w,h,sizes)
    try:
        go('#st-helena?at=nw&detail=capital')
        assert state()['maps']=='51'
        assert state()['worker']==('no' if local else 'yes')
        assert state()['detail']=='fine'
        snap('leaf')
        assert not any('helena-stereo' in u or 'helena-lidar' in u for u in requests),requests[-10:]
        tap(.47,.53)
        clicks(1)
        tap(.63,.47)
        clicks(2)
        model=read()
        near(model)
        assert model['method']=='Model' and all(p['pillar']==1 for p in model['points']),model
        tip=model['points'][0]
        print('model',tip['material'],tip['ordinal'],round(model['span']['metres'],4),flush=True)
        click('mode-compare')
        assert state()['counts']=='0/383000',state()
        click('undo')
        slide('split',22)
        click('all')
        tap(.59,.29)
        if page.locator('.hr-point').count()==1:
            page.wait_for_timeout(550)
            if page.locator('.hr-point').count()==1:tap(.5,.32)
        clicks(2)
        mixed=read()
        near(mixed)
        assert mixed['method']=='Mixed sources'and mixed['points'][1]['kind']=='stereo'
        assert mixed['points'][1]['mm']>=0
        print('mixed',mixed['points'][1]['ordinal'],mixed['span']['metres'],flush=True)
        click('clear')
        click('page-section')
        assert state()['height']=='1400'
        click('measure')
        clicks(2)
        pair=read()
        near(pair)
        assert status('span')=='551 mm'and .551<pair['span']['metres']<.552
        report=read('report')
        assert [v['body']['present'] for v in report['columns'][0]]==[36]*4
        assert [v['body']['present'] for v in report['columns'][1]]==[21,14,19,27]
        assert all(64<=len(r[0]['outline'])<=128 for r in report['columns'])
        assert all(abs(r[0]['eastWestM']-pair['span']['metres'])<.00001 for r in report['columns'])
        snap('shaft')
        if not html:
            click('launch',False)
            page.wait_for_selector('body.measuring #ruler')
            wait('document.querySelector("#ruler").dataset.metres')
            assert abs(float(page.locator('#ruler').get_attribute('data-metres'))-pair['span']['metres'])<.000002
            shown=json.loads(saved('#ruler .ru-export').read_text())
            assert shown['evidence']['points']==pair['points'] and 'St Helena'in shown['source']
            snap('ruler')
            page.locator('#ruler .ru-source').click()
            ready()
            compare(pair)
            assert state()['view']=='section'
        click('inspect')
        assert state()['at']=='nw'and state()['counts']=='0/2711072'
        compare(pair)
        snap('hatch')
        click('clear')
        slide('split',93)
        tap(.5,.39)
        page.wait_for_timeout(250)
        assert not page.locator('.hr-point').count(),'Hatching must not select triangle interiors'
        print('shafts, report, hatch and transfer checked',flush=True)
        for w,h in [(375,770),(320,568),(844,390),(920,625)]:
            shape(w,h)
        click('page-section')
        shape(320,568);snap('narrow')
        click('profile-3')
        slide('height',2333)
        click('source-lidar')
        click('beam-ns')
        click('measure')
        chosen=read()
        near(chosen)
        assert all(q['pillar']==4 for q in chosen['points'])
        assert abs(chosen['span']['east'])<.000001
        assert abs(chosen['span']['up'])<.000001
        for q in chosen['points']:assert abs(q['xyz'][1]-2.333)<.000001
        assert 'column=se' in chosen['link'] and 'mm=2333' in chosen['link']
        print('narrow section',status('span'),flush=True)
        if html:
            shape(1160,825)
            go(mixed['link'])
            compare(mixed)
            click('clear')
            assert state()['counts']=='0/2711072'
            sel('pair','both')
            assert state()['counts']=='2711072/3000000'
            click('paint-distance')
            slide('dot',165)
            assert page.locator('.hr-distance').is_visible()
            click('mode-lidar')
            tap(.51,.46)
            clicks(1)
            details=read()
            assert details['points'][0]['kind']=='lidar'
            assert details['points'][0]['mm']>=0
            snap('distance')
            click('mode-model')
            click('surface-ivory')
            click('sun-1')
            canvas=page.locator('.hr-scene')
            canvas.focus()
            frame=int(state()['frame'])
            page.keyboard.press('ArrowRight')
            page.wait_for_timeout(305);ready()
            assert int(state()['frame'])>frame
            page.keyboard.press('Shift+ArrowLeft')
            page.keyboard.press('=')
            page.wait_for_timeout(318);ready()
            d=read()
            assert all(v+'=' in d['link'] for v in ['x','az','zoom','sun','tone','pick']),d['link']
            go(d['link'])
            assert read()['points']==details['points']
            assert read()['link']==d['link']
            page.locator('.hr-scene').press('Home')
            ready()
            click('large')
            page.keyboard.press('Escape')
            ready()
            assert not page.locator('.hr-wide').count()
            assert saved('[data-hr=save]').read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
            assert all(u.split('#')[0]==site for u in requests),requests
            print('saved mixed links, full scans, keyboard, PNG checked',flush=True)
        else:
            assert len([u for u in requests if urlsplit(u).path.endswith('/stone.bin')])==1,requests[-6:]
            shape(1150,815)
            page.goto(site+pair['link']+'&open=1',wait_until='domcontentloaded')
            page.wait_for_selector('body.measuring #ruler')
            page.locator('#ruler .ru-source').click()
            ready();compare(pair)
            page.locator('#modal .bar-text [data-go=studies]').click()
            page.wait_for_selector('#modal[data-page=studies]')
            page.locator('.research-link[data-go="st-helena"]').click()
            ready();snap('room')
            assert state()['at']=='room'
            click('visit',False)
            wait('!document.querySelector("#modal").open')
            print('tour reading, reopen and visit checked',flush=True)
        assert not errors,errors
        print('PASS',mode,engine)
    except Exception:
        print('failed state',state(),ev('document.body.className'),errors[-3:])
        snap('failed')
        raise
    finally:
        browser.close()
