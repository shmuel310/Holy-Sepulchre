from views import *
dest=Path('tests')/os.getenv('OUT','compactPlan4')
dest.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1366,855)
 p.set_default_timeout(20000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://localhost:3000/?stills&reduced#stone-of-unction',wait_until='domcontentloaded')
 p.wait_for_selector('body.ready',state='attached')
 p.evaluate('document.fonts.ready')
 p.keyboard.press('p')
 p.wait_for_selector('.map-illustration')
 assert p.locator('.you').get_attribute('aria-label').startswith('Current location, Stone of Unction')
 count=p.locator('.stop-row').count()
 def snap(w,h,name):
    p.set_viewport_size({'width':w,'height':h})
    p.evaluate('()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))')
    v=p.evaluate("""()=>{const visible=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length), pins=visible('.plan-pin,.connector,.you,.paper-tools,.map-key')
    const clashes=[]
    for(const [i,e] of pins.entries()){
      const a=e.getBoundingClientRect()
      for(const [j,t] of pins.slice(0,i).entries()){
        const b=t.getBoundingClientRect(),dx=Math.min(a.right,b.right)-Math.max(a.left,b.left),dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
        if(dx>3&&dy>3)clashes.push([e.dataset.name||e.className,t.dataset.name||t.className,[dx,dy].map(Math.round)])
      }
    }
    return [visible('.plan-pin').length,clashes]}""")
    print(name,w,v,flush=True)
    if name=='fit':assert count==p.locator('.stop-row').count()
    if not os.getenv('NOSHOT'):p.locator('.map-illustration').screenshot(path=dest/(name+str(w)+'.jpg'),quality=94)
    return v
 fails=[]
 for w,h in [(1366,855),(1024,691),(850,390),(675,377),(572,320),(390,844),(320,565),(360,640),(768,1024),(724,573),(435,903)]:
    v=snap(w,h,'fit')
    if v[1]:fails.append(w)
    if w==572:
        assert v[0]<count
        x=p.locator('.plan-pin[hidden]').first.get_attribute('data-place')
        pin=p.locator('.plan-pin[data-place="'+x+'"]')
        row=p.locator('.stop-row[data-place="'+x+'"]')
        row.focus()
        assert pin.is_visible() and p.locator('.map-tip').inner_text()==pin.get_attribute('data-name')
        p.keyboard.press('Tab')
        assert pin.is_hidden()
        p.locator('.map-illustration').focus()
        for k in range(4):p.keyboard.press('+')
        assert p.locator('.plan-pin:visible').count()==count
        p.keyboard.press('0')
        assert pin.is_hidden()
        p.keyboard.press('Shift+Tab')
        snap(w,h,'back')
 print('all',count,errors,fails,flush=True)
 b.close()
 assert not errors and not fails
