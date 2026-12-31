"""Check the measured church with both keyboard and pointer input."""
from views import page_for
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os,json
out=Path('tests')/os.getenv('CHECK','drawings5');out.mkdir(exist_ok=True)
data=json.load(open('tour/src/drawings.json'))
sizes=sys.argv[1:] or ['1366x862','390x844','320x568','844x390','568x320','768x1024','480x480','340x708','1280x648','1024x768','1920x1080','360x740','912x434','980x712','810x760','667x375']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 p=page_for(b,1280,800);p.set_default_timeout(int(os.getenv('CHECK_TIMEOUT','20000')))
 url='http://localhost:3000/?reduced&stills'
 errors=[]
 def problem(e):
  print('page',e,flush=True);errors.append(str(e))
 p.on('pageerror',problem)
 p.goto(url+'#drawings',wait_until='domcontentloaded')
 def wait():
  p.wait_for_selector('.folio-frame .dig-wait[hidden]',state='attached')
  p.wait_for_function("()=>Array.from(document.querySelectorAll('.folio-frame .dig-mount img[aria-hidden=false]')).every(x=>x.naturalWidth&&x.style.opacity==='1')")
 def check(label,j,save=True):
  wait();p.wait_for_timeout(33)
  issues=p.evaluate("""()=>[...document.querySelectorAll('#modal,.folio-body,.folio-layout,.folio-sheet,.facade-side,.folio-body button,.folio-note,.folio-caption,.folio-spans,.folio-tabs,.folio-actions,.folio-values')].filter(x=>x.offsetWidth>0&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.innerText?.slice(0,29),x.scrollWidth,x.clientWidth])""")
  if issues:errors.append([size,label,issues])
  scale=p.evaluate('''()=>{const w=s=>document.querySelector(s).getBoundingClientRect().width
  const [val,unit]=document.querySelector('.dig-tape span').innerText.split(' ')
  return w('.dig-tape i')/w('.dig-mount')*(unit==='cm'?100:1)/val}''')
  assert abs(scale*data[j]['rect'][2]/data[j]['s']-1)<.004,(j,label,scale)
  if save:p.screenshot(path=out/(size+'-'+label+'.jpg'),quality=87)
 def top():p.locator('.folio-body').evaluate('(e)=>e.scrollTop=0')
 def click(k,i):p.locator('[data-'+k+'="'+str(i)+'"]').click()
 def tab(j):top();click('folio',j);wait()
 def layer(i):click('folio-view',i);wait()
 wait()
 for i,size in enumerate(sizes):
  print(size,flush=True)
  w,h=map(int,size.split('x'));p.set_viewport_size({'width':w,'height':h})
  for j,d in enumerate(data):
   id=d['name'];tab(j)
   if i>=2 and j not in (0,1,3,4,7):continue
   top();check(id,j,i<3 or j==0)
   if i<2:
    for a,label in [(0,'paper'),(2,'model'),(1,'overlay')]:
     layer(a);top();check(id+'-'+label,j,a==2 or i==0 and j==0)
    for n,m in enumerate(d['measures']):
     click('span',n+1);wait()
     v=p.locator('.folio-values dd').all_inner_texts()
     assert all(abs(float(z.split()[0])-m[key])<.0052 for z,key in zip(v,['ref','now'])),(v,m)
     assert p.locator('.folio-ink circle').count()==4
     top();check(id+str(n),j,n==0)
    if d['points']:
     click('span',len(d['measures'])+1)
     top();check(id+'-centres',j)
     click('shift',-1);wait()
     assert d['points'][-1]['label'] in p.locator('.folio-pt').inner_text()
     top();check(id+'-point',j)
     click('shift',1);wait()
    click('span',0)
   elif j==3:
    click('span',4);check(id+'-detail',j,True)
  if i>1:continue
  tab(3);p.locator('.folio-ruler').click()
  frame=p.locator('.folio-frame')
  frame.press('Enter');frame.press('Enter')
  for k in range(6):frame.press('Shift+ArrowRight')
  assert '1.33 m' in p.locator('.folio-caption').inner_text(),p.locator('.folio-caption').inner_text()
  top();check('ruler',3)
  p.locator('[data-unset]').click()
  assert not p.locator('.folio-ink circle').count()
  box=p.locator('.dig-mount').bounding_box()
  for u in (.26,.75):
   p.mouse.click(box['x']+u*box['width'],box['y']+.5*box['height'])
  assert p.locator('.folio-ink circle').count()==5
  v=p.locator('.folio-caption b').inner_text()
  assert abs(float(v.split()[0])-.49*2361/63.27)<.22,(v,size)
  layer(2);wait()
  assert p.locator('.folio-caption b').inner_text()==v
  p.locator('.folio-ruler').click();layer(1)
  p.locator('#study-method summary').click()
  assert p.locator('#study-method a').count()>=3
  assert 'n178' in p.locator('#study-method a').first.get_attribute('href')
 p.set_viewport_size({'width':1280,'height':800})
 for d in data:
  p.evaluate("s=>location.hash='drawing-'+s",d['name']);wait()
  assert str(d['fig']) in p.locator('.folio-side .subtext').inner_text()
 p.locator('.modal-bar [data-go=studies]').click()
 assert p.locator('.research-link').count()>=13
 p.locator('.research-link[data-go=drawings]').click();wait()
 p.evaluate("()=>location.hash='drawings'");p.reload(wait_until='domcontentloaded');wait()
 p.route('**/folio-choir-ink.webp',lambda route:route.abort())
 click('folio',2)
 p.locator('[data-retry]').wait_for()
 p.unroute('**/folio-choir-ink.webp')
 p.locator('[data-retry]').click();wait()
 p.locator('.folio-side [data-place]').click()
 p.wait_for_function("()=>location.hash.includes('omphalos')")
 print('errors',json.dumps(errors,ensure_ascii=False)[:1600],flush=True)
 b.close()
 assert not errors,errors[:3]
