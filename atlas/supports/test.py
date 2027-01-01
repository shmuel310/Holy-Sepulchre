"""Verify the arcade, ruler links, keyboard use and responsive layout."""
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
single=os.getenv('SUPPORTS_HTML')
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
    url=base+'supports.html'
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
    p.set_default_timeout(16000)
    p.on('console',lambda msg:print('Console',msg.text[:90],flush=True)if msg.type=='error'else None)
    E=p.evaluate
    def ready(key=None):
        try:p.wait_for_function('k=>!!rendered && !!active && !busy && !scheduled && !rendered.quick && (!k||v.key===k)',arg=key)
        except Exception:
            print('Failed',key,errors,E("""[typeof v,document.querySelector('#status').textContent]"""),flush=True)
            picture(p,'error')
            raise
    p.goto(url)
    if single:p.context.set_offline(True)
    print('load',engine,'offline' if single else 'hosted',errors,flush=True)
    ready('pair')
    picture(p,'opening')
    print(E('[v.key,active.nt,rendered.W,rendered.H,document.body.scrollWidth,document.body.scrollHeight]'),flush=True)
    def select(k):
        p.click('#choose')
        p.click('[data-go="'+k+'"]')
        ready(k)
    if os.getenv('STILL'):
        p.click('#choose')
        picture(p,'plan')
        p.click('#close')
        for k,zone in [('c2','capital'),('c3','plinth'),('p2','all'),('p3','all'),('p8','all'),('c6','all'),('c5','capital')]:
            select(k)
            if zone!='all':
                p.click('[data-zone="'+zone+'"]');ready()
            picture(p,k+zone)
        select('pair')
        p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(400)
        ready()
        picture(p,'phone')
        p.click('#choose');picture(p,'smallplan');p.click('#close')
        p.click('#join');picture(p,'profiles')
        print('shots done',errors,flush=True)
        sys.exit(0)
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
    if single:assert len(assets)==1,assets
    assert E('[active.nt,active.nv>50000,Object.keys(stations).length,el("model").width>1200]')==[116096,True,16,True]
    def fit():
        assert E('document.documentElement.scrollWidth<=innerWidth+1&&(!modal.open||modal.scrollWidth<=modal.clientWidth+1)&&el("locator").clientHeight<144'),E('[innerWidth,document.documentElement.scrollWidth,modal.scrollWidth,el("locator").clientHeight]')
    def click(selector):
        p.click(selector)
        ready()
    def download(selector):
        with p.expect_download()as item:p.locator(selector).click()
        return item.value.path().read_bytes()
    def rows(selector):
        return list(csv.reader(io.StringIO(download(selector).decode('utf-8-sig'))))
    fit()
    click('#choose')
    axe('plan')
    assert p.locator('[data-go]').count()==17
    click('#method')
    assert '22.009 m'in p.inner_text('#body')
    click('#returnPlan');click('#close')
    click('#join')
    axe('profiles')
    data=rows('#getSections')
    assert len(data)==206 and len({r[0]for r in data[1:]})==10
    click('#close')
    data=rows('#csv')
    assert len(data)==39 and len({r[0]for r in data[1:]})==16
    published=[abs(float(r[10])-float(r[11]))for r in data[1:]if r[10]]
    assert len(published)==8 and max(published)<.08
    print('readings',max(published),'mm, sections 205',flush=True)
    click('[data-isolate="shaft"]')
    click('#measure')
    # Check pick coordinates on two separate shafts, near the first and last
    # scan lines of each. Undo the small margins before comparing heights.
    for k in ('c2','c3'):
        q=E("""key=>{
           const desc=columns[key],rows=[desc.trace[0],desc.trace.at(-1)]
           const shot=rows.map((r,i)=>{
             const a=active.basis.convert([r.x,r.y+(i?-1:1)*.017,r.z])
             const xy=project(a),pt=hit(...xy)
             markPoint(...xy)
             if(!pt)throw Error('Point missed shaft at '+xy)
             const measured=active.basis.inverse(pt.pos)
             const [u,v]=project(pt.pos)
             return [measured,pt.site,Math.hypot(xy[0]-u,xy[1]-v)]
           })
           return [shot,rendered.scale,el('total').textContent,el('sense').textContent,
             v.points[1][1]-v.points[0][1]+.034]
        }""",k)
        for xyz,site,gap in q[0]:
            assert site[0]==k and site[1]=='rotundaRose' and gap<1,(k,xyz,site,gap)
        assert abs(q[-1]-{'c2':3.600,'c3':3.545}[k])<.008,(k,q)
        print(k,'picked',round(q[-1],5),'m',q[2],flush=True)
        if k=='c2':
            axe('ruler')
            picture(p,'marks')
            export=rows('#spanCsv')
            assert len(export)==3 and export[1][1]=='A' and export[2][1]=='B'
            assert abs(float(export[2][7])+.034-q[-1])<1.e-6
            assert abs(math.dist(*[list(map(float,r[2:5]))for r in export[1:]])-float(export[1][5]))<2.e-6
            png=download('#print')
            from PIL import Image
            with Image.open(io.BytesIO(png))as img:
                assert img.format=='PNG'and img.width>1200 and img.height>800
                assert len(img.resize((72,58)).getcolors(5000))>150
        click('#wipe')
    click('#end')
    click('[data-size="2"]')
    assert E("v.zone==='above'&&el('svg').textContent.includes('1.030 m')&&el('svg').textContent.includes('1.125 m')")
    click('#restore')
    # A real pointer drag, focus-targeted rotation and the keyboard ruler.
    box=p.locator('#stage').bounding_box()
    x=box['x']+box['width']/2;y=box['y']+box['height']/2
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+65,y+50,steps=5);p.mouse.up()
    ready()
    assert E('v.spin<-18&&v.tilt>11')
    p.keyboard.press('Home');ready()
    assert E('v.spin===0&&v.zone==="all"')
    p.keyboard.press('+');ready()
    assert E('v.zoom>1.2')
    click('#restore')
    click('#sun')
    p.locator('#azimuth').focus()
    p.keyboard.press('ArrowRight');ready()
    assert E('v.solar===-40')
    click('#sun')
    click('[data-finish="2"]')
    assert E('v.finish===2&&el("mat").classList.contains("relief")')
    click('#share')
    value=p.input_value('#linkText')
    assert '#part=pair'in value and 'surface=2'in value,value
    p.fill('#linkText','#part=toString&zoom=-100')
    click('#loadLink');assert 'Check'in p.inner_text('#copied')
    p.fill('#linkText','#part=c2&turn=73&tilt=-13&zoomTo=capital&light=32&surface=1')
    click('#loadLink');ready('c2')
    assert E('v.finish===1&&v.zone==="capital"&&v.spin===73&&v.solar===32')
    picture(p,'plaster')
    click('[data-finish="0"]')
    click('#restore')
    p.locator('#stage').focus();p.keyboard.press('m')
    p.keyboard.press('ArrowUp');p.keyboard.press('Enter')
    p.keyboard.press('ArrowDown');p.keyboard.press('Enter');ready()
    assert E('v.tape&&v.points.length===2')
    p.keyboard.press('Delete')
    assert E('v.points.length===0')
    p.keyboard.press('Escape');ready()
    assert not E('v.tape')
    click('#expand')
    assert E('document.body.classList.contains("large")')
    p.keyboard.press('Escape')
    click('#photo');axe('photos')
    for i in range(10):
        p.wait_for_function('()=>document.querySelector("figure img").naturalWidth>300')
        assert p.locator('figcaption a').count()==2
        click('#moreImg')
    click('#close');click('#credits')
    p.click('#register summary')
    p.wait_for_function('()=>el("creditText").textContent.length>200000')
    click('#close')
    # Sample an independent regular grid from the actual active depth buffer.
    # Test every column and pier for finite geometry and contiguous central stone.
    total=0
    for key in E('keys'):
        select(key)
        check=E("""()=>{
          const s=stations[v.key],a=active.basis.convert([s.x,3.2,s.z])
          let valid=0,maxErr=0,mixed=0
          for(let i=1;i<31;i++)for(let j=-4;j<=4;j++){
             const p=project([a[0]+j*.064,i*.2,a[2]]),r=hit(...p)
             if(!r)continue
             valid++
             if(r.site[0]!==v.key)mixed++
             const q=project(r.pos)
             maxErr=Math.max(maxErr,Math.hypot(q[0]-p[0],q[1]-p[1]))
          }
          return [valid,maxErr,mixed,active.nt,rendered.W,document.body.scrollWidth]
        }""")
        assert check[0]>241 and check[1]<1.3 and check[2]==0,(key,check)
        total+=check[3]
        if key in ('p3','c5'):picture(p,key)
        if key=='p8':axe('pier')
    assert total==608326
    print('16 supports',total,'triangles',flush=True)
    select('pair')
    for size in [(1280,720),(1024,768),(816,1000),(768,980),(390,844),(360,780),(320,600)]:
        w,h=size
        p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(130)
        ready();fit()
        if w==390:axe('phone');picture(p,'mobile')
        click('#choose');fit()
        if w==320:picture(p,'small')
        click('#close')
    assert not errors,errors[:4]
    assert not audit,audit
    print('OK',engine,'resources',len(assets),flush=True)
    browser.close()
