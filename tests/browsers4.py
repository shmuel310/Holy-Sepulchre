"""Exercise walking, guidance, audio and 360° in different Playwright engines."""
from views import *
from entry4 import production
from time import perf_counter
from PIL import Image,ImageStat
engines=sys.argv[1:] or ['firefox']
out=Path('tests')/os.getenv('OUT','browsers4')
out.mkdir(exist_ok=True,parents=True)
def run(b,name,w,h,url):
 errors=[]
 p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<800,device_scale_factor=1)
 tag=name+'-'+str(w)
 p.set_default_timeout(60000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 p.on('console',lambda msg:print('console',msg.type,msg.text[:165],flush=True)if msg.type in ('error','warning')else None)
 def shot(key):
    if not os.getenv('NO_SHOTS'):p.screenshot(path=out/(tag+'-'+key+'.jpg'),quality=90)
 def wait(expr):p.wait_for_function('()=>'+expr)
 def click(s):p.locator(s).first.click()
 now=perf_counter()
 def at(*msg):print(tag,round(perf_counter()-now,1),*msg,flush=True)
 try:
    p.goto(url+'?reduced',wait_until='domcontentloaded')
    p.wait_for_selector('body.ready',state='attached',timeout=155000)
    p.evaluate('document.fonts.ready')
    at('starting mode',p.evaluate("({software:atlas.ctrl.world?.software,portable:!!atlas.ctrl.world?.portable,mode:atlas.ctrl.state.mode,still:document.body.matches('.static')})"))
    shot('original')
    click('#hero button[data-go=begin]')
    wait("atlas.context.active==='courtyard' && !atlas.ctrl.locked")
    wait("atlas.guide.time>.23")
    p.evaluate("atlas.guide.pause()")
    at('audio',p.evaluate('[atlas.guide.time,atlas.guide.element.readyState,atlas.guide.element.duration]'))
    p.evaluate("atlas.guide.seek(2.16)")
    p.keyboard.press('p')
    p.wait_for_selector('.map-tabs')
    shot('plan')
    assert p.locator('.stop-row').count()==46
    press=p.keyboard.press
    click('dialog .stop-row[data-place=stone-of-unction]')
    wait("atlas.context.active==='stone-of-unction' && !atlas.ctrl.locked")
    assert not p.evaluate("document.body.classList.contains('static')")
    at('walking')
    old=p.evaluate("atlas.ctrl.view.eye.x")
    p.keyboard.down('a')
    wait("atlas.ctrl.view.eye.x<"+str(old-.11))
    p.keyboard.up('a')
    p.wait_for_timeout(400)
    shot('walk')
    at('walked',old-p.evaluate("atlas.ctrl.view.eye.x"))
    press('p')
    click('.map-tabs [data-layer=edicule]')
    click('dialog .stop-row[data-place=tomb]')
    wait("atlas.context.active==='tomb' && !atlas.ctrl.locked")
    press('i')
    p.wait_for_selector('dialog[open][data-page=detail]')
    press('Escape')
    p.wait_for_selector('dialog[open]',state='detached')
    press('v')
    p.wait_for_selector('.sphere.pan-ready[data-id=tomb]')
    p.wait_for_timeout(400)
    shot('tomb')
    if not os.getenv('NO_SHOTS'):
        with Image.open(out/(tag+'-tomb.jpg')) as image:
            strip=image.convert('RGB').crop((w//4,h//3,3*w//4,2*h//3))
            stats=ImageStat.Stat(strip)
            assert sum(stats.stddev)>17 and sum(stats.mean)>34,('Blank panorama',stats.mean)
    click('.sphere [data-pan=index]')
    p.wait_for_selector('.pan-roll')
    shot('browse')
    at('panorama index',p.locator('.pan-roll button').count())
    assert p.locator('.pan-roll [data-pan=select]').count()==int(p.locator('.pan-top .eyebrow').inner_text().split('/')[-1])
    p.goto(url+'?reduced#cutaway-lengthwise',wait_until='domcontentloaded')
    wait("atlas.ctrl.state.mode==='section' && atlas.ctrl.state.lengthwise && !atlas.ctrl.locked")
    shot('section')
    at('complete',errors)
    assert not errors
 except:
    at('FAIL',errors,p.evaluate('[location.hash,document.activeElement?.tagName,document.body.innerText.slice(0,400)]'))
    shot('fail')
    raise
 finally:p.close()
with production() as url,sync_playwright() as pw:
 for name in engines:
    binary=os.getenv('WEBKIT_EXE') if name=='webkit' else None
    b=browser(pw) if name=='chromium' else getattr(pw,name).launch(executable_path=binary)
    print(name,b.version,flush=True)
    for spec in os.environ.get('WINDOWS','1280x810 390x844').split():
        run(b,name,*map(int,spec.split('x')),url)
    b.close()
