"""Check every typed channel of both shared St Helena scans in a real browser."""
import gzip,hashlib,json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from entry4 import production
import numpy as np

base=Path(__file__).resolve().parents[1]
reg=json.loads((base/'atlas/packed/register.json').read_text())
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
def expected():
    result={}
    for k in ('stereo','lidar'):
        for name,n,large,_ in reg[k]['blocks']:
            path=base/'atlas/packed'/(name+'.bin') if large else base/'tour/dist/atlas'/('b_'+name+'.bin')
            if not path.exists():path=base/'tour/dist/atlas'/('b_'+name+'.bin')
            raw=gzip.decompress(path.read_bytes())
            q=np.frombuffer(raw,'<i2').reshape(5,n).cumsum(axis=1,dtype='<i2')
            result[name]=hashlib.sha256(q.tobytes()).hexdigest()
    return result

with production() as host, sync_playwright() as pw:
    options={}
    if engine=='chromium':
        options.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
            args=['--disable-gpu','--disable-dev-shm-usage'])
    if name:=os.getenv('PLAYWRIGHT_'+engine.upper()):options['executable_path']=name
    browser=getattr(pw,engine).launch(**options)
    page=browser.new_page(viewport={'width':1160,'height':752})
    page.set_default_timeout(80000)
    req=[];errors=[]
    page.on('request',lambda r:req.append(r.url))
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(r.status)if r.status>=400 else None)
    page.route('**/helena-stereo-rest.bin',lambda r:r.fulfill(body=b'incomplete'),times=1)
    page.goto(host+'atlas.html')
    page.wait_for_function('()=>!!window.drawIcons&&!!currentDraw&&whenReady()&&!raf')
    assert page.evaluate('currentDraw.alive')==528116
    assert not [r for r in req if 'helena-' in r or 'skip_' in r]
    first=page.evaluate("""async()=>{
      try{await Promise.all([loadPoint('stereo3.22'),loadPoint('stereo7.0')])}
      catch(e){return [e.message,cache.has('stereo1'),pending.size]}
    }""")
    assert first==['St Helena download interrupted.',False,0],first
    result=page.evaluate("""async()=>{
      const ids=['stereo1.0','stereo12.117071','lidar1.0','lidar13.178299']
      const points=await Promise.all(ids.map(loadPoint))
      if(points.some((p,i)=>pointCode(p)!==ids[i]||!p.pos.every(Number.isFinite)))throw Error('Ruler point moved')
      const output={}
      for(const k of ['stereo','lidar']){
        for(const record of meta[k].blocks){
           const c=await unpack(k,record)
           const buf=new Uint8Array(c.n*10)
           ;[c.x,c.y,c.z,c.d,c.col].forEach((column,i)=>buf.set(new Uint8Array(column.buffer,column.byteOffset,c.n*2),i*c.n*2))
           const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',buf))
           output[c.name]=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')
        }
      }
      return output
    }""")
    assert result==expected()
    for k,t in [('stereo',2),('lidar',1)]:
        assert sum(r.endswith('skip_'+k+'.bin')for r in req)==t
        for suffix in ['preview','rest']:
            assert sum(r.endswith('helena-'+k+'-'+suffix+'.bin')for r in req)==t
        assert not [r for r in req if 'b_'+k in r and not r.endswith(k+'0.bin')]
    assert not errors,errors
    browser.close()
    print(engine,len(result),'original blocks and 5,711,072 records, recovered after a partial transfer')
