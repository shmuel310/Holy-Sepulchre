import {labels,names,methods,meta} from './geometry.mjs'
import {layers,spanOf,metric,preset,limits,visibleLayers} from './views.mjs'
import {tokenOf} from './renderer.mjs'
const ints=n=>n.toLocaleString('en-US')
const signed=(n,decs=1)=>n==null?'—':(n<0?'−':n>0?'+':'')+Math.abs(n).toFixed(decs)
// Short architectural descriptions for people using a phone. The
// download retains the exact mesh material and face identification.
const surfaceName=p=>{
 if(p.pillar){
   if(p.material==='helShaft')return 'Column shaft'
   if(['helLeaf','helWell','helReturn'].includes(p.material))return 'Carved capital'
   return 'Column'
 }
 if(p.material==='tesserae')return 'Mosaic'
 if(p.material==='plateGlass')return 'Clear glass'
 return p.part==='furnish'?'Furnishings':'Architecture'
}
const nearest=p=>p.kind==='model'?`${surfaceName(p)} · Face ${ints(p.ordinal)}`:`Point ${ints(p.ordinal)} · ${p.mm} mm to model`
function markHTML(p,i){
 const name=p.kind==='model'&&p.pillar?labels[p.pillar-1]+' · Model':layers[p.kind]
 return `<div class="hr-point" data-key="${tokenOf(p)}"><b>${i?'B':'A'}</b><div>
  <strong>${name}</strong> <small>${nearest(p)}</small>
  <span>${p.xyz.map((v,j)=>['E','Y','S'][j]+' '+signed(1000*v,0)).join(' · ')} mm</span>
 </div></div>`
}
export function output(root){
 const $=sel=>root.querySelector(sel)
 const field=k=>$('[data-hr-val="'+k+'"]')
 const id=k=>$('[data-id="'+k+'"]')
 const button=k=>$('[data-hr="'+k+'"]')
 const set=k=>$('[data-hr-set="'+k+'"]')
 const hide=(key,on)=>set(key).hidden=on
 const setText=(e,v)=>{if(e.textContent!==v)e.textContent=v}
 const value=(k,v)=>{const e=field(k);if(e.value!==String(v))e.value=v}
 function press(k,v){
   for(const b of root.querySelectorAll('[data-hr^="'+k+'-"]'))b.setAttribute('aria-pressed',b.dataset.hr===k+'-'+v)
 }
 function display(s){
   const section=s.page==='section',initial=preset(s.place,s.detail)
   root.dataset.view=s.page
   root.dataset.at=s.place
   root.dataset.layer=s.mode
   hide('space',section);hide('section',!section)
   press('page',s.page)
   press('mode',s.mode)
   press('surface',s.ivory?'ivory':'colour')
   press('detail',s.detail);press('column',s.pillar-1);press('sun',s.light)
   press('paint',s.paint?'distance':'colour')
   press('beam',s.beam);press('profile',s.column);press('source',s.source)
   value('place',s.place)
   value('axis',s.axis)
   value('pair',s.both?(s.source==='lidar'?'both':'reverse'):s.source)
   value('dot',Math.round(s.density*100))
   value('height',s.mm)
   value('mm',s.mm)
   value('split',Math.round(s.split*100))
   const split=s.mode==='compare'
   $('.hr-wipe').hidden=!split
   $('.hr-wipe').style.setProperty('--at',s.split*100+'%')
   const list=visibleLayers(s)
   const isSurface=list.some(k=>k==='model'||k==='ivory')
   const points=list.some(k=>methods.includes(k))
   hide('crop',!s.crop)
   hide('compare',!split)
   hide('isolate',!s.pillar)
   hide('surface',!isSurface)
   hide('points',!points)
   hide('legend',!s.paint)
   hide('plane',!s.axis)
   hide('uncut',!!s.axis)
   button('swap').setAttribute('aria-pressed',s.reverse)
   button('pan').setAttribute('aria-pressed',s.pan)
   button('mark').setAttribute('aria-pressed',s.mark)
   button('flip').setAttribute('aria-pressed',s.side<0)
   button('all').setAttribute('aria-pressed',s.full)
   setText(button('all').querySelector('span'),s.full?'Use preview points':'Load all points')
   setText(id('left'),layers[list[0]])
   setText(id('right'),layers[list[1]]||'')
   id('right').hidden=!split
   setText(id('title'),s.crop?'Around the reading':initial.title)
   setText(id('caption'),s.crop?'The crop removes distant surfaces. Turn to check both endpoints. Pins can appear through nearby stone. Restore context to see the wider setting.':initial.caption)
   setText(id('profile-title'),names[s.column]+' shaft')
   pose(s)
 }
 function pose(s){
   const range=field('level')
   if(s.axis){
     const [lo,hi]=limits(s)
     range.min=Math.round(lo*1000);range.max=Math.round(hi*1000)
     value('level',Math.round(1000*s.level))
     const bound=s.side===1?'≤':'≥'
     setText(id('level'),['','E','Y','S'][s.axis]+' '+bound+' '+s.level.toFixed(3)+' m')
     range.setAttribute('aria-valuetext',id('level').textContent)
   }
   const plain=s.tilt>89.9?'Plan':s.tilt< -89.9?'Upward':(Math.round(s.az)+'° / '+Math.round(s.tilt)+'°')
   setText(id('bearing'),plain+' · '+s.zoom.toFixed(1)+'×')
 }
 function cloud(s,stats){
   const sets=visibleLayers(s).filter(k=>methods.includes(k))
   if(!sets.length)return
   const number=k=>!stats.preview.includes(k)?'Loading':ints(meta[k][s.full&&stats.full.includes(k)?'count':'sample'])
   setText(id('count'),sets.map(number).join(' + ')+' points in source'+(sets.length===1?'':'s'))
 }
 function selected(marks){
   const span=spanOf(marks)
   $('.hr-ruler').dataset.size=marks.length
   $('.hr-picked').innerHTML=marks.map(markHTML).join('')+(marks.length===1?'<p>Choose point B. You can change layers between picks.</p>':'')
   setText(id('span'),span?metric(span.metres):marks.length?'Point A':'Pick two points')
   setText(id('delta'),span?'Plan '+metric(span.horizontal)+' · Rise '+signed(span.up*1000,0)+' mm':marks.length?'Local coordinates in mm':'Model or scan')
   for(const a of ['undo','clear','download'])button(a).disabled=!marks.length
   button('launch').disabled=!span
   button('launch').hidden=marks.length===1&&marks[0].kind!=='model'
   button('nearest').hidden=!button('launch').hidden
   const panel=$('.hr-gap'),a=marks[0],b=marks[1]
   const mixed=a&&b&&(a.kind==='model')!==(b.kind==='model')
   panel.hidden=!mixed
   if(mixed){
     const observed=a.kind==='model'?b:a,mesh=a.kind==='model'?a:b
     const notes=span.metres*1000-observed.mm>1.5?'The selected face may be farther than the closest surface.':'The archived value uses the original observations. Positions here are rounded to millimetres.'
     setText(panel.querySelector('p'),`Selected span ${(span.metres*1000).toFixed(1)} mm · Archived nearest distance ${observed.mm} mm · ${surfaceName(mesh)}. ${notes}${mesh.material==='plateGlass'?' Clear glass is hidden in this drawing.':''}`)
   }
 }
 function stats(s,entries){
   const visible=entries.views[methods.indexOf(s.source)]
   if(!visible)return
   const current=visible[s.column],direction=s.beam==='ew'?'eastWest':'northSouth'
   for(let j=0;j<4;j++){
     const row=button('profile-'+j),item=visible[j]
     setText(row.children[1],metric(spanOf(item[direction]).metres))
     setText(row.children[2],item.band.present+' / 36')
   }
   const {body,band}=current
   const opposite=entries.views[1-methods.indexOf(s.source)]?.[s.column]
   const label=layers[s.source]
   const notes=band.candidates?`<dl><div><dt>5th</dt><dd>${signed(band.q[0])}</dd></div><div><dt>Median</dt><dd>${signed(band.q[1])}</dd></div><div><dt>95th</dt><dd>${signed(band.q[2])}</dd></div></dl>
    <small>Radial difference in mm · ${ints(band.candidates)} points within ±130 mm</small>`:'<p>No nearby observations in this band.</p>'
   const other=opposite?` ${layers[opposite.k]} covers ${opposite.body.present} at this scale.`:''
   $('.hr-analysis').innerHTML=`<h4>${names[s.column]} · ${label}</h4>
    <p>${ints(band.near)} of ${ints(band.count)} points lie within 45 mm of the model radius in this band.</p>
    ${notes}
    <p>Across the full 0.81–2.38 m range, ${label} covers ${body.present} of 36 sectors.${other}</p>
    <small>Width is measured on the model. Coverage requires six nearby returns per 10° sector.</small>`
   return current
 }
 return {field,id,button,set,display,pose,cloud,selected,stats}
}
