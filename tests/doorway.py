"""Integration check for the doorway, records and ruler transfers.
Run at project root with python tests/doorway.py chromium or webkit.
Set DOOR_HTML to check an offline companion, including the worker fallback.
"""
from pathlib import Path
from contextlib import nullcontext
import os,sys,json,math
from playwright.sync_api import sync_playwright
from entry4 import production
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
out=Path(os.getenv('OUT','tests/ui'));out.mkdir(exist_ok=True,parents=True)
offline=os.getenv('DOOR_HTML')
local=os.getenv('DOOR_LOCAL')
where=Path(Path(__file__).resolve().parents[1])/'tour'
meta=json.loads((where/'bake/doorway/cameras.json').read_text())
frames=meta['views']
mode='fallback'if local else 'offline'if offline else 'tour'
with sync_playwright()as pw,(nullcontext('http://127.0.0.1:4578/doorway.html')if offline else production())as host:
    options={}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                     args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    if val:=os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=val
    browser=getattr(pw,engine).launch(**options)
    p=browser.new_page(viewport={'width':1370,'height':917},has_touch=True)
    p.set_default_timeout(78000)
    problems=[];urls=[]
    p.on('pageerror',lambda e:(print('pageerror',str(e)[:256]),problems.append(str(e))))
    p.on('request',lambda r:urls.append(r.url) if r.url.startswith('http')else None)
    p.on('console',lambda m:print(m.type,m.text[:165])if m.type=='error'else None)
    if offline:p.route(host,lambda r:r.fulfill(path=offline,content_type='text/html;charset=utf-8'))
    if local:p.add_init_script('Object.defineProperty(window,"Worker",{value:undefined})')
    ev=p.evaluate
    base=host if offline else host+'?eco&portable&reduced'
    def wait(expr):p.wait_for_function('()=>('+expr+')')
    def loaded():
        wait('["true","error"].includes(document.querySelector(".dw-canvas")?.dataset.ready)')
        assert ev('document.querySelector(".dw-canvas").dataset.ready')=='true'
        p.wait_for_timeout(180)
    def shoot(key):
        p.screenshot(path=out/('door-'+engine+'-'+mode+'-'+key+'.jpg'),quality=92)
    def data(name):return p.locator('[data-d-'+name+']')
    def button(name):return data('action='+name)
    def click(a):button(a).click()
    def switch(panel):
        data('page='+panel).click()
        loaded()
    def input(k):return data('input='+k)
    def save(selector='[data-d-action=save]'):
        with p.expect_download() as download:
            p.locator(selector).click()
        return json.loads(download.value.path().read_text())
    def visit(link):
        p.goto(base+link,wait_until='domcontentloaded')
        loaded()
    def canvas():return p.locator('.dw-view')
    def tap(x,y):
        canvas().scroll_into_view_if_needed()
        r=canvas().bounding_box()
        p.mouse.click(r['x']+r['width']*x,r['y']+r['height']*y)
    def count():return p.locator('.dw-point').count()
    def measure(pts):
        assert len(pts['points'])==2,pts
        a,b=pts['points']
        n=math.dist(a['xyz'],b['xyz'])
        assert n>.0005 and abs(pts['readings']['distance']-n)<.000001
        for q in pts['points']:
            x,y,z=q['xyz']
            assert math.dist([-z,y,x+.79],q['local'])<1.e-6
            assert abs(q['heightAboveChapel']+.112-y)<1.e-6
    def sizes(w,h):
        p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(300)
        result=ev("""()=>{
          const root=document.querySelector('.dw')
          return [root,...root.querySelectorAll('.dw-side,.dw-actions,.dw-tabs,.dw-light,.dw-switch,.dw-pair,.dw-tools,.dw-checks,.dw-total,.dw-ruler-field,.dw-band-legend')].filter(x=>x.clientWidth>0&&x.scrollWidth>x.clientWidth+1).map(x=>[x.className,x.clientWidth,x.scrollWidth])
        }""")
        assert not result,(w,h,result)
        assert ev('document.documentElement.scrollWidth<=innerWidth+1')
    def church(info,auto=False):
        if offline:return
        if not auto:click('launch')
        wait('window.atlas?.ctrl?.ruler?.pair?.doorway')
        pair=ev('atlas.ctrl.ruler.pair')
        assert pair['data']['link']==info['link'],(pair['data']['link'],info['link'])
        assert math.dist(ev('atlas.ctrl.view.eye.toArray()'),frames[pair['state']['key']]['eye'])<.000001
        assert math.dist(pair['data']['points'][0]['xyz'],info['points'][0]['xyz'])<1.e-6
        ev('document.querySelector(".ru-source").focus()')
        assert p.locator('.ru-source').inner_text().strip()=='Doorway'
        saved=save('.ru-export')
        assert saved['evidence']==pair['data']
        assert ev("""()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect()
          return ['.ru-a','.ru-b'].every(s=>{
            const n=rect(s)
            return n.x>3&&n.x<innerWidth-3&&n.y>rect('.ru-bar').bottom&&n.y<rect('.ru-card').top
          })
        }""")
        shoot('3d-'+str(info['page']))
        p.locator('.ru-source').click()
        loaded()
        assert count()==2
        again=save()
        assert again['link']==info['link']
        assert again['readings']==info['readings']
    def full():
        wait('document.querySelector(".dw-view").dataset.quality==="full" && document.querySelector(".dw-spinner").hidden')
    def arrive(link):
        ev("""url=>{
           if(document.querySelector('.dw'))document.querySelector('.dw').dataset.old='true'
           location.hash=url
        }""",link)
        wait('document.querySelector(".dw")&&!document.querySelector(".dw").dataset.old')
        loaded()
    def range_to(n):
        input('height').evaluate("""(s,n)=>{
            s.value=n
            s.dispatchEvent(new Event("input",{bubbles:true}))
        }""",n)
        loaded()
        full()
    def touch_at(x,y):
        canvas().scroll_into_view_if_needed()
        box=canvas().bounding_box()
        p.touchscreen.tap(box['x']+x*box['width'],box['y']+y*box['height'])
    def copied():
        click('copy')
        wait('!!document.querySelector(".dw-copy-status").textContent')
        return p.locator('.dw-address').input_value()
    def fingerprint():
        return ev("""()=>{
            const c=document.querySelector('.dw-view')
            const values=c.getContext('2d').getImageData(0,0,c.width,c.height).data
            let checksum=0
            for(let i=0;i<values.length;i+=4)checksum=Math.imul(65599,checksum)+(values[i]<<16)+(values[i+1]<<8)+values[i+2]|0
            return [c.width,c.height,checksum]
        }""")
    def exercise_controls():
        ev("Object.defineProperty(navigator,'clipboard',{value:undefined})")
        arrive('#doorway?page=section&cut=1&pick=bt1200.0~bt1200.1')
        print('Section with preselected endpoints',p.locator('.dw-band').count())
        assert count()==2 and p.locator('.dw-band').count()==2
        assert abs(save()['readings']['distance']-.108924)<1.e-6
        tap(.271,.417)
        print('Hatching',p.locator('.dw-banner').inner_text())
        assert count()==2
        assert 'hatching' in p.locator('.dw-banner').inner_text()
        for mm in [960,1080,1160,1200,1235,1240,1245,1300,1310]:
            range_to(mm)
            print('Cut',mm,p.locator('.dw-band').count(),count(),button('through').inner_text().splitlines()[-1])
            assert count()==(2 if mm<=1240 else 0)
            assert p.locator('.dw-band').count()==sum(button(part).is_enabled()for part in ('through','lip'))
            if mm<=1240:
                assert abs(save()['points'][0]['heightAboveChapel']-mm/1000.)<.000001
        assert p.locator('.dw-closed').is_visible() and button('through').is_disabled()
        range_to(1200);click('lip')
        assert abs(save()['readings']['distance']-.152032)<2.e-6
        data('cut=line').click();loaded()
        assert not p.locator('.dw-band').count()
        switch('relief')
        click('clear')
        canvas().focus()
        p.keyboard.press('Enter')
        loaded()
        print('Centre marked',count())
        if count():click('clear')
        input('detail').select_option('3')
        data('mode=stone').click();loaded()
        input('light').focus();p.keyboard.press('Home');loaded()
        click('plus')
        canvas().focus()
        for k in ['ArrowRight','ArrowUp','Shift+ArrowRight','Shift+ArrowDown']:
            p.keyboard.press(k)
        loaded();full()
        touch_at(.366,.352);touch_at(.61,.375)
        loaded()
        print('Touched',count())
        assert count()==2
        turned=save();measure(turned)
        assert all(q['type']=='marble' for q in turned['points'])
        link=copied()
        print('Rotated view',link[:193])
        assert link.endswith(turned['link']) and 'detail=3' in link and 'light=0' in link
        before=fingerprint()
        arrive(turned['link'])
        assert count()==2 and input('detail').input_value()=='3'
        again=save()
        assert again['link']==turned['link'] and again['readings']==turned['readings']
        print('Rotated',before,fingerprint())
        assert before==fingerprint()
        assert input('light').input_value()=='0'
        shoot('turned')
        click('clear')
        sizes(390,844)
        switch('photos')
        data('view=angel14').click();loaded()
        input('layer').select_option('threert');loaded()
        input('marks').check()
        input('outlines').check()
        click('plus');click('plus')
        p.locator('.dw-split').focus();p.keyboard.press('Shift+ArrowRight')
        pos=p.locator('.dw-split').get_attribute('aria-valuenow')
        assert pos=='58'
        touch_at(.33,.38);touch_at(.71,.47)
        assert count()==2
        photo=save()
        assert 'overlay=3' in photo['link'] and 'frame=' in photo['link']
        link=copied()
        assert link.endswith(photo['link'])
        arrive(photo['link'])
        assert input('marks').is_checked() and input('outlines').is_checked()
        assert p.locator('.dw-split').get_attribute('aria-valuenow')==pos
        assert save()['readings']==photo['readings']
        print('Photo',photo['link'][:190])
        shoot('replayed')
        # Fast tab changes during a saved selection must not revive a stale result.
        ev("""()=>{
           for(const page of ['section','relief','section','photos','relief','section','photos'])
             document.querySelector('[data-d-page='+page+']').click()
        }""")
        loaded()
        assert input('layer').input_value()=='threert' and count()==2
        arrive('#doorway?pick=p999~r1000,1000,1,2,3,4,5,6,7,8,9,10&detail=999&mm=900&light=999&frame=-999,0,0,0,0,2')
        full()
        assert count()==0 and input('detail').input_value()=='0' and input('light').input_value()=='133'
        click('wide');loaded()
        assert ev('document.querySelector(".dw").dataset.wide')=='true'
        click('wide');loaded()
        assert ev('document.querySelector(".dw").dataset.wide')=='false'
        print('Verified height, cutoff, touch, replay, validity, large view and tabs',problems)
        assert not problems
    try:
        visit('#doorway')
        full()
        if not offline:wait('window.atlas?.ctrl?.world&&!atlas.ctrl.waiting')
        print(mode,'opened using',canvas().get_attribute('data-engine'),flush=True)
        if local:assert canvas().get_attribute('data-engine')=='local'
        sizes(1370,917)
        assert not any(k.endswith('angel23.bin') for k in urls)
        shoot('first')
        assert count()==0 and button('save').is_disabled() and button('launch').is_disabled()
        tap(.44,.39)
        tap(.57,.425)
        wait('document.querySelectorAll(".dw-point").length===2')
        result=save()
        measure(result)
        assert all(q['type']=='marble' for q in result['points'])
        print('Relief',result['readings'])
        church(result)
        click('clear')
        input('example').select_option('0')
        assert count()==2
        study=save()
        measure(study)
        assert study['points'][0]['name']=='Red cross'
        assert abs(study['sensitivity']['max']-.0007484)<.000001
        assert len(study['sensitivity']['leave'])==5
        switch('photos')
        assert count()==2
        shoot('compare')
        data('view=angel25').click()
        loaded()
        input('layer').select_option('threert')
        loaded()
        p.locator('.dw-split').focus()
        p.keyboard.press('ArrowRight')
        assert p.locator('.dw-split').get_attribute('aria-valuenow')=='51'
        input('marks').check()
        assert data('spot').count()==11,data('spot').count()
        input('tracks').check()
        assert data('spot').count()>150
        input('outlines').check()
        shoot('overlays')
        input('tracks').uncheck()
        input('marks').uncheck()
        input('outlines').uncheck()
        click('clear')
        data('flip=model').click()
        tap(.38,.4);tap(.6,.55)
        assert count()==2
        result=save()
        assert all(q['key']=='angel25' for q in result['points'])
        measure(result)
        print('Camera',result['readings'])
        church(result)
        switch('section')
        loaded()
        click('through')
        result=save()
        measure(result)
        assert abs(result['readings']['distance']-.108924)<1.e-6
        data('cut=cut').click()
        p.wait_for_timeout(2000)
        full();shoot('section')
        church(save())
        if not offline:
            click('plan')
            wait('document.querySelector("#sc-range")?.value==="1200"')
            assert p.locator('.sc-door').get_attribute('open') is not None
            p.locator('#sc-range').focus()
            p.keyboard.press('ArrowRight')
            p.locator('.bar-text [data-go=doorway]').click()
            loaded()
            assert input('height').input_value()=='1205'
            assert data('cut=cut').get_attribute('aria-pressed')=='true'
            click('plan')
            wait('document.querySelector("#sc-range")?.value==="1205"')
            p.locator('#sc-range').focus()
            p.keyboard.press('End')
            p.locator('[data-sc=carving]').click()
            loaded()
            assert input('height').input_value()=='1310'
            assert button('lip').is_disabled()
        print('Checked sections and return paths')
        for k in frames:
            if ev('document.querySelector(".dw").dataset.pageView')!='photos':switch('photos')
            data('view='+k).click();loaded()
            sizes(390,844)
            if k=='fac152':shoot('phone')
            data('flip=photo').click()
            if count():click('clear')
            tap(.5,.4);tap(.5,.62)
            result=save();measure(result)
            assert all(q['key']==k for q in result['points'])
            if k in ['fac152','angel17']:church(result)
            sizes(1180,863)
            print(k,result['readings']['distance'],flush=True)
        for w,h in [(320,720),(375,812),(768,1024),(820,393),(880,701),(1370,917)]:
            sizes(w,h)
        switch('relief')
        if offline:
            visit(result['link'])
            assert count()==2
            sizes(1370,917)
            exercise_controls()
            assert all(u==host for u in urls),urls[:3]
        else:
            link=study['link']+'&ruler=1'
            ev('l=>location.hash=l',link)
            church(study,True)
        print('Errors',problems)
        assert not problems
        print('ok')
    except Exception:
        print('State',ev('[location.hash.slice(0,255),document.body.className,document.querySelector(".dw-canvas")?.dataset.ready,document.querySelector(".dw-banner")?.textContent]'),problems)
        shoot('error')
        raise
    finally:browser.close()
