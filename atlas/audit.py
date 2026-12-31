from pathlib import Path
import os
from test_host import browser,offline
with offline() as (p,errors):
 E=p.evaluate
 import json
 ax=Path(os.environ.get('AXE_PATH','node_modules/axe-core/axe.min.js'))
 if not ax.exists():raise SystemExit('Set AXE_PATH to a local copy of axe.min.js')
 p.add_script_tag(content=ax.read_text())
 issues=[]
 def check(label):
  data=E("""async()=>{const a=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations']})
   return a.violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,4).map(q=>[q.target,q.failureSummary?.slice(0,150)])])}""")
  print(label,str([(d[0],d[1])for d in data]),flush=True)
  if data:issues.append(label)
  Path('audit-'+label+'.json').write_text(json.dumps(data,indent=1))
 for i,s in [('start',''),('cloud',"pick('portico');changeMode('cloud')"),('guide','guide()'),('findings','findings()'),('settings','settings()'),('marks','landmarkList()'),('measure','showExample(0);'),('measureDialog','measurePanel()'),('light',"lightStudy('saint-helena',{layer:'near'})"),('plan',"endMeasure();openView('main','plan')"),('studies','study("james")'),('sources','sources("adam")')]:
  if s:E(s)
  p.wait_for_timeout(280)
  check(i)
 p.set_viewport_size({'width':390,'height':844})
 E("close();shelf(true)")
 check('mobile')
 print(errors)
 assert not issues, issues
