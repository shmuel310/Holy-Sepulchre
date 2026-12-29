import {inShrine,ports,ventSection,chapelTop,terraceY,throat,sepulchreHead,sepulchreTop} from '../model/measures.mjs'
for(let p of ports)console.log(p.side<0?'north':'south',...inShrine(p.inside),...inShrine(p.outside))
// The open part of the pipe is measured perpendicular to the vertical,
// following its changing centre through the thickness of the roof.
const mouth=([x,z,r],y)=>inShrine([x,y,z,r,r])
console.log('up-chapel',...mouth(ventSection(0),chapelTop),...mouth(ventSection(1),terraceY))
console.log('up-tomb',...mouth(throat(sepulchreHead),sepulchreHead),...mouth(throat(sepulchreTop),sepulchreTop))
