"""Check a selected field of view against the original perspective camera.

Run from the repository root. Set RENDER=1 for the actual local ThreeRT path.
"""
from entry4 import production
from playwright.sync_api import sync_playwright
from PIL import Image, ImageStat
from pathlib import Path
import json, math, os, sys

engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
root = Path(os.getenv('OUT', 'tests/ui/details'))
root.mkdir(exist_ok=True, parents=True)
trace = os.getenv('RENDER') == '1'
phone = os.getenv('PHONE') == '1'
site_id = os.getenv('VIEW', 'portals')
dims = (355, 814) if phone else (1280, 790)
with production() as site, sync_playwright() as pw:
    if engine == 'chromium':
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'),
                args=['--disable-gpu', '--disable-background-timer-throttling', '--disable-dev-shm-usage'])
    else:
        browser = getattr(pw, engine).launch(executable_path=os.getenv('PLAYWRIGHT_' + engine.upper()))
    page = browser.new_page(viewport=dict(zip(('width','height'),dims)), accept_downloads=True)
    page.set_default_timeout(160000)
    log = []
    page.on('pageerror', lambda err: (log.append(str(err)),print('error', str(err))))
    query = page.locator
    ev = page.evaluate
    def snap(tag):
        page.screenshot(path=root/(tag+'.jpg'), quality=91)
    def wait(condition):
        page.wait_for_function('()=>'+condition)
    def png(tag):
        with page.expect_download() as download:
            query('.light-save').click()
        file = root/(tag + '.png')
        download.value.save_as(file)
        with Image.open(file) as im:
            info = json.loads(im.info['Description'].split('reconstruction. ')[1])
            assert min(ImageStat.Stat(im.convert('RGB')).stddev)>5
            assert 'OpenStreetMap' in im.info['Source']
            assert im.size==(info['width'],info['height'])
            print(tag, info['name'], im.size, info.get('detail'), info.get('offset'))
            return info
    def position():
        return ev('[w.camera.projectionMatrix.elements.slice(), w.camera.position.toArray(), w.camera.quaternion.toArray()]')
    try:
        page.goto(site+'?portable&eco&reduced#'+site_id, wait_until='domcontentloaded')
        page.wait_for_selector('body.ready', state='attached')
        wait('!!atlas.ctrl.world&&!atlas.ctrl.locked')
        page.keyboard.press('g')
        page.wait_for_selector('.light-print')
        page.select_option('#light-quality','local')
        original = png('start')
        before = position()
        assert 'detail' not in original and 'offset' not in original
        query('.light-expand').click()
        page.wait_for_timeout(380)
        assert query('.light-target').is_hidden()
        viewport = query('.light-viewport')
        viewport.focus()
        for key in ['+', '+', '+','ArrowRight','ArrowDown']:
            viewport.press(key)
        page.wait_for_timeout(250)
        snap('compose')
        outline = query('.light-target-box').bounding_box()
        sheet = query('.light-print').bounding_box()
        assert outline and outline['width']>90
        query('.light-target').click()
        page.wait_for_selector('.light-wide')
        wait('!document.querySelector(".light-save").disabled')
        snap('detail')
        view = png('detail')
        clip = view['detail']
        box = [(outline[p]-sheet[p]+outline[n]*.5)/sheet[n] for p,n in [('x','width'),('y','height')]]
        assert abs(clip['u']-box[0])<.001 and abs(clip['v']-box[1])<.001
        assert abs(clip['side']-outline['height']/sheet['height'])<.002
        assert .08 < clip['side'] < .7
        assert max(map(abs,view['offset'])) > .1
        assert view['eye']==original['eye'] and view['orientation']==original['orientation']
        assert view['height']==original['height'] and view['width']==original['width']
        tan=lambda f: math.tan(math.radians(f)*.5)
        assert abs(tan(view['fov'])/tan(original['fov'])-clip['side'])<1e-8
        after = position()
        assert before[1:]==after[1:]
        for slot,index,scale in [(8,0,1),(9,5,-1)]:
            for s in [-1,-.5,0,.15,1]:
                wanted=(s*clip['side']+scale*(2*box[0 if slot==8 else 1]-1))/before[0][index]
                actual=(s+after[0][slot])/after[0][index]
                assert abs(wanted-actual)<.0015,(wanted,actual)
        if trace:
            query('.trace-go').click()
            wait('!document.querySelector(".light-progress").hidden')
            assert query('.light-wide').is_disabled()
            wait('document.querySelector(".light-progress").hidden')
            print('Render status',query('.light-info').inner_text())
            result = png('traced')
            assert result['samples']==4 and 'ThreeRT' in result['renderer']
            assert result['offset']==view['offset'] and result['detail']==clip
            query('.trace-compare').click()
            snap('comparison')
        def nudge(keys):
            query('.light-expand').click()
            viewport.focus()
            for key in keys:
                viewport.press(key)
            page.wait_for_timeout(270)
        nudge(['+','+','ArrowLeft','ArrowUp'])
        box2=query('.light-target-box').bounding_box()
        parent=query('.light-print').bounding_box()
        assert box2 and parent
        query('.light-target').click()
        page.wait_for_selector('.light-parent')
        child=png('closer')
        detail=child['detail']
        for axis,side,coord in [('x','width','u'), ('y','height','v')]:
            center=(box2[axis]+box2[side]/2-parent[axis])/parent[side]
            expected=clip[coord]+(center-.5)*clip['side']
            assert abs(detail[coord]-expected)<.001
            assert abs(detail['side']-clip['side']*box2[side]/parent[side])<.001
        assert child['eye']==view['eye'] and child['orientation']==view['orientation']
        assert abs(tan(child['fov'])/tan(original['fov'])-detail['side'])<1e-8
        snap('closer')
        nudge(['+']*7)
        assert query('.light-target').is_disabled() and query('.light-target-box').is_hidden()
        viewport.press('Escape')
        query('.light-parent').click()
        assert position()==after
        if trace:
            assert 'restored' in query('.light-info').inner_text()
            assert png('recovered')==result
            with Image.open(root/'traced.png') as a,Image.open(root/'recovered.png') as b:
                assert a.tobytes()==b.tobytes()
            # On rotation the completed render must keep its original aspect.
            page.set_viewport_size(dict(width=dims[1],height=dims[0]))
            page.wait_for_selector('.light-resized')
            assert png('held')==result
            page.set_viewport_size(dict(width=dims[0],height=dims[1]))
            page.wait_for_selector('.light-resized',state='hidden')
            # Keep a render parked at the parent lens, change exposure
            # in the child, then verify Back cannot restore stale pixels.
            nudge(['+','+'])
            query('.light-target').click()
            page.wait_for_selector('.light-parent')
            slider=query('#light-ev')
            slider.press('ArrowRight')
            wait('!document.querySelector(".light-parent").disabled')
            query('.light-parent').click()
            assert query('.light-traced').is_hidden()
            assert query('.trace-clear').is_hidden()
            new = png('relit')
            assert new['renderer']=='Tour' and new['detail']==clip
            assert abs(new['exposure']-view['exposure']-.1)<1e-8
            slider.press('ArrowLeft')
            wait('!document.querySelector(".light-wide").disabled')
            assert query('.light-wide').is_visible()
        assert png('previous')==view
        query('.light-wide').click()
        wait('document.querySelector(".light-wide").hidden')
        assert position()==before
        assert png('restored')==original
        assert not log,log
        print('PASS',engine,dims,site_id,'ThreeRT' if trace else 'frame')
    except Exception:
        print(page.url,log)
        snap('error')
        raise
    finally:
        browser.close()
