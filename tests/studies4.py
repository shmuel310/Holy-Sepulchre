"""Visit each study and return to the selected card. Validate all screen sizes."""
from views import *
from entry4 import production
from pathlib import Path
sizes=[tuple(map(int,arg.split('x'))) for arg in sys.argv[1:] or ['1440x900','1024x768','768x1024','390x844','320x568','844x390','568x320','932x430','756x812']]
dest=Path('tests',os.getenv('OUT','study4'))
dest.mkdir(exist_ok=True,parents=True)
errors=[]
with production() as url,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 p=page_for(b,*sizes[0])
 p.set_default_timeout(80000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 p.goto(os.getenv('OFFLINE',url)+'?stills&reduced#studies',wait_until='domcontentloaded',timeout=210000)
 p.wait_for_selector('#modal[data-page=studies]')
 def click(s):
    p.locator(s+':visible').first.click()
 def screen(k):
    if not os.getenv('NOSHOT'):p.screenshot(path=str(dest/(str(w)+'x'+str(h)+'-'+k+'.png')))
 def fit():
    p.evaluate('document.fonts.ready')
    results=p.evaluate("""()=>[...document.querySelectorAll('.modal-bar,.modal-scroll,.research-link,.menu-links .row')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className+' '+e.textContent.slice(0,24))""")
    assert not results,results
    assert p.evaluate("document.querySelector('.modal-close').getBoundingClientRect().right<=innerWidth+1")
 def at(k):
    assert p.evaluate("atlas.panels.active") == k,(k,p.evaluate("atlas.panels.active"))
 for i,(w,h) in enumerate(sizes):
    if i:
       p.set_viewport_size(dict(width=w,height=h))
       p.evaluate("atlas.panels.close()")
       click('#tools [data-go=menu]')
    else:click('#modal .bar-text [data-go=menu]')
    fit();screen('menu')
    click('#modal [data-go=studies]')
    p.wait_for_function("[...document.querySelectorAll('.research-link img')].every(e=>e.naturalWidth>0)")
    at('studies');fit();screen('top')
    keys=p.evaluate("[...document.querySelectorAll('.research-link')].map(e=>e.dataset.go)")
    assert keys==["skyline","chapel-views","chapel-points","then-and-now","drawings","excavation","dimensions","measurements","helena","st-helena","traces","carvings","portals-study","facade","parvis-night","vault","arcade","east-study","metalwork","shrine","survey","lowdoor","doorway"],keys
    for k in keys if i in (0,3) else keys[-1:]:
        selector='.research-link[data-go="'+k+'"]'
        click(selector)
        at('facade' if k in ('lowdoor','parvis-night','shrine','arcade','vault','skyline','chapel-views','then-and-now','drawings','excavation') else 'networks' if k=='chapel-points' else k)
        p.wait_for_timeout(90)
        click('#modal .bar-text [data-go=studies]')
        at('studies')
        assert p.evaluate("document.activeElement.dataset.go")==k
        assert p.evaluate("""()=>{let bounds=document.querySelector('.modal-scroll').getBoundingClientRect(), r=document.activeElement.getBoundingClientRect();return r.bottom<=bounds.bottom+1&&r.top>=bounds.top-1}"""),(w,h,k)
    screen('bottom')
    print(w,h,'return links',len(keys) if i in (0,3) else 1,'passed',flush=True)
 assert not errors,errors
 print('ok',flush=True)
 b.close()
