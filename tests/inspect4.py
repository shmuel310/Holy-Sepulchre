"""Visit every guide detail from its sentence and check the full-frame and cropped targets."""
from views import *
from loading import local
from pathlib import Path
import json,subprocess
rootdir=Path(__file__).resolve().parent.parent
notes=json.loads((rootdir/'tour/src/details.json').read_text())
cases=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
 import {cues} from './tour/src/cues.mjs'
 import {tours,byId} from './tour/src/stops.mjs'
 import fs from 'node:fs'
 const notes=JSON.parse(fs.readFileSync('tour/src/details.json'))
 console.log(JSON.stringify(Object.entries(notes).map(([id,rows])=>[id,tours.find(t=>t.stops.includes(id)).id,!!byId[id].reading,rows.map((e,i)=>({...e,t:cues[id][e.line].time+.17}))])))
"""]))
data={key:[tour,reading,rows] for key,tour,reading,rows in cases}
out=Path('tests')/os.getenv('OUT','inspect4');out.mkdir(exist_ok=True,parents=True)
errors=[]
srv,url=local()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
  p=b.new_page(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=1)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
  p.set_default_timeout(24000)
  p.goto(url+'?reduced&stills',wait_until='domcontentloaded')
  p.wait_for_selector('body.ready',state='attached')
  p.evaluate('document.fonts.ready')
  p.evaluate("atlas.settings.muted=true;atlas.settings.cc=true")
  for width,height,key,i in [(390,844,'calvary',0),(320,568,'catholicon',2),(768,1024,'floor-mosaic',2),(1440,900,'gallery-vault',0),(320,568,'west-leaf',1),(915,412,'surviving-rock',2),(568,320,'incised-crosses',0)]:
   p.set_viewport_size({'width':width,'height':height})
   route,reading,items=data[key]
   if any(e['source'].startswith('@')for e in items):i=next(j for j,e in enumerate(items)if e['source'].startswith('@'))
   e=items[i]
   p.evaluate('([k,r,t])=>atlas.visit(k,r,{initial:true,time:t})',[key,route,e['t']])
   p.evaluate("async()=>{await document.querySelector('#rendered').decode();await new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f)))}")
   def shot(state):p.screenshot(path=out/(key+'-'+state+'.jpg'),quality=88)
   shot('point')
   p.locator('#inspect').tap()
   assert p.locator('#modal-title').inner_text()==e['name'],key
   p.evaluate("async()=>{await document.querySelector('.detail-frame img').decode();await new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f)))}")
   shot('detail')
   assert p.locator('.detail-source').get_attribute('data-image' if not e['source'].startswith('@') else 'data-go')==e['source'].lstrip('@')
   p.locator('.detail-source').tap()
   main=e['source'].lstrip('@')
   expected={'survey':'survey','timber-door':'carvings','stone-crosses':'carvings'}.get(main,'photo')
   assert p.evaluate('atlas.panels.active')==expected
   if expected=='photo':
    p.evaluate("async()=>document.querySelector('.lightbox img').decode()")
    p.locator('.photo-bar [data-detail]').tap()
    assert p.locator('#modal-title').inner_text()==e['name']
   p.keyboard.press('Escape')
   p.wait_for_function('!atlas.panels.isOpen')
   assert abs(p.evaluate('atlas.guide.position')-e['t'])<.3
   print(width,height,key,e['name'],e['source'],'ok',flush=True)
  for size in sys.argv[1:] or ['1440x900','390x844','320x568','568x320','915x412']:
   w,h=map(int,size.split('x'))
   p.set_viewport_size({'width':w,'height':h})
   p.wait_for_timeout(120)
   metrics=p.evaluate("""jobs=>{
    const find=s=>document.querySelector(s),click=s=>find(s).click()
    const errors=[],scroll=[],clipped=[]
    let n=0
    for(let [id,tour,reading,rows] of jobs){
      atlas.visit(id,tour,{initial:true})
      for(let [i,e] of rows.entries()){
        const k=id+':'+i
        atlas.guide.seek(e.t)
        click('#inspect')
        const body=find('.detail-body'),f=find('.detail-frame'),m=find('#modal')
        if(find('#modal-title')?.textContent!==e.name)errors.push([k,'name',find('#modal-title')?.textContent])
        if(!body||!f){errors.push([k,'reader']);atlas.panels.close();continue}
        if(body.scrollWidth>body.clientWidth+2||m.scrollWidth>m.clientWidth+2)errors.push([k,'horizontal',body.scrollWidth,body.clientWidth])
        if(body.scrollHeight>body.clientHeight+3)scroll.push(k)
        if(f.clientWidth<128||f.clientHeight<110)clipped.push([k,f.clientWidth,f.clientHeight])
        if(!find('.detail-frame img').getAttribute('src').includes('/'+id+'.webp'))errors.push([k,'frame'])
        if(!!find('.detail-seek .i-script')!==reading)errors.push([k,'reading'])
        const dest=find('.detail-source')
        if((dest.dataset.image||'@'+dest.dataset.go)!==e.source)errors.push([k,'source'])
        if(Math.abs(+find('.detail-seek').dataset.fromline-e.t+.17)>.02)errors.push([k,'seek'])
        atlas.panels.close()
        n++
      }
    }
    return {n,scroll,errors,clipped}
   }""",cases)
   (out/(size+'.json')).write_text(json.dumps(metrics,indent=1))
   print(size,metrics['n'],'scroll',len(metrics['scroll']),'errors',len(metrics['errors']),metrics['errors'][:3],'clipped',len(metrics['clipped']),flush=True)
   errors+=metrics['errors']+metrics['clipped']
  print('errors',len(errors),errors[:6],flush=True)
  b.close()
finally:srv.shutdown()
assert not errors
