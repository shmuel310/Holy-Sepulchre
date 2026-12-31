"""Exercise deliberate local bookmarks, time links and keyboard access without any external traffic."""
from views import page_for,sync_playwright
from pathlib import Path
import os,sys,json,re,subprocess
from urllib.parse import urlsplit,parse_qs
sizes=sys.argv[1:] or ['1366x862','393x852','320x568','844x390']
dest=Path('tests')/os.getenv('OUT','bookmarks')
dest.mkdir(exist_ok=True,parents=True)
allLines=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
 import {cues} from './tour/src/cues.mjs'
 import {byId} from './tour/src/stops.mjs'
 console.log(JSON.stringify(Object.entries(cues).filter(([k,v])=>byId[k]&&v.length).map(([k,v])=>[k,v.map(c=>[c.time,c.line])])))
"""]))
assert len(allLines)==102 and sum(len(r)for k,r in allLines)==317
base='http://localhost:3000/?reduced&stills'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 errors=[]
 for n,size in enumerate(sizes):
  w,h=map(int,size.split('x'))
  p=page_for(b,w,h);p.set_default_timeout(90000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.received=s}}})""")
  if n==len(sizes)-1:p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new DOMException('No access','SecurityError')}})""")
  def go(key):p.evaluate('k=>atlas.handle(k)',key)
  def click(s):p.locator(s).first.click()
  def shot(key):
    if os.getenv('NOSHOT'):return
    p.screenshot(path=dest/(key+'-'+size+'.jpg'),quality=90)
  def openUrl(hash):
    p.goto(base+hash,wait_until='domcontentloaded')
    p.wait_for_function("document.body.matches('.ready')&&!atlas.ctrl.locked")
    p.evaluate('document.fonts.ready')
  openUrl('#tomb?tour=inside&at=5.159')
  p.wait_for_function('Math.abs(atlas.guide.position-5.159)<.1')
  go('script')
  wrap=p.locator('.transcript')
  line=wrap.locator('a[data-line]').nth(2)
  expected=float(line.get_attribute('data-line'))
  assert wrap.locator('[aria-current=true]').count()==1
  assert line.get_attribute('href').startswith('#tomb?tour=inside&at=')
  assert p.locator('#modal .modal-scroll').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  shot('transcript')
  click('[data-go=bookmark-save]')
  assert ('Saved for this visit' if n==len(sizes)-1 else 'Saved on this device')in p.locator('.bookmark-feedback').inner_text()
  click('[data-go=copy]')
  url=p.evaluate('window.received')
  q=parse_qs(urlsplit(url).fragment.split('?')[1])
  assert q['tour']==['inside'] and abs(float(q['at'][0])-5.159)<.1,url
  p.wait_for_function('!atlas.panels.isOpen')
  go('home')
  if n!=len(sizes)-1:
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function("document.body.matches('.ready')&&!atlas.ctrl.locked")
  go('routes')
  assert 'The burial chamber' in p.locator('.saved-go').inner_text()
  assert 'Stop 7 of 12' in p.locator('.saved-go').inner_text()
  assert p.locator('.saved-go').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  shot('routes')
  click('.saved-go')
  p.wait_for_function('Math.abs(atlas.guide.position-5.159)<.1&&!atlas.ctrl.locked')
  assert p.evaluate("atlas.context.active==='tomb' && atlas.context.tour==='inside' && !atlas.guide.playing")
  go('script')
  line.focus()
  line.press('Enter')
  p.wait_for_function("t=>!atlas.panels.isOpen&&atlas.guide.playing&&atlas.guide.position>t+.06",arg=expected)
  p.evaluate('atlas.guide.pause()')
  assert abs(p.evaluate('atlas.guide.position')-expected)<2
  p.evaluate("atlas.visit('james-chair','western',{initial:true,time:4.125})")
  p.wait_for_function('!atlas.ctrl.locked')
  go('script')
  read=wrap.locator('a[data-line]').nth(1)
  started=float(read.get_attribute('data-line'))
  read.click()
  p.wait_for_function("t=>atlas.guide.reading&&atlas.guide.playing&&atlas.guide.position>t+.075",arg=started)
  go('script')
  click('[data-go=bookmark-save]')
  go('menu')
  assert p.locator('.saved-go').count()==1 and 'Three chapels on the parvis' in p.locator('.saved-go').inner_text()
  click('.saved-forget')
  assert not p.locator('.saved-go').count() and p.evaluate("document.activeElement.dataset.go==='routes'")
  go('routes')
  assert not p.locator('.saved-go').count()
  go('close')
  if n==0:
    errors.extend(p.evaluate("""rows=>{
     const failed=[]
     for(const [id,entries] of rows){
       atlas.visit(id,null,{initial:true});atlas.handle('script')
       const l=[...document.querySelectorAll('.transcript a[data-line]')]
       if(l.length!==entries.length||l.some((a,i)=>a.textContent!==entries[i][1]||Number(a.dataset.line)!==entries[i][0]))failed.push(id)
       atlas.panels.close(false)
     }
     return failed
    }""",allLines))
    for key in ['999','-6','NaN','Infinity','7e6','0.123456']:
      openUrl('#tomb?tour=inside&at='+key)
      assert p.evaluate('atlas.guide.position===0')
    p.evaluate("""localStorage.setItem('sacred-atlas.holy-sepulchre.bookmark.1',JSON.stringify({id:'__proto__',time:7,tour:'constructor'}))""")
    go('routes')
    assert not p.locator('.saved-go').count()
  p.close()
  print('saved position, replacement, deep link and replay',size,flush=True)
 assert not errors,errors
 b.close()
