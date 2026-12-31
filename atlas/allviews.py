from pathlib import Path
import os
from test_host import browser,offline
with offline() as (p,errors):
 E=p.evaluate
 print('start',browser,flush=True)
 print(E("""async()=>{
 const until=Date.now()+140000
 const wait=()=>{if(!whenReady()&&!pending.size)throw Error('Data load failed '+el('toast').textContent);if(Date.now()>until)throw Error('timeout '+[v.plate,raf,pending.size,whenReady(),document.visibilityState]);return new Promise(r=>setTimeout(r,40))}
 let views=0,stops=new Set(),seen=0
 for(const mode of ['model','plan']){
  for(const key of mode==='plan'?planKeys:viewOrder){
   console.log('check '+mode+' '+key)
   openView(key,mode)
   const target=media(mode==='plan'?'plan-'+key:key)
   let tries=0
   while(surface.currentSrc!==target||!surface.complete||!surface.naturalWidth||raf){
    if(++tries>150)throw Error('load '+key+' '+surface.currentSrc.slice(0,30)+' expected '+target.slice(0,30)+' '+surface.complete+' '+surface.naturalWidth)
    await new Promise(r=>setTimeout(r,30))
   }
   if(!surface.naturalWidth||!places[station()])throw Error(key+' bad view '+station())
   if(mode==='model'&&surface.naturalWidth!==geo[key].w)throw Error('width '+key+' '+surface.naturalWidth+' expected '+geo[key].w)
   if(mode==='plan'){
    for(const id of Object.keys(site.loc[key])){
     showStop(id,true);if(!el('readout').querySelector('a').href.endsWith('#'+id))throw Error('stop '+id);stops.add(id)
    }
   }else views++
  }
 }
 for(const k of studyIds){
  console.log('check study '+k)
  pick(k);while(raf||!whenReady())await wait()
  if(!drawn)throw Error(k+' empty')
  let first=idbuf.findIndex(x=>x!==0)
  const {W,ratio}=currentDraw
  probe(first%W/ratio, Math.floor(first/W)/ratio)
  if(lastClick?.k!==k)throw Error(k+' inspect')
  study(k);if(!pane.querySelector('table'))throw Error('no table '+k);close()
  if(meta[k].cameras){locate(k,0);while(raf)await wait();if(!coords.length)throw Error('camera '+k)}
  seen++
 }
 return [views,stops.size,seen]
}"""),flush=True)
 E("v=initial();v.full=true;refresh()")
 p.wait_for_function('()=>whenReady()&&!currentDraw.fast&&currentDraw.alive===7064568')
 print('full',E('[sampled,drawn,cache.size]'),flush=True)
 assert E('sampled')==7064568
 p.locator('#report').click()
 with p.expect_download()as dl:p.locator('[data-do=csv]').click()
 print('csv',dl.value.suggested_filename,len(dl.value.path().read_text().splitlines()))
 p.locator('#closePane').click()
 E("pick('stereo');changeMode('cloud');v.yaw=72;v.zoom=1.3;v.panY=.12;refresh()")
 p.wait_for_function('()=>currentDraw.alive===2711072')
 E("v.colour='natural';paint()")
 p.wait_for_timeout(400)
 p.screenshot(path=browser+'-helena.png')
 print('saved',E("()=>{let a=viewCode();v=initial();return readAddress(a)&&viewCode()===a}"))
 for size in [(320,568),(390,844),(812,375),(1024,768),(1440,900)]:
  p.set_viewport_size({'width':size[0],'height':size[1]})
  print(size,E("""()=>{const bad=[];for(const fn of [guide,findings,settings,picker,slice,share,register,visit,more,license,()=>sources('adam')]){
   fn();if(el('paneBody').scrollWidth>el('paneBody').clientWidth+2)bad.push(fn.name);close()
  }if(document.documentElement.scrollWidth>innerWidth)bad.push('body');return bad}"""),flush=True)
 print('errors',errors,flush=True)
 assert not errors
