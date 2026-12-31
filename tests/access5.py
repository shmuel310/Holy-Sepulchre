"""Exercise guided views, keyboard focus and accessible naming with axe-core 4.10.
From the project root, install axe-core in tests with npm install --prefix tests --ignore-scripts axe-core@4.10.3.
"""
from views import *
import json
axe=Path(os.getenv('AXE','tests/node_modules/axe-core/axe.min.js'))
dest=Path('tests')/os.getenv('OUT','access4')
dest.mkdir(exist_ok=True,parents=True)
width,height=map(int,os.getenv('SIZE','1280x810').split('x'))
tests=sys.argv[1:] or 'home menu routes tour script detail photo plan plan-main plan-grotto plan-terrace plan-calvary plan-balcony plan-helena plan-edicule plan-roofs plan-western plan-passage plan-vartan plan-quarry help settings panoramas index studies dimensions lowdoor survey arcade helena timber-door credits gallery reading browse traces shaft-traces excavation ship drum quarry-plan drawings drawing-parvis chapel-points chapel-views skyline then-and-now'.split()
results={};errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 p=page_for(b,width,height);p.set_default_timeout(65000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://localhost:3000/?stills&reduced',wait_until='domcontentloaded')
 p.wait_for_selector('body.ready',state='attached')
 p.evaluate('document.fonts.ready')
 p.add_script_tag(path=str(axe))
 def run(key):
    if key=='home':
        p.evaluate("atlas.handle('home')")
    elif key in ['tour','reading']:
        p.evaluate("s=>atlas.visit(s,'inside',{initial:true})",'tomb' if key=='tour' else 'tomb-lamps')
    elif key.startswith('plan-'):
        p.evaluate("atlas.handle('plan')")
        p.locator('.map-tabs [data-layer="'+key.split('-',1)[1]+'"]').click()
    elif key=='index':
        p.locator('[data-pan=index]').click()
    else:
        p.evaluate("name=>atlas.handle(name)",key)
    p.wait_for_timeout(350)
    if key=='panoramas':p.wait_for_selector('.pan-frame canvas')
    if key=='helena':p.wait_for_selector('.hl-view canvas[data-rendered=preview]')
    if key=='timber-door':p.wait_for_selector('.cv-view canvas[data-object=door][data-rendered=full]')
    name=p.locator('dialog').get_attribute('data-page')if p.locator('dialog').is_visible() else 'main'
    report=p.evaluate("""async()=>{
      const v=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations']})
      return v.violations.map(t=>({id:t.id,impact:t.impact,count:t.nodes.length,examples:t.nodes.slice(0,6).map(n=>[n.target,n.failureSummary,n.html])}))
    }""")
    if key in ('survey','plan','home','tour','index','panoramas'):
        p.screenshot(path=dest/(key+'.jpg'),quality=90)
    if key=='survey':
        for view,expected in [('130',78/693),('120',233.5/2094)]:
            p.locator('[data-survey="'+view+'"]').first.click()
            ratio=p.locator('.metric-scale i').evaluate('e=>e.getBoundingClientRect().width/e.closest(".plate").getBoundingClientRect().width')
            assert abs(ratio-expected)<.0005,(view,ratio,expected)
    if key.startswith('plan-'):p.screenshot(path=dest/(key+'.jpg'),quality=90)
    results[key]=report
    print(key,name,' '.join(v['id']+'='+str(v['count']) for v in report)or 'ok',flush=True)
    (dest/'result.json').write_text(json.dumps(results,indent=1))
    if p.locator('dialog').is_visible() and not(key=='panoramas' and 'index' in tests):
        assert p.evaluate("document.querySelector('dialog').contains(document.activeElement)"),key
        p.evaluate("atlas.handle('close')")
    if p.evaluate('atlas.guide.playing'):p.evaluate('atlas.guide.pause()')
 for k in tests:run(k)
 b.close()
print('errors',errors,flush=True)
assert not errors
if os.getenv('STRICT'):assert not any(results.values())
