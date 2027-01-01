"""Check full, moving and low-power detail against the same served room."""
from entry4 import production
from playwright.sync_api import sync_playwright
import os, sys

browser_name = sys.argv[1] if len(sys.argv)>1 else 'chromium'
with production() as base, sync_playwright() as pw:
    opts = {}
    if browser_name=='chromium':
        opts.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                    args=['--disable-gpu','--disable-dev-shm-usage'])
    if exe:=os.getenv('PLAYWRIGHT_'+browser_name.upper()):
        opts['executable_path']=exe
    browser=getattr(pw,browser_name).launch(**opts)
    page=browser.new_page(viewport={'width':1120,'height':700})
    page.set_default_timeout(120000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(base+'?portable&reduced#catholicon',wait_until='domcontentloaded')
    page.wait_for_function('document.body.classList.contains("ready")')
    page.evaluate('w.stream.whenReady()')
    result=page.evaluate("""()=>{
      const candidates=w.objects.filter(o=>o.detailedZones&&(o.detailedZones&(1<<7)))
      const rail=candidates.find(o=>o.name==='cath.furnish.polished')
      if(!rail)throw Error('No detail for the sanctuary railing')
      const current=()=>rail.geometry.index
      const draw=flags=>w.render({cpu:true,walk:1,...flags})
      const render=()=>{draw({fast:true});return current()}
      const improved=render()
      const same=render()===improved
      draw({fast:true,enhanced:true})
      const enhanced=current()===improved
      draw({fast:false})
      const restored=current()===rail.high&&rail.geometry===rail.fine
      w.stream.detail('eco')
      const coarse=render()
      const eco=rail.geometry===rail.coarse&&coarse!==improved
      w.stream.detail('auto')
      const again=render()===improved
      const count=candidates.filter(o=>o.visible&&o.geometry===o.fine).length
      const labels=Array.from(candidates,r=>r.name)
      return {labels,count,same,enhanced,restored,eco,again,small:coarse.count/3,
        moving:improved.count/3,stationary:rail.high.count/3}
    }""")
    print(browser_name,result)
    assert result['count']>=3
    assert all(result[k] for k in ('same','enhanced','restored','eco','again'))
    assert 0<result['small']<result['moving']<result['stationary']
    assert not errors,errors
    browser.close()
