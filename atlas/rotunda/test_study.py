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
        p.wait_for_function('k=>!!window.imageFit && !!loaded && (!k||v.key===k)',arg=key)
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
    p.locator('#marks').click()
    p.locator('#later').click()
    p.wait_for_timeout(240)
    sel=E('v.pick')
    link=p.locator('#rulerLink').get_attribute('href')
    code=E('code()')
    print('picked',sel,code,link[:119],flush=True)
    picture(p,'feature')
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
    p.locator('.photoNav [data-key="onion17"]').click()
    ready('onion17')
    p.locator('#methods').click()
    assert '513 mm'in p.locator('#dialogContent').text_content()
    with p.expect_download()as file:p.locator('#csv').click()
    lines=list(csv.reader(io.StringIO(file.value.path().read_text())))
    assert len(lines)==1987 and all(len(row)==14 for row in lines)
    p.locator('#close').click()
    for name in E('names'):
        p.locator('#strip [data-key="'+name+'"]').click()
        ready(name)
        assert E('camera.matches.every(a=>inverse[a[0]].includes(v.key))')
        if E('!!cfg.rt[v.key]'):
            p.locator('[data-rt="1"]').click()
            ready(name)
            assert E('v.trace && id("drawing").naturalWidth===1280')
            assert E('cfg.rt[v.key].passes===24 && cfg.rt[v.key].faces>100000 && decode(code()).trace')
            if name=='onion17':picture(p,'three-'+name)
            p.locator('[data-rt="0"]').click()
            ready(name)
    print('cameras passed, requests',len(assets),flush=True)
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
    for w,h in [(320,568),(390,844),(430,896),(640,360),(768,1024),(1024,768),(1260,720),(1920,1080)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(150)
        if w in [320,390,640,1024]:picture(p,'phone'+str(w))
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
    assert not errors
    if single:assert len(assets)==1
    browser.close()
