"""Inspect every timed caption in the guided visit without image downloads."""
from views import *
import json
with sync_playwright() as pw:
 b=browser(pw)
 pg=page_for(b,390,844)
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto('http://localhost:3000/?reduced&stills')
 pg.wait_for_selector('body.ready',state='attached',timeout=120000)
 pg.evaluate('document.fonts.ready')
 pg.evaluate('atlas.settings.cc=true;atlas.settings.muted=true')
 jobs=json.loads(__import__('subprocess').check_output(['node','--input-type=module','-e',"""
  import {cues} from './tour/src/cues.mjs'
  import {tours} from './tour/src/stops.mjs'
  const seen=new Set(),visits=[]
  for(const t of [...tours].reverse())for(const k of t.stops){
   if(seen.has(k))continue
   visits.push([k,t.id,cues[k].map(c=>[c.line,c.time+.12])])
   seen.add(k)
  }
  console.log(JSON.stringify(visits))
 """]))
 summary={}
 # Avoid redundant network work in this CSS-only check.
 pg.route('**/data/views/*',lambda route:route.fulfill(path=root/'data'/'views'/'tomb.webp'))
 for size in sys.argv[1:] or ['320x568','320x652','390x844','430x932','540x720','568x320','667x375','740x360','844x390','915x412','915x515','768x1024','820x1180','1024x768','885x620','1366x768','1536x864','1920x1080']:
  w,h=map(int,size.split('x'))
  pg.set_viewport_size(dict(width=w,height=h))
  pg.wait_for_timeout(136)
  results=pg.evaluate("""jobs=>{
   const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect()
   const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1
   let bad={},n=0
   const check=(key,issue,d)=>{(bad[issue]??=[]).push(key)}
   for(let [k,g,cues] of jobs){
     atlas.visit(k,g,{initial:true})
     const a=r('#now'),m=r('#modes'),u=r('#lower'),title=r('#now h2'),actions=r('.card-actions')
     if(a.left<0||a.right>innerWidth+1||a.bottom>innerHeight||a.top<0)check(k,'panel')
     if(overlap(a,m))check(k,'navigation')
     if(overlap(a,u))check(k,'floorplan')
     const sphere=r('#open-sphere')
     if(overlap(sphere,m)||overlap(sphere,a)||overlap(sphere,r('#lower [data-go=plan]')))check(k,'sphere-button')
     if(title.bottom>innerHeight||q('#now h2').scrollWidth>title.width+2)check(k,'title')
     const buttons=[...q('.card-actions').querySelectorAll('button')].map(e=>e.getBoundingClientRect())
     if(buttons.some((v,i)=>v.right>a.right+1||i>0&&overlap(v,buttons[i-1])))check(k,'buttons')
     if(!q('#now #narrate'))check(k,'player')
     const controls=[...q('.audio').querySelectorAll('#narrate,.times,.guide-function button,.reading-tag')].map(e=>e.getBoundingClientRect()).filter(b=>b.width>0)
     if(controls.some((v,i)=>v.right>a.right+1||i>0&&overlap(v,controls[i-1])))check(k,'audio')
     if(r('#scrub').width<66||r('#counter').height>19)check(k,'seek')
     if(!q('#inspect')||r('#inspect').width<24)check(k,'inspect')
     for(const [line,t] of cues){
       const cap=q('#captions')
       cap.hidden=false;cap.textContent=line
       const c=r('#captions')
       if(overlap(c,a))check(k,'card')
       if(overlap(c,sphere)||overlap(c,u))check(k,'sphere-caption')
       if(c.width<110||c.right>innerWidth+1||c.left<0||c.bottom>innerHeight||c.top<0)check(k,'caption')
       if(overlap(c,m))check(k,'header')
       if(overlap(c,u))check(k,'plan')
       n++
     }
   }
   return {tested:n,issues:Object.fromEntries(Object.entries(bad).map(([k,v])=>[k,[...new Set(v)]]))}
  }""",jobs)
  fields=results['issues']
  print(size,results['tested'],','.join(k+'='+str(len(v)) for k,v in fields.items()) or 'pass',flush=True)
  summary[size]=fields
 dest=Path('tests')/('frames-'+os.getenv('LABEL','4')+'.json')
 dest.write_text(json.dumps(summary,indent=2))
 assert not errors,errors
 assert not any(summary.values()),'Inspect '+str(dest)
 b.close()
