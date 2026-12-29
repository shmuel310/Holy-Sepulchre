"""Published quantities, projected positions, reading order and stop links."""
from views import *
sizes=[tuple(map(int,k.split('x'))) for k in sys.argv[1:] or ['1328x826','390x844','768x1024','568x320','320x568','844x390','1110x712']]
dest=Path('tests',os.getenv('OUT','dm4'))
dest.mkdir(exist_ok=True,parents=True)
stops=['twin-shafts','portals','edicule','rotunda','arches-of-the-virgin','rock-tomb']
examples=['3.545 m','5.02 m','8.09 m','21.2 m','3.86 m','1.5 m']
errors=[]
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
  p=page_for(b,*sizes[0])
  p.set_default_timeout(90000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
  p.goto(os.getenv('OFFLINE','http://localhost:3000/')+'?stills&reduced#dimensions',wait_until='domcontentloaded',timeout=210000)
  p.wait_for_selector('#modal[data-page=dimensions]')
  def click(s):p.locator(s+':visible').first.click()
  def shot(name):p.screenshot(path=str(dest/(f'{w}x{h}-'+name+'.png')))
  for wi,(w,h) in enumerate(sizes):
    p.set_viewport_size(dict(width=w,height=h))
    for i,k in enumerate(stops):
      click('[data-dm="'+str(i)+'"]')
      p.evaluate("()=>document.querySelector('.dm-figure img').decode()")
      v=p.evaluate("""()=>{const el=s=>document.querySelector(s)
        const meta=['#modal','.dm-content','.dm-text','table','.dm-figure','.dm-visit'].map(x=>{
          const n=document.querySelector(x),r=n.getBoundingClientRect()
          return [x,r.width,n.scrollWidth,n.clientWidth,r.right,r.left]})
        const w=el('.dm-content')
        return {overflow:meta.filter(([x,width,s,c,r,l])=>s>c+2||r>innerWidth+1||l<0||width<105),
           marks:el('.dm-figure svg').getBoundingClientRect().width, label:el('.dm-text table').textContent, top:w.scrollTop, off:el('.dm-visit').dataset.place,
           refs:[...document.querySelectorAll('.dm-citations a')].map(a=>a.href)}
        }""")
      if v['overflow'] or not v['marks'] or v['top']>2:
        shot('issue'+str(i))
        raise AssertionError((w,h,i,v))
      assert examples[i] in v['label'] and v['off']==k and all(r.startswith('https://') for r in v['refs']),v
      if wi<2 or i in [0,2]:shot(str(i))
      if i==0:
        click('.dm-toggle')
        assert p.is_hidden('.dm-figure>svg')
        click('.dm-toggle')
        p.locator('.dm-content').evaluate('(el)=>el.scrollTop=el.scrollHeight')
        shot('after')
    print('passed',w,h,flush=True)
    p.keyboard.press('Home')
    p.evaluate("document.querySelector('[data-dm]').click()")
  for i,k in enumerate(stops):
      click('[data-dm="'+str(i)+'"]');click('.dm-visit')
      p.wait_for_function("k=>atlas.context.active===k",arg=k)
      p.evaluate("atlas.panels.script()")
      click('#modal [data-go=dimensions]')
      assert p.evaluate("Number(document.querySelector('[data-dm][aria-pressed=true]').dataset.dm)")==i
      click('#modal .bar-text [data-go]')
      assert p.evaluate("atlas.panels.active") in ['script','text']
      p.evaluate("atlas.panels.dimensions()")
  p.keyboard.press('Escape')
  p.evaluate("atlas.handle('sources')")
  click('#modal [data-go=dimensions]')
  p.locator('[data-dm="5"]').focus()
  p.keyboard.press('ArrowRight')
  assert p.evaluate("document.querySelector('[data-dm]').getAttribute('aria-pressed')==='true'")
  click('#modal .bar-text [data-go]')
  assert p.evaluate("atlas.panels.active")== 'sources'
  assert not errors,errors
  print('6 places and return links passed',flush=True)
  b.close()
