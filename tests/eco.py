"""Render the same room at both quality levels and exercise a return to Low power."""
from loading import local
from views import browser,sync_playwright
from pathlib import Path
import os,json
server,url=local()
out=Path('tests/ui')
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as pw:
        b=browser(pw)
        c=b.new_context(viewport=dict(width=390,height=844),device_scale_factor=1,has_touch=True)
        pg=c.new_page();pg.set_default_timeout(90000)
        errors=[]
        pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else 0)
        pg.add_init_script('performance.setResourceTimingBufferSize(2500)')
        pg.goto(url+'?eco&portable&reduced#tomb?tour=inside',wait_until='domcontentloaded')
        pg.wait_for_function("window.atlas&&window.w&&w.stream.lean()")
        def stats(tag):
            pg.evaluate("w.stream.whenReady()")
            pg.wait_for_timeout(440)
            r=pg.evaluate("""()=>{
              let stats=w.stream.stats(),still=!document.querySelector('#still').hidden,
              app=atlas.ctrl.state.id,
              images=performance.getEntriesByType('resource').filter(v=>v.name.includes('/data/'))
              return {app,still,exact:atlas.ctrl.state.exact,
                requests:images.length,zones:images.filter(v=>v.name.includes('/zones/')).length,
                mb:+(images.reduce((sum,r)=>sum+r.encodedBodySize,0)/1e6).toFixed(2),
                model:Math.round(w.portable.memory/1e6),textures:stats.textures,loaded:stats.loaded,
                scaled:stats.scaled,quality:stats.quality,done:!stats.loading,
                detail:w.objects.filter(m=>m.visible&&m.geometry!==m.coarse).length}
            }""")
            print(tag,json.dumps(r),flush=True)
            pg.screenshot(path=out/('eco-'+tag+'.png'))
            assert r['done'] and not errors,(r,errors)
            return r
        def choose(setting):
            pg.evaluate("atlas.handle('settings')")
            pg.locator('[data-quality="'+setting+'"]').click()
            pg.wait_for_function("v=>atlas.settings.quality===v",arg=setting)
            pg.keyboard.press('Escape')
        r=stats('start')
        assert r['still'] and r['exact'] and r['zones']==0 and not r['loaded']
        pg.mouse.move(186,288)
        pg.mouse.down();pg.mouse.move(146,305,steps=4);pg.mouse.up()
        pg.wait_for_timeout(460)
        r=stats('look')
        assert not r['still'] and not r['exact'] and r['detail']==0 and r['zones']==0
        choose('auto')
        s=stats('adaptive')
        assert 'shrine' in s['loaded'] and s['zones']>=1 and s['detail']>0
        choose('eco')
        t=stats('return')
        assert t['detail']==0 and t['zones']==s['zones']
        pg.evaluate("atlas.section('edicule',true,true,.34)")
        z=stats('cut')
        assert z['zones']==s['zones'] and not z['still']
        pg.evaluate("atlas.visit('chapel-of-the-angel','inside',{initial:true})")
        y=stats('new')
        assert y['still'] and y['exact']
        print('First-visit data difference',round(s['mb']-r['mb'],2),'MB')
        b.close()
finally:server.shutdown()
