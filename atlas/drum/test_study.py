"""Check the independent drum viewer in an offline or hosted browser."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from PIL import Image
import io,math,os,sys,json,csv

here=Path(__file__).resolve().parent
root=Path(os.environ.get('REPO',here.parents[1]))
sys.path.insert(0,str(root/'tests'))
cwd=Path.cwd()
os.chdir(root)
from entry4 import production
os.chdir(cwd)

engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
single=os.getenv('DRUM_HTML')
errors=[]
assets=[]
if shots:=os.getenv('SHOTS'):Path(shots).mkdir(exist_ok=True,parents=True)
with production() as base,sync_playwright() as pw:
    options={}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-webgl'])
    if executable:=os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=executable
    browser=getattr(pw,engine).launch(**options)
    context=browser.new_context(viewport={'width':1440,'height':960},accept_downloads=True)
    page=base+'drum.html'
    direct=bool(single and engine!='chromium')
    if direct:page=Path(single).resolve().as_uri()
    def serve(route):
        path=route.request.url
        if path.startswith(('data:','blob:')):route.continue_()
        elif path.split('#')[0]==page:
            assets.append('drum.html')
            if single and not direct:route.fulfill(status=200,content_type='text/html',path=single)
            else:route.continue_()
        elif not single and path.startswith(base):
            assets.append(urlsplit(path).path)
            route.continue_()
        else:
            errors.append(path[:128])
            route.abort()
    context.route('**/*',serve)
    context.on('page',lambda q:q.on('pageerror',lambda err:errors.append(str(err))))
    context.on('response',lambda r:errors.append(r.url[:120]) if r.status>=400 else None)
    p=context.new_page()
    p.set_default_timeout(45000)
    p.on('console',lambda m:print(m.type,m.text[:171])if m.type in ['error','warning']else None)
    E=p.evaluate
    def ready():
        try:
            p.wait_for_function("""()=>loaded&&scene&&lastRender&&!lastRender.fast&&!job&&
              $('frame').style.visibility!=='hidden'&&$('photo').complete&&$('photo').naturalWidth===photo().w &&
              lastRender.w===view.clientWidth && lastRender.h===view.clientHeight""")
        except Exception:
            print('Load failed',errors,E("[typeof v,document.getElementById('load').textContent,document.getElementById('number').textContent]"))
            raise
        assert not errors,errors
    def click(selector):
        p.click(selector)
        ready()
    def key(name):
        p.keyboard.press(name)
        ready()
    def shot(name):
        if shots:p.screenshot(path=Path(shots)/(engine+'-'+name+'.jpg'),quality=92)
    def fit():
        selectors='html,.mast,main,.lead,.bar,.under,.notes,.circuit,.legend,.stats,.mode,.viewers,.explorer,.plate,footer,dialog,#tabs,#body,.plan'
        bad=E("""q=>[...document.querySelectorAll(q)].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
                 .map(e=>[e.tagName,e.id,e.className,e.clientWidth,e.scrollWidth])""",selectors)
        assert not bad,(p.viewport_size,bad)
    def download(selector):
        with p.expect_download()as item:p.locator(selector).click()
        return item.value.path().read_bytes()
    def rows(selector):
        return list(csv.reader(io.StringIO(download(selector).decode('utf-8-sig'))))

    p.goto(page)
    ready()
    if single:context.set_offline(True)
    print(engine,'standalone' if single else 'hosted',E('[v.i,v.j,scene.nv,scene.nt,lastRender.visible]'))
    if single:assert not set(assets)-{'drum.html'},assets
    audit=[]
    if script:=os.environ.get('AXE_PATH'):p.add_script_tag(content=Path(script).read_text())
    def axe(label):
        if not script:return
        issues=E("""async()=>{const a=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations']})
              return a.violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,3).map(q=>[q.target,q.failureSummary?.slice(0,240)])])}""")
        if issues:
            audit.append(label)
            print('audit',label,json.dumps(issues)[:870])
        else:print('audit',label,'clear')
    assert E('[v.i,v.j,v.view,v.version,scene.nt,scene.nv,!!lastRender.guides]')==[17,3,'side','estimate',96314,78005,True]
    shot('entry');fit();axe('entry')
    click('#compare');fit();axe('split')
    assert E("v.match&&v.aligned&&$('alignedModel').width===photo().w&&!$('division').hidden")
    p.focus('#wipe')
    key('End');assert E("v.mix===1")
    key('Home');assert E("v.mix===0")
    key('ArrowRight');assert E("v.mix===.05")
    box=p.locator('#wipe').bounding_box()
    frame=p.locator('#frame').bounding_box()
    p.mouse.move(box['x']+.5*box['width'],box['y']+.5*box['height'])
    p.mouse.down();p.mouse.move(frame['x']+.62*frame['width'],frame['y']+.5*frame['height'],steps=6);p.mouse.up()
    assert abs(E("v.mix")-.62)<.012
    click('#align');assert not E('v.aligned')
    click('#swap');assert E("original()&&fragment().includes('split=')&&fragment().includes('fit=off')")
    assert 'profile=original' in p.url
    click('#align')
    click('#swap')
    click('#inspect')
    key('c');assert E('inGallery()&&original()')
    key('c');click('#closer')
    key('ArrowLeft')
    assert E("Math.abs($('division').getBoundingClientRect().left+1-$('photoStage').getBoundingClientRect().left-v.mix*$('photoStage').clientWidth)<1.5 || photoScale>1&&$('frame').offsetWidth<$('photoStage').clientWidth")
    shot('comparison')
    key('Escape')
    click('#compare')
    click('#plan');fit();axe('plan')
    assert p.locator('.plan button').count()==20
    click('.plan [data-bay="14"]')
    assert E("v.i===14 && row().passed>0 && !dialog.open")
    click('#evidence');fit();axe('evidence');shot('evidence')
    click('#tabs [data-page=method]');fit();axe('sources')
    assert E("document.querySelectorAll('.source').length===Object.keys(cfg.originals).length")
    assert '6 distinct check photographs'in p.inner_text('#body')
    p.locator('#credits summary').click()
    p.wait_for_function("()=>$('register').textContent.length>1000")
    click('#tabs [data-page=help]');fit()
    click('#body [data-jump="17"]')
    click('[data-view=outside]');shot('outside')
    assert 'view=outside' in p.url
    click('[data-view=ring]')
    assert E('lastRender.visible===70554 && lastRender.guides===0')
    key('c')
    assert E('lastRender.visible===33480 && original()')
    key('c')
    # A real pick on the ring opens the sector baked at that angle.
    point=E("""()=>{for(let y=38;y<lastRender.h;y+=4){
      const x=lastRender.w/2,q=hit(x,y)
      if(q)return [x,y,q.bay]
    }}""")
    assert point
    p.locator('#model').click(position=dict(x=point[0],y=point[1]));ready()
    assert E('[v.i,v.view]')==[point[2],'front']
    click('#rail [data-bay="17"]')
    key('m')
    box=p.locator('#model').bounding_box()
    for y in [.40,.62]:
        p.locator('#model').click(position={'x':box['width']/2-4,'y':box['height']*y})
    assert E('points.length===2 && !$("points").hidden')
    result=rows('#points')
    assert len(result)==3 and [r[0]for r in result[1:]]==['A','B']
    assert abs(math.dist(*[list(map(float,r[4:7]))for r in result[1:]])-float(result[2][7]))<.000003,result
    assert E("points.every(q=>q.bay===17 && q.material)")
    shot('measuring');axe('measuring')
    click('#clear')
    p.locator('#model').focus();key('Enter');key('Shift+ArrowDown');key('Enter')
    assert E('points.length===2 && v.panY!==0')
    key('Escape')
    p.locator('#model').focus();key('ArrowLeft');key('ArrowDown')
    assert E('v.yaw===-6&&v.tilt===5')
    key('r')
    p.locator('#model').scroll_into_view_if_needed()
    box=p.locator('#model').bounding_box()
    x=box['x']+.45*box['width'];y=box['y']+.5*box['height']
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+68,y-40,steps=5);p.mouse.up();ready()
    assert E('v.yaw<-14&&v.tilt<-5')
    click('#plus');assert E('v.zoom>1.3')
    click('#settings');click('[data-finish="2"]')
    p.locator('#sun').focus();key('ArrowRight')
    assert E('v.sun===-46&&v.finish===2')
    click('#less');click('#wide');fit();key('Escape')
    assert not E('wide()')
    click('#settings');click('[data-finish="0"]');click('#less')
    click('#reset')
    png=download('#image')
    with Image.open(io.BytesIO(png)) as im:
        assert im.format=='PNG' and im.width>1600 and im.height>1000
        assert len(im.resize((72,64)).getcolors(5500))>250
        print('PNG',im.size)
    click('#inspect');click('#closer');key('ArrowLeft')
    key(']');assert E('inGallery()&&v.j===4&&photoScale===1')
    click('#lines');assert E("!v.lines && $('tracing').style.visibility==='hidden'")
    click('#lines');key('Escape')
    assert E('!inGallery()')
    data=rows('#data')
    assert len(data)==50 and len(set(d[0]for d in data[1:]))==20,len(data)
    assert sum(d[1]=='primary' for d in data)==37
    assert sum(d[1]=='extra' for d in data)==3
    assert all(d[13].startswith('https://') for d in data[1:])
    print('CSV',len(data)-1,'records')
    click('#copy')
    p.wait_for_function("()=>$('link-field')||$('notice').textContent.includes('copied')")
    if p.locator('#link-field').count():assert '#bay=18' in p.input_value('#link-field')
    p.set_viewport_size(dict(width=884,height=650))
    views=set()
    for i in range(20):
        click('#rail [data-bay="'+str(i)+'"]');fit()
        assert E("v.i===Number(document.querySelector('#rail [aria-pressed=true]').dataset.bay) && lastRender.guides>0")
        assert E("v.i")==i
        if not single:
            assert p.get_attribute('#visit','href')=='./#drum-'+str(i+1)
        click('#evidence');fit()
        for k in range(p.locator('#pairs option').count()):
            p.select_option('#pairs',str(k))
            assert p.locator('#chart .match').count()==3
        click('#dismiss')
        for j in range(E('images[v.i].length')):
            if j!=E("v.j"):click('#pictures [data-photo="'+str(j)+'"]')
            assert E("photo().h===$('photo').naturalHeight && !$('missing').offsetWidth")
            assert E("!$('tracing').innerHTML.match(/NaN|Infinity|undefined/)")
            assert E("inferred()===$('lines').disabled")
            views.add(E('photo().name'))
        key('c')
        assert E('original() && lastRender.visible>2300 && lastRender.guides>0')
        if not single:assert p.get_attribute('#visit','href').endswith('?profile=original')
        key('c')
        assert E('!original() && lastRender.visible>6000 && lastRender.guides>0')
        if i in [3,4,5,17]:
            for view in ['outside','side','front']:
                click('[data-view='+view+']')
                assert E("hit(lastRender.w*.5,lastRender.h*.5)?.bay") == i
            shot('bay-'+str(i+1))
    assert len(views)==35,sorted(views)
    if not single:assert all('/drum/'+k in assets for k in views)
    key(']');assert E('v.i===0')
    key('[');assert E('v.i===19')
    E("location.hash='bay=18&photo=2&profile=original&view=outside&zoom=1.4&angle=15&tilt=6&surface=1&x=.1&y=-.3&lines=off'")
    p.wait_for_function("()=>v.i===17&&v.finish===1");ready()
    assert E('[v.i,v.j,v.version,v.view,v.zoom,v.yaw,v.tilt,v.panX,v.panY,v.lines]')==[17,1,'original','outside',1.4,15,6,.1,-.3,False]
    assert E('fragment()===location.hash')
    p.locator('.skip').focus();key('Enter')
    assert E("v.i===17 && v.j===1 && original()")
    click('#evidence');click('[data-match="1"]')
    assert E("v.match&&inGallery()&&v.mix===.5&&original()")
    key('Escape')
    for w,h in [(1280,720),(971,710),(786,1024),(768,1024),(390,844),(320,568),(568,320)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate("window.scrollTo(0,0)")
        ready();fit()
        if w==390:
            axe('mobile')
            click('#wide');fit();key('Escape')
            click('#inspect');fit();key('Escape')
        if w<=390 or h<400:
            shot(str(w))
            click('#openPlan');fit();click('#tabs [data-page=evidence]');fit()
            click('#tabs [data-page=method]');fit();click('#dismiss')
    if os.getenv('PROJECTIONS'):
        p.add_script_tag(content=(here/'raycheck.js').read_text())
        for local in [True,False]:
            records=E("s=>verifyProjection(s)",local)
            assert len(records)==70
            good=sum(r['good']for r in records)
            total=sum(r['total']for r in records)
            maximum=max(r['maxError']for r in records)
            gaps=sum(r['holes']for r in records)
            assert maximum<.004 and good/total>.9999 and gaps<1500,(maximum,good,total,gaps)
            for r in records:
                assert r['good']>.998*r['total'] and r['holes']<600,r
                if r['version']=='estimate' and r['i']==17:assert r['counts'].get('blackiron',0)>10
            print('Reprojection',local,good,'of',total,'maximum pixel error',maximum,'no surface',gaps)
    assert not errors,errors
    if single:assert not set(assets)-{'drum.html'},assets
    if not single:
        # Missing packets leave all photographic evidence available.
        context.route('**/drum/outside.bin',lambda r:r.fulfill(body=b'invalid',status=200,content_type='application/octet-stream'))
        p.goto(page)
        p.wait_for_function("""()=>$('load').textContent.includes('could not') && $('photo').naturalWidth>0""")
        assert p.locator('#load').is_visible() and not E('loaded')
        p.click('#evidence');assert p.locator('#drawer').is_visible()
    assert not errors,errors
    assert not audit,audit
    print(engine,'OK',len(views),'details, 20 bays, both models, 7 sizes,',len(assets),'local requests')
    browser.close()
