// Emit coordinates for the Embree clearance check. Both directions use
// identical vertices, even in portrait framing. Direct the output to
// bake/clearance from the folder containing the geometry.
import {flights,guidedPath,stopView} from '../src/studio.js'
import {flightRoute} from '../src/flightGuide.mjs'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
// Extra flights connect other routes, including five landings. Test
// those at both heights in connections.mjs.
const circuit=flights.slice(0,flightRoute.length-1)
assert.equal(circuit.length,flightRoute.length-1)
let frame=[],ranges=[],max=0
for(const [w,h] of [[1366,862],[390,844],[1024,1024]]){
 globalThis.innerWidth=w;globalThis.innerHeight=h
 for(const [edge,[a,b]] of circuit.entries()){
   assert.equal(flightRoute[edge],a);assert.equal(flightRoute[edge+1],b)
   const start=stopView(a),end=stopView(b),flight=guidedPath(a,b,start,end),back=guidedPath(b,a,end,start)
   let prev=start,dir=prev.focus.clone().sub(prev.eye).normalize(),fastest=0,spin=0,dF=0,walk=0
   const n=2400
   for(let j=0;j<=n;j++){
     const f=j/n,t=.52*f+.48*f*f*(3-2*f),s=flight.at(t),r=back.at(1-t)
     assert(Number.isFinite(s.eye.y+s.fov+r.eye.y+r.fov))
     assert(s.eye.distanceTo(r.eye)<1e-6&&s.focus.distanceTo(r.focus)<1e-6&&Math.abs(s.fov-r.fov)<1e-6)
     if(!j||j===n){
        const exact=j===n?end:start
        assert(s.eye.distanceTo(exact.eye)<1e-6&&s.focus.distanceTo(exact.focus)<1e-6&&Math.abs(s.fov-exact.fov)<1e-6)
     }
     const dt=flight.ms/n/1000,step=prev.eye.distanceTo(s.eye),next=s.focus.clone().sub(s.eye).normalize()
     walk+=step
     fastest=Math.max(fastest,step/dt)
     spin=Math.max(spin,dir.angleTo(next)/dt*180/Math.PI)
     dF=Math.max(dF,Math.abs(prev.fov-s.fov)/dt)
     max=Math.max(max,step)
     frame.push([w+'-'+edge+'-'+j,...s.eye.toArray().map(x=>x.toFixed(6)),.213].join(' '))
     prev=s;dir=next
   }
   ranges.push([w,edge,a,flight.ms,walk,fastest,spin,dF])
 }
}
fs.writeFileSync('bake/flight-times.tsv',[['width','edge','from','ms','metres','peak m/s','peak degrees/s','peak fov/s'],...ranges].map(r=>r.join('\t')).join('\n')+'\n')
console.error(frame.length,'reversible aerial samples, largest step',max,'m')
process.stdout.write(frame.join('\n')+'\n')
