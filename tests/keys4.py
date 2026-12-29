"""Exercise keyboard-only interactions at a guided stop."""
from views import *
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 errors=[]
 for w,h in [(1280,810),(390,844),(770,375)]:
    p=page_for(b,w,h)
    p.set_default_timeout(25000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto('http://localhost:3000/?stills&reduced#tomb?tour=inside',wait_until='domcontentloaded')
    p.wait_for_selector('body.ready',state='attached')
    p.wait_for_function("document.querySelector('#reader').textContent.includes('The burial chamber')")
    p.evaluate('document.fonts.ready')
    press=p.keyboard.press
    def focus():return p.evaluate("document.activeElement.getAttribute('data-go')||document.activeElement.tagName")
    def modal(page,where):
       p.wait_for_selector('dialog[open][data-page="'+page+'"]')
       assert p.locator('#modal-title').inner_text()
       assert p.evaluate('document.querySelector("dialog").contains(document.activeElement)'),page
       press('Tab')
       if not p.evaluate('document.querySelector("dialog").contains(document.activeElement)'):press('Tab')
       assert p.evaluate('document.querySelector("dialog").contains(document.activeElement)'),page
       press('Escape')
       p.wait_for_selector('dialog[open]',state='detached')
       assert focus()==where,(focus(),where)
    def tabto(go):
       for k in range(35):
          if focus()==go:return k
          press('Tab')
       raise AssertionError((w,go,focus()))
    print(w,'menu tabs',tabto('menu'),flush=True)
    press('Enter')
    modal('menu','menu')
    for key,page in [('p','plan'),('h','help'),('i','detail'),('v','panorama')]:
       press(key)
       modal(page,'menu')
    press('p')
    p.wait_for_selector('dialog[data-page="plan"]')
    press('Tab')
    assert p.evaluate("document.activeElement.dataset.layer==='main'")
    press('Enter')
    assert p.evaluate("document.activeElement.matches('.map-tabs [data-layer=main][aria-pressed=true]')")
    press('Escape')
    p.wait_for_selector('dialog[open]',state='detached')
    print(w,'notes tabs',tabto('script'),flush=True)
    press('Space')
    modal('text','script')
    print(w,'next tabs',tabto('next'),flush=True)
    press('Enter')
    p.wait_for_function("atlas.context.active!=='tomb' && document.querySelector('#reader').textContent.includes('Stop') && !document.querySelector('#reader').textContent.includes('The burial chamber')")
    print('next stop',p.locator('#reader').inner_text(),'focus',focus(),flush=True)
    before=focus()
    press('[')
    p.wait_for_function("document.querySelector('#reader').textContent.includes('The burial chamber')")
    print('prev stop',p.locator('#reader').inner_text(),'focus',focus(),flush=True)
    if before!='next' or focus()!='next':errors.append((w,'focus after step',before,focus()))
    press('Shift+Tab')
    assert focus()=='back',focus()
    press('Enter')
    p.wait_for_function("document.querySelector('#reader').textContent.includes('Stop 6')")
    assert focus()=='back',focus()
    p.close()
 b.close()
 print('errors',errors,flush=True)
 assert not errors
