from pathlib import Path
import os
from test_host import browser,offline
with offline() as (p,errors):
 E=p.evaluate
 def stats(key):
  print(key,E("""()=>{const list=all('.tabs button, .floatTools button, #views, #count, #ruler, #points');return list.filter(b=>b.getBoundingClientRect().width).map(b=>[b.id||b.dataset.tab,b.getAttribute('aria-pressed'),getComputedStyle(b).color,getComputedStyle(b).backgroundColor])}"""),flush=True)
 E('landmarkList()')
 p.locator('[data-example="0"]').click()
 p.wait_for_function("()=>!pending.size&&!pane.open&&!raf&&v.mode==='cloud'")
 p.wait_for_timeout(300)
 stats('cloud');p.screenshot(path='lite-cloud.png')
 E("changeMode('model')")
 p.wait_for_timeout(200)
 stats('model')
 E('endMeasure();v=initial();refresh()')
 for width in [320,375,390,430,575,710,812,920,1000,1024,1200,1360,1440,1920]:
  p.set_viewport_size({'width':width,'height':815 if width!=812 else 375})
  p.wait_for_timeout(120)
  failures=E("""()=>{let bad=[];for(const node of all('button, .worktop, #legend, .tools, .identity, .viewhead, .detail, .stat, .tabs, .lensSwitch')){
   if(node.offsetWidth<1||node.closest('.sidebar'))continue
   const r=node.getBoundingClientRect()
   if(node.scrollWidth>node.clientWidth+2)bad.push('overflow '+(node.id||node.className))
   if(node.tagName!=='BUTTON'||r.top<0||r.bottom>innerHeight)continue
   const other=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2)
   if(!node.contains(other))bad.push((node.id||node.className)+' covered by '+other?.id)
  }return bad}""")
  print(width,failures,flush=True)
  assert not failures
  if width in [320,390,812,1024,1360]:
   p.screenshot(path='lite-'+str(width)+'.png',full_page=True)
 print('done',errors)
