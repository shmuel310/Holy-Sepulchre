"""Visit distant rooms repeatedly on a touch device. Check resource lifetime and detail levels."""
import os,json,time
from pathlib import Path
from views import *
from loading import local
errors=[]
server,addr=local()
out=Path('tests')/os.getenv('OUT','room4')
out.mkdir(exist_ok=True,parents=True)
try:
 with sync_playwright() as pw:
    b=browser(pw) if os.getenv('GL') else pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu','--disable-background-timer-throttling'])
    ctx=b.new_context(viewport=dict(width=390,height=812),has_touch=True,device_scale_factor=1)
    page=ctx.new_page()
    page.set_default_timeout(240000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    page.on('console',lambda m:print(m.type,m.text[:130],flush=True) if m.type in ('error','warning') else None)
    url=os.getenv('OFFLINE') or addr
    page.goto(url+'?reduced'+('' if os.getenv('GL') else '&portable')+'#tomb?tour=inside',wait_until='domcontentloaded')
    page.wait_for_function("window.atlas&&window.w&&w.stream.stats().requested.length>0")
    seen={}
    def check(id,zone,setting='auto',still=False):
        page.evaluate('([id,q])=>{atlas.settings.quality=q;atlas.visit(id,null,{initial:true});atlas.ctrl.draw(false,true)}',[id,setting])
        page.evaluate('()=>w.stream.whenReady()')
        r=page.evaluate("""()=>{
          const {ctrl,settings}=atlas
          ctrl.draw(false,false,true)
          const s=w.stream.stats(),m=w.objects.filter(m=>m.visible),p=m.filter(m=>m.geometry===m.fine)
          const gl=w.renderer?.getContext()
          const coarse=w.objects.filter(m=>m.fine&&!s.loaded.includes(m.entry.packet))
          const bad=w.objects.filter(m=>!m.fine&&m.high!==m.low)
          return {capacity:w.portable?.capacity,redraws:s.redraws,here:ctrl.state.id,requested:s.requested,loaded:s.loaded,detail:p.length,res:s.released,
            textures:s.textures,mb:[s.mapBytes,s.meshBytes,w.portable?.memory||0].map(n=>Math.round(n/1048576)),
            inRoom:p.filter(m=>m.moving).length,enhanced:w.objects.filter(m=>m.moving).length,
            bad:bad.length,coarse:coarse.length,error:gl?.getError()||0,touch:matchMedia('(pointer:coarse)').matches}
        }""")
        print(id,setting,json.dumps(r),flush=True)
        assert r['here']==id and r['touch'] and not r['bad'] and not r['coarse'] and not r['error'] and not errors,errors
        if setting!='eco':
            assert zone in r['loaded'] and r['detail']>0 and len(r['loaded'])<=4
            assert r['mb'][1]<=192 and r['mb'][0]<422,r['mb']
            if not os.getenv('EARLY'):assert r['enhanced']>0
            if id in seen:assert seen[id]==r['detail'],(seen,id,r)
            seen[id]=r['detail']
        else:assert not r['loaded'] and r['detail']==0
        if still:page.screenshot(path=str(out/(id+'-'+setting+'-'+str(r['res'])+'.png')))
        return r
    check('tomb','shrine',still=True)
    check('saint-helena','chapel',still=True)
    check('courtyard','parvis',still=True)
    check('above-edicule','rotunda')
    check('deir-es-sultan','terrace')
    check('tomb','shrine',setting='eco')
    r=check('tomb','shrine',still=True)
    assert r['res']>3
    page.evaluate("atlas.visit('saint-helena');atlas.visit('calvary');atlas.visit('ladder');atlas.visit('saint-helena')")
    check('saint-helena','chapel')
    assert not errors,errors
    print('ok',flush=True)
    b.close()
finally: server.shutdown()
