from views import *
shots=json.loads(Path('tests/cameras.json').read_text())
import json,subprocess
views=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {stops} from './tour/src/stops.mjs';console.log(JSON.stringify(stops))"],text=True))
marks={e['id']:[e['pos'],e['look'],e['fov'],200,int(not e.get('type')),1.36]for e in views}
with sync_playwright() as pw:
 b=browser(pw)
 page=page_for(b,int(os.getenv('W',857)),int(os.getenv('H',534)))
 page.goto('http://localhost:3000/?portable&preload')
 page.wait_for_selector('body.ready,body.fail',state='attached',timeout=180000)
 names=sys.argv[1:] or ['skytest','gate','rot','edthree','bench','hel','gplan','skywest','cutshr','helcap','cath2','south','skynorth','tomb','un','stone-case','tomb-lamps','holy-light','chapel-of-the-angel','three-images','edicule','surviving-rock']
 page.set_default_timeout(180000)
 changed=page.evaluate("""cameras=>{
   const {camera:c,render,portable}=w
   const {canvas,checks}=portable
   document.body.classList.add('raw')
   c.clearViewOffset()
   let changed=0
   for(const [key,args] of Object.entries(cameras)){
    const [p,t,fov,cut=200,walk=0,exposure=1]=args
    c.position.set(...p);c.lookAt(...t);c.fov=fov
    for(let mode of [0,1,2]){
     let fast=mode>0
     let shot=enabled=>{
       checks.enabled=enabled
       const k=render({cut,walk,exposure,fast,cpu:true,enhanced:mode===2})
       const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height)
       return [new Uint32Array(data.data.buffer),k]
     }
     let [a,full]=shot(false),[b,culled]=shot(true),diff=0
     for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff++
     changed+=diff
     console.log(key,mode===2?'room':fast?'moving':'still',full.triangles,culled.triangles,Math.round(100*(1-culled.triangles/full.triangles))+'% saved',diff,'changed pixels')
    }
   }
   return changed
  }""",{k:marks.get(k) or shots[k] for k in names})
 print('changed',changed,flush=True)
 b.close()
 assert changed==0
