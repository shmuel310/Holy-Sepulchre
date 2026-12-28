import {inShrine,ports} from '../model/measures.mjs'
for(let p of ports)console.log(p.side<0?'north':'south',...inShrine(p.inside),...inShrine(p.outside))
