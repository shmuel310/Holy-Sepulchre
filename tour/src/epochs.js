// Rendered with bake/plates from the camera solutions in bake/archive.plates.
// The coordinates describe a point in the cropped archive image. The image
// pair is always transformed together, with the split fixed in screen space.
import {resource} from './engine.js'
import {photos,link} from './library.js'
import {icon} from './icons.js'
import {pairTools} from './facade.js'

import {chapelRecords,chapelMethod,chapelTools,chapelPoints,setupChapel} from './chapelStudy.js'
import {roofRecords,roofMethod,roofTools,setupRoof} from './roofStudy.js'

const historic=[
 {key:'lintels',title:'Carving above the doors',where:'The portals',visit:'portals',also:['west-leaf'],size:[1114,792],
  text:'In this salt print, two bands of carved stone span the openings. Look higher for the rows of rounded ribs that turn up to a point.',
  note:'Auguste Salzmann, Metropolitan Museum of Art, 2005.100.373.83. The doorposts, springing lines and tips of the arches locate the camera. The masonry beside the doors has changed.',
  features:[
   ['Lintels',2.57,.63,.411,'Foliage curls across the eastern lintel. The model shows the plain stone now in its place, with iron cramps along its lower edge.'],
   ['Doors',2.04,.387,.705,'The timber leaves are shut in the print. In the model they stand open. The eastern door, on the right, is already walled up in 1854.'],
   ['Ribs',2.97,.542,.246,'Follow the ribs down to the middle cluster of columns. The two arcs share a narrow strip of stone above the central shaft.']
  ]},
 {key:'window',title:'A reader at the window',where:'The ladder',visit:'ladder',size:[1072,800],
  text:'A man holding an open book sits in the window on the right. A ladder rests on the ledge below him. The negative dates from 1864 and the albumen print from 1865.',
  note:'Sgt. James M. McDonald, J. Paul Getty Museum. The shaft centres, window arches and sills guide the fit. Part of a building now in the line of sight is cut away in this rendering.',
  features:[
   ['Ladder',2.87,.547,.845,'Count the rungs from the sill down towards the small vessels. This photograph records the position of a ladder. It cannot establish whether the same wood survives.'],
   ['Reader',3.7,.591,.665,'A pale page catches the sun in the dark opening. Compare the space around the seated reader with the height of the shutters in the model.'],
   ['Arches',2.35,.464,.248,'The rolling outer strip carries small leaf forms. At the centre they divide and follow the two arches in opposite directions.']
  ]},
 {key:'tower',title:'Open to the sky',where:'The bell tower',visit:'bell',also:['bell-loft','west-bells','tower-flag','suspended-bells'],size:[3000,2648],
  text:'Look above the two high arches. In this photograph the walls of the bell tower end abruptly against the sky. Slide across to see how far the present roof projects beyond them.',
  note:'Dina Haber shared this photograph through PikiWiki Israel, where it is dated 1865. The photographer is unknown. We used the piers, openings and adjacent windows for the alignment. A foreground roof is cut away for this comparison.',
  features:[
   ['Belfry',2.45,.45,.219,'On the right, daylight reaches through an arch almost to its sill. The iron bands running around the tower and the low hipped roof in the model are later additions.'],
   ['Quatrefoil',3.36,.516,.545,'Four rounded lobes form a small window set high in a larger arch. In the print, a dark patch of stonework reaches almost to the tip of the arch.'],
   ['Terrace',2.65,.782,.391,'Figures on the terrace give a sense of the height of the upper windows below them. Compare the curved roof behind them with the much steeper dome in the modern view.']
  ]},
 {key:'parvis',title:'Across the south courtyard',where:'The parvis',visit:'courtyard',also:['roofscape'],size:[1018,1372],
  text:'This colour print looks across the parvis, the open court before the church. Place the divider through the middle of the doors, then follow it up towards the dome.',
  note:'Photochrom collection, Library of Congress, 2002725003. The paired openings and the belfry set the perspective. We cut away foreground roofs in the model. The camera height and the shape of the distant dome are less certain. Photochrom colours come from the printing process.',
  features:[
   ['Bells',3.1,.112,.222,'Look through the paired openings. Two bells hang high above the courtyard. The low tiled roof in the reconstruction gives the tower a different skyline.'],
   ['Dome',2.74,.572,.204,'The dome above the entrance belongs to the Catholicon, the Greek Orthodox choir. Look for windows in the drum below its curved roof.'],
   ['Court',2.34,.603,.821,'Compare the material stacked in the court with the large paving stones in the walk. Notice the change in level at the foot of the right-hand steps.']
  ]},
 {key:'chamber',title:'Before the marble screen',where:'St Helena',visit:'saint-helena',also:['eastern-stair','incised-crosses','khachkar'],size:[1320,988],
  text:'From the stairs, look straight through the four supports towards the altar. A dark wooden rail once marked the step into the sanctuary.',
  note:'Matson Collection, Library of Congress, matpc.06581. We matched the shafts and the corners of their capitals. Early photographs show that furnishings and the openings above them have changed.',
  features:[
   ['Rail',2.6,.482,.76,'The wide gap in the rail leads to the altar. Compare it with the narrower iron gate and the pierced stone circles in the reconstructed screen.'],
   ['Balcony',3.04,.128,.224,'A dark run of uprights crosses the upper left corner of the print. The reconstructed chapel has an open arch here.'],
   ['Vault',2.15,.505,.234,'Follow the edge of the cloth hanging below the arch. The painted figures in the model occupy the curve above it.']
  ]},
 {key:'cupola',title:'The chapel’s roof',where:'The cupola',visit:'deir-es-sultan',also:['helena-dome','cloister'],size:[966,920],
  text:'In the court at Deir es-Sultan, the top of the dome at St Helena rises only a little above the figures. Its windows light a room deep beneath their feet.',
  note:'Matson Collection, Library of Congress, matpc.02489, left stereo view. The openings in the drum and the minaret give the direction. We cut away the foreground around this high camera. The surrounding rooms have less photographic coverage than the cupola.',
  features:[
   ['Window',3.28,.527,.712,'The window head curves back into the masonry. Look for the small projecting strips between the openings and the deep shadow under the sill.'],
   ['Minaret',3.52,.395,.113,'The narrow tower beyond the wall belongs to the Mosque of Omar, south of the church. The upper gallery helps identify the viewing direction.'],
   ['Coping',2.96,.494,.604,'Watch the band of rough stones circle the dome above the windows. The reconstructed stones follow an irregular rhythm. Individual joints are approximate.']
  ]},
 {key:'terrace',title:'The other side of the dome',where:'The terrace',visit:'roof-light',also:['north-gate','cistern','monastery-bells'],size:[1026,952],
  text:'Look south across the paving. Find the small dome again, then look past it to the pointed tower of the Lutheran Church of the Redeemer.',
  note:'Matson Collection, Library of Congress, matpc.04353, left stereo view. The windows and the distant tower helped us recover the angle. The tree, surrounding roofs and paving in the model are interpretations.',
  features:[
   ['Drum',2.57,.287,.644,'The low cylinder under the dome is called a drum. Its three visible openings sit between strips of masonry that project like narrow piers.'],
   ['Tower',2.78,.673,.247,'Two arched openings and a row of smaller windows mark the upper storey. In the model the branches of a tree reach almost to the belfry.'],
   ['Court',2.37,.639,.769,'Look down from the figures to the paving joints. Many impressions of distance in the photograph come from these converging lines.']
  ]},
 {key:'sanctuary',title:'An oblique view inside',where:'The sanctuary',visit:'north-altar',size:[1340,940],
  text:'Look across St Helena towards the opening beyond the right-hand column. The diagonal view separates the two eastern columns from the walls behind them.',
  note:'Matson Collection, Library of Congress, matpc.14838. The fit uses the eastern supports and the openings behind them. The photograph is dark at the right edge. Content at the edge of the reconstruction is particularly uncertain.',
  features:[
   ['Gate',2.31,.312,.724,'The ironwork crosses in a pattern of diamonds. Compare it with the curved leaves on the gate in the model.'],
   ['Capital',3.15,.658,.289,'Small leaves emerge from a tight band above the shaft. Numerous ridges survive in the oblique light. A repeating design approximates them here.'],
   ['Steps',2.64,.665,.632,'Follow the stone parapet towards the dark arch. The flight on its far side descends to the Chapel of the Finding of the Cross.']
  ]},
 {key:'columns',title:'Four columns, four profiles',where:'From the stairs',visit:'floor-mosaic',also:['grotto-stair','finding-of-the-cross','three-nails'],size:[1300,936],
  text:'Notice the difference between the two front columns. Look from one base to the other, then up to the carved leaves and the ring of light at the crown.',
  note:'Matson Collection, Library of Congress, matpc.14839. The centres of the shafts and the corners above them guide the fit. We left the widths of the two front bases out of this fit so we could compare them separately.',
  features:[
   ['Bases',2.75,.726,.869,'The base on the right is low and broad. A taller square block sits beneath the shaft on the left. We checked both profiles against newer photographs and two scans.'],
   ['Leaves',3.08,.702,.405,'The right-hand bell widens in two stages. In the model, folded leaves cast small shadows below the square stone that carries the arch.'],
   ['Mosaic',2.42,.389,.908,'Where the photograph shows pale flags, the reconstructed floor has a mosaic by Hava Yoffe. Its images help tell the story of Christian Armenia.']
  ]},
]
// All collections share camera selection, split, zoom and history.
function createStudy(records,roof=false,chapel=false){
 const resolve=name=>{
   const key=records.findIndex(v=>v.key===name)
   return key>=0?key:Math.max(0,records.findIndex(v=>v.visit===name||v.also?.includes(name)))
 }
 const hasEpoch=place=>records.some(v=>v.visit===place||v.also?.includes(place))
 const keyOf=record=>roof||chapel?record.asset:'era-'+record.key
 const focusList=v=>[['Full view',1,.5,.5,v.text],...v.features].map(([name,z,u,w,text])=>{
  // CSS transform-origin corresponds to the point left fixed by the scale.
  const center=c=>z===1?.5:Math.max(0,Math.min(1,(z*c-.5)/(z-1)))
  return [name,z,center(u),center(w),text]
 })
 const info=(v,i)=>{
  const p=photos[keyOf(v)]
  return `<div class="subtext">${p.date} · View ${i+1} of ${records.length}</div>
    <h3>${v.title}</h3><p class="era-caption">${v.text}</p>
    <p class="facade-byline">${link(p.author+' '+icon('leave'),p.href)} · ${link(p.license,p.terms)}</p>`
 }
 function epochPage(name){
  const i=resolve(name),v=records[i]
  return `<div class="modal-scroll facade-body arcade-body epoch-body${roof?' skyline-body':chapel?' chapel-body':''}">
   <div class="facade-layout">
    <div class="paired-pane" style="--proportion:${v.size[0]/v.size[1]}">
     <div class="arcade-cameras">
      <button data-step="-1" aria-label="Previous ${roof?'roof':chapel?'chapel':'historic'} view">${icon('prev')}</button>
      <label><select aria-label="${roof?'Roof':chapel?'Chapel':'Historic'} view">${records.map((o,j)=>`<option value="${j}"${j===i?' selected':''}>${photos[keyOf(o)].date} · ${o.where}</option>`).join('')}</select>${icon('down')}</label>
      <button data-step="1" aria-label="Next ${roof?'roof':chapel?'chapel':'historic'} view">${icon('next')}</button>
     </div>
     <figure class="study-window paired">
      <div class="study-clip">
       <div class="render-pair"><img draggable="false"><div class="paired-over">${roof?'<div class="sky-plate"><img draggable="false"></div>':'<img draggable="false">'}</div>
        ${roof?'<svg class="sky-traces" preserveAspectRatio="none" aria-hidden="true"></svg>':''}</div>
       <div class="study-badges" aria-hidden="true"><span>Model</span><span></span></div>
      </div>
      <div class="seam">${icon('split')}</div>
      <input type="range" id="facade-divider" min="0" max="100" value="50" step="1" aria-label="Fraction of the 3D rendering visible">
      ${chapel?chapelPoints:''}
      <div class="era-status" role="status"><span>Loading both views…</span><button type="button" hidden>Try again</button></div>
     </figure>
     <div class="study-foci" role="group" aria-label="Focus on a feature">${focusList(v).map(([title],j)=>`<button data-detail="${j}">${title}</button>`).join('')}</div>
     ${roof?roofTools:chapel?chapelTools:''}
     <div class="era-strip" style="--prints:${records.length}" role="group" aria-label="${roof?'Browse roof viewpoints':chapel?'Browse chapels':'Browse historic views in time order'}">${records.map((q,j)=>`<button data-era="${j}" aria-label="${photos[keyOf(q)].date} · ${q.where}" title="${photos[keyOf(q)].date} · ${q.where}"><img alt="" src="${resource('data/thumb/'+keyOf(q)+'.webp')}"></button>`).join('')}</div>
    </div>
    <div class="facade-side study-side">
     <div class="era-note" aria-live="polite">${info(v,i)}</div>
     <div class="study-tool" role="group" aria-label="Divider position">${['Model','Compare','Photo'].map((label,j)=>`<button data-amount="${100-j*50}">${label}</button>`).join('')}</div>
     <p>Drag the divider or focus it and press the arrow keys. Select a detail to look closer.</p>
     <div class="study-links">
      <button data-place="${v.visit}">${icon('walk')}Visit in 3D${icon('next')}</button>
      <button data-image="${keyOf(v)}">${icon('photo')}Open photo${icon('next')}</button>
      ${chapel?`<button data-go="chapel-points">${icon('cloud')}Explore points${icon('next')}</button>`:''}
     </div>
     <details id="study-method">
      <summary>How we matched the view</summary>
      <p class="era-source"></p>
      ${roof?roofMethod:chapel?chapelMethod:`<p>We placed a virtual camera by matching features in each image to the model. We estimated the lens, direction and position together. The archive images are cropped. The lighting and furnishings in the rendering are those of the virtual visit.</p>
      <p>Features may shift as you move the divider. A single photograph cannot fix depth or verify the scale of the building.</p>`}
      <button class="inline-action" data-go="sources">Measurements and sources ${icon('arrow')}</button>
     </details>
    </div>
   </div>
  </div>`
 }
 function prepareEpoch(modal,state){
  const $=s=>modal.querySelector(s),all=s=>Array.from(modal.querySelectorAll(s))
  const pane=$('.epoch-body .paired-pane'),select=$('.epoch-body select'),status=$('.era-status')
  const updateRoof=roof?setupRoof(modal,state):null
  const updateChapel=chapel?setupChapel(modal,state):null
  const photosInView=all('.render-pair img')
  let index=resolve(state.name),generation=0
  const tools=pairTools(modal,focusList(records[index]),description=>{
    $('.era-caption').textContent=description
    updateChapel?.()
  })
  // A comparison is useful only when both members have loaded. Hide the
  // previous pair immediately and ignore completion of any superseded request.
  async function load(){
    const k=++generation,v=records[index],key=keyOf(v)
    const files=[roof?'data/plans/ridge-'+v.key+'.webp':'data/plans/'+key+'-model.webp','data/photos/'+key+'.webp']
    status.hidden=false;status.querySelector('button').hidden=true
    status.querySelector('span').textContent='Loading both views…'
    pane.dataset.ready=''
    tools.split.disabled=true
    try{
      if(window.book)await Promise.all(files.map(path=>window.book.wait(path)))
      if(generation!==k)return
      await Promise.all(files.map(async(path,n)=>{
        const img=photosInView[n]
        img.alt=n?photos[key].title:'3D reconstruction · '+v.title
        img.src=resource(path)
        await img.decode()
      }))
      if(generation!==k)return
      status.hidden=true
      pane.dataset.ready=v.key
      tools.split.disabled=false
    }catch{
      if(generation!==k)return
      status.querySelector('span').textContent='One of these views could not load.'
      status.querySelector('button').hidden=false
    }
  }
  function choose(i,initial=false){
    index=(i+records.length)%records.length
    const v=records[index],key=keyOf(v)
    select.value=String(index)
    pane.dataset.key=v.key
    pane.style.setProperty('--proportion',v.size[0]/v.size[1])
    tools.press(all('[data-era]'),'era',index)
    $('.study-badges span+span').textContent=photos[key].date
    $('.era-note').innerHTML=info(v,index)
    $('.era-source').textContent=v.note
    updateRoof?.(v)
    updateChapel?.(v)
    if(chapel)$('[data-go="chapel-points"]').hidden=state.back==='resume-room'||v.key.startsWith('forty-')
    $('.epoch-body [data-image]').dataset.image=key
    $('.epoch-body [data-place]').dataset.place=v.visit
    const spots=focusList(v)
    all('.study-foci button').forEach((b,n)=>b.textContent=spots[n][0])
    tools.refocus(spots)
    tools.choose(initial?state.focus||0:0)
    if(initial)tools.change(state.split??50)
    load()
  }
  select.onchange=()=>choose(+select.value)
  for(const b of all('[data-era]'))b.onclick=()=>choose(+b.dataset.era)
  for(const b of all('.arcade-cameras button'))b.onclick=()=>choose(index+Number(b.dataset.step))
  $('.era-status button').onclick=load
  choose(index,true)
  if(state.scroll)$('.epoch-body').scrollTop=state.scroll
  $('#study-method').open=!!state.method
  return ()=>{
    generation++
    Object.assign(state,{name:records[index].key,focus:tools.index,split:+tools.split.value,method:$('#study-method').open,scroll:$('.epoch-body').scrollTop})
  }
 }
 return {hasEpoch,epochPage,prepareEpoch}
}
export const {hasEpoch,epochPage,prepareEpoch}=createStudy(historic)
export const roofs=createStudy(roofRecords,true)
export const chapels=createStudy(chapelRecords,false,true)
