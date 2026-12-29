"""Ensure a requested panorama is visible on screen, not just marked loaded."""
from views import *
from entry4 import production
from PIL import Image,ImageStat
import io
out=Path('tests')/os.getenv('OUT','pixels4')
out.mkdir(exist_ok=True,parents=True)
with production() as url,sync_playwright() as pw:
 for name in sys.argv[1:] or ['chromium']:
    exe=os.getenv('WEBKIT_EXE')if name=='webkit'else None
    b=browser(pw)if name=='chromium'else getattr(pw,name).launch(executable_path=exe)
    print(name,b.version)
    bad=[]
    for spec in os.getenv('VARIANTS','dual&stills stills').split():
        p=b.new_page(viewport=dict(width=750,height=501))
        p.set_default_timeout(48000)
        errors=[];console=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda msg:console.append(msg.text[:148]) if msg.type in ('warning','error') else None)
        if os.getenv('READBACK'):
           p.add_init_script("""(()=>{
             window.tex=[]
             const proto=WebGL2RenderingContext.prototype, draw=proto.drawArrays
             proto.drawArrays=function(...args){
               draw.apply(this,args)
               if(!this.canvas.closest('.pan-frame'))return
               const w=this.drawingBufferWidth,h=this.drawingBufferHeight
               const buf=new Uint8Array(4),probes=[]
               for(const k of [0.35,0.5,0.65]){
                  this.readPixels(w*k,h*k,1,1,this.RGBA,this.UNSIGNED_BYTE,buf)
                  probes.push([...buf])
               }
               window.tex.push([w,h,this.getError(),probes])
             }
           })()""")
        p.goto(url+'?reduced&'+spec+'#panorama-tomb',wait_until='domcontentloaded')
        p.wait_for_selector('.sphere.pan-ready')
        p.wait_for_timeout(530)
        def capture(k):
            doc=p.evaluate("""()=>{let c=document.querySelector('.pan-frame canvas')
              return [c.parentElement.dataset.backend,window.tex?.slice(-1),c.getBoundingClientRect().width,c.width,c.height]}""")
            data=p.screenshot(path=out/(name+'-'+spec+'-'+k+'.png'))
            image=Image.open(io.BytesIO(data)).convert('RGB')
            w,h=image.size
            roi=image.crop((int(w*.24),int(h*.29),int(w*.76),int(h*.69)))
            stats=ImageStat.Stat(roi)
            print(spec,k,doc,sum(stats.mean)/3,sum(stats.stddev)/3,errors,console[:2],flush=True)
            if sum(stats.mean)<34 or sum(stats.stddev)<17 or errors:bad.append((spec,k))
        capture('initial')
        p.locator('.pan-frame').focus()
        p.keyboard.press('ArrowRight')
        p.wait_for_timeout(850)
        capture('turned')
        p.close()
    b.close()
    assert not bad,bad
