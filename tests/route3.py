from views import *
import json,subprocess
out=Path('tests/ui')
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {stops,tours} from './tour/src/stops.mjs'
import {cues} from './tour/src/cues.mjs'
console.log(JSON.stringify({stops,tours,cues}))"""],text=True))
stations={s['id']:s for s in data['stops']}
area=os.environ.get('ROUTE','north')
route=next(row for row in data['tours'] if row['id']==area)
ds=json.load(open('tour/src/durations.json'))
ds.update({k:s['length']for k,s in stations.items() if s.get('reading')})
shots=set(os.environ.get('PRINTS','magdalene arches-of-the-virgin carved-doorway prison-grille').split())
t0=time.time()
def part(s,*args):print('%7.2f'%(time.time()-t0),s,*args,flush=True)
with sync_playwright() as pw:
 b=browser(pw) if 'stills' not in os.getenv('MODE','stills&reduced') else pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
 for geo in os.environ.get('WINDOWS','1280x812,390x844').split(','):
  w,h=map(int,geo.split('x'))
  p=page_for(b,w,h);p.set_default_timeout(65000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
  p.goto('http://localhost:3000/?'+os.getenv('MODE','stills&reduced')+'#tours',timeout=120000)
  p.wait_for_selector('body.ready',state='attached',timeout=150000)
  def go(s):p.locator(s+':visible').first.click()
  def shot(name):
   if os.getenv('NO_SHOTS'):return
   p.evaluate("document.fonts.ready")
   p.wait_for_timeout(345)
   p.screenshot(path=out/('live-'+area+'-'+geo+'-'+name+'.png'))
  count=p.locator('#modal .route-card').count()
  assert count==len(data['tours']),count
  part(geo,count,'itineraries')
  shot('tours')
  go('[data-tour="'+area+'"]')
  assert p.locator('#modal button.itinerary').count()==len(route['stops'])
  shot('list')
  go('[data-start="'+area+'"]')
  if stations[route['stops'][0]].get('reading'):
   assert p.locator('.reading-tag').count()==1
   assert p.locator('#toggleCC').count()==0
   p.evaluate('()=>{atlas.settings.cc=true;atlas.guide.update()}')
  else:go('#toggleCC')
  cues=0
  for i,k in enumerate(route['stops']):
   if i:go('#now [data-go="next"]')
   s=stations[k]
   p.wait_for_function('id=>atlas.context.active===id&&atlas.guide.key===id&&!atlas.ctrl.locked&&atlas.guide.playing&&atlas.guide.time>.025',arg=k)
   want='rooftop' if s.get('roof') else 'exterior' if s.get('type')=='orbit' or k in ['courtyard','portals','michael-door','greek-door'] else 'interior'
   actual=p.locator('#modes [aria-pressed=true]').get_attribute('data-go')
   assert actual==want,(k,actual,want)
   if s.get('reading'):
    assert p.evaluate("atlas.guide.element.paused&&!document.querySelector('#captions').hidden")
    assert p.locator('.reading-tag').count()==1
   else:p.wait_for_function('()=>!atlas.guide.element.paused&&atlas.guide.element.readyState>2')
   info=p.evaluate("""()=>[atlas.context.tour,atlas.guide.duration,document.querySelector('#now h2').textContent,document.querySelector('#captions').textContent,location.hash,atlas.guide.time]""")
   assert info[0]==area and abs(info[1]-ds[k])<.13 and info[2]==s['title'] and info[3]==[cue for cue in data['cues'][k] if cue['time']<=info[5]][-1]['line'] and k in info[4],info
   if k in shots:shot(k)
   p.evaluate('atlas.guide.pause()')
   for cue in data['cues'][k]:
    cueNow=p.evaluate("""t=>{atlas.guide.seek(t);return document.querySelector('#captions').textContent}""",cue['time']+.16)
    assert cueNow==cue['line'],(k,cue,cueNow)
    cues+=1
   if s.get('speech') and (k in shots or i==1):
    go('#now [data-go="script"]')
    assert p.locator('#modal .transcript').inner_text()==s['speech']
    assert s['text'] in p.locator('#modal').inner_text()
    if k in shots:shot(k+'-text')
    go('#modal [data-go="close"]')
   violations=p.evaluate("""()=>['#now','h2','#captions','#scrub','#toggleAuto','#now .card-nav button.next'].filter(sel=>{
     const el=document.querySelector(sel)
     const b=el?.getBoundingClientRect()
     return !b||b.bottom>innerHeight+1||b.top<0||b.left<0||b.right>innerWidth+1
   })""")
   assert not violations,('Off screen',k,violations)
   part(k,round(info[1],1),info[4])
  go('#now [data-go="next"]')
  p.wait_for_function("()=>atlas.panels.active==='finish'")
  part('Finished',geo,len(route['stops']),cues,'captions',errors[:6])
  assert not errors
  p.close()
 b.close()
