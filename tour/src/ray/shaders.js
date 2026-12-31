// Integration with ThreeRT, copyright 2026 Meshy LLC, MIT.
// WGSL source is vendored unchanged. Extract the existing triangle and
// box tests from the upstream WESL and use the binned SAH builder's layout.
// The traversal here is ThreeRT trace_units specialised to a static scene
// in model space. There is no transform stack or procedural geometry.
import geometry from '../../rt/vendor/renderer/shaders/kernel/geometry_surface.wgsl'
import units from '../../rt/vendor/renderer/shaders/trace_units.wgsl'
import brdf from '../../rt/vendor/gpu/shaders/brdf.wgsl'
import sequence from '../../rt/vendor/gpu/shaders/sequence.wgsl'
import sampling from '../../rt/vendor/gpu/shaders/sampling.wgsl'
import compact from './compact.wgsl'
function span(text,first,end){
 const a=text.indexOf(first),b=text.indexOf(end,a+1)
 if(a<0||b<a)throw Error('Unexpected ThreeRT shader revision')
 return text.slice(a,b)
}
const tests=span(geometry,'@if(!hwrt) fn ray_aabb','// mode: TRACE_CLOSEST').replaceAll('@if(!hwrt) ','')
const inner=span(units,'        if (n.count == 0u) {','        } else if (rec == NO_INST) {')
export const shader=compact.replace('// ThreeRT libraries',[tests,brdf,sequence,sampling].join('\n')).replace('// ThreeRT node visit',inner)