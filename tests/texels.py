"""Render a native CPU fine frame and inspect the real canvas sampler."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from entry4 import production
import json, os, subprocess, sys

root = Path(__file__).resolve().parent.parent / 'tour'
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
# The same view and raster as the texture audit, with a single sample
# per pixel to make the full-size browser test practical.
pose = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import * as T from 'three'
import {stopView,setCamera,exposure} from './src/studio.js'
import {visibility} from './src/engine.js'
import {renderingLevel} from './src/ray/detail.mjs'
globalThis.innerWidth=1350
globalThis.innerHeight=900
const id='myrrh-bearers',v=stopView(id)
const cam=new T.PerspectiveCamera(37,1.5,.075,520)
setCamera(cam,v)
const spec={id,eye:v.eye.toArray(),quat:cam.quaternion.toArray(),aspect:cam.aspect,fov:cam.fov,
 walk:true,near:cam.near,far:cam.far,context:true,onlyShrine:false,cleared:false,
 ev:exposure(v,true),cut:200,crossCut:200,region:visibility(v.eye,true,false),mood:0,adjust:0}
const level=renderingLevel({key:'fine',level:{mode:'cpu',long:1600,pixels:1760000,count:1,side:1024,
 budget:320000,lights:54,texels:8300000,extra:258000,packets:2,normals:true,skySize:2048}},true,true)
console.log(JSON.stringify({phase:'start',spec,level}))
"""], cwd=root))
audit = json.loads((root / 'rt/fidelity/texels.json').read_text())
assert pose['level']['long'] == audit['profiles']['cpu']['long']
expected = audit['profiles']['cpu']['detail'][pose['spec']['id']]
sizes = json.loads((root / 'src/mapSizes.json').read_text())

with production() as base, sync_playwright() as pw:
    options = {}
    if engine == 'chromium':
        options = dict(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                       args=['--disable-gpu','--disable-dev-shm-usage'])
    if exe := os.getenv('PLAYWRIGHT_' + engine.upper()):
        options['executable_path'] = exe
    browser = getattr(pw,engine).launch(**options)
    page = browser.new_page()
    page.route(base, lambda r: r.fulfill(body='<!doctype html>',content_type='text/html'))
    page.goto(base)
    result = page.evaluate(r"""async start=>{
      const assets=[],sizes=[]
      async function read(name){
        if(!/^data\/[A-Za-z0-9_.\/-]+$/.test(name)||name.includes('..'))throw Error(name)
        const response=await fetch(name)
        if(!response.ok)throw Error(name)
        const b=new Uint8Array(await response.arrayBuffer())
        if(b[0]===31&&b[1]===139&&name.endsWith('.bin')&&!name.endsWith('/lamps.bin')){
          const stream=new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))
          return new Uint8Array(await new Response(stream).arrayBuffer())
        }
        return b
      }
      const probe=`(()=>{
        const ctx=new OffscreenCanvas(1,1).getContext("2d")
        const p=Object.getPrototypeOf(ctx)
        const draw=p.drawImage
        p.drawImage=function(src,...args){
          if(args.length===8)postMessage({phase:"size",sz:[src.width,src.height,this.canvas.width,this.canvas.height]})
          return draw.call(this,src,...args)
        }
      })();`
      const url=URL.createObjectURL(new Blob([probe,await read('data/rt/architecture.bin')],{type:'text/javascript'}))
      const w=new Worker(url)
      let frame=null
      try{
        return await new Promise((resolve,reject)=>{
          const limit=setTimeout(()=>reject(Error('Native frame timeout')),300000)
          w.onerror=e=>reject(Error(e.message))
          w.onmessage=async({data:m})=>{
            try{
              if(m.phase==='size')sizes.push(m.sz)
              if(m.phase==='asset'){
                assets.push(m.name)
                const buffer=await read(m.name)
                w.postMessage({phase:'asset',i:m.i,buffer},[buffer.buffer])
              }
              if(m.phase==='error')throw Error(m.detail||m.reason)
              if(m.phase==='show'){
                let lo=255,hi=0,n=0
                for(let i=0;i<m.rgba.length;i+=4){
                  if(m.rgba[i+3]===255)n++
                  lo=Math.min(lo,m.rgba[i]);hi=Math.max(hi,m.rgba[i])
                }
                frame=[m.width,m.height,n,lo,hi]
              }
              if(m.phase==='complete'){
                clearTimeout(limit)
                resolve({frame,sizes,assets,status:m})
              }
            }catch(e){reject(e)}
          }
          w.postMessage(start)
        })
      }finally{w.terminate();URL.revokeObjectURL(url)}
    }""",pose)
    browser.close()

width,height,opaque,lo,hi = result['frame']
assert [width,height] == [1600,1067] and opaque == width*height and hi-lo > 100, result
assert result['status']['frames'] == 1 and result['status']['faces'] == 400000
for key,base,side,samples in expected:
    assert result['assets'].count('data/'+key+'.webp') == 1
    w,h=sizes[key]
    scaled=[int(t*min(1,side/max(w,h))+.5) for t in (w,h)]
    assert [w,h,*scaled] in result['sizes'],(key,scaled,result['sizes'])
    print(engine,key,[w,h],scaled,samples,'visible samples')
print(engine,'Native CPU fine frame',width,height,len(result['assets']),'requests',result['status']['bands'],'strips')
