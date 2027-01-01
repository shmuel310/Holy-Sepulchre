// The existing print worker owns the asset channel and the banded WASM
// renderer. Its geometry() uses the same selector as this WebGPU path.
import '../../src/ray/print.js'
import {asset,geometry,progress,failure} from '../../src/ray/processor.js'
import {compact} from '../../src/ray/compact.js'

async function render(spec,level){
 const {count,long,pixels,tilePixels}=level
 const aspect=Math.max(.28,Math.min(3.56,spec.aspect))
 const h=Math.min(long,long/aspect,Math.sqrt(pixels/aspect))
 const width=Math.max(40,Math.round(h*aspect)),height=Math.max(40,Math.round(h))
 if(!Number.isInteger(count)||count<1||count>256||!Number.isFinite(width+height)||
    Math.max(width,height)>3840||width*height>11063520)throw Error('Invalid image size')
 const {scene,cam}=await geometry(spec,level,width,height)
 // Uniform vec4.w is spare. Leave the original three coordinates untouched.
 const eye=[...spec.eye.slice(0,3),Number(Boolean(level.reflected))]
 const table=await asset('data/rt/tree.bin')
 const result=await compact(scene,cam,{...spec,eye},width,height,table,count,progress,tilePixels)
 postMessage({phase:'complete',frames:count,...result})
}
const receive=self.onmessage
self.onmessage=e=>{
 const m=e.data
 if(m.phase==='start'&&m.level.mode!=='cpu')render(m.spec,m.level).catch(failure)
 else receive(e)
}
