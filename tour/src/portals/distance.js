import {wall,base,compareKeys} from './wall.mjs'
import {register} from './details.mjs'

// All readings use the same wall-plane coordinates. A fit residual depends
// on the camera angle when the ladder stands proud of the masonry.
const whole=q=>Math.round(q)<0?'−'+Math.abs(Math.round(q)):Math.round(q)>0?'+'+Math.round(q):'0'
const date=k=>register.cameras[k].date
const year=k=>date(k).slice(-4)
const label=k=>date(k).replace(/^(\d+) ([A-Z][a-z]{2})[a-z]+ 20(\d{2})$/,'$2 ’$3')
const ids=[base,...compareKeys].sort((a,b)=>year(a)-year(b))
const groups={}
const range=k=>wall.views[k].shiftMm.map(p=>p[0])
const values=ids.flatMap(range)
const low=Math.floor(Math.min(...values)/100)*100
const high=Math.ceil(Math.max(...values)/100)*100
const size=x=>(x/(high-low)*100).toFixed(2)+'%'
const at=x=>size(x-low)
function line(k){
 const n=groups[year(k)]=(groups[year(k)]||0)+1
 const y=year(k)
 const key=label(k)+(['2014','2025'].includes(y)?' · '+n:'')
 const array=range(k)
 const mid=wall.views[k].medianEastMm
 const a=Math.min(...array),b=Math.max(...array)
 const title=date(k)+' · '+k+' · '+whole(a)+' to '+whole(b)+' mm'
 const body=`<span>${key}</span>
  <span class="pv-band" aria-hidden="true"><i style="left:${at(a)};width:${size(b-a)}"></i><b style="left:${at(mid)}"></b></span>
  <span>${whole(mid)}</span>`
 if(k===base)return `<div class="pv-dotrow" title="${title}">${body}</div>`
 return `<button class="pv-dotrow" type="button" data-pv="date-${k}" aria-pressed="false" title="${title}" aria-label="Show ${date(k)}, photograph ${n}. Median ${whole(mid)} mm. Range ${whole(a)} to ${whole(b)} mm.">${body}</button>`
}
const rows=ids.map(line).join('')
export const offsets=`<details class="pv-offset" data-pv-box="offsets" hidden>
 <summary>Compare offsets by date</summary>
 <p>These marks compare the ten visible rung ends with the 2014 fit. Their positions are projected onto the wall. They do not measure movement.</p>
 <div class="pv-band-list" style="--pv-zero:${at(0)}" role="group" aria-label="Apparent horizontal offsets in millimetres">
 <div class="pv-dotrow pv-axis"><span>View</span><span><i>West</i><i>East</i></span><span>mm</span></div>
 ${rows}
 </div>
 <p>The dot gives the median. Each line spans the ten readings. The grey line marks zero. Choose a row to change the right photo. The first view stays on the left.</p>
 <p>The 2025 cameras look from nearly the same angle. The rays intersect too poorly to establish a new depth.</p>
</details>`
