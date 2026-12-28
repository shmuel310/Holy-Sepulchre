from views import *
import csv,json
out=Path('tests/ui')
with sync_playwright() as pw:
 b=browser(pw)
 for east in (False,True):
  label='shrine' if east else 'facade'
  key='eastface' if east else 'portico'
  p=page_for(b,1376,860)
  p.set_default_timeout(55000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
  p.goto('http://localhost:3000/?stills&reduced#'+label,wait_until='domcontentloaded')
  p.wait_for_selector('.paired-pane')
  def hit(k):p.locator(k).first.click()
  def tab(k):hit('[data-mode-index="'+str(k)+'"]')
  def snap(name):
   p.evaluate("document.fonts.ready")
   p.wait_for_timeout(440)
   p.screenshot(path=out/('fit-'+key+'-'+name+'.png'))
  tab(2)
  p.wait_for_function('Array.from(document.querySelectorAll(".registered img")).every(i=>i.complete&&i.naturalWidth>0)')
  p.wait_for_selector('#fit-info')
  snap('all')
  a=json.load(open('tour/src/accuracy.json'))[key]
  assert p.locator('#fit-select option').count()==len(a['boxes'])+1
  assert ('64,458' if east else '931,088') in p.locator('.fit-count').inner_text()
  for i,row in enumerate(a['rows'][:len(a['boxes'])+1]):
   got=p.evaluate("""i=>{const t=document.querySelector('#fit-select');t.selectedIndex=i;t.dispatchEvent(new Event('change'));return document.querySelector('#fit-summary .fit-count').textContent}""",i)
   assert f"{row['pairs']:,}" in got
  p.select_option('#fit-select','6' if east else '2')
  snap('inspection')
  hit('#fit-isolate')
  assert p.locator('#fit-isolate').get_attribute('aria-pressed')=='true'
  with p.expect_download() as r:hit('.fit-save')
  rows=list(csv.reader(open(r.value.path())))
  assert len(rows)==len(a['rows'])+1
  print(key,'CSV',len(rows),rows[1],flush=True)
  tab(1)
  p.wait_for_selector('#save-points:enabled')
  with p.expect_download() as r:hit('#save-points')
  head,d=r.value.path().read_bytes().split(b'end_header\n',1)
  assert (b'Origin in church XYZ (m) 3.258 0 0' if east else b'Origin in church XYZ (m) 20 0 24.165') in head
  assert len(d)==(64712 if east else 243477)*15
  tab(0)
  hit('[data-detail="2"]')
  assert p.locator('.paired').is_visible()
  slide=p.locator('#facade-divider')
  slide.focus();slide.press('ArrowLeft');assert slide.input_value()=='49'
  tab(2);p.select_option('#fit-select','0');hit('#fit-isolate')
  for w,h in [(390,844),(320,627),(854,403),(830,720)]:
   p.set_viewport_size({'width':w,'height':h})
   p.wait_for_timeout(450)
   r=p.evaluate("()=>[...document.querySelectorAll('#modal,.modal-scroll,.paired-pane,.study-side,.scale-fit,.study-tool>button[data-mode-index]')].map(x=>[x.id||x.className,x.scrollWidth-x.clientWidth])")
   assert max(z[1]for z in r)<3,r
   if w in [390,854]:snap(str(w))
   print(key,w,'overflow',max(z[1]for z in r),flush=True)
  assert not errors,errors[:5]
  p.close()
 b.close()
