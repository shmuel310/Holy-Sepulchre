"""Visit the published Edicule plans, trace a segment and open it in the 3D cutaway.
Run at project root with python tests/planRuler.py chromium or webkit.
"""
from pathlib import Path
import os,sys,json,math
from entry4 import production,sync_playwright
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
out=Path(os.getenv('OUT','tests/ui'))
out.mkdir(parents=True,exist_ok=True)

def check(browser,base):
    p=browser.new_page(viewport=dict(width=1292,height=874))
    p.set_default_timeout(100000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)[:250]))
    urls=[]
    fail=True
    def scene(route):
        nonlocal fail
        urls.append(route.request.url)
        if fail:
            fail=False
            route.fulfill(body=b'short')
        else:route.continue_()
    p.route(base+'data/slices.bin',scene)
    p.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{
        writeText:async s=>{window.scLink=s}
    }})""")
    q=p.locator
    click=lambda s:q(s).first.click()
    select=lambda k:q('.sc-menu select').select_option(k)
    E=p.evaluate
    def wait(s):p.wait_for_function('()=>('+s+')')
    def loaded():p.wait_for_selector('.sc-room:not(.sc-pending) .sc-live',state='visible')
    def action(name):click('[data-sc="'+name+'"]')
    def at(h):click('[data-sc-height="'+str(h)+'"]')
    def layer(k):click('[data-sc-layer="'+k+'"]')
    def shot(key):
        p.screenshot(path=out/(engine+'-ruler-'+key+'.jpg'),quality=89)
    def fits():
        problems=E("""()=>{
            const box=document.querySelector('.modal-scroll')
            const rect=box.getBoundingClientRect()
            const result=[]
            for(const n of box.querySelectorAll('button,select,input,canvas,summary,.sc-grid,.sc-bar,.sc-diagram,.sc-actions')){
                if(!n.offsetWidth)continue
                const r=n.getBoundingClientRect()
                if(r.x<rect.left-1||r.right>rect.right+1||n.scrollWidth>n.clientWidth+2&&n.tagName!=='SELECT'&&n.tagName!=='INPUT')
                    result.push([n.className||n.tagName,n.textContent.slice(0,24),r.left,r.right,n.clientWidth,n.scrollWidth])
            }
            if(box.scrollWidth>box.clientWidth+1)result.push(['page',box.clientWidth,box.scrollWidth])
            return result
        }""")
        assert not problems,problems
    def save(selector='[data-sc=save]'):
        with p.expect_download()as record:click(selector)
        return json.loads(record.value.path().read_text())
    def verify(m):
        a,b=m['points']
        assert abs(math.dist(a['xyz'],b['xyz'])-m['metres'])<.000003
        assert abs(math.dist(a['pixel'],b['pixel'])/m['scalePxPerM']-m['metres'])<.000003
        assert abs(m['heightAboveRotundaM']-.112-m['heightAboveChapelM'])<.000001
        for point in [a,b]:
            x,y,z=point['xyz']
            assert abs(x+.79-point['localXZ'][0])<.000001
            assert abs(z-point['localXZ'][1])<.000001
            assert abs(y-m['heightAboveRotundaM'])<.000001
    def check3d(record,write=True):
        wait('window.w&&atlas.ctrl.world')
        action('launch')
        wait('atlas.ctrl.ruler.active&&atlas.ctrl.ruler.pair?.section')
        data=E("""()=>{
            const s=atlas.ctrl.state
            const top=document.querySelector('.ru-bar').getBoundingClientRect().bottom
            const bottom=document.querySelector('.ru-card').getBoundingClientRect().top
            const check=[...document.querySelectorAll('.ru-end')].map(n=>{
                const r=n.getBoundingClientRect()
                return [r.x,r.y,!n.hidden&&r.x>=0&&r.x<innerWidth&&r.y>top&&r.y<bottom]
            })
            return [s.mode,s.level,s.cut,s.cleared,check,Number(document.querySelector('#ruler').dataset.metres)]
        }""")
        assert data[:2]==['section','edicule'] and data[3] and abs(data[2]-record['heightAboveRotundaM'])<1e-8,data
        assert abs(data[5]-record['metres'])<.000003 and all(h[-1] for h in data[4]),data
        assert q('.ru-source').inner_text()=='Plan'
        if write:
            report=save('.ru-export')
            assert report['evidence']==record
            assert abs(report['metres']['distance']-record['metres'])<.000003
            shot('cut')
        click('.ru-source')
        loaded()
        assert E('!atlas.ctrl.ruler.active')
        assert q('.sc-menu select').input_value()==record['link'].split('span=')[1].split('&')[0]
    try:
        p.goto(base+'?portable&eco&reduced#survey',wait_until='domcontentloaded')
        p.wait_for_selector('#sc-open')
        assert not urls
        for mode in ['floor','vault']:
            click('[data-survey="'+mode+'"]')
            assert q('#sc-open').is_hidden()
            assert q('#reveal').is_visible()
        click('[data-survey="120"]')
        click('#sc-open')
        p.wait_for_selector('[data-sc=retry]')
        assert len(urls)==1
        action('retry');loaded()
        assert len(urls)==2
        fits()
        default=save();verify(default)
        assert default['metres']==.473519 and default['source']=='model'
        assert default['reference']['licence'].endswith('/4.0/')
        at(130)
        upper=save();verify(upper)
        assert upper['source']=='plan' and upper['reference']['licence'].endswith('/3.0/')
        assert q('[data-sc-row="130"] [data-sc-value=model]').inner_text()=='Closed'
        click('.sc-door summary')
        q('#sc-range').focus()
        p.keyboard.press('Home')
        assert q('#sc-range').input_value()=='960'
        assert q('.sc-aperture b').first.inner_text()=='0.63 m'
        E("""()=>{const s=document.querySelector('#sc-range');s.value=1200;s.dispatchEvent(new Event('input'))}""")
        assert q('.sc-aperture b').all_text_contents()==['0.15 m','0.11 m']
        shot('profile')
        click('.sc-door summary')
        print(engine,'oblique views, packet retry, two printed scales and height profile passed',flush=True)
        at(120)
        keys=q('.sc-menu option').evaluate_all("nodes=>nodes.map(n=>n.value)")
        assert len(keys)==20
        count=0
        for k in keys[:-1]:
            select(k)
            assert not q('[data-sc=centre].sc-clipped').count(),k
            count+=q('[data-sc-value]:enabled').count()
            assert q('[data-sc-value][aria-pressed=true]').count()==1
            assert q('[data-sc=save]').is_enabled()
        assert count==53,count
        for k in ['lip','through']:
            select(k);at(130)
            for op in ['launch','save','link']:assert q('[data-sc="'+op+'"]').is_disabled()
            at(120)
        select('door')
        click('[data-sc-row="130"] [data-sc-value=plan]')
        report=save();verify(report)
        assert 1.58<report['metres']<1.61
        action('link')
        assert E('window.scLink')==base+'?portable&eco&reduced'+report['link']
        E('location.hash="survey?height=120&span=middle&layer=both&source=model"')
        wait('document.querySelector(".sc-menu select")?.value==="middle"')
        loaded()
        E('location.hash=window.scLink.split("#")[1]')
        wait('document.querySelector(".sc-menu select")?.value==="door"')
        loaded()
        assert save()==report
        check3d(report)
        assert save()==report
        print(engine,'all 53 readings, linked plan and 3D export passed',flush=True)
        at(120)
        action('full')
        layer('plan');action('new')
        canvas=q('.sc-frame canvas')
        canvas.focus();p.keyboard.press('Enter')
        for _ in range(11):p.keyboard.press('ArrowRight')
        p.keyboard.press('Enter')
        custom=save();verify(custom)
        assert custom['source']=='plan' and 'custom' in custom['link']
        layer('model')
        assert save()['source']=='plan'
        at(130)
        assert q('[data-sc=save]').is_disabled()
        action('new')
        rect=canvas.bounding_box()
        x,y=rect['x']+rect['width']*.5,rect['y']+rect['height']*.5
        p.mouse.click(x-77,y-44);p.mouse.click(x+65,y+43)
        byMouse=save();verify(byMouse)
        assert byMouse['source']=='model'
        p.mouse.move(x-77,y-44);p.mouse.down()
        p.mouse.move(x-29,y+42,steps=5);p.mouse.up()
        moved=save();verify(moved)
        assert moved['metres']<byMouse['metres']*.8
        at(120)
        assert save()['points']==custom['points']
        at(130)
        assert save()['points']==moved['points']
        action('undo')
        assert q('[data-sc=save]').is_disabled()
        action('new');action('snap')
        canvas.focus();p.keyboard.press('Enter')
        assert 'Snapped' in q('.sc-status').inner_text()
        for _ in range(6):p.keyboard.press('ArrowLeft')
        p.keyboard.press('Enter')
        snapped=save();verify(snapped)
        assert snapped['source']=='model'
        action('link')
        E('location.hash=window.scLink.split("#")[1]')
        wait('document.querySelector(".sc-menu select")?.value==="custom"&&!document.querySelector("[data-sc=save]").disabled')
        loaded()
        assert abs(save()['metres']-snapped['metres'])<.000003
        action('plus');action('plus');action('minus');action('centre')
        print(engine,'keyboard, pointer, edge snaps, independent levels and custom link passed',flush=True)
        select('chapel')
        normal=save();verify(normal)
        for width,height in [(1170,732),(850,620),(760,375),(390,844),(320,568)]:
            p.set_viewport_size(dict(width=width,height=height))
            p.wait_for_timeout(180)
            for k in keys[:-1]:
                select(k)
                assert not q('[data-sc=centre].sc-clipped').count(),(k,width)
            select('chapel')
            action('centre')
            fits();shot(str(width))
            assert q('.sc-badge').inner_text()=='3.40 m'
            if width in (390,320):
                check3d(normal,False)
                fits()
        action('back')
        assert q('[data-survey="130"]').get_attribute('aria-pressed')=='true'
        assert q('#sc-open').is_visible()
        print(engine,'five viewport sizes, cutaway return and standard comparison passed',flush=True)
        p.goto(base+'?portable&eco&reduced&entry=1#survey?height=130&span=door&layer=both&source=plan&ruler=1',
               wait_until='domcontentloaded')
        wait('window.atlas?.ctrl.ruler?.active && document.querySelector(".ru-source")')
        assert abs(E('atlas.ctrl.state.cut')-1.412)<1e-8
        click('.ru-source')
        loaded()
        assert q('.sc-menu select').input_value()=='door'
        assert q('[data-sc-row="130"] [data-sc-value=plan]').get_attribute('aria-pressed')=='true'
        for suffix,expected in [('130',1.412),('120',1.312),('9999',1.312)]:
            E("location.hash='#cutaway-edicule?height="+suffix+"&clear=1'")
            wait('atlas.ctrl.state.cleared && atlas.ctrl.state.mode==="section" && Math.abs(atlas.ctrl.state.cut-'+str(expected)+')<1e-8 && location.hash.indexOf("height")<0')
        E("location.hash='#survey?span=custom&points=NaN,0,123,2'")
        # Malformed points fall back to the comparison for the current
        # cutaway. Cleared furnishings select the paving view.
        p.wait_for_selector('[data-survey="floor"][aria-pressed=true]')
        assert not q('.sc-room').is_visible()
        click('[data-survey="120"]')
        p.wait_for_selector('#sc-open')
        assert not errors,errors
        print(engine,'standalone entry links and invalid parameters passed',flush=True)
    except Exception:
        print('Errors',errors[:3],E('[location.hash,document.querySelector(".sc-live")?.textContent,document.querySelector(".sc-status")?.textContent,document.body.className]'),flush=True)
        shot('failure')
        raise
    finally:p.close()

if __name__=='__main__':
    with sync_playwright()as pw,production() as host:
        opt={}
        if engine=='chromium':
            opt.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                       args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling'])
        if exe:=os.getenv('PLAYWRIGHT_'+engine.upper()):opt['executable_path']=exe
        b=getattr(pw,engine).launch(**opt)
        try:check(b,host)
        finally:b.close()
