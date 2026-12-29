import answers from './accuracy.json'
import {resource} from './engine.js'
import {icon} from './icons.js'

const name=k=>({
 'all':'Entire sampled area','blocked':'Blocked doorway','portal lintel':'Portal lintel',
 'left lunette':'Arch above the open door','glaze L':'Left window','glaze R':'Right window',
 'gadroons':'Fluted ornament','belt wall':'Wall below the sill','right wing':'Right wing',
 'upper left':'Upper left wall','left belt':'Under the left window','lower ashlar':'Lower ashlar',
 'crown':'Upper edge','opening':'Door opening','shell right':'Right shell',
 'panel left':'Left panel','panel right':'Right panel','tabernacle':'Niche'
})[k]||k.charAt(0).toUpperCase()+k.slice(1)
const size=k=>k.toLocaleString('en-GB')
const key=east=>east==='lowdoor'?'lowdoor':east?'eastface':'portico'
const source=east=>answers[key(east)]
const unit=east=>east==='lowdoor'?'mm':'cm'

export function chart(east){
 const a=source(east),mm=unit(east)==='mm'
 const [b,c,d,e]=(a.thresholds||[.02,.05,.1,.2]).map(t=>Math.round(t*(mm?1000:100)))
 const ranges=['< '+b,b+'–'+c,c+'–'+d,d+'–'+e,'≥ '+e,'No hit']
 const labels=ranges.map((s,i)=>i<5?s+' '+unit(east):'No surface')
 return `<figure class="study-window fit-plot" hidden>
   <div class="registered">
    <img class="fit-base" alt="" src="${resource('data/plans/'+(mm?'lowdoor':east?'shrine':'facade')+'.webp')}">
    <img class="fit-colors" alt="Depth differences across the ${mm?'low door':east?'Edicule entrance':'south façade'}. Uncoloured areas have no matching photo points." src="${resource('data/plans/fit-'+key(east)+'.webp')}">
    <b class="fit-focus" hidden></b>
   </div>
   <button type="button" id="fit-isolate" aria-pressed="false">${icon('layers')}<span>Points only</span></button>
   <figcaption><b>Difference · ${unit(east)}</b><span class="scale-fit">${a.colors.slice(0,east?6:5).map((c,j)=>`<span title="${labels[j]}"><i style="background:#${c}"></i>${ranges[j]}</span>`).join('')}</span></figcaption>
 </figure>`
}

function summary(s,east){
 const u=unit(east)
 const fmt=v=>(v*(u==='mm'?1000:100)).toFixed(1)
 return `<div class="fit-numbers">
    <div><span>Median</span><b>${fmt(s.median)} <small>${u}</small></b></div>
    <div><span>95th percentile</span><b>${fmt(s.p95)} <small>${u}</small></b></div>
   </div>
   <p class="fit-count">${size(s.pairs)} matched points${s.miss?' · '+size(s.miss)+' without a surface':''}</p>
   <p>Half the matched points differ by ${fmt(s.median)} ${u} or less in depth. For 95% the difference is at most ${fmt(s.p95)} ${u}.</p>`
}

export function readout(east){
 const a=source(east)
 return `<div id="fit-info" hidden>
    <div class="subtext">Model and photo points</div>
    <h3>Where the depths differ</h3>
    <label class="fit-label" hidden><span>Compare an area</span>
    <select id="fit-select">${(east==='lowdoor'?a.rows:a.rows.slice(0,a.boxes.length+1)).map((s,j)=>`<option value="${j}">${name(s.region)}</option>`).join('')}</select></label>
    <div id="fit-summary" aria-live="polite">${summary(a.rows[0],east)}</div>
    ${east==='lowdoor'?'<p>The last two choices separate the samples kept for shaping the carving from those set aside at edges, occlusions and disputed surfaces. Both groups cover different parts of the door.</p>':''}
    <p class="fit-caution">The model and point cloud share source photographs. This checks how closely they agree. Only an independent survey can establish accuracy at the site.</p>
    <p class="fit-plain">Each coloured cell shows the median absolute difference in that part of the picture. ${east?'Violet marks rays that missed the model. ':''}Uncoloured areas have no samples.</p>
    <button type="button" class="fit-save">${icon('save')}Save measurements · CSV</button>
   </div>`
}

export function setupFit(modal,east){
 const q=sel=>modal.querySelector(sel),data=source(east)
 const menu=q('#fit-select'),box=q('.fit-focus'),art=q('.registered')
 function show(){
    let i=Number(menu.value),r=data.boxes[i-1]
    const [title,x,y,w,h]=r||['',0,0,1,1]
    const z=Math.min(5.6,.674/Math.max(w,h))
    const zoom=i===0?1:Math.max(1,z)
    const clip=(v,a,b)=>Math.min(b,Math.max(a,v))
    let cx=clip(x+w/2,.5/zoom,1-.5/zoom),cy=clip(y+h/2,.5/zoom,1-.5/zoom)
    art.style.transform=`translate(${(0.5-cx*zoom)*100}%,${(0.5-cy*zoom)*100}%) scale(${zoom})`
    box.hidden=!r
    box.style.cssText=`left:${x*100}%;top:${100*y}%;width:${w*100}%;height:${h*100}%;--pen:${1.65/zoom}px`
    q('#fit-summary').innerHTML=summary(data.rows[i],east)
 }
 menu.onchange=show
 q('#fit-isolate').onclick=e=>{
   const on=art.classList.toggle('isolate')
   e.currentTarget.setAttribute('aria-pressed',on)
   e.currentTarget.querySelector('span').textContent=on?'Show model':'Points only'
 }
 q('.fit-save').onclick=()=>{
   const head=['area','points','matched','unmatched','signed_median_m','median_abs_m','rms_m','p90_abs_m','p95_abs_m','max_abs_m','fraction_within_10cm','fraction_within_10mm']
   const rows=data.rows.map(({region,total,pairs,miss,bias,median,rms,p90,p95,max,within10cm,within10mm})=>[name(region),total,pairs,miss,bias,median,rms,p90,p95,max,within10cm,within10mm])
   let csv=[head,...rows].map(row=>row.join(',')).join('\r\n')+'\r\n'
   const a=document.createElement('a')
   a.download=(east==='lowdoor'?'burial-door':east?'edicule':'south-entrance')+'-photo-model-depths.csv'
   a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}))
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 // The statistical samples use calibrated rectangles in the photo,
 // independent of the free divider and the point cloud selections.
 // Keep a single control and its focus when the orientation changes.
 const field=q('.fit-label'),side=q('#fit-info'),plane=q('.fit-plot')
 const column=matchMedia('(max-width:798px) and (min-height:511px),(max-width:593px)')
 function place(){
   if(column.matches)plane.before(field)
   else side.querySelector('h3').after(field)
 }
 column.addEventListener('change',place)
 place();show()
 return ()=>column.removeEventListener('change',place)
}
