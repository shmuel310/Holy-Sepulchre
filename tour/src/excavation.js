// Orthographic plates by bake/strata.cpp. The line is in survey metres
// and the plan uses local metres east and south from the NW inner corner.
// Images contain no annotations. All measurements refer to the source,
// to measurements off a drawing or to the model, as identified below.
import {datum,shipCentre} from '../model/vartanFrame.mjs'
import {paper,controls} from './paper.js'
import {resource} from './engine.js'
import {photos,link,references} from './library.js'
import {icon} from './icons.js'

const plate='data/plans/vart-',calcH=(u)=>datum+8.123-u*12.433
const num=h=>h.toFixed(2),hLine=h=>(datum+8.123-h)/12.433
const names=['Section','Plan','Ship','Drum']
const geom=[[9.962,12.433],[10.345,7.756],[.825,.465],[.403,.287]]
const alts=[
 ['Section looking north to the reused column drums and the altar. Two cut walls descend below the pavement.','Section looking south. The framed ship is near the left side of the wall, one course above the floor.'],
 ['Plan looking down on the altar and paving. A stair enters the space below at upper left.','Wall 2 divides the central trench with its red floor fragments from a narrower trench on the east.'],
 ['A long curved hull, two oars and a row of faint letters on finely veined stone.'],
 ['Reconstructed surface of a column drum with a curved Greek letter, three strokes and a lighter scratched cross.']
]
const floors=[
 // Stop, height, face, interpretation, title, description, place
 ['Wall 4',754.35,0,'Published height','A foundation above us','Find the top of the large wall on the north. The standing masonry rises 10.35 m from the rock below. The sloping cover above it is a modern addition.','masons-marks'],
 ['Shoulder',751,0,'From course heights','A change in thickness','Seven metres above its foot, wall 4 steps back on both sides. The end of a column with a mason’s marks sits in the second course above this shoulder.','masons-marks'],
 ['Ship',datum+shipCentre[1],1,'Read from figure 8','A ship at waist height','On the left, a metal case protects the drawing in the second course of wall 1. The line crosses the estimated centre of the block. Look below it for the sloping bed of the quarry.','ship-stone'],
 ['Paving',datum,0,'Estimated in the model','Beneath the altar','The chapel pavement seals two earlier walls. Look for their hatched profiles below the fine line of paving. A stair behind the iron railing gives access to the excavated area.','saint-vartan'],
 ['Walls 2 & 3',747.45,0,'Published height','Just under the pavement','The two walls end at the same recorded height. We allowed 20 cm above them for the modern floor. The thickness of the slab has yet to be measured here.','wall-two'],
 ['Earth',744.7,1,'Published height','An earlier floor','Between the two thick walls are remnants of beaten earth over a fill of soil and limestone chips. A metre of deposits separates this surface from the bottom of the quarry.','quarry-floor'],
 ['Quarry',743.7,0,'Published range','The lowest rock','The lowest points recorded under the chapel are at 743.70–743.73 m. A ledge at the eastern end, on the right in the north view, rises to 744.95 m.','quarry-floor']
]
const walls=[
 // Label coordinates are in the model, not in the image. The marker
 // stays the same size as the diagram is enlarged.
 ['1',6.938,5.489,0,'South · Before the basilica','The ship wall','Follow the long, sloping wall to the east. At the corner, a small inset case protects the drawing. The exposed face runs for 7.60 m. Its full thickness is unknown.','ship-stone'],
 ['2',5.767,3.268,1,'Centre · Before the basilica','A tapering wall','Two trenches expose opposite faces of this foundation. The base measures 2.41 m across and the upper wall 1.60 m. Its six surviving courses stop short of wall 4.','wall-two'],
 ['3',1.496,3.653,1,'West · Before the basilica','A partly exposed wall','The excavators saw four uneven courses on the eastern side. The opposite face lies beyond what they could trace with confidence. The width drawn here is provisional.','quarry-floor'],
 ['4',3.521,.029,0,'North · Fourth century','A wall of reused stones','Wall 4 belongs to the foundations of Constantine’s basilica. Look for it along the top of the plan. Its builders laid some columns on their sides. One of the exposed ends still bears a mason’s marks.','masons-marks'],
 ['5',.047,4.629,0,'West · Medieval','A later addition','On this side of the room, three rough courses of fieldstone butt against earlier masonry at both ends. The report leaves open how this wall relates to St Helena next door.','cellar-stair'],
 ['6',8.891,3.257,1,'East · Fourth century','An eastern ledge','From the east trench you can look up at the large stones in the foundations of the basilica. A ledge of bedrock at 744.95 m carries the lowest course.','wall-two']
]
const ship=[
 ['Whole stone',1,.5,.5,'82.5 × 46.5 cm · Wall 1','A ship on polished stone','Follow the hull from the bow on the left to the high stern on the right. The drawing measures about 66 × 31 cm. Fine natural veins in the stone can look like parts of the design.','ship-stone'],
 ['Bow',3.1,.207,.366,'Drawing · Left end','The projecting bow','Three short lines meet a dark slanting stroke. Compare their weight with the fine lines of the upper hull. Early records and the drawing as it survives today differ in several details.','ship-stone'],
 ['Stern',3.24,.836,.37,'Drawing · Right end','A curve above the hull','At the top of the curved stern, a loop turns back towards the ship. Gibson and Taylor compare it with an ornament in the shape of a goose’s head on Roman ships.','ship-stone'],
 ['Oars',3.84,.822,.642,'Drawing · Right end','Two steering oars','Look under the stern for two diagonal shafts. Their outlines have changed since the drawing was first photographed in 1971. The earliest records show blades with a more rectangular outline.','ship-stone'],
 ['Letters',2.09,.419,.752,'36.5 cm · Published length','D–MIN––VIMUS','Each dash marks a doubtful letter in Gibson and Taylor’s reading. One proposed Latin phrase is “Domine, ivimus”, or “Lord, we went”. The drawing alone cannot tell us who left it, or why.','ship-inscription']
]
const drum=[
 ['Whole face',1,.5,.5,'Wall 4 · Reconstructed detail','A column on its side','The mason cut a Greek letter and three upright strokes on the end of a drum. Move the light to see the shadows change inside the cuts. A lighter scratch lies just below.','masons-marks'],
 ['Epsilon',3.38,.446,.425,'7 cm high · Published','A curved epsilon','Look for the short horizontal stroke inside the open curve. The report identifies the Greek letter epsilon. The grooves were cut 4–5 mm deep.','masons-marks'],
 ['Strokes',3.98,.62,.441,'6 cm high · Published','Three upright strokes','The letter and the number may have helped masons assemble the column. One interpretation places this drum third from the bottom in the fifth column of a row.','masons-marks'],
 ['Cross',2.994,.721,.66,'Depth unknown','A much fainter cross','This cross is scratched into the surface just below and to the right. It may be another builder’s mark. The shallow depth and the shape of the tool marks here are estimates.','masons-marks']
]
const catalog=[floors,walls,ship,drum]
const source=()=>link('Gibson and Taylor, 1994 '+icon('leave'),references.gibson[3])
const methods=[
 'Look along an east–west cut through the 3D model. Hatching fills the cut faces. The heights use the datum in the excavation report, with 753.52 m as our reference for the main church. The movable line indicates a level, not a new survey. See figures 6, 8 and 9.',
 'The upper plan cuts the model 1.59 m above the paving. The lower plan removes the floor slab. North is at the top. The numbered walls follow figure 6. We estimated where this plan meets the St Helena plan in figure 3. The two scales differ by several tenths of a metre near the edges.',
 'We corrected perspective and lighting in a 2018 photograph and extended a small missing margin on the left. We used the published ship size to set the scale. As a check, the letters span about 35.1 cm in the corrected image, against 36.5 cm in the report. No letters were filled in. See chapter 2.',
 'Seven light directions reveal the same 3D surface. The drawing in figure 15 and the recorded letter sizes guided the carving. We approximated the tool profiles, stone texture, small pits and position along wall 4. No scan of this stone was available.'
]
export function digState(name,stop,back){
 const tab=name==='ship'||stop?.startsWith('ship-')?2:name==='drum'||stop==='masons-marks'?3:name==='quarry-plan'||stop==='wall-two'?1:0
 return {tab,back,selected:[stop==='quarry-floor'?5:3,1,stop==='ship-inscription'?4:0,0],
  level:stop==='quarry-floor'?744.7:datum,south:stop==='quarry-floor',mix:100,light:0,view:[]}
}
const keys=(list,attr,index,group,cl='study-tool')=>
 `<div role="group" class="${cl}" aria-label="${group}">${list.map((label,i)=>`<button data-${attr}="${i}" aria-pressed="${index===i}">${label}</button>`).join('')}</div>`
export const excavationPage=state=>`<div class="modal-scroll dig-body">
 ${keys(names,'dig',state.tab,'Explore St Vartan','study-tool dig-tabs')}
 <div class="dig-layout"></div>
</div>`
const photo=photos['ship-stone']
const photoLink=()=>`<p class="facade-byline">${link('Ranbar, 2018 '+icon('leave'),photo.href)} · ${link('CC BY-SA 4.0',photo.terms)} · Cropped and corrected</p>`
const coords=(x,z)=>[(x+.781)/10.345,(z+.639)/7.756]
const sign=x=>x<0?'−':'+'
const range=(label,min,max,value,step=1)=>`<input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${value}">`
const linkAction=(data,title,symbol)=>`<button data-${data}>${icon(symbol)}${title}${icon('next')}</button>`

function figure(tab,state){
 const [w,h]=geom[tab]
 const labels=alts[tab]
 const section=tab===0,plan=tab===1
 let layers=section||plan?2:tab===2?1:7
 const kind=['section','plan','photograph','drum'][tab]
 const presets=catalog[tab].map(p=>plan?'Wall '+p[0]:p[0])
 const rail=section?`<div class="dig-level"><output></output><span></span></div>${range('Height on the survey datum in metres',743.7,755.4,state.level,.01)}`:
    plan?`<div class="dig-depth"><button data-blend="0">Chapel</button>${range('Floor removed in percent',0,100,state.mix)}<button data-blend="100">Below</button></div>`:
    tab===3?`<div class="dig-depth"><button data-light="0">Left</button>${range('Light direction',0,6,state.light)}<button data-light="6">Right</button></div>`:photoLink()
 const wallPins=plan?walls.map((p,i)=>`<button class="dig-pin" aria-label="Wall ${i+1}, ${p[5]}" data-wall="${i}">${i+1}</button>`).join(''):''
 return `<div class="dig-plane">
  <div class="dig-frame" tabindex="0" role="group" aria-label="Zoomable ${kind}" style="--shape:${w/h}">
   <div class="dig-mount">${Array.from({length:layers},(_,i)=>`<img alt="${labels[i]||''}" draggable="false">`).join('')}</div>
   ${wallPins}
   ${section?'<div class="dig-hair"><span></span></div>':''}
   <div class="dig-tape" aria-hidden="true"><i></i><span></span></div>
   ${plan?'<span class="dig-north" aria-label="North">↑ N</span>':''}
   ${controls(kind)}
   <div class="dig-wait" role="status"><span>Preparing ${kind}…</span><button hidden data-retry>Try again</button></div>
  </div>
  <div class="dig-rail">${rail}</div>
  ${section?keys(['Look north','Look south'],'face',+state.south,'Direction of view','study-tool dig-face'):''}
 </div>
 <div class="facade-side study-side">
   ${keys(presets,'focus',state.selected[tab],['Choose a height','Find a wall','Explore the drawing','Inspect the carving'][tab],'dig-presets')}
   <div class="dig-notes" aria-live="polite" aria-atomic="true"></div>
   <div class="study-links"></div>
   <details id="study-method"><summary>Sources and scale</summary><p>${methods[tab]}</p>
    <p>${source()}${tab<2?' · '+link('Chapel photographs '+icon('leave'),references.vartan[3]):''}</p>
   </details>
 </div>`
}
const fileFor=(tab,i)=>tab===2?'data/shipFace.webp':plate+(tab===0?(i?'south':'north'):tab===1?(i?'below':'chapel'):'mark'+i)+'.webp'
const reselect=(el,data,index)=>{
 for(const b of el.querySelectorAll('[data-'+data+']'))b.setAttribute('aria-pressed',String(+b.dataset[data]===index))
}
const within=(x,y,w,h,margin=4)=>x>=margin&&y>=margin&&x<=w-margin&&y<=h-margin
function metric(el,width){
 // Choose a length at most 67 screen pixels long. All diagrams are to scale.
 const v=67/width,k=10**Math.floor(Math.log10(v))
 const distance=(v>=5*k?5:v>=2*k?2:1)*k
 el.firstChild.style.width=distance*width+'px'
 el.lastChild.textContent=distance>=1?distance+' m':distance>=.01?Math.round(distance*100)+' cm':Math.round(distance*1000)+' mm'
}
function attach(layout,state){
 const {tab,selected}=state,section=tab===0,plan=tab===1,shipPhoto=tab===2
 layout.dataset.diagram=tab
 layout.innerHTML=figure(tab,state)
 const find=s=>layout.querySelector(s)
 const frame=find('.dig-frame'),mount=find('.dig-mount'),tape=find('.dig-tape'),line=find('.dig-hair')
 const rail=find('.dig-rail'),input=rail.querySelector('input')
 const notes=find('.dig-notes'),links=find('.study-links')
 const pins=Array.from(frame.querySelectorAll('[data-wall]'))
 const images=Array.from(mount.querySelectorAll('img')),wait=find('.dig-wait')
 let alive=true,main=0,drawn=null
 const pending=new Map()
 function fetchLayer(i){
   if(!pending.has(i)){
     const decode=async()=>{
       const path=fileFor(tab,i)
       if(window.book)await window.book.wait(path)
       if(!alive)return
       images[i].src=resource(path)
       await images[i].decode()
     }
     pending.set(i,decode().catch(err=>{pending.delete(i);throw err}))
   }
   return pending.get(i)
 }
 async function load(){
   const id=++main
   const primary=section?+state.south:plan?+(state.mix>=50):shipPhoto?0:state.light
   const needs=plan&&state.mix>0&&state.mix<100?[0,1]:[primary]
   const ready=i=>!!images[i].naturalWidth
   if(!needs.every(ready)){
     wait.hidden=false
     wait.firstChild.textContent='Loading '+['section','plan','photograph','carving'][tab]+'…'
     wait.lastChild.hidden=true
   }
   try{
     await Promise.all(needs.map(fetchLayer))
     if(!alive||main!==id)return
     for(let [i,im] of images.entries()){
       const show=needs.includes(i)
       im.style.opacity=!show?0:plan&&i===1?state.mix/100:1
       im.setAttribute('aria-hidden',String(primary!==i))
       if(primary===i&&tab===3)im.alt=alts[3][0]+' '+input.getAttribute('aria-valuetext')
     }
     wait.hidden=true
     if(plan||tab===3){
       // Warm the remaining plates in this study, prioritising user input.
       for(let j=0;j<images.length&&alive&&main===id;j++){
         if(!needs.includes(j))try{await fetchLayer(j)}catch{}
       }
     }
   }catch{
     if(!alive||main!==id)return
     wait.hidden=false
     wait.firstChild.textContent='This view could not be loaded.'
     wait.lastChild.hidden=false
   }
 }
 function paint(v){
   drawn=v
   const {W,H,w,position,scale,inverse}=v
   metric(tape,w*scale/geom[tab][0])
   const [u,t]=inverse(W/2,H/2)
   state.view[tab]=[u,t,scale]
   if(section){
     let [x,y]=position(0,hLine(state.level))
     line.style.left=Math.max(0,x)+'px'
     line.style.right=Math.max(0,W-x-scale*w)+'px'
     line.style.top=y+'px'
     line.hidden=y<0||y>H
   }
   if(plan)for(const [i,node] of pins.entries()){
     const [,a,b]=walls[i]
     let [x,y]=position(...coords(a,b))
     node.style.left=x+'px';node.style.top=y+'px'
     node.hidden=!within(x,y,W,H,10)
   }
 }
 const initial=state.view[tab]
 const paperView=paper(frame,mount,{limit:section||plan?7:6,paint,
   point:([u,t])=>{
    if(section&&u>=0&&u<=1&&t>=0&&t<=1){input.value=calcH(t);change()}
   }})
 const {api}=paperView
 if(initial)api.center(...initial)
 else if(tab>=2&&selected[tab])focusPoint(selected[tab])
 function focusPoint(i){
   const [,z,x,y]=catalog[tab][i]
   api.center(x,y,z)
 }
 function read(){
   const i=selected[tab],item=catalog[tab][i]
   let [over,title,description,place]=item.slice(-4)
   if(section){
     const d=state.level-item[1]
     over=(Math.abs(d)<.005?'':(d>0?'Above':'Below')+' · ')+num(item[1])+' m · '+over
     if(state.south!==!!item[2]){
       title='Looking '+(state.south?'south':'north')
       description=state.south?'Wall 1 runs diagonally along this side. The metal case is at the eastern end, now on your left. Look for the change from even masonry to a rougher surface above it.':'The iron stair guard stands on the left and the altar on the right. The round ends of columns interrupt the rectangular blocks in wall 4. Look up the wall to see where it grows thinner.'
       place=state.south?'ship-stone':'saint-vartan'
     }
   }
   if(plan)over='Wall '+(i+1)+' · '+over
   notes.innerHTML=`<div class="subtext">${over}</div><h3>${title}</h3><p>${description}</p>`
   const extra=shipPhoto?linkAction('image="ship-stone"','Original photo','photo'):
     section||plan?linkAction('slice="'+((section?state.level<datum:state.mix>=50)?'quarry':'vartan')+'"',document.body.classList.contains('static')?'Floor plan':'3D cutaway','layers'):
     linkAction('tour="excavations"','Guided tour','script')
   links.innerHTML=linkAction('place="'+place+'"','Visit in 3D','walk')+extra
   reselect(layout,'focus',i)
   if(plan)reselect(layout,'wall',i)
 }
 function indicator(){
   let aria
   if(section){
     const dh=state.level-datum,h=num(state.level)+' m'
     let rel=Math.abs(dh)<.005?'At chapel floor':sign(dh)+num(Math.abs(dh))+' m from floor'
     rail.querySelector('output').textContent=h
     rail.querySelector('span').textContent=rel
     aria=h+', '+rel
     reselect(layout,'face',+state.south)
   }else if(plan){
     aria=state.mix===0?'Chapel floor':state.mix===100?'Under the floor':state.mix+'% of lower plan'
     for(const b of rail.querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.blend===state.mix)
   }else if(!shipPhoto){
     aria='Light from '+['left','upper left','above left','above','above right','upper right','right'][state.light]
   }
   if(input)input.setAttribute('aria-valuetext',aria)
   if(aria)rail.title=aria
 }


 function centerLine(force=false){
   const t=hLine(state.level)
   const [,y]=drawn.position(0,t)
   if(force||y<0||y>drawn.H)api.center(state.view[0][0],t)
   else api.show()
 }
 function change(){
   if(section){
     state.level=+input.value
     let best=0
     for(let j=1;j<floors.length;j++)if(Math.abs(state.level-floors[j][1])<Math.abs(state.level-floors[best][1]))best=j
     if(best!==selected[0]||state.oldMatch!==(Math.abs(state.level-floors[best][1])<.005)||state.oldDir!==Math.sign(state.level-floors[best][1])){
       selected[0]=best;read()
     }
     state.oldMatch=Math.abs(state.level-floors[best][1])<.005
     state.oldDir=Math.sign(state.level-floors[best][1])
     centerLine()
   }else{
     if(plan){
       const prev=state.mix
       state.mix=+input.value
       if((prev>=50)!==(state.mix>=50))read()
     }else state.light=+input.value
     indicator()
     load()
     return
   }
   indicator()
 }
 function choose(i,button){
   selected[tab]=i
   const d=catalog[tab][i]
   if(section){
     state.south=!!d[2];input.value=state.level=d[1]
     state.oldDir=0
     state.oldMatch=true
     if(api.scale>1)api.zoom(0)
     centerLine()
     load()
   }else if(plan){
     input.value=state.mix=d[3]*100
     const point=coords(d[1],d[2])
     if(!within(...api.position(...point),drawn.W,drawn.H,18))api.center(...point)
     load()
   }else focusPoint(i)
   indicator()
   read()
   if(button&&matchMedia('(max-width:798px) and (min-height:511px), (max-width:660px)').matches)
     layout.parentNode.scrollTop=0
 }
 if(input)input.oninput=change
 layout.onclick=e=>{
   const button=e.target.closest('button')
   if(!button)return
   const {focus,face,wall,blend,light,retry}=button.dataset
   if(focus!=null||wall!=null)choose(+(focus??wall),focus!=null)
   if(face!=null){
     if(state.south!==!!+face&&api.scale>1){
       let [u,t]=state.view[0]
       api.center(1-u,t)
     }
     state.south=!!+face
     indicator();read();load()
   }
   if(blend!=null||light!=null){
     input.value=blend??light;change()
   }
   if(retry!=null)load()
 }
 indicator()
 read()
 load()
 return ()=>{alive=false;paperView.release();layout.onclick=null}
}
export function prepareExcavation(modal,state){
 const layout=modal.querySelector('.dig-layout')
 const tabs=modal.querySelector('.dig-tabs')
 let release=attach(layout,state)
 tabs.onclick=e=>{
   const b=e.target.closest('button')
   if(!b||state.tab===+b.dataset.dig)return
   state.tab=+b.dataset.dig
   reselect(tabs,'dig',state.tab)
   release()
   release=attach(layout,state)
   layout.parentNode.scrollTop=0
 }
 return ()=>{tabs.onclick=null;release()}
}
