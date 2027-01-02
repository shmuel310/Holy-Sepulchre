"""Browser QA for south elevation. Run python tests/portals.py chromium|webkit.
PARVIS_HTML points to the optional single-file version. Set PARVIS_LOCAL=1
to test the fallback without workers. All tour assets are served locally.
"""
from pathlib import Path
from functools import partial
from contextlib import contextmanager
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlsplit,parse_qs,urljoin
import json,sys,os,math,threading
from playwright.sync_api import sync_playwright

base=Path(__file__).resolve().parents[1]
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
dest=Path(os.getenv('OUT','tests/ui'))
dest.mkdir(exist_ok=True,parents=True)
local=os.getenv('PARVIS_LOCAL')
html=Path(os.environ['PARVIS_HTML']).resolve() if os.getenv('PARVIS_HTML') else None
mode='local' if local else 'offline' if html else 'tour'
prefix=dest/('pv-'+engine+'-'+mode+'-')
@contextmanager
def serve():
    if html:
        # Send exactly one document. Using a loopback origin also permits
        # managed Chromium profiles which restrict direct file URLs.
        class OnlyStudy(SimpleHTTPRequestHandler):
            def log_message(self,*args):pass
            def do_GET(self):
                if urlsplit(self.path).path!='/portals.html':
                    return self.send_error(404)
                self.send_response(200)
                self.send_header('Content-Type','text/html;charset=utf-8')
                self.send_header('Content-Length',str(html.stat().st_size))
                self.end_headers()
                with html.open('rb') as f:self.copyfile(f,self.wfile)
        server=ThreadingHTTPServer(('127.0.0.1',0),OnlyStudy)
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:yield 'http://127.0.0.1:%d/portals.html'%server.server_port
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
    page.set_default_timeout(190000)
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
    def btn(id):return page.locator('[data-pv="'+id+'"]')
    def el(id):return page.locator('[data-pv-text="'+id+'"]')
    def field(id):return page.locator('[data-pv-field="'+id+'"]')
    canvas=page.locator('.pv-stage canvas')
    def ready(layer):
        wait('document.querySelector(".pv canvas")?.dataset.quality==="full"&&document.querySelector(".pv canvas").dataset.layer==="'+layer+'"&&!document.querySelector("[data-pv=save]").disabled')
        page.wait_for_timeout(350)
        print(layer,el('status').text_content()[:50],flush=True)
    page.set_default_timeout(190000)
    def loaded(count):
        page.wait_for_function("n=>document.querySelectorAll('.pv-end').length===n",arg=count)
    def go(query,layer):
        page.goto(site+'#portals-study?'+query,wait_until='domcontentloaded')
        ready(layer)
    def download(locator):
        with page.expect_download() as report:locator.click()
        return report.value.path()
    def data():
        return json.loads(download(btn('data')).read_text())
    def verify(record):
        d=math.dist(*(p['xyz']for p in record['points']))
        assert abs(d-record['measurement']['distance'])<1e-7
        return d
    def testRuler(pair,name='ruler'):
        btn('launch').click()
        page.wait_for_selector('body.measuring #ruler')
        wait('document.querySelector("#ruler").dataset.metres')
        n=float(page.locator('#ruler').get_attribute('data-metres'))
        assert abs(n-verify(pair))<.000002,(n,pair['measurement'])
        report=json.loads(download(page.locator('#ruler .ru-export')).read_text())
        assert report['evidence']['points']==pair['points']and 'façade'in report['source']
        visible=ev("""()=>Array.from(document.querySelectorAll('#ruler .ru-end')).map(el=>{
            if(el.hidden)return null
            const b=el.getBoundingClientRect()
            return [b.x+b.width/2,b.y+b.height/2]
        })""")
        assert len(visible)==2 and all(visible) and math.dist(*visible)>70,visible
        # Check the rendered stone beyond the overlay. A clear line on a
        # blank patch of foreground can give the right distance and still
        # hide the architecture being measured.
        if name.startswith('ruler-detail'):
            from PIL import Image,ImageStat
            from io import BytesIO
            page.wait_for_timeout(750)
            shot=Image.open(BytesIO(page.screenshot())).convert('L')
            x,y=map(lambda q:q//2,shot.size)
            patch=shot.crop((x-280,y-230,x+280,y+165))
            st=ImageStat.Stat(patch)
            print('central brightness and contrast',st.mean[0],st.stddev[0],flush=True)
            assert st.stddev[0]>10 and st.mean[0]>38
            assert report['evidence']['near']==pair['near'] and pair['near']>.045
        snap(name)
        page.locator('#ruler .ru-source').click()
        loaded(2)
        assert data()['points']==pair['points']
        print('3D ruler and return',n,flush=True)
    def fit():
        assert ev("document.documentElement.scrollWidth<=innerWidth+1")
        assert ev("document.querySelector('.pv').scrollWidth<=document.querySelector('.pv').clientWidth+1")
    def clickUV(rx,ry):
        b=canvas.bounding_box()
        canvas.click(position={'x':b['width']*rx,'y':b['height']*ry})
    def sequence():return int(canvas.get_attribute('data-sequence')or 0)
    def settled(n):
        page.wait_for_function("n=>{const c=document.querySelector('.pv-stage canvas');return +c.dataset.sequence>n&&c.dataset.quality==='full'}",arg=n)
    try:
        if not html:
            go('page=stone&finish=depth&frame=1&pick=portico0.7~portico4.115406','depth')
            loaded(2)
            pair=data()
            points=pair['points']
            assert points[1]['triangle']==119695 and abs(points[1]['signed']+15.3)<1e-5
            verify(pair)
            snap('from-atlas')
            target=urljoin(page.url,page.locator('.pv [data-pv-link=atlas]').get_attribute('href'))
            assert target.endswith(pair['atlas'])
            assert sum(urlsplit(url).path.endswith('/stone.bin')for url in requests)<=1
            page.goto(target,wait_until='domcontentloaded')
            wait('typeof measure!=="undefined"&&measure.points.length===2&&!measure.loading&&whenReady()&&!raf')
            actual=ev('measure.points.map(p=>[pointCode(p),p.pos,p.d])')
            for (code,xyz,d),p in zip(actual,points):
                assert code==p['atlas'] and math.dist(xyz,p['xyz'])<1e-7
                assert abs(d-p['signed'])<1e-6,(d,p['signed'])
            page.locator('#measures').click()
            page.wait_for_selector('#toEntrance')
            new=urljoin(page.url,page.locator('#toEntrance').get_attribute('href'))
            assert 'frame=1'in new and 'portico4.115406'in new
            snap('readings')
            go(new.split('?',1)[1],'depth')
            loaded(2)
            assert data()['points']==points
            print('Atlas round trip',actual,flush=True)
            if os.getenv('ONLY_ATLAS'):sys.exit(0)
            btn('finish-ivory').click()
            ready('ivory')
            btn('page-photos').click()
            ready('front191')
            field('example').select_option('0')
            ready('front91')
            loaded(2)
            pair=data()
            assert abs(verify(pair)-2.944)<1e-6
            assert sum(urlsplit(url).path.endswith('/stone.bin')for url in requests)<=2
            testRuler(pair)
            ready('front91')
            page.goto(site+pair['link']+'&ruler=1',wait_until='domcontentloaded')
            page.wait_for_selector('body.measuring #ruler')
            page.locator('#ruler .ru-source').click()
            ready('front91');loaded(2)
            assert data()['points']==pair['points']
            assert not errors,errors
            print('tour shortcuts',flush=True)
            go('page=detail&subject=ladder&detail=front187&align=1&marks=3&lift=1&rung=2','wall-ladder-front187')
            loaded(2)
            linked=data()
            assert abs(verify(linked)-.46083059)<1e-6
            assert linked['detail']['photo']['date']=='21 December 2025'
            assert math.dist(linked['eye'],[18.670,2.625,52.886])<.002
            linkCount=sum('/portals/details.bin'in url for url in requests)
            assert linkCount>=1
            testRuler(linked,'ruler-detail')
            ready('wall-ladder-front187')
            restored=data()
            assert linked['detail']==restored['detail']
            assert field('rung').input_value()=='2'
            assert btn('align').get_attribute('aria-pressed')=='true'
            snap('tour-dates')
            btn('visit').click()
            page.wait_for_function("()=>location.hash.startsWith('#ladder')&&!document.querySelector('#modal').open")
            page.locator('[data-go="script"]:visible').first.click()
            page.locator('#modal [data-go="portals-study"]').click()
            ready('ladder-front165')
            assert data()['points']==linked['points']
            snap('notes')
            print('PASS dated close-up, 3D measurement and stop notes',flush=True)
            for key in ['front160','front161','front162']:
                field('detail').select_option(key);ready('ladder-'+key)
                testRuler(data(),'ruler-detail-'+key)
                ready('ladder-'+key)
        else:
            go('view=front191','front191')
            fit();snap('intro')
            handle=btn('handle')
            handle.focus();handle.press('ArrowRight')
            wait('document.querySelector("[data-pv=handle]").getAttribute("aria-valuenow")==="50"')
            b=handle.bounding_box()
            page.mouse.move(b['x']+16,b['y']+13);page.mouse.down()
            page.mouse.move(b['x']+155,b['y']+37,steps=5);page.mouse.up()
            wait('+document.querySelector("[data-pv=handle]").getAttribute("aria-valuenow")>56')
            clickUV(.37,.37);loaded(1)
            clickUV(.43,.64);loaded(2)
            pair=data()
            assert verify(pair)>0 and all(p['kind']=='surface'for p in pair['points'])
            print('fine mesh surface picks',pair['measurement']['distance'],flush=True)
            btn('edge').click();snap('outline')
            btn('edge').click()
            for k in ['front165','front91','front191','gate27','front58']:
                btn('view-'+k).click();ready(k)
                if btn('light').count():
                    if btn('light').get_attribute('aria-pressed')!='true':
                        btn('light').click();ready(k)
                    assert el('right').text_content()=='ThreeRT'
                    passes = 4 if k in ('gate27','front58') else 24
                    assert str(passes)+' passes' in el('method').text_content()
                    assert el('status').is_hidden()
                    # Changing the photograph and light must leave the original picks intact.
                    reading=data()
                    assert reading['lighting']['passes']==passes
                    assert reading['points']==pair['points']
                snap(k)
            btn('clear').click()
            field('example').select_option('7')
            ready('front165');loaded(2)
            pair=data()
            assert abs(verify(pair)-2.824601)<.0001
            assert pair['points'][0]['kind']=='scale' and pair['points'][1]['kind']=='scale'
            assert download(btn('save')).read_bytes().startswith(b'\x89PNG')
            snap('lintel')
            btn('compare').click();ready('west-front165')
            first=data()
            assert abs(verify(first)-2.78037644)<1e-6
            assert first['detail']['subject']=='west'
            snap('corners')
            btn('pair-model').click()
            capital=data()
            assert abs(verify(capital)-2.85404359)<1e-6
            btn('pair-jamb').click();ready('ivory')
            assert abs(verify(data())-2.944)<1e-5
            btn('finish-model').click();ready('model')
            btn('page-photos').click();ready('front165')
            field('example').select_option('7');ready('front165')
            btn('reverse').click()
            assert data()['points']==pair['points'][::-1]
            btn('clear').click();btn('reset').click();ready('front165')
            field('read').select_option('ties');ready('front165')
            snap('ties')
            go('view=front165&read=ties&pick=t30','front165');loaded(1)
            tie=data()['points'][0]
            assert tie['kind']=='tie' and tie['cameras']==9
            assert abs(tie['views'][0][4]-3.6096527)<1e-5
            btn('see-front191').click();ready('front191')
            assert data()['points'][0]==tie
            btn('see-front165').click();ready('front165')
            btn('clear').click()
            btn('page-detail').click();ready('west-front165')
            field('subject').select_option('east');ready('east-front165')
            assert abs(verify(data())-2.79134114)<1e-6
            snap('east')
            field('subject').select_option('ladder');ready('ladder-front165')
            snap('rails')
            assert data()['detail']['role']=='fit'
            field('detail').select_option('front187');ready('ladder-front187')
            snap('date')
            for i,d in enumerate([.45820729,.46193953,.46083059,.46192059,.46616425,1.6345199,1.58892612]):
                field('rung').select_option(str(i))
                sample=data()
                assert sample['detail']['role']=='date comparison'
                assert abs(verify(sample)-d)<1e-6,(d,verify(sample))
            btn('pair-model').click();btn('mark-0').click()
            model=data()
            assert download(btn('save')).read_bytes().startswith(b'\x89PNG')
            btn('page-stone').click();ready('model')
            assert model['points']==data()['points']
            snap('wood')
            btn('page-detail').click();ready('ladder-front187')
            assert model['points']==data()['points']
            assert btn('pair-model').get_attribute('aria-pressed')=='true'
            go('page=detail&subject=ladder&detail=front165&rung=2','ladder-front165')
            loaded(2)
            assert abs(verify(data())-.46083059)<1e-6
            page.goto(site+model['link'],wait_until='domcontentloaded')
            ready('ladder-front187')
            assert field('rung').input_value()=='6' and btn('mark-0').get_attribute('aria-pressed')=='false'
            assert model['points']==data()['points']
            btn('align').click();ready('wall-ladder-front187')
            assert btn('align').get_attribute('aria-pressed')=='true'
            assert field('detail').locator('option').count()==10
            handle=btn('handle')
            handle.press('ArrowRight')
            wait('document.querySelector("[data-pv=handle]").getAttribute("aria-valuenow")==="50"')
            snap('aligned')
            btn('lift').click();ready('wall-ladder-front187')
            snap('bright')
            proof=data()
            aligned=proof['detail']['alignment']
            assert aligned['split']==.5 and proof['detail']['liftShadows']
            assert aligned['wall']['retainedMm']['n']==2522
            assert proof['points']==model['points']
            assert aligned['left']['date']=='5 March 2014'
            assert aligned['right']['date']=='21 December 2025'
            assert abs(aligned['compared']['medianEastMm']-281)<1
            assert download(btn('save')).read_bytes().startswith(b'\x89PNG')
            for i in [1,2]:btn('mark-'+str(i)).click()
            snap('unmarked')
            chart=page.locator('.pv-offset')
            chart.locator('summary').click()
            assert chart.locator('button').count()==10
            assert '281' in btn('date-front187').inner_text()
            assert btn('date-front187').get_attribute('aria-pressed')=='true'
            btn('plus').click()
            ready('wall-ladder-front187')
            zoom=parse_qs(urlsplit(urlsplit(data()['link']).fragment).query)['zoom']
            btn('date-front58').click()
            ready('wall-ladder-front58')
            check=data()
            assert check['points']==proof['points']
            assert check['detail']['alignment']['split']==.5
            assert parse_qs(urlsplit(urlsplit(check['link']).fragment).query)['zoom']==zoom
            assert field('detail').input_value()=='front58'
            assert btn('date-front58').get_attribute('aria-pressed')=='true'
            chart.evaluate("e=>e.scrollIntoView({block:'center'})")
            page.wait_for_timeout(150)
            snap('offsets')
            chart.locator('summary').click()
            btn('minus').click()
            ready('wall-ladder-front58')
            for k in ['front160','front58','front46','front186','front188','front162','front161','front163','front164']:
                field('detail').select_option(k)
                ready('wall-ladder-'+k)
                assert data()['frame']==k
                if k in ['front160','front46','front186']:snap('date-'+k)
            page.goto(site+proof['link'],wait_until='domcontentloaded')
            ready('wall-ladder-front187')
            assert data()['detail']==proof['detail']
            assert btn('lift').get_attribute('aria-pressed')=='true'
            assert handle.get_attribute('aria-valuenow')=='50'
            page.set_viewport_size({'width':355,'height':820})
            ev('scrollTo(0,0)')
            page.wait_for_timeout(240)
            fit();snap('aligned-phone')
            chart.locator('summary').click()
            btn('date-front188').click()
            ready('wall-ladder-front188')
            chart.evaluate("e=>e.scrollIntoView({block:'center'})")
            page.wait_for_timeout(150)
            fit();snap('offset-phone')
            btn('date-front187').click()
            ready('wall-ladder-front187')
            chart.locator('summary').click()
            btn('align').click();ready('ladder-front187')
            btn('lift').click();ready('ladder-front187')
            assert data()['points']==model['points']
            print('PASS wall alignment, ten comparisons and exports',flush=True)
            for width in [840,744,640,391,320]:
                page.set_viewport_size({'width':width,'height':900})
                ev('scrollTo(0,0)')
                page.wait_for_timeout(180)
                fit()
                if width in [744,391,320]:snap('detail-'+str(width))
            print('PASS details, dates, all rungs and rails',flush=True)
            page.set_viewport_size({'width':1300,'height':930})
            go('page=stone&pose=front','model')
            snap('elevation')
            field('pose').select_option('join');ready('model')
            snap('capitals')
            clickUV(.46,.5);loaded(1)
            clickUV(.55,.57);loaded(2)
            pair=data()
            assert verify(pair)>0 and all(p['kind']=='model' for p in pair['points'])
            print('Triangle picks',pair['link'],flush=True)
            btn('clear').click();btn('finish-ivory').click();ready('ivory')
            prev=sequence();btn('axis-2').click();settled(prev)
            prev=sequence();field('level').evaluate("e=>{e.value=4.95;e.dispatchEvent(new Event('change',{bubbles:true}))}")
            settled(prev);prev=sequence();btn('flip').click();settled(prev)
            assert '≥'in el('level').inner_text()
            snap('section')
            field('pose').select_option('entry');ready('ivory')
            btn('finish-error').click();ready('error')
            assert '931,088'in el('mesh').inner_text()
            snap('differences')
            clickUV(.43,.41);loaded(1)
            btn('ray').wait_for(timeout=16000)
            sample=data()['points'][0]
            assert sample['kind']=='cloud'and sample['area']=='façade'
            snap('point')
            btn('ray').click();loaded(2)
            path=data()
            assert verify(path)>=abs(sample['signed'])*.001-1e-6 and path['points'][1]['kind']=='ray'
            btn('remove-1').click()
            btn('nearest').click();loaded(2)
            nearest=data()
            assert verify(nearest)<=verify(path)+.0012
            btn('remove-1').click()
            btn('match').click();ready('ivory');loaded(2)
            matched=data()
            assert matched['points'][1]['ordinal']==sample['triangle']+1
            snap('triangle')
            print('cloud, recorded ray, closest façade and triangle',sample['atlas'],sample['triangle'],flush=True)
            page.goto(site+matched['link'],wait_until='domcontentloaded')
            ready('ivory');loaded(2)
            assert data()['points']==matched['points']
            for row,area,triangle in [(1461,'bell tower',608027),(1140,'abutments',14092885)]:
                go('page=stone&finish=depth&frame=1&pick=portico0.'+str(row),'depth')
                btn('ray').wait_for(timeout=17000)
                assert not btn('match').count()
                btn('ray').click();loaded(2)
                paired=data()
                assert verify(paired)>0
                assert all(p['area']==area and p['triangle']==triangle for p in paired['points'])
                page.goto(site+paired['link'],wait_until='domcontentloaded')
                ready('depth');loaded(2)
                assert data()['points']==paired['points']
            print('PASS bell tower and abutment hits',flush=True)
            go('page=photos&view=front91&read=ties&pick=c999~t333333','front91')
            assert field('read').input_value()=='marks'
            loaded(0)
            for width in [1024,820,735,540,390,320]:
                page.set_viewport_size({'width':width,'height':806})
                page.wait_for_timeout(170)
                fit()
                if width in [320,390,735]:snap('narrow-'+str(width))
            btn('focus').click()
            assert ev("document.querySelector('.pv').classList.contains('pv-focus')")
            page.keyboard.press('Escape')
            assert not ev("document.querySelector('.pv').classList.contains('pv-focus')")
            assert all(urlsplit(url).path=='/portals.html' for url in requests),requests
        assert not errors,errors
        print('PASS',engine,mode,len(requests),'requests',flush=True)
    finally:
        if sys.exc_info()[0] and sys.exc_info()[0]is not SystemExit:
            print(page.url,errors[:3],flush=True)
            snap('failure')
        browser.close()
