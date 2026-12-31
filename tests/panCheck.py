"""Chromium smoke and tour checks. Optionally serve only the HTML and disconnect for the entire test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from loading import local
from offline import primary
import sys,os,time,subprocess,json
args=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
 import {spheres} from './tour/src/sphereStops.mjs'
 import {cues} from './tour/src/cues.mjs'
 import {readFileSync} from 'node:fs'
 import {byId} from './tour/src/stops.mjs'
 const names=JSON.parse(readFileSync('tour/src/details.json')),spoken=JSON.parse(readFileSync('tour/src/durations.json'))
 console.log(JSON.stringify(spheres.map(id=>({id,clip:!!spoken[id],length:spoken[id]||byId[id].length||0,lines:cues[id]||[],details:names[id]||[]}))))
"""]))
names={s['id']:s for s in args}
phone=os.environ.get('PHONE')
single=os.environ.get('SINGLE')
site=None
if phone or single:url=None
else:site,url=local()
label=os.getenv('OUT','pan-a')
out=Path('tests')/label
out.mkdir(exist_ok=True,parents=True)
err=[]; events=[]
width,height=map(int,os.getenv('SIZE','390x844').split('x'))
pictures=os.getenv('SAVE','courtyard,chapel-of-the-angel,tomb,calvary,lead-roofs,saint-helena').split(',')
def grab(name):
 p.screenshot(path=out/(name+'.jpg'),quality=91)
def cmd(k):
 p.locator('.sphere [data-pan='+k+']').first.click()
def ready(key=None):
 p.wait_for_selector('.sphere.pan-ready'+('[data-id="'+key+'"]' if key else ''),state='attached')
def later(t=120):
 p.wait_for_timeout(t)
def touch(points,action):
 c.send('Input.dispatchTouchEvent',{'type':action,'touchPoints':[dict(x=x,y=y,id=i) for i,(x,y)in enumerate(points)]})
def centroid():
 return p.evaluate("""()=>{
   let c=document.querySelector('.pan-frame canvas'),ctx=c.getContext('2d')
   let bytes=ctx.getImageData(c.width/2-23,c.height/2-37,46,74).data
   return bytes.reduce((h,k)=>Math.imul(h,31)+k|0,23)
 }""")
def approx(text,n=150):return str(text).replace('\n',' ')[:n]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
  ctx=b.new_context(viewport={'width':width,'height':height},has_touch=True,device_scale_factor=1,reduced_motion='reduce')
  p=ctx.new_page()
  p.on('pageerror',lambda e:err.append(approx(e)))
  p.on('response',lambda r:err.append((r.status,r.url)) if r.status>=400 else None)
  p.on('console',lambda e:err.append([approx(e.text),approx(e.location.get('url',''),104)])if e.type=='error'else None)
  p.on('request',lambda r:events.append(r.url[:160])if r.url.startswith('http')else None)
  p.set_default_timeout(40000)
  start=time.monotonic()
  p.add_init_script("""window.__clips=[];
  window.Audio=new Proxy(Audio,{construct(a,args){const e=new a(...args);__clips.push(e);return e}})
  """)
  if phone or single:
   url=primary(p,phone or single,'?reduced&stills#panorama-courtyard')
   assert events==[url.split('#')[0]],events
   events.clear()
  else:p.goto(url+'?reduced&stills#panorama-courtyard',wait_until='commit')
  ready('courtyard')
  p.evaluate("document.fonts.ready")
  if phone or single:
   p.wait_for_function("book.entries()===book.count",timeout=140000)
   assert not events,events[:1]
  rec={'open':round(time.monotonic()-start,2)}
  print('opened',rec,flush=True)
  later(230)
  if not os.getenv('BRIEF'):
   for row in args:
    k=row['id']
    if k!='courtyard':cmd('next')
    ready(k)
    later(209)
    bad=p.evaluate("""()=>{
      const q=s=>document.querySelector(s), box=s=>q(s).getBoundingClientRect()
      const a=box('.pan-top'),b=box('.pan-actions'),c=box('.pan-lower'),d=box('.pan-tools')
      const test=(x,y)=>Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1
      let issue=[]
      if(test(a,b)||test(d,c)||a.bottom>innerHeight*.42)issue.push('title')
      let controls=[...q('.pan-bottom').querySelectorAll('button')].filter(e=>!e.hidden)
      for(let e of controls){
        let v=e.getBoundingClientRect()
        if(v.width<32||v.height<32||v.left<0||v.right>innerWidth||!e.contains(document.elementFromPoint((v.left+v.right)/2,(v.top+v.bottom)/2)))issue.push(e.dataset.pan||'visit')
      }
      if(!q('.pan-frame canvas').width||q('.pan-frame').dataset.backend!=='cpu')issue.push('frame')
      return issue
    }""")
    if bad:err.append([k,bad])
    if k in pictures:grab(k)
    if row['lines']:
      cmd('listen')
      p.wait_for_selector('.pan-speech:visible')
      first=p.locator('.pan-speech').text_content()
      if first!=row['lines'][0]['line']:err.append([k,'first line',first])
      if row['clip']:
        p.wait_for_function('__clips.at(-1)?.currentTime>.12')
        dur=p.evaluate('__clips.at(-1).duration')
        if abs(dur-row['length'])>.2:err.append([k,'duration',dur,row['length']])
        # Seek to the beginning of the last sentence to check cue mapping.
        p.evaluate("v=>__clips.at(-1).currentTime=v",row['lines'][-1]['time']+.03)
        p.wait_for_function("s=>document.querySelector('.pan-speech').textContent===s",arg=row['lines'][-1]['line'])
      cmd('listen')
      assert p.evaluate('__clips.every(a=>a.paused)')
    else:assert p.locator('.pan-bottom [data-pan=listen]').is_hidden()
    cmd('about')
    assert p.locator('.pan-note').is_visible()
    if len(row['details'])!=p.locator('[data-pan=target]').count():err.append([k,'anchor count'])
    for i,detail in enumerate(row['details']):
      p.locator('[data-pan=target]').nth(i).click()
      later(28)
      bad=p.evaluate("""()=>{
        const q=s=>document.querySelector(s),bb=s=>q(s).getBoundingClientRect()
        let v=bb('.pan-pin'),a=bb('.pan-note'),t=bb('.pan-top'),s=bb('.pan-words')
        if(q('.pan-pin').hidden||v.bottom>a.top+1||v.top<t.bottom-2||v.left<0||v.right>innerWidth)return ['pin',v.top,v.bottom,t.bottom,a.top]
        if(s.top<t.bottom||a.bottom>innerHeight)return ['text',a.bottom]
        if(Math.abs(v.left+v.width/2-innerWidth/2)>1)return ['projection',v.left,v.width]
        return []
      }""")
      if bad:err.append([k,i,bad]);grab('issue-'+k+'-'+str(i))
      if k in pictures and not i:grab(k+'-focus')
    cmd('dismiss')
    print(k,len(row['lines']),len(row['details']),len(err),flush=True)
    if err and len(err)<4:print('Issues so far',approx(err,300))
   cmd('next');ready('courtyard')
  c=ctx.new_cdp_session(p)
  later(302)
  w,h=width*.5,height*.5
  initial=centroid()
  touch([(w,h)],'touchStart')
  for j in range(1,6):touch([(w-j*14,h+j*4)],'touchMove')
  touch([],'touchEnd')
  later(410)
  after=centroid()
  assert initial!=after,'drag'
  touch([(w-45,h),(w+45,h)],'touchStart')
  for j in range(1,6):touch([(w-45-j*10,h),(w+45+j*10,h)],'touchMove')
  touch([],'touchEnd')
  later(410)
  assert after!=centroid(),'pinch'
  cmd('reset');later(408)
  assert initial==centroid(),'reset'
  p.mouse.move(w,h)
  p.mouse.wheel(0,-390);later(424)
  assert initial!=centroid(),'wheel'
  p.keyboard.press('r');later(280)
  assert initial==centroid(),'R'
  p.keyboard.press('g');later(153)
  assert p.locator('.pan-index [data-pan=select]').count()==len(args)
  grab('directory')
  p.locator('[data-id=tomb][data-pan=select]').click()
  ready('tomb')
  p.keyboard.press('v');later(248)
  grab('quiet')
  assert p.locator('[data-ui=false]').count()==1
  p.keyboard.press('Escape')
  if phone:
   cmd('credits');later()
   grab('credits')
   p.locator('.phone-about>details').nth(2).locator(':scope > summary').click()
   assert p.locator('.attribution').count()>500
   assert p.locator('.phone-about button').count()==1
   with p.expect_download() as download:p.locator('button.database').click()
   raw=download.value.path().read_bytes()
   assert raw==(Path('tour/assets/quarter.json')).read_bytes()
   p.keyboard.press('Escape')
   assert not events
  else:
   p.keyboard.press('Escape')
   p.evaluate("atlas.visit('tomb','guide',{initial:true})")
   p.locator('#narrate').click()
   p.wait_for_function('atlas.guide.playing&&atlas.guide.position>.5')
   p.keyboard.press('v')
   ready('tomb')
   paused=p.evaluate('atlas.guide.position')
   assert not p.evaluate('atlas.guide.playing')
   cmd('listen')
   p.wait_for_selector('.pan-speech:visible')
   p.wait_for_function('__clips.at(-1).currentTime>.2')
   assert abs(p.evaluate('atlas.guide.position')-paused)<.05
   p.keyboard.press('Escape')
   p.wait_for_function('t=>atlas.guide.playing&&atlas.guide.position>t+.15',arg=paused)
   assert p.evaluate("__clips.filter(a=>!a.paused).length===1")
   p.keyboard.press('v');ready('tomb')
   cmd('prev');ready('chapel-of-the-angel')
   p.locator('#pan-visit').click()
   p.wait_for_function("atlas.context.active==='chapel-of-the-angel'&&!atlas.panels.isOpen")
   assert not single or not events
  print('touch, audio, controls and context ok')
  b.close()
finally:
 if site:site.shutdown()
 print('ERRORS',len(err),approx(err,700))
 (out/'observations.json').write_text(json.dumps(err,indent=1))
 assert not err
