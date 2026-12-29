"""Cold navigation under fixed network conditions. Run from the project root."""
from views import browser,sync_playwright
import json,os,sys,subprocess,contextlib
from pathlib import Path
@contextlib.contextmanager
def production():
    from views import root
    host=Path(root).resolve().parent/'serve.mjs'
    p=subprocess.Popen(['node',str(host)],env={**os.environ,'PORT':'0'},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    try:
        line=p.stdout.readline()
        assert 'on port' in line,line
        yield 'http://127.0.0.1:'+line.strip().split(' ')[-1]+'/'
    finally:
        p.terminate()
        p.wait(10)
def entry(b,url,width,height,link,mbps=20):
    context=b.new_context(viewport=dict(width=width,height=height),has_touch=width<800,device_scale_factor=1)
    pg=context.new_page()
    pg.set_default_timeout(90000)
    pg.add_init_script("""performance.setResourceTimingBufferSize(2000)
       window.addEventListener('click',()=>performance.mark('click-seen'),{once:true,capture:true})
    """)
    if os.getenv('NO_WORKER'):
        pg.add_init_script('delete window.Worker')
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    session=context.new_cdp_session(pg)
    session.send("Network.enable")
    # Each case creates an independent, empty browser context.
    session.send("Network.emulateNetworkConditions",dict(offline=False,latency=55,downloadThroughput=mbps*125000,uploadThroughput=2*125000))
    pg.goto(url+'?reduced'+link,wait_until='domcontentloaded')
    pg.wait_for_function("()=>window.atlas&&atlas.ctrl")
    def frame(name):
        pg.evaluate("""async name=>{
          const img=document.querySelector('#rendered')
          if(!img.src||img.closest('[hidden]'))throw Error('Missing image '+name)
          await img.decode()
          await new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f)))
          performance.mark(name)
          return img.dataset.view
         }""",name)
    frame('first-frame')
    if not link:
        pg.evaluate('performance.mark("begin-request")')
        pg.locator('#hero [data-go=begin]').click()
        pg.evaluate('performance.mark("begin-click")')
        pg.wait_for_function("()=>!!atlas.context.active")
        frame('guided-frame')
        pg.evaluate('atlas.guide.pause()')
    pg.wait_for_selector('body.ready',state='attached')
    pg.evaluate('performance.mark("ready")')
    def result():
        r=pg.evaluate("""()=>{
           const t=performance.getEntriesByType('resource')
           const marks=Object.fromEntries(performance.getEntriesByType('mark').map(x=>[x.name,Math.round(x.startTime)]))
           return {marks,mb:+(t.reduce((s,v)=>s+v.encodedBodySize,0)/1e6).toFixed(2),
             js:t.filter(e=>e.name.endsWith('viewer.js')).map(e=>e.encodedBodySize),stop:atlas.context.active,frame:document.querySelector('#still').hidden?'live':'still',
             stream:w.stream.stats().requested,mode:w.software?'software':'gpu',
             ready:!!w,errors:[]}
        }""")
        r['errors']=errors
        print(mbps,width,height,link or 'landing',json.dumps(r,ensure_ascii=False),flush=True)
        assert not errors and r['stop'] and r['ready'],r
    result()
    if os.getenv('CAP_ENTRY'):
        Path('tests/ui').mkdir(exist_ok=True)
        pg.screenshot(path='tests/ui/entry-'+str(width)+ ('-'+link.split('?')[0][1:] if link else '')+'.png')
    context.close()
if __name__=='__main__':
    with production() as url:
        with sync_playwright() as pw:
            b=browser(pw) if not os.getenv('NO_GL') else pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
            for spec in sys.argv[1:] or ['1440x900','390x844','390x844@tomb','1366x768@edicule']:
                size,_,link=spec.partition('@')
                width,height=map(int,size.split('x'))
                entry(b,url,width,height,'#'+link+'?tour=inside' if link else '',float(os.getenv('MBPS','20')))
            b.close()
