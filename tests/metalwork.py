"""Test an offline file with python tests/metalwork.py arch-of-lamps.html chromium.
Use tour in place of the file to test in the production viewer. PHONE=1
exercises a phone screen. NO_WORKER=1 exercises same-thread drawing.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageStat
import os, json, sys
from urllib.parse import urlsplit, parse_qs

from contextlib import contextmanager

tour=sys.argv[1]=='tour'
@contextmanager
def document():
    if tour:
        from entry4 import production
        with production() as origin:
            yield origin+'?eco&portable&reduced#metalwork'
    else:
        yield Path(sys.argv[1]).resolve().as_uri()
engine = sys.argv[2] if len(sys.argv)>2 else 'chromium'
out = Path(os.getenv('OUT','tests/lighting/arch-'+engine))
out.mkdir(exist_ok=True,parents=True)
phone = os.getenv('PHONE') == '1'
size = dict(width=367,height=798) if phone else dict(width=1380,height=846)

def prop(url,key):
    return parse_qs(urlsplit(url).fragment.split('?',1)[1]).get(key,[''])[0]

with document() as source,sync_playwright() as pw:
    if engine == 'chromium':
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                          args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    else:
        browser = getattr(pw,engine).launch(executable_path=os.getenv('PLAYWRIGHT_'+engine.upper()))
    page=browser.new_page(viewport=size,accept_downloads=True,has_touch=phone)
    page.set_default_timeout(78000)
    # Chromium in managed installations can prohibit file navigation.
    # Feed this document from memory and reject every other HTTP request.
    if tour:
        # An interrupted texture transfer must leave a working retry control.
        page.route('**/data/elevation/metalwork.webp',lambda route:route.abort(),times=1)
    elif engine=='chromium':
        source='http://127.0.0.1:4117/arch.html'
        page.route('http**/*',lambda route:route.fulfill(path=sys.argv[1],content_type='text/html')
                   if route.request.url.split('#')[0]==source else route.abort())
    else:
        page.route('http**/*',lambda route:route.abort())
    if os.getenv('NO_WORKER'):
        page.add_init_script("window.Worker=class {constructor(){throw Error('Offline worker unavailable')}}")
    page.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{
        writeText:async text=>{window.copiedView=text}
    },configurable:true})""")
    errors=[]
    page.on('pageerror',lambda e: (print('page error',str(e)),errors.append(str(e))))
    page.on('console',lambda m: print(m.type,m.text[:105]) if m.type=='error' else None)
    q=page.locator
    canvas=q('.mt canvas')
    button=lambda k:q('[data-mt="'+k+'"]')
    def ready():
        page.wait_for_selector('.mt canvas[data-quality=full]')
        assert not errors
        assert page.evaluate('document.body.scrollWidth <= innerWidth+1')
        assert not button('save').is_disabled()
    def here():
        if tour:
            return source+'?'+q('.mt').get_attribute('data-view')
        return page.url
    def snap(k):
        page.screenshot(path=out/(k+'.jpg'),quality=94)
        print('view',k,here().split('#')[-1][:126])
    def click(k):
        button(k).click()
        ready()
    def download(k):
        with page.expect_download() as info:
            button(k).click()
        file=out/info.value.suggested_filename
        info.value.save_as(file)
        return file
    try:
        page.goto(source,wait_until='domcontentloaded')
        if tour:
            q('.mt-note button').click()
        ready()
        snap('initial')
        assert q('.mt select option').count()==37
        assert '36' in q('.mt-story').inner_text()
        plate=canvas.bounding_box()
        assert plate['width']>266
        canvas.focus()
        for k in ['ArrowRight','ArrowRight','ArrowUp','+']:
            canvas.press(k)
        ready()
        assert prop(here(),'az')=='5' and prop(here(),'tilt')=='9'
        click('home')
        area=canvas.bounding_box()
        x=area['x']+area['width']*.48
        y=area['y']+area['height']*.45
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+47,y-27,steps=6)
        page.mouse.up()
        ready()
        assert prop(here(),'az')!=''
        click('panel')
        assert prop(here(),'part')=='7'
        click('solo')
        assert prop(here(),'solo')=='1'
        click('plaster')
        snap('relief')
        assert q('.mt-shelf select').input_value()=='7'
        click('solo')
        click('compare')
        q('.mt-divider input').press('ArrowRight')
        assert prop(here(),'wipe')=='49'
        click('marks')
        canvas.scroll_into_view_if_needed()
        snap('outlines')
        record=json.loads(download('data').read_text())
        assert record['frames'][0]['id']==7 and record['view']['mode']=='compare'
        assert record['fit']['fit']['count']==73 and record['fit']['earlier']['count']==102
        assert record['photo']['terms']=='CC0 1.0'
        png=download('save')
        with Image.open(png) as im:
            assert min(ImageStat.Stat(im.convert('RGB')).stddev)>25
            assert im.height>canvas.evaluate('e=>e.height')
        before=here()
        click('link')
        link=page.evaluate('window.copiedView')
        assert link==before or link.startswith('#') and before.endswith(link),(before,link)
        if tour:
            page.goto(before,wait_until='domcontentloaded')
        page.reload(wait_until='domcontentloaded')
        ready()
        assert here()==before and prop(here(),'marks')=='1',(before,here())
        click('source')
        assert q('.mt-scale').is_hidden() and q('.mt-sun input').is_disabled()
        click('colour')
        click('light')
        assert prop(here(),'part')=='55'
        click('expand')
        snap('votive')
        canvas.press('Escape')
        ready()
        assert not q('.mt-enlarge').count()
        click('home')
        canvas.scroll_into_view_if_needed()
        r=canvas.bounding_box()
        canvas.click(position=dict(x=r['width']*.5,y=r['height']*.5))
        ready()
        page.wait_for_function("document.querySelector('.mt select').value==='21'")
        ready()
        assert prop(here(),'part')=='21'
        click('home')
        snap('finish')
        if tour:
            q('#modal .bar-text [data-go=studies]').click()
            q('[data-page=studies] .research-link[data-go=shrine]').click()
            q('#modal [data-go=metalwork]').click()
            ready()
            q('#modal .bar-text [data-go=shrine]').click()
            q('[data-page=facade] [data-go=metalwork]').wait_for()
            q('#modal .modal-close').click()
            assert q('#modal').is_hidden() and not errors
            print('Study navigation passed')
            print('Passed',engine,size)
        else:
            print('Passed',engine,size,q('[data-mt-value=status]').text_content())
    except Exception:
        print(page.url,errors)
        snap('error')
        raise
    finally:
        browser.close()
