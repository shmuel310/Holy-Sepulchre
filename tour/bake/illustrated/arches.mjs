// Use exactly the primary photograph and fitted cylindrical coordinates in
// atlas/drum. Flip both layers to match an observer facing the inner wall.
import {readFileSync as read} from 'node:fs'
import {createHash} from 'node:crypto'
const record=k=>JSON.parse(read('atlas/drum/'+k+'.json'))
const sources=record('originals'),images=record('images')
const rows=record('study').rows,profiles=record('profiles')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const opening=i=>String(i+1).padStart(2,'0')
function photo(i,j,alt){
 const p=images[i][j]
 const [title,author,year,url,license,terms]=sources[p.camera].source
 const bytes=read('tour/dist/drum/'+p.name)
 if(createHash('sha256').update(bytes).digest('hex')!==p.sha)throw Error(p.name)
 return {
  img:'<img width="'+p.w+'" height="'+p.h+'" loading="lazy" alt="'+esc(alt)+'" src="data:image/webp;base64,'+bytes.toString('base64')+'">',
  source:'<a target="_blank" rel="noopener" href="'+esc(url)+'" title="'+esc(title)+'">'+esc(author)+', '+year+'</a> · <a target="_blank" rel="noopener" href="'+esc(terms)+'">'+esc(license)+'</a>'
 }
}
function tracing(i){
 const p=images[i][0],[x0,y0,w,r,d]=profiles[i]
 if(rows[i].camera!==p.camera||!rows[i].passed)throw Error('Unmatched photograph')
 const draw=(width,offset,jambs)=>{
   const a=Math.acos(offset/(width+offset))
   const at=(x,y)=>[(1.8+x0+x)*p.ppm,(p.top-y0-y)*p.ppm].map(n=>n.toFixed(2)).join(',')
   const arc=Array.from({length:81},(_,k)=>{
     const u=(k-40)/40,v=(1-Math.abs(u))*a
     return at(Math.sign(u)*((width+offset)*Math.cos(v)-offset),(width+offset)*Math.sin(v))
   })
   if(jambs){arc.unshift(at(-width,-2.07));arc.push(at(width,-2.07))}
   return '<polyline points="'+arc.join(' ')+'"/>'
 }
 return `<svg aria-hidden="true" viewBox="0 0 ${p.w} ${p.h}">
  <g data-line="fit">${draw(w,d,true)+draw(r,d,false)}</g>
  <g data-line="previous">${draw(.856,0,true)+draw(1.289,0,false)}</g></svg>`
}
export function arches(link){
 const i=10,g=17
 const a=photo(i,0,'The stones fill a shallow pointed arch on the north side of the Rotunda.')
 const b=photo(g,1,'A rail crosses a deep recess in front of a dark doorway.')
 const m=rows[i],p=images[i][0],q=images[g][1]
 // Both photos show 3.60 m of wall. Crop the second to the elevation
 // range of the first, keeping their horizontal and vertical scales equal.
 if(p.w/p.ppm!==q.w/q.ppm||q.top<p.top||q.top-q.h/q.ppm>p.top-p.h/p.ppm)throw Error('Check the photo scales')
 const align=-100*(q.top-p.top)*p.ppm/p.h
 return `<section class="paper" id="arches">
 <div class="chap"><span>03</span><h2>One doorway among twenty arches</h2></div>
 <p class="lead">Look up at the ring of arches just below the dome. At the north side a shadow traces the edge of a shallow recess. Turn south-west and a handrail and lintel come into view.</p>
 <div class="arch-grid">
 <div class="double">
 <figure>
  <div class="arch-photo" id="arch-photo" data-shape="fit">${a.img}${tracing(i)}</div>
  <figcaption>Bay ${opening(i)} · North</figcaption>
 </figure>
 <figure>
  <div class="arch-photo" style="--align:${align}%">${b.img}</div>
  <figcaption>Bay ${opening(g)} · South-west</figcaption>
 </figure>
 </div>
 <div class="arch-text">
  <h3>Trace the curve</h3>
  <div class="traces" role="group" aria-label="North arch outline">
    <button data-trace="none" aria-controls="arch-photo" aria-pressed="false">Photo</button>
    <button data-trace="previous" aria-controls="arch-photo" aria-pressed="false">5.1</button>
    <button data-trace="fit" aria-controls="arch-photo" aria-pressed="true">Fitted arch</button>
  </div>
  <p id="arch-explain" aria-live="polite">The two arcs meet at a slight point. Their fitted span here is about ${(m.inner/1000).toFixed(2)} m. Look for the line where the dark shadow ends.</p>
  <p>Four pairs of photographs at bay 11 suggest a recess of about ${Math.round(m.relief/10)} cm. The five views of bay 18 show a much deeper doorway. What lies beyond it remains unknown.</p>
  <p>Both outlines start at the same height. Changing the outline tests its shape. Depth comes from comparing camera positions. The study estimates the depth of nine recesses from 37 pairs of photographs.</p>
  <p>${link('drum-11','Inspect the north arch in 3D')}<br>${link('drum-18','Visit the doorway')}</p>
 </div></div>
 <p class="fine">Both photographs are cropped and projected onto the curved wall at the same scale. Bay 11 by ${a.source}. Bay 18 by ${b.source}. The fit depends on the scale and alignment of the photographic model. The 3D study applies a common profile to the ring.</p>
 </section>`
}
