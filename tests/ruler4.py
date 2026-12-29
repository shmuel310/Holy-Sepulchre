"""Exercise the model ruler with clicks, keyboard, cut surfaces and JSON readback."""
from views import *
import json,math
from pathlib import Path
sizes=[tuple(map(int,v.split('x'))) for v in sys.argv[1:] or ['1000x660','390x844','568x320','320x568']]
target=Path('tests',os.getenv('OUT','ruler4'))
target.mkdir(exist_ok=True,parents=True)
errors=[]
with sync_playwright() as pw:
 b=browser(pw) if os.getenv('GL') else pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 touch=bool(os.getenv('TOUCH'))
 if touch:
    page=b.new_page(viewport=dict(width=sizes[0][0],height=sizes[0][1]),has_touch=True,device_scale_factor=1)
    page.route("**/*",fulfill)
 else:page=page_for(b,*sizes[0])
 page.set_default_timeout(180000)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 short=os.getenv('SHORT','')
 url=os.getenv('OFFLINE','http://localhost:3000/')
 page.goto(url+'?reduced'+('&hq' if os.getenv('GL') else '&portable')+('&eco' if os.getenv('ECO') else '')+'#courtyard',wait_until='domcontentloaded')
 page.wait_for_function("window.w&&window.atlas&&!atlas.ctrl.locked")
 print('ready',page.evaluate('({gpu:!!w.renderer,software:w.software,quality:atlas.settings.quality})'),flush=True)
 if os.getenv('GL'):assert page.evaluate("!w.software||!!w.portable&&!w.renderer")
 def screen(name):
    page.screenshot(path=str(target/(str(w)+'-'+name+'.png')),timeout=90000)
 def check(n):
    actual=page.evaluate("""()=>[document.querySelector('#ruler').dataset.points,document.querySelector('.ru-message').textContent,!!document.querySelector('#still').hidden]""")
    if int(actual[0])!=n:
        screen('issue')
        raise AssertionError((actual,n))
    assert actual[2]
 def click(q):
    page.locator(q+':visible').first.click()
 def scene(x,y):
    (page.touchscreen.tap if touch else page.mouse.click)(round(x*w),round(y*h))
 def save(key):
    with page.expect_download() as download:
        click('.ru-export')
    data=json.loads(download.value.path().read_text())
    a,z=[p['xyz'] for p in data['points']]
    dist=math.dist(a,z)
    assert abs(dist-data['metres']['distance'])<.00027
    assert abs(z[1]-a[1]-data['metres']['rise'])<.0002
    assert abs(math.hypot(z[0]-a[0],z[2]-a[2])-data['metres']['plan'])<.0002
    print(w,key,[p['object'] for p in data['points']],data['metres'],flush=True)
    (target/(str(w)+'-'+key+'.json')).write_text(json.dumps(data,indent=1))
    return data
 def stable():
    page.wait_for_function('()=>!atlas.ctrl.locked')
    page.evaluate('()=>w.stream.whenReady()')
    page.evaluate('()=>atlas.ctrl.draw(false,true)')
 def fit():
    data=page.evaluate("""()=>Array.from(document.querySelectorAll('#ruler button,.ru-steps,.ru-bar,.ru-card')).filter(n=>n.offsetWidth).filter(n=>{let r=n.getBoundingClientRect();return r.x<0||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5||n.scrollWidth>n.clientWidth+2}).map(n=>n.className)""")
    assert not data,data
 for i,(w,h) in enumerate(sizes):
    if i:page.set_viewport_size(dict(width=w,height=h))
    if i==0:
        click('#tools [data-go=menu]')
        click('#modal [data-go=ruler]')
    else:
        page.evaluate("atlas.visit('courtyard')")
        stable()
        page.keyboard.press('t')
    page.wait_for_selector('#ruler:visible')
    stable()
    check(0);fit();screen('begin')
    scene(.409,.403);check(1)
    scene(.577,.442);check(2)
    fit()
    screen('pair')
    data=save('pair')
    focus=[]
    for _ in range(7):
        page.keyboard.press('Tab')
        focused=page.evaluate("()=>{let t=document.activeElement;return t===document.body?'body':t.id||t.className}")
        focus.append(focused)
    print('ruler tab order',focus,flush=True)
    assert 'ru-exit' in ' '.join(focus) and not any(f in ('scrub','narrate','menu','primary') for f in focus)
    first=page.evaluate("document.querySelector('.ru-a').style.transform")
    page.mouse.move(w*.56,h*.4)
    page.mouse.down()
    page.mouse.move(w*.62,h*.4,steps=3)
    page.mouse.up()
    page.wait_for_timeout(580)
    check(2)
    assert first!=page.evaluate("document.querySelector('.ru-a').style.transform")
    click('.ru-undo');check(1)
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Shift+ArrowDown")
    page.keyboard.press("Enter")
    check(2)
    page.keyboard.press('Backspace');check(1)
    click('.ru-clear');check(0)
    page.keyboard.press('Escape')
    assert page.is_hidden('#ruler')
    if i==0 and not short:
        for key,x,y,x2,y2 in [('tomb',.44,.414,.54,.495),('section',.418,.451,.612,.5),('lengthwise',.49,.391,.56,.394),('saint-helena',.45,.49,.518,.49)]:
            if key in ['section','lengthwise']:
                page.evaluate("key=>atlas.section('edicule',key==='lengthwise')",key)
            else:page.evaluate("k=>atlas.visit(k)",key)
            stable()
            page.keyboard.press('t')
            scene(x,y);check(1)
            scene(x2,y2);check(2)
            screen(key);save(key)
            click('.ru-exit')
        page.evaluate('atlas.handle("home")')
        stable()
        page.keyboard.press('t')
        check(0);scene(.5,.5);check(1)
        screen('overview')
        page.keyboard.press('Escape')
        assert page.evaluate("atlas.ctrl.state.intro&&document.querySelector('#hero').offsetWidth>0")
 if os.getenv('GUIDE'):
    for name,direct in [('courtyard',False),('stone-case',True)]:
        page.evaluate('name=>atlas.visit(name)',name)
        stable()
        page.evaluate('()=>atlas.guide.play()')
        page.wait_for_function('atlas.guide.playing&&atlas.guide.position>.65')
        if direct:
           page.keyboard.press('t')
        else:
           click('#tools [data-go=menu]')
           click('#modal [data-go=ruler]')
        page.wait_for_selector('#ruler:visible')
        assert not page.evaluate('atlas.guide.playing')
        at=page.evaluate('atlas.guide.position')
        page.wait_for_timeout(730)
        assert abs(at-page.evaluate('atlas.guide.position'))<.1
        if direct:page.keyboard.press('Escape')
        else:click('.ru-exit')
        page.wait_for_function('t=>atlas.guide.playing&&atlas.guide.position>t+.26',arg=at)
        page.evaluate('atlas.guide.pause()')
        end=page.evaluate('atlas.guide.position')
        assert end>at and end<=at+6,(at,end)
        page.keyboard.press('t')
        page.keyboard.press('t')
        assert not page.evaluate('atlas.guide.playing')
        print(name,'guide preserved',at,end,flush=True)
 assert not errors,errors
 print('ok',flush=True)
 b.close()
