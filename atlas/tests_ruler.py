from pathlib import Path
import os
from test_host import browser,offline
with offline() as (p,errors):
 E=p.evaluate
 import numpy as np,json,csv,io
 def capture(name):
  if browser=='chromium':p.screenshot(path='chromium-'+name+'.png')
 def settle():p.wait_for_function('()=>whenReady()&&!pending.size&&!measure.loading&&!raf&&!currentDraw.fast')
 def click(selector):p.locator(selector).first.click(timeout=9000)
 print('start',browser,E('cache.size'))
 counts=E("""async()=>{
 let n=0,m=0
 for(const k of studyIds){
  if(meta[k].kind!=='sparse')continue
  const track=await tracksFor(k)
  for(let i=0;i<meta[k].count;i++){
   const ids=track(i)
   for(let j=0;j<ids.length;j++)if(!meta[k].cameras[ids[j]]||j>0&&ids[j]<=ids[j-1])throw Error('camera '+k)
   n++;m+=ids.length
  }
 }
 return [n,m]
 }""")
 print('all cameras',counts,flush=True)
 assert counts==[164464,809303]
 click('#ruler')
 settle()
 click('#measures')
 click('#pane [data-do=landmarks]')
 p.wait_for_selector('.manualMarks button',state='attached')
 assert p.locator('[data-mark]').count()==45
 capture('marks')
 assert p.locator('.single').count()==3
 seen=E('examples')
 labels=E('markLabels')
 for i,(k,a,b1,name,*_) in enumerate(seen):
  if i:E('landmarkList()')
  click('[data-example="'+str(i)+'"]')
  p.wait_for_function('()=>measuring()&&measure.points.length===2&&!pane.open')
  settle()
  if i==0:capture('finial')
  endpoints=E('measure.points')
  assert all(t['manual']and t['support']>=2 for t in endpoints)
  assert [t['id']for t in endpoints]==[labels[k][a][0],labels[k][b1][0]]
  source=Path('sources/'+k+'.npz')
  reference=json.loads(Path('tracks/checks.json').read_text())[k]
  x={int(i):np.array(a) for i,a in reference.items()}
  if source.exists():
   original=np.load(source)['xyz']
   for index,values in x.items():np.testing.assert_array_equal(values,original[index])
  delta=(np.round(x[endpoints[1]['id']].astype('f8')*1000)-np.round(x[endpoints[0]['id']].astype('f8')*1000))*.001
  span=E('spanOf(measure.points)')
  np.testing.assert_allclose(span['delta'],delta,atol=1e-11)
  assert abs(span['length']-np.linalg.norm(delta))<1e-11
  assert abs(span['horizontal']-np.linalg.norm(delta[[0,2]]))<1e-11
  print(name,round(span['length'],3),'visible',E('measure.points.every(a=>{let [x,y]=project(a.pos);return x>0&&x<cf.w&&y>0&&y<cf.h})'),flush=True)
  assert E('measure.points.every(a=>{let [x,y]=project(a.pos);return x>0&&x<cf.w&&y>0&&y<cf.h})')
  click('#measures')
  if i==0:
   capture('numbers')
   with p.expect_download()as file:click('[data-do="measureReport"]')
   rows=list(csv.DictReader(io.StringIO(file.value.path().read_text(encoding='utf-8-sig'))))
   assert len(rows)==1 and rows[0]['direct_m']==str(round(span['length'],3))
   click('[data-do=exchange]')
   assert E('measure.points[0].id')==endpoints[1]['id']
   click('[data-observed]')
   p.wait_for_function("()=>!!document.querySelector('.source-entry')")
   assert p.locator('.source-entry').count()==endpoints[1]['support']
  click('#closePane')
 code=E('viewCode()')
 print('saved',code,flush=True)
 click('#endRuler')
 assert not E('measuring()')
 E('s=>{if(!readAddress(s))throw Error(s);restoreAtlas()}',code)
 settle()
 assert E('viewCode()')==code
 click('#undoPoint')
 assert E('measure.points.length')==1
 E('landmarkList()')
 click('.controlled[open] [data-mark]:enabled')
 settle()
 assert E('measure.points.length')==2
 click('#endRuler')
 E("pick('portico');changeMode('cloud')")
 settle()
 click('#ruler')
 settle()
 def pick(side):
  x,y=E("""side=>{
   let {W,H,idbuf,ratio}=currentDraw,best=1e9,q
   for(let i=0;i<W*H;i++)if(idbuf[i]){
    const x=i%W,y=Math.floor(i/W),d=(x-W*side)**2+(y-H*.52)**2
    if(d<best){q=[x/ratio,y/ratio];best=d}
   }
   return q
  }""",side)
  box=p.locator('#map').bounding_box()
  p.mouse.click(x+box['x']+.2,y+box['y']+.2)
  settle()
 pick(.38)
 pick(.61)
 print('picked',E("measure.points.map(pointCode)"),flush=True)
 assert E("measure.points.length") == 2
 length=E('spanOf(measure.points).length')
 p.locator('#map').press('ArrowUp');p.wait_for_timeout(300)
 p.locator('#map').press('Equal');p.wait_for_timeout(300)
 assert E('spanOf(measure.points).length')==length
 assert E('[...document.querySelectorAll("#measuringLine text")].length')>=2
 for w,h in [(1360,915),(1024,768),(812,375),(390,844),(320,568),(412,710)]:
  p.set_viewport_size({'width':w,'height':h})
  E('window.scrollTo(0,0)')
  settle()
  if w in (390,320):capture('ruler'+str(w))
  result=E("""()=>{let bad=[];for(const fn of [measurePanel,landmarkList]){
   fn();if(el('paneBody').scrollWidth>el('paneBody').clientWidth+2)bad.push(fn.name);close()
  }
  let items=[document.documentElement,$('.mast'),$('.tools'),$('.worktop'),el('rulerStrip')]
  return bad.concat(items.filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.scrollWidth-x.clientWidth]))}""")
  print('layout',w,h,result,flush=True)
  assert not result
 print('end',browser,errors)
 assert not errors
