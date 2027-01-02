"""Open the eastern face study in the tour or as an offline page.
python tests/elevation.py chromium
EAST_HTML=entrance.html PHONE=1 NO_WORKER=1 python tests/elevation.py webkit
"""
from pathlib import Path
from contextlib import contextmanager
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import sync_playwright
from PIL import Image,ImageStat
import os,sys,math,json,threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler

html=os.getenv('EAST_HTML','')
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
dest=Path(os.getenv('OUT','tests/ui/entrance-'+engine))
dest.mkdir(exist_ok=True,parents=True)
phone=os.getenv('PHONE')=='1'
local=os.getenv('NO_WORKER')=='1'
size=dict(width=375,height=812) if phone else dict(width=1390,height=912)
@contextmanager
def serve():
    if html:
        if engine=='chromium':
            class Page(SimpleHTTPRequestHandler):
                def log_message(self,*args):pass
                def do_GET(self):
                    if urlsplit(self.path).path!='/entrance.html':return self.send_error(404)
                    self.send_response(200)
                    self.send_header('Content-Type','text/html;charset=utf-8')
                    self.send_header('Content-Length',str(Path(html).stat().st_size))
                    self.end_headers()
                    with Path(html).open('rb') as inp:self.copyfile(inp,self.wfile)
            server=ThreadingHTTPServer(('127.0.0.1',0),Page)
            threading.Thread(target=server.serve_forever,daemon=True).start()
            try:yield 'http://127.0.0.1:%d/entrance.html'%server.server_port
            finally:server.shutdown();server.server_close()
        else:
            yield Path(html).resolve().as_uri()
    else:
        from entry4 import production
        with production() as origin:yield origin+'?eco&portable&reduced'

with serve() as site,sync_playwright() as pw:
    options={}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
            args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    elif os.getenv('PLAYWRIGHT_'+engine.upper()):
        options.update(executable_path=os.getenv('PLAYWRIGHT_'+engine.upper()))
    browser=getattr(pw,engine).launch(**options)
    page=browser.new_page(viewport=size,has_touch=phone,accept_downloads=True)
    page.set_default_timeout(109000)
    errors=[];bad=[]
    if html:
        def offline(route):
            if route.request.url.partition('#')[0]==site:
                route.continue_()
            else:
                bad.append(route.request.url)
                route.abort()
        page.route('http**/*',offline)
    page.on('pageerror',lambda e:(errors.append(str(e)),print('error',str(e)[:200])))
    page.on('console',lambda m:print(m.type,m.text[:151])if m.type in ('error','warning')else None)
    if local:page.add_init_script('window.Worker=undefined')
    page.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{
        writeText:async text=>{window.copiedView=text}
    },configurable:true})""")
    ev=page.evaluate
    q=page.locator
    c=q('.ee-stage canvas')
    root=q('.ee')
    b=lambda k:q('[data-ee="'+k+'"]')
    f=lambda k:q('[data-ee-input="'+k+'"]')
    data=lambda k:root.get_attribute('data-'+k)
    def wait(code):
        page.wait_for_function('()=>('+code+')')
    def ready(k=None):
        wait("""document.querySelector('.ee-stage canvas')?.dataset.quality==='full'
        ||document.querySelector('.ee-loading button')""")
        assert not q('.ee-loading button').count(),q('.ee-loading').inner_text()
        assert not errors,errors
        assert not bad,bad
        assert ev("document.body.scrollWidth<=innerWidth+1")
        if k:assert c.get_attribute('data-view')==k,(k,c.get_attribute('data-view'))
    def snap(k):
        page.screenshot(path=dest/(k+'.jpg'),quality=91)
        print('view',k,data('view')[:180],data('engine'),data('maps'))
    def command(k,out=None):
        b(k).first.click()
        ready(out)
    def save(k):
        with page.expect_download() as info:b(k).click()
        target=dest/info.value.suggested_filename
        info.value.save_as(target)
        return target
    def info():
        return json.loads(save('data').read_text())
    def move(link):
        ev('s=>location.hash=s',link)
        wait("document.querySelector('.ee')?.dataset.view?.includes('page=')")
    def hit(u,v):
        c.scroll_into_view_if_needed()
        rect=c.bounding_box()
        c.click(position={'x':rect['width']*u,'y':rect['height']*v})
    def ruler(pair,name,linked=False):
        if html:return
        if linked:
            page.goto(site+pair['link']+'&ruler=1',wait_until='domcontentloaded')
        else:b('launch').click()
        page.wait_for_selector('body.measuring #ruler')
        wait('document.querySelector("#ruler").dataset.metres')
        n=float(q('#ruler').get_attribute('data-metres'))
        assert abs(n-pair['measurement']['distance'])<.000002,(n,pair['measurement'])
        with page.expect_download() as download:q('#ruler .ru-export').click()
        d=dest/download.value.suggested_filename
        download.value.save_as(d)
        report=json.loads(d.read_text())
        assert report['view']=='edicule' and report['evidence']['points']==pair['points']
        assert 'Edicule entrance' in report['source']
        visible=ev("""()=>Array.from(document.querySelectorAll('#ruler .ru-end')).map(el=>{
            if(el.hidden)return null
            const b=el.getBoundingClientRect()
            return [b.x+b.width/2,b.y+b.height/2]
        })""")
        print('Church measurement',name,n,visible)
        assert len(visible)==2 and all(visible) and math.dist(*visible)>52,visible
        page.screenshot(path=dest/(name+'.jpg'),quality=92)
        q('#ruler .ru-source').click()
        ready()
        count(2)
        restored=info()
        assert restored['points']==pair['points'] and restored['link']==pair['link']
    def count(n):
        wait('document.querySelectorAll(".ee-mark").length=='+str(n)+'||!!document.querySelector(".ee-loading button")')
        assert not q('.ee-loading button').count()
    try:
        page.goto(site+'#east-study',wait_until='domcontentloaded',timeout=195000)
        ready('fac161')
        assert q('.ee-thumbs i').count()==7
        snap('home')
        f('wipe').press('ArrowRight')
        assert f('wipe').input_value()=='51'
        command('edges')
        command('view-fac43','fac43')
        snap('arch')
        hit(.43,.51);count(1)
        hit(.57,.51);count(2)
        r=info()
        assert len(r['points'])==2 and r['measurement']['distance']>0
        assert all(p['kind']=='surface' and p['view']=='fac43' for p in r['points'])
        print('Photo span',r['measurement'])
        photo_pair=r
        assert f('render').count()
        f('render').select_option('threert')
        ready('fac43')
        assert '4 passes' in q('[data-ee-block=photoBody]').inner_text()
        light=info()
        assert light['render']=='threert' and light['camera']['lighting']['passes']==4
        assert light['measurement']==r['measurement'] and light['points']==r['points']
        assert light['camera']['lighting']['faces']==720000
        if not html:
            assert ev("""(()=>{
              const scroller = document.querySelector('#modal .modal-scroll')
              const close = document.querySelector('#modal .modal-close').getBoundingClientRect()
              return scroller.contains(document.querySelector('.ee')) &&
                scroller.scrollWidth <= scroller.clientWidth + 1 &&
                close.top >= 0 && close.bottom < innerHeight &&
                document.elementFromPoint(close.x+close.width/2,close.y+close.height/2).closest('.modal-close')
                  !== null
            })()""")
        snap('silver')
        f('render').select_option('surface')
        ready('fac43')
        ruler(r,'ruler-photo')
        command('link')
        copy=ev('window.copiedView')
        assert copy.endswith(data('view'))
        command('clear')
        f('read').select_option('ties')
        ready()
        assert 'green' in q('[data-ee-block=photoBody]').inner_text()
        c.scroll_into_view_if_needed()
        snap('ties')
        command('exampleFeature')
        count(1)
        ready('fac43')
        assert data('selected')=='h498'
        assert len(info()['points'][0]['seen'])==5
        for view in ('fac161','fac31','fac46','fac50','fac43'):
            command('view-'+view,view)
            assert data('selected')=='h498'
            assert '3.6' in data('view')
        snap('feature')
        command('clear')
        command('stone','model')
        c.scroll_into_view_if_needed()
        snap('whole')
        assert int(data('maps'))==18
        if local:assert data('engine')=='local'
        hit(.48,.4)
        count(1)
        command('ivory','ivory')
        hit(.54,.4)
        count(2)
        r=info()
        assert all(p['kind']=='model' for p in r['points']),r['points']
        print('Stone span',r['measurement'])
        ruler(r,'ruler-stone')
        command('clear')
        f('area').select_option('5')
        ready('ivory')
        c.focus()
        c.press('ArrowRight');c.press('ArrowUp')
        ready()
        assert 'az=97' in data('view') and 'tilt=5' in data('view'),data('view')
        c.scroll_into_view_if_needed()
        snap('carving')
        f('cut').select_option('height')
        f('level').press('ArrowRight')
        ready()
        assert 'level=2.781' in data('view')
        command('flip')
        command('home')
        command('survey','split')
        c.scroll_into_view_if_needed()
        snap('grid')
        assert b('backdrop').get_attribute('aria-pressed')=='true'
        def pixels():
            return c.evaluate("""c=>{
                const x=c.getContext('2d').getImageData(0,0,c.width,c.height).data
                let a=0,b=0
                for(let j=0;j<c.height;j+=3)for(let i=0;i<c.width;i+=3){
                    const p=4*(j*c.width+i),q=x[p]+x[p+1]+x[p+2]
                    if(i<c.width*.43)a+=q
                    if(i>c.width*.57)b+=q
                }
                return [a,b]
            }""")
        split=pixels()
        command('high','high')
        fine=pixels()
        command('low','low')
        coarse=pixels()
        assert split[0]==fine[0] and split[1]==coarse[1] and fine!=coarse,(split,fine,coarse)
        command('backdrop')
        assert pixels()!=coarse
        command('backdrop')
        command('split','split')
        command('example')
        count(1)
        wait("!!document.querySelector('.ee')?.dataset.compared")
        command('mate')
        count(2)
        wait("document.querySelector('.ee')?.dataset.compared===document.querySelector('.ee')?.dataset.selected.split('~')[0]")
        r=info()
        assert r['crossCheck']['reference']==r['points'][0]['code']
        assert [p['kind'] for p in r['points']]==['high','low']
        assert 0<r['measurement']['distance']<.065
        assert abs(r['measurement']['distance']-r['points'][0]['gap'])<1e-12
        print('Pair',r['measurement'])
        command('clear')
        command('low','low')
        f('style').select_option('pair')
        ready('low')
        command('home')
        f('style').select_option('depth')
        ready('high')
        c.scroll_into_view_if_needed()
        snap('depth')
        command('example')
        count(1)
        b('ray').wait_for()
        command('ray')
        count(2)
        r=info()
        assert [p['kind'] for p in r['points']]==['high','ray']
        assert abs(r['points'][0]['signed']-r['measurement']['delta'][0]*1000)<.1
        print('Recorded hit',r['measurement'])
        path=save('save')
        with Image.open(path) as im:assert min(ImageStat.Stat(im.convert('RGB')).stddev)>22
        command('expand')
        c.press('Escape')
        ready()
        assert not q('.ee-expanded').count()
        command('clear')
        move('#east-study?page=survey&points=high&style=depth&pick=eastface0.205')
        count(1)
        ready('high')
        b('nearest').wait_for()
        assert not b('ray').count()
        assert 'missed' in q('[data-ee-block=points]').inner_text()
        assert info()['points'][0]['signed'] is None
        command('nearest')
        count(2)
        nearest=info()
        print('Nearest across a miss',nearest['measurement'])
        command('clear')
        b('metal').first.click()
        q('.mt canvas[data-quality=full]').wait_for()
        q('[data-mt=panel]').click()
        q('.mt canvas[data-quality=full]').wait_for()
        snap('metal')
        command('photos','fac161')
        f('render').select_option('threert')
        ready('fac161')
        for id in ['fac46','fac31','fac109','fac50','fac163','fac43','fac161']:
            command('view-'+id,id)
            assert '4 passes' in q('[data-ee-block=photoBody]').inner_text()
            assert 'render=threert' in data('view')
            assert c.get_attribute('data-render')=='threert'
        snap('light')
        ruler(photo_pair,'ruler-link',linked=True)
        assert not errors and not bad
        print('Passed',engine,size,'offline' if html else 'in tour')
    except Exception:
        print('browser',errors[:3],bad[:3],page.url[:145])
        print(ev("document.querySelector('.ee-loading')?.textContent"))
        page.screenshot(path=dest/'error.jpg',quality=90,timeout=10000)
        raise
    finally:
        browser.close()
