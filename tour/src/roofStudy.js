import measurements from './skyline.json'

const views=[
 {key:'ribs',where:'Above the bell tower',visit:'lead-roofs',also:['roofscape','vent-ring'],
  title:'Where the lead ends',
  text:'Find the little hood and ladder below the great dome. The metal skin behind them rises almost vertically, then bends inward to meet a low ring of windows. The smaller dome ends in a gilded cap.',
  note:'The arc samples in this photograph were set aside during the joint fit. We used them to review the result. The scaffold hides the right side of the larger dome.',
  features:[
   ['Lantern',3.6,.445,.208,'Daylight reaches the Tomb through the centre of this ring. Look between the flared rim and the lead for a narrow band of dark openings.'],
   ['Ladder',3.65,.423,.644,'The ladder rises to a hood set among the lead sheets. The hook of its rail and the top of the opening help locate this camera.'],
   ['East cross',3.5,.797,.208,'Compare the slender shaft with the much wider arms of the cross over the Catholicon. The tip of the cross is close to the height of the cross over the Tomb.']
  ]},
 {key:'west',where:'The southwest eaves',visit:'hatch',also:['lead-seams','west-bells'],
  title:'Two ways to join a roof',
  text:'The west light picks out the long rolls dividing the lead into strips. Follow a horizontal joint around the larger dome, then try the same thing on the smaller roof beyond.',
  note:'The western eaves, the tower and details at the top of both roofs help align this image. The octagonal tower of a neighbouring building in the foreground is outside the study.',
  features:[
   ['Lead rolls',3.1,.317,.418,'Narrow at the top, broad at the foot. The parallel folds at the eaves converge rapidly in the last few metres below the lantern.'],
   ['Steps',3.7,.56,.606,'A narrow stair climbs between the wall and the bell tower. Trace it from the corner of the eaves down towards the little roof below.'],
   ['Far dome',4,.683,.335,'On the Catholicon dome the short cross joints are staggered. A row of light and shade can look like a single crease from farther away.']
  ]},
 {key:'air',where:'Aerial view from the south',visit:'roof-plan-view',
  title:'A circle inside a square',
  text:'Use the red roof of the bell tower to find the front of the church. The round roof to the left covers the Tomb. To its right the drum of the Catholicon rises out of a much squarer mass of masonry.',
  note:'A steep view helps separate the distance between the centres from the heights of the domes. The two circles appear elliptical in this projection.',
  features:[
   ['Drum',2.6,.35,.544,'Look for shallow, flat-faced projections around the Rotunda. They break the curve of the wall just below the eaves. Compare their positions with the lead rolls.'],
   ['Channel',3.3,.585,.48,'Sunlight reaches the roofs at either side of this deep slot. Inside the church the great arch between the Rotunda and the Catholicon lies below it.'],
   ['Crossing',2.9,.707,.344,'The eastern drum is pierced by tall windows. Beneath the square roof four great arches carry the crossing above the centre of the choir.']
  ]},
 {key:'crosses',where:'The northeast skyline',visit:'east-crown',also:['wheel-cross'],
  title:'The domes change places',
  text:'Seen from the northeast, the smaller dome is on the left. Follow the blue-grey ribs up to the gilded cap. The much broader lantern on the right belongs to the Rotunda.',
  note:'Here the line of sight runs almost along the two roofs. The near buildings and the separate crosses between the domes and the camera help explain the missing portions of the traces.',
  features:[
   ['Cross',3.6,.495,.195,'The arms widen towards the ends. Notice the small round openings in the metalwork and the narrower band running up the centre.'],
   ['Lantern',3.45,.753,.33,'Only a shallow rim is visible around the opening above the Rotunda. Compare the height of its supporting ring with the much taller shaft on the left.'],
   ['Overlap',3.65,.581,.51,'The two lead surfaces seem to run into each other. A steep aerial view reveals the space between them. Several of the foreground roofs are simplified in the model.']
  ]},
 {key:'tower',where:'From the southeast',visit:'bell',also:['bell-loft','tower-flag','suspended-bells','eastern-drum'],
  title:'A tower in front of the Tomb',
  text:'The twin arches and red roof mark the bell tower. Its far corner cuts across the larger dome. A change in the camera position shifts that corner across the lead behind it.',
  note:'The arches give several points on the same building at different heights. We also used the roof behind the tower to check the direction of view.',
  features:[
   ['Belfry',2.75,.205,.63,'The arches on adjacent faces share a pier. Follow its two edges down to the projecting course running around the tower.'],
   ['Hatch',3.35,.425,.695,'Look between the far edge of the tower and the drum of the Catholicon. The little hood above the ladder appears again just in front of the Rotunda.'],
   ['Windows',3.25,.792,.651,'Light enters the eastern dome through these round-headed openings. The shadow just below the metal eaves picks out a corbelled band of masonry.']
  ]},
 {key:'parvis',where:'The southern façade',visit:'roofscape',also:['ladder'],
  title:'Above the twin windows',
  text:'Start at the pair of tall arched windows. The wall above them runs back towards the smaller dome. The ladder at the foot of the Rotunda stands just beyond the other end of that wall.',
  note:'This wide view includes the façade and the upper roof in a single frame. Temporary covers and access equipment differ from one photograph to another.',
  features:[
   ['Façade',2.9,.416,.755,'Two deep arches frame the upper windows. Notice how the parapet steps up above them, concealing most of the roof from the courtyard.'],
   ['Shoulder',3.15,.433,.341,'Daylight picks out the change in curvature. The high shoulder below the lantern falls away much more steeply towards the eaves.'],
   ['Stairs',3.1,.798,.581,'A flight of steps rises to the level of the smaller drum. The direction of the stair is easiest to see here, just to the right of the sunlit wall.']
  ]},
 {key:'terrace',where:'Over the south terrace',visit:'cupola',
  title:'The roof below the domes',
  text:'Low on the right, a pale cupola with a row of dark arches rises out of the terrace. It marks the group of chapels above Calvary. Use it to find the much larger eastern dome behind.',
  note:'The model shows screens in the openings of the low cupola, following an earlier photograph. The dark openings here were recorded in 2010.',
  features:[
   ['Cupola',3.25,.829,.718,'The squat pale cap and alternating bands in the masonry are easier to pick out from this side. The model includes the pierced screens seen in 2007.'],
   ['Two roofs',2.95,.59,.405,'A sliver of sky separates the domes. The larger one springs from a lower wall and climbs to a slightly higher crown.'],
   ['Bell tower',2.95,.244,.562,'A line of dark arches under a shallow tiled roof catches the eye. Look lower for the tiny opening shaped like a cross.']
  ]},
 {key:'north',where:'Aerial view from the north',visit:'north-roofs',
  title:'The roof of the north aisle',
  text:'The long, level terrace at the bottom of this view covers the passage called the Arches of the Virgin. The bell tower is now almost hidden in the gap between the domes.',
  note:'Only a 408-pixel-wide portion of the original photograph is shown. We kept the outline samples here out of the joint fit. Small pixel counts in this distant view still cover large areas of the roofs.',
  features:[
   ['Terrace',1.95,.435,.711,'Find the low wall running in front of the two windows. Inside the church you can follow this same line along the north side of the Catholicon.'],
   ['Red roof',2.1,.508,.383,'The red patch between the domes belongs to the tower on the opposite side of the church. Its changed position is a useful clue to the viewing direction.'],
   ['Great dome',2.1,.652,.524,'The broad skirt of the Rotunda is visible almost to its base. At this distance the individual lead rolls can no longer be counted.']
  ]}
]
export const roofRecords=views.map(v=>({...v,...measurements[v.key]}))

export const roofTools=`<div class="sky-tools">
  <button data-traces aria-pressed="false">Trace the domes</button>
  <span class="sky-marker" hidden>Photo</span><span class="sky-mark" hidden>Model</span>
</div>`
export const roofMethod=`<p>We matched landmarks including the bell tower, eaves and lanterns. These give a position and direction for each camera and an estimate of its lens. Moving the camera even a little can change the apparent curvature of a dome.</p>
  <p>We adjusted the shape of the two roofs with 166 edge samples from six views. We used 50 more samples from the 2021 and northern photographs to check the result. Upper details from the photographs also informed the design of the crowns.</p>
  <div class="sky-method"></div>
  <p>Each gap is measured perpendicular to the projected outline of the model. The table gives the median absolute gap and the 90th percentile, the distance within which nine in ten samples fall. The original pixel size varies with lens and distance. These values cannot establish a physical tolerance for the building.</p>`

const names=['Rotunda','Catholicon']
function figures(v){
 const dec=n=>n.toFixed(1)
 let table=`<table class="sky-table">
    <caption>Gaps in original pixels · ${v.raw.join(' × ')}</caption>
    <thead><tr><th scope="col">Dome</th><th scope="col">Points</th><th scope="col">Median</th><th scope="col">90th</th></tr></thead>
    <tbody>${v.sides.map((s,i)=>`<tr><th scope="row">${names[i]}</th><td>${s.pts.length}</td><td>${dec(s.median)}</td><td>${dec(s.p90)}</td></tr>`).join('')}</tbody></table>`
 if(v.alignment){
   const pair=p=>p.map(dec).join(' / ')
   table+=`<p>In this view the change of camera can reverse the result. Here are the median gaps for each roof, with the Rotunda first. Both models use the same landmarks within each row.</p>
    <table class="sky-table"><caption>Effect of camera alignment · pixels</caption>
     <thead><tr><th scope="col">Landmarks</th><th scope="col">Version 4</th><th scope="col">Version 5</th></tr></thead>
     <tbody>${v.alignment.map(([a,b],i)=>`<tr><th scope="row">${i?'Lower only':'High and low'}</th><td>${pair(a)}</td><td>${pair(b)}</td></tr>`).join('')}</tbody></table>`
 }
 return table
}

export function setupRoof(modal,state){
 const $=s=>modal.querySelector(s),button=$('[data-traces]'),marks=$('.sky-traces')
 function show(on){
    button.setAttribute('aria-pressed',on)
    marks.style.display=on?'block':'none'
    for(const s of modal.querySelectorAll('.sky-tools span'))s.hidden=!on
    state.trace=on
 }
 button.onclick=()=>show(!state.trace)
 show(!!state.trace)
 return v=>{
   const [w,h]=v.size,[rw,rh]=v.raw,[u,t]=v.crop
   const image=$('.sky-plate img')
   Object.assign(image.style,{width:100*rw/w+'%',height:100*rh/h+'%',left:-100*u/w+'%',top:-100*t/h+'%'})
   marks.setAttribute('viewBox','0 0 '+w+' '+h)
   const lines=v.sides.flatMap(s=>s.line.map(line=>`<polyline points="${line.map(p=>p.join(',')).join(' ')}" vector-effect="non-scaling-stroke"/>`)).join('')
   const dots=v.sides.flatMap(s=>s.pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${w*.00395}" vector-effect="non-scaling-stroke"/>`)).join('')
   marks.innerHTML=`<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#271c17" stroke-width="3.4">${lines}</g>
      <g stroke="#ffd460" stroke-width="1.65">${lines}</g>
     </g><g fill="#7efffb" stroke="#0e313b" stroke-width="1.15">${dots}</g>`
   $('.sky-method').innerHTML=figures(v)
 }
}
