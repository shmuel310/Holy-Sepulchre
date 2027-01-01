"""Check the plan-only HTML without access to the tour or network."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,os,json
file=Path(sys.argv[1]).resolve()
engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
out=Path(os.environ.get('OUT','tests/ui'))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright()as pw:
    options={}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                       args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    if exe:=os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=exe
    b=getattr(pw,engine).launch(**options)
    p=b.new_page(viewport=dict(width=1350,height=900))
    p.set_default_timeout(20000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)[:200]))
    p.on('console',lambda m: print(m.type,m.text[:120],flush=True)if m.type=='warning' else None)
    root='http://127.0.0.1:4322/'
    url=root+'edicule.html' if engine=='chromium' else file.as_uri()
    def offline(route):
        if route.request.url==url:route.fulfill(path=file,content_type='text/html')
        elif route.request.url.startswith(root+'church-3d.html'):route.fulfill(body='tour')
        else:
            errors.append(route.request.url[:154])
            route.abort()
    p.route('http://**/*',offline)
    p.route('https://**/*',offline)
    E=p.evaluate
    click=lambda s:p.locator(s).first.click()
    def shot(key):
        p.wait_for_timeout(150)
        assert E('document.documentElement.scrollWidth<=innerWidth+1')
        p.screenshot(path=out/(engine+'-offline-plan-'+key+'.jpg'),quality=91)
    try:
        p.goto(url,wait_until='domcontentloaded')
        p.wait_for_selector('.sc-room:not(.sc-pending) .sc-live')
        p.evaluate('document.fonts.ready')
        assert '0.47 m' in p.inner_text('.sc-live')
        shot('initial')
        click('[data-sc=back]')
        for k in ['floor','vault','120','130']:
            click('[data-survey="'+k+'"]')
            if k in ['floor','vault']:click('#layer-key')
            p.wait_for_function("""()=>[...document.querySelectorAll('.study-clip img')].every(e=>e.naturalWidth>100)""")
            click('#magnify')
            click('[data-target="1"]')
            click('#magnify')
        click('#sc-open')
        p.wait_for_selector('.sc-room:not(.sc-pending) .sc-live')
        p.select_option('.sc-menu select','door')
        click('[data-sc-row="130"] [data-sc-value=plan]')
        with p.expect_download()as event:click('[data-sc=save]')
        record=json.loads(event.value.path().read_text())
        assert 1.58<record['metres']<1.61 and record['heightAboveChapelM']==1.3
        assert record['source']=='plan'
        click('.sc-door summary')
        for w,h in [(1180,760),(760,400),(390,844),(320,568)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.evaluate('scrollTo(0,0)')
            shot(str(w))
        assert not errors,errors
        if engine=='chromium':
            with p.expect_navigation():click('[data-sc=launch]')
            assert p.url.endswith(record['link']+'&ruler=1'),p.url
            p.goto(url+'#compare',wait_until='domcontentloaded')
            click('[data-survey="130"]')
            with p.expect_navigation():click('[data-slice=edicule]')
            assert p.url.endswith('church-3d.html#cutaway-edicule?height=130'),p.url
            print('Verified both 1.30 m destinations',flush=True)
        print('Offline plan',engine,'images, four comparisons, export and four sizes checked',flush=True)
    except:
        print('Problems',errors[:4],E('[location.hash,document.querySelector(".sc-live")?.textContent,document.querySelector(".sc-loading")?.textContent]'),flush=True)
        shot('failure')
        raise
    finally:b.close()
