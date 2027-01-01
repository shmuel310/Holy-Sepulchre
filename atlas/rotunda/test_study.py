"""Verify registered photographs, ruler links, keyboard use and responsive layout."""
from pathlib import Path
import os,sys,csv,io,json,math
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
root=Path(os.environ.get('REPO',here.parents[1]))
sys.path.insert(0,str(root/'tests'))
initial_directory=Path.cwd()
os.chdir(root)
from entry4 import production
os.chdir(initial_directory)

engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
single=os.getenv('ROTUNDA_HTML')
assets=[]
shots=os.getenv('SHOTS')
if shots:Path(shots).mkdir(exist_ok=True,parents=True)
def picture(page,name):
    if shots:page.screenshot(path=Path(shots)/(engine+'-'+name+'.png'))
with production()as base,sync_playwright()as pw:
    options={}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-webgl'])
    if exec_path:=os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=exec_path
    browser=getattr(pw,engine).launch(**options)
    context=browser.new_context(viewport={'width':1440,'height':956},accept_downloads=True)
    errors=[]
    url=base+'rotunda.html'
    def serve(route):
        path=route.request.url
        if path.startswith((base,'data:','blob:')):
            if path.startswith(base):assets.append(urlsplit(path).path)
            if single and path.startswith(url):
                route.fulfill(status=200,content_type='text/html',path=single)
            else:route.continue_()
        else:
            errors.append(path[:145])
            route.abort()
    context.route('**/*',serve)
    context.on('page',lambda q:q.on('pageerror',lambda err:errors.append(str(err))))
    context.on('response',lambda r:errors.append(r.url[:140])if r.status>=400 else None)
    p=context.new_page()
    p.set_default_timeout(35000)
    p.on('console',lambda msg:print('Console',msg.text[:90],flush=True)if msg.type=='error'else None)
    E=p.evaluate
    def ready(key=None):
        try:p.wait_for_function('k=>!!window.imageFit && !!loaded && (!k||v.key===k)',arg=key)
        except Exception:
            print('Failed camera',key,errors,E("""[v.key,loaded,id("status").textContent,token,dialog.open,...[id("photo"),id("drawing")].map(e=>[e.src.slice(0,100),e.complete,e.naturalWidth,e.naturalHeight])]"""),flush=True)
            picture(p,'error')
            raise
    p.goto(url)
    if single:p.context.set_offline(True)
    p.wait_for_timeout(600)
    print('load',assets,errors,E('document.querySelector("#status")?.textContent'),flush=True)
    ready()
    print(engine,'loaded',E('[v.key,chosen.length,inverse.length,frame.W,frame.H,document.body.scrollWidth,document.body.scrollHeight]'),flush=True)
    picture(p,'opening')
    assert E('inverse.length===1986&&chosen.length===1444')
    if not single:assert len(assets)<=5 and not any('/data/'in path for path in assets)
    else:assert len(assets)==1
    audit=[]
    if script:=os.environ.get("AXE_PATH"):p.add_script_tag(content=Path(script).read_text())
    def axe(label):
        if not script:return
        issues=E("""async()=>{const a=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations']})
             return a.violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,3).map(q=>[q.target,q.failureSummary?.slice(0,150)])])}""")
        if issues:
            audit.append(label)
            Path('audit-'+label+'.json').write_text(json.dumps(issues,indent=1))
        print('Audit',label,[q[0]for q in issues],flush=True)
    axe('entry')
    p.locator('#edges').click()
    p.wait_for_function('()=>grid?.key===v.key&&!id("contours").hidden')
    p.locator('#photoOnly').click()
    picture(p,'traced')
    p.locator('#gauge').click()
    stage=p.locator('#stage')
    stage.focus()
    p.keyboard.press('ArrowLeft')
    p.keyboard.press('Enter')
    assert E('measuring() && v.ends.length===1 && measureData().readings[0].range>1')
    i=E('v.ends[0]')
    p.keyboard.press('ArrowRight')
    p.keyboard.press('Enter')
    assert E('v.ends.length===2 && measureData().total>0')
    p.keyboard.press('Backspace')
    assert E('v.ends.length===1')
    box=stage.bounding_box()
    p.mouse.click(box['x']+box['width']*.61,box['y']+box['height']*.42)
    assert E('v.ends.length===2')
    saved=E('code()')
    end=E('v.ends')
    assert end[0]==i and 'edges=1' in saved and 'span=' in saved
    measured=E('measureData()')
    picture(p,'surface')
    axe('ruler')
    p.locator('#gaugeInfo').click()
    axe('detail')
    with p.expect_download()as d:p.locator('#spanCsv').click()
    rows=list(csv.reader(io.StringIO(d.value.path().read_text())))
    assert len(rows)==3 and all(len(q)==15 for q in rows)
    assert abs(float(rows[1][12])-measured['total'])<.000051 and rows[1][12:]==rows[2][12:]
    p.locator('#close').click()
    p.locator('#gaugeClear').click()
    assert E('!v.ends.length')
    p.locator('#save').click()
    p.locator('#shareText').fill(saved)
    p.locator('#loadCode').click()
    ready('onion17')
    assert E('v.ends')==end and E('measureData()')==measured
    p.locator('#split').click()
    p.locator('#edges').click()
    p.locator('#marks').click()
    assert E('v.marks && !v.gauge')
    p.locator('#later').click()
    p.wait_for_timeout(240)
    sel=E('v.pick')
    link=p.locator('#rulerLink').get_attribute('href')
    code=E('code()')
    print('picked',sel,code,link[:119],flush=True)
    picture(p,'feature')
    axe('feature')
    assert 'ring0.'in link and 'vault0.'in link
    assert E('v.z>2.5 && v.pick!==null && camera.matches.some(a=>a[0]===v.pick)')
    target=p.locator('[data-follow][aria-pressed="false"]').first
    camera=target.get_attribute('data-follow')
    target.click()
    ready(camera)
    assert E('v.pick')==sel
    assert E('v.marks')
    if not single:
        with p.expect_popup()as tab:p.locator('#rulerLink').click()
        q=tab.value
        q.wait_for_function('()=>!!window.drawIcons&&measure.points.length===2&&whenReady()&&!raf')
        coords=q.evaluate('measure.points.map(p=>p.pos.map(x=>Math.round(1000*x)))')
        assert q.locator('#surface').is_hidden()
        assert coords==E('[features.points[v.pick].slice(2,5),features.points[v.pick].slice(5,8)]')
        assert q.evaluate('measure.points.every(p=>{let [x,y]=project(p.pos);return x>=0&&x<=cf.w&&y>=0&&y<=cf.h})')
        picture(q,'ruler')
        q.close()
    p.locator('#unpick').click()
    p.locator('#marks').click()
    p.locator('#photoOnly').click()
    assert E('v.split===0')
    p.locator('#modelOnly').click()
    assert E('v.split===100')
    p.locator('#split').click()
    p.locator('#reset').click()
    stage=p.locator('#stage')
    stage.focus()
    p.keyboard.press('Equal')
    assert E('v.z')>1
    p.keyboard.press('ArrowDown')
    p.keyboard.press('ArrowRight')
    p.keyboard.press('ArrowRight')
    assert E('v.x>.5 && Math.abs(frame.cut-frame.W/2)<.01 && !id("handle").hidden')
    p.keyboard.press('Shift+ArrowLeft')
    assert E('v.split===45 && Math.abs((frame.cut-frame.start)/frame.width-.45)<.0001')
    p.keyboard.press('Shift+ArrowRight')
    p.keyboard.press('0')
    assert E('v.z===1')
    p.locator('#expand').click()
    assert E('document.body.classList.contains("large")')
    p.keyboard.press('Escape')
    assert not E('document.body.classList.contains("large")')
    p.locator('#gallery').click()
    assert p.locator('.photoNav button').count()==13
    picture(p,'gallery')
    axe('gallery')
    p.locator('.photoNav [data-key="onion17"]').click()
    ready('onion17')
    p.locator('#methods').click()
    assert '513 mm'in p.locator('#dialogContent').text_content()
    with p.expect_download()as file:p.locator('#csv').click()
    lines=list(csv.reader(io.StringIO(file.value.path().read_text())))
    assert len(lines)==1987 and all(len(row)==14 for row in lines)
    p.locator('#close').click()
    proofs=json.loads((here/'witness.json').read_text())
    tested=0
    p.locator('#edges').click()
    for name in E('names'):
        p.locator('#strip [data-key="'+name+'"]').click()
        ready(name)
        assert E('camera.matches.every(a=>inverse[a[0]].includes(v.key))')
        detail=E('cfg.bays[v.key]||null')
        arch=p.locator('#arch')
        assert arch.locator('svg').count()==1
        if detail:
            assert arch.get_attribute('href')==f'drum.html#bay={detail[0]}&photo={detail[1]}&split=0.5'
            assert 'in this photo'in arch.inner_text()
        else:
            assert name in ('onion11','edc10')and arch.get_attribute('href')=='drum.html'
        p.wait_for_function('()=>!!grid&&grid.key===v.key&&!id("contours").hidden')
        witness=proofs[name]
        checks=E("""rows=>rows.map(([i,mm,x,y,z])=>{
            const sample=sampleAt(grid,i)
            if(!sample||Math.round(sample.range*1000)!==mm)return Infinity
            const [a,b]=px(sample.u,sample.t)
            if(nearestIndex(sample)!==i)return Infinity
            return length3(sample.pos,[x,y,z])
            function nearestIndex(sample){return Math.floor(sample.t*grid.h/grid.lens[1])*grid.w+Math.floor(sample.u*grid.w/grid.lens[0])}
        })""",witness)
        assert len(checks)==96 and max(checks)<.00053
        tested+=len(checks)
        if E('!!cfg.rt[v.key]'):
            p.locator('[data-rt="1"]').click()
            ready(name)
            assert E('v.trace && id("drawing").naturalWidth===1280')
            assert E('cfg.rt[v.key].passes===24 && cfg.rt[v.key].faces>100000 && decode(code()).trace')
            if name=='onion17':picture(p,'three-'+name)
            p.locator('[data-rt="0"]').click()
            ready(name)
    assert tested==1248
    print('cameras passed, requests',len(assets),'witnesses',tested,flush=True)
    p.locator('#save').click()
    p.locator('#shareText').fill(code)
    p.locator('#loadCode').click()
    ready('onion17')
    assert E('v.pick')==sel
    p.locator('#citations').click()
    p.wait_for_function('()=>id("notices").textContent.length>100000')
    p.locator('#close').click()
    p.evaluate('choose("onion18")')
    ready('onion18')
    p.locator('#gauge').click()
    p.wait_for_function('()=>measuring()')
    E('addCell(33327);addCell(412217)')
    for w,h in [(320,568),(390,844),(430,896),(640,360),(768,1024),(1024,768),(1260,720),(1920,1080)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(150)
        if w in [320,390,640,1024]:picture(p,'phone'+str(w))
        if w==390:axe('mobile')
        issue=E("""()=>[...document.querySelectorAll('main,.titlebar,#side,.mast,button,a,footer')].filter(el=>{
         if(!el.clientWidth||el.matches('.skip')||el.closest('#strip'))return false
         const rect=el.getBoundingClientRect()
         return el.scrollWidth>el.clientWidth+3||rect.right>innerWidth+3||rect.left< -3
        }).map(el=>[el.id||el.tagName,el.scrollWidth-el.clientWidth])""")
        print(w,h,issue,flush=True)
        assert not issue and E('document.body.scrollWidth<=innerWidth')
    p.locator('#modelOnly').click()
    assert E('getComputedStyle(id("after")).visibility==="hidden"')
    p.locator('#photoOnly').click()
    assert E('getComputedStyle(id("before")).visibility==="hidden"')
    print('errors',errors)
    assert not errors and not audit,audit
    if single:assert len(assets)==1
    browser.close()
