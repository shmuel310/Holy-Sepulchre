"""Exercise the 2006 matched night plate on every supported layout."""
from views import *
from entry4 import production
from pathlib import Path
import os
sizes=[tuple(map(int,arg.split('x'))) for arg in sys.argv[1:] or ['1440x900','1024x768','768x1024','390x844','320x568','844x390','568x320','932x430','756x812']]
out=Path(os.getenv('OUT','tests/parvis5'))
out.mkdir(exist_ok=True,parents=True)
errors=[]
with production() as url,sync_playwright() as pw:
 engine=os.getenv('BROWSER','chromium')
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling']) if engine=='chromium' else getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()+'_EXE'))
 p=b.new_page(viewport=dict(width=sizes[0][0],height=sizes[0][1]),device_scale_factor=1)
 p.set_default_timeout(75000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 p.goto(os.getenv('OFFLINE',url)+'?stills&reduced#parvis-night',wait_until='domcontentloaded',timeout=210000)
 p.wait_for_selector('.parvis-body')
 def click(selector):p.locator(selector+':visible').first.click()
 def read():
    p.evaluate('document.fonts.ready')
    p.wait_for_function("document.querySelectorAll('.parvis-body img').length===4&&[...document.querySelectorAll('.parvis-body img')].every(e=>e.naturalWidth>0)")
    assert p.locator('.paired-over img').evaluate('n=>n.naturalWidth===1330&&n.naturalHeight===1800')
    assert not p.locator('.parvis-error').is_visible()
 def screen(tag):
    if not os.getenv('NOSHOT'):p.screenshot(path=str(out/(str(w)+'-'+str(h)+'-'+tag+'.jpg')),quality=88)
 def fit():
    mask=p.evaluate("""()=> {
      const root=document.querySelector('.parvis-body')
      const spill=[root,...root.querySelectorAll('.paired-pane,.facade-layout,.study-tool,button,.study-foci,.study-side')].filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>[n.className,n.textContent.slice(0,13),n.scrollWidth,n.clientWidth])
      const a=root.querySelector('.study-window').getBoundingClientRect()
      const b=root.querySelector('.paired-pane').getBoundingClientRect()
      return [spill,a.width/a.height,a.left,a.right,b.height]
     }""")
    if mask[0] or abs(mask[1]-1330/1800)>.01 or mask[2]<-1 or mask[3]>w+1:errors.append((w,h,mask))
 def axe():
    if not os.getenv('AXE'):return
    if not p.evaluate('!!window.axe'):p.add_script_tag(path=os.environ['AXE'])
    r=p.evaluate("""async()=>{const o=await axe.run(document.querySelector('#modal'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return o.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])])}""")
    if r:errors.append(r)
 read()
 for index,(w,h)in enumerate(sizes):
    p.set_viewport_size(dict(width=w,height=h))
    p.evaluate("document.querySelector('.modal-scroll').scrollTop=0")
    read();fit();screen('start')
    # The model layer holds projected positions, the other layer holds
    # observations. A zoomed view keeps both in photograph coordinates.
    assert p.locator('#parvis-key').is_hidden()
    click('.parvis-show')
    assert p.locator('.parvis-show').get_attribute('aria-pressed')=='true' and p.locator('#parvis-key').is_visible()
    assert p.evaluate("""[...document.querySelectorAll('svg.parvis-marks path')].map(n=>n.getAttribute('d').split('M').length-1)""")==[187]*4
    assert p.locator('svg.parvis-marks:visible').count()==2
    fit()
    if index in (0,3,6):axe()
    p.evaluate("document.querySelector('.modal-scroll').scrollTop=0")
    screen('matches')
    for t in (0,1,2):
       click('[data-parvis="'+str(t)+'"]')
       assert p.locator('[data-sun]:visible').get_attribute('data-sun')==str(t)
    click('[data-detail="2"]')
    p.locator('#facade-divider').focus()
    p.keyboard.press('ArrowRight')
    assert p.locator('#facade-divider').input_value()=='51'
    p.wait_for_timeout(180)
    screen('ladder')
    assert p.evaluate("""()=>{
      const box=n=>n.getBoundingClientRect()
      const frame=box(document.querySelector('.render-pair'))
      const items=[...document.querySelectorAll('svg.parvis-marks,.paired-over img')].map(box)
      return items.length===3&&items.every(b=>Math.abs(b.width/frame.width-3.27)<.03&&Math.abs(b.left-items[0].left)<.4&&Math.abs(b.top-items[0].top)<.4)
    }""")
    click('.parvis-show')
    assert not p.locator('svg.parvis-marks:visible').count()
    click('[data-amount="0"]')
    assert p.locator('#facade-divider').input_value()=='0'
    click('[data-parvis="0"]')
    assert p.locator('#facade-divider').input_value()=='50'
    click('#study-method summary')
    fit()
    click('.parvis-body [data-go="facade"]')
    click('#modal [data-go="parvis-night"]')
    click('#modal .bar-text [data-go="facade"]')
    click('#modal .bar-text [data-go="studies"]')
    click('.research-link[data-go="parvis-night"]')
    click('#modal .bar-text [data-go="studies"]')
    assert p.evaluate('document.activeElement.dataset.go')=='parvis-night'
    click('.research-link[data-go="parvis-night"]')
    print(w,h,'tested',flush=True)
 print('issues',errors,flush=True)
 assert not errors,errors
 b.close()
