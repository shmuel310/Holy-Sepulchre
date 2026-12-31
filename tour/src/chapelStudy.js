// Positions in the seven St James views are given as normalized pairs in
// image space, with a distance in percent of the picture diagonal.
// See research/studies5/jamesFit.py and bake/chapels.plates.
export {default as chapelRecords} from './chapelViews.json'
export const chapelMethod=`<p>We aligned 17 photographs of St John and 25 of St James in separate groups. Matching details seen from different angles gave 5,935 and 2,290 three-dimensional points respectively. We used figure 93 in Vincent and Abel’s 1914 survey to estimate the scale.</p>
<p>The alignment check uses 65 observations of 24 features in seven photographs of St James. The median discrepancy is 0.26% of the image diagonal. The largest is 1.34%. We used these photographs to fit the model. The figures describe agreement in these images and cannot establish an error in metres.</p>
<p>For the Forty Martyrs we placed each of four cameras separately. These matches use the objects seen in each photograph. We lack overlapping views to check the room in three dimensions.</p>`
export const chapelTools=`<div class="chapel-check" hidden>
<label><input type="checkbox" data-map-fit> Compare positions</label>
<div class="chapel-pick" hidden>
<select aria-label="Feature to check"></select>
<p aria-live="polite"></p>
<div><span>○ Model</span><span>+ Photograph</span><span>· % of diagonal</span></div>
</div></div>`
export const chapelPoints=`<div class="chapel-marks" aria-hidden="true" hidden><i></i><i></i></div>`
// Use CSS custom properties from the two comparison frames. Marker
// centres travel with zoom but their diameters stay legible.
export function setupChapel(root,state,full=false){
 const $=s=>root.querySelector(s)
 const panel=$('.chapel-check'),toggle=$('[data-map-fit]'),pick=$('.chapel-pick')
 const list=pick.querySelector('select'),line=pick.querySelector('p'),dots=$('.chapel-marks')
 const pair=full?$('.images'):$('.study-window')
 let T=[],first=true
 function draw(){
   let show=toggle.checked&&T.length>0
   state.marks=toggle.checked
   pick.hidden=dots.hidden=!show
   if(!show)return
   const n=Math.min(T.length-1,Math.max(0,+list.value))
   const [label,mx,my,px,py,d]=T[n]
   state.check=n
   let s=pair.style,z=+(s.getPropertyValue(full?'--z':'--zoom')||1)
   const pos=(name,x)=>x*z+(1-z)*parseFloat(s.getPropertyValue(name)||'50%')*.01
   let fits=true
   for(let i=0;i<2;i++){
      let x=pos(full?'--x':'--ux',i?px:mx),y=pos(full?'--y':'--uy',i?py:my)
      let b=dots.children[i]
      b.hidden=x<0||y<0||x>1||y>1
      if(b.hidden)fits=false
      b.style.left=x*100+'%';b.style.top=y*100+'%'
   }
   line.textContent=fits?d.toFixed(2)+'%':d.toFixed(2)+'% · use Full view'
 }
 const reset=()=>{if(full)root.querySelector('#features button').click()
    else root.querySelector('[data-detail="0"]').click()}
 toggle.onchange=()=>{if(toggle.checked)reset();draw()}
 list.onchange=()=>{reset();draw()}
 const update=v=>{
   if(first&&!v)return
   if(v){
     panel.hidden=!v.dots?.length
     list.replaceChildren()
     T=v.dots||[]
     T.forEach(([s],j)=>list.add(new Option(s,String(j))))
     toggle.checked=!!state.marks
     list.value=String(first&&state.check<T.length?state.check:0)
     first=false
   }
   draw()
 }
 return update
}
