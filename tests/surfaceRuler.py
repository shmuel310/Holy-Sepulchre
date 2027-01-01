"""Verify the nine ray grids in the production viewer.

Use Playwright with Chromium or WebKit. A stored witness is a hit on a face of
the original mesh. It was recorded before depth encoding and lens inversion.
"""
from pathlib import Path
import json, math, os, sys
from playwright.sync_api import sync_playwright
from entry4 import production

engine = sys.argv[1] if len(sys.argv)>1 else 'chromium'
out = Path(os.getenv('OUT', 'tests/ui'))
out.mkdir(parents=True,exist_ok=True)
tour = Path(__file__).resolve().parents[1]/'tour'
photos = json.loads((tour/'src/landmarks.json').read_text())
grids = json.loads((tour/'bake/landmarks/grids/grid.json').read_text())['views']
errors = []
with sync_playwright() as pw, production() as host:
    opts = {}
    if engine=='chromium':
        opts.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                    args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    if exe:=os.getenv('PLAYWRIGHT_'+engine.upper()):
        opts['executable_path']=exe
    browser=getattr(pw,engine).launch(**opts)
    p=browser.new_page(viewport={'width':1350,'height':848})
    p.set_default_timeout(80000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda e:errors.append((e.status,e.url)) if e.status>=400 else None)
    ev=p.evaluate
    base=host+'?portable&eco&reduced'
    def wait(s):p.wait_for_function('()=>('+s+')')
    def image():wait('document.querySelector(".lm-status")?.hidden')
    def button(key):return p.locator('[data-lm='+key+']')
    def click(key):button(key).click()
    def active(key):return button(key).get_attribute('aria-pressed')=='true'
    def count():return p.locator('.lm-dot').count()
    def screenshot(name):
        p.screenshot(path=out/('surface-'+engine+'-'+name+'.jpg'),quality=88)
    def save(selector='[data-lm=save]'):
        with p.expect_download() as record:p.locator(selector).click()
        return json.loads(record.value.path().read_text())
    def tap(x,y):
        p.locator('.lm-field').scroll_into_view_if_needed()
        r=p.locator('.lm-camera').bounding_box()
        p.mouse.click(r['x']+r['width']*x,r['y']+r['height']*y)
    def model(data):
        wait('atlas.ctrl.ruler.active&&document.querySelector("#ruler").dataset.points==="2"')
        assert p.locator('.ru-compare').is_hidden()
        assert abs(float(p.locator('#ruler').get_attribute('data-metres'))-data['measurements']['distance'])<.000001
        pair=ev('atlas.ctrl.ruler.pair')
        camera=photos[pair['k']]['views'][pair['view']]
        assert math.dist(ev('atlas.ctrl.view.eye.toArray()'),camera['eye'])<.000001
        assert [pt['index'] for pt in data['points']]==pair['cells']
        assert ev("""()=>{
            const bounds=s=>document.querySelector(s).getBoundingClientRect()
            return ['.ru-a','.ru-b'].every(s=>{
                const r=bounds(s)
                return r.x>7&&r.x<innerWidth-7&&r.y>bounds('.ru-bar').bottom&&r.y<bounds('.ru-card').top
            })
        }""")
    def panel():
        assert ev("""()=>{
          const panel=document.querySelector('.lm-body')
          return panel.scrollWidth<=panel.clientWidth+1&&[...panel.querySelectorAll('button,table')].every(n=>{
              const b=n.getBoundingClientRect()
              return !n.offsetWidth||(b.left>=-1&&b.right<=innerWidth+1&&n.scrollWidth<=n.clientWidth+2)
          })
        }""")
    try:
        p.route('**/data/sight/*.bin',lambda r:r.fulfill(body=b'broken'),times=1)
        p.goto(base+'#measurements?site=unction&mesh=1',wait_until='domcontentloaded')
        button('retry').wait_for()
        assert button('basic').is_visible()
        click('retry')
        image()
        assert active('mesh')
        click('edges')
        image()
        assert active('edges') and p.locator('.lm-lines').is_visible()
        assert ev('document.querySelector(".lm-lines").width===1280')
        click('three')
        image()
        assert active('edges') and active('three')
        click('pick')
        image()
        assert active('mesh') and active('gauge') and count()==0
        click('project')
        assert count()==2
        check=save()
        assert [round(x['surfaceMinusMark'],3) for x in check['comparison']]==[-.04,-.051]
        screenshot('finials')
        click('reverse')
        assert save()['comparison']==check['comparison'][::-1]
        click('clear')
        tap(.25,.655)
        tap(.78,.655)
        assert count()==2
        pair=save()
        assert pair['modelTriangles']==16110299 and 'comparison' not in pair
        a,b=pair['points']
        assert abs(math.dist(a['xyz'],b['xyz'])-pair['measurements']['distance'])<.000003
        click('reverse')
        assert save()['points'][0]['xyz']==b['xyz']
        click('undo')
        assert count()==1
        click('clear')
        p.locator('.lm-field').focus()
        p.keyboard.press('ArrowLeft')
        assert p.locator('.lm-depth').is_visible()
        p.keyboard.press('Enter')
        p.keyboard.press('Shift+ArrowRight')
        p.keyboard.press('Space')
        step=save()['points']
        assert step[1]['index']==step[0]['index']+1
        p.locator('.lm-field').focus()
        p.keyboard.press('Backspace')
        assert count()==1
        p.keyboard.press('Delete')
        p.keyboard.press('+')
        assert count()==0 and p.locator('.lm-field.lm-zoomed').count()==1
        tap(.35,.44)
        tap(.62,.49)
        assert count()==2
        p.locator('[data-lm-view="1"]').click()
        image()
        assert count()==0 and button('undo').is_disabled()
        print(engine,'Retry, both renders, outlines, offsets, keyboard and zoom passed',flush=True)
        seen=set()
        for k,d in photos.items():
            for i,cam in enumerate(d['views']):
                name=d['sources'][str(cam['id'])]['key']
                w=grids[name]['witness']
                line=[w[5],w[-7]]
                ids=','.join(str(row[0]) for row in line)
                target=f'#measurements?site={k}&view={i}&cells={ids}&edges=1'
                ev('v=>location.hash=v',target)
                wait('document.querySelector(".lm-lines")?.dataset.view==='+json.dumps(name))
                image()
                data=save()
                assert data['camera']==name and active('pick')
                for point, (index,mm,*xyz) in zip(data['points'],line):
                    assert point['index']==index and point['distanceFromEye']==mm/1000
                    assert math.dist(point['xyz'],xyz)<.00051
                seen.add(name)
        assert len(seen)==9
        print('Matched 18 independent ray endpoints in nine registered views',flush=True)
        p.goto(base+'&study=direct'+pair['tour']+'&ruler=1',wait_until='domcontentloaded')
        model(pair)
        assert save('.ru-export')['evidence']==pair
        p.locator('.ru-source').click()
        image()
        assert active('mesh') and active('edges') and active('pick')
        assert save()==pair
        for w,h in [(1350,848),(390,844),(320,568),(844,390),(568,320),(1024,768)]:
            p.set_viewport_size({'width':w,'height':h})
            p.wait_for_timeout(200)
            p.locator('.lm-stage').scroll_into_view_if_needed()
            panel()
            screenshot(str(w))
            click('launch')
            model(pair)
            screenshot(str(w)+'-world')
            p.locator('.ru-source').click()
            image()
            assert count()==2
        click('launch')
        model(pair)
        p.locator('.ru-clear').click()
        assert ev('atlas.ctrl.ruler.active&&!atlas.ctrl.ruler.pair&&atlas.ctrl.state.exact')
        p.keyboard.press('Escape')
        assert not ev('atlas.ctrl.ruler.active')
        ev('location.hash="measurements?site=adam&view=1&cells=9999999,0&ruler=1"')
        image()
        assert active('pick') and count()==0 and not ev('atlas.ctrl.ruler.active')
        assert not errors,errors
        print('Direct entry, paired exports, six viewport sizes, exit and invalid addresses passed')
    except Exception:
        print('State',ev('[location.hash,document.querySelector(".lm-status")?.textContent,document.body.className]'),errors)
        screenshot('error')
        raise
    finally:
        browser.close()
